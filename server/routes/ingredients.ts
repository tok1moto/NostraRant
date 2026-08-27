import { Router, Request, Response } from 'express';
import { query } from '../db.js';

export const ingredientRouter = Router();

// GET all ingredients with supplier join
ingredientRouter.get('/', async (req: Request, res: Response) => {
  try {
    const result = await query(`
      SELECT 
        i.*,
        s.name as preferred_supplier_name,
        s.lead_time_hours as supplier_lead_time_hours,
        s.min_order_quantity as supplier_min_order_qty
      FROM ingredients i
      LEFT JOIN suppliers s ON i.preferred_supplier_id = s.id
      ORDER BY i.name ASC
    `);
    return res.json({ ingredients: result.rows });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch ingredients', message: err.message });
  }
});

// POST create ingredient
ingredientRouter.post('/', async (req: Request, res: Response) => {
  try {
    const {
      id,
      restaurant_id,
      name,
      category,
      unit,
      current_stock,
      min_stock_level,
      max_stock_level,
      shelf_life_days,
      spoilage_date,
      unit_cost,
      selling_price,
      preferred_supplier_id,
      storage_info,
      min_safety_stock_percent,
    } = req.body;

    // Strict Validation
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Validation Error', message: 'Ingredient name is required.' });
    }
    if (!unit || !unit.trim()) {
      return res.status(400).json({ error: 'Validation Error', message: 'Unit of measure is required (e.g., kg, lbs, L).' });
    }

    const validCategories = ['protein', 'produce', 'dairy', 'bakery', 'dry_goods', 'beverage', 'other'];
    const cat = category && validCategories.includes(category) ? category : 'dry_goods';

    const ingredientId = id ? id.trim().toUpperCase().replace(/\s+/g, '_') : `ING_${Date.now()}`;
    const stock = Math.max(0, Number(current_stock) || 0);
    const cost = Math.max(0.01, Number(unit_cost) || 1.0);
    const price = Math.max(0.01, Number(selling_price) || 1.0);
    const shelfLife = Math.max(1, Number(shelf_life_days) || 7);

    // Default spoilage date if not provided
    let sDate = spoilage_date;
    if (!sDate) {
      const d = new Date();
      d.setDate(d.getDate() + shelfLife);
      sDate = d.toISOString().split('T')[0];
    }

    const result = await query(
      `INSERT INTO ingredients (
         id, restaurant_id, name, category, unit, current_stock, min_stock_level,
         max_stock_level, shelf_life_days, spoilage_date, unit_cost, selling_price,
         preferred_supplier_id, storage_info, min_safety_stock_percent
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         category = EXCLUDED.category,
         unit = EXCLUDED.unit,
         current_stock = EXCLUDED.current_stock,
         min_stock_level = EXCLUDED.min_stock_level,
         max_stock_level = EXCLUDED.max_stock_level,
         shelf_life_days = EXCLUDED.shelf_life_days,
         spoilage_date = EXCLUDED.spoilage_date,
         unit_cost = EXCLUDED.unit_cost,
         selling_price = EXCLUDED.selling_price,
         preferred_supplier_id = EXCLUDED.preferred_supplier_id,
         storage_info = EXCLUDED.storage_info,
         min_safety_stock_percent = EXCLUDED.min_safety_stock_percent,
         updated_at = NOW()
       RETURNING *`,
      [
        ingredientId,
        restaurant_id || null,
        name.trim(),
        cat,
        unit.trim(),
        stock,
        Math.max(0, Number(min_stock_level) || 0),
        max_stock_level ? Number(max_stock_level) : null,
        shelfLife,
        sDate,
        cost,
        price,
        preferred_supplier_id || null,
        storage_info || '',
        min_safety_stock_percent !== undefined ? Number(min_safety_stock_percent) : 0.2,
      ]
    );

    // If initial stock > 0, record INITIAL_STOCK movement
    if (stock > 0) {
      await query(
        `INSERT INTO inventory_movements (id, ingredient_id, movement_type, quantity, previous_stock, new_stock, notes)
         VALUES ($1, $2, 'ADJUSTMENT', $3, 0, $4, 'Initial stock entry upon ingredient creation')`,
        [`mov_${Date.now()}`, ingredientId, stock, stock]
      );
    }

    return res.status(201).json({ ingredient: result.rows[0], message: 'Ingredient saved successfully.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to create ingredient', message: err.message });
  }
});

// PUT update ingredient
ingredientRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      name,
      category,
      unit,
      current_stock,
      min_stock_level,
      max_stock_level,
      shelf_life_days,
      spoilage_date,
      unit_cost,
      selling_price,
      preferred_supplier_id,
      storage_info,
      min_safety_stock_percent,
    } = req.body;

    const result = await query(
      `UPDATE ingredients SET
         name = COALESCE($1, name),
         category = COALESCE($2, category),
         unit = COALESCE($3, unit),
         current_stock = COALESCE($4, current_stock),
         min_stock_level = COALESCE($5, min_stock_level),
         max_stock_level = COALESCE($6, max_stock_level),
         shelf_life_days = COALESCE($7, shelf_life_days),
         spoilage_date = COALESCE($8, spoilage_date),
         unit_cost = COALESCE($9, unit_cost),
         selling_price = COALESCE($10, selling_price),
         preferred_supplier_id = COALESCE($11, preferred_supplier_id),
         storage_info = COALESCE($12, storage_info),
         min_safety_stock_percent = COALESCE($13, min_safety_stock_percent),
         updated_at = NOW()
       WHERE id = $14
       RETURNING *`,
      [
        name?.trim(),
        category,
        unit?.trim(),
        current_stock !== undefined ? Math.max(0, Number(current_stock)) : undefined,
        min_stock_level !== undefined ? Math.max(0, Number(min_stock_level)) : undefined,
        max_stock_level !== undefined ? Number(max_stock_level) : undefined,
        shelf_life_days !== undefined ? Math.max(1, Number(shelf_life_days)) : undefined,
        spoilage_date,
        unit_cost !== undefined ? Math.max(0.01, Number(unit_cost)) : undefined,
        selling_price !== undefined ? Math.max(0.01, Number(selling_price)) : undefined,
        preferred_supplier_id,
        storage_info,
        min_safety_stock_percent !== undefined ? Number(min_safety_stock_percent) : undefined,
        id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Not Found', message: 'Ingredient not found.' });
    }

    return res.json({ ingredient: result.rows[0], message: 'Ingredient updated.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update ingredient', message: err.message });
  }
});

// DELETE ingredient
ingredientRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await query('DELETE FROM ingredients WHERE id = $1 RETURNING id, name', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Not Found', message: 'Ingredient not found.' });
    }
    return res.json({ success: true, message: `Ingredient "${result.rows[0].name}" deleted.` });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to delete ingredient', message: err.message });
  }
});
