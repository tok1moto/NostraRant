import { Router, Request, Response } from 'express';
import { query, pool } from '../db.js';

export const inventoryRouter = Router();

// GET all inventory movements (Audit Trail)
inventoryRouter.get('/movements', async (req: Request, res: Response) => {
  try {
    const { ingredient_id, limit } = req.query;
    let sql = `
      SELECT 
        m.*,
        i.name as ingredient_name,
        i.unit as ingredient_unit
      FROM inventory_movements m
      JOIN ingredients i ON m.ingredient_id = i.id
    `;
    const params: any[] = [];

    if (ingredient_id) {
      params.push(ingredient_id);
      sql += ` WHERE m.ingredient_id = $${params.length}`;
    }

    sql += ` ORDER BY m.created_at DESC LIMIT $${params.length + 1}`;
    params.push(Number(limit) || 100);

    const result = await query(sql, params);
    return res.json({ movements: result.rows });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch inventory audit trail', message: err.message });
  }
});

// POST record an inventory movement with safe ACID transaction
inventoryRouter.post('/movements', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { ingredient_id, movement_type, quantity, notes, reference_order_id } = req.body;

    if (!ingredient_id) {
      return res.status(400).json({ error: 'Validation Error', message: 'Ingredient ID is required.' });
    }

    const validTypes = ['RECEIVED', 'CONSUMED', 'WASTE_SPOILED', 'ADJUSTMENT'];
    if (!movement_type || !validTypes.includes(movement_type)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: `Movement type must be one of: ${validTypes.join(', ')}.`,
      });
    }

    const qty = Number(quantity);
    if (isNaN(qty) || qty <= 0) {
      return res.status(400).json({ error: 'Validation Error', message: 'Movement quantity must be greater than 0.' });
    }

    await client.query('BEGIN');

    // 1. Fetch current ingredient stock with row-level lock
    const ingRes = await client.query('SELECT * FROM ingredients WHERE id = $1 FOR UPDATE', [ingredient_id]);
    if (ingRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Not Found', message: 'Ingredient not found.' });
    }

    const currentItem = ingRes.rows[0];
    const previousStock = Number(currentItem.current_stock);
    let newStock = previousStock;

    if (movement_type === 'RECEIVED') {
      newStock = previousStock + qty;
    } else if (movement_type === 'CONSUMED' || movement_type === 'WASTE_SPOILED') {
      newStock = Math.max(0, previousStock - qty);
    } else if (movement_type === 'ADJUSTMENT') {
      // Direct count override
      newStock = Math.max(0, qty);
    }

    // 2. Insert movement audit record
    const movementId = `mov_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const movInsert = await client.query(
      `INSERT INTO inventory_movements (
         id, ingredient_id, movement_type, quantity, previous_stock, new_stock, reference_order_id, notes
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [movementId, ingredient_id, movement_type, qty, previousStock, newStock, reference_order_id || null, notes || '']
    );

    // 3. Update ingredient current stock
    const updatedIng = await client.query(
      `UPDATE ingredients SET current_stock = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [newStock, ingredient_id]
    );

    await client.query('COMMIT');

    return res.status(201).json({
      movement: movInsert.rows[0],
      ingredient: updatedIng.rows[0],
      message: `Recorded ${movement_type} of ${qty} ${currentItem.unit}. Stock updated from ${previousStock} to ${newStock}.`,
    });
  } catch (err: any) {
    await client.query('ROLLBACK');
    return res.status(500).json({ error: 'Failed to record inventory movement', message: err.message });
  } finally {
    client.release();
  }
});
