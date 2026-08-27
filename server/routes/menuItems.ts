import { Router, Request, Response } from 'express';
import { query, pool } from '../db.js';

export const menuItemRouter = Router();

// GET all menu items with joined recipes & ingredients
menuItemRouter.get('/', async (req: Request, res: Response) => {
  try {
    const menuResult = await query(`
      SELECT * FROM menu_items ORDER BY name ASC
    `);

    const recipesResult = await query(`
      SELECT 
        r.*,
        i.name as ingredient_name,
        i.category as ingredient_category,
        i.unit as ingredient_unit,
        i.current_stock as ingredient_current_stock,
        i.unit_cost as ingredient_unit_cost
      FROM recipes r
      JOIN ingredients i ON r.ingredient_id = i.id
      ORDER BY r.created_at ASC
    `);

    const menuItemsWithRecipes = menuResult.rows.map((item) => {
      const itemRecipes = recipesResult.rows.filter((r) => r.menu_item_id === item.id);
      const calculatedFoodCost = itemRecipes.reduce(
        (sum, r) => sum + Number(r.quantity_required) * Number(r.ingredient_unit_cost || 0),
        0
      );

      return {
        ...item,
        recipes: itemRecipes,
        cost: Number(calculatedFoodCost.toFixed(2)),
        margin_percent:
          Number(item.price) > 0
            ? Number((((Number(item.price) - calculatedFoodCost) / Number(item.price)) * 100).toFixed(1))
            : 0,
      };
    });

    return res.json({ menu_items: menuItemsWithRecipes });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch menu items', message: err.message });
  }
});

// POST create menu item with optional initial recipes
menuItemRouter.post('/', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { id, restaurant_id, name, category, price, description, is_active, recipes } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Validation Error', message: 'Menu item name is required.' });
    }

    const menuId = id || `MENU_${Date.now()}`;
    const priceNum = Math.max(0, Number(price) || 0);

    await client.query('BEGIN');

    const itemInsert = await client.query(
      `INSERT INTO menu_items (id, restaurant_id, name, category, price, description, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         category = EXCLUDED.category,
         price = EXCLUDED.price,
         description = EXCLUDED.description,
         is_active = EXCLUDED.is_active
       RETURNING *`,
      [menuId, restaurant_id || null, name.trim(), category || 'Main', priceNum, description || '', is_active !== false]
    );

    // Insert recipe ingredients if provided
    if (Array.isArray(recipes)) {
      // Clear old recipe associations for this item
      await client.query('DELETE FROM recipes WHERE menu_item_id = $1', [menuId]);

      for (const r of recipes) {
        if (r.ingredient_id && Number(r.quantity_required) > 0) {
          const recipeId = `rec_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
          await client.query(
            `INSERT INTO recipes (id, menu_item_id, ingredient_id, quantity_required, unit)
             VALUES ($1, $2, $3, $4, $5)`,
            [recipeId, menuId, r.ingredient_id, Number(r.quantity_required), r.unit || 'units']
          );
        }
      }
    }

    await client.query('COMMIT');

    return res.status(201).json({
      menu_item: itemInsert.rows[0],
      message: `Menu item "${name}" and recipes saved successfully.`,
    });
  } catch (err: any) {
    await client.query('ROLLBACK');
    return res.status(500).json({ error: 'Failed to create menu item', message: err.message });
  } finally {
    client.release();
  }
});

// PUT update menu item & recipes
menuItemRouter.put('/:id', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const { name, category, price, description, is_active, recipes } = req.body;

    await client.query('BEGIN');

    const updatedItem = await client.query(
      `UPDATE menu_items SET
         name = COALESCE($1, name),
         category = COALESCE($2, category),
         price = COALESCE($3, price),
         description = COALESCE($4, description),
         is_active = COALESCE($5, is_active)
       WHERE id = $6
       RETURNING *`,
      [
        name?.trim(),
        category,
        price !== undefined ? Math.max(0, Number(price)) : undefined,
        description,
        is_active,
        id,
      ]
    );

    if (updatedItem.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Not Found', message: 'Menu item not found.' });
    }

    // Replace recipes if provided
    if (Array.isArray(recipes)) {
      await client.query('DELETE FROM recipes WHERE menu_item_id = $1', [id]);
      for (const r of recipes) {
        if (r.ingredient_id && Number(r.quantity_required) > 0) {
          const recipeId = `rec_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
          await client.query(
            `INSERT INTO recipes (id, menu_item_id, ingredient_id, quantity_required, unit)
             VALUES ($1, $2, $3, $4, $5)`,
            [recipeId, id, r.ingredient_id, Number(r.quantity_required), r.unit || 'units']
          );
        }
      }
    }

    await client.query('COMMIT');

    return res.json({ menu_item: updatedItem.rows[0], message: 'Menu item updated.' });
  } catch (err: any) {
    await client.query('ROLLBACK');
    return res.status(500).json({ error: 'Failed to update menu item', message: err.message });
  } finally {
    client.release();
  }
});

// DELETE menu item
menuItemRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await query('DELETE FROM menu_items WHERE id = $1 RETURNING id, name', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Not Found', message: 'Menu item not found.' });
    }
    return res.json({ success: true, message: `Menu item "${result.rows[0].name}" deleted.` });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to delete menu item', message: err.message });
  }
});
