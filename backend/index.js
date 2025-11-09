import express from 'express';
import cors from 'cors';
import config from './src/config/index.js';
import logger from './src/config/logger.js';
import apiRoutes from './src/routes/api.js';
import healthRoutes from './src/routes/health.js';
import errorHandler from './src/middlewares/errorHandler.js';
import rateLimiter from './src/middlewares/rateLimiter.js';

const app = express();

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
app.use(rateLimiter);

// Routes
app.use('/api/health', healthRoutes);
app.use('/api', apiRoutes);

// Error handling
app.use(errorHandler);

// Start server
const PORT = config.server.port;

app.listen(PORT, () => {
  logger.info(`🚀 Server running on port ${PORT}`);
  logger.info(`📊 Environment: ${config.server.env}`);
  logger.info(`🤖 LLM Provider: ${config.llm.provider}`);
  logger.info(`🔴 Redis: ${config.redis.host}:${config.redis.port}`);
});

export default app;

