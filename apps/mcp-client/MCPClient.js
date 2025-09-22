const axios = require('axios');
const EventEmitter = require('events');

/**
 * Model Context Protocol (MCP) Client for Bank of Anthos Integration
 * Connects to Bank of Anthos microservices and provides a unified interface
 */
class MCPClient extends EventEmitter {
  constructor(config = {}) {
    super();
    
    this.config = {
      bankServices: {
        userservice: process.env.BANK_USERSERVICE_URL || 'http://localhost:8080',
        frontend: process.env.BANK_FRONTEND_URL || 'http://localhost:4503',
        balanceReader: process.env.BANK_BALANCE_READER_URL || 'http://localhost:8080',
        transactionHistory: process.env.BANK_TRANSACTION_HISTORY_URL || 'http://localhost:8080',
        ledgerWriter: process.env.BANK_LEDGER_WRITER_URL || 'http://localhost:8080',
      },
      timeout: process.env.MCP_CLIENT_TIMEOUT || 30000,
      retryAttempts: 3,
      retryDelay: 1000,
      ...config
    };

    this.isConnected = false;
    this.connectionHealth = {};
    
    // Initialize connection monitoring
    this.startHealthMonitoring();
  }

  /**
   * Initialize connection to Bank of Anthos services
   */
  async connect() {
    try {
      console.log('🔗 Initializing MCP connection to Bank of Anthos...');
      
      // Test connectivity to each service
      const healthChecks = await Promise.allSettled(
        Object.entries(this.config.bankServices).map(([service, url]) =>
          this.checkServiceHealth(service, url)
        )
      );

      // Evaluate connection results
      let connectedServices = 0;
      healthChecks.forEach((result, index) => {
        const serviceName = Object.keys(this.config.bankServices)[index];
        if (result.status === 'fulfilled') {
          this.connectionHealth[serviceName] = { status: 'healthy', lastCheck: new Date() };
          connectedServices++;
        } else {
          this.connectionHealth[serviceName] = { 
            status: 'unhealthy', 
            error: result.reason?.message,
            lastCheck: new Date() 
          };
        }
      });

      this.isConnected = connectedServices > 0;
      
      if (this.isConnected) {
        console.log(`✅ MCP Client connected to ${connectedServices}/${Object.keys(this.config.bankServices).length} Bank of Anthos services`);
        this.emit('connected', { connectedServices, totalServices: Object.keys(this.config.bankServices).length });
      } else {
        console.log('❌ MCP Client failed to connect to any Bank of Anthos services');
        this.emit('connection_failed', this.connectionHealth);
      }

      return this.isConnected;
    } catch (error) {
      console.error('🚨 MCP Connection Error:', error);
      this.emit('error', error);
      return false;
    }
  }

  /**
   * Check health of individual Bank service
   */
  async checkServiceHealth(serviceName, serviceUrl) {
    const healthEndpoints = ['/health', '/healthz', '/ready', '/'];
    
    for (const endpoint of healthEndpoints) {
      try {
        const response = await axios.get(`${serviceUrl}${endpoint}`, {
          timeout: 5000,
          headers: { 'User-Agent': 'MCP-Client/1.0' }
        });
        
        if (response.status === 200) {
          console.log(`✅ ${serviceName} service is healthy at ${serviceUrl}${endpoint}`);
          return { service: serviceName, url: serviceUrl, endpoint, healthy: true };
        }
      } catch (error) {
        // Continue to next endpoint
        continue;
      }
    }
    
    throw new Error(`${serviceName} service is not responding at ${serviceUrl}`);
  }

  /**
   * Get user account information from Bank of Anthos
   */
  async getUserAccount(userId) {
    if (!this.isConnected) {
      throw new Error('MCP Client is not connected to Bank of Anthos');
    }

    try {
      const response = await this.makeRequest('userservice', `/users/${userId}`, 'GET');
      return {
        success: true,
        data: response.data,
        source: 'bank-of-anthos'
      };
    } catch (error) {
      console.error('Failed to get user account:', error);
      throw error;
    }
  }

