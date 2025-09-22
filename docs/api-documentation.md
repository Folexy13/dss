# API Documentation - Duress Security System (DSS)

## 🔑 Authentication Gateway API

### Base URL
```
Production: https://duress-auth.your-domain.com
Development: http://localhost:3001
Kubernetes: http://auth-gateway.duress-security.svc.cluster.local:3001
```

### Authentication Endpoints

#### POST /auth/login
**Purpose**: Dual authentication endpoint that determines real vs decoy mode

**Request Body**:
```json
{
  "username": "string (3-50 alphanumeric characters, required)",
  "password": "string (8-128 characters, required)",
  "clientInfo": {
    "browser": "string (optional)",
    "os": "string (optional)",
    "device": "string (optional)",
    "timezone": "string (optional)",
    "screen": {
      "width": "number (optional)",
      "height": "number (optional)"
    }
  }
}
```

**Success Response (200)**:
```json
{
  "success": true,
  "message": "Authentication successful",
  "routing": {
    "destination": "real|decoy",
    "redirect_url": "string",
    "mode": "standard"
  },
  "user": {
    "username": "string",
    "accountId": "string",
    "displayName": "string"
  },
  "sessionId": "uuid",
  "correlationId": "uuid"
}
```

**Error Response (401)**:
```json
{
  "error": "Authentication failed",
  "message": "Invalid credentials",
  "correlationId": "uuid"
}
```

**Security Features**:
- Rate limited: 5 attempts per 15 minutes per IP
- Behavioral biometrics analysis
- Silent duress mode activation
- Correlation ID for tracking

#### POST /auth/validate
**Purpose**: Validate JWT token and get user session information

**Headers**:
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Success Response (200)**:
```json
{
  "valid": true,
  "user": {
    "id": "uuid",
    "username": "string",
    "accountId": "string",
    "displayName": "string"
  },
  "mode": "standard",
  "sessionId": "uuid",
  "expiresAt": "ISO 8601 timestamp",
  "correlationId": "uuid"
}
```

#### POST /auth/logout
**Purpose**: Invalidate session and clear authentication cookies

**Headers**:
```
Authorization: Bearer <jwt_token>
```

**Success Response (200)**:
```json
{
  "success": true,
  "message": "Logout successful",
  "correlationId": "uuid"
}
```

#### GET /auth/me
**Purpose**: Get current user information

**Headers**:
```
Authorization: Bearer <jwt_token>
```

**Success Response (200)**:
```json
{
  "user": {
    "id": "uuid",
    "username": "string",
    "accountId": "string",
    "displayName": "string",
    "email": "string"
  },
  "mode": "standard",
  "sessionId": "uuid",
  "correlationId": "uuid"
}
```

---

## 🎭 Decoy Orchestrator API

### Base URL
```
Kubernetes: http://decoy-orchestrator.duress-security.svc.cluster.local:3002
```

### Banking Interface Endpoints (Mirrors Bank of Anthos)

#### GET /balances/{accountId}
**Purpose**: Get fake account balance information

**Headers**:
```
Authorization: Bearer <duress_jwt_token>
```

**Success Response (200)**:
```json
{
  "accountId": "string",
  "balance": "number",
  "currency": "USD",
  "lastUpdated": "ISO 8601 timestamp",
  "availableBalance": "number",
  "pendingTransactions": "number"
}
```

#### GET /transactions/{accountId}
**Purpose**: Get fake transaction history

**Query Parameters**:
- `limit`: number (default: 50, max: 200)
- `offset`: number (default: 0)
- `fromDate`: ISO 8601 date
- `toDate`: ISO 8601 date

**Success Response (200)**:
```json
{
  "transactions": [
    {
      "transactionId": "string",
      "accountId": "string",
      "type": "debit|credit",
      "amount": "number",
      "currency": "USD",
      "description": "string",
      "merchant": "string",
      "category": "string",
      "timestamp": "ISO 8601 timestamp",
      "balance": "number"
    }
  ],
  "pagination": {
    "total": "number",
    "limit": "number",
    "offset": "number",
    "hasMore": "boolean"
  }
}
```

#### POST /transactions
**Purpose**: Process fake transaction (transfer, payment, etc.)

**Request Body**:
```json
{
  "fromAccountId": "string",
  "toAccountId": "string",
  "amount": "number",
  "description": "string",
  "type": "transfer|payment|deposit"
}
```

**Success Response (201)**:
```json
{
  "success": true,
  "transactionId": "string",
  "message": "Transaction processed successfully",
  "newBalance": "number",
  "timestamp": "ISO 8601 timestamp"
}
```

