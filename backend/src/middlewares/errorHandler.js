import logger from '../config/logger.js';
import { errorResponse } from '../utils/responses.js';

/**
 * Global error handling middleware
 */
export default function errorHandler(err, req, res, next) {
  logger.error('Error occurred', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // Validation errors
  if (err.name === 'ValidationError') {
    return errorResponse(res, 'Validation failed', 400, err.details);
  }

  // Axios errors
  if (err.response) {
    return errorResponse(
      res, 
      `External API error: ${err.message}`, 
      err.response.status || 500
    );
  }

  // Default error
  return errorResponse(
    res,
    err.message || 'Internal server error',
    err.statusCode || 500
  );
}

