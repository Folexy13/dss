const axios = require('axios');
const logger = require('../utils/logger');

class BankService {
  constructor() {
    this.userServiceUrl = process.env.BANK_USERSERVICE_URL || 'http://userservice:8080';
    this.balanceReaderUrl = process.env.BANK_BALANCEREADER_URL || 'http://balancereader:8080';
    this.transactionHistoryUrl = process.env.BANK_TRANSACTIONHISTORY_URL || 'http://transactionhistory:8080';
    this.contactsUrl = process.env.BANK_CONTACTS_URL || 'http://contacts:8080';
  }

  /**
   * Authenticate user with Bank of Anthos user service
   */
  async authenticateUser(username, password) {
    try {
      const response = await axios.post(`${this.userServiceUrl}/login`, {
        username,
        password,
      }, {
        timeout: 5000,
      });

      if (response.status === 200 && response.data.token) {
        return {
          success: true,
          userId: response.data.accountid,
          token: response.data.token,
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

      if (error.response?.status === 401) {
        return {
          success: false,
          error: 'Invalid credentials',
        };
      }

      return {
        success: false,
        error: 'Authentication service unavailable',
      };
    }
  }

  /**
   * Get user balance from Bank of Anthos
   */
  async getUserBalance(userId, token) {
    try {
      const response = await axios.get(`${this.balanceReaderUrl}/balances/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        timeout: 5000,
      });

      return {
        success: true,
        balance: response.data.balance,
      };

    } catch (error) {
      logger.error('Bank balance fetch error', {
        userId,
        error: error.message,
      });

      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Get user transactions from Bank of Anthos
   */
  async getUserTransactions(userId, token, options = {}) {
    try {
      const response = await axios.get(`${this.transactionHistoryUrl}/transactions/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        params: options,
        timeout: 5000,
      });

      return {
        success: true,
        transactions: response.data.transactions || [],
      };

    } catch (error) {
      logger.error('Bank transactions fetch error', {
        userId,
        error: error.message,
      });

      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Get user contacts from Bank of Anthos
   */
  async getUserContacts(userId, token) {
    try {
      const response = await axios.get(`${this.contactsUrl}/contacts/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        timeout: 5000,
      });

      return {
        success: true,
        contacts: response.data.contacts || [],
      };

    } catch (error) {
      logger.error('Bank contacts fetch error', {
        userId,
        error: error.message,
      });

      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Health check for Bank of Anthos services
   */
  async healthCheck() {
    const services = [
      { name: 'userservice', url: this.userServiceUrl },
      { name: 'balancereader', url: this.balanceReaderUrl },
      { name: 'transactionhistory', url: this.transactionHistoryUrl },
      { name: 'contacts', url: this.contactsUrl },
    ];

    const healthResults = {};

    for (const service of services) {
      try {
        await axios.get(`${service.url}/ready`, { timeout: 3000 });
        healthResults[service.name] = { healthy: true };
      } catch (error) {
        healthResults[service.name] = { 
          healthy: false, 
          error: error.message 
        };
      }
    }

    return healthResults;
  }
}

module.exports = new BankService();
