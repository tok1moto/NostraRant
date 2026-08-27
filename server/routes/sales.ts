import { Router, Request, Response } from 'express';
import { query, pool } from '../db.js';

export const salesRouter = Router();

// GET sales history with joined menu item name
salesRouter.get('/', async (req: Request, res: Response) => {
  try {
    const { start_date, end_date, limit } = req.query;
    let sql = `
      SELECT 
        s.*,
        m.name as menu_item_name,
        m.price as menu_item_price,
        m.category as menu_item_category
      FROM sales_records s
      LEFT JOIN menu_items m ON s.menu_item_id = m.id
    `;
    const params: any[] = [];

    if (start_date && end_date) {
      params.push(start_date, end_date);
      sql += ` WHERE s.sales_date BETWEEN $1 AND $2`;
    } else if (start_date) {
      params.push(start_date);
      sql += ` WHERE s.sales_date >= $1`;
    }

    sql += ` ORDER BY s.sales_date DESC, s.created_at DESC LIMIT $${params.length + 1}`;
    params.push(Number(limit) || 200);

    const result = await query(sql, params);
    return res.json({ sales: result.rows });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch sales records', message: err.message });
  }
});

// POST single sale record
salesRouter.post('/', async (req: Request, res: Response) => {
  try {
    const { id, restaurant_id, menu_item_id, sales_date, quantity_sold, revenue, sales_channel, location } = req.body;

    if (!menu_item_id) {
      return res.status(400).json({ error: 'Validation Error', message: 'Menu item ID is required.' });
    }
    if (!sales_date) {
      return res.status(400).json({ error: 'Validation Error', message: 'Sales date is required (YYYY-MM-DD).' });
    }

    const qty = Math.max(1, Number(quantity_sold) || 1);
    const rev = revenue !== undefined ? Math.max(0, Number(revenue)) : 0;
    const saleId = id || `sale_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    const result = await query(
      `INSERT INTO sales_records (id, restaurant_id, menu_item_id, sales_date, quantity_sold, revenue, sales_channel, location)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [saleId, restaurant_id || null, menu_item_id, sales_date, qty, rev, sales_channel || 'DINE_IN', location || 'Main']
    );

    return res.status(201).json({ sale: result.rows[0], message: 'Sales record saved.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to record sale', message: err.message });
  }
});

// POST bulk import sales records
salesRouter.post('/bulk', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { records } = req.body;
    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ error: 'Validation Error', message: 'Array of sales records is required.' });
    }

    await client.query('BEGIN');
    let insertedCount = 0;

    for (const r of records) {
      if (r.menu_item_id && r.sales_date && Number(r.quantity_sold) > 0) {
        const saleId = r.id || `sale_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        await client.query(
          `INSERT INTO sales_records (id, restaurant_id, menu_item_id, sales_date, quantity_sold, revenue, sales_channel, location)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            saleId,
            r.restaurant_id || null,
            r.menu_item_id,
            r.sales_date,
            Number(r.quantity_sold),
            Number(r.revenue) || 0,
            r.sales_channel || 'DINE_IN',
            r.location || 'Main',
          ]
        );
        insertedCount++;
      }
    }

    await client.query('COMMIT');
    return res.status(201).json({
      success: true,
      inserted_count: insertedCount,
      message: `Successfully imported ${insertedCount} sales records into PostgreSQL.`,
    });
  } catch (err: any) {
    await client.query('ROLLBACK');
    return res.status(500).json({ error: 'Failed to bulk import sales', message: err.message });
  } finally {
    client.release();
  }
});

// DELETE single sale record
salesRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await query('DELETE FROM sales_records WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Not Found', message: 'Sales record not found.' });
    }
    return res.json({ success: true, message: 'Sales record deleted.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to delete sale record', message: err.message });
  }
});
