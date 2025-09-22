const express = require('express');
const cors = require('cors');
const winston = require('winston');
const GeminiAIService = require('./services/geminiService');

const app = express();
const PORT = process.env.PORT || 8082;

// Configure Winston logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    new winston.transports.File({ 
      filename: './logs/data-generator.log',
      level: 'info'
    }),
    new winston.transports.File({ 
      filename: './logs/data-generator-error.log', 
      level: 'error' 
    })
  ]
});

// Initialize Gemini AI Service
const geminiService = new GeminiAIService(logger);

// Middleware
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    process.env.AUTH_GATEWAY_URL || 'http://localhost:8080'
  ],
  credentials: true
}));

app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path} - ${req.ip}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    service: 'data-generator',
    timestamp: new Date().toISOString(),
    geminiConfigured: !!process.env.GEMINI_API_KEY
  });
});

// Generate fake user profile
app.post('/api/generate-profile', async (req, res) => {
  try {
    const { userId } = req.body;
    logger.info(`Generating profile for user: ${userId}`);
    
    const profile = await geminiService.generateUserProfile(userId);
    
    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    logger.error('Error generating profile:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate user profile'
    });
  }
});

// Generate fake transactions
app.post('/api/generate-transactions', async (req, res) => {
  try {
    const { userId, count = 10, days = 30 } = req.body;
    logger.info(`Generating ${count} transactions for user: ${userId} over ${days} days`);
    
    const transactions = await geminiService.generateTransactions(userId, count, days);
    
    res.json({
      success: true,
      data: transactions
    });
  } catch (error) {
    logger.error('Error generating transactions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate transactions'
    });
  }
});

// Generate fake account balance
app.post('/api/generate-balance', async (req, res) => {
  try {
    const { userId, accountType = 'checking' } = req.body;
    logger.info(`Generating balance for user: ${userId}, account: ${accountType}`);
    
    const balance = await geminiService.generateAccountBalance(userId, accountType);
    
    res.json({
      success: true,
      data: balance
    });
  } catch (error) {
    logger.error('Error generating balance:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate account balance'
    });
  }
});

// Generate fake contacts
app.post('/api/generate-contacts', async (req, res) => {
  try {
    const { userId, count = 5 } = req.body;
    logger.info(`Generating ${count} contacts for user: ${userId}`);
    
    const contacts = await geminiService.generateContacts(userId, count);
    
    res.json({
      success: true,
      data: contacts
    });
  } catch (error) {
    logger.error('Error generating contacts:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate contacts'
    });
  }
});

// Generate comprehensive fake banking data
app.post('/api/generate-banking-data', async (req, res) => {
  try {
    const { userId } = req.body;
    logger.info(`Generating comprehensive banking data for user: ${userId}`);
    
    const bankingData = await geminiService.generateComprehensiveBankingData(userId);
    
    res.json({
      success: true,
      data: bankingData
    });
  } catch (error) {
    logger.error('Error generating banking data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate comprehensive banking data'
    });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  logger.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  logger.info(`Data Generator service started on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`Gemini API configured: ${!!process.env.GEMINI_API_KEY}`);
  logger.info(`Google Cloud Project: ${process.env.GOOGLE_CLOUD_PROJECT_ID || 'not set'}`);
});

module.exports = app;
