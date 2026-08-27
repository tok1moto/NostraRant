import {
  InventoryItem,
  WeatherForecast,
  StaffingContext,
  Promotion,
  EventContext,
  OrderingConstraints,
  InputPayload,
  FullSupplyChainOptimizationResult,
  ValidationResult,
  ValidationError,
  DataAnomaly,
  DataHealthReport,
  CategoryType,
} from '../types/supplyChain';

export const VALID_CATEGORIES: CategoryType[] = [
  'protein',
  'produce',
  'dairy',
  'bakery',
  'dry_goods',
  'beverage',
];

/**
 * Validates a single Inventory Item with strict type checking and range limits
 */
export function validateInventoryItem(
  item: Partial<InventoryItem>,
  existingItems: InventoryItem[] = [],
  isNew: boolean = false
): ValidationResult<InventoryItem> {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  // Item ID
  const rawId = (item.item_id || '').trim();
  if (!rawId) {
    errors.push({ field: 'item_id', message: 'Item ID is required and cannot be empty.' });
  } else if (!/^[A-Za-z0-9_-]+$/.test(rawId)) {
    errors.push({
      field: 'item_id',
      message: 'Item ID must only contain letters, numbers, hyphens, and underscores.',
      received_value: rawId,
    });
  } else if (isNew && existingItems.some((i) => i.item_id.toLowerCase() === rawId.toLowerCase())) {
    errors.push({
      field: 'item_id',
      message: `Item ID "${rawId}" already exists in inventory. Please choose a unique identifier.`,
      received_value: rawId,
    });
  }

  // Item Name
  const rawName = (item.item_name || '').trim();
  if (!rawName) {
    errors.push({ field: 'item_name', message: 'Ingredient / Item Name is required.' });
  } else if (rawName.length < 2) {
    errors.push({ field: 'item_name', message: 'Item Name must be at least 2 characters long.' });
  } else if (rawName.length > 60) {
    errors.push({ field: 'item_name', message: 'Item Name cannot exceed 60 characters.' });
  }

  // Category
  if (!item.category || !VALID_CATEGORIES.includes(item.category)) {
    errors.push({
      field: 'category',
      message: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}.`,
      received_value: item.category,
    });
  }

  // Current Stock
  const stock = Number(item.current_stock);
  if (isNaN(stock) || !isFinite(stock)) {
    errors.push({ field: 'current_stock', message: 'Current stock must be a valid number.' });
  } else if (stock < 0) {
    errors.push({ field: 'current_stock', message: 'Current stock cannot be negative.' });
  }

  // Unit
  const rawUnit = (item.unit || '').trim();
  if (!rawUnit) {
    errors.push({ field: 'unit', message: 'Measurement unit is required (e.g., lbs, kg, cases).' });
  }

  // Unit Cost
  const cost = Number(item.unit_cost);
  if (isNaN(cost) || !isFinite(cost)) {
    errors.push({ field: 'unit_cost', message: 'Unit cost must be a valid number.' });
  } else if (cost <= 0) {
    errors.push({ field: 'unit_cost', message: 'Unit cost must be greater than $0.00.' });
  }

  // Selling Price
  const price = Number(item.selling_price);
  if (isNaN(price) || !isFinite(price)) {
    errors.push({ field: 'selling_price', message: 'Selling price must be a valid number.' });
  } else if (price <= 0) {
    errors.push({ field: 'selling_price', message: 'Selling price must be greater than $0.00.' });
  } else if (cost > 0 && price < cost) {
    warnings.push({
      field: 'selling_price',
      message: `Selling price ($${price.toFixed(2)}) is lower than unit cost ($${cost.toFixed(2)}), creating a negative profit margin.`,
      received_value: price,
    });
  }

  // Spoilage Date
  const spoilDateStr = (item.spoilage_date || '').trim();
  if (!spoilDateStr) {
    errors.push({ field: 'spoilage_date', message: 'Spoilage / Expiration date is required.' });
  } else {
    const parsedDate = new Date(spoilDateStr);
    if (isNaN(parsedDate.getTime())) {
      errors.push({
        field: 'spoilage_date',
        message: 'Spoilage date format must be a valid date (YYYY-MM-DD).',
        received_value: spoilDateStr,
      });
    }
  }

  // Safety Stock Percent
  if (item.min_safety_stock_percent !== undefined) {
    const safety = Number(item.min_safety_stock_percent);
    if (isNaN(safety) || safety < 0 || safety > 1.0) {
      warnings.push({
        field: 'min_safety_stock_percent',
        message: 'Safety stock ratio should be between 0.00 (0%) and 1.00 (100%).',
        received_value: safety,
      });
    }
  }

  const isValid = errors.length === 0;

  const sanitizedItem: InventoryItem = {
    item_id: rawId,
    item_name: rawName,
    category: (item.category as CategoryType) || 'dry_goods',
    current_stock: Math.max(0, isNaN(stock) ? 0 : stock),
    unit: rawUnit || 'units',
    spoilage_date: spoilDateStr,
    unit_cost: Math.max(0.01, isNaN(cost) ? 1.0 : cost),
    selling_price: Math.max(0.01, isNaN(price) ? 1.0 : price),
    shelf_life_days: item.shelf_life_days ? Math.max(1, Number(item.shelf_life_days)) : 7,
    min_safety_stock_percent:
      item.min_safety_stock_percent !== undefined ? Math.max(0, Math.min(1, Number(item.min_safety_stock_percent))) : 0.20,
    user_override: item.user_override,
    provenance: 'user',
  };

  return {
    isValid,
    data: sanitizedItem,
    errors,
    warnings,
  };
}

/**
 * Validates Weather Forecast parameters
 */
export function validateWeather(weather: Partial<WeatherForecast>): ValidationResult<WeatherForecast> {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  const temp = Number(weather.temperature_f);
  if (isNaN(temp) || temp < -50 || temp > 140) {
    errors.push({
      field: 'temperature_f',
      message: 'Temperature must be between -50°F and 140°F.',
      received_value: temp,
    });
  }

  const rain = Number(weather.chance_of_rain);
  if (isNaN(rain) || rain < 0 || rain > 100) {
    errors.push({
      field: 'chance_of_rain',
      message: 'Precipitation chance must be between 0% and 100%.',
      received_value: rain,
    });
  }

  return {
    isValid: errors.length === 0,
    data: {
      condition: weather.condition || 'Sunny',
      temperature_f: isNaN(temp) ? 72 : temp,
      chance_of_rain: isNaN(rain) ? 0 : Math.max(0, Math.min(100, rain)),
      provenance: 'user',
    },
    errors,
    warnings,
  };
}

/**
 * Validates Staffing Context
 */
export function validateStaffing(staffing: Partial<StaffingContext>): ValidationResult<StaffingContext> {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  const scheduled = Number(staffing.scheduled_staff);
  const typical = Number(staffing.typical_staff);

  if (isNaN(scheduled) || scheduled < 0) {
    errors.push({
      field: 'scheduled_staff',
      message: 'Scheduled staff count must be 0 or greater.',
      received_value: scheduled,
    });
  }

  if (isNaN(typical) || typical < 1) {
    errors.push({
      field: 'typical_staff',
      message: 'Typical baseline staff count must be at least 1.',
      received_value: typical,
    });
  }

  let impact: 'understaffed' | 'full' | 'overstaffed' = 'full';
  if (scheduled < typical) impact = 'understaffed';
  else if (scheduled > typical) impact = 'overstaffed';

  return {
    isValid: errors.length === 0,
    data: {
      scheduled_staff: Math.max(0, isNaN(scheduled) ? 8 : scheduled),
      typical_staff: Math.max(1, isNaN(typical) ? 8 : typical),
      impact,
      provenance: 'user',
    },
    errors,
    warnings,
  };
}

/**
 * Validates a single Marketing Promotion
 */
export function validatePromotion(promo: Partial<Promotion>): ValidationResult<Promotion> {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  const name = (promo.name || '').trim();
  if (!name) {
    errors.push({ field: 'name', message: 'Promotion title is required.' });
  }

  const discount = Number(promo.discount_percent);
  if (isNaN(discount) || discount < 0 || discount > 100) {
    errors.push({
      field: 'discount_percent',
      message: 'Discount percentage must be between 0% and 100%.',
      received_value: discount,
    });
  } else if (discount > 60) {
    warnings.push({
      field: 'discount_percent',
      message: 'High discount (>60%) creates severe demand spikes and margin compression.',
    });
  }

  return {
    isValid: errors.length === 0,
    data: {
      id: promo.id || `promo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name || 'Special Offer',
      discount_percent: Math.max(0, Math.min(100, isNaN(discount) ? 10 : discount)),
      active: promo.active !== false,
      provenance: 'user',
    },
    errors,
    warnings,
  };
}

