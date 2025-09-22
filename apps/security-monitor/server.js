const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { v4: uuidv4 } = require('uuid');
const winston = require('winston');
const WebSocket = require('ws');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8082;
const WS_PORT = process.env.WS_PORT || 8083;

// Configure Winston logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'security-monitor' },
  transports: [
    new winston.transports.File({ filename: 'logs/security.log', level: 'warn' }),
    new winston.transports.File({ filename: 'logs/alerts.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

// Security middleware
app.use(helmet());
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    process.env.AUTH_GATEWAY_URL || 'http://localhost:8080',
    process.env.ADMIN_DASHBOARD_URL || 'http://localhost:3001'
  ],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000 // higher limit for monitoring service
});
app.use(limiter);

app.use(express.json());

// In-memory stores (in production, use Redis or a database)
const securityEvents = [];
const duressAlerts = [];
const threatLevels = new Map();
const userSessions = new Map();
const suspiciousActivities = [];

// WebSocket server for real-time monitoring
const wss = new WebSocket.Server({ port: WS_PORT });
const connectedClients = new Set();

wss.on('connection', (ws) => {
  connectedClients.add(ws);
  logger.info('Security monitor client connected');
  
  ws.on('close', () => {
    connectedClients.delete(ws);
    logger.info('Security monitor client disconnected');
  });
  
  ws.on('error', (error) => {
    logger.error('WebSocket error', { error: error.message });
    connectedClients.delete(ws);
  });
});

// Broadcast alert to all connected clients
function broadcastAlert(alert) {
  const message = JSON.stringify({
    type: 'SECURITY_ALERT',
    data: alert,
    timestamp: new Date().toISOString()
  });
  
  connectedClients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      try {
        client.send(message);
      } catch (error) {
        logger.error('Error broadcasting alert', { error: error.message });
        connectedClients.delete(client);
      }
    }
  });
}

// Threat assessment algorithms
function assessThreatLevel(userId, activity) {
  let threatScore = 0;
  const reasons = [];
  
  // Check for duress mode activation
  if (activity.type === 'DURESS_ACTIVATION') {
    threatScore += 100;
    reasons.push('Duress mode activated');
  }
  
  // Check for unusual login patterns
  if (activity.type === 'LOGIN') {
    const userHistory = userSessions.get(userId) || [];
    
    // Multiple failed attempts
    const recentFailures = userHistory.filter(session => 
      session.type === 'LOGIN_FAILED' && 
      Date.now() - new Date(session.timestamp).getTime() < 15 * 60 * 1000
    ).length;
    
    if (recentFailures >= 3) {
      threatScore += 50;
      reasons.push(`${recentFailures} failed login attempts in 15 minutes`);
    }
    
    // Unusual location (simplified - in production use GeoIP)
    if (activity.metadata && activity.metadata.ipAddress) {
      const knownIPs = userHistory
        .filter(s => s.metadata && s.metadata.ipAddress)
        .map(s => s.metadata.ipAddress);
      
      if (knownIPs.length > 0 && !knownIPs.includes(activity.metadata.ipAddress)) {
        threatScore += 25;
        reasons.push('Login from unknown IP address');
      }
    }
    
    // Unusual time (outside business hours)
    const hour = new Date().getHours();
    if (hour < 6 || hour > 22) {
      threatScore += 15;
      reasons.push('Login outside normal hours');
    }
  }
  
  // Check for suspicious transaction patterns
  if (activity.type === 'TRANSACTION') {
    const amount = Math.abs(activity.metadata?.amount || 0);
    
    // Large transaction
    if (amount > 10000) {
      threatScore += 30;
      reasons.push(`Large transaction amount: $${amount}`);
    }
    
    // Rapid successive transactions
    const recentTransactions = suspiciousActivities.filter(act => 
      act.userId === userId && 
      act.type === 'TRANSACTION' &&
      Date.now() - new Date(act.timestamp).getTime() < 5 * 60 * 1000
    ).length;
    
    if (recentTransactions >= 3) {
      threatScore += 40;
      reasons.push(`${recentTransactions} transactions in 5 minutes`);
    }
  }
  
  // Check for profile changes
  if (activity.type === 'PROFILE_UPDATE') {
    const sensitiveFields = ['address', 'phone', 'email', 'ssn'];
    const updatedFields = Object.keys(activity.metadata?.updates || {});
    const sensitiveUpdates = updatedFields.filter(field => 
      sensitiveFields.some(sensitive => field.toLowerCase().includes(sensitive))
    );
    
    if (sensitiveUpdates.length > 0) {
      threatScore += 35;
      reasons.push(`Sensitive profile updates: ${sensitiveUpdates.join(', ')}`);
    }
  }
  
  // Determine threat level
  let level = 'LOW';
  if (threatScore >= 75) level = 'CRITICAL';
  else if (threatScore >= 50) level = 'HIGH';
  else if (threatScore >= 25) level = 'MEDIUM';
  
  return {
    score: threatScore,
    level,
    reasons,
    userId,
    activity: activity.type
  };
}

