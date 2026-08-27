import { Router, Request, Response } from 'express';
import { checkDbConnection, safeResetDatabase } from '../db.js';

export const systemRouter = Router();

// GET database health status
systemRouter.get('/health', async (req: Request, res: Response) => {
  const health = await checkDbConnection();
  return res.json(health);
});

// POST safe reset database data (only wipes rows, never schema)
systemRouter.post('/reset', async (req: Request, res: Response) => {
  try {
    const { confirmation_token } = req.body;
    if (confirmation_token !== 'CONFIRM_RESET_ALL_DATA') {
      return res.status(400).json({
        error: 'Forbidden',
        message: 'Invalid confirmation token. Database reset aborted.',
      });
    }

    const resetResult = await safeResetDatabase();
    return res.json(resetResult);
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to reset database', message: err.message });
  }
});
