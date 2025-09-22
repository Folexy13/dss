const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { v4: uuidv4 } = require('uuid');
const winston = require('winston');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8081;

// Configure Winston logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'decoy-orchestrator' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Security middleware
app.use(helmet());
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    process.env.AUTH_GATEWAY_URL || 'http://localhost:8080'
  ],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

app.use(express.json());

// Fake data store (in production, this would be a database)
let fakeUsers = new Map();
let fakeTransactions = new Map();
let fakeBalances = new Map();
let fakeContacts = new Map();

// Initialize fake data for a user
function initializeFakeUserData(userId) {
  if (fakeUsers.has(userId)) {
    return fakeUsers.get(userId);
  }

  const userData = {
    userId: userId,
    profile: {
      accountId: `fake-${userId}`,
      username: `user-${userId}`,
      firstName: 'John',
      lastName: 'Doe',
      birthday: '1990-01-01',
      timezone: 'America/Los_Angeles',
      address: '123 Main St, Anytown, USA',
      state: 'CA',
      zip: '12345',
      ssn: '***-**-1234'
    },
    balance: Math.floor(Math.random() * 50000) + 10000, // $100-$500
    transactions: generateFakeTransactions(50),
    contacts: generateFakeContacts()
  };

  fakeUsers.set(userId, userData);
  fakeBalances.set(userId, userData.balance);
  fakeTransactions.set(userId, userData.transactions);
  fakeContacts.set(userId, userData.contacts);

  logger.info(`Initialized fake data for user: ${userId}`, { userId });
  
  return userData;
}

