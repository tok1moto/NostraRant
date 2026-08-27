import { Router, Request, Response } from 'express';
import { query, pool } from '../db.js';

export const poRouter = Router();

// GET all purchase orders with items and supplier info
poRouter.get('/', async (req: Request, res: Response) => {
  try {
    const poResult = await query(`
      SELECT 
        po.*,
        s.name as supplier_name,
        s.contact_name as supplier_contact,
        s.email as supplier_email,
        s.phone as supplier_phone,
        s.lead_time_hours as supplier_lead_time_hours
      FROM purchase_orders po
      LEFT JOIN suppliers s ON po.supplier_id = s.id
      ORDER BY po.order_date DESC, po.created_at DESC
    `);

    const itemsResult = await query(`
      SELECT 
        poi.*,
        i.name as ingredient_name,
        i.unit as ingredient_unit,
        i.category as ingredient_category
      FROM purchase_order_items poi
      JOIN ingredients i ON poi.ingredient_id = i.id
    `);

    const posWithItems = poResult.rows.map((po) => ({
      ...po,
      items: itemsResult.rows.filter((item) => item.purchase_order_id === po.id),
    }));

    return res.json({ purchase_orders: posWithItems });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch purchase orders', message: err.message });
  }
});

// POST create purchase order with items
poRouter.post('/', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { id, restaurant_id, supplier_id, status, expected_delivery_date, notes, items } = req.body;

    if (!supplier_id) {
      return res.status(400).json({ error: 'Validation Error', message: 'Supplier ID is required.' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Validation Error', message: 'At least one order item is required.' });
    }

    await client.query('BEGIN');

    const poId = id || `PO_${Date.now()}`;
    const poStatus = status || 'DRAFT';
    const totalCost = items.reduce(
      (sum: number, it: any) => sum + Number(it.quantity || 0) * Number(it.unit_price || 0),
      0
    );

    const poInsert = await client.query(
      `INSERT INTO purchase_orders (id, restaurant_id, supplier_id, status, total_cost, expected_delivery_date, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [poId, restaurant_id || null, supplier_id, poStatus, totalCost, expected_delivery_date || null, notes || '']
    );

    const insertedItems = [];
    for (const it of items) {
      if (it.ingredient_id && Number(it.quantity) > 0) {
        const itemId = `poi_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        const qty = Number(it.quantity);
        const unitPrice = Number(it.unit_price) || 0;
        const itemTotal = qty * unitPrice;

        const resItem = await client.query(
          `INSERT INTO purchase_order_items (id, purchase_order_id, ingredient_id, quantity, unit_price, total_price)
           VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING *`,
          [itemId, poId, it.ingredient_id, qty, unitPrice, itemTotal]
        );
        insertedItems.push(resItem.rows[0]);
      }
    }

    await client.query('COMMIT');

    return res.status(201).json({
      purchase_order: { ...poInsert.rows[0], items: insertedItems },
      message: `Purchase order ${poId} created successfully.`,
    });
  } catch (err: any) {
    await client.query('ROLLBACK');
    return res.status(500).json({ error: 'Failed to create purchase order', message: err.message });
  } finally {
    client.release();
  }
});

// PUT update purchase order status (Auto-intake stock on DELIVERED)
poRouter.put('/:id/status', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['DRAFT', 'CONFIRMED', 'DELIVERED', 'CANCELLED'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: `Status must be one of: ${validStatuses.join(', ')}.`,
      });
    }

    await client.query('BEGIN');

    // 1. Fetch current PO
    const poRes = await client.query('SELECT * FROM purchase_orders WHERE id = $1 FOR UPDATE', [id]);
    if (poRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Not Found', message: 'Purchase order not found.' });
    }

    const previousStatus = poRes.rows[0].status;

    // 2. Update PO status
    const updatedPo = await client.query(
      'UPDATE purchase_orders SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );

    // 3. If transitioning to DELIVERED from non-delivered, auto-intake inventory!
    if (status === 'DELIVERED' && previousStatus !== 'DELIVERED') {
      const itemsRes = await client.query('SELECT * FROM purchase_order_items WHERE purchase_order_id = $1', [id]);
      for (const it of itemsRes.rows) {
        const ingRes = await client.query('SELECT * FROM ingredients WHERE id = $1 FOR UPDATE', [it.ingredient_id]);
        if (ingRes.rows.length > 0) {
          const curStock = Number(ingRes.rows[0].current_stock);
          const newStock = curStock + Number(it.quantity);

          // Update stock
          await client.query('UPDATE ingredients SET current_stock = $1, updated_at = NOW() WHERE id = $2', [
            newStock,
            it.ingredient_id,
          ]);

          // Record movement audit
          const movId = `mov_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
          await client.query(
            `INSERT INTO inventory_movements (id, ingredient_id, movement_type, quantity, previous_stock, new_stock, reference_order_id, notes)
             VALUES ($1, $2, 'RECEIVED', $3, $4, $5, $6, $7)`,
            [movId, it.ingredient_id, Number(it.quantity), curStock, newStock, id, `Stock intake from delivered Purchase Order ${id}`]
          );
        }
      }
    }

    await client.query('COMMIT');

    return res.json({
      purchase_order: updatedPo.rows[0],
      message: `Purchase order status updated to ${status}.${status === 'DELIVERED' ? ' Inventory levels automatically credited.' : ''}`,
    });
  } catch (err: any) {
    await client.query('ROLLBACK');
    return res.status(500).json({ error: 'Failed to update purchase order status', message: err.message });
  } finally {
    client.release();
  }
});

// DELETE purchase order
poRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await query('DELETE FROM purchase_orders WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Not Found', message: 'Purchase order not found.' });
    }
    return res.json({ success: true, message: `Purchase order ${id} deleted.` });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to delete purchase order', message: err.message });
  }
});
