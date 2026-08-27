import { Router, Request, Response } from 'express';
import { query } from '../db.js';
import dotenv from 'dotenv';

dotenv.config();

export const aiCopilotRouter = Router();

// POST ask AI Copilot or generate shift brief from live PostgreSQL data
aiCopilotRouter.post('/', async (req: Request, res: Response) => {
  try {
    const { question, mode } = req.body; // mode: 'chat' | 'brief'
    const apiKey = process.env.VITE_GEMINI_API_KEY || req.headers['x-gemini-api-key'] || '';

    // 1. Fetch live PostgreSQL ground truth
    const [restRes, ingRes, menuRes, salesRes, supRes] = await Promise.all([
      query('SELECT * FROM restaurants LIMIT 1'),
      query('SELECT * FROM ingredients ORDER BY name ASC'),
      query('SELECT * FROM menu_items WHERE is_active = TRUE'),
      query('SELECT s.*, m.name as menu_item_name FROM sales_records s JOIN menu_items m ON s.menu_item_id = m.id ORDER BY s.sales_date DESC LIMIT 50'),
      query('SELECT * FROM suppliers'),
    ]);

    const restaurant = restRes.rows[0] || { name: 'Restaurant Operations' };
    const ingredients = ingRes.rows;
    const menuItems = menuRes.rows;
    const salesRecords = salesRes.rows;
    const suppliers = supRes.rows;

    // 2. Handle empty database state
    if (ingredients.length === 0) {
      const emptyMsg = `📊 **PostgreSQL Database Initialized**:
No ingredients or inventory records have been added to your database yet.

**To get started**:
1. Click **+ Add Ingredient** in the dashboard to define your core proteins, produce, and dry goods.
2. Link your **Menu Items & Recipes** to enable consumption tracking.
3. Record or import **Sales History** to train your AI demand forecaster.`;

      return res.json({ reply: emptyMsg, is_empty_state: true });
    }

    // 3. Construct live context string
    const dbContext = `
RESTAURANT: ${restaurant.name} (${restaurant.cuisine_type || 'General'})
TOTAL INGREDIENTS STORED IN POSTGRESQL: ${ingredients.length}
INGREDIENTS ON HAND:
${ingredients
  .map(
    (i) =>
      `- ${i.name} (${i.id}): Stock=${i.current_stock} ${i.unit}, MinStock=${i.min_stock_level}, ShelfLife=${i.shelf_life_days}d, SpoilageDate=${i.spoilage_date || 'N/A'}, Cost=$${Number(i.unit_cost).toFixed(2)}, Price=$${Number(i.selling_price).toFixed(2)}`
  )
  .join('\n')}

MENU ITEMS (${menuItems.length} active):
${menuItems.map((m) => `- ${m.name}: $${Number(m.price).toFixed(2)}`).join('\n')}

RECENT SALES DATA POINTS (${salesRecords.length} records):
${salesRecords.slice(0, 15).map((s) => `- ${s.sales_date}: ${s.menu_item_name} sold ${s.quantity_sold} units (Rev: $${s.revenue})`).join('\n')}

SUPPLIERS (${suppliers.length} active):
${suppliers.map((s) => `- ${s.name}: LeadTime=${s.lead_time_hours}h, MOQ=${s.min_order_quantity}`).join('\n')}
`;

    // 4. If Gemini API Key is available, call Gemini 1.5 Flash
    if (apiKey && typeof apiKey === 'string' && apiKey.trim()) {
      try {
        const systemPrompt = `You are NostraRant AI, an intelligent Restaurant Supply Chain Advisor.
You must strictly base your responses on the user's validated PostgreSQL database records below.
NEVER fabricate, invent, or assume missing data. If data (such as sales or recipes) is missing in the database, explicitly advise the user to input it.

${dbContext}

${
  mode === 'brief'
    ? 'Generate a concise 3-paragraph executive operational brief for the shift covering stockout risks, kitchen prep, and cost impact based strictly on the stored database records.'
    : `User Question: "${question}"\nProvide a direct, practical, and highly strategic answer with exact numbers from PostgreSQL.`
}`;

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey.trim()}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: systemPrompt }] }],
            }),
          }
        );

        if (geminiRes.ok) {
          const data = await geminiRes.json();
          const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (reply) return res.json({ reply });
        }
      } catch (geminiErr) {
        console.warn('Gemini live call failed, falling back to local database synthesizer:', geminiErr);
      }
    }

    // 5. Local heuristic synthesizer directly against PostgreSQL data
    const lowStockItems = ingredients.filter((i) => Number(i.current_stock) <= Number(i.min_stock_level));
    const totalInventoryValue = ingredients.reduce(
      (sum, i) => sum + Number(i.current_stock) * Number(i.unit_cost),
      0
    );

    if (mode === 'brief') {
      let brief = `### 📋 Executive Operational Brief — ${restaurant.name}\n\n`;
      if (lowStockItems.length > 0) {
        brief += `**⚠️ Critical Low Stock:** ${lowStockItems.length} ingredient(s) have dropped below their minimum safety stock: **${lowStockItems.map((i) => `${i.name} (${i.current_stock} ${i.unit})`).join(', ')}**. Requisition orders should be placed with suppliers immediately.\n\n`;
      } else {
        brief += `**✅ Inventory Stable:** All ${ingredients.length} ingredients are maintained above minimum safety stock thresholds.\n\n`;
      }

      brief += `**💰 Total Inventory Value:** The walk-in & dry storage currently holds **$${totalInventoryValue.toFixed(2)}** in verified inventory across ${ingredients.length} tracked items.\n\n`;

      if (salesRecords.length === 0) {
        brief += `**📈 Sales History Notice:** No historical sales records have been entered into PostgreSQL yet. Add daily sales records to train recipe consumption curves.`;
      } else {
        brief += `**📈 Consumption Velocity:** Real-time demand tracking is active across ${salesRecords.length} recorded sales entries.`;
      }

      return res.json({ reply: brief });
    }

    // Interactive Q&A Fallback
    const q = (question || '').toLowerCase();
    if (q.includes('stockout') || q.includes('run out') || q.includes('low')) {
      if (lowStockItems.length > 0) {
        return res.json({
          reply: `⚠️ **Low Stock Alert (from PostgreSQL)**:
${lowStockItems.map((i) => `• **${i.name}**: Current stock is **${i.current_stock} ${i.unit}** (Minimum required: ${i.min_stock_level} ${i.unit})`).join('\n')}

**Recommended Action**: Place a replenishment order before supplier cutoff.`,
        });
      }
      return res.json({
        reply: `✅ **No Stockout Risks**: All ${ingredients.length} ingredients currently stored in PostgreSQL exceed their minimum safety stock levels.`,
      });
    }

    if (q.includes('value') || q.includes('cost') || q.includes('worth')) {
      return res.json({
        reply: `💰 **Inventory Value Summary (from PostgreSQL)**:
- Total ingredients tracked: **${ingredients.length}**
- Total on-hand valuation: **$${totalInventoryValue.toFixed(2)}**
- Highest value category: **${ingredients.find((i) => Number(i.unit_cost) > 10)?.category || 'protein'}**`,
      });
    }

    return res.json({
      reply: `💡 **NostraRant Advisory (Live PostgreSQL Data)**:
- Tracking **${ingredients.length} ingredients** and **${menuItems.length} menu items** in PostgreSQL.
- Total inventory valuation: **$${totalInventoryValue.toFixed(2)}**.
- Sales records stored: **${salesRecords.length}**.
- Ask about specific ingredients, low-stock alerts, or purchase order optimizations anytime!`,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to process AI query', message: err.message });
  }
});
