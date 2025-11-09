import { pipeline } from '@xenova/transformers';
import config from '../config/index.js';
import logger from '../config/logger.js';

let embeddingPipeline = null;

/**
 * Initialize the embedding model
 */
async function initializeEmbedding() {
  if (!embeddingPipeline) {
    try {
      logger.info(`Loading embedding model: ${config.embedding.model}`);
      embeddingPipeline = await pipeline(
        'feature-extraction',
        config.embedding.model
      );
      logger.info('Embedding model loaded successfully');
    } catch (error) {
      logger.error('Failed to load embedding model', { error: error.message });
      throw error;
    }
  }
  return embeddingPipeline;
}

/**
 * Generate embeddings for text
 * @param {string} text - Text to embed
 * @returns {Promise<number[]>} - Embedding vector
 */
export async function generateEmbedding(text) {
  try {
    const pipeline = await initializeEmbedding();
    const result = await pipeline(text, {
      pooling: 'mean',
      normalize: true,
    });
    
    // Convert to regular array
    const embedding = Array.from(result.data);
    logger.debug(`Generated embedding of dimension ${embedding.length}`);
    
    return embedding;
  } catch (error) {
    logger.error('Error generating embedding', { error: error.message });
    throw error;
  }
}

/**
 * Calculate cosine similarity between two vectors
 * @param {number[]} vecA 
 * @param {number[]} vecB 
 * @returns {number} - Similarity score between 0 and 1
 */
export function cosineSimilarity(vecA, vecB) {
  if (vecA.length !== vecB.length) {
    throw new Error('Vectors must have the same length');
  }
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

