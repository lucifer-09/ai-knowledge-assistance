import express from 'express';
import { analyzeCode } from '../controllers/codeController.js';

const router = express.Router();

/**
 * POST /api/analyze
 * Analyze code with LLM
 */
router.post('/analyze', analyzeCode);

export default router;

