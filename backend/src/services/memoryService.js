import { createClient } from 'redis';
import config from '../config/index.js';
import logger from '../config/logger.js';
import { generateEmbedding, cosineSimilarity } from './embeddingService.js';

let redisClient = null;

/**
 * Initialize Redis connection
 */
async function initializeRedis() {
  if (!redisClient) {
    redisClient = createClient({
      socket: {
        host: config.redis.host,
        port: config.redis.port,
      },
      password: config.redis.password || undefined,
      database: config.redis.db,
    });

    redisClient.on('error', (err) => {
      logger.error('Redis Client Error', { error: err.message });
    });

    redisClient.on('connect', () => {
      logger.info('Connected to Redis');
    });

    await redisClient.connect();
  }
  return redisClient;
}

/**
 * Store code context in Redis with embedding
 * @param {Object} context - Code context to store
 * @param {string} context.code - Code snippet
 * @param {string} context.language - Programming language
 * @param {string} context.task - Task type (explain, find_bugs, optimize)
 * @param {string} context.response - LLM response
 * @returns {Promise<string>} - Memory ID
 */
export async function storeMemory(context) {
  try {
    const client = await initializeRedis();
    
    // Generate embedding for the code
    const embedding = await generateEmbedding(context.code);
    
    // Create memory object
    const memory = {
      id: `memory:${Date.now()}:${Math.random().toString(36).substr(2, 9)}`,
      code: context.code,
      language: context.language,
      task: context.task,
      response: context.response,
      embedding: embedding,
      timestamp: new Date().toISOString(),
    };
    
    // Store in Redis
    await client.set(memory.id, JSON.stringify(memory), {
      EX: 86400 * 7, // Expire after 7 days
    });
    
    // Also add to a sorted set for efficient retrieval
    await client.zAdd('memories:timeline', {
      score: Date.now(),
      value: memory.id,
    });
    
    logger.info(`Stored memory: ${memory.id}`);
    return memory.id;
  } catch (error) {
    logger.error('Error storing memory', { error: error.message });
    throw error;
  }
}

/**
 * Retrieve similar contexts from Redis
 * @param {string} code - Code to find similar contexts for
 * @param {number} topK - Number of similar contexts to retrieve
 * @returns {Promise<Array>} - Array of similar contexts
 */
export async function retrieveSimilarMemories(code, topK = 3) {
  try {
    const client = await initializeRedis();
    
    // Generate embedding for query code
    const queryEmbedding = await generateEmbedding(code);
    
    // Get recent memory IDs (last 100)
    const memoryIds = await client.zRange('memories:timeline', -100, -1);
    
    if (memoryIds.length === 0) {
      logger.info('No memories found in database');
      return [];
    }
    
    // Retrieve and score memories
    const scoredMemories = [];
    
    for (const memoryId of memoryIds) {
      try {
        const memoryData = await client.get(memoryId);
        if (memoryData) {
          const memory = JSON.parse(memoryData);
          const similarity = cosineSimilarity(queryEmbedding, memory.embedding);
          
          scoredMemories.push({
            id: memory.id,
            code: memory.code,
            language: memory.language,
            task: memory.task,
            response: memory.response,
            similarity: similarity,
            timestamp: memory.timestamp,
          });
        }
      } catch (err) {
        logger.warn(`Failed to retrieve memory ${memoryId}`, { error: err.message });
      }
    }
    
    // Sort by similarity and return top K
    scoredMemories.sort((a, b) => b.similarity - a.similarity);
    const topMemories = scoredMemories.slice(0, topK);
    
    logger.info(`Retrieved ${topMemories.length} similar memories`);
    return topMemories;
  } catch (error) {
    logger.error('Error retrieving similar memories', { error: error.message });
    // Return empty array instead of throwing to allow graceful degradation
    return [];
  }
}

/**
 * Clear all memories (useful for testing)
 */
export async function clearAllMemories() {
  try {
    const client = await initializeRedis();
    await client.flushDb();
    logger.info('Cleared all memories');
  } catch (error) {
    logger.error('Error clearing memories', { error: error.message });
    throw error;
  }
}

/**
 * Close Redis connection
 */
export async function closeRedis() {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
    logger.info('Closed Redis connection');
  }
}

