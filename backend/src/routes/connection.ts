import { Router, Request, Response } from 'express';
import { testProviderConnection } from '../providers';
import { ProviderConfig } from '../types';

export const connectionRouter = Router();

// POST /api/test-connection
connectionRouter.post('/', async (req: Request, res: Response) => {
  try {
    const config: ProviderConfig = req.body;

    if (!config || !config.name) {
      res.status(400).json({ error: 'Provider config with name is required' });
      return;
    }

    const success = await testProviderConnection(config.name, config);

    res.json({
      provider: config.name,
      success,
      message: success
        ? `Successfully connected to ${config.name}`
        : `Failed to connect to ${config.name}. Check your settings.`,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Connection test failed',
    });
  }
});
