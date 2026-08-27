import {
  DbRestaurant,
  DbSupplier,
  DbIngredient,
  DbInventoryMovement,
  DbMenuItem,
  DbSalesRecord,
  DbPurchaseOrder,
  DbForecastResponse,
  DbHealthStatus,
} from '../types/database';

class ApiClient {
  private baseUrl = '/api';

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    try {
      const res = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });

      if (!res.ok) {
        let errMsg = `Request failed with status ${res.status}`;
        try {
          const errData = await res.json();
          errMsg = errData.message || errData.error || errMsg;
        } catch {
          // ignore json parse error
        }
        throw new Error(errMsg);
      }

      return await res.json();
    } catch (err: any) {
      console.warn(`[ApiClient Error] ${endpoint}:`, err.message);
      throw err;
    }
  }

  // Health
  public async getHealth(): Promise<DbHealthStatus> {
    try {
      return await this.request<DbHealthStatus>('/health');
    } catch (err: any) {
      return { connected: false, message: err.message || 'Cannot reach API server' };
    }
  }

  // Safe Data Reset
  public async resetData(): Promise<{ success: boolean; message: string }> {
    return await this.request<{ success: boolean; message: string }>('/system/reset', {
      method: 'POST',
      body: JSON.stringify({ confirmation_token: 'CONFIRM_RESET_ALL_DATA' }),
    });
  }

  // Restaurant
  public async getRestaurant(): Promise<{ restaurant: DbRestaurant | null }> {
    return await this.request<{ restaurant: DbRestaurant | null }>('/restaurants');
  }

  public async saveRestaurant(restaurant: Partial<DbRestaurant>): Promise<{ restaurant: DbRestaurant; message: string }> {
    return await this.request<{ restaurant: DbRestaurant; message: string }>('/restaurants', {
      method: 'POST',
      body: JSON.stringify(restaurant),
    });
  }

  // Suppliers
  public async getSuppliers(): Promise<{ suppliers: DbSupplier[] }> {
    return await this.request<{ suppliers: DbSupplier[] }>('/suppliers');
  }

  public async createSupplier(supplier: Partial<DbSupplier>): Promise<{ supplier: DbSupplier; message: string }> {
    return await this.request<{ supplier: DbSupplier; message: string }>('/suppliers', {
      method: 'POST',
      body: JSON.stringify(supplier),
    });
  }

  public async updateSupplier(id: string, supplier: Partial<DbSupplier>): Promise<{ supplier: DbSupplier; message: string }> {
    return await this.request<{ supplier: DbSupplier; message: string }>(`/suppliers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(supplier),
    });
  }

  public async deleteSupplier(id: string): Promise<{ success: boolean; message: string }> {
    return await this.request<{ success: boolean; message: string }>(`/suppliers/${id}`, {
      method: 'DELETE',
    });
  }

  // Ingredients & Inventory
  public async getIngredients(): Promise<{ ingredients: DbIngredient[] }> {
    return await this.request<{ ingredients: DbIngredient[] }>('/ingredients');
  }

  public async createIngredient(ingredient: Partial<DbIngredient>): Promise<{ ingredient: DbIngredient; message: string }> {
    return await this.request<{ ingredient: DbIngredient; message: string }>('/ingredients', {
      method: 'POST',
      body: JSON.stringify(ingredient),
    });
  }

  public async updateIngredient(id: string, ingredient: Partial<DbIngredient>): Promise<{ ingredient: DbIngredient; message: string }> {
    return await this.request<{ ingredient: DbIngredient; message: string }>(`/ingredients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(ingredient),
    });
  }

  public async deleteIngredient(id: string): Promise<{ success: boolean; message: string }> {
    return await this.request<{ success: boolean; message: string }>(`/ingredients/${id}`, {
      method: 'DELETE',
    });
  }

  // Inventory Movements (Audit Trail)
  public async getMovements(ingredientId?: string): Promise<{ movements: DbInventoryMovement[] }> {
    const queryStr = ingredientId ? `?ingredient_id=${ingredientId}` : '';
    return await this.request<{ movements: DbInventoryMovement[] }>(`/inventory/movements${queryStr}`);
  }

  public async recordMovement(params: {
    ingredient_id: string;
    movement_type: 'RECEIVED' | 'CONSUMED' | 'WASTE_SPOILED' | 'ADJUSTMENT';
    quantity: number;
    notes?: string;
  }): Promise<{ movement: DbInventoryMovement; ingredient: DbIngredient; message: string }> {
    return await this.request<{ movement: DbInventoryMovement; ingredient: DbIngredient; message: string }>(
      '/inventory/movements',
      {
        method: 'POST',
        body: JSON.stringify(params),
      }
    );
  }

  // Menu Items & Recipes
  public async getMenuItems(): Promise<{ menu_items: DbMenuItem[] }> {
    return await this.request<{ menu_items: DbMenuItem[] }>('/menu-items');
  }

  public async saveMenuItem(menuItem: Partial<DbMenuItem>): Promise<{ menu_item: DbMenuItem; message: string }> {
    const isUpdate = !!menuItem.id;
    return await this.request<{ menu_item: DbMenuItem; message: string }>(
      isUpdate ? `/menu-items/${menuItem.id}` : '/menu-items',
      {
        method: isUpdate ? 'PUT' : 'POST',
        body: JSON.stringify(menuItem),
      }
    );
  }

  public async deleteMenuItem(id: string): Promise<{ success: boolean; message: string }> {
    return await this.request<{ success: boolean; message: string }>(`/menu-items/${id}`, {
      method: 'DELETE',
    });
  }

  // Sales History
  public async getSales(): Promise<{ sales: DbSalesRecord[] }> {
    return await this.request<{ sales: DbSalesRecord[] }>('/sales');
  }

  public async recordSale(sale: Partial<DbSalesRecord>): Promise<{ sale: DbSalesRecord; message: string }> {
    return await this.request<{ sale: DbSalesRecord; message: string }>('/sales', {
      method: 'POST',
      body: JSON.stringify(sale),
    });
  }

  public async bulkImportSales(records: Partial<DbSalesRecord>[]): Promise<{ success: boolean; inserted_count: number; message: string }> {
    return await this.request<{ success: boolean; inserted_count: number; message: string }>('/sales/bulk', {
      method: 'POST',
      body: JSON.stringify({ records }),
    });
  }

  public async deleteSale(id: string): Promise<{ success: boolean; message: string }> {
    return await this.request<{ success: boolean; message: string }>(`/sales/${id}`, {
      method: 'DELETE',
    });
  }

  // Purchase Orders
  public async getPurchaseOrders(): Promise<{ purchase_orders: DbPurchaseOrder[] }> {
    return await this.request<{ purchase_orders: DbPurchaseOrder[] }>('/purchase-orders');
  }

  public async createPurchaseOrder(po: Partial<DbPurchaseOrder>): Promise<{ purchase_order: DbPurchaseOrder; message: string }> {
    return await this.request<{ purchase_order: DbPurchaseOrder; message: string }>('/purchase-orders', {
      method: 'POST',
      body: JSON.stringify(po),
    });
  }

  public async updatePoStatus(id: string, status: 'DRAFT' | 'CONFIRMED' | 'DELIVERED' | 'CANCELLED'): Promise<{ purchase_order: DbPurchaseOrder; message: string }> {
    return await this.request<{ purchase_order: DbPurchaseOrder; message: string }>(`/purchase-orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  public async deletePurchaseOrder(id: string): Promise<{ success: boolean; message: string }> {
    return await this.request<{ success: boolean; message: string }>(`/purchase-orders/${id}`, {
      method: 'DELETE',
    });
  }

  // Dynamic PostgreSQL-Grounded Demand Forecast
  public async getForecast(params?: {
    prediction_date?: string;
    weather_condition?: string;
    temperature_f?: number;
    chance_of_rain?: number;
    scheduled_staff?: number;
    typical_staff?: number;
  }): Promise<DbForecastResponse> {
    const searchParams = new URLSearchParams();
    if (params?.prediction_date) searchParams.append('prediction_date', params.prediction_date);
    if (params?.weather_condition) searchParams.append('weather_condition', params.weather_condition);
    if (params?.temperature_f !== undefined) searchParams.append('temperature_f', String(params.temperature_f));
    if (params?.chance_of_rain !== undefined) searchParams.append('chance_of_rain', String(params.chance_of_rain));
    if (params?.scheduled_staff !== undefined) searchParams.append('scheduled_staff', String(params.scheduled_staff));
    if (params?.typical_staff !== undefined) searchParams.append('typical_staff', String(params.typical_staff));

    const qs = searchParams.toString();
    return await this.request<DbForecastResponse>(`/forecast${qs ? `?${qs}` : ''}`);
  }

  // AI Copilot grounded in PostgreSQL
  public async askAi(question: string, mode: 'chat' | 'brief' = 'chat'): Promise<{ reply: string; is_empty_state?: boolean }> {
    return await this.request<{ reply: string; is_empty_state?: boolean }>('/ai/copilot', {
      method: 'POST',
      body: JSON.stringify({ question, mode }),
    });
  }
}

export const apiClient = new ApiClient();
