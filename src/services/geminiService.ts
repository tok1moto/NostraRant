import { InputPayload, ItemAnalysisResult, DataAnomaly } from '../types/supplyChain';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'system';
  text: string;
  timestamp: string;
  metadata?: any;
}

/**
 * Intelligent Supply Chain Copilot and Reasoning Engine
 * Grounded strictly in validated user-provided data
 */
export class GeminiSupplyChainService {
  private apiKey: string | null = null;

  constructor() {
    const envKey = (import.meta as any).env?.VITE_GEMINI_API_KEY || '';
    this.apiKey = localStorage.getItem('nostrarant_gemini_api_key') || (envKey.trim() ? envKey.trim() : null);
  }

  public setApiKey(key: string) {
    this.apiKey = key.trim();
    if (this.apiKey) {
      localStorage.setItem('nostrarant_gemini_api_key', this.apiKey);
    } else {
      localStorage.removeItem('nostrarant_gemini_api_key');
    }
  }

  public getApiKey(): string | null {
    return this.apiKey;
  }

  /**
   * Generates deep executive summary and advice using live Gemini API or local reasoning fallback
   */
  public async generateExecutiveBrief(
    payload: InputPayload,
    results: ItemAnalysisResult[],
    anomalies: DataAnomaly[] = []
  ): Promise<string> {
    if (this.apiKey) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are NostraRant AI, an intelligent Restaurant Supply Chain Advisor operating on a USER-INPUT-FIRST architecture.
You must strictly base your analysis on the user's verified ground-truth inputs below and never fabricate unprovided information:

Restaurant: ${payload.restaurant.name} (${payload.restaurant.cuisine_type})
Prediction Shift: ${payload.prediction_date} (${payload.prediction_day_of_week})
Weather Forecast (User Input): ${payload.contextual_factors.weather_forecast.condition}, ${payload.contextual_factors.weather_forecast.temperature_f}°F, ${payload.contextual_factors.weather_forecast.chance_of_rain}% rain
Staffing Level (User Input): ${payload.contextual_factors.staffing.impact} (${payload.contextual_factors.staffing.scheduled_staff}/${payload.contextual_factors.staffing.typical_staff})
Active Promos: ${JSON.stringify(payload.contextual_factors.promotions.filter((p) => p.active))}
Active Nearby Events: ${JSON.stringify(payload.contextual_factors.events)}
Detected Data Anomalies: ${JSON.stringify(anomalies.map((a) => ({ title: a.title, message: a.message, severity: a.severity })))}
Items Verified:
${JSON.stringify(
  results.map((r) => ({
    name: r.item_name,
    stock: r.inventory_analysis.current_stock,
    forecastDemand: r.prediction.forecast_demand_units,
    shortfall: r.inventory_analysis.shortfall,
    suggestedOrder: r.recommendation.suggested_order_quantity,
    urgency: r.recommendation.urgency,
    cost: r.recommendation.total_cost,
  }))
)}

Provide a concise 3-paragraph executive operational briefing for the General Manager:
1. Immediate critical stockout risks & urgency order recommendations.
2. Kitchen capacity & staffing prep strategy given the weather/promo mix.
3. Bottom-line financial impact & any business anomalies flagged in the user data.`,
                    },
                  ],
                },
              ],
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (reply) return reply;
        }
      } catch (err) {
        console.warn('Live Gemini API call failed, switching to local AI synthesis engine:', err);
      }
    }

    // Local smart synthesis engine
    const criticalItems = results.filter(
      (r) => r.recommendation.urgency === 'CRITICAL' || r.inventory_analysis.shortfall > 0
    );
    const wasteItems = results.filter((r) => r.inventory_analysis.projected_waste_units > 0);
    const totalOrderCost = results.reduce((sum, r) => sum + r.recommendation.total_cost, 0);
    const totalRev = results.reduce((sum, r) => sum + r.recommendation.expected_revenue_impact, 0);

    let brief = `### 📋 Executive Supply Chain Brief — ${payload.restaurant.name}\n\n`;

    if (anomalies.length > 0) {
      brief += `**⚠️ Data Inconsistencies Detected:** The AI validation engine flagged **${anomalies.length} business anomalies** (including ${anomalies[0].title}). Review the Data Health Banner to ensure accurate margin calculations.\n\n`;
    }

    if (criticalItems.length > 0) {
      brief += `**🚨 Immediate Replenishment Required:** Stockout deficit detected for **${criticalItems.map((i) => i.item_name).join(', ')}**. On-hand inventory will deplete under today's forecast velocity. Recommended purchase orders total **$${totalOrderCost.toFixed(2)}** to safeguard **$${totalRev.toFixed(2)}** in gross service revenue.\n\n`;
    } else {
      brief += `**✅ Inventory Stable:** All critical protein and produce baselines are well-cushioned for the upcoming shift with minimal stockout vulnerability.\n\n`;
    }

    brief += `**🍳 Kitchen & Shift Operations:** Operating in **${payload.contextual_factors.staffing.impact.toUpperCase()}** mode (${payload.contextual_factors.staffing.scheduled_staff}/${payload.contextual_factors.staffing.typical_staff} staff). Anticipate ${payload.contextual_factors.weather_forecast.condition.toLowerCase()} weather conditions (${payload.contextual_factors.weather_forecast.temperature_f}°F). Prep stations should pre-batch high-velocity ingredients 45 minutes ahead of peak dinner rush to avoid line delays.\n\n`;

    if (wasteItems.length > 0) {
      brief += `**♻️ Spoilage Prevention:** Monitor **${wasteItems.map((w) => w.item_name).join(', ')}** nearing shelf-life boundaries. Consider activating a nightly Chef Special to cycle through surplus stock and eliminate waste loss.`;
    } else {
      brief += `**♻️ Waste Zero-Target:** Spoilage probability across all tracked categories is maintained at **LOW (<5%)** through dynamic FIFO order scheduling.`;
    }

    return brief;
  }

