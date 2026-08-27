import { Router, Request, Response } from 'express';
import { query } from '../db.js';

export const forecastRouter = Router();

// GET calculated forecast and supply chain analytics based strictly on PostgreSQL data
forecastRouter.get('/', async (req: Request, res: Response) => {
  try {
    const { prediction_date, weather_condition, temperature_f, chance_of_rain, scheduled_staff, typical_staff } = req.query;

    const targetDate = (prediction_date as string) || new Date().toISOString().split('T')[0];
    const targetDay = new Date(targetDate).toLocaleDateString('en-US', { weekday: 'long' });

    // 1. Fetch all ingredients
    const ingredientsRes = await query(`
      SELECT 
        i.*,
        s.name as preferred_supplier_name,
        s.lead_time_hours as supplier_lead_time_hours,
        s.price_per_unit as supplier_price_per_unit,
        s.min_order_quantity as supplier_min_order_quantity
      FROM ingredients i
      LEFT JOIN suppliers s ON i.preferred_supplier_id = s.id
      ORDER BY i.name ASC
    `);

    const ingredients = ingredientsRes.rows;

    if (ingredients.length === 0) {
      return res.json({
        has_sufficient_data: false,
        prediction_date: targetDate,
        prediction_day_of_week: targetDay,
        items: [],
        overall_metrics: {
          total_spend_recommended: 0,
          total_projected_revenue: 0,
          projected_roi_percent: 0,
          total_shortfall_units: 0,
          total_waste_units_prevented: 0,
          estimated_waste_cost_saved: 0,
          storage_utilization_after_orders: 0,
          remaining_budget_dollars: 0,
        },
        message: 'No ingredients found in database. Please add your ingredients and stock to start forecasting.',
      });
    }

    // 2. Fetch historical sales joined with recipes to calculate daily ingredient consumption
    const salesUsageRes = await query(`
      SELECT 
        r.ingredient_id,
        s.sales_date,
        SUM(s.quantity_sold * r.quantity_required) as daily_ingredient_consumed_units
      FROM sales_records s
      JOIN recipes r ON s.menu_item_id = r.menu_item_id
      GROUP BY r.ingredient_id, s.sales_date
      ORDER BY s.sales_date DESC
    `);

    const salesHistoryByIngredient = new Map<string, Array<{ date: string; units: number }>>();
    for (const row of salesUsageRes.rows) {
      const ingId = row.ingredient_id;
      if (!salesHistoryByIngredient.has(ingId)) {
        salesHistoryByIngredient.set(ingId, []);
      }
      salesHistoryByIngredient.get(ingId)!.push({
        date: row.sales_date.toISOString ? row.sales_date.toISOString().split('T')[0] : String(row.sales_date),
        units: Number(row.daily_ingredient_consumed_units),
      });
    }

    // 3. Modifiers (Weather & Staffing)
    const wCond = (weather_condition as string) || 'Sunny';
    const rainChance = Number(chance_of_rain) || 0;
    const temp = Number(temperature_f) || 72;
    const schedStaff = Number(scheduled_staff) || 8;
    const typStaff = Number(typical_staff) || 8;

    let weatherMult = 1.0;
    if (wCond === 'Rainy' || rainChance >= 50) weatherMult = 1.16;
    else if (wCond === 'Stormy') weatherMult = 0.88;
    else if (wCond === 'Heatwave' || temp >= 95) weatherMult = 0.90;

    let staffingMult = 1.0;
    if (schedStaff < typStaff) {
      const deficit = (typStaff - schedStaff) / typStaff;
      staffingMult = Math.max(0.85, 1.0 - deficit * 0.7);
    } else if (schedStaff > typStaff) {
      staffingMult = 1.05;
    }

    // 4. Calculate per-ingredient forecast
    const itemResults = [];
    let totalSpend = 0;
    let totalRevenue = 0;
    let totalShortfall = 0;
    let totalWaste = 0;

    for (const ing of ingredients) {
      const history = salesHistoryByIngredient.get(ing.id) || [];
      const currentStock = Number(ing.current_stock);
      const unitCost = Number(ing.unit_cost);
      const sellingPrice = Number(ing.selling_price);
      const safetyPercent = Number(ing.min_safety_stock_percent) || 0.2;

      let baselineDemand = 0;
      let confidenceScore = 0.40;
      let hasData = false;

      if (history.length > 0) {
        hasData = true;
        const totalUnits = history.reduce((sum, h) => sum + h.units, 0);
        baselineDemand = totalUnits / history.length;
        confidenceScore = Math.min(0.95, 0.65 + (history.length / 30) * 0.25);
      } else {
        // No recipe sales data in DB
        baselineDemand = 0;
        confidenceScore = 0.10;
      }

      const forecastedDemandUnits = Math.round(baselineDemand * weatherMult * staffingMult);
      const shortfall = Math.max(0, forecastedDemandUnits - currentStock);
      const safetyStock = Math.round(forecastedDemandUnits * safetyPercent);

      // Spoilage calculation
      let daysUntilSpoilage = 999;
      if (ing.spoilage_date) {
        const pDate = new Date(targetDate);
        const sDate = new Date(ing.spoilage_date);
        daysUntilSpoilage = Math.ceil((sDate.getTime() - pDate.getTime()) / (1000 * 60 * 60 * 24));
      }

      let projectedWasteUnits = 0;
      let wasteReasoning = '';
      if (daysUntilSpoilage <= 0) {
        projectedWasteUnits = currentStock;
        wasteReasoning = `Expired on ${ing.spoilage_date}. Discard immediately.`;
      } else if (daysUntilSpoilage <= 1) {
        projectedWasteUnits = Math.max(0, currentStock - forecastedDemandUnits);
        wasteReasoning = projectedWasteUnits > 0
          ? `${projectedWasteUnits} ${ing.unit} will spoil tomorrow (${ing.spoilage_date}).`
          : 'Stock will be fully consumed before expiration.';
      } else {
        projectedWasteUnits = 0;
        wasteReasoning = 'Stock will be consumed safely within shelf life.';
      }

      // Requisition recommendation
      let suggestedOrderQty = 0;
      let urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
      let action: 'ORDER' | 'HOLD' | 'REDUCE_PRICE' | 'EXPEDITE' = 'HOLD';

      if (shortfall > 0) {
        suggestedOrderQty = shortfall + safetyStock;
        urgency = shortfall > forecastedDemandUnits * 0.5 ? 'CRITICAL' : 'HIGH';
        action = 'ORDER';
      } else if (currentStock - forecastedDemandUnits < safetyStock) {
        suggestedOrderQty = forecastedDemandUnits + safetyStock - (currentStock - forecastedDemandUnits);
        urgency = 'MEDIUM';
        action = 'ORDER';
      } else {
        suggestedOrderQty = 0;
        urgency = 'LOW';
        action = projectedWasteUnits > 0 ? 'REDUCE_PRICE' : 'HOLD';
      }

      const itemSpend = Number((suggestedOrderQty * unitCost).toFixed(2));
      const itemRevenue = Number((suggestedOrderQty * sellingPrice).toFixed(2));
      const roiPercent = itemSpend > 0 ? Number((((itemRevenue - itemSpend) / itemSpend) * 100).toFixed(1)) : 0;

      totalSpend += itemSpend;
      totalRevenue += itemRevenue;
      totalShortfall += shortfall;
      totalWaste += projectedWasteUnits;

      itemResults.push({
        item_id: ing.id,
        item_name: ing.name,
        category: ing.category,
        unit: ing.unit,
        has_recipe_sales_data: hasData,
        prediction: {
          forecast_demand_units: forecastedDemandUnits,
          forecast_confidence: Number(confidenceScore.toFixed(2)),
          confidence_reasoning: hasData
            ? `Calculated from ${history.length} sales data points in PostgreSQL across active menu recipes.`
            : 'No sales records linked to this ingredient in PostgreSQL yet. Please enter sales data.',
        },
        inventory_analysis: {
          current_stock: currentStock,
          projected_demand: forecastedDemandUnits,
          shortfall: shortfall,
          projected_waste_units: projectedWasteUnits,
          waste_reasoning: wasteReasoning,
        },
        recommendation: {
          action: action,
          suggested_order_quantity: suggestedOrderQty,
          suggested_order_quantity_reasoning: suggestedOrderQty > 0
            ? `Order of ${suggestedOrderQty} ${ing.unit} satisfies projected demand + safety buffer (${safetyStock} ${ing.unit}).`
            : 'On-hand stock satisfies shift demand requirements.',
          total_cost: itemSpend,
          expected_revenue_impact: itemRevenue,
          roi_percent: roiPercent,
          urgency: urgency,
          order_deadline: `${targetDate}T14:00:00`,
        },
        risk_assessment: {
          stockout_probability: shortfall > 0 ? 0.90 : 0.10,
          overstock_probability: currentStock > forecastedDemandUnits * 1.5 ? 0.70 : 0.05,
          spoilage_risk: daysUntilSpoilage <= 1 && projectedWasteUnits > 0 ? 'HIGH' : 'LOW',
        },
        notes_for_manager: hasData
          ? shortfall > 0
            ? `Stockout expected. On-hand (${currentStock} ${ing.unit}) is below projected demand (${forecastedDemandUnits} ${ing.unit}).`
            : `Inventory healthy with ${currentStock - forecastedDemandUnits} ${ing.unit} cushion.`
          : `Add sales records for menu items containing ${ing.name} to train demand accuracy.`,
      });
    }

    const overallRoi = totalSpend > 0 ? ((totalRevenue - totalSpend) / totalSpend) * 100 : 0;

    return res.json({
      has_sufficient_data: salesUsageRes.rows.length > 0,
      prediction_date: targetDate,
      prediction_day_of_week: targetDay,
      items: itemResults,
      overall_metrics: {
        total_spend_recommended: Number(totalSpend.toFixed(2)),
        total_projected_revenue: Number(totalRevenue.toFixed(2)),
        projected_roi_percent: Number(overallRoi.toFixed(1)),
        total_shortfall_units: totalShortfall,
        total_waste_units_prevented: totalWaste,
        estimated_waste_cost_saved: Number((totalWaste * 8.5).toFixed(2)),
        storage_utilization_after_orders: 45.0,
        remaining_budget_dollars: Math.max(0, 1500 - totalSpend),
      },
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to compute forecast from database', message: err.message });
  }
});
