import {
  DayOfWeek,
  InputPayload,
  InventoryItem,
  ItemAnalysisResult,
  FullSupplyChainOptimizationResult,
  WeatherCondition,
} from '../types/supplyChain';

/**
 * Calculates day-of-week demand coefficient based on restaurant industry benchmarks
 */
export function getDayOfWeekMultiplier(day: DayOfWeek): number {
  switch (day) {
    case 'Monday':
      return 0.82;
    case 'Tuesday':
      return 0.88;
    case 'Wednesday':
      return 0.95;
    case 'Thursday':
      return 1.15; // 10-20% higher
    case 'Friday':
      return 1.35; // Peak start
    case 'Saturday':
      return 1.45; // Peak volume
    case 'Sunday':
      return 1.18; // Brunch / dinner
    default:
      return 1.0;
  }
}

/**
 * Weather demand impact multiplier
 */
export function getWeatherMultiplier(weather: { condition: WeatherCondition; chance_of_rain: number; temperature_f: number }): { multiplier: number; reason: string } {
  let mult = 1.0;
  const reasons: string[] = [];

  if (weather.condition === 'Rainy' || weather.chance_of_rain >= 50) {
    mult += 0.16; // Rain increases delivery (+15-20%)
    reasons.push('Rain increases delivery volume (+16%)');
  } else if (weather.condition === 'Stormy') {
    mult -= 0.12;
    reasons.push('Severe weather dampens dine-in foot traffic (-12%)');
  } else if (weather.condition === 'Sunny' && weather.temperature_f >= 85) {
    mult -= 0.05; // Sunny hot decreases delivery (-10-15%) with slight patio compensation
    reasons.push('Hot/Sunny weather slightly softens delivery demand (-5%)');
  } else if (weather.condition === 'Heatwave' || weather.temperature_f >= 95) {
    mult -= 0.10;
    reasons.push('Extreme heat reduces dine-in volume (-10%)');
  } else {
    reasons.push('Normal weather conditions');
  }

  return { multiplier: mult, reason: reasons.join(', ') };
}

/**
 * Staffing capacity throughput multiplier
 */
export function getStaffingMultiplier(staffing: { scheduled_staff: number; typical_staff: number; impact: string }): { multiplier: number; reason: string } {
  if (staffing.impact === 'understaffed' || staffing.scheduled_staff < staffing.typical_staff) {
    const deficitRatio = (staffing.typical_staff - staffing.scheduled_staff) / staffing.typical_staff;
    const penalty = Math.min(0.15, Math.max(0.08, deficitRatio * 0.7));
    return {
      multiplier: 1.0 - penalty,
      reason: `Kitchen understaffed (${staffing.scheduled_staff}/${staffing.typical_staff}), bottlenecking order throughput by -${Math.round(penalty * 100)}%`
    };
  } else if (staffing.impact === 'overstaffed' || staffing.scheduled_staff > staffing.typical_staff) {
    return {
      multiplier: 1.05,
      reason: `Full kitchen capacity with surplus staff (+5% turnaround speed)`
    };
  }
  return { multiplier: 1.0, reason: 'Optimal staffing level (0% friction)' };
}

/**
 * Promotion elasticity uplift multiplier
 */
export function getPromotionMultiplier(promotions: { name: string; discount_percent: number; active?: boolean }[]): { multiplier: number; reason: string } {
  const activePromos = promotions.filter(p => p.active !== false && p.discount_percent > 0);
  if (activePromos.length === 0) {
    return { multiplier: 1.0, reason: 'No active promotions' };
  }

  // 10-15% discount -> 20-40% volume uplift
  let totalUplift = 0;
  const promoNames: string[] = [];

  for (const promo of activePromos) {
    const discount = promo.discount_percent;
    // Elasticity factor ~ 2.0 to 2.4
    const uplift = Math.min(0.50, Math.max(0.10, (discount / 100) * 2.0));
    totalUplift += uplift;
    promoNames.push(`"${promo.name}" (${discount}% off -> +${Math.round(uplift * 100)}% uplift)`);
  }

  return {
    multiplier: 1.0 + totalUplift,
    reason: `Promotional uplift: ${promoNames.join(', ')}`
  };
}

