const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const logger = require('../utils/logger');

class DuressService {
  constructor() {
    // In-memory storage for development - replace with database in production
    this.users = new Map();
    this.fakeData = new Map();
    this.duressAlerts = [];
    
    this.initializeService();
  }

  /**
   * Initialize the duress service
   */
  async initializeService() {
    logger.info('Initializing Duress Service');
    
    // Create demo user with duress password
    await this.createUserProfile('testuser', 'bankofanthos', 'duress123');
    
    logger.info('Duress Service initialized with demo data');
  }

  /**
   * Create or update user profile with primary and duress passwords
   */
  async createUserProfile(username, primaryPassword, duressPassword = null, additionalData = {}) {
    try {
      const userId = uuidv4();
      const primaryPasswordHash = await bcrypt.hash(primaryPassword, 12);
      let duressPasswordHash = null;
      
      if (duressPassword) {
        duressPasswordHash = await bcrypt.hash(duressPassword, 12);
      }

      const userProfile = {
        id: userId,
        username,
        primaryPasswordHash,
        duressPasswordHash,
        bankUserId: additionalData.bankUserId || null,
        email: additionalData.email || null,
        fullName: additionalData.fullName || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      this.users.set(username, userProfile);
      
      logger.info('User profile created', {
        username,
        userId,
        hasDuressPassword: !!duressPassword,
        bankUserId: userProfile.bankUserId,
      });

      return userId;

    } catch (error) {
      logger.error('Error creating user profile', {
        username,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Get user credentials by username
   */
  async getUserCredentials(username) {
    return this.users.get(username) || null;
  }

  /**
   * Set duress password for existing user
   */
  async setDuressPassword(username, duressPassword) {
    try {
      const user = this.users.get(username);
      if (!user) {
        throw new Error('User not found');
      }

      const duressPasswordHash = await bcrypt.hash(duressPassword, 12);
      
      user.duressPasswordHash = duressPasswordHash;
      user.updatedAt = new Date().toISOString();
      
      this.users.set(username, user);
      
      logger.info('Duress password set for user', { username });

    } catch (error) {
      logger.error('Error setting duress password', {
        username,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Trigger duress alert when duress mode is activated
   */
  async triggerDuressAlert(alertData) {
    try {
      const alertId = uuidv4();
      const alert = {
        id: alertId,
        ...alertData,
        status: 'active',
        createdAt: new Date().toISOString(),
      };

      this.duressAlerts.push(alert);

      // In production, this would trigger:
      // - Silent notifications to security team
      // - Law enforcement alerts
      // - Emergency contact notifications
      // - Evidence collection activation

      logger.warn('DURESS ALERT TRIGGERED', {
        alertId,
        username: alertData.username,
        ip: alertData.ip,
        timestamp: alertData.timestamp,
      });

      // Simulate sending alerts (replace with real integrations)
      await this.sendSilentAlert(alert);

      return alert;

    } catch (error) {
      logger.error('Error triggering duress alert', {
        error: error.message,
        alertData,
      });
      throw error;
    }
  }

  /**
   * Send silent alert to authorities and security team
   */
  async sendSilentAlert(alert) {
    // Simulate various alert mechanisms
    logger.warn('Silent alert sent', {
      alertId: alert.id,
      channels: ['email', 'sms', 'security-dashboard', 'law-enforcement'],
      username: alert.username,
    });

    // In production, integrate with:
    // - Email services (SendGrid, AWS SES)
    // - SMS services (Twilio, AWS SNS)
    // - Security platforms (Splunk, Datadog)
    // - Emergency services APIs
  }

  /**
   * Initialize fake banking data for duress mode
   */
  async initializeFakeData(username) {
    try {
      if (this.fakeData.has(username)) {
        return this.fakeData.get(username);
      }

      const fakeData = {
        balance: {
          amount: this.generateRealisticBalance(),
          currency: 'USD',
          lastUpdated: new Date().toISOString(),
        },
        transactions: this.generateFakeTransactions(),
        profile: this.generateFakeProfile(username),
        contacts: this.generateFakeContacts(),
        createdAt: new Date().toISOString(),
      };

      this.fakeData.set(username, fakeData);
      
      logger.info('Fake banking data initialized', {
        username,
        transactionCount: fakeData.transactions.length,
        contactCount: fakeData.contacts.length,
      });

      return fakeData;

    } catch (error) {
      logger.error('Error initializing fake data', {
        username,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Get fake balance for user in duress mode
   */
  async getFakeBalance(username) {
    const fakeData = await this.initializeFakeData(username);
    return fakeData.balance;
  }

  /**
   * Get fake transactions for user in duress mode
   */
  async getFakeTransactions(username, options = {}) {
    const fakeData = await this.initializeFakeData(username);
    let transactions = [...fakeData.transactions];

    // Apply filters
    if (options.recent) {
      transactions = transactions.slice(0, 10);
    }

    if (options.limit) {
      transactions = transactions.slice(0, parseInt(options.limit));
    }

    if (options.filter === 'credit') {
      transactions = transactions.filter(t => t.amount > 0);
    } else if (options.filter === 'debit') {
      transactions = transactions.filter(t => t.amount < 0);
    }

    return transactions;
  }

  /**
   * Get fake profile for user in duress mode
   */
  async getFakeProfile(username) {
    const fakeData = await this.initializeFakeData(username);
    return fakeData.profile;
  }

  /**
   * Get fake contacts for user in duress mode
   */
  async getFakeContacts(username) {
    const fakeData = await this.initializeFakeData(username);
    return fakeData.contacts;
  }

  /**
   * Generate realistic balance amount
   */
  generateRealisticBalance() {
    // Generate balance between $100 and $50,000
    return Math.floor(Math.random() * 49900) + 100;
  }

  /**
   * Generate fake transaction history
   */
  generateFakeTransactions() {
    const transactions = [];
    const merchants = [
      'Coffee Shop Downtown', 'Grocery Store Plus', 'Gas Station Express',
      'Online Shopping Mall', 'Restaurant Delux', 'Pharmacy Care',
      'Movie Theater Complex', 'Clothing Store Fashion', 'Bookstore Literary',
      'Gym Fitness Center', 'Car Service Auto', 'Insurance Company'
    ];

    const categories = [
      'Food & Dining', 'Gas & Transportation', 'Shopping', 'Entertainment',
      'Healthcare', 'Bills & Utilities', 'Insurance', 'Education'
    ];

    let currentBalance = this.generateRealisticBalance();

    for (let i = 0; i < 50; i++) {
      const isCredit = Math.random() > 0.7; // 30% chance of credit
      const amount = isCredit 
        ? Math.floor(Math.random() * 2000) + 100 // Credits: $100-$2100
        : -(Math.floor(Math.random() * 200) + 10); // Debits: -$10 to -$210

      currentBalance += amount;
      
      const date = new Date();
      date.setDate(date.getDate() - i);

      transactions.push({
        id: uuidv4(),
        date: date.toISOString(),
        description: isCredit ? 'Direct Deposit - Salary' : merchants[Math.floor(Math.random() * merchants.length)],
        category: isCredit ? 'Income' : categories[Math.floor(Math.random() * categories.length)],
        amount: amount,
        balance: Math.max(currentBalance, 0),
        status: 'completed',
        reference: `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`,
      });
    }

    return transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  /**
   * Generate fake user profile
   */
  generateFakeProfile(username) {
    const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia'];
    
    return {
      firstName: firstNames[Math.floor(Math.random() * firstNames.length)],
      lastName: lastNames[Math.floor(Math.random() * lastNames.length)],
      email: `${username}@email.com`,
      phone: `+1-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
      address: `${Math.floor(Math.random() * 9999) + 1} Main Street`,
      city: 'Anytown',
      state: 'CA',
      zipCode: `${Math.floor(Math.random() * 90000) + 10000}`,
      memberSince: '2020-01-15T00:00:00Z',
    };
  }

  /**
   * Generate fake contacts
   */
  generateFakeContacts() {
    const names = [
      'Alice Cooper', 'Bob Wilson', 'Carol Davis', 'David Miller',
      'Emma Taylor', 'Frank Anderson', 'Grace Thomas', 'Henry Jackson'
    ];

    return names.map(name => ({
      id: uuidv4(),
      name: name,
      email: `${name.toLowerCase().replace(' ', '.')}@email.com`,
      accountNumber: `${Math.floor(Math.random() * 900000000) + 100000000}`,
    }));
  }

  /**
   * Get all duress alerts (for admin/security monitoring)
   */
  async getDuressAlerts() {
    return this.duressAlerts;
  }

  /**
   * Cleanup function for graceful shutdown
   */
  cleanup() {
    logger.info('Duress Service cleanup completed');
  }
}

module.exports = new DuressService();
