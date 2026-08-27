import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeDatabase, checkDbConnection } from './db.js';
import { restaurantRouter } from './routes/restaurants.js';
import { supplierRouter } from './routes/suppliers.js';
import { ingredientRouter } from './routes/ingredients.js';
import { inventoryRouter } from './routes/inventory.js';
import { menuItemRouter } from './routes/menuItems.js';
import { salesRouter } from './routes/sales.js';
import { poRouter } from './routes/purchaseOrders.js';
import { forecastRouter } from './routes/forecast.js';
import { aiCopilotRouter } from './routes/aiCopilot.js';
import { systemRouter } from './routes/system.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3001;

// Middlewares
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '10mb' }));

// Health Check Root
app.get('/api/health', async (req, res) => {
  const health = await checkDbConnection();
  res.json(health);
});

// Mount Routes
app.use('/api/restaurants', restaurantRouter);
app.use('/api/suppliers', supplierRouter);
app.use('/api/ingredients', ingredientRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/menu-items', menuItemRouter);
app.use('/api/sales', salesRouter);
app.use('/api/purchase-orders', poRouter);
app.use('/api/forecast', forecastRouter);
app.use('/api/ai/copilot', aiCopilotRouter);
app.use('/api/system', systemRouter);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[API Unhandled Error]:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: 'An unexpected system error occurred. Please try again.',
  });
});

// Start Server
async function startServer() {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`🚀 NostraRant PostgreSQL API Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start API server:', err);
  }
}

startServer();
