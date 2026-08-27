export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export type WeatherCondition = 'Sunny' | 'Rainy' | 'Cloudy' | 'Snow' | 'Stormy' | 'Heatwave';

export type StaffLevel = 'Understaffed' | 'Full' | 'Overstaffed';

export type CategoryType = 'protein' | 'produce' | 'dairy' | 'bakery' | 'dry_goods' | 'beverage';

export type DataProvenance = 'user' | 'system' | 'ai';

export interface UserItemOverride {
  target_order_quantity?: number;
  safety_stock_percent?: number;
  custom_note?: string;
  is_locked?: boolean;
}

export interface InventoryItem {
  item_id: string;
  item_name: string;
  category: CategoryType;
  current_stock: number;
  unit: string;
  spoilage_date: string;
  unit_cost: number;
  selling_price: number;
  shelf_life_days?: number;
  min_safety_stock_percent?: number;
  user_override?: UserItemOverride;
  provenance?: DataProvenance;
}

export interface HistoricalDayRecord {
  date: string;
  day_of_week: DayOfWeek;
  units_sold: number;
  weather: string;
  staff_level: string;
  promo_active: boolean;
}

export interface HistoricalSummary {
  avg_daily_units: number;
  max_daily_units: number;
  min_daily_units: number;
  std_deviation: number;
}

export interface WeatherForecast {
  condition: WeatherCondition;
  temperature_f: number;
  chance_of_rain: number;
  provenance?: DataProvenance;
}

export interface StaffingContext {
  scheduled_staff: number;
  typical_staff: number;
  impact: 'understaffed' | 'full' | 'overstaffed';
  provenance?: DataProvenance;
}

export interface Promotion {
  id?: string;
  name: string;
  discount_percent: number;
  expected_impact?: string;
  active: boolean;
  provenance?: DataProvenance;
}

export interface EventContext {
  id?: string;
  name: string;
  distance_miles: number;
  expected_foot_traffic_impact: 'lower' | 'neutral' | 'higher';
  category?: string;
  provenance?: DataProvenance;
}

export interface Supplier {
  supplier_id: string;
  name: string;
  lead_time_hours: number;
  price_per_unit: number;
  min_order_quantity?: number;
  reliability_score?: number;
}

export interface OrderingConstraints {
  max_storage_capacity_lbs: number;
  current_storage_used_lbs: number;
  budget_available_dollars: number;
  preferred_suppliers: Supplier[];
  provenance?: DataProvenance;
}

export interface RestaurantProfile {
  id: string;
  name: string;
  cuisine_type: string;
  avg_covers_per_day: number;
  address?: string;
}

export interface InputPayload {
  restaurant: RestaurantProfile;
  prediction_date: string;
  prediction_day_of_week: DayOfWeek;
  inventory_snapshot: InventoryItem[];
  historical_data: {
    past_30_days: HistoricalDayRecord[];
    past_90_days_summary: HistoricalSummary;
  };
  contextual_factors: {
    weather_forecast: WeatherForecast;
    staffing: StaffingContext;
    promotions: Promotion[];
    events: EventContext[];
  };
  ordering_constraints: OrderingConstraints;
}

export interface ItemPrediction {
  forecast_demand_units: number;
  forecast_confidence: number;
  confidence_reasoning: string;
  provenance?: 'ai';
}

export interface InventoryAnalysis {
  current_stock: number;
  projected_demand: number;
  shortfall: number;
  projected_waste_units: number;
  waste_reasoning: string;
  provenance?: 'system';
}

export interface Recommendation {
  action: 'ORDER' | 'HOLD' | 'REDUCE_PRICE' | 'EXPEDITE';
  suggested_order_quantity: number;
  suggested_order_quantity_reasoning: string;
  total_cost: number;
  expected_revenue_impact: number;
  roi_percent: number;
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  order_deadline: string;
  is_user_overridden?: boolean;
  provenance?: 'ai';
}

export interface RiskAssessment {
  stockout_probability: number;
  overstock_probability: number;
  spoilage_risk: 'LOW' | 'MEDIUM' | 'HIGH';
  alternative_scenarios: {
    [key: string]: {
      demand_units: number;
      outcome: string;
    };
  };
  provenance?: 'ai';
}

export interface ItemAnalysisResult {
  item_id: string;
  item_name: string;
  prediction: ItemPrediction;
  inventory_analysis: InventoryAnalysis;
  recommendation: Recommendation;
  risk_assessment: RiskAssessment;
  notes_for_manager: string;
  anomalies?: DataAnomaly[];
}

export interface FullSupplyChainOptimizationResult {
  restaurant: RestaurantProfile;
  prediction_date: string;
  items: ItemAnalysisResult[];
  overall_metrics: {
    total_spend_recommended: number;
    total_projected_revenue: number;
    projected_roi_percent: number;
    total_shortfall_units: number;
    total_waste_units_prevented: number;
    estimated_waste_cost_saved: number;
    storage_utilization_after_orders: number;
    remaining_budget_dollars: number;
  };
}

// Data Precision & Validation Types
export type AnomalySeverity = 'info' | 'warning' | 'critical';

export interface DataAnomaly {
  id: string;
  code: string;
  target_id?: string;
  target_name?: string;
  severity: AnomalySeverity;
  title: string;
  message: string;
  recommendation?: string;
  field?: string;
  can_autofix?: boolean;
}

export interface ValidationError {
  field: string;
  message: string;
  received_value?: any;
}

export interface ValidationResult<T> {
  isValid: boolean;
  data?: T;
  errors: ValidationError[];
  warnings: ValidationError[];
}

export interface DataHealthReport {
  is_valid: boolean;
  total_items: number;
  validated_items_count: number;
  errors: ValidationError[];
  warnings: ValidationError[];
  anomalies: DataAnomaly[];
  last_validated_at: string;
}

