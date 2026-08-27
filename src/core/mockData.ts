import { InputPayload } from '../types/supplyChain';

export const THE_GRILL_HOUSE_PAYLOAD: InputPayload = {
  restaurant: {
    id: "rest_grill_house",
    name: "The Grill House",
    cuisine_type: "American/BBQ",
    avg_covers_per_day: 150,
    address: "742 Evergreen Terrace, Downtown Sector"
  },
  prediction_date: "2025-08-28",
  prediction_day_of_week: "Thursday",
  inventory_snapshot: [
    {
      item_id: "CHICKEN_BREAST",
      item_name: "Chicken Breast",
      current_stock: 25,
      unit: "lbs",
      spoilage_date: "2025-08-30",
      unit_cost: 8.50,
      selling_price: 24.99,
      category: "protein",
      min_safety_stock_percent: 0.20
    },
    {
      item_id: "PRIME_RIBEYE",
      item_name: "Prime Ribeye Steak (12oz)",
      current_stock: 35,
      unit: "lbs",
      spoilage_date: "2025-09-02",
      unit_cost: 16.50,
      selling_price: 44.00,
      category: "protein",
      min_safety_stock_percent: 0.25
    },
    {
      item_id: "SMOKED_PORK_RIBS",
      item_name: "St. Louis Pork Ribs",
      current_stock: 40,
      unit: "lbs",
      spoilage_date: "2025-08-31",
      unit_cost: 6.20,
      selling_price: 28.50,
      category: "protein",
      min_safety_stock_percent: 0.15
    },
    {
      item_id: "ROMAINE_LETTUCE",
      item_name: "Fresh Romaine Hearts",
      current_stock: 18,
      unit: "lbs",
      spoilage_date: "2025-08-29",
      unit_cost: 2.10,
      selling_price: 12.00,
      category: "produce",
      min_safety_stock_percent: 0.20
    },
    {
      item_id: "HEAVY_CREAM",
      item_name: "Heavy Whipping Cream 36%",
      current_stock: 14,
      unit: "quarts",
      spoilage_date: "2025-09-06",
      unit_cost: 4.80,
      selling_price: 14.50,
      category: "dairy",
      min_safety_stock_percent: 0.15
    },
    {
      item_id: "SIGNATURE_BBQ_SAUCE",
      item_name: "Hickory Smoke BBQ Sauce",
      current_stock: 13,
      unit: "gallons",
      spoilage_date: "2025-10-15",
      unit_cost: 12.00,
      selling_price: 32.00,
      category: "dry_goods",
      min_safety_stock_percent: 0.10
    }
  ],
  historical_data: {
    past_30_days: [
      { date: "2025-07-29", day_of_week: "Thursday", units_sold: 35, weather: "Sunny, 85°F", staff_level: "Full", promo_active: false },
      { date: "2025-08-05", day_of_week: "Thursday", units_sold: 42, weather: "Rainy, 72°F", staff_level: "Full", promo_active: false },
      { date: "2025-08-12", day_of_week: "Thursday", units_sold: 38, weather: "Sunny, 82°F", staff_level: "Full", promo_active: false },
      { date: "2025-08-19", day_of_week: "Thursday", units_sold: 39, weather: "Cloudy, 78°F", staff_level: "Full", promo_active: false },
      { date: "2025-08-20", day_of_week: "Friday", units_sold: 52, weather: "Sunny, 80°F", staff_level: "Full", promo_active: false },
      { date: "2025-08-21", day_of_week: "Saturday", units_sold: 58, weather: "Sunny, 84°F", staff_level: "Full", promo_active: false }
    ],
    past_90_days_summary: {
      avg_daily_units: 38,
      max_daily_units: 65,
      min_daily_units: 18,
      std_deviation: 12
    }
  },
  contextual_factors: {
    weather_forecast: {
      condition: "Sunny",
      temperature_f: 88,
      chance_of_rain: 10
    },
    staffing: {
      scheduled_staff: 12,
      typical_staff: 14,
      impact: "understaffed"
    },
    promotions: [
      {
        name: "Chicken Special",
        discount_percent: 15,
        expected_impact: "25% higher sales",
        active: true
      }
    ],
    events: [
      {
        name: "Food Festival",
        distance_miles: 2,
        expected_foot_traffic_impact: "lower",
        category: "Festival"
      }
    ]
  },
  ordering_constraints: {
    max_storage_capacity_lbs: 200,
    current_storage_used_lbs: 145,
    budget_available_dollars: 500,
    preferred_suppliers: [
      {
        supplier_id: "SUPPLIER_A",
        name: "Prime Meat Purveyors",
        lead_time_hours: 24,
        price_per_unit: 8.10,
        reliability_score: 98
      },
      {
        supplier_id: "SUPPLIER_B",
        name: "Valley Fresh Produce",
        lead_time_hours: 12,
        price_per_unit: 2.00,
        reliability_score: 95
      }
    ]
  }
};