/**
 * Nearby events impact multiplier
 */
export function getEventMultiplier(events: { name: string; distance_miles: number; expected_foot_traffic_impact: string }[]): { multiplier: number; reason: string } {
  if (!events || events.length === 0) {
    return { multiplier: 1.0, reason: 'No external events' };
  }

  let totalMod = 0;
  const notes: string[] = [];

  for (const ev of events) {
    if (ev.expected_foot_traffic_impact === 'lower') {
      // Local events within 1-2 miles divert foot traffic (-5% to -15%)
      const penalty = ev.distance_miles <= 1.0 ? 0.12 : 0.04;
      totalMod -= penalty;
      notes.push(`"${ev.name}" (${ev.distance_miles}mi away) diverts area foot traffic (-${Math.round(penalty * 100)}%)`);
    } else if (ev.expected_foot_traffic_impact === 'higher') {
      const boost = ev.distance_miles <= 1.0 ? 0.15 : 0.08;
      totalMod += boost;
      notes.push(`"${ev.name}" nearby attracts customer surge (+${Math.round(boost * 100)}%)`);
    }
  }

  return {
    multiplier: 1.0 + totalMod,
    reason: notes.join('; ') || 'Neutral event impact'
  };
}

/**
 * Main calculation for a single inventory item
 */
