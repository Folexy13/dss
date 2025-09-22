const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const winston = require('winston');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Configure Winston logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'admin-dashboard' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
      fontSrc: ["'self'", "https://cdn.jsdelivr.net"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "ws:", "wss:"]
    }
  }
}));

app.use(cors({
  origin: process.env.CORS_ORIGINS?.split(',') || [
    'http://localhost:3000',
    'http://localhost:8080'
  ],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000 // higher limit for admin dashboard
});
app.use(limiter);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Service URLs
const SERVICES = {
  authGateway: process.env.AUTH_GATEWAY_URL || 'http://localhost:8080',
  decoyOrchestrator: process.env.DECOY_ORCHESTRATOR_URL || 'http://localhost:8081',
  securityMonitor: process.env.SECURITY_MONITOR_URL || 'http://localhost:8082',
  dataGenerator: process.env.DATA_GENERATOR_URL || 'http://localhost:8084'
};

// Health check aggregator
async function checkServiceHealth(serviceName, url) {
  try {
    const response = await axios.get(`${url}/api/health`, { timeout: 5000 });
    return {
      service: serviceName,
      status: 'healthy',
      url,
      data: response.data,
      responseTime: response.headers['x-response-time'] || 'N/A'
    };
  } catch (error) {
    return {
      service: serviceName,
      status: 'unhealthy',
      url,
      error: error.message,
      responseTime: 'N/A'
    };
  }
}

// API Routes

// Get system overview
app.get('/api/admin/overview', async (req, res) => {
  try {
    // Check all service health in parallel
    const healthChecks = await Promise.all([
      checkServiceHealth('auth-gateway', SERVICES.authGateway),
      checkServiceHealth('decoy-orchestrator', SERVICES.decoyOrchestrator),
      checkServiceHealth('security-monitor', SERVICES.securityMonitor),
      checkServiceHealth('data-generator', SERVICES.dataGenerator)
    ]);
    
    // Get security dashboard data
    let securityData = null;
    try {
      const securityResponse = await axios.get(`${SERVICES.securityMonitor}/api/security/dashboard`, { timeout: 5000 });
      securityData = securityResponse.data.data;
    } catch (error) {
      logger.warn('Failed to fetch security data', { error: error.message });
    }
    
    const overview = {
      timestamp: new Date().toISOString(),
      systemHealth: {
        overall: healthChecks.every(hc => hc.status === 'healthy') ? 'healthy' : 'degraded',
        services: healthChecks
      },
      security: securityData ? {
        activeAlerts: securityData.summary?.activeAlerts || 0,
        criticalAlerts: securityData.summary?.criticalAlerts || 0,
        duressActivations: securityData.summary?.duressActivations || 0,
        events24h: securityData.summary?.events24h || 0,
        monitoredUsers: securityData.summary?.monitoredUsers || 0
      } : null,
      duressSystem: {
        enabled: true,
        mode: 'active',
        lastActivity: new Date().toISOString()
      }
    };
    
    res.json({
      success: true,
      data: overview
    });
    
  } catch (error) {
    logger.error('Error getting system overview', { error: error.message });
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get security alerts
app.get('/api/admin/alerts', async (req, res) => {
  try {
    const { status, severity, limit, offset } = req.query;
    const queryParams = new URLSearchParams();
    
    if (status) queryParams.append('status', status);
    if (severity) queryParams.append('severity', severity);
    if (limit) queryParams.append('limit', limit);
    if (offset) queryParams.append('offset', offset);
    
    const response = await axios.get(
      `${SERVICES.securityMonitor}/api/security/alerts?${queryParams}`,
      { timeout: 10000 }
    );
    
    res.json(response.data);
    
  } catch (error) {
    logger.error('Error fetching alerts', { error: error.message });
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch security alerts' 
    });
  }
});

// Acknowledge alert
app.put('/api/admin/alerts/:alertId/acknowledge', async (req, res) => {
  try {
    const { alertId } = req.params;
    const { acknowledgedBy, notes } = req.body;
    
    const response = await axios.put(
      `${SERVICES.securityMonitor}/api/security/alerts/${alertId}/acknowledge`,
      { acknowledgedBy, notes },
      { timeout: 5000 }
    );
    
    logger.info('Alert acknowledged via admin dashboard', {
      alertId,
      acknowledgedBy,
      notes
    });
    
    res.json(response.data);
    
  } catch (error) {
    logger.error('Error acknowledging alert', { error: error.message });
    res.status(500).json({ 
      success: false, 
      error: 'Failed to acknowledge alert' 
    });
  }
});

// Get service logs
app.get('/api/admin/logs/:service', async (req, res) => {
  try {
    const { service } = req.params;
    const { lines = 100, level = 'info' } = req.query;
    
    // In a real implementation, you would read log files or query a centralized logging system
    // For now, return mock data
    const logs = [
      {
        timestamp: new Date().toISOString(),
        level: 'info',
        service,
        message: `${service} service operational`,
        metadata: {}
      }
    ];
    
    res.json({
      success: true,
      data: {
        service,
        logs,
        count: logs.length,
        level,
        lines: parseInt(lines)
      }
    });
    
  } catch (error) {
    logger.error('Error fetching service logs', { error: error.message });
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch service logs' 
    });
  }
});