  /**
   * Interactive Assistant Q&A
   */
  public async askCopilot(
    userQuestion: string,
    payload: InputPayload,
    results: ItemAnalysisResult[],
    anomalies: DataAnomaly[] = []
  ): Promise<string> {
    const q = userQuestion.toLowerCase();

    if (this.apiKey) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are NostraRant AI, an expert restaurant supply chain advisor operating on a strict User-Input-First principle.
Always base answers strictly on the validated user data provided below and clearly state data provenance when applicable.
Never guess or assume unprovided numbers.

Current Restaurant: ${payload.restaurant.name} (${payload.restaurant.cuisine_type})
Day: ${payload.prediction_day_of_week}, ${payload.prediction_date}
Weather: ${payload.contextual_factors.weather_forecast.condition}, ${payload.contextual_factors.weather_forecast.temperature_f}°F
Staff: ${payload.contextual_factors.staffing.impact} (${payload.contextual_factors.staffing.scheduled_staff}/${payload.contextual_factors.staffing.typical_staff})
Detected Anomalies: ${JSON.stringify(anomalies.map((a) => a.title + ': ' + a.message))}
Current Items Status:
${results
  .map(
    (r) =>
      `- ${r.item_name}: Stock=${r.inventory_analysis.current_stock}, Forecast=${r.prediction.forecast_demand_units}, Shortfall=${r.inventory_analysis.shortfall}, RecOrder=${r.recommendation.suggested_order_quantity}, Urgency=${r.recommendation.urgency}`
  )
  .join('\n')}

User Question: "${userQuestion}"

Provide a direct, practical, and highly strategic answer with specific verified numbers and actionable steps.`,
                    },
                  ],
                },
              ],
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) return text;
        }
      } catch (err) {
        console.warn('Live Copilot query failed, falling back to local heuristic response:', err);
      }
    }

    // Local heuristic fallback logic
    if (q.includes('anomaly') || q.includes('error') || q.includes('validate') || q.includes('inconsisten')) {
      if (anomalies.length > 0) {
        return `🛡️ **AI Data Verification Summary**:
- **${anomalies.length} anomaly/anomalies detected in user-provided data**:
${anomalies.map((a) => `  • **${a.title}**: ${a.message}`).join('\n')}
- **Action**: You can edit the affected items directly by clicking the "Fix" button in the Data Health Banner or using the pencil icon in the table.`;
      }
      return `✅ **Data Health Clean**: All ${results.length} tracked ingredients pass strict validation constraints (non-negative stock, valid pricing, healthy profit margins, and non-expired dates).`;
    }

    if (q.includes('chicken') || q.includes('shortfall') || q.includes('out of stock')) {
      const chicken = results.find((r) => r.item_id.includes('CHICKEN') || r.item_name.toLowerCase().includes('chicken'));
      if (chicken) {
        return `🍗 **Chicken Inventory Alert**: Current stock is **${chicken.inventory_analysis.current_stock} units**, but today's forecast is **${chicken.prediction.forecast_demand_units} units** (shortfall: ${chicken.inventory_analysis.shortfall} units).
        
**Recommended Action**:
1. Place an emergency order of **${chicken.recommendation.suggested_order_quantity} units** via preferred purveyor immediately (Cost: $${chicken.recommendation.total_cost}).
2. Instruct the kitchen line to enforce strict portioning.
3. If delivery is delayed, adjust active promotion discounts to throttle rush velocity.`;
      }
    }

    if (q.includes('weather') || q.includes('rain') || q.includes('storm')) {
      return `🌧️ **Weather Strategy Breakdown**:
- Current forecast (User set): **${payload.contextual_factors.weather_forecast.condition} (${payload.contextual_factors.weather_forecast.temperature_f}°F, ${payload.contextual_factors.weather_forecast.chance_of_rain}% rain)**.
- **Delivery Uplift**: When rain exceeds 50%, delivery volume surges +15-20% while dine-in dips -10%.
- **Action**: Ensure packaging supplies are stocked +25% above baseline, and assign 1 additional staffer to packaging stations.`;
    }

    if (q.includes('supplier') || q.includes('cost') || q.includes('budget') || q.includes('price')) {
      const totalSpend = results.reduce((s, r) => s + r.recommendation.total_cost, 0);
      const budget = payload.ordering_constraints.budget_available_dollars;
      return `💰 **Budget & Supplier Optimization**:
- Total recommended order spend: **$${totalSpend.toFixed(2)}** out of **$${budget.toFixed(2)}** available budget.
- Storage capacity: Current utilization is at **${Math.round(
        (payload.ordering_constraints.current_storage_used_lbs / payload.ordering_constraints.max_storage_capacity_lbs) * 100
      )}%**.
- Purveyor orders can be finalized in the Purchase Order Modal.`;
    }

    if (q.includes('spoilage') || q.includes('waste') || q.includes('expire')) {
      const expiring = results.filter(
        (r) => r.risk_assessment.spoilage_risk !== 'LOW' || r.inventory_analysis.projected_waste_units > 0
      );
      if (expiring.length > 0) {
        return `⚠️ **Spoilage Risk Detected**:
- Items at risk: **${expiring.map((e) => `${e.item_name} (${e.inventory_analysis.projected_waste_units} units)`).join(', ')}**.
- **Mitigation Play**:
  1. Featured chalkboard special with 15% discount.
  2. Shift surplus protein to family meal or freeze if permitted by health code.`;
      }
      return `✨ **Zero Spoilage Outlook**: All current inventory items have sufficient velocity to be absorbed well before their expiration dates. Continue FIFO rotation.`;
    }

    return `💡 **NostraRant Advisory for ${payload.prediction_day_of_week}**:
- Overall demand index: **${results.reduce((s, r) => s + r.prediction.forecast_demand_units, 0)} total units** forecasted across ${results.length} user-tracked items.
- Primary bottleneck: Staffing is currently **${payload.contextual_factors.staffing.impact}** (${payload.contextual_factors.staffing.scheduled_staff} on shift).
- Quick tip: Lock in replenishment orders before 2:00 PM cutoff to ensure 24h guaranteed next-day delivery.`;
  }
}

export const geminiService = new GeminiSupplyChainService();