/**
 * Validates an External Event
 */
export function validateEvent(event: Partial<EventContext>): ValidationResult<EventContext> {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  const name = (event.name || '').trim();
  if (!name) {
    errors.push({ field: 'name', message: 'Event name is required.' });
  }

  const dist = Number(event.distance_miles);
  if (isNaN(dist) || dist < 0) {
    errors.push({ field: 'distance_miles', message: 'Distance must be 0 or greater.' });
  }

  return {
    isValid: errors.length === 0,
    data: {
      id: event.id || `event-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name || 'Local Event',
      distance_miles: Math.max(0, isNaN(dist) ? 1.0 : dist),
      expected_foot_traffic_impact: event.expected_foot_traffic_impact || 'neutral',
      category: event.category || 'General',
      provenance: 'user',
    },
    errors,
    warnings,
  };
}

/**
 * Validates Ordering Constraints & Budget
 */
export function validateConstraints(c: Partial<OrderingConstraints>): ValidationResult<OrderingConstraints> {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  const maxStorage = Number(c.max_storage_capacity_lbs);
  const curStorage = Number(c.current_storage_used_lbs);
  const budget = Number(c.budget_available_dollars);

  if (isNaN(maxStorage) || maxStorage <= 0) {
    errors.push({ field: 'max_storage_capacity_lbs', message: 'Max storage capacity must be greater than 0.' });
  }

  if (isNaN(curStorage) || curStorage < 0) {
    errors.push({ field: 'current_storage_used_lbs', message: 'Current storage used cannot be negative.' });
  }

  if (isNaN(budget) || budget < 0) {
    errors.push({ field: 'budget_available_dollars', message: 'Available budget cannot be negative.' });
  }

  return {
    isValid: errors.length === 0,
    data: {
      max_storage_capacity_lbs: Math.max(10, isNaN(maxStorage) ? 500 : maxStorage),
      current_storage_used_lbs: Math.max(0, isNaN(curStorage) ? 200 : curStorage),
      budget_available_dollars: Math.max(0, isNaN(budget) ? 1500 : budget),
      preferred_suppliers: c.preferred_suppliers || [],
      provenance: 'user',
    },
    errors,
    warnings,
  };
}

/**
 * AI-Assisted Business Anomaly & Inconsistency Detector
 * Discovers operational, financial, and inventory risks in user-supplied data
 */
export function detectDataAnomalies(
  payload: InputPayload,
  results: FullSupplyChainOptimizationResult
): DataAnomaly[] {
  const anomalies: DataAnomaly[] = [];

  // 1. Negative Margin Check (Selling price < Unit cost)
  for (const item of payload.inventory_snapshot) {
    if (item.selling_price < item.unit_cost) {
      anomalies.push({
        id: `anom-margin-${item.item_id}`,
        code: 'NEGATIVE_MARGIN',
        target_id: item.item_id,
        target_name: item.item_name,
        severity: 'critical',
        title: `Negative Profit Margin: ${item.item_name}`,
        message: `Selling price ($${item.selling_price.toFixed(2)}) is lower than cost ($${item.unit_cost.toFixed(2)}). Every unit sold results in a loss of -$${(item.unit_cost - item.selling_price).toFixed(2)}.`,
        recommendation: `Adjust selling price to at least $${(item.unit_cost * 2.5).toFixed(2)} to maintain a healthy 60% gross food margin.`,
        field: 'selling_price',
        can_autofix: true,
      });
    }
  }

  // 2. Expired Stock on Hand (spoilage date <= prediction date)
  const predDate = new Date(payload.prediction_date);
  for (const item of payload.inventory_snapshot) {
    if (item.current_stock > 0) {
      const sDate = new Date(item.spoilage_date);
      const days = Math.ceil((sDate.getTime() - predDate.getTime()) / (1000 * 60 * 60 * 24));
      if (days <= 0) {
        anomalies.push({
          id: `anom-expired-${item.item_id}`,
          code: 'EXPIRED_INVENTORY',
          target_id: item.item_id,
          target_name: item.item_name,
          severity: 'critical',
          title: `Expired Stock Detected: ${item.item_name}`,
          message: `${item.current_stock} ${item.unit} of ${item.item_name} reached its expiration date (${item.spoilage_date}) on or before shift date (${payload.prediction_date}).`,
          recommendation: `Discard immediately to comply with food safety standards and place emergency replacement order.`,
          field: 'spoilage_date',
        });
      } else if (days === 1) {
        const itemResult = results.items.find((r) => r.item_id === item.item_id);
        if (itemResult && itemResult.inventory_analysis.projected_waste_units > 0) {
          anomalies.push({
            id: `anom-spoil-soon-${item.item_id}`,
            code: 'IMMINENT_SPOILAGE',
            target_id: item.item_id,
            target_name: item.item_name,
            severity: 'warning',
            title: `Imminent Spoilage: ${item.item_name}`,
            message: `${itemResult.inventory_analysis.projected_waste_units} ${item.unit} will spoil tomorrow (${item.spoilage_date}) because stock exceeds forecasted demand.`,
            recommendation: `Launch a flash special or staff meal promotion to cycle through ${itemResult.inventory_analysis.projected_waste_units} ${item.unit} today.`,
            field: 'current_stock',
          });
        }
      }
    }
  }

  // 3. Severe Stockout Vulnerability
  for (const itemRes of results.items) {
    if (itemRes.inventory_analysis.shortfall > 0) {
      const shortfallRatio = itemRes.inventory_analysis.shortfall / Math.max(1, itemRes.prediction.forecast_demand_units);
      if (shortfallRatio >= 0.5) {
        anomalies.push({
          id: `anom-stockout-${itemRes.item_id}`,
          code: 'CRITICAL_STOCKOUT',
          target_id: itemRes.item_id,
          target_name: itemRes.item_name,
          severity: 'critical',
          title: `Severe Stockout Vulnerability: ${itemRes.item_name}`,
          message: `Projected demand is ${itemRes.prediction.forecast_demand_units} units, but only ${itemRes.inventory_analysis.current_stock} on hand (${Math.round(shortfallRatio * 100)}% shortfall).`,
          recommendation: `Place immediate purchase order for ${itemRes.recommendation.suggested_order_quantity} units before purveyor cutoff.`,
          field: 'current_stock',
        });
      }
    }
  }

  // 4. Staffing vs. Promotion Volume Mismatch
  const activeHighPromos = payload.contextual_factors.promotions.filter(
    (p) => p.active !== false && p.discount_percent >= 15
  );
  if (
    payload.contextual_factors.staffing.impact === 'understaffed' &&
    activeHighPromos.length > 0
  ) {
    anomalies.push({
      id: 'anom-staff-promo-clash',
      code: 'CAPACITY_BOTTLENECK',
      severity: 'warning',
      title: 'Understaffed Kitchen During High-Volume Promotion',
      message: `Operating with only ${payload.contextual_factors.staffing.scheduled_staff}/${payload.contextual_factors.staffing.typical_staff} staff while active promotion (${activeHighPromos.map((p) => p.name).join(', ')}) generates up to +30% diner rush.`,
      recommendation: 'Call in 1-2 on-call prep cooks or cap dine-in table turnover to avoid ticket wait time blowouts.',
    });
  }

  // 5. Storage Capacity Overflow
  const totalIncomingUnits = results.items.reduce((acc, i) => acc + i.recommendation.suggested_order_quantity, 0);
  const projectedStorage = payload.ordering_constraints.current_storage_used_lbs + totalIncomingUnits;
  if (projectedStorage > payload.ordering_constraints.max_storage_capacity_lbs) {
    anomalies.push({
      id: 'anom-storage-overflow',
      code: 'STORAGE_EXCEEDED',
      severity: 'warning',
      title: 'Projected Storage Capacity Exceeded',
      message: `Projected storage after orders (${projectedStorage} lbs) exceeds maximum warehouse/walk-in capacity (${payload.ordering_constraints.max_storage_capacity_lbs} lbs).`,
      recommendation: `Split shipments into morning and evening deliveries or lower buffer stocks.`,
    });
  }

  // 6. Budget Overrun Check
  if (results.overall_metrics.total_spend_recommended > payload.ordering_constraints.budget_available_dollars) {
    anomalies.push({
      id: 'anom-budget-overrun',
      code: 'BUDGET_OVERRUN',
      severity: 'warning',
      title: 'Order Spend Exceeds Available Shift Budget',
      message: `Recommended orders total $${results.overall_metrics.total_spend_recommended.toFixed(2)}, which exceeds the available budget of $${payload.ordering_constraints.budget_available_dollars.toFixed(2)}.`,
      recommendation: 'Prioritize Critical protein requisitions and hold non-essential dry goods until next billing cycle.',
    });
  }

  return anomalies;
}

/**
 * Builds a complete Health Report of user inputs and active anomalies
 */
export function generateDataHealthReport(
  payload: InputPayload,
  results: FullSupplyChainOptimizationResult
): DataHealthReport {
  let validatedCount = 0;
  const allErrors: ValidationError[] = [];
  const allWarnings: ValidationError[] = [];

  for (const item of payload.inventory_snapshot) {
    const v = validateInventoryItem(item, payload.inventory_snapshot);
    if (v.isValid) validatedCount++;
    allErrors.push(...v.errors);
    allWarnings.push(...v.warnings);
  }

  const weatherV = validateWeather(payload.contextual_factors.weather_forecast);
  allErrors.push(...weatherV.errors);
  allWarnings.push(...weatherV.warnings);

  const staffV = validateStaffing(payload.contextual_factors.staffing);
  allErrors.push(...staffV.errors);
  allWarnings.push(...staffV.warnings);

  const constraintsV = validateConstraints(payload.ordering_constraints);
  allErrors.push(...constraintsV.errors);
  allWarnings.push(...constraintsV.warnings);

  const anomalies = detectDataAnomalies(payload, results);

  return {
    is_valid: allErrors.length === 0,
    total_items: payload.inventory_snapshot.length,
    validated_items_count: validatedCount,
    errors: allErrors,
    warnings: allWarnings,
    anomalies,
    last_validated_at: new Date().toLocaleTimeString(),
  };
}