export const SAKURA_SUSHI_PAYLOAD: InputPayload = {
  restaurant: {
    id: "rest_sakura_sushi",
    name: "Sakura Lounge & Sushi Bar",
    cuisine_type: "Japanese / Sushi",
    avg_covers_per_day: 180,
    address: "101 Harbor Bay Blvd, Waterfront"
  },
  prediction_date: "2025-08-29",
  prediction_day_of_week: "Friday",
  inventory_snapshot: [
    {
      item_id: "SALMON_SASHIMI",
      item_name: "Atlantic Salmon (Sashimi Grade)",
      current_stock: 15,
      unit: "lbs",
      spoilage_date: "2025-08-30",
      unit_cost: 14.20,
      selling_price: 38.00,
      category: "protein",
      min_safety_stock_percent: 0.25
    },
    {
      item_id: "BLUEFIN_TUNA",
      item_name: "Bluefin Tuna Akami",
      current_stock: 10,
      unit: "lbs",
      spoilage_date: "2025-08-30",
      unit_cost: 22.00,
      selling_price: 52.00,
      category: "protein",
      min_safety_stock_percent: 0.20
    },
    {
      item_id: "HASS_AVOCADOS",
      item_name: "Hass Avocados (Ripe)",
      current_stock: 22,
      unit: "lbs",
      spoilage_date: "2025-08-31",
      unit_cost: 3.50,
      selling_price: 11.00,
      category: "produce",
      min_safety_stock_percent: 0.15
    },
    {
      item_id: "KOSHIHIKARI_RICE",
      item_name: "Premium Koshihikari Rice",
      current_stock: 50,
      unit: "lbs",
      spoilage_date: "2025-11-30",
      unit_cost: 1.80,
      selling_price: 8.00,
      category: "dry_goods",
      min_safety_stock_percent: 0.10
    }
  ],
  historical_data: {
    past_30_days: [
      { date: "2025-08-01", day_of_week: "Friday", units_sold: 48, weather: "Rainy, 68°F", staff_level: "Full", promo_active: false },
      { date: "2025-08-08", day_of_week: "Friday", units_sold: 54, weather: "Sunny, 75°F", staff_level: "Full", promo_active: false },
      { date: "2025-08-15", day_of_week: "Friday", units_sold: 50, weather: "Cloudy, 72°F", staff_level: "Full", promo_active: false },
      { date: "2025-08-22", day_of_week: "Friday", units_sold: 56, weather: "Rainy, 65°F", staff_level: "Full", promo_active: false }
    ],
    past_90_days_summary: {
      avg_daily_units: 45,
      max_daily_units: 72,
      min_daily_units: 20,
      std_deviation: 10
    }
  },
  contextual_factors: {
    weather_forecast: {
      condition: "Rainy",
      temperature_f: 64,
      chance_of_rain: 85
    },
    staffing: {
      scheduled_staff: 15,
      typical_staff: 15,
      impact: "full"
    },
    promotions: [
      {
        name: "Omakase Friday Night",
        discount_percent: 10,
        expected_impact: "20% surge in fish demand",
        active: true
      }
    ],
    events: [
      {
        name: "Concert in the Park",
        distance_miles: 0.8,
        expected_foot_traffic_impact: "higher",
        category: "Concert"
      }
    ]
  },
  ordering_constraints: {
    max_storage_capacity_lbs: 150,
    current_storage_used_lbs: 97,
    budget_available_dollars: 800,
    preferred_suppliers: [
      {
        supplier_id: "TSUKIJI_SEAFOOD",
        name: "Pacific Cold Chain Express",
        lead_time_hours: 16,
        price_per_unit: 13.80,
        reliability_score: 99
      }
    ]
  }
};