// Process security event
function processSecurityEvent(event) {
  const eventId = uuidv4();
  const processedEvent = {
    id: eventId,
    ...event,
    timestamp: new Date().toISOString(),
    processed: true
  };
  
  securityEvents.push(processedEvent);
  
  // Assess threat level
  const threat = assessThreatLevel(event.userId, event);
  threatLevels.set(event.userId, threat);
  
  // Log the event
  logger.info('Security event processed', {
    eventId,
    userId: event.userId,
    type: event.type,
    threatLevel: threat.level,
    threatScore: threat.score
  });
  
  // If high threat, create alert
  if (threat.level === 'HIGH' || threat.level === 'CRITICAL') {
    const alert = createSecurityAlert(processedEvent, threat);
    duressAlerts.push(alert);
    broadcastAlert(alert);
    
    logger.error('Security alert generated', {
      alertId: alert.id,
      threatLevel: threat.level,
      userId: event.userId,
      reasons: threat.reasons
    });
  }
  
  // Track suspicious activity
  if (threat.score > 0) {
    suspiciousActivities.push({
      ...processedEvent,
      threatScore: threat.score,
      threatLevel: threat.level
    });
    
    // Keep only recent activities (last 24 hours)
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    suspiciousActivities.splice(0, suspiciousActivities.findIndex(
      act => new Date(act.timestamp).getTime() > cutoff
    ));
  }
  
  // Update user session tracking
  const userHistory = userSessions.get(event.userId) || [];
  userHistory.push(processedEvent);
  userSessions.set(event.userId, userHistory.slice(-100)); // Keep last 100 events
  
  return processedEvent;
}

// Create security alert
function createSecurityAlert(event, threat) {
  const alert = {
    id: uuidv4(),
    eventId: event.id,
    userId: event.userId,
    type: 'SECURITY_THREAT',
    severity: threat.level,
    score: threat.score,
    title: `${threat.level} Security Threat Detected`,
    description: `User ${event.userId} triggered a ${threat.level.toLowerCase()} threat: ${threat.reasons.join(', ')}`,
    reasons: threat.reasons,
    source: event.type,
    metadata: {
      ...event.metadata,
      ipAddress: event.metadata?.ipAddress,
      userAgent: event.metadata?.userAgent,
      location: event.metadata?.location
    },
    status: 'ACTIVE',
    acknowledged: false,
    timestamp: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
  };
  
  // Special handling for duress alerts
  if (event.type === 'DURESS_ACTIVATION') {
    alert.type = 'DURESS_ALERT';
    alert.severity = 'CRITICAL';
    alert.title = 'DURESS MODE ACTIVATED';
    alert.description = `EMERGENCY: User ${event.userId} has activated duress mode. Immediate response required.`;
    alert.emergencyResponse = true;
    alert.silentAlert = true;
  }
  
  return alert;
}

// API Routes

