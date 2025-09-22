const bcrypt = require('bcrypt');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

class DuressService {
  constructor() {
    this.dataGeneratorUrl = process.env.DATA_GENERATOR_URL || 'http://localhost:8082';
    this.alertWebhookUrl = process.env.DURESS_ALERT_WEBHOOK;
    this.emergencyEmail = process.env.EMERGENCY_CONTACT_EMAIL;
    
    // In-memory storage (in production, use database)
    this.users = new Map();
    this.duressUsers = new Map();
    this.fakeDataCache = new Map();
    
    // Create axios client for data generator
    this.httpClient = axios.create({
      timeout: 5000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    this.initializeService();
  }

  /**
   * Initialize the duress service with demo data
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
  async createUserProfile(username, primaryPassword, duressPassword = null, metadata = {}) {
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
        bankUserId: metadata.bankUserId || null,
        email: metadata.email || null,
        fullName: metadata.fullName || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      this.users.set(username, userProfile);
      
      logger.info('Created user profile with duress capability', { 
        username, 
        hasDuressPassword: !!duressPassword,
        bankUserId: userProfile.bankUserId,
        hasEmail: !!userProfile.email,
      });
      
      return userProfile;
    } catch (error) {
      logger.error('Error creating user profile', { username, error: error.message });
      throw error;
    }
  }

  /**
   * Validate password and determine authentication mode
   */
  async validatePassword(username, password) {
    try {
      const user = this.users.get(username);
      if (!user) {
        return { valid: false, mode: null, userId: null };
      }

      // Check primary password
      const primaryValid = await bcrypt.compare(password, user.primaryPasswordHash);
      if (primaryValid) {
        return { 
          valid: true, 
          mode: 'normal', 
          userId: user.id,
          bankUserId: user.bankUserId 
        };
      }

      // Check duress password
      if (user.duressPasswordHash) {
        const duressValid = await bcrypt.compare(password, user.duressPasswordHash);
        if (duressValid) {
          return { 
            valid: true, 
            mode: 'duress', 
            userId: user.id,
            bankUserId: user.bankUserId 
          };
        }
      }

      return { valid: false, mode: null, userId: null };
    } catch (error) {
      logger.error('Error validating password', { username, error: error.message });
      return { valid: false, mode: null, userId: null };
    }
  }

  /**
   * Get user credentials for authentication
   */
  async getUserCredentials(username) {
    try {
      const user = this.users.get(username);
      if (!user) {
        return null;
      }

      return {
        id: user.id,
        username: username,
        bankUserId: user.bankUserId,
        hasDuressPassword: !!user.duressPasswordHash,
        primaryPasswordHash: user.primaryPasswordHash,
        duressPasswordHash: user.duressPasswordHash
      };
    } catch (error) {
      logger.error('Error getting user credentials', { username, error: error.message });
      return null;
    }
  }

  /**
   * Check if user is in duress mode
   */
  isDuressMode(userId) {
    return this.duressUsers.has(userId);
  }

  /**
   * Activate duress mode for user
   */
  async activateDuressMode(userId, userContext) {
    try {
      logger.warn('DURESS MODE ACTIVATED', { 
        userId, 
        timestamp: new Date().toISOString(),
        userAgent: userContext.userAgent,
        ipAddress: userContext.ipAddress
      });

      // Mark user as in duress mode
      this.duressUsers.set(userId, {
        activatedAt: new Date().toISOString(),
        userContext: userContext,
        alertsSent: 0
      });

      // Generate complete fake dataset using Gemini AI
      await this.generateFakeDataset(userId, userContext);

      // Trigger silent alerts
      await this.triggerDuressAlert(userId, userContext);

      return { success: true, message: 'Duress mode activated' };
    } catch (error) {
      logger.error('Error activating duress mode', { userId, error: error.message });
      return { success: false, error: 'Failed to activate duress mode' };
    }
  }

  /**
   * Generate complete fake dataset using data-generator service
   */
  async generateFakeDataset(userId, userContext) {
    try {
      logger.info('Generating fake dataset using Gemini AI', { userId });

      const response = await this.httpClient.post(`${this.dataGeneratorUrl}/api/generate/complete-dataset`, {
        userContext: {
          accountId: userId,
          username: userContext.username || 'duress-user',
          ...userContext
        }
      });

      if (response.data.success) {
        this.fakeDataCache.set(userId, response.data.data);
        logger.info('Fake dataset generated successfully', { 
          userId,
          transactionsCount: response.data.data.transactions.count,
          contactsCount: response.data.data.contacts.count
        });
      }
    } catch (error) {
      logger.error('Error generating fake dataset', { userId, error: error.message });
      // Fallback to basic fake data if data generator is unavailable
      this.fakeDataCache.set(userId, this.getFallbackFakeData(userId, userContext));
    }
  }

  /**
   * Get fake user balance (from data generator or cache)
   */
  async getFakeBalance(userId) {
    try {
      if (this.fakeDataCache.has(userId)) {
        return this.fakeDataCache.get(userId).balance;
      }

      // Generate new balance if not cached
      const userContext = this.duressUsers.get(userId)?.userContext || {};
      const response = await this.httpClient.post(`${this.dataGeneratorUrl}/api/generate/balance`, {
        userContext: { accountId: userId, ...userContext }
      });

      if (response.data.success) {
        return response.data.data;
      }

      // Fallback balance
      return {
        balance: 12450.67,
        currency: 'USD',
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Error getting fake balance', { userId, error: error.message });
      return {
        balance: 12450.67,
        currency: 'USD',
        lastUpdated: new Date().toISOString()
      };
    }
  }

  /**
   * Get fake user transactions (from data generator or cache)
   */
  async getFakeTransactions(userId, limit = 25, offset = 0) {
    try {
      if (this.fakeDataCache.has(userId)) {
        const transactions = this.fakeDataCache.get(userId).transactions.data;
        return transactions.slice(offset, offset + limit);
      }

      // Generate new transactions if not cached
      const userContext = this.duressUsers.get(userId)?.userContext || {};
      const response = await this.httpClient.post(`${this.dataGeneratorUrl}/api/generate/transactions`, {
        userContext: { accountId: userId, ...userContext },
        count: limit
      });

      if (response.data.success) {
        return response.data.data.transactions;
      }

      // Fallback transactions
      return this.getFallbackTransactions(userId);
    } catch (error) {
      logger.error('Error getting fake transactions', { userId, error: error.message });
      return this.getFallbackTransactions(userId);
    }
  }

  /**
   * Get fake user profile (from data generator or cache)
   */
  async getFakeProfile(userId) {
    try {
      if (this.fakeDataCache.has(userId)) {
        return this.fakeDataCache.get(userId).profile;
      }

      // Generate new profile if not cached
      const userContext = this.duressUsers.get(userId)?.userContext || {};
      const response = await this.httpClient.post(`${this.dataGeneratorUrl}/api/generate/profile`, {
        userContext: { accountId: userId, ...userContext }
      });

      if (response.data.success) {
        return response.data.data;
      }

      // Fallback profile
      return this.getFallbackProfile(userId, userContext);
    } catch (error) {
      logger.error('Error getting fake profile', { userId, error: error.message });
      return this.getFallbackProfile(userId, this.duressUsers.get(userId)?.userContext || {});
    }
  }

  /**
   * Get fake user contacts (from data generator or cache)
   */
  async getFakeContacts(userId) {
    try {
      if (this.fakeDataCache.has(userId)) {
        return this.fakeDataCache.get(userId).contacts.data;
      }

      // Generate new contacts if not cached
      const userContext = this.duressUsers.get(userId)?.userContext || {};
      const response = await this.httpClient.post(`${this.dataGeneratorUrl}/api/generate/contacts`, {
        userContext: { accountId: userId, ...userContext }
      });

      if (response.data.success) {
        return response.data.data.contacts;
      }

      // Fallback contacts
      return this.getFallbackContacts();
    } catch (error) {
      logger.error('Error getting fake contacts', { userId, error: error.message });
      return this.getFallbackContacts();
    }
  }

  /**
   * Trigger duress alert to authorities and emergency contacts
   */
  async triggerDuressAlert(userId, userContext = {}) {
    try {
      const alert = {
        alertId: uuidv4(),
        userId: userId,
        timestamp: new Date().toISOString(),
        location: userContext.location || 'Unknown',
        ipAddress: userContext.ip || userContext.ipAddress || 'Unknown',
        userAgent: userContext.userAgent || 'Unknown',
        severity: 'HIGH',
        type: 'DURESS_ACTIVATION',
        status: 'ACTIVE'
      };

      // Log the alert (this would trigger external systems in production)
      logger.error('SECURITY ALERT: DURESS MODE ACTIVATION', alert);

      // In production, this would:
      // 1. Send webhook to security monitoring system
      // 2. Send email/SMS to emergency contacts
      // 3. Notify law enforcement through secure channels
      // 4. Create encrypted evidence collection process

      if (this.alertWebhookUrl) {
        try {
          await axios.post(this.alertWebhookUrl, alert);
          logger.info('Duress alert webhook sent successfully', { alertId: alert.alertId });
        } catch (webhookError) {
          logger.error('Failed to send duress alert webhook', { 
            alertId: alert.alertId, 
            error: webhookError.message 
          });
        }
      }

      // Update alert count for user
      const duressInfo = this.duressUsers.get(userId);
      if (duressInfo) {
        duressInfo.alertsSent++;
        this.duressUsers.set(userId, duressInfo);
      }

      return alert;
    } catch (error) {
      logger.error('Error triggering duress alert', { userId, error: error.message });
      throw error;
    }
  }

  /**
   * Fallback fake data if data generator is unavailable
   */
  getFallbackFakeData(userId, userContext) {
    return {
      profile: this.getFallbackProfile(userId, userContext),
      balance: {
        balance: 12450.67,
        currency: 'USD',
        lastUpdated: new Date().toISOString()
      },
      transactions: { data: this.getFallbackTransactions(userId), count: 10 },
      contacts: { data: this.getFallbackContacts(), count: 4 }
    };
  }

  getFallbackProfile(userId, userContext) {
    return {
      accountId: userId,
      username: userContext.username || 'duress-user',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@email.com',
      phone: '+1-555-123-4567',
      address: '123 Main St, Anytown, USA'
    };
  }

  getFallbackTransactions(userId) {
    return [
      {
        transactionId: 'fallback-tx-1',
        accountId: userId,
        timestamp: new Date().toISOString(),
        amount: -45.67,
        description: 'STARBUCKS COFFEE',
        merchant: 'STARBUCKS',
        category: 'food_and_drink'
      },
      {
        transactionId: 'fallback-tx-2',
        accountId: userId,
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        amount: -123.45,
        description: 'AMAZON PURCHASE',
        merchant: 'AMAZON',
        category: 'shopping'
      }
    ];
  }

  getFallbackContacts() {
    return [
      { username: 'alice', label: 'Alice Johnson', accountId: 'alice-123' },
      { username: 'bob', label: 'Bob Smith', accountId: 'bob-456' },
      { username: 'charlie', label: 'Charlie Brown', accountId: 'charlie-789' },
      { username: 'diana', label: 'Diana Prince', accountId: 'diana-101' }
    ];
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

      user.duressPasswordHash = await bcrypt.hash(duressPassword, 12);
      user.updatedAt = new Date().toISOString();
      
      this.users.set(username, user);
      
      logger.info('Duress password set for user', { username });
      return { success: true, message: 'Duress password set successfully' };
    } catch (error) {
      logger.error('Error setting duress password', { username, error: error.message });
      throw error;
    }
  }

  /**
   * Get duress statistics for monitoring
   */
  getDuressStats() {
    return {
      activeDuressUsers: this.duressUsers.size,
      totalUsersWithDuress: Array.from(this.users.values()).filter(u => u.duressPasswordHash).length,
      totalUsers: this.users.size
    };
  }
}

module.exports = new DuressService();