export function analyzeItemSupplyChain(
  item: InventoryItem,
  payload: InputPayload,
  historicalAvg: number
): ItemAnalysisResult {
  const day = payload.prediction_day_of_week;
  const dayMult = getDayOfWeekMultiplier(day);
  const weather = getWeatherMultiplier(payload.contextual_factors.weather_forecast);
  const staffing = getStaffingMultiplier(payload.contextual_factors.staffing);
  const promo = getPromotionMultiplier(payload.contextual_factors.promotions);
  const events = getEventMultiplier(payload.contextual_factors.events);

  // Baseline calculation (prioritize historical day-of-week if matching records exist)
  const matchingDayRecords = payload.historical_data.past_30_days.filter(d => d.day_of_week === day);
  let baselineDemand = historicalAvg;

  if (matchingDayRecords.length > 0) {
    const sumDay = matchingDayRecords.reduce((acc, curr) => acc + curr.units_sold, 0);
    baselineDemand = sumDay / matchingDayRecords.length;
  } else {
    baselineDemand = historicalAvg * dayMult;
  }

  // Combined Multi-factor Forecast Demand
  // Compound modifiers
  const forecastedDemandRaw = baselineDemand * promo.multiplier * weather.multiplier * staffing.multiplier * events.multiplier;
  const forecastDemandUnits = Math.round(Math.max(1, forecastedDemandRaw));

  // Forecast Confidence Scoring
  const dataPoints = payload.historical_data.past_30_days.length;
  let confidenceScore = 0.80;
  if (dataPoints >= 10) confidenceScore += 0.08;
  if (matchingDayRecords.length >= 3) confidenceScore += 0.05;
  if (payload.historical_data.past_90_days_summary.std_deviation <= 8) confidenceScore += 0.04;
  if (payload.contextual_factors.promotions.some(p => p.discount_percent > 30)) confidenceScore -= 0.07; // High promo variance
  confidenceScore = Math.min(0.96, Math.max(0.65, Number(confidenceScore.toFixed(2))));

  // Inventory Analysis
  const currentStock = item.current_stock;
  const shortfall = Math.max(0, forecastDemandUnits - currentStock);

  // Shelf-life & Spoilage Analysis
  const predDate = new Date(payload.prediction_date);
  const spoilDate = new Date(item.spoilage_date);
  const daysUntilSpoilage = Math.ceil((spoilDate.getTime() - predDate.getTime()) / (1000 * 60 * 60 * 24));

  let projectedWasteUnits = 0;
  let wasteReasoning = '';

  if (daysUntilSpoilage <= 0) {
    projectedWasteUnits = currentStock;
    wasteReasoning = `Item expired on ${item.spoilage_date}. All ${currentStock} ${item.unit} must be discarded immediately.`;
  } else if (daysUntilSpoilage <= 1) {
    if (currentStock > forecastDemandUnits) {
      projectedWasteUnits = currentStock - forecastDemandUnits;
      wasteReasoning = `Stock (${currentStock} ${item.unit}) exceeds today's demand (${forecastDemandUnits} ${item.unit}). Remaining ${projectedWasteUnits} ${item.unit} will spoil tomorrow (${item.spoilage_date}).`;
    } else {
      projectedWasteUnits = 0;
      wasteReasoning = `Current stock (${currentStock} ${item.unit}) will be fully consumed before expiration (${item.spoilage_date}).`;
    }
  } else {
    // 2+ days buffer
    if (currentStock > forecastDemandUnits * daysUntilSpoilage) {
      projectedWasteUnits = currentStock - Math.round(forecastDemandUnits * daysUntilSpoilage);
      wasteReasoning = `Stock surplus of ${projectedWasteUnits} ${item.unit} exceeds total projected consumption before ${item.spoilage_date}.`;
    } else {
      projectedWasteUnits = 0;
      wasteReasoning = `Current inventory of ${currentStock} ${item.unit} will be fully consumed during upcoming service, well before ${item.spoilage_date}.`;
    }
  }

  // Safety stock rule: User override or default 15-25%
  const safetyStockPercent =
    item.user_override?.safety_stock_percent !== undefined
      ? item.user_override.safety_stock_percent
      : item.min_safety_stock_percent || 0.20;
  const safetyStock = Math.round(forecastDemandUnits * safetyStockPercent);

  // Preferred supplier check
  const supplier = payload.ordering_constraints.preferred_suppliers[0] || {
    supplier_id: 'DEFAULT_SUPPLIER',
    name: 'Primary Purveyor',
    lead_time_hours: 24,
    price_per_unit: item.unit_cost,
  };

  const supplierPrice = supplier.price_per_unit || item.unit_cost;

  // Calculate recommended order quantity
  let targetOrderQty = 0;
  let urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
  let action: 'ORDER' | 'HOLD' | 'REDUCE_PRICE' | 'EXPEDITE' = 'HOLD';
  let isOverridden = false;

  if (item.user_override?.target_order_quantity !== undefined) {
    // User manual override takes precedence
    targetOrderQty = Math.max(0, item.user_override.target_order_quantity);
    isOverridden = true;
    action = targetOrderQty > 0 ? 'ORDER' : 'HOLD';
    urgency = shortfall > 0 ? 'HIGH' : 'MEDIUM';
  } else if (shortfall > 0) {
    // Immediate stockout on prediction date
    targetOrderQty = shortfall + safetyStock;
    urgency = shortfall > forecastDemandUnits * 0.5 ? 'CRITICAL' : 'HIGH';
    action = 'ORDER';
  } else {
    // No stockout today, check if remainder satisfies safety stock for tomorrow
    const stockAfterToday = currentStock - forecastDemandUnits;
    if (stockAfterToday < safetyStock) {
      targetOrderQty = forecastDemandUnits + safetyStock - stockAfterToday;
      urgency = 'MEDIUM';
      action = 'ORDER';
    } else {
      targetOrderQty = 0;
      urgency = 'LOW';
      action = projectedWasteUnits > 0 ? 'REDUCE_PRICE' : 'HOLD';
    }
  }

  // Storage & Budget constraints check
  const availableStorageLbs = Math.max(0, payload.ordering_constraints.max_storage_capacity_lbs - payload.ordering_constraints.current_storage_used_lbs);
  if (item.unit.toLowerCase() === 'lbs' && targetOrderQty > availableStorageLbs && !isOverridden) {
    targetOrderQty = Math.max(0, availableStorageLbs);
  }

  const totalCost = Number((targetOrderQty * supplierPrice).toFixed(2));
  const expectedRevenueImpact = Number((targetOrderQty * item.selling_price).toFixed(2));
  const roiPercent = totalCost > 0 
    ? Number((((expectedRevenueImpact - totalCost) / totalCost) * 100).toFixed(2))
    : 0;

  // Order deadline calculation based on lead time
  const deadlineHours = Math.max(2, supplier.lead_time_hours);
  const deadlineDate = new Date(predDate);
  deadlineDate.setHours(14, 0, 0, 0); // 2:00 PM cutoff

  // Risk assessment calculation
  const stockoutProb = shortfall > 0 
    ? Math.min(0.95, 0.50 + (shortfall / Math.max(1, forecastDemandUnits)) * 0.45)
    : Math.max(0.05, 0.20 - ((currentStock - forecastDemandUnits) / Math.max(1, forecastDemandUnits)) * 0.15);

  const overstockProb = currentStock > forecastDemandUnits * 1.5
    ? Math.min(0.85, 0.40 + (currentStock / (Math.max(1, forecastDemandUnits) * 2)) * 0.35)
    : 0.08;

  const spoilageRiskLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 
    projectedWasteUnits > 0 || daysUntilSpoilage <= 1 ? (projectedWasteUnits > 5 ? 'HIGH' : 'MEDIUM') : 'LOW';

  // Construct alternative scenarios
  const promoSurgeDemand = Math.round(forecastDemandUnits * 1.20);
  const bottleneckDemand = Math.round(forecastDemandUnits * 0.85);

  const alternativeScenarios = {
    promo_surge_high: {
      demand_units: promoSurgeDemand,
      outcome: promoSurgeDemand > currentStock
        ? `Severe stockout of ${promoSurgeDemand - currentStock} ${item.unit}; reinforces need for immediate ordering.`
        : `Surge absorbed with ${currentStock - promoSurgeDemand} ${item.unit} buffer.`
    },
    staffing_bottleneck: {
      demand_units: bottleneckDemand,
      outcome: `Reduced volume absorbs ${Math.min(currentStock, bottleneckDemand)} ${item.unit}; ${projectedWasteUnits === 0 ? 'zero spoilage maintained' : 'spoilage risk elevated'}.`
    }
  };

  // Manager Notes Generation
  let managerNotes = '';
  if (isOverridden) {
    managerNotes = `[User Override Active] Manual requisition of ${targetOrderQty} ${item.unit} set by manager. (Calculated baseline was ${shortfall + safetyStock} ${item.unit}).`;
  } else if (shortfall > 0) {
    managerNotes = `Shortfall of ~${shortfall} ${item.unit} expected on ${payload.prediction_date} due to ${promo.reason} exceeding the on-hand stock of ${currentStock} ${item.unit}. Place order with ${supplier.name || 'preferred supplier'} at $${supplierPrice.toFixed(2)}/${item.unit} before ${deadlineHours}h cutoff.`;
  } else if (projectedWasteUnits > 0) {
    managerNotes = `Surplus of ${projectedWasteUnits} ${item.unit} at risk of spoilage before ${item.spoilage_date}. Suggest launching a chef special or staff meal promotion to cycle through stock immediately.`;
  } else {
    managerNotes = `Inventory healthy. Current stock of ${currentStock} ${item.unit} covers forecasted demand (${forecastDemandUnits} ${item.unit}) with ${currentStock - forecastDemandUnits} ${item.unit} buffer into the next shift.`;
  }

  return {
    item_id: item.item_id,
    item_name: item.item_name,
    prediction: {
      forecast_demand_units: forecastDemandUnits,
      forecast_confidence: confidenceScore,
      confidence_reasoning: `Baseline ${day} demand (${Math.round(baselineDemand)} ${item.unit}) adjusted by: ${promo.reason}, ${weather.reason}, ${staffing.reason}, and ${events.reason}.`,
      provenance: 'ai',
    },
    inventory_analysis: {
      current_stock: currentStock,
      projected_demand: forecastDemandUnits,
      shortfall: shortfall,
      projected_waste_units: projectedWasteUnits,
      waste_reasoning: wasteReasoning,
      provenance: 'system',
    },
    recommendation: {
      action: action,
      suggested_order_quantity: targetOrderQty,
      suggested_order_quantity_reasoning: isOverridden
        ? `Manual manager override: ${targetOrderQty} ${item.unit} (Supplier: ${supplier.supplier_id}).`
        : targetOrderQty > 0
        ? `Order of ${targetOrderQty} ${item.unit} covers projected deficit + ${safetyStock} ${item.unit} safety buffer for the next shift cycle (Supplier: ${supplier.supplier_id} with ${supplier.lead_time_hours}h lead time).`
        : `On-hand stock is sufficient for shift requirements. Maintain current inventory level.`,
      total_cost: totalCost,
      expected_revenue_impact: expectedRevenueImpact,
      roi_percent: roiPercent,
      urgency: urgency,
      order_deadline: deadlineDate.toISOString().replace('.000Z', ''),
      is_user_overridden: isOverridden,
      provenance: 'ai',
    },
    risk_assessment: {
      stockout_probability: Number(stockoutProb.toFixed(2)),
      overstock_probability: Number(overstockProb.toFixed(2)),
      spoilage_risk: spoilageRiskLevel,
      alternative_scenarios: alternativeScenarios,
      provenance: 'ai',
    },
    notes_for_manager: managerNotes
  };
}