#### GET /contacts/{username}
**Purpose**: Get fake contact list

**Success Response (200)**:
```json
{
  "contacts": [
    {
      "id": "string",
      "label": "string",
      "accountNumber": "string",
      "routingNumber": "string",
      "isExternal": "boolean"
    }
  ]
}
```

---

## 🛡️ Security Monitor API

### Base URL
```
Kubernetes: http://security-monitor.duress-security.svc.cluster.local:3003
```

### Security Event Endpoints

#### POST /events/duress
**Purpose**: Report duress situation detected

**Request Body**:
```json
{
  "userId": "uuid",
  "username": "string",
  "timestamp": "ISO 8601 timestamp",
  "biometricData": {
    "typingPattern": "object",
    "mouseMovement": "object",
    "deviceInfo": "object"
  },
  "correlationId": "uuid",
  "severity": "CRITICAL|HIGH|MEDIUM|LOW",
  "type": "DURESS_AUTHENTICATION|BEHAVIOR_ANOMALY|THREAT_DETECTED"
}
```

#### POST /events/analyze
**Purpose**: Analyze security event and determine threat level

**Request Body**:
```json
{
  "eventType": "string",
  "userId": "uuid",
  "sessionData": "object",
  "biometricData": "object",
  "contextData": "object"
}
```

**Success Response (200)**:
```json
{
  "analysisId": "uuid",
  "threatLevel": "CRITICAL|HIGH|MEDIUM|LOW",
  "confidence": "number (0-1)",
  "riskScore": "number (0-100)",
  "recommendations": ["string"],
  "actions": ["string"],
  "correlationId": "uuid"
}
```

---

## 🚨 Alert Orchestrator API

### Base URL
```
Kubernetes: http://alert-orchestrator.duress-security.svc.cluster.local:3005
```

### Alert Management Endpoints

#### POST /alerts/trigger
**Purpose**: Trigger emergency alert

**Request Body**:
```json
{
  "type": "DURESS|SECURITY_BREACH|SYSTEM_FAILURE",
  "severity": "CRITICAL|HIGH|MEDIUM|LOW",
  "userId": "uuid",
  "sessionId": "uuid",
  "details": {
    "location": "string",
    "timestamp": "ISO 8601 timestamp",
    "evidence": "object"
  },
  "channels": ["sms", "email", "webhook", "api"],
  "escalation": {
    "enabled": "boolean",
    "levelUp": "boolean",
    "delayMinutes": "number"
  }
}
```

**Success Response (202)**:
```json
{
  "alertId": "uuid",
  "status": "TRIGGERED",
  "message": "Alert triggered successfully",
  "estimatedResponse": "string",
  "channelsNotified": ["string"],
  "correlationId": "uuid"
}
```

#### GET /alerts/{alertId}/status
**Purpose**: Get alert status and response information

**Success Response (200)**:
```json
{
  "alertId": "uuid",
  "status": "TRIGGERED|ACKNOWLEDGED|IN_PROGRESS|RESOLVED",
  "createdAt": "ISO 8601 timestamp",
  "acknowledgedAt": "ISO 8601 timestamp",
  "resolvedAt": "ISO 8601 timestamp",
  "responders": [
    {
      "id": "string",
      "name": "string",
      "role": "string",
      "contactMethod": "string",
      "acknowledgedAt": "ISO 8601 timestamp"
    }
  ],
  "actions": [
    {
      "action": "string",
      "timestamp": "ISO 8601 timestamp",
      "result": "string"
    }
  ]
}
```

---

## 🤖 Data Generator API

### Base URL
```
Kubernetes: http://data-generator.duress-security.svc.cluster.local:3004
```

### AI Data Generation Endpoints

#### POST /generate/transactions
**Purpose**: Generate realistic fake transactions using Gemini AI

**Request Body**:
```json
{
  "userId": "uuid",
  "accountId": "string",
  "context": {
    "userProfile": {
      "age": "number",
      "location": "string",
      "incomeLevel": "string",
      "spendingPatterns": ["string"]
    },
    "timeRange": {
      "startDate": "ISO 8601 date",
      "endDate": "ISO 8601 date"
    },
    "constraints": {
      "maxAmount": "number",
      "categories": ["string"],
      "merchants": ["string"]
    }
  },
  "count": "number (1-100)"
}
```