// Record security event
app.post('/api/security/events', (req, res) => {
  try {
    const { userId, type, metadata = {} } = req.body;
    
    if (!userId || !type) {
      return res.status(400).json({
        success: false,
        error: 'userId and type are required'
      });
    }
    
    const event = {
      userId,
      type,
      metadata: {
        ...metadata,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      }
    };
    
    const processedEvent = processSecurityEvent(event);
    
    res.json({
      success: true,
      data: {
        eventId: processedEvent.id,
        threatLevel: threatLevels.get(userId)?.level || 'LOW',
        processed: true
      }
    });
    
  } catch (error) {
    logger.error('Error processing security event', { error: error.message });
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get security alerts
app.get('/api/security/alerts', (req, res) => {
  try {
    const { status, severity, limit = 50, offset = 0 } = req.query;
    
    let alerts = [...duressAlerts];
    
    // Filter by status
    if (status) {
      alerts = alerts.filter(alert => alert.status === status.toUpperCase());
    }
    
    // Filter by severity
    if (severity) {
      alerts = alerts.filter(alert => alert.severity === severity.toUpperCase());
    }
    
    // Sort by timestamp (newest first)
    alerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    // Paginate
    const paginatedAlerts = alerts.slice(
      parseInt(offset),
      parseInt(offset) + parseInt(limit)
    );
    
    res.json({
      success: true,
      data: {
        alerts: paginatedAlerts,
        total: alerts.length,
        limit: parseInt(limit),
        offset: parseInt(offset)
      }
    });
    
  } catch (error) {
    logger.error('Error getting security alerts', { error: error.message });
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get user threat level
app.get('/api/security/threat/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const threat = threatLevels.get(userId) || {
      score: 0,
      level: 'LOW',
      reasons: [],
      userId,
      activity: null
    };
    
    res.json({
      success: true,
      data: threat
    });
    
  } catch (error) {
    logger.error('Error getting threat level', { error: error.message });
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Acknowledge alert
app.put('/api/security/alerts/:alertId/acknowledge', (req, res) => {
  try {
    const { alertId } = req.params;
    const { acknowledgedBy, notes } = req.body;
    
    const alert = duressAlerts.find(a => a.id === alertId);
    if (!alert) {
      return res.status(404).json({
        success: false,
        error: 'Alert not found'
      });
    }
    
    alert.acknowledged = true;
    alert.acknowledgedBy = acknowledgedBy;
    alert.acknowledgedAt = new Date().toISOString();
    alert.notes = notes;
    
    logger.info('Security alert acknowledged', {
      alertId,
      acknowledgedBy,
      notes
    });
    
    res.json({
      success: true,
      data: alert
    });
    
  } catch (error) {
    logger.error('Error acknowledging alert', { error: error.message });
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get security dashboard data
app.get('/api/security/dashboard', (req, res) => {
  try {
    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    // Filter recent events
    const recent24h = securityEvents.filter(e => new Date(e.timestamp) > last24h);
    const recent7d = securityEvents.filter(e => new Date(e.timestamp) > last7d);
    
    // Alert counts
    const activeAlerts = duressAlerts.filter(a => a.status === 'ACTIVE').length;
    const criticalAlerts = duressAlerts.filter(a => a.severity === 'CRITICAL').length;
    const duressActivations = duressAlerts.filter(a => a.type === 'DURESS_ALERT').length;
    
    // Threat level distribution
    const threatLevelCounts = {};
    Array.from(threatLevels.values()).forEach(threat => {
      threatLevelCounts[threat.level] = (threatLevelCounts[threat.level] || 0) + 1;
    });
    
    res.json({
      success: true,
      data: {
        summary: {
          totalEvents: securityEvents.length,
          events24h: recent24h.length,
          events7d: recent7d.length,
          activeAlerts,
          criticalAlerts,
          duressActivations,
          monitoredUsers: userSessions.size
        },
        threatLevels: threatLevelCounts,
        recentAlerts: duressAlerts
          .filter(a => new Date(a.timestamp) > last24h)
          .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
          .slice(0, 10),
        systemHealth: {
          status: 'OPERATIONAL',
          uptime: process.uptime(),
          memoryUsage: process.memoryUsage(),
          connectedClients: connectedClients.size
        }
      }
    });
    
  } catch (error) {
    logger.error('Error getting dashboard data', { error: error.message });
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Health check endpoints
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    service: 'security-monitor',
    timestamp: new Date().toISOString(),
    wsClients: connectedClients.size,
    eventsTracked: securityEvents.length,
    activeAlerts: duressAlerts.filter(a => a.status === 'ACTIVE').length
  });
});

app.get('/api/health/ready', (req, res) => {
  res.json({ 
    status: 'ready', 
    service: 'security-monitor',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/health/live', (req, res) => {
  res.json({ 
    status: 'alive', 
    service: 'security-monitor',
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

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  
  // Close WebSocket server
  wss.close(() => {
    logger.info('WebSocket server closed');
  });
  
  // Close HTTP server
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

// Start servers
const server = app.listen(PORT, () => {
  logger.info(`Security Monitor service running on port ${PORT}`, { port: PORT });
  console.log(`🛡️  Security Monitor service running on port ${PORT}`);
  console.log(`📡 WebSocket server running on port ${WS_PORT}`);
});
