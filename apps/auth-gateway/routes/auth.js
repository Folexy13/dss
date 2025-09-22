const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const duressService = require('../services/duressService');
const bankService = require('../services/bankService');
const logger = require('../utils/logger');

const router = express.Router();

// JWT secret from environment or default for development
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

// Bank of Anthos API endpoints
const BANK_USERSERVICE_URL = process.env.BANK_USERSERVICE_URL || 'http://userservice:8080';

/**
 * Dual Authentication Endpoint
 * Routes to real Bank of Anthos OR duress mode based on password
 */
router.post('/login', [
  body('username').notEmpty().trim().isLength({ min: 1, max: 100 }),
  body('password').notEmpty().isLength({ min: 1, max: 200 }),
], async (req, res) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: {
          message: 'Invalid input',
          details: errors.array(),
          requestId: req.id,
        },
      });
    }

    const { username, password } = req.body;
    
    logger.info('Authentication attempt', {
      requestId: req.id,
      username,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    });

    // Check if user exists and get their credentials
    const userCredentials = await duressService.getUserCredentials(username);
    
    if (!userCredentials) {
      // Try authenticating with Bank of Anthos first
      const bankAuthResult = await bankService.authenticateUser(username, password);
      
      if (bankAuthResult.success) {
        // User exists in Bank of Anthos but not in our duress system
        // Create duress profile with current password as primary
        await duressService.createUserProfile(username, password, null);
        
        const token = jwt.sign(
          { 
            username, 
            isDuressMode: false,
            bankUserId: bankAuthResult.userId,
            iat: Math.floor(Date.now() / 1000),
          },
          JWT_SECRET,
          { expiresIn: JWT_EXPIRES_IN }
        );

        logger.info('Successful authentication - new user from Bank of Anthos', {
          requestId: req.id,
          username,
          isDuressMode: false,
        });

        return res.json({
          success: true,
          token,
          user: {
            username,
            userId: bankAuthResult.userId,
          },
          isDuressMode: false,
        });
      }
      
      // User doesn't exist in either system
      logger.warn('Authentication failed - user not found', {
        requestId: req.id,
        username,
        ip: req.ip,
      });
      
      return res.status(401).json({
        error: {
          message: 'Invalid username or password',
          requestId: req.id,
        },
      });
    }

    // User exists in duress system - check which password was used
    const isPrimaryPassword = await bcrypt.compare(password, userCredentials.primaryPasswordHash);
    const isDuressPassword = userCredentials.duressPasswordHash && 
      await bcrypt.compare(password, userCredentials.duressPasswordHash);

    if (!isPrimaryPassword && !isDuressPassword) {
      logger.warn('Authentication failed - incorrect password', {
        requestId: req.id,
        username,
        ip: req.ip,
      });
      
      return res.status(401).json({
        error: {
          message: 'Invalid username or password',
          requestId: req.id,
        },
      });
    }

    // Determine authentication mode
    const isDuressMode = isDuressPassword && !isPrimaryPassword;
    
    if (isDuressMode) {
      // DURESS MODE ACTIVATED
      logger.warn('DURESS MODE ACTIVATED', {
        requestId: req.id,
        username,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        timestamp: new Date().toISOString(),
      });
      
      // Trigger silent security alerts
      await duressService.triggerDuressAlert(userCredentials.id, {
        username,
        requestId: req.id,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        timestamp: new Date().toISOString(),
      });
      
      // Initialize fake banking data
      await duressService.generateFakeDataset(userCredentials.id, {
        username,
        requestId: req.id,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        timestamp: new Date().toISOString(),
      });
    } else {
      // NORMAL MODE - Authenticate with Bank of Anthos
      const bankAuthResult = await bankService.authenticateUser(username, password);
      
      if (!bankAuthResult.success) {
        logger.error('Bank authentication failed for valid duress user', {
          requestId: req.id,
          username,
          error: bankAuthResult.error,
        });
        
        return res.status(401).json({
          error: {
            message: 'Authentication service unavailable',
            requestId: req.id,
          },
        });
      }
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        username, 
        isDuressMode,
        bankUserId: isDuressMode ? null : userCredentials.bankUserId,
        duressUserId: userCredentials.id,
        iat: Math.floor(Date.now() / 1000),
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    logger.info('Successful authentication', {
      requestId: req.id,
      username,
      isDuressMode,
    });

    res.json({
      success: true,
      token,
      user: {
        username,
        userId: isDuressMode ? userCredentials.id : userCredentials.bankUserId,
      },
      isDuressMode,
    });

  } catch (error) {
    logger.error('Authentication error', {
      requestId: req.id,
      error: error.message,
      stack: error.stack,
    });

    res.status(500).json({
      error: {
        message: 'Authentication service error',
        requestId: req.id,
      },
    });
  }
});

/**
 * Token Verification Endpoint
 */
router.get('/verify', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        error: {
          message: 'No token provided',
          requestId: req.id,
        },
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Check if user still exists
    const userCredentials = await duressService.getUserCredentials(decoded.username);
    
    if (!userCredentials) {
      return res.status(401).json({
        error: {
          message: 'User no longer exists',
          requestId: req.id,
        },
      });
    }

    res.json({
      success: true,
      user: {
        username: decoded.username,
        userId: decoded.isDuressMode ? decoded.duressUserId : decoded.bankUserId,
      },
      isDuressMode: decoded.isDuressMode,
    });

  } catch (error) {
    logger.error('Token verification error', {
      requestId: req.id,
      error: error.message,
    });

    res.status(401).json({
      error: {
        message: 'Invalid token',
        requestId: req.id,
      },
    });
  }
});