**Success Response (200)**:
```json
{
  "transactions": [
    {
      "transactionId": "string",
      "amount": "number",
      "description": "string",
      "merchant": "string",
      "category": "string",
      "timestamp": "ISO 8601 timestamp",
      "location": "string",
      "paymentMethod": "string"
    }
  ],
  "metadata": {
    "generationId": "uuid",
    "aiModel": "gemini-pro",
    "confidence": "number",
    "consistency": "number",
    "realism": "number"
  }
}
```

#### POST /generate/balance
**Purpose**: Generate consistent fake balance based on transaction history

**Request Body**:
```json
{
  "accountId": "string",
  "transactions": ["array of transaction objects"],
  "currentBalance": "number",
  "constraints": {
    "minBalance": "number",
    "maxBalance": "number",
    "realistic": "boolean"
  }
}
```

---

## 📊 Admin Dashboard API

### Base URL
```
Kubernetes: http://admin-dashboard.duress-security.svc.cluster.local:3006
```

### Dashboard Endpoints

#### GET /dashboard/overview
**Purpose**: Get security system overview and metrics

**Success Response (200)**:
```json
{
  "summary": {
    "activeSessions": "number",
    "duressIncidents": "number",
    "alertsTriggered": "number",
    "systemHealth": "HEALTHY|DEGRADED|CRITICAL"
  },
  "metrics": {
    "authenticationRate": "number",
    "falsePositiveRate": "number",
    "responseTime": "number",
    "uptime": "number"
  },
  "recentEvents": [
    {
      "eventId": "uuid",
      "type": "string",
      "severity": "string",
      "timestamp": "ISO 8601 timestamp",
      "status": "string"
    }
  ]
}
```

#### GET /incidents
**Purpose**: Get security incidents with filtering and pagination

**Query Parameters**:
- `status`: string (OPEN|IN_PROGRESS|RESOLVED)
- `severity`: string (CRITICAL|HIGH|MEDIUM|LOW)
- `fromDate`: ISO 8601 date
- `toDate`: ISO 8601 date
- `limit`: number
- `offset`: number

**Success Response (200)**:
```json
{
  "incidents": [
    {
      "incidentId": "uuid",
      "type": "string",
      "severity": "string",
      "status": "string",
      "userId": "uuid",
      "username": "string",
      "createdAt": "ISO 8601 timestamp",
      "resolvedAt": "ISO 8601 timestamp",
      "description": "string",
      "actions": ["string"]
    }
  ],
  "pagination": {
    "total": "number",
    "limit": "number",
    "offset": "number"
  }
}
```

---

## 🔄 Agent2Agent (A2A) Protocol

### gRPC Service Definitions

#### Security Monitor Agent
```protobuf
service SecurityMonitorAgent {
  rpc AnalyzeThreat(ThreatAnalysisRequest) returns (ThreatAnalysisResponse);
  rpc ReportIncident(IncidentReport) returns (IncidentResponse);
  rpc GetAgentStatus(StatusRequest) returns (AgentStatusResponse);
}

message ThreatAnalysisRequest {
  string correlation_id = 1;
  string user_id = 2;
  string event_type = 3;
  google.protobuf.Struct biometric_data = 4;
  google.protobuf.Struct context_data = 5;
}
```

#### Data Generator Agent
```protobuf
service DataGeneratorAgent {
  rpc GenerateTransactions(TransactionGenerationRequest) returns (TransactionGenerationResponse);
  rpc GenerateBalance(BalanceGenerationRequest) returns (BalanceGenerationResponse);
  rpc ValidateConsistency(ConsistencyCheckRequest) returns (ConsistencyCheckResponse);
}
```

---

## 📈 Health Check Endpoints

All services provide standardized health check endpoints:

#### GET /health/live
**Purpose**: Kubernetes liveness probe
**Response**: Service is running

#### GET /health/ready
**Purpose**: Kubernetes readiness probe
**Response**: Service is ready to accept traffic

#### GET /health/metrics
**Purpose**: Prometheus metrics endpoint
**Response**: Service metrics in Prometheus format

---

## 🔒 Security Headers

All API responses include security headers:
```
X-Correlation-ID: <correlation-id>
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'
```

## 📝 Error Handling

All APIs use consistent error response format:
```json
{
  "error": "Error type",
  "message": "Human readable error message",
  "correlationId": "uuid",
  "timestamp": "ISO 8601 timestamp",
  "details": "object (optional)"
}
```

HTTP Status Codes:
- `200`: Success
- `201`: Created
- `202`: Accepted (async operations)
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `429`: Rate Limited
- `500`: Internal Server Error
- `503`: Service Unavailable
