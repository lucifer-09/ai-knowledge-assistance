import express from 'express';
import { successResponse } from '../utils/responses.js';
import config from '../config/index.js';

const router = express.Router();

/**
 * Health check endpoint
 */
router.get('/', (req, res) => {
  successResponse(res, {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: config.server.env,
    llmProvider: config.llm.provider,
    llmModel: config.llm.model,
  }, 'Service is healthy');
});

export default router;

