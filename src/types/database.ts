import { CategoryType } from './supplyChain';

export interface DbRestaurant {
  id: string;
  name: string;
  cuisine_type: string;
  avg_covers_per_day: number;
  address?: string;
  created_at?: string;
}

export interface DbSupplier {
  id: string;
  restaurant_id?: string;
  name: string;
  contact_name?: string;
  email?: string;
  phone?: string;
  lead_time_hours: number;
  min_order_quantity: number;
  reliability_score?: number;
  created_at?: string;
}

export interface DbIngredient {
  id: string;
  restaurant_id?: string;
  name: string;
  category: CategoryType;
  unit: string;
  current_stock: number;
  min_stock_level: number;
  max_stock_level?: number | null;
  shelf_life_days: number;
  spoilage_date?: string;
  unit_cost: number;
  selling_price: number;
  preferred_supplier_id?: string | null;
  preferred_supplier_name?: string;
  storage_info?: string;
  min_safety_stock_percent?: number;
  created_at?: string;
  updated_at?: string;
}

export type InventoryMovementType = 'RECEIVED' | 'CONSUMED' | 'WASTE_SPOILED' | 'ADJUSTMENT';

export interface DbInventoryMovement {
  id: string;
  ingredient_id: string;
  ingredient_name?: string;
  ingredient_unit?: string;
  movement_type: InventoryMovementType;
  quantity: number;
  previous_stock: number;
  new_stock: number;
  reference_order_id?: string | null;
  notes?: string;
  created_at: string;
}

export interface DbRecipeIngredient {
  id?: string;
  menu_item_id?: string;
  ingredient_id: string;
  ingredient_name?: string;
  ingredient_category?: string;
  ingredient_unit?: string;
  ingredient_current_stock?: number;
  ingredient_unit_cost?: number;
  quantity_required: number;
  unit: string;
}

export interface DbMenuItem {
  id: string;
  restaurant_id?: string;
  name: string;
  category: string;
  price: number;
  cost?: number;
  margin_percent?: number;
  description?: string;
  is_active: boolean;
  recipes?: DbRecipeIngredient[];
  created_at?: string;
}

export interface DbSalesRecord {
  id: string;
  restaurant_id?: string;
  menu_item_id: string;
  menu_item_name?: string;
  menu_item_price?: number;
  menu_item_category?: string;
  sales_date: string;
  quantity_sold: number;
  revenue: number;
  sales_channel?: string;
  location?: string;
  created_at?: string;
}

export type PurchaseOrderStatus = 'DRAFT' | 'CONFIRMED' | 'DELIVERED' | 'CANCELLED';

export interface DbPurchaseOrderItem {
  id?: string;
  purchase_order_id?: string;
  ingredient_id: string;
  ingredient_name?: string;
  ingredient_unit?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface DbPurchaseOrder {
  id: string;
  restaurant_id?: string;
  supplier_id: string;
  supplier_name?: string;
  supplier_contact?: string;
  supplier_email?: string;
  supplier_phone?: string;
  supplier_lead_time_hours?: number;
  status: PurchaseOrderStatus;
  total_cost: number;
  order_date: string;
  expected_delivery_date?: string;
  notes?: string;
  items?: DbPurchaseOrderItem[];
  created_at?: string;
}

export interface DbForecastResponse {
  has_sufficient_data: boolean;
  prediction_date: string;
  prediction_day_of_week: string;
  items: any[];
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
  message?: string;
}

export interface DbHealthStatus {
  connected: boolean;
  message: string;
  database?: string;
}
