const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const MCPClient = require('./MCPClient');

const app = express();
const PORT = process.env.MCP_SERVER_PORT || 7002;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Initialize MCP Client
const mcpClient = new MCPClient();

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  const status = mcpClient.getConnectionStatus();
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    mcp: status,
    version: '1.0.0'
  });
});

// Get Bank of Anthos connection status
app.get('/api/mcp/status', (req, res) => {
  const status = mcpClient.getConnectionStatus();
  res.json(status);
});

// Get user account information
app.get('/api/mcp/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await mcpClient.getUserAccount(userId);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Get account balance
app.get('/api/mcp/balance/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await mcpClient.getAccountBalance(userId);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Get transaction history
app.get('/api/mcp/transactions/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit, offset } = req.query;
    const result = await mcpClient.getTransactionHistory(userId, { limit, offset });
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Create new transaction
app.post('/api/mcp/transactions', async (req, res) => {
  try {
    const { fromUserId, toUserId, amount, memo } = req.body;
    const result = await mcpClient.createTransaction(fromUserId, toUserId, amount, memo);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Test Bank of Anthos connectivity
app.get('/api/mcp/test', async (req, res) => {
  try {
    const connected = await mcpClient.connect();
    res.json({
      success: connected,
      message: connected ? 'Successfully connected to Bank of Anthos services' : 'Failed to connect to Bank of Anthos services',
      status: mcpClient.getConnectionStatus(),
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server Error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    timestamp: new Date().toISOString()
  });
});

// Start server
async function startServer() {
  try {
    // Initialize MCP connection
    console.log('🔗 Starting MCP Client server...');
    await mcpClient.connect();

    app.listen(PORT, () => {
      console.log(`🚀 MCP Client server running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
      console.log(`🔗 MCP Status: http://localhost:${PORT}/api/mcp/status`);
    });
  } catch (error) {
    console.error('Failed to start MCP Client server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  console.log('🛑 Received SIGTERM, shutting down gracefully...');
  await mcpClient.disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('🛑 Received SIGINT, shutting down gracefully...');
  await mcpClient.disconnect();
  process.exit(0);
});

if (require.main === module) {
  startServer();
}

module.exports = app;
