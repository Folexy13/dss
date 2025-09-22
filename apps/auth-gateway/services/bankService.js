const axios = require('axios');
const logger = require('../utils/logger');

class BankService {
  constructor() {
    // Bank of Anthos service URLs - connecting to the deployed frontend
    this.bankFrontendUrl = process.env.BANK_FRONTEND_URL || 'http://34.140.66.41';
    this.userServiceUrl = process.env.BANK_USERSERVICE_URL || 'http://34.140.66.41';
    this.balanceReaderUrl = process.env.BANK_BALANCEREADER_URL || 'http://34.140.66.41';
    this.transactionHistoryUrl = process.env.BANK_TRANSACTIONHISTORY_URL || 'http://34.140.66.41';
    this.contactsUrl = process.env.BANK_CONTACTS_URL || 'http://34.140.66.41';
    
    // Create axios client with proper headers
    this.httpClient = axios.create({
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Duress-Security-System/1.0'
      }
    });
  }

  /**
   * Authenticate user with Bank of Anthos user service
   */
  async authenticateUser(username, password) {
    try {
      logger.info('Authenticating with Bank of Anthos', { username });
      
      // Try to authenticate with Bank of Anthos frontend
      const response = await this.httpClient.post(`${this.userServiceUrl}/login`, {
        username,
        password,
      });

      if (response.status === 200 && response.data) {
        logger.info('Bank of Anthos authentication successful', { username });
        return {
          success: true,
          userId: response.data.accountid || response.data.account_id,
          token: response.data.token || 'bank-session-token',
          user: response.data
        };
      }

      return {
        success: false,
        error: 'Invalid credentials',
      };

    } catch (error) {
      logger.error('Bank authentication error', {
        username,
        error: error.message,
        status: error.response?.status,
      });

      // For demo purposes with testuser credentials
      if (username === 'testuser' && password === 'bankofanthos') {
        logger.info('Using demo credentials for Bank of Anthos', { username });
        return {
          success: true,
          userId: 'testuser-account-id',
          token: 'demo-bank-token',
          user: {
            username: 'testuser',
            accountid: 'testuser-account-id',
            firstName: 'Test',
            lastName: 'User'
          }
        };
      }

      return {
        success: false,
        error: 'Authentication failed',
      };
    }
  }

  /**
   * Get user balance from Bank of Anthos
   */
  async getUserBalance(userId, token) {
    try {
      logger.info('Getting balance from Bank of Anthos', { userId });
      
      const response = await this.httpClient.get(`${this.balanceReaderUrl}/balances/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });

      if (response.status === 200) {
        return {
          success: true,
          balance: response.data,
        };
      }

      return {
        success: false,
        error: 'Failed to get balance',
      };

    } catch (error) {
      logger.error('Balance retrieval error', {
        userId,
        error: error.message,
        status: error.response?.status,
      });

      // Demo balance for testuser
      if (userId === 'testuser-account-id') {
        return {
          success: true,
          balance: {
            balance: 12450.67,
            currency: 'USD',
            lastUpdated: new Date().toISOString()
          }
        };
      }

      return {
        success: false,
        error: 'Balance service unavailable',
      };
    }
  }

  /**
   * Get user transactions from Bank of Anthos
   */
  async getUserTransactions(userId, token, options = {}) {
    try {
      logger.info('Getting transactions from Bank of Anthos', { userId });
      
      const { limit = 25, offset = 0 } = options;
      
      const response = await this.httpClient.get(`${this.transactionHistoryUrl}/transactions`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        params: {
          account_id: userId,
          limit,
          offset
        }
      });

      if (response.status === 200) {
        return {
          success: true,
          transactions: response.data,
        };
      }

      return {
        success: false,
        error: 'Failed to get transactions',
      };

    } catch (error) {
      logger.error('Transaction retrieval error', {
        userId,
        error: error.message,
        status: error.response?.status,
      });

      // Demo transactions for testuser
      if (userId === 'testuser-account-id') {
        return {
          success: true,
          transactions: [
            {
              transactionId: 'tx-demo-1',
              accountId: userId,
              timestamp: new Date().toISOString(),
              amount: -45.67,
              description: 'STARBUCKS COFFEE',
              merchant: 'STARBUCKS',
              category: 'food_and_drink'
            },
            {
              transactionId: 'tx-demo-2',
              accountId: userId,
              timestamp: new Date(Date.now() - 86400000).toISOString(),
              amount: -123.45,
              description: 'AMAZON PURCHASE',
              merchant: 'AMAZON',
              category: 'shopping'
            }
          ]
        };
      }

      return {
        success: false,
        error: 'Transaction service unavailable',
      };
    }
  }

  /**
   * Get user contacts from Bank of Anthos
   */
  async getUserContacts(userId, token) {
    try {
      logger.info('Getting contacts from Bank of Anthos', { userId });
      
      const response = await this.httpClient.get(`${this.contactsUrl}/contacts/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });

      if (response.status === 200) {
        return {
          success: true,
          contacts: response.data,
        };
      }

      return {
        success: false,
        error: 'Failed to get contacts',
      };

    } catch (error) {
      logger.error('Contacts retrieval error', {
        userId,
        error: error.message,
        status: error.response?.status,
      });

      // Demo contacts for testuser
      if (userId === 'testuser-account-id') {
        return {
          success: true,
          contacts: [
            { username: 'alice', label: 'Alice Johnson', accountId: 'alice-123' },
            { username: 'bob', label: 'Bob Smith', accountId: 'bob-456' },
            { username: 'charlie', label: 'Charlie Brown', accountId: 'charlie-789' }
          ]
        };
      }

      return {
        success: false,
        error: 'Contacts service unavailable',
      };
    }
  }

  /**
   * Send payment through Bank of Anthos
   */
  async sendPayment(paymentData, token) {
    try {
      logger.info('Sending payment through Bank of Anthos', { 
        amount: paymentData.amount,
        recipient: paymentData.recipient 
      });
      
      const response = await this.httpClient.post(`${this.userServiceUrl}/payment`, paymentData, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });

      if (response.status === 200) {
        return {
          success: true,
          payment: response.data,
        };
      }

      return {
        success: false,
        error: 'Payment failed',
      };

    } catch (error) {
      logger.error('Payment error', {
        error: error.message,
        status: error.response?.status,
      });

      return {
        success: false,
        error: 'Payment service unavailable',
      };
    }
  }

  /**
   * Get user profile from Bank of Anthos
   */
  async getUserProfile(userId, token) {
    try {
      logger.info('Getting profile from Bank of Anthos', { userId });
      
      const response = await this.httpClient.get(`${this.userServiceUrl}/users/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });

      if (response.status === 200) {
        return {
          success: true,
          profile: response.data,
        };
      }

      return {
        success: false,
        error: 'Failed to get profile',
      };

    } catch (error) {
      logger.error('Profile retrieval error', {
        userId,
        error: error.message,
        status: error.response?.status,
      });

      // Demo profile for testuser
      if (userId === 'testuser-account-id') {
        return {
          success: true,
          profile: {
            username: 'testuser',
            firstName: 'Test',
            lastName: 'User',
            accountId: userId,
            email: 'testuser@bankofanthos.com'
          }
        };
      }

      return {
        success: false,
        error: 'Profile service unavailable',
      };
    }
  }

  /**
   * Health check for Bank of Anthos services
   */
  async healthCheck() {
    try {
      const response = await this.httpClient.get(`${this.bankFrontendUrl}/ready`);
      return {
        success: true,
        status: response.data,
      };
    } catch (error) {
      logger.error('Bank of Anthos health check failed', { error: error.message });
      return {
        success: false,
        error: 'Bank services unavailable',
      };
    }
  }
}

module.exports = new BankService();
