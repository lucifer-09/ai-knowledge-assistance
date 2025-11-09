import { callLLM } from '../services/llmService.js';
import { storeMemory, retrieveSimilarMemories } from '../services/memoryService.js';
import { analyzeCodeSchema, validate } from '../utils/validators.js';
import { successResponse, errorResponse } from '../utils/responses.js';
import logger from '../config/logger.js';

/**
 * Analyze code controller
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware
 */
export async function analyzeCode(req, res, next) {
  try {
    // Validate request
    const { error, value } = validate(req.body, analyzeCodeSchema);
    if (error) {
      logger.warn('Validation failed', { errors: error.details });
      return errorResponse(
        res, 
        'Validation failed', 
        400, 
        error.details.map(d => ({ field: d.path[0], message: d.message }))
      );
    }

    const { code, language, task, constraints } = value;
    
    logger.info(`Analyzing code: ${task} for ${language}`);
    
    // Retrieve similar memories from Redis
    const memories = await retrieveSimilarMemories(code, 3);
    logger.info(`Found ${memories.length} similar memories`);
    
    // Call LLM
    const response = await callLLM(task, code, language, constraints, memories);
    
    if (!response || response.trim() === '') {
      throw new Error('LLM returned empty response. Check your LLM configuration.');
    }
    
    // Store this interaction in memory
    await storeMemory({
      code,
      language,
      task,
      response,
    });
    
    logger.info('Code analysis completed successfully');
    
    return successResponse(res, {
      response,
      memories: memories.map(m => ({
        language: m.language,
        task: m.task,
        similarity: Math.round(m.similarity * 100),
        timestamp: m.timestamp,
      })),
    }, 'Code analyzed successfully');
    
  } catch (error) {
    logger.error('Error in analyzeCode', { error: error.message });
    next(error);
  }
}

