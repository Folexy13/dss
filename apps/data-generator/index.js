const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
require('dotenv').config();

const logger = require('./utils/logger');
const geminiService = require('./services/geminiService');
const dataGeneratorService = require('./services/dataGeneratorService');
const { validateRequest } = require('./middleware/validation');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.DATA_GENERATOR_PORT || 3004;

// Security middleware
app.use(helmet());
app.use(compression());

// CORS configuration
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Correlation-ID', 'X-Session-ID']
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
app.use(morgan('combined', {
  stream: { write: (message) => logger.info(message.trim()) }
}));

// Request correlation middleware
app.use((req, res, next) => {
  req.correlationId = req.headers['x-correlation-id'] || `dg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  res.setHeader('X-Correlation-ID', req.correlationId);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'data-generator',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
    geminiStatus: geminiService.getStatus()
  });
});

// ================================================
// DATA GENERATION ENDPOINTS
// ================================================

/**
 * Generate fake banking data for duress mode
 * POST /api/generate/banking-data
 */
app.post('/api/generate/banking-data', validateRequest({
  userId: 'string.required',
  mode: 'string.valid(duress,normal).required',
  dataType: 'string.valid(transactions,balance,profile).required',
  timeframe: 'string.valid(week,month,quarter,year).default(month)',
  count: 'number.integer.min(1).max(100).default(20)'
}), async (req, res, next) => {
  try {
    const { userId, mode, dataType, timeframe, count } = req.body;
    
    logger.info(`Generating ${dataType} data for user ${userId} in ${mode} mode`, {
      correlationId: req.correlationId,
      userId,
      mode,
      dataType,
      timeframe,
      count
    });

    let generatedData;

    switch (dataType) {
      case 'transactions':
        generatedData = await dataGeneratorService.generateTransactions({
          userId,
          mode,
          timeframe,
          count,
          correlationId: req.correlationId
        });
        break;
      
      case 'balance':
        generatedData = await dataGeneratorService.generateAccountBalance({
          userId,
          mode,
          correlationId: req.correlationId
        });
        break;
      
      case 'profile':
        generatedData = await dataGeneratorService.generateUserProfile({
          userId,
          mode,
          correlationId: req.correlationId
        });
        break;
      
      default:
        return res.status(400).json({
          error: 'Invalid data type',
          supportedTypes: ['transactions', 'balance', 'profile']
        });
    }

    res.json({
      success: true,
      data: generatedData,
      metadata: {
        userId,
        mode,
        dataType,
        timeframe,
        count: generatedData?.length || 1,
        generatedAt: new Date().toISOString(),
        correlationId: req.correlationId
      }
    });

  } catch (error) {
    next(error);
  }
});

/**
 * Generate behavioral patterns for user
 * POST /api/generate/behavioral-patterns
 */
app.post('/api/generate/behavioral-patterns', validateRequest({
  userId: 'string.required',
  mode: 'string.valid(duress,normal).required',
  behaviorType: 'string.valid(spending,login,navigation).required',
  duration: 'number.integer.min(1).max(365).default(30)'
}), async (req, res, next) => {
  try {
    const { userId, mode, behaviorType, duration } = req.body;
    
    logger.info(`Generating behavioral patterns for user ${userId}`, {
      correlationId: req.correlationId,
      userId,
      mode,
      behaviorType,
      duration
    });

    const patterns = await dataGeneratorService.generateBehavioralPatterns({
      userId,
      mode,
      behaviorType,
      duration,
      correlationId: req.correlationId
    });

    res.json({
      success: true,
      data: patterns,
      metadata: {
        userId,
        mode,
        behaviorType,
        duration,
        generatedAt: new Date().toISOString(),
        correlationId: req.correlationId
      }
    });

  } catch (error) {
    next(error);
  }
});

/**
 * Generate context-aware fake data using AI
 * POST /api/generate/ai-context
 */
app.post('/api/generate/ai-context', validateRequest({
  userId: 'string.required',
  mode: 'string.valid(duress,normal).required',
  context: 'object.required',
  prompt: 'string.required',
  dataType: 'string.required'
}), async (req, res, next) => {
  try {
    const { userId, mode, context, prompt, dataType } = req.body;
    
    logger.info(`Generating AI-context data for user ${userId}`, {
      correlationId: req.correlationId,
      userId,
      mode,
      dataType
    });

    const aiGeneratedData = await dataGeneratorService.generateWithAI({
      userId,
      mode,
      context,
      prompt,
      dataType,
      correlationId: req.correlationId
    });

    res.json({
      success: true,
      data: aiGeneratedData,
      metadata: {
        userId,
        mode,
        dataType,
        generatedAt: new Date().toISOString(),
        correlationId: req.correlationId,
        aiModel: process.env.GEMINI_MODEL || 'gemini-pro'
      }
    });

  } catch (error) {
    next(error);
  }
});

/**
 * Get user's banking data (real or generated based on mode)
 * GET /api/data/:userId/banking
 */
app.get('/api/data/:userId/banking', async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { mode = 'normal', refresh = 'false' } = req.query;
    
    logger.info(`Fetching banking data for user ${userId} in ${mode} mode`, {
      correlationId: req.correlationId,
      userId,
      mode,
      refresh
    });

    const bankingData = await dataGeneratorService.getBankingData({
      userId,
      mode,
      refresh: refresh === 'true',
      correlationId: req.correlationId
    });

    res.json({
      success: true,
      data: bankingData,
      metadata: {
        userId,
        mode,
        cached: !refresh,
        retrievedAt: new Date().toISOString(),
        correlationId: req.correlationId
      }
    });

  } catch (error) {
    next(error);
  }
});

/**
 * Analyze and generate realistic spending patterns
 * POST /api/analyze/spending-patterns
 */
app.post('/api/analyze/spending-patterns', validateRequest({
  userId: 'string.required',
  realTransactions: 'array.required',
  targetProfile: 'object.required'
}), async (req, res, next) => {
  try {
    const { userId, realTransactions, targetProfile } = req.body;
    
    logger.info(`Analyzing spending patterns for user ${userId}`, {
      correlationId: req.correlationId,
      userId,
      transactionCount: realTransactions.length
    });

    const analysisResult = await dataGeneratorService.analyzeSpendingPatterns({
      userId,
      realTransactions,
      targetProfile,
      correlationId: req.correlationId
    });

    res.json({
      success: true,
      data: analysisResult,
      metadata: {
        userId,
        analyzedTransactions: realTransactions.length,
        analyzedAt: new Date().toISOString(),
        correlationId: req.correlationId
      }
    });

  } catch (error) {
    next(error);
  }
});

// ================================================
// ERROR HANDLING
// ================================================

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.originalUrl,
    method: req.method,
    timestamp: new Date().toISOString()
  });
});

// Global error handler
app.use(errorHandler);

// ================================================
// SERVER STARTUP
// ================================================

const server = app.listen(PORT, () => {
  logger.info(`Data Generator service running on port ${PORT}`, {
    port: PORT,
    environment: process.env.NODE_ENV || 'development',
    geminiEnabled: !!process.env.GOOGLE_AI_API_KEY,
    version: process.env.npm_package_version || '1.0.0'
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Data Generator service stopped');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('Data Generator service stopped');
    process.exit(0);
  });
});

module.exports = app;