// Test duress mode
app.post('/api/admin/test-duress', async (req, res) => {
  try {
    const { userId = 'test-user' } = req.body;
    
    // Trigger a test duress event
    const testEvent = {
      userId,
      type: 'DURESS_ACTIVATION',
      metadata: {
        source: 'admin-test',
        testMode: true,
        triggeredBy: req.headers['x-admin-user'] || 'admin'
      }
    };
    
    const response = await axios.post(
      `${SERVICES.securityMonitor}/api/security/events`,
      testEvent,
      { timeout: 5000 }
    );
    
    logger.info('Test duress event triggered', { userId, triggeredBy: testEvent.metadata.triggeredBy });
    
    res.json({
      success: true,
      message: 'Test duress event triggered successfully',
      data: response.data
    });
    
  } catch (error) {
    logger.error('Error triggering test duress event', { error: error.message });
    res.status(500).json({ 
      success: false, 
      error: 'Failed to trigger test duress event' 
    });
  }
});

// Get user activity
app.get('/api/admin/users/:userId/activity', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Get threat level
    let threatData = null;
    try {
      const threatResponse = await axios.get(
        `${SERVICES.securityMonitor}/api/security/threat/${userId}`,
        { timeout: 5000 }
      );
      threatData = threatResponse.data.data;
    } catch (error) {
      logger.warn('Failed to fetch threat data', { userId, error: error.message });
    }
    
    res.json({
      success: true,
      data: {
        userId,
        threatLevel: threatData?.level || 'UNKNOWN',
        threatScore: threatData?.score || 0,
        lastActivity: new Date().toISOString(),
        duressMode: false // Would be determined from actual data
      }
    });
    
  } catch (error) {
    logger.error('Error fetching user activity', { userId: req.params.userId, error: error.message });
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch user activity' 
    });
  }
});

// System configuration
app.get('/api/admin/config', (req, res) => {
  try {
    const config = {
      services: Object.keys(SERVICES).map(name => ({
        name,
        url: SERVICES[name],
        enabled: true
      })),
      security: {
        duressMode: {
          enabled: true,
          silentAlerts: true,
          emergencyNotifications: process.env.ENABLE_EMERGENCY_NOTIFICATIONS === 'true'
        },
        monitoring: {
          realTimeAlerts: true,
          threatDetection: true,
          logRetention: '30 days'
        }
      },
      system: {
        environment: process.env.NODE_ENV || 'development',
        version: '1.0.0',
        lastDeployment: new Date().toISOString()
      }
    };
    
    res.json({
      success: true,
      data: config
    });
    
  } catch (error) {
    logger.error('Error fetching configuration', { error: error.message });
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch configuration' 
    });
  }
});

