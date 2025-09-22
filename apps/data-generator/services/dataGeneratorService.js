const geminiService = require('./geminiService');
const logger = require('../utils/logger');
const { v4: uuidv4 } = require('uuid');
const moment = require('moment');
const _ = require('lodash');

class DataGeneratorService {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
  }

  /**
   * Generate realistic banking transactions for duress mode
   */
  async generateTransactions(options) {
    const { userId, mode, timeframe, count, correlationId } = options;
    const cacheKey = `transactions_${userId}_${mode}_${timeframe}_${count}`;
    
    // Check cache first
    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey);
      if (Date.now() - cached.timestamp < this.cacheTimeout) {
        logger.debug('Returning cached transaction data', { userId, cacheKey });
        return cached.data;
      }
    }

    try {
      let transactions;

      if (geminiService.isAvailable && mode === 'duress') {
        // Use AI to generate realistic transactions
        logger.info('Generating AI-powered transaction data', {
          userId,
          mode,
          timeframe,
          count,
          correlationId
        });

        // First, generate a realistic balance
        const balance = this.generateRealisticBalance(userId);
        
        transactions = await geminiService.generateTransactionHistory({
          userId,
          mode,
          timeframe,
          count,
          existingBalance: balance,
          correlationId
        });

        // Validate and fix the AI-generated data
        transactions = this.validateAndFixTransactions(transactions, balance);
      } else {
        // Fallback to rule-based generation
        transactions = this.generateTransactionsFallback(options);
      }

      // Cache the result
      this.cache.set(cacheKey, {
        data: transactions,
        timestamp: Date.now()
      });

      logger.info('Successfully generated transaction data', {
        userId,
        mode,
        count: transactions.length,
        correlationId
      });

      return transactions;

    } catch (error) {
      logger.error('Error generating transactions', {
        error: error.message,
        userId,
        mode,
        correlationId
      });

      // Return fallback data on error
      return this.generateTransactionsFallback(options);
    }
  }

  /**
   * Generate account balance for duress mode
   */
  async generateAccountBalance(options) {
    const { userId, mode, correlationId } = options;
    const cacheKey = `balance_${userId}_${mode}`;
    
    // Check cache first
    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey);
      if (Date.now() - cached.timestamp < this.cacheTimeout) {
        logger.debug('Returning cached balance data', { userId, cacheKey });
        return cached.data;
      }
    }

    try {
      let balanceData;

      if (geminiService.isAvailable && mode === 'duress') {
        // Get user profile for context
        const userProfile = this.generateBasicUserProfile(userId);
        
        balanceData = await geminiService.generateAccountSummary({
          userId,
          mode,
          userProfile,
          correlationId
        });

        // Validate the AI-generated balance data
        balanceData = this.validateBalanceData(balanceData);
      } else {
        // Fallback balance generation
        balanceData = this.generateBalanceFallback(userId, mode);
      }

      // Cache the result
      this.cache.set(cacheKey, {
        data: balanceData,
        timestamp: Date.now()
      });

      logger.info('Successfully generated balance data', {
        userId,
        mode,
        balance: balanceData.accountBalance,
        correlationId
      });

      return balanceData;

    } catch (error) {
      logger.error('Error generating balance', {
        error: error.message,
        userId,
        mode,
        correlationId
      });

      // Return fallback data on error
      return this.generateBalanceFallback(userId, mode);
    }
  }

  /**
   * Generate user profile for duress mode
   */
  async generateUserProfile(options) {
    const { userId, mode, correlationId } = options;
    
    try {
      const profile = {
        userId,
        mode,
        displayName: this.generateRealisticName(),
        email: this.generateRealisticEmail(userId),
        phone: this.generateRealisticPhone(),
        accountType: 'checking',
        memberSince: this.generateMembershipDate(),
        lastLogin: moment().subtract(Math.floor(Math.random() * 24), 'hours').toISOString(),
        preferences: {
          notifications: true,
          paperlessStatements: true,
          biometricAuth: true
        },
        securityLevel: mode === 'duress' ? 'enhanced' : 'standard'
      };

      logger.info('Generated user profile', {
        userId,
        mode,
        correlationId
      });

      return profile;

    } catch (error) {
      logger.error('Error generating user profile', {
        error: error.message,
        userId,
        mode,
        correlationId
      });

      // Return basic fallback profile
      return {
        userId,
        mode,
        displayName: `User ${userId.slice(-4)}`,
        email: `user${userId.slice(-4)}@example.com`,
        accountType: 'checking'
      };
    }
  }

  /**
   * Generate behavioral patterns using AI
   */
  async generateBehavioralPatterns(options) {
    const { userId, mode, behaviorType, duration, correlationId } = options;
    
    try {
      if (geminiService.isAvailable) {
        const userProfile = this.generateBasicUserProfile(userId);
        const patterns = await geminiService.generateSpendingPatterns(userProfile, duration);
        
        logger.info('Generated AI behavioral patterns', {
          userId,
          behaviorType,
          duration,
          correlationId
        });

        return patterns;
      } else {
        return this.generateBehavioralPatternsFallback(options);
      }

    } catch (error) {
      logger.error('Error generating behavioral patterns', {
        error: error.message,
        userId,
        behaviorType,
        correlationId
      });

      return this.generateBehavioralPatternsFallback(options);
    }
  }

  /**
   * Generate data using AI with custom context
   */
  async generateWithAI(options) {
    const { userId, mode, context, prompt, dataType, correlationId } = options;
    
    if (!geminiService.isAvailable) {
      throw new Error('AI service is not available');
    }

    try {
      const aiData = await geminiService.generateBankingData(prompt, {
        userId,
        mode,
        dataType,
        ...context,
        correlationId
      });

      logger.info('Generated AI data with custom context', {
        userId,
        mode,
        dataType,
        correlationId
      });

      return aiData;

    } catch (error) {
      logger.error('Error generating AI data', {
        error: error.message,
        userId,
        mode,
        dataType,
        correlationId
      });

      throw error;
    }
  }

  /**
   * Get comprehensive banking data (cached when possible)
   */
  async getBankingData(options) {
    const { userId, mode, refresh, correlationId } = options;
    
    try {
      // Get all banking data components
      const [balance, transactions, profile] = await Promise.all([
        this.generateAccountBalance({ userId, mode, correlationId }),
        this.generateTransactions({ 
          userId, 
          mode, 
          timeframe: 'month', 
          count: 20, 
          correlationId 
        }),
        this.generateUserProfile({ userId, mode, correlationId })
      ]);

      const bankingData = {
        balance,
        transactions,
        profile,
        lastUpdated: new Date().toISOString(),
        mode
      };

      logger.info('Compiled comprehensive banking data', {
        userId,
        mode,
        transactionCount: transactions.length,
        balance: balance.accountBalance,
        correlationId
      });

      return bankingData;

    } catch (error) {
      logger.error('Error getting banking data', {
        error: error.message,
        userId,
        mode,
        correlationId
      });

      throw error;
    }
  }

  /**
   * Analyze spending patterns and generate similar fake data
   */
  async analyzeSpendingPatterns(options) {
    const { userId, realTransactions, targetProfile, correlationId } = options;
    
    try {
      if (geminiService.isAvailable) {
        const analysis = await geminiService.generateSimilarData(
          realTransactions,
          targetProfile
        );

        logger.info('Analyzed spending patterns with AI', {
          userId,
          realTransactionCount: realTransactions.length,
          correlationId
        });

        return analysis;
      } else {
        // Fallback analysis
        return this.analyzeSpendingPatternsFallback(realTransactions, targetProfile);
      }

    } catch (error) {
      logger.error('Error analyzing spending patterns', {
        error: error.message,
        userId,
        correlationId
      });

      throw error;
    }
  }

  // ================================================
  // FALLBACK METHODS (when AI is not available)
  // ================================================

  generateTransactionsFallback(options) {
    const { userId, mode, timeframe, count } = options;
    const transactions = [];
    let currentBalance = this.generateRealisticBalance(userId);

    const categories = [
      'Food & Dining', 'Groceries', 'Transportation', 'Shopping', 
      'Entertainment', 'Utilities', 'Healthcare', 'Cash', 'Income'
    ];

    const merchants = {
      'Food & Dining': ['Restaurant ABC', 'Coffee Shop XYZ', 'Pizza Palace', 'Burger Joint'],
      'Groceries': ['Supermarket Plus', 'Grocery Store', 'Fresh Market', 'Corner Store'],
      'Transportation': ['Gas Station', 'Metro Transit', 'Parking Meter', 'Uber Ride'],
      'Shopping': ['Online Store', 'Department Store', 'Electronics Shop', 'Bookstore'],
      'Entertainment': ['Movie Theater', 'Streaming Service', 'Concert Venue', 'Game Store'],
      'Utilities': ['Electric Company', 'Water Utility', 'Internet Provider', 'Phone Company'],
      'Healthcare': ['Pharmacy', 'Medical Clinic', 'Dental Office', 'Hospital'],
      'Cash': ['ATM Withdrawal', 'Bank Teller', 'Cash Back'],
      'Income': ['Direct Deposit', 'Salary Payment', 'Freelance Payment', 'Interest Payment']
    };

    for (let i = 0; i < count; i++) {
      const daysBack = Math.floor(Math.random() * 30);
      const category = categories[Math.floor(Math.random() * categories.length)];
      const merchantList = merchants[category];
      const merchant = merchantList[Math.floor(Math.random() * merchantList.length)];
      
      let amount;
      if (category === 'Income') {
        amount = Math.random() * 2000 + 500; // $500-$2500
      } else {
        amount = -(Math.random() * 200 + 5); // -$5 to -$205
      }

      currentBalance += amount;

      const transaction = {
        id: uuidv4(),
        date: moment().subtract(daysBack, 'days').format('YYYY-MM-DD'),
        time: `${Math.floor(Math.random() * 24).toString().padStart(2, '0')}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
        description: merchant,
        merchant,
        category,
        amount: Math.round(amount * 100) / 100,
        type: category === 'Income' ? 'credit' : 'debit',
        balance: Math.round(currentBalance * 100) / 100,
        pending: Math.random() < 0.1
      };

      transactions.push(transaction);
    }

    // Sort by date descending
    return transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  generateBalanceFallback(userId, mode) {
    const baseBalance = mode === 'duress' ? 2847.32 : 5234.67;
    const variation = (Math.random() - 0.5) * 1000; // ±$500 variation
    const accountBalance = Math.round((baseBalance + variation) * 100) / 100;

    return {
      accountBalance,
      availableBalance: accountBalance,
      pendingTransactions: 0,
      monthlyIncome: 3200,
      monthlySpending: 1247.89,
      accountType: 'checking',
      interestRate: 0.05,
      accountNumber: `****${userId.slice(-4)}`,
      routingNumber: '021000021',
      lastStatementDate: moment().subtract(1, 'month').format('YYYY-MM-DD'),
      creditScore: 720 + Math.floor(Math.random() * 80),
      overdraftProtection: true
    };
  }

  generateBehavioralPatternsFallback(options) {
    const { behaviorType, duration } = options;
    
    const patterns = [
      {
        category: 'groceries',
        averageAmount: 67.23,
        frequency: 'weekly',
        typical_merchants: ['Supermarket Plus', 'Fresh Market'],
        amount_range: { min: 40, max: 120 },
        peak_days: ['saturday', 'sunday'],
        seasonal_factor: 1.0
      },
      {
        category: 'dining',
        averageAmount: 45.20,
        frequency: 'irregular',
        typical_merchants: ['Restaurant ABC', 'Pizza Palace'],
        amount_range: { min: 15, max: 80 },
        peak_days: ['friday', 'saturday'],
        seasonal_factor: 1.2
      }
    ];

    return patterns;
  }

  analyzeSpendingPatternsFallback(realTransactions, targetProfile) {
    // Simple analysis of real transactions
    const categoryTotals = {};
    realTransactions.forEach(tx => {
      if (!categoryTotals[tx.category]) {
        categoryTotals[tx.category] = { total: 0, count: 0 };
      }
      categoryTotals[tx.category].total += Math.abs(tx.amount);
      categoryTotals[tx.category].count += 1;
    });

    const analysis = {
      patterns: Object.keys(categoryTotals).map(category => ({
        category,
        averageAmount: categoryTotals[category].total / categoryTotals[category].count,
        frequency: categoryTotals[category].count,
        percentage: (categoryTotals[category].total / realTransactions.reduce((sum, tx) => sum + Math.abs(tx.amount), 0)) * 100
      })),
      recommendations: targetProfile
    };

    return analysis;
  }

  // ================================================
  // UTILITY METHODS
  // ================================================

  generateRealisticBalance(userId) {
    // Generate balance based on user ID for consistency
    const seed = parseInt(userId.slice(-4), 16) || 1000;
    const baseBalance = 1000 + (seed % 5000);
    return Math.round(baseBalance * 100) / 100;
  }

  generateBasicUserProfile(userId) {
    return {
      userId,
      age: 25 + Math.floor(Math.random() * 40),
      income: 40000 + Math.floor(Math.random() * 60000),
      location: 'Urban',
      lifestyle: 'Moderate'
    };
  }

  generateRealisticName() {
    const firstNames = ['Alex', 'Jordan', 'Taylor', 'Casey', 'Morgan', 'Riley', 'Avery', 'Quinn'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'];
    
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    
    return `${firstName} ${lastName}`;
  }

  generateRealisticEmail(userId) {
    const domains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'];
    const domain = domains[Math.floor(Math.random() * domains.length)];
    return `user${userId.slice(-4)}@${domain}`;
  }

  generateRealisticPhone() {
    const areaCodes = ['555', '123', '456', '789', '321'];
    const areaCode = areaCodes[Math.floor(Math.random() * areaCodes.length)];
    const number = Math.floor(Math.random() * 10000000).toString().padStart(7, '0');
    return `+1${areaCode}${number}`;
  }

  generateMembershipDate() {
    const yearsBack = Math.floor(Math.random() * 10) + 1;
    return moment().subtract(yearsBack, 'years').format('YYYY-MM-DD');
  }

  validateAndFixTransactions(transactions, targetBalance) {
    if (!Array.isArray(transactions)) {
      logger.warn('AI returned non-array transaction data, using fallback');
      return this.generateTransactionsFallback({ count: 20, timeframe: 'month' });
    }

    // Validate and fix each transaction
    return transactions.map((tx, index) => ({
      id: tx.id || uuidv4(),
      date: tx.date || moment().subtract(index, 'days').format('YYYY-MM-DD'),
      time: tx.time || '12:00:00',
      description: tx.description || 'Transaction',
      merchant: tx.merchant || tx.description || 'Unknown Merchant',
      category: tx.category || 'Other',
      amount: typeof tx.amount === 'number' ? Math.round(tx.amount * 100) / 100 : 0,
      type: tx.amount > 0 ? 'credit' : 'debit',
      balance: typeof tx.balance === 'number' ? Math.round(tx.balance * 100) / 100 : targetBalance,
      pending: typeof tx.pending === 'boolean' ? tx.pending : false
    }));
  }

  validateBalanceData(balanceData) {
    if (!balanceData || typeof balanceData !== 'object') {
      logger.warn('AI returned invalid balance data, using fallback');
      return this.generateBalanceFallback('unknown', 'duress');
    }

    return {
      accountBalance: typeof balanceData.accountBalance === 'number' ? balanceData.accountBalance : 2847.32,
      availableBalance: typeof balanceData.availableBalance === 'number' ? balanceData.availableBalance : balanceData.accountBalance,
      pendingTransactions: typeof balanceData.pendingTransactions === 'number' ? balanceData.pendingTransactions : 0,
      monthlyIncome: typeof balanceData.monthlyIncome === 'number' ? balanceData.monthlyIncome : 3200,
      monthlySpending: typeof balanceData.monthlySpending === 'number' ? balanceData.monthlySpending : 1247.89,
      accountType: balanceData.accountType || 'checking',
      interestRate: typeof balanceData.interestRate === 'number' ? balanceData.interestRate : 0.05,
      accountNumber: balanceData.accountNumber || '****1234',
      routingNumber: balanceData.routingNumber || '021000021',
      lastStatementDate: balanceData.lastStatementDate || moment().subtract(1, 'month').format('YYYY-MM-DD'),
      creditScore: typeof balanceData.creditScore === 'number' ? balanceData.creditScore : 720,
      overdraftProtection: typeof balanceData.overdraftProtection === 'boolean' ? balanceData.overdraftProtection : true
    };
  }
}

module.exports = new DataGeneratorService();
