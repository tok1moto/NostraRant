-- PostgreSQL Schema for NostraRant Restaurant Supply Chain Platform

-- 1. Restaurants
CREATE TABLE IF NOT EXISTS restaurants (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    cuisine_type VARCHAR(100),
    avg_covers_per_day INT DEFAULT 0 CHECK (avg_covers_per_day >= 0),
    address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Suppliers
CREATE TABLE IF NOT EXISTS suppliers (
    id VARCHAR(64) PRIMARY KEY,
    restaurant_id VARCHAR(64) REFERENCES restaurants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    contact_name VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    lead_time_hours INT DEFAULT 24 CHECK (lead_time_hours >= 0),
    min_order_quantity NUMERIC(10,2) DEFAULT 0 CHECK (min_order_quantity >= 0),
    reliability_score NUMERIC(3,2) DEFAULT 0.95,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Ingredients
CREATE TABLE IF NOT EXISTS ingredients (
    id VARCHAR(64) PRIMARY KEY,
    restaurant_id VARCHAR(64) REFERENCES restaurants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('protein', 'produce', 'dairy', 'bakery', 'dry_goods', 'beverage', 'other')),
    unit VARCHAR(30) NOT NULL,
    current_stock NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
    min_stock_level NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (min_stock_level >= 0),
    max_stock_level NUMERIC(12,2),
    shelf_life_days INT NOT NULL DEFAULT 7 CHECK (shelf_life_days > 0),
    spoilage_date DATE,
    unit_cost NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (unit_cost >= 0),
    selling_price NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (selling_price >= 0),
    preferred_supplier_id VARCHAR(64) REFERENCES suppliers(id) ON DELETE SET NULL,
    storage_info VARCHAR(255),
    min_safety_stock_percent NUMERIC(4,2) DEFAULT 0.20,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Inventory Movements (Audit Trail)
CREATE TABLE IF NOT EXISTS inventory_movements (
    id VARCHAR(64) PRIMARY KEY,
    ingredient_id VARCHAR(64) REFERENCES ingredients(id) ON DELETE CASCADE,
    movement_type VARCHAR(50) NOT NULL CHECK (movement_type IN ('RECEIVED', 'CONSUMED', 'WASTE_SPOILED', 'ADJUSTMENT')),
    quantity NUMERIC(12,2) NOT NULL,
    previous_stock NUMERIC(12,2) NOT NULL,
    new_stock NUMERIC(12,2) NOT NULL,
    reference_order_id VARCHAR(64),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Menu Items
CREATE TABLE IF NOT EXISTS menu_items (
    id VARCHAR(64) PRIMARY KEY,
    restaurant_id VARCHAR(64) REFERENCES restaurants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    price NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (price >= 0),
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Recipes (Ingredient consumption mapping per menu item)
CREATE TABLE IF NOT EXISTS recipes (
    id VARCHAR(64) PRIMARY KEY,
    menu_item_id VARCHAR(64) REFERENCES menu_items(id) ON DELETE CASCADE,
    ingredient_id VARCHAR(64) REFERENCES ingredients(id) ON DELETE CASCADE,
    quantity_required NUMERIC(12,4) NOT NULL CHECK (quantity_required > 0),
    unit VARCHAR(30) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT uq_recipe_item_ingredient UNIQUE(menu_item_id, ingredient_id)
);

-- 7. Sales Records (Historical Demand Truth)
CREATE TABLE IF NOT EXISTS sales_records (
    id VARCHAR(64) PRIMARY KEY,
    restaurant_id VARCHAR(64) REFERENCES restaurants(id) ON DELETE CASCADE,
    menu_item_id VARCHAR(64) REFERENCES menu_items(id) ON DELETE CASCADE,
    sales_date DATE NOT NULL,
    quantity_sold INT NOT NULL CHECK (quantity_sold >= 0),
    revenue NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (revenue >= 0),
    sales_channel VARCHAR(50) DEFAULT 'DINE_IN',
    location VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. Purchase Orders
CREATE TABLE IF NOT EXISTS purchase_orders (
    id VARCHAR(64) PRIMARY KEY,
    restaurant_id VARCHAR(64) REFERENCES restaurants(id) ON DELETE CASCADE,
    supplier_id VARCHAR(64) REFERENCES suppliers(id) ON DELETE RESTRICT,
    status VARCHAR(50) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'CONFIRMED', 'DELIVERED', 'CANCELLED')),
    total_cost NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (total_cost >= 0),
    order_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expected_delivery_date TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. Purchase Order Items
CREATE TABLE IF NOT EXISTS purchase_order_items (
    id VARCHAR(64) PRIMARY KEY,
    purchase_order_id VARCHAR(64) REFERENCES purchase_orders(id) ON DELETE CASCADE,
    ingredient_id VARCHAR(64) REFERENCES ingredients(id) ON DELETE RESTRICT,
    quantity NUMERIC(12,2) NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(12,2) NOT NULL CHECK (unit_price >= 0),
    total_price NUMERIC(12,2) NOT NULL CHECK (total_price >= 0)
);

-- 10. Forecast Cache & AI Insights
CREATE TABLE IF NOT EXISTS forecast_records (
    id VARCHAR(64) PRIMARY KEY,
    restaurant_id VARCHAR(64) REFERENCES restaurants(id) ON DELETE CASCADE,
    forecast_date DATE NOT NULL,
    ingredient_id VARCHAR(64) REFERENCES ingredients(id) ON DELETE CASCADE,
    forecasted_demand NUMERIC(12,2) NOT NULL,
    confidence_score NUMERIC(4,2) NOT NULL,
    suggested_order_qty NUMERIC(12,2) NOT NULL DEFAULT 0,
    urgency VARCHAR(30) NOT NULL,
    stockout_risk VARCHAR(30) NOT NULL,
    spoilage_risk VARCHAR(30) NOT NULL,
    reasoning TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for high performance querying
CREATE INDEX IF NOT EXISTS idx_ingredients_restaurant ON ingredients(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_ing ON inventory_movements(ingredient_id);
CREATE INDEX IF NOT EXISTS idx_recipes_menu_item ON recipes(menu_item_id);
CREATE INDEX IF NOT EXISTS idx_sales_restaurant_date ON sales_records(restaurant_id, sales_date);
CREATE INDEX IF NOT EXISTS idx_po_restaurant ON purchase_orders(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_forecast_date ON forecast_records(restaurant_id, forecast_date);
