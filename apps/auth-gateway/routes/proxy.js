const express = require('express');
const axios = require('axios');
const jwt = require('jsonwebtoken');
const duressService = require('../services/duressService');
const logger = require('../utils/logger');

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Bank of Anthos service endpoints
const BANK_SERVICES = {
  userservice: process.env.BANK_USERSERVICE_URL || 'http://userservice:8080',
  balancereader: process.env.BANK_BALANCEREADER_URL || 'http://balancereader:8080',
  transactionhistory: process.env.BANK_TRANSACTIONHISTORY_URL || 'http://transactionhistory:8080',
  contacts: process.env.BANK_CONTACTS_URL || 'http://contacts:8080',
};

/**
 * Middleware to authenticate and extract user info
 */
const authenticateToken = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({
      error: {
        message: 'No token provided',
        requestId: req.id,
      },
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      error: {
        message: 'Invalid token',
        requestId: req.id,
      },
    });
  }
};

/**
 * Proxy requests to Bank of Anthos services or duress services
 */
router.use(authenticateToken);

/**
 * Balance endpoint - routes to real or fake data
 */
router.get('/balance', async (req, res) => {
  try {
    if (req.user.isDuressMode) {
      // Return fake balance data
      const fakeBalance = await duressService.getFakeBalance(req.user.username);
      
      logger.info('Served fake balance data', {
        requestId: req.id,
        username: req.user.username,
      });
      
      return res.json({
        balance: fakeBalance.amount,
        currency: 'USD',
        lastUpdated: fakeBalance.lastUpdated,
      });
    }

    // Proxy to real Bank of Anthos balance reader
    const response = await axios.get(`${BANK_SERVICES.balancereader}/balances/${req.user.bankUserId}`, {
      headers: {
        'Authorization': req.headers.authorization,
      },
      timeout: 5000,
    });

    res.json(response.data);

  } catch (error) {
    logger.error('Balance proxy error', {
      requestId: req.id,
      error: error.message,
      isDuressMode: req.user.isDuressMode,
    });

    res.status(500).json({
      error: {
        message: 'Failed to fetch balance',
        requestId: req.id,
      },
    });
  }
});

/**
 * Transactions endpoint - routes to real or fake data
 */
router.get('/transactions', async (req, res) => {
  try {
    if (req.user.isDuressMode) {
      // Return fake transaction data
      const fakeTransactions = await duressService.getFakeTransactions(
        req.user.username,
        req.query
      );
      
      logger.info('Served fake transaction data', {
        requestId: req.id,
        username: req.user.username,
        transactionCount: fakeTransactions.length,
      });
      
      return res.json({
        transactions: fakeTransactions,
        totalCount: fakeTransactions.length,
      });
    }

    // Proxy to real Bank of Anthos transaction history
    const response = await axios.get(`${BANK_SERVICES.transactionhistory}/transactions/${req.user.bankUserId}`, {
      params: req.query,
      headers: {
        'Authorization': req.headers.authorization,
      },
      timeout: 5000,
    });

    res.json(response.data);

  } catch (error) {
    logger.error('Transactions proxy error', {
      requestId: req.id,
      error: error.message,
      isDuressMode: req.user.isDuressMode,
    });

    res.status(500).json({
      error: {
        message: 'Failed to fetch transactions',
        requestId: req.id,
      },
    });
  }
});

/**
 * Recent transactions endpoint
 */
router.get('/transactions/recent', async (req, res) => {
  try {
    if (req.user.isDuressMode) {
      // Return fake recent transactions
      const fakeTransactions = await duressService.getFakeTransactions(
        req.user.username,
        { limit: 10, recent: true }
      );
      
      return res.json({
        transactions: fakeTransactions,
      });
    }

    // Proxy to real Bank of Anthos
    const response = await axios.get(`${BANK_SERVICES.transactionhistory}/transactions/${req.user.bankUserId}/recent`, {
      headers: {
        'Authorization': req.headers.authorization,
      },
      timeout: 5000,
    });

    res.json(response.data);

  } catch (error) {
    logger.error('Recent transactions proxy error', {
      requestId: req.id,
      error: error.message,
      isDuressMode: req.user.isDuressMode,
    });

    res.status(500).json({
      error: {
        message: 'Failed to fetch recent transactions',
        requestId: req.id,
      },
    });
  }
});

/**
 * Profile endpoint - routes to real or fake data
 */
router.get('/profile', async (req, res) => {
  try {
    if (req.user.isDuressMode) {
      // Return fake profile data
      const fakeProfile = await duressService.getFakeProfile(req.user.username);
      
      return res.json({
        profile: fakeProfile,
      });
    }

    // Proxy to real Bank of Anthos user service
    const response = await axios.get(`${BANK_SERVICES.userservice}/users/${req.user.bankUserId}`, {
      headers: {
        'Authorization': req.headers.authorization,
      },
      timeout: 5000,
    });

    res.json(response.data);

  } catch (error) {
    logger.error('Profile proxy error', {
      requestId: req.id,
      error: error.message,
      isDuressMode: req.user.isDuressMode,
    });

    res.status(500).json({
      error: {
        message: 'Failed to fetch profile',
        requestId: req.id,
      },
    });
  }
});

/**
 * Update profile endpoint
 */
router.put('/profile', async (req, res) => {
  try {
    if (req.user.isDuressMode) {
      // In duress mode, pretend to update but don't actually change anything
      logger.warn('Profile update attempted in duress mode', {
        requestId: req.id,
        username: req.user.username,
      });
      
      return res.json({
        success: true,
        message: 'Profile updated successfully',
      });
    }

    // Proxy to real Bank of Anthos user service
    const response = await axios.put(`${BANK_SERVICES.userservice}/users/${req.user.bankUserId}`, req.body, {
      headers: {
        'Authorization': req.headers.authorization,
        'Content-Type': 'application/json',
      },
      timeout: 5000,
    });

    res.json(response.data);

  } catch (error) {
    logger.error('Profile update proxy error', {
      requestId: req.id,
      error: error.message,
      isDuressMode: req.user.isDuressMode,
    });

    res.status(500).json({
      error: {
        message: 'Failed to update profile',
        requestId: req.id,
      },
    });
  }
});

/**
 * Contacts endpoint
 */
router.get('/contacts', async (req, res) => {
  try {
    if (req.user.isDuressMode) {
      // Return fake contacts
      const fakeContacts = await duressService.getFakeContacts(req.user.username);
      
      return res.json({
        contacts: fakeContacts,
      });
    }

    // Proxy to real Bank of Anthos contacts service
    const response = await axios.get(`${BANK_SERVICES.contacts}/contacts/${req.user.bankUserId}`, {
      headers: {
        'Authorization': req.headers.authorization,
      },
      timeout: 5000,
    });

    res.json(response.data);

  } catch (error) {
    logger.error('Contacts proxy error', {
      requestId: req.id,
      error: error.message,
      isDuressMode: req.user.isDuressMode,
    });

    res.status(500).json({
      error: {
        message: 'Failed to fetch contacts',
        requestId: req.id,
      },
    });
  }
});

module.exports = router;
