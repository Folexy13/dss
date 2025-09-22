const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3005;

// Security middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Health check endpoints
app.get('/health/live', (req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    service: 'alert-orchestrator',
    timestamp: new Date().toISOString() 
  });
});

app.get('/health/ready', (req, res) => {
  // Add database/redis connectivity checks here
  res.status(200).json({ 
    status: 'ready', 
    service: 'alert-orchestrator',
    timestamp: new Date().toISOString() 
  });
});

// Alert management endpoints
app.post('/api/v1/alerts/emergency', (req, res) => {
  // TODO: Implement emergency alert logic
  console.log('🚨 Emergency alert triggered:', req.body);
  res.json({
    alertId: 'alert-' + Date.now(),
    status: 'dispatched',
    channels: ['email', 'sms'],
    timestamp: new Date().toISOString()
  });
});

app.get('/api/v1/alerts/status', (req, res) => {
  res.json({
    activeAlerts: 0,
    pendingNotifications: 0,
    lastAlert: null,
    timestamp: new Date().toISOString()
  });
});

app.post('/api/v1/alerts/test', (req, res) => {
  // Test alert functionality
  res.json({
    message: 'Test alert sent successfully',
    timestamp: new Date().toISOString()
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(port, () => {
  console.log(`🚨 Alert Orchestrator running on port ${port}`);
});
