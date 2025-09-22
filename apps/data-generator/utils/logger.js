const winston = require('winston');
const path = require('path');

// Define log levels
const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Define log colors
const logColors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'blue',
};

winston.addColors(logColors);

// Create logger configuration
const createLogger = () => {
  const logFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
    winston.format.errors({ stack: true }),
    winston.format.json(),
    winston.format.printf((info) => {
      const { timestamp, level, message, ...meta } = info;
      return JSON.stringify({
        timestamp,
        level,
        service: 'data-generator',
        message,
        ...meta,
      });
    })
  );

  const consoleFormat = winston.format.combine(
    winston.format.colorize({ all: true }),
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
    winston.format.printf((info) => {
      const { timestamp, level, message, ...meta } = info;
      const metaStr = Object.keys(meta).length > 0 ? JSON.stringify(meta, null, 2) : '';
      return `${timestamp} [${level}] [data-generator]: ${message} ${metaStr}`;
    })
  );

  const transports = [
    // Console transport
    new winston.transports.Console({
      level: process.env.LOG_LEVEL || 'info',
      format: consoleFormat,
    }),
  ];

  // File transport (if enabled)
  if (process.env.LOG_FILE_ENABLED === 'true') {
    const logDir = process.env.LOG_FILE_PATH || './logs';
    
    transports.push(
      new winston.transports.File({
        filename: path.join(logDir, 'data-generator-error.log'),
        level: 'error',
        format: logFormat,
        maxsize: process.env.LOG_ROTATION_MAX_SIZE || '10m',
        maxFiles: process.env.LOG_ROTATION_MAX_FILES || 5,
      }),
      new winston.transports.File({
        filename: path.join(logDir, 'data-generator.log'),
        format: logFormat,
        maxsize: process.env.LOG_ROTATION_MAX_SIZE || '10m',
        maxFiles: process.env.LOG_ROTATION_MAX_FILES || 5,
      })
    );
  }

  return winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    levels: logLevels,
    format: logFormat,
    transports,
    exceptionHandlers: [
      new winston.transports.Console({
        format: consoleFormat,
      }),
    ],
    rejectionHandlers: [
      new winston.transports.Console({
        format: consoleFormat,
      }),
    ],
    exitOnError: false,
  });
};

const logger = createLogger();

// Add custom methods for structured logging
logger.logRequest = (req, res, responseTime) => {
  logger.http('HTTP Request', {
    method: req.method,
    url: req.originalUrl,
    statusCode: res.statusCode,
    responseTime: `${responseTime}ms`,
    userAgent: req.get('User-Agent'),
    correlationId: req.correlationId,
    ip: req.ip,
  });
};

logger.logError = (error, context = {}) => {
  logger.error('Application Error', {
    error: {
      message: error.message,
      stack: error.stack,
      name: error.name,
    },
    ...context,
  });
};

logger.logSecurity = (event, context = {}) => {
  logger.warn('Security Event', {
    event,
    timestamp: new Date().toISOString(),
    ...context,
  });
};

logger.logPerformance = (operation, duration, context = {}) => {
  logger.info('Performance Metric', {
    operation,
    duration: `${duration}ms`,
    timestamp: new Date().toISOString(),
    ...context,
  });
};

logger.logAI = (operation, model, context = {}) => {
  logger.info('AI Operation', {
    operation,
    model,
    timestamp: new Date().toISOString(),
    ...context,
  });
};

module.exports = logger;