// Serve admin dashboard HTML
app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Duress Security System - Admin Dashboard</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.0/font/bootstrap-icons.css" rel="stylesheet">
    <style>
        .alert-critical { background-color: #dc3545; color: white; }
        .alert-high { background-color: #fd7e14; color: white; }
        .alert-medium { background-color: #ffc107; color: black; }
        .alert-low { background-color: #28a745; color: white; }
        .status-healthy { color: #28a745; }
        .status-unhealthy { color: #dc3545; }
        .status-degraded { color: #ffc107; }
        .metric-card { transition: transform 0.2s; }
        .metric-card:hover { transform: translateY(-2px); }
    </style>
</head>
<body class="bg-light">
    <nav class="navbar navbar-dark bg-dark">
        <div class="container-fluid">
            <span class="navbar-brand">🛡️ Duress Security System - Admin Dashboard</span>
            <span class="navbar-text" id="currentTime"></span>
        </div>
    </nav>

    <div class="container-fluid mt-4">
        <!-- System Overview -->
        <div class="row mb-4">
            <div class="col-12">
                <div class="card">
                    <div class="card-header d-flex justify-content-between align-items-center">
                        <h5 class="mb-0">System Overview</h5>
                        <button class="btn btn-sm btn-outline-primary" onclick="refreshOverview()">
                            <i class="bi bi-arrow-clockwise"></i> Refresh
                        </button>
                    </div>
                    <div class="card-body">
                        <div class="row" id="systemOverview">
                            <div class="col-md-3">
                                <div class="card metric-card border-primary">
                                    <div class="card-body text-center">
                                        <h5 class="card-title text-primary">System Health</h5>
                                        <h3 id="systemHealth">Loading...</h3>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="card metric-card border-danger">
                                    <div class="card-body text-center">
                                        <h5 class="card-title text-danger">Active Alerts</h5>
                                        <h3 id="activeAlerts">-</h3>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="card metric-card border-warning">
                                    <div class="card-body text-center">
                                        <h5 class="card-title text-warning">Critical Alerts</h5>
                                        <h3 id="criticalAlerts">-</h3>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="card metric-card border-info">
                                    <div class="card-body text-center">
                                        <h5 class="card-title text-info">Monitored Users</h5>
                                        <h3 id="monitoredUsers">-</h3>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Services Status -->
        <div class="row mb-4">
            <div class="col-12">
                <div class="card">
                    <div class="card-header">
                        <h5 class="mb-0">Services Status</h5>
                    </div>
                    <div class="card-body">
                        <div class="table-responsive">
                            <table class="table table-hover">
                                <thead>
                                    <tr>
                                        <th>Service</th>
                                        <th>Status</th>
                                        <th>URL</th>
                                        <th>Response Time</th>
                                        <th>Last Check</th>
                                    </tr>
                                </thead>
                                <tbody id="servicesTable">
                                    <tr><td colspan="5" class="text-center">Loading...</td></tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Recent Alerts -->
        <div class="row mb-4">
            <div class="col-12">
                <div class="card">
                    <div class="card-header d-flex justify-content-between align-items-center">
                        <h5 class="mb-0">Recent Security Alerts</h5>
                        <div>
                            <button class="btn btn-sm btn-warning" onclick="testDuress()">
                                <i class="bi bi-shield-exclamation"></i> Test Duress
                            </button>
                            <button class="btn btn-sm btn-outline-primary" onclick="refreshAlerts()">
                                <i class="bi bi-arrow-clockwise"></i> Refresh
                            </button>
                        </div>
                    </div>
                    <div class="card-body">
                        <div id="alertsContainer">
                            <div class="text-center">Loading alerts...</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script>
        // Update current time
        function updateTime() {
            document.getElementById('currentTime').textContent = new Date().toLocaleString();
        }
        updateTime();
        setInterval(updateTime, 1000);

        // Fetch and display system overview
        async function refreshOverview() {
            try {
                const response = await fetch('/api/admin/overview');
                const data = await response.json();
                
                if (data.success) {
                    const overview = data.data;
                    
                    // Update system health
                    const healthElement = document.getElementById('systemHealth');
                    healthElement.textContent = overview.systemHealth.overall.toUpperCase();
                    healthElement.className = 'status-' + overview.systemHealth.overall;
                    
                    // Update security metrics
                    if (overview.security) {
                        document.getElementById('activeAlerts').textContent = overview.security.activeAlerts;
                        document.getElementById('criticalAlerts').textContent = overview.security.criticalAlerts;
                        document.getElementById('monitoredUsers').textContent = overview.security.monitoredUsers;
                    }
                    
                    // Update services table
                    updateServicesTable(overview.systemHealth.services);
                }
            } catch (error) {
                console.error('Error fetching overview:', error);
                document.getElementById('systemHealth').textContent = 'ERROR';
                document.getElementById('systemHealth').className = 'status-unhealthy';
            }
        }

        // Update services table
        function updateServicesTable(services) {
            const tbody = document.getElementById('servicesTable');
            tbody.innerHTML = services.map(service => {
                const statusClass = service.status === 'healthy' ? 'status-healthy' : 'status-unhealthy';
                return \`
                    <tr>
                        <td><strong>\${service.service}</strong></td>
                        <td><span class="\${statusClass}"><i class="bi bi-circle-fill"></i> \${service.status.toUpperCase()}</span></td>
                        <td><small>\${service.url}</small></td>
                        <td>\${service.responseTime}</td>
                        <td><small>\${new Date().toLocaleString()}</small></td>
                    </tr>
                \`;
            }).join('');
        }

        // Fetch and display alerts
        async function refreshAlerts() {
            try {
                const response = await fetch('/api/admin/alerts?limit=10');
                const data = await response.json();
                
                if (data.success && data.data.alerts) {
                    displayAlerts(data.data.alerts);
                } else {
                    document.getElementById('alertsContainer').innerHTML = '<div class="text-muted">No recent alerts</div>';
                }
            } catch (error) {
                console.error('Error fetching alerts:', error);
                document.getElementById('alertsContainer').innerHTML = '<div class="text-danger">Error loading alerts</div>';
            }
        }

        // Display alerts
        function displayAlerts(alerts) {
            const container = document.getElementById('alertsContainer');
            
            if (alerts.length === 0) {
                container.innerHTML = '<div class="text-muted">No recent alerts</div>';
                return;
            }
            
            container.innerHTML = alerts.map(alert => {
                const severityClass = 'alert-' + alert.severity.toLowerCase();
                const timeAgo = new Date(alert.timestamp).toLocaleString();
                
                return \`
                    <div class="alert \${severityClass} mb-2">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <h6 class="alert-heading mb-1">\${alert.title}</h6>
                                <p class="mb-1">\${alert.description}</p>
                                <small>User: \${alert.userId} | \${timeAgo}</small>
                            </div>
                            <div>
                                \${alert.acknowledged ? 
                                    '<span class="badge bg-success">Acknowledged</span>' : 
                                    \`<button class="btn btn-sm btn-light" onclick="acknowledgeAlert('\${alert.id}')">Acknowledge</button>\`
                                }
                            </div>
                        </div>
                    </div>
                \`;
            }).join('');
        }

        // Acknowledge alert
        async function acknowledgeAlert(alertId) {
            try {
                const response = await fetch(\`/api/admin/alerts/\${alertId}/acknowledge\`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        acknowledgedBy: 'admin-dashboard',
                        notes: 'Acknowledged via admin dashboard'
                    })
                });
                
                if (response.ok) {
                    refreshAlerts(); // Refresh alerts display
                } else {
                    alert('Failed to acknowledge alert');
                }
            } catch (error) {
                console.error('Error acknowledging alert:', error);
                alert('Error acknowledging alert');
            }
        }

        // Test duress mode
        async function testDuress() {
            if (!confirm('Are you sure you want to trigger a test duress alert?')) {
                return;
            }
            
            try {
                const response = await fetch('/api/admin/test-duress', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId: 'admin-test-user' })
                });
                
                if (response.ok) {
                    alert('Test duress alert triggered successfully');
                    setTimeout(() => {
                        refreshAlerts();
                        refreshOverview();
                    }, 1000);
                } else {
                    alert('Failed to trigger test duress alert');
                }
            } catch (error) {
                console.error('Error triggering test duress:', error);
                alert('Error triggering test duress alert');
            }
        }

        // Initial load and auto-refresh
        refreshOverview();
        refreshAlerts();
        
        // Auto-refresh every 30 seconds
        setInterval(() => {
            refreshOverview();
            refreshAlerts();
        }, 30000);
    </script>
</body>
</html>
  `);
});

// Health check endpoints
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    service: 'admin-dashboard',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

app.get('/api/health/ready', (req, res) => {
  res.json({ 
    status: 'ready', 
    service: 'admin-dashboard',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/health/live', (req, res) => {
  res.json({ 
    status: 'alive', 
    service: 'admin-dashboard',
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

// Start server
app.listen(PORT, () => {
  logger.info(`Admin Dashboard service running on port ${PORT}`, { port: PORT });
  console.log(`📊 Admin Dashboard service running on port ${PORT}`);
  console.log(`🌐 Dashboard available at: http://localhost:${PORT}`);
});
