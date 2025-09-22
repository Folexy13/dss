const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3006;

// Security middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Serve static files (for dashboard UI)
app.use('/static', express.static(path.join(__dirname, 'public')));

// Health check endpoints
app.get('/health/live', (req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    service: 'admin-dashboard',
    timestamp: new Date().toISOString() 
  });
});

app.get('/health/ready', (req, res) => {
  // Add database/redis connectivity checks here
  res.status(200).json({ 
    status: 'ready', 
    service: 'admin-dashboard',
    timestamp: new Date().toISOString() 
  });
});

// Dashboard API endpoints
app.get('/api/v1/dashboard/overview', (req, res) => {
  res.json({
    systemStatus: 'operational',
    activeSessions: 0,
    duressActivations: 0,
    alertsLast24h: 0,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/v1/dashboard/security-events', (req, res) => {
  res.json({
    events: [],
    totalCount: 0,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/v1/dashboard/agents', (req, res) => {
  res.json({
    agents: [
      { name: 'security-monitor', status: 'healthy', lastSeen: new Date().toISOString() },
      { name: 'data-generator', status: 'healthy', lastSeen: new Date().toISOString() },
      { name: 'alert-orchestrator', status: 'healthy', lastSeen: new Date().toISOString() }
    ],
    timestamp: new Date().toISOString()
  });
});

// Basic dashboard UI
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Duress Security Admin Dashboard</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            .header { background: #1a73e8; color: white; padding: 20px; border-radius: 8px; }
            .status { background: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 8px; }
            .healthy { color: #34a853; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>🛡️ Duress Security Admin Dashboard</h1>
            <p>Security Management & Monitoring Console</p>
        </div>
        <div class="status">
            <h2>System Status</h2>
            <p class="healthy">✅ All systems operational</p>
            <p>🔍 Security Monitor: <span class="healthy">Active</span></p>
            <p>🚨 Alert System: <span class="healthy">Ready</span></p>
            <p>🤖 Data Generator: <span class="healthy">Running</span></p>
        </div>
    </body>
    </html>
  `);
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(port, () => {
  console.log(`📊 Admin Dashboard running on port ${port}`);
});
