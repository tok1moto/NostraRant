import { Router, Request, Response } from 'express';
import { query } from '../db.js';

export const restaurantRouter = Router();

// GET active restaurant profile or default
restaurantRouter.get('/', async (req: Request, res: Response) => {
  try {
    const result = await query('SELECT * FROM restaurants ORDER BY created_at ASC LIMIT 1');
    if (result.rows.length === 0) {
      return res.json({ restaurant: null });
    }
    return res.json({ restaurant: result.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch restaurant profile', message: err.message });
  }
});

// POST create or initialize restaurant profile
restaurantRouter.post('/', async (req: Request, res: Response) => {
  try {
    const { id, name, cuisine_type, avg_covers_per_day, address } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Validation Error', message: 'Restaurant name is required.' });
    }

    const restId = id || `rest_${Date.now()}`;
    const result = await query(
      `INSERT INTO restaurants (id, name, cuisine_type, avg_covers_per_day, address)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         cuisine_type = EXCLUDED.cuisine_type,
         avg_covers_per_day = EXCLUDED.avg_covers_per_day,
         address = EXCLUDED.address
       RETURNING *`,
      [restId, name.trim(), cuisine_type || 'General', Number(avg_covers_per_day) || 0, address || '']
    );

    return res.status(201).json({ restaurant: result.rows[0], message: 'Restaurant profile saved.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to save restaurant profile', message: err.message });
  }
});

// PUT update restaurant profile
restaurantRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, cuisine_type, avg_covers_per_day, address } = req.body;

    const result = await query(
      `UPDATE restaurants SET
         name = COALESCE($1, name),
         cuisine_type = COALESCE($2, cuisine_type),
         avg_covers_per_day = COALESCE($3, avg_covers_per_day),
         address = COALESCE($4, address)
       WHERE id = $5
       RETURNING *`,
      [name?.trim(), cuisine_type, avg_covers_per_day !== undefined ? Number(avg_covers_per_day) : undefined, address, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Not Found', message: 'Restaurant profile not found.' });
    }

    return res.json({ restaurant: result.rows[0], message: 'Restaurant profile updated.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update restaurant profile', message: err.message });
  }
});