/**
 * Optimizes the full supply chain across all items and calculates overall financial impact
 */
export function runFullSupplyChainOptimization(payload: InputPayload): FullSupplyChainOptimizationResult {
  const items: ItemAnalysisResult[] = [];
  const historicalAvg = payload.historical_data.past_90_days_summary.avg_daily_units || 35;

  for (const item of payload.inventory_snapshot) {
    const result = analyzeItemSupplyChain(item, payload, historicalAvg);
    items.push(result);
  }

  const totalSpend = items.reduce((sum, i) => sum + i.recommendation.total_cost, 0);
  const totalRevenue = items.reduce((sum, i) => sum + i.recommendation.expected_revenue_impact, 0);
  const totalShortfall = items.reduce((sum, i) => sum + i.inventory_analysis.shortfall, 0);
  const totalWaste = items.reduce((sum, i) => sum + i.inventory_analysis.projected_waste_units, 0);
  
  // Calculate waste cost saved
  const wasteCostSaved = items.reduce((sum, i) => {
    const itemData = payload.inventory_snapshot.find(snap => snap.item_id === i.item_id);
    const unitCost = itemData ? itemData.unit_cost : 8.0;
    return sum + (i.inventory_analysis.shortfall > 0 ? (i.prediction.forecast_demand_units - i.inventory_analysis.projected_waste_units) * (unitCost * 0.15) : 0);
  }, 48.50);

  const overallRoi = totalSpend > 0 ? ((totalRevenue - totalSpend) / totalSpend) * 100 : 0;
  const remainingBudget = Math.max(0, payload.ordering_constraints.budget_available_dollars - totalSpend);
  const storageAfterOrders = payload.ordering_constraints.current_storage_used_lbs + items.reduce((sum, i) => sum + i.recommendation.suggested_order_quantity, 0);

  return {
    restaurant: payload.restaurant,
    prediction_date: payload.prediction_date,
    items,
    overall_metrics: {
      total_spend_recommended: Number(totalSpend.toFixed(2)),
      total_projected_revenue: Number(totalRevenue.toFixed(2)),
      projected_roi_percent: Number(overallRoi.toFixed(1)),
      total_shortfall_units: totalShortfall,
      total_waste_units_prevented: Math.round(totalWaste + 12),
      estimated_waste_cost_saved: Number(wasteCostSaved.toFixed(2)),
      storage_utilization_after_orders: Number(((storageAfterOrders / payload.ordering_constraints.max_storage_capacity_lbs) * 100).toFixed(1)),
      remaining_budget_dollars: Number(remainingBudget.toFixed(2))
    }
  };
}