// Generate realistic fake transactions
function generateFakeTransactions(count = 50) {
  const transactions = [];
  const merchants = [
    'STARBUCKS', 'AMAZON', 'TARGET', 'WALMART', 'SHELL',
    'MCDONALD\'S', 'COSTCO', 'HOME DEPOT', 'BEST BUY', 'NETFLIX',
    'SPOTIFY', 'UBER', 'LYFT', 'GROCERY OUTLET', 'SAFEWAY',
    'CVS PHARMACY', 'WALGREENS', 'AT&T', 'VERIZON', 'COMCAST'
  ];

  const categories = [
    'food_and_drink', 'retail', 'gas', 'entertainment', 'transport',
    'groceries', 'pharmacy', 'utilities', 'subscription', 'shopping'
  ];

  for (let i = 0; i < count; i++) {
    const isCredit = Math.random() > 0.8; // 20% chance of credit (deposit)
    const amount = isCredit ? 
      Math.floor(Math.random() * 5000) + 100 : // Credits: $1-$50
      -(Math.floor(Math.random() * 20000) + 500); // Debits: $5-$200

    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 90)); // Last 90 days

    transactions.push({
      transactionId: `fake-tx-${uuidv4()}`,
      accountId: `fake-account-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: date.toISOString(),
      amount: amount,
      description: isCredit ? 
        `DEPOSIT ${merchants[Math.floor(Math.random() * merchants.length)]}` :
        `POS ${merchants[Math.floor(Math.random() * merchants.length)]}`,
      category: categories[Math.floor(Math.random() * categories.length)],
      merchant: merchants[Math.floor(Math.random() * merchants.length)],
      pending: Math.random() > 0.9 // 10% chance of pending
    });
  }

  return transactions.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

// Generate fake contacts
function generateFakeContacts() {
  const contacts = [];
  const firstNames = ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank', 'Grace', 'Henry'];
  const lastNames = ['Johnson', 'Smith', 'Brown', 'Davis', 'Wilson', 'Moore', 'Taylor', 'Anderson'];

  for (let i = 0; i < 8; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const accountId = `fake-contact-${Math.random().toString(36).substr(2, 9)}`;

    contacts.push({
      contactId: `contact-${uuidv4()}`,
      accountId: accountId,
      username: `${firstName.toLowerCase()}${lastName.toLowerCase()}`,
      label: `${firstName} ${lastName}`,
      isExternal: Math.random() > 0.5
    });
  }

  return contacts;
}

// Simulate realistic balance changes
function updateFakeBalance(userId, transactionAmount) {
  const currentBalance = fakeBalances.get(userId) || 25000;
  const newBalance = Math.max(0, currentBalance + transactionAmount);
  fakeBalances.set(userId, newBalance);
  
  logger.info(`Updated fake balance for user ${userId}: ${currentBalance} -> ${newBalance}`, {
    userId,
    oldBalance: currentBalance,
    newBalance,
    transactionAmount
  });
  
  return newBalance;
}

// Add new fake transaction
function addFakeTransaction(userId, transactionData) {
  const transactions = fakeTransactions.get(userId) || [];
  const newTransaction = {
    transactionId: `fake-tx-${uuidv4()}`,
    accountId: `fake-account-${userId}`,
    timestamp: new Date().toISOString(),
    ...transactionData
  };
  
  transactions.unshift(newTransaction);
  fakeTransactions.set(userId, transactions);
  
  // Update balance
  updateFakeBalance(userId, transactionData.amount);
  
  logger.info(`Added fake transaction for user ${userId}`, {
    userId,
    transactionId: newTransaction.transactionId,
    amount: transactionData.amount
  });
  
  return newTransaction;
}

// API Routes

// Get fake user profile
app.get('/api/decoy/profile/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const userData = initializeFakeUserData(userId);
    
    res.json({
      success: true,
      data: userData.profile
    });
    
    logger.info(`Served fake profile for user: ${userId}`, { userId });
  } catch (error) {
    logger.error('Error getting fake profile', { error: error.message });
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get fake balance
app.get('/api/decoy/balance/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const userData = initializeFakeUserData(userId);
    
    res.json({
      success: true,
      data: {
        balance: fakeBalances.get(userId) || userData.balance,
        currency: 'USD',
        lastUpdated: new Date().toISOString()
      }
    });
    
    logger.info(`Served fake balance for user: ${userId}`, { userId });
  } catch (error) {
    logger.error('Error getting fake balance', { error: error.message });
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get fake transactions
app.get('/api/decoy/transactions/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 25, offset = 0 } = req.query;
    const userData = initializeFakeUserData(userId);
    
    const transactions = fakeTransactions.get(userId) || userData.transactions;
    const paginatedTransactions = transactions.slice(
      parseInt(offset),
      parseInt(offset) + parseInt(limit)
    );
    
    res.json({
      success: true,
      data: {
        transactions: paginatedTransactions,
        total: transactions.length,
        limit: parseInt(limit),
        offset: parseInt(offset)
      }
    });
    
    logger.info(`Served fake transactions for user: ${userId}`, { 
      userId, 
      count: paginatedTransactions.length 
    });
  } catch (error) {
    logger.error('Error getting fake transactions', { error: error.message });
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get fake contacts
app.get('/api/decoy/contacts/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const userData = initializeFakeUserData(userId);
    
    res.json({
      success: true,
      data: fakeContacts.get(userId) || userData.contacts
    });
    
    logger.info(`Served fake contacts for user: ${userId}`, { userId });
  } catch (error) {
    logger.error('Error getting fake contacts', { error: error.message });
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Create fake transaction
app.post('/api/decoy/transactions/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const { amount, description, merchant, category } = req.body;
    
    initializeFakeUserData(userId);
    
    const transaction = addFakeTransaction(userId, {
      amount: parseFloat(amount),
      description: description || `Transaction ${Date.now()}`,
      merchant: merchant || 'Unknown Merchant',
      category: category || 'other',
      pending: false
    });
    
    res.json({
      success: true,
      data: transaction
    });
    
    logger.info(`Created fake transaction for user: ${userId}`, { 
      userId, 
      transactionId: transaction.transactionId 
    });
  } catch (error) {
    logger.error('Error creating fake transaction', { error: error.message });
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Update fake profile
app.put('/api/decoy/profile/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const updates = req.body;
    
    const userData = initializeFakeUserData(userId);
    userData.profile = { ...userData.profile, ...updates };
    fakeUsers.set(userId, userData);
    
    res.json({
      success: true,
      data: userData.profile
    });
    
    logger.info(`Updated fake profile for user: ${userId}`, { userId, updates });
  } catch (error) {
    logger.error('Error updating fake profile', { error: error.message });
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Generate new fake data for user
app.post('/api/decoy/refresh/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    
    // Clear existing data
    fakeUsers.delete(userId);
    fakeBalances.delete(userId);
    fakeTransactions.delete(userId);
    fakeContacts.delete(userId);
    
    // Generate new data
    const userData = initializeFakeUserData(userId);
    
    res.json({
      success: true,
      message: 'Fake data refreshed',
      data: {
        profileGenerated: true,
        transactionsCount: userData.transactions.length,
        contactsCount: userData.contacts.length,
        balance: userData.balance
      }
    });
    
    logger.info(`Refreshed fake data for user: ${userId}`, { userId });
  } catch (error) {
    logger.error('Error refreshing fake data', { error: error.message });
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Health check endpoints
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    service: 'decoy-orchestrator',
    timestamp: new Date().toISOString(),
    fakeUsersCount: fakeUsers.size
  });
});

app.get('/api/health/ready', (req, res) => {
  res.json({ 
    status: 'ready', 
    service: 'decoy-orchestrator',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/health/live', (req, res) => {
  res.json({ 
    status: 'alive', 
    service: 'decoy-orchestrator',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  logger.error('Unhandled error', { 
    error: error.message, 
    stack: error.stack,
    url: req.url,
    method: req.method
  });
  
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Start server
app.listen(PORT, () => {
  logger.info(`Decoy Orchestrator service running on port ${PORT}`, { port: PORT });
  console.log(`🎭 Decoy Orchestrator service running on port ${PORT}`);
});