/**
 * Set Duress Password Endpoint
 */
router.post('/set-duress-password', [
  body('currentPassword').notEmpty(),
  body('duressPassword').notEmpty().isLength({ min: 6, max: 200 }),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: {
          message: 'Invalid input',
          details: errors.array(),
          requestId: req.id,
        },
      });
    }

    const token = req.headers.authorization?.replace('Bearer ', '');
    const decoded = jwt.verify(token, JWT_SECRET);
    
    const { currentPassword, duressPassword } = req.body;
    
    // Verify current password
    const userCredentials = await duressService.getUserCredentials(decoded.username);
    const isValidPassword = await bcrypt.compare(currentPassword, userCredentials.primaryPasswordHash);
    
    if (!isValidPassword) {
      return res.status(401).json({
        error: {
          message: 'Current password is incorrect',
          requestId: req.id,
        },
      });
    }

    // Set duress password
    await duressService.setDuressPassword(decoded.username, duressPassword);
    
    logger.info('Duress password set', {
      requestId: req.id,
      username: decoded.username,
    });

    res.json({
      success: true,
      message: 'Duress password set successfully',
    });

  } catch (error) {
    logger.error('Set duress password error', {
      requestId: req.id,
      error: error.message,
    });

    res.status(500).json({
      error: {
        message: 'Failed to set duress password',
        requestId: req.id,
      },
    });
  }
});

/**
 * Logout Endpoint
 */
/**
 * User Registration Endpoint
 * Creates a new duress-enabled account
 */
router.post('/register', [
  body('username').notEmpty().trim().isLength({ min: 3, max: 50 }),
  body('primaryPassword').notEmpty().isLength({ min: 6, max: 200 }),
  body('duressPassword').notEmpty().isLength({ min: 6, max: 200 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('fullName').optional().trim().isLength({ max: 100 }),
], async (req, res) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: {
          message: 'Invalid input',
          details: errors.array(),
          requestId: req.id,
        },
      });
    }

    const { username, primaryPassword, duressPassword, email, fullName } = req.body;
    
    // Validate that passwords are different
    if (primaryPassword === duressPassword) {
      return res.status(400).json({
        error: {
          message: 'Primary and duress passwords must be different',
          requestId: req.id,
        },
      });
    }

    logger.info('Registration attempt', {
      requestId: req.id,
      username,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    });

    // Check if user already exists in our duress system
    const existingUser = await duressService.getUserCredentials(username);
    if (existingUser) {
      logger.warn('Registration failed - user already exists in duress system', {
        requestId: req.id,
        username,
        ip: req.ip,
      });
      
      return res.status(409).json({
        error: {
          message: 'User already has a duress account',
          requestId: req.id,
        },
      });
    }

    // Verify the primary password works with Bank of Anthos
    const bankAuthResult = await bankService.authenticateUser(username, primaryPassword);
    if (!bankAuthResult.success) {
      logger.warn('Registration failed - invalid Bank of Anthos credentials', {
        requestId: req.id,
        username,
        ip: req.ip,
      });
      
      return res.status(400).json({
        error: {
          message: 'Invalid Bank of Anthos credentials. Please ensure your username and password work with Bank of Anthos.',
          requestId: req.id,
        },
      });
    }

    // Create the duress profile
    try {
      await duressService.createUserProfile(username, primaryPassword, duressPassword, {
        email,
        fullName,
        bankUserId: bankAuthResult.userId,
      });

      logger.info('Successful user registration', {
        requestId: req.id,
        username,
        bankUserId: bankAuthResult.userId,
        ip: req.ip,
      });

      // Generate JWT token for immediate login
      const token = jwt.sign(
        { 
          username, 
          isDuressMode: false,
          bankUserId: bankAuthResult.userId,
          iat: Math.floor(Date.now() / 1000),
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );

      res.status(201).json({
        success: true,
        message: 'Account created successfully',
        token,
        user: {
          username,
          userId: bankAuthResult.userId,
          email,
          fullName,
        },
        isDuressMode: false,
      });

    } catch (error) {
      logger.error('Error creating duress profile', {
        requestId: req.id,
        username,
        error: error.message,
        stack: error.stack,
      });

      return res.status(500).json({
        error: {
          message: 'Failed to create duress account',
          requestId: req.id,
        },
      });
    }

  } catch (error) {
    logger.error('Registration endpoint error', {
      requestId: req.id,
      error: error.message,
      stack: error.stack,
    });

    res.status(500).json({
      error: {
        message: 'Internal server error',
        requestId: req.id,
      },
    });
  }
});

router.post('/logout', (req, res) => {
  // Since we're using stateless JWT, we just return success
  // In a production system, you might want to maintain a blacklist of tokens
  
  logger.info('User logout', {
    requestId: req.id,
  });

  res.json({
    success: true,
    message: 'Logged out successfully',
  });
});

module.exports = router;
