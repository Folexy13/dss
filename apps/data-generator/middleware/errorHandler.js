const logger = require('../utils/logger');

const errorHandler = (error, req, res, next) => {
  // Log the error
  logger.logError(error, {
    correlationId: req.correlationId,
    path: req.path,
    method: req.method,
    userAgent: req.get('User-Agent'),
    ip: req.ip,
  });

  // Handle specific error types
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      message: error.message,
      correlationId: req.correlationId,
    });
  }

  if (error.name === 'UnauthorizedError') {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'Authentication required',
      correlationId: req.correlationId,
    });
  }

  if (error.name === 'ForbiddenError') {
    return res.status(403).json({
      success: false,
      error: 'Forbidden',
      message: 'Access denied',
      correlationId: req.correlationId,
    });
  }

  if (error.name === 'NotFoundError') {
    return res.status(404).json({
      success: false,
      error: 'Not Found',
      message: error.message || 'Resource not found',
      correlationId: req.correlationId,
    });
  }

  // Handle AI service errors
  if (error.message && error.message.includes('AI generation failed')) {
    return res.status(502).json({
      success: false,
      error: 'AI Service Error',
      message: 'Failed to generate data using AI service',
      correlationId: req.correlationId,
    });
  }

  // Handle rate limiting
  if (error.name === 'TooManyRequestsError') {
    return res.status(429).json({
      success: false,
      error: 'Too Many Requests',
      message: 'Rate limit exceeded. Please try again later.',
      correlationId: req.correlationId,
      retryAfter: error.retryAfter || 60,
    });
  }

  // Handle timeout errors
  if (error.name === 'TimeoutError' || error.code === 'ETIMEDOUT') {
    return res.status(504).json({
      success: false,
      error: 'Gateway Timeout',
      message: 'Request timed out',
      correlationId: req.correlationId,
    });
  }

  // Handle JSON parsing errors
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({
      success: false,
      error: 'Bad Request',
      message: 'Invalid JSON format',
      correlationId: req.correlationId,
    });
  }

  // Default server error
  const statusCode = error.statusCode || error.status || 500;
  const message = process.env.NODE_ENV === 'production' 
    ? 'Internal server error' 
    : error.message || 'An unexpected error occurred';

  res.status(statusCode).json({
    success: false,
    error: 'Internal Server Error',
    message,
    correlationId: req.correlationId,
    ...(process.env.NODE_ENV === 'development' && {
      stack: error.stack,
    }),
  });
};

module.exports = errorHandler;