export const BELLA_NAPOLI_PAYLOAD: InputPayload = {
  restaurant: {
    id: "rest_bella_napoli",
    name: "Trattoria Bella Napoli",
    cuisine_type: "Italian / Wood-fired Pizza",
    avg_covers_per_day: 135,
    address: "310 Piazza Grande, Little Italy"
  },
  prediction_date: "2025-08-30",
  prediction_day_of_week: "Saturday",
  inventory_snapshot: [
    {
      item_id: "BURRATA_DOP",
      item_name: "Fresh Burrata Pugliese",
      current_stock: 12,
      unit: "lbs",
      spoilage_date: "2025-08-31",
      unit_cost: 9.20,
      selling_price: 22.00,
      category: "dairy",
      min_safety_stock_percent: 0.25
    },
    {
      item_id: "SAN_MARZANO_TOMATOES",
      item_name: "San Marzano D.O.P. Whole Peeled",
      current_stock: 45,
      unit: "cans",
      spoilage_date: "2026-06-01",
      unit_cost: 3.80,
      selling_price: 16.00,
      category: "dry_goods",
      min_safety_stock_percent: 0.15
    },
    {
      item_id: "CAPUTO_FLOUR_00",
      item_name: "Caputo Tipo 00 Pizza Flour",
      current_stock: 80,
      unit: "lbs",
      spoilage_date: "2025-12-31",
      unit_cost: 1.10,
      selling_price: 18.00,
      category: "dry_goods",
      min_safety_stock_percent: 0.15
    }
  ],
  historical_data: {
    past_30_days: [
      { date: "2025-08-02", day_of_week: "Saturday", units_sold: 62, weather: "Sunny, 78°F", staff_level: "Full", promo_active: false },
      { date: "2025-08-09", day_of_week: "Saturday", units_sold: 68, weather: "Sunny, 80°F", staff_level: "Full", promo_active: false },
      { date: "2025-08-16", day_of_week: "Saturday", units_sold: 65, weather: "Rainy, 70°F", staff_level: "Full", promo_active: false },
      { date: "2025-08-23", day_of_week: "Saturday", units_sold: 70, weather: "Sunny, 77°F", staff_level: "Full", promo_active: false }
    ],
    past_90_days_summary: {
      avg_daily_units: 52,
      max_daily_units: 80,
      min_daily_units: 25,
      std_deviation: 11
    }
  },
  contextual_factors: {
    weather_forecast: {
      condition: "Sunny",
      temperature_f: 76,
      chance_of_rain: 0
    },
    staffing: {
      scheduled_staff: 11,
      typical_staff: 10,
      impact: "overstaffed"
    },
    promotions: [
      {
        name: "Saturday Aperitivo Hour",
        discount_percent: 15,
        expected_impact: "30% appetizer demand",
        active: true
      }
    ],
    events: [
      {
        name: "Italian Heritage Street Fair",
        distance_miles: 0.3,
        expected_foot_traffic_impact: "higher",
        category: "Street Fair"
      }
    ]
  },
  ordering_constraints: {
    max_storage_capacity_lbs: 250,
    current_storage_used_lbs: 137,
    budget_available_dollars: 650,
    preferred_suppliers: [
      {
        supplier_id: "ITALIAN_IMPORTS_CO",
        name: "Campania Direct Distributors",
        lead_time_hours: 24,
        price_per_unit: 8.80,
        reliability_score: 96
      }
    ]
  }
};

export const PRESET_RESTAURANTS = [
  THE_GRILL_HOUSE_PAYLOAD,
  SAKURA_SUSHI_PAYLOAD,
  BELLA_NAPOLI_PAYLOAD
];