  /**
   * Get account balance from Bank of Anthos
   */
  async getAccountBalance(userId) {
    if (!this.isConnected) {
      throw new Error('MCP Client is not connected to Bank of Anthos');
    }

    try {
      const response = await this.makeRequest('balanceReader', `/balances/${userId}`, 'GET');
      return {
        success: true,
        balance: response.data.balance || 0,
        currency: response.data.currency || 'USD',
        source: 'bank-of-anthos',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Failed to get account balance:', error);
      // Return mock data as fallback
      return {
        success: false,
        balance: 1250.00,
        currency: 'USD',
        source: 'mock-fallback',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Get transaction history from Bank of Anthos
   */
  async getTransactionHistory(userId, options = {}) {
    if (!this.isConnected) {
      throw new Error('MCP Client is not connected to Bank of Anthos');
    }

    try {
      const { limit = 10, offset = 0 } = options;
      const response = await this.makeRequest(
        'transactionHistory', 
        `/transactions/${userId}?limit=${limit}&offset=${offset}`, 
        'GET'
      );
      
      return {
        success: true,
        transactions: response.data.transactions || [],
        total: response.data.total || 0,
        source: 'bank-of-anthos',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Failed to get transaction history:', error);
      // Return mock data as fallback
      return {
        success: false,
        transactions: this.generateMockTransactions(userId),
        total: 5,
        source: 'mock-fallback',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Create a new transaction in Bank of Anthos
   */
  async createTransaction(fromUserId, toUserId, amount, memo = '') {
    if (!this.isConnected) {
      throw new Error('MCP Client is not connected to Bank of Anthos');
    }

    try {
      const transactionData = {
        fromAccountId: fromUserId,
        toAccountId: toUserId,
        amount: amount,
        memo: memo,
        timestamp: new Date().toISOString()
      };

      const response = await this.makeRequest('ledgerWriter', '/transactions', 'POST', transactionData);
      
      return {
        success: true,
        transactionId: response.data.transactionId || `txn_${Date.now()}`,
        status: 'completed',
        source: 'bank-of-anthos',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Failed to create transaction:', error);
      throw error;
    }
  }

  /**
   * Make HTTP request to Bank service with retry logic
   */
  async makeRequest(serviceName, endpoint, method = 'GET', data = null) {
    const serviceUrl = this.config.bankServices[serviceName];
    if (!serviceUrl) {
      throw new Error(`Unknown service: ${serviceName}`);
    }

    let lastError;
    for (let attempt = 1; attempt <= this.config.retryAttempts; attempt++) {
      try {
        const config = {
          method,
          url: `${serviceUrl}${endpoint}`,
          timeout: this.config.timeout,
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'MCP-Client/1.0',
            'X-Request-ID': `mcp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          }
        };

        if (data && ['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())) {
          config.data = data;
        }

        const response = await axios(config);
        
        // Update service health on successful request
        this.connectionHealth[serviceName] = { 
          status: 'healthy', 
          lastCheck: new Date(),
          lastSuccessfulRequest: new Date()
        };

        return response;
      } catch (error) {
        lastError = error;
        
        // Update service health on error
        this.connectionHealth[serviceName] = { 
          status: 'unhealthy', 
          error: error.message,
          lastCheck: new Date()
        };

        if (attempt < this.config.retryAttempts) {
          console.log(`🔄 Retrying ${serviceName} request (attempt ${attempt + 1}/${this.config.retryAttempts})`);
          await this.delay(this.config.retryDelay * attempt);
        }
      }
    }

    throw lastError;
  }

  /**
   * Generate mock transaction data for fallback
   */
  generateMockTransactions(userId) {
    return [
      {
        id: 'txn_mock_001',
        fromAccountId: userId,
        toAccountId: 'merchant_001',
        amount: -45.67,
        memo: 'Coffee Shop Purchase',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        status: 'completed'
      },
      {
        id: 'txn_mock_002',
        fromAccountId: 'employer_001',
        toAccountId: userId,
        amount: 2500.00,
        memo: 'Salary Deposit',
        timestamp: new Date(Date.now() - 172800000).toISOString(),
        status: 'completed'
      }
    ];
  }

  /**
   * Start periodic health monitoring
   */
  startHealthMonitoring() {
    setInterval(async () => {
      if (this.isConnected) {
        try {
          await this.connect(); // Re-check all services
        } catch (error) {
          console.error('Health monitoring error:', error);
        }
      }
    }, 60000); // Check every minute
  }

  /**
   * Get connection status
   */
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      services: this.connectionHealth,
      lastCheck: new Date().toISOString()
    };
  }

  /**
   * Utility function for delays
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Disconnect from Bank services
   */
  async disconnect() {
    this.isConnected = false;
    this.connectionHealth = {};
    this.emit('disconnected');
    console.log('🔌 MCP Client disconnected from Bank of Anthos');
  }
}

module.exports = MCPClient;
