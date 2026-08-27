import { Router, Request, Response } from 'express';
import { query } from '../db.js';

export const supplierRouter = Router();

// GET all suppliers
supplierRouter.get('/', async (req: Request, res: Response) => {
  try {
    const result = await query('SELECT * FROM suppliers ORDER BY name ASC');
    return res.json({ suppliers: result.rows });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch suppliers', message: err.message });
  }
});

// POST create supplier
supplierRouter.post('/', async (req: Request, res: Response) => {
  try {
    const { id, restaurant_id, name, contact_name, email, phone, lead_time_hours, min_order_quantity, reliability_score } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Validation Error', message: 'Supplier name is required.' });
    }

    const supplierId = id || `sup_${Date.now()}`;
    const result = await query(
      `INSERT INTO suppliers (id, restaurant_id, name, contact_name, email, phone, lead_time_hours, min_order_quantity, reliability_score)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        supplierId,
        restaurant_id || null,
        name.trim(),
        contact_name || '',
        email || '',
        phone || '',
        Math.max(1, Number(lead_time_hours) || 24),
        Math.max(0, Number(min_order_quantity) || 0),
        Math.max(0.1, Math.min(1.0, Number(reliability_score) || 0.95)),
      ]
    );

    return res.status(201).json({ supplier: result.rows[0], message: 'Supplier created successfully.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to create supplier', message: err.message });
  }
});

// PUT update supplier
supplierRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, contact_name, email, phone, lead_time_hours, min_order_quantity, reliability_score } = req.body;

    if (name && !name.trim()) {
      return res.status(400).json({ error: 'Validation Error', message: 'Supplier name cannot be empty.' });
    }

    const result = await query(
      `UPDATE suppliers SET
         name = COALESCE($1, name),
         contact_name = COALESCE($2, contact_name),
         email = COALESCE($3, email),
         phone = COALESCE($4, phone),
         lead_time_hours = COALESCE($5, lead_time_hours),
         min_order_quantity = COALESCE($6, min_order_quantity),
         reliability_score = COALESCE($7, reliability_score)
       WHERE id = $8
       RETURNING *`,
      [
        name?.trim(),
        contact_name,
        email,
        phone,
        lead_time_hours !== undefined ? Math.max(1, Number(lead_time_hours)) : undefined,
        min_order_quantity !== undefined ? Math.max(0, Number(min_order_quantity)) : undefined,
        reliability_score !== undefined ? Math.max(0.1, Math.min(1.0, Number(reliability_score))) : undefined,
        id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Not Found', message: 'Supplier not found.' });
    }

    return res.json({ supplier: result.rows[0], message: 'Supplier updated.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update supplier', message: err.message });
  }
});

// DELETE supplier
supplierRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await query('DELETE FROM suppliers WHERE id = $1 RETURNING id, name', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Not Found', message: 'Supplier not found.' });
    }
    return res.json({ success: true, message: `Supplier "${result.rows[0].name}" deleted.` });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to delete supplier', message: err.message });
  }
});
