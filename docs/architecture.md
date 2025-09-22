# System Architecture - Duress Mode Security System

## 🏗️ High-Level Architecture

The Duress Mode Security System is designed as a sophisticated microservices architecture that seamlessly integrates with the existing Bank of Anthos application without requiring any modifications to the original codebase.

```
┌─────────────────────────────────────────────────────────────────────┐
│                     User Interface Layer                            │
├─────────────────────────────────────────────────────────────────────┤
│  Bank of Anthos Frontend (Original)  │  Decoy Interface (AI-Generated) │
├─────────────────────────────────────────────────────────────────────┤
│                   Authentication Gateway                            │
│              (Dual Password Detection & Routing)                   │
├─────────────────────────────────────────────────────────────────────┤
│  Real Banking Services (Original)    │    Decoy Services (New)       │
│  ├── userservice                     │    ├── decoy-orchestrator      │
│  ├── contacts                        │    ├── data-generator          │
│  ├── balancereader                   │    ├── security-monitor        │
│  ├── transactionhistory              │    ├── alert-orchestrator      │
│  ├── ledgerwriter                    │    └── admin-dashboard         │
│  ├── accounts-db                     │                                │
│  └── ledger-db                       │                                │
├─────────────────────────────────────────────────────────────────────┤
│                     Data & AI Layer                                 │
│  ├── PostgreSQL (Duress Data)        │    ├── Gemini AI Service       │
│  ├── Redis (Session & Cache)         │    ├── Agent Development Kit   │
│  └── Security Event Store            │    └── MCP Protocol Handlers   │
└─────────────────────────────────────────────────────────────────────┘
```

## 🔄 Core Components

### 1. Authentication Gateway (`auth-gateway`)
**Purpose**: Primary entry point that determines authentication mode
**Technology**: Node.js, Express.js, JWT, bcrypt
**Key Features**:
- Dual password validation (primary vs duress)
- Behavioral biometrics analysis
- JWT token generation with mode flags
- Integration with Bank of Anthos user service
- Security event logging

**API Endpoints**:
```
POST /auth/login       - Dual authentication
POST /auth/validate    - Token validation
POST /auth/logout      - Session termination
POST /auth/refresh     - Token refresh
GET  /auth/me          - User information
```

### 2. Decoy Orchestrator (`decoy-orchestrator`)
**Purpose**: AI-powered fake banking interface management
**Technology**: Node.js, Express.js, Gemini AI, Agent Development Kit
**Key Features**:
- Real-time fake banking interface generation
- Transaction simulation and processing
- Seamless user experience mirroring
- Data consistency with AI validation
- Integration with security monitoring

**AI Capabilities**:
- Natural language processing for transaction descriptions
- Realistic spending pattern simulation
- Dynamic balance calculations
- Merchant and category generation
- Behavioral pattern matching

### 3. Security Monitor (`security-monitor`)
**Purpose**: Threat detection and behavioral analysis
**Technology**: Node.js, Python ML models, Gemini AI, gRPC
**Key Features**:
- Real-time biometric analysis
- Threat level assessment
- Anomaly detection algorithms
- Event correlation and analysis
- Multi-factor authentication validation

**AI Agent Capabilities**:
- Keystroke dynamics analysis
- Mouse movement pattern recognition
- Device fingerprinting
- Geolocation verification
- Time-based access pattern analysis

### 4. Data Generator (`data-generator`)
**Purpose**: AI-powered realistic data synthesis
**Technology**: Node.js, Gemini AI, Model Context Protocol
**Key Features**:
- Transaction history generation
- Balance consistency management
- Merchant and category databases
- Location-based spending patterns
- Temporal consistency validation

**Gemini AI Integration**:
- Context-aware transaction generation
- Realistic merchant selection
- Category-appropriate amounts
- Time-based spending patterns
- Geographically consistent transactions

### 5. Alert Orchestrator (`alert-orchestrator`)
**Purpose**: Emergency response and notification system
**Technology**: Node.js, WebSocket, SMS/Email APIs, gRPC
**Key Features**:
- Multi-channel alert distribution
- Escalation protocol management
- Response tracking and coordination
- Emergency contact integration
- Silent alarm activation

**Alert Channels**:
- SMS notifications
- Email alerts
- WebSocket real-time updates
- API webhook notifications
- Mobile push notifications

### 6. Admin Dashboard (`admin-dashboard`)
**Purpose**: Security management and monitoring interface
**Technology**: React.js, Node.js, WebSocket, Charts.js
**Key Features**:
- Real-time security monitoring
- Incident management workflows
- Alert configuration and testing
- System health monitoring
- Forensic analysis tools

## 🌐 Integration Architecture

### Bank of Anthos Integration Strategy

```
┌─────────────────────┐     ┌──────────────────────┐     ┌─────────────────────┐
│   User Request      │────▶│  Authentication      │────▶│   Routing Decision  │
│   (Frontend)        │     │   Gateway            │     │   (Real vs Decoy)   │
└─────────────────────┘     └──────────────────────┘     └─────────────────────┘
                                        │
                          ┌─────────────┴─────────────┐
                          ▼                           ▼
              ┌─────────────────────┐     ┌─────────────────────┐
              │   REAL BANKING      │     │   DECOY BANKING     │
              │   (Original BoA)    │     │   (AI-Generated)    │
              └─────────────────────┘     └─────────────────────┘
              │ userservice         │     │ decoy-orchestrator  │
              │ contacts            │     │ data-generator      │
              │ balancereader       │     │ security-monitor    │
              │ transactionhistory  │     │ alert-orchestrator  │
              │ ledgerwriter        │     │ admin-dashboard     │
              └─────────────────────┘     └─────────────────────┘
```

### Non-Intrusive Integration Approach

1. **Authentication Interception**: 
   - Frontend authentication requests are routed through our gateway
   - Original Bank of Anthos services remain unchanged
   - JWT tokens include mode indicators for routing

2. **Service Discovery Override**:
   - Kubernetes service mesh configuration
   - Dynamic routing based on authentication mode
   - Seamless failover and fallback mechanisms

3. **Data Isolation**:
   - Separate databases for duress mode data
   - No modifications to original Bank of Anthos databases
   - Secure data partitioning and access controls

## 🤖 Agentic AI Architecture

### Agent Development Kit (ADK) Integration

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Agent Orchestration Layer                    │
├─────────────────────────────────────────────────────────────────────┤
│  Security Agent     │  Data Agent        │  Response Agent          │
│  ├── Threat Detect  │  ├── Data Gen      │  ├── Alert Manager       │
│  ├── Behavior Anal  │  ├── Consistency   │  ├── Escalation Logic    │
│  ├── Risk Assess    │  ├── Pattern Match │  ├── Contact Routing     │
│  └── Event Correlate│  └── Validation    │  └── Response Tracking   │
├─────────────────────────────────────────────────────────────────────┤
│                    Model Context Protocol (MCP)                     │
│  ├── Agent Communication    │    ├── Context Sharing               │
│  ├── Task Coordination     │    ├── Resource Management            │
│  ├── State Synchronization │    └── Protocol Compliance           │
├─────────────────────────────────────────────────────────────────────┤
│                    Agent2Agent (A2A) Protocol                       │
│  ├── gRPC Communication    │    ├── Service Discovery              │
│  ├── Message Queuing       │    ├── Load Balancing                 │
│  ├── Event Streaming       │    └── Fault Tolerance               │
└─────────────────────────────────────────────────────────────────────┘
```

### Gemini AI Integration Points

1. **Natural Language Processing**:
   - Transaction description generation
   - Contextual data synthesis
   - User behavior pattern analysis
   - Threat intelligence processing

2. **Predictive Analytics**:
   - Risk score calculation
   - Behavioral anomaly detection
   - Fraud pattern recognition
   - Escalation recommendation

3. **Real-time Decision Making**:
   - Authentication mode determination
   - Data generation parameters
   - Alert priority assignment
   - Response strategy selection

## 🔒 Security Architecture

### Multi-Layer Security Model

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Application Security                          │
│  ├── JWT Authentication     │    ├── Rate Limiting                   │
│  ├── RBAC Authorization     │    ├── Input Validation               │
│  ├── Session Management     │    └── Output Sanitization            │
├─────────────────────────────────────────────────────────────────────┤
│                         Network Security                            │
│  ├── TLS 1.3 Encryption    │    ├── Service Mesh (Istio)           │
│  ├── mTLS Inter-service    │    ├── Network Policies               │
│  ├── API Gateway           │    └── Ingress Controls               │
├─────────────────────────────────────────────────────────────────────┤
│                      Infrastructure Security                        │
│  ├── Container Security    │    ├── Secrets Management             │
│  ├── Image Scanning        │    ├── RBAC (Kubernetes)              │
│  ├── Runtime Protection    │    └── Audit Logging                  │
├─────────────────────────────────────────────────────────────────────┤
│                         Data Security                               │
│  ├── Encryption at Rest    │    ├── Key Rotation                   │
│  ├── Encryption in Transit │    ├── Data Classification            │
│  ├── Secure Key Storage    │    └── Access Auditing               │
└─────────────────────────────────────────────────────────────────────┘
```

### Behavioral Biometrics Security

1. **Keystroke Dynamics**:
   - Typing rhythm analysis
   - Key press duration patterns
   - Inter-key timing measurements
   - Pressure variation detection

2. **Mouse Movement Analysis**:
   - Movement velocity patterns
   - Acceleration characteristics
   - Click timing and pressure
   - Scroll behavior analysis

3. **Device Fingerprinting**:
   - Browser characteristics
   - Screen resolution and DPI
   - Timezone and locale settings
   - Hardware capabilities

## 📊 Data Architecture

### Database Design

```sql
-- Duress Authentication Database
CREATE SCHEMA duress_auth;

-- User Authentication Table
CREATE TABLE duress_auth.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    primary_password_hash VARCHAR(255) NOT NULL,
    duress_password_hash VARCHAR(255) NOT NULL,
    bank_of_anthos_user_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);

-- Biometric Profiles Table
CREATE TABLE duress_auth.biometric_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES duress_auth.users(id),
    keystroke_pattern JSONB,
    mouse_pattern JSONB,
    device_fingerprint JSONB,
    confidence_score DECIMAL(3,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Security Events Table
CREATE TABLE duress_auth.security_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES duress_auth.users(id),
    event_type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL,
    details JSONB,
    biometric_data JSONB,
    context_data JSONB,
    threat_score DECIMAL(5,2),
    resolved BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP
);

-- Session Management Table
CREATE TABLE duress_auth.sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES duress_auth.users(id),
    session_token VARCHAR(255) UNIQUE NOT NULL,
    mode VARCHAR(20) NOT NULL, -- 'standard' or 'duress'
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT true
);

-- Alert Management Table
CREATE TABLE duress_auth.alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES duress_auth.users(id),
    security_event_id UUID REFERENCES duress_auth.security_events(id),
    alert_type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL,
    message TEXT NOT NULL,
    channels JSONB, -- SMS, email, webhook, etc.
    status VARCHAR(20) DEFAULT 'triggered',
    acknowledged_at TIMESTAMP,
    resolved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Decoy Data Tables
CREATE SCHEMA decoy_banking;

-- Fake Accounts Table
CREATE TABLE decoy_banking.accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    account_number VARCHAR(20) UNIQUE NOT NULL,
    routing_number VARCHAR(9) NOT NULL,
    account_type VARCHAR(20) NOT NULL,
    balance DECIMAL(15,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Fake Transactions Table
CREATE TABLE decoy_banking.transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id UUID REFERENCES decoy_banking.accounts(id),
    transaction_id VARCHAR(50) UNIQUE NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    transaction_type VARCHAR(20) NOT NULL,
    description TEXT NOT NULL,
    merchant VARCHAR(255),
    category VARCHAR(50),
    location JSONB,
    timestamp TIMESTAMP NOT NULL,
    balance_after DECIMAL(15,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Fake Contacts Table
CREATE TABLE decoy_banking.contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    label VARCHAR(100) NOT NULL,
    account_number VARCHAR(20) NOT NULL,
    routing_number VARCHAR(9) NOT NULL,
    is_external BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Redis Cache Architecture

```yaml
# Session Cache Structure
session:{sessionId}:
  userId: uuid
  username: string
  mode: standard|duress
  expiresAt: timestamp
  biometricHash: string

# Biometric Cache Structure
biometric:{userId}:
  keystrokePattern: object
  mousePattern: object
  deviceFingerprint: object
  lastUpdated: timestamp
  confidenceScore: number

# Security Event Cache
security_event:{eventId}:
  userId: uuid
  eventType: string
  severity: string
  threatScore: number
  timestamp: timestamp
  status: string

# Rate Limiting Cache
rate_limit:{userId}:login:
  attempts: number
  lastAttempt: timestamp
  lockoutUntil: timestamp

# Alert Queue
alert_queue:
  - alertId: uuid
    userId: uuid
    priority: number
    channels: array
    createdAt: timestamp
```

## 🚀 Deployment Architecture

### Kubernetes Deployment Strategy

```yaml
# Namespace Strategy
namespaces:
  - duress-security     # Core security services
  - duress-monitoring   # Monitoring and observability
  - duress-data        # Data services and storage
  - duress-ai          # AI/ML services and agents

# Resource Allocation
resources:
  auth-gateway:
    requests: { cpu: 200m, memory: 256Mi }
    limits: { cpu: 500m, memory: 512Mi }
    replicas: 3
    
  decoy-orchestrator:
    requests: { cpu: 300m, memory: 512Mi }
    limits: { cpu: 800m, memory: 1Gi }
    replicas: 2
    
  security-monitor:
    requests: { cpu: 400m, memory: 512Mi }
    limits: { cpu: 1000m, memory: 1Gi }
    replicas: 2
    
  data-generator:
    requests: { cpu: 500m, memory: 1Gi }
    limits: { cpu: 1500m, memory: 2Gi }
    replicas: 1
    
  alert-orchestrator:
    requests: { cpu: 200m, memory: 256Mi }
    limits: { cpu: 500m, memory: 512Mi }
    replicas: 2
    
  admin-dashboard:
    requests: { cpu: 100m, memory: 128Mi }
    limits: { cpu: 300m, memory: 256Mi }
    replicas: 1
```

### Service Mesh Integration

```yaml
# Istio Configuration
apiVersion: v1
kind: ConfigMap
metadata:
  name: duress-istio-config
  namespace: duress-security
data:
  virtualservice.yaml: |
    apiVersion: networking.istio.io/v1beta1
    kind: VirtualService
    metadata:
      name: duress-routing
    spec:
      hosts:
      - duress-api.local
      http:
      - match:
        - uri:
            prefix: /auth
        route:
        - destination:
            host: auth-gateway.duress-security.svc.cluster.local
            port:
              number: 3001
      - match:
        - uri:
            prefix: /decoy
        route:
        - destination:
            host: decoy-orchestrator.duress-security.svc.cluster.local
            port:
              number: 3002
  
  destinationrule.yaml: |
    apiVersion: networking.istio.io/v1beta1
    kind: DestinationRule
    metadata:
      name: duress-circuit-breaker
    spec:
      host: "*.duress-security.svc.cluster.local"
      trafficPolicy:
        circuitBreaker:
          consecutiveErrors: 3
          interval: 30s
          baseEjectionTime: 30s
          maxEjectionPercent: 50
```

## 📈 Monitoring and Observability

### Metrics Collection Strategy

```yaml
# Prometheus Configuration
prometheus_config:
  scrape_configs:
  - job_name: 'duress-services'
    kubernetes_sd_configs:
    - role: pod
      namespaces:
        names: ['duress-security', 'duress-monitoring']
    relabel_configs:
    - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]
      action: keep
      regex: true

# Key Metrics
metrics:
  business_metrics:
    - duress_authentications_total
    - security_events_total
    - alert_response_time_seconds
    - fake_transactions_generated_total
    - threat_detection_accuracy_ratio
    
  technical_metrics:
    - http_requests_total
    - http_request_duration_seconds
    - service_availability_ratio
    - database_connection_pool_usage
    - memory_usage_bytes
    
  security_metrics:
    - authentication_failures_total
    - brute_force_attempts_total
    - biometric_confidence_score
    - security_event_severity_distribution
    - incident_response_time_seconds
```

### Logging Strategy

```yaml
# Structured Logging Format
log_format:
  timestamp: ISO8601
  level: ERROR|WARN|INFO|DEBUG
  service: string
  correlationId: uuid
  userId: uuid (if applicable)
  sessionId: uuid (if applicable)
  message: string
  metadata: object
  stack: string (for errors)

# Log Aggregation
log_pipeline:
  - collection: Fluent Bit
  - aggregation: Elasticsearch
  - visualization: Kibana
  - alerting: ElastAlert

# Security Event Logs
security_logs:
  - authentication_events
  - authorization_failures
  - biometric_anomalies
  - threat_detections
  - alert_triggers
  - incident_responses
```

## 🔄 Disaster Recovery and Business Continuity

### High Availability Strategy

```yaml
availability_design:
  target_uptime: 99.95%
  rpo: 1 hour      # Recovery Point Objective
  rto: 15 minutes  # Recovery Time Objective
  
  redundancy:
    - multi-zone deployment
    - database replication
    - service clustering
    - load balancing
    
  failover:
    - automatic service failover
    - database failover automation
    - geographic load balancing
    - circuit breaker patterns
```

### Backup and Recovery

```yaml
backup_strategy:
  databases:
    frequency: every 4 hours
    retention: 30 days
    encryption: AES-256
    compression: gzip
    
  configuration:
    frequency: on change
    retention: 90 days
    versioning: enabled
    
  secrets:
    frequency: daily
    retention: 7 days
    encryption: vault sealed
```

## 🧪 Testing Strategy

### Comprehensive Testing Approach

```yaml
testing_levels:
  unit_tests:
    coverage_target: 90%
    frameworks: [Jest, Mocha, PyTest]
    automation: pre-commit hooks
    
  integration_tests:
    api_testing: Postman/Newman
    database_testing: custom scripts
    service_mesh_testing: chaos engineering
    
  security_tests:
    vulnerability_scanning: OWASP ZAP
    penetration_testing: manual/automated
    biometric_spoofing: custom tools
    
  performance_tests:
    load_testing: k6
    stress_testing: custom scenarios
    scalability_testing: Kubernetes HPA
    
  chaos_engineering:
    service_failures: Chaos Monkey
    network_partitions: Pumba
    resource_exhaustion: stress-ng
```

### AI Model Testing

```yaml
ai_testing:
  data_generation:
    - realism_validation
    - consistency_checking
    - pattern_verification
    - edge_case_handling
    
  threat_detection:
    - false_positive_rates
    - false_negative_rates
    - model_accuracy_metrics
    - bias_detection
    
  biometric_analysis:
    - spoofing_resistance
    - accuracy_validation
    - performance_benchmarks
    - privacy_compliance
```

This comprehensive architecture provides the foundation for a production-ready duress mode security system that seamlessly integrates with Bank of Anthos while leveraging cutting-edge agentic AI capabilities for enhanced security and user protection.

### 2. Decoy Orchestrator (`decoy-orchestrator`)
**Purpose**: Provides convincing fake banking interface
**Technology**: Node.js, Express.js, Gemini AI
**Key Features**:
- Mirrors Bank of Anthos API structure
- AI-generated realistic transaction data
- Consistent fake financial information
- User-personalized fake history
- Real-time fake balance calculations

**Integration Points**:
- Mimics all Bank of Anthos frontend APIs
- Generates data using Gemini AI models
- Maintains mathematical consistency
- Responds to user actions convincingly

### 3. Security Monitor (`security-monitor`)
**Purpose**: Intelligent threat detection and behavioral analysis
**Technology**: Node.js, ML algorithms, Agent2Agent protocol
**Key Features**:
- Real-time behavioral pattern analysis
- Anomaly detection using ML models
- Duress situation recognition
- Evidence collection and forensics
- Agent-to-agent communication

**Monitoring Capabilities**:
- Authentication pattern analysis
- User behavior deviation detection
- Environmental threat assessment
- Multi-factor duress indicators

### 4. Data Generator (`data-generator`)
**Purpose**: AI-powered realistic fake data creation
**Technology**: Node.js, Google Gemini AI, ADK
**Key Features**:
- Context-aware transaction generation
- Believable spending pattern creation
- Merchant and category data generation
- Time-series financial consistency
- Personalized data based on user profiles

**AI Integration**:
```javascript
// Example Gemini AI prompt for transaction generation
const generateTransactionPrompt = `
Generate realistic bank transactions for a user with the following profile:
- Age: ${userProfile.age}
- Location: ${userProfile.location}
- Income bracket: ${userProfile.incomeLevel}
- Spending patterns: ${userProfile.spendingPatterns}

Create 10 transactions that would be typical for this user in the last 30 days.
Include merchants, amounts, categories, and realistic timing.
Ensure mathematical consistency with previous balance.
`;
```

### 5. Alert Orchestrator (`alert-orchestrator`)
**Purpose**: Emergency response and notification management
**Technology**: Node.js, Multi-channel messaging, External APIs
**Key Features**:
- Silent emergency alert generation
- Multi-channel notification delivery
- Escalation rule management
- Law enforcement integration
- Incident tracking and coordination

**Alert Channels**:
- SMS emergency notifications
- Email alerts to security teams
- Webhook integrations
- Direct API calls to emergency services
- Law enforcement system integration

### 6. Admin Dashboard (`admin-dashboard`)
**Purpose**: Security management and monitoring interface
**Technology**: Node.js, Express.js, EJS, Real-time analytics
**Key Features**:
- Real-time security event monitoring
- Incident management interface
- System configuration management
- Analytics and reporting
- Agent health monitoring

## 🔌 Integration Architecture

### Bank of Anthos Integration
The system integrates with Bank of Anthos through several layers:

1. **Authentication Interception**:
   ```
   User Login → Auth Gateway → Password Analysis → Mode Determination
                     ↓
   Real Mode: Route to Bank of Anthos userservice
   Decoy Mode: Route to Decoy Orchestrator
   ```

2. **API Mirroring**:
   ```
   Bank of Anthos APIs          Decoy APIs
   ├── /balances               ├── /balances (fake)
   ├── /transactions           ├── /transactions (fake)
   ├── /contacts               ├── /contacts (fake)
   └── /users                  └── /users (fake)
   ```

3. **Data Flow**:
   ```
   Real Mode:     Frontend → Auth Gateway → Bank of Anthos Services
   Decoy Mode:    Frontend → Auth Gateway → Decoy Services → AI Data
   ```

### Model Context Protocol (MCP) Implementation
```yaml
MCP Configuration:
  endpoints:
    bankOfAnthos:
      userService: "http://userservice:8080"
      balanceReader: "http://balancereader:8080"
      transactionHistory: "http://transactionhistory:8080"
  protocols:
    - http
    - grpc
  authentication: jwt-bearer
  timeout: 10000ms
```

### Agent2Agent (A2A) Protocol
```yaml
A2A Workflow - Duress Detection:
  1. Auth Gateway detects duress password
  2. A2A message to Security Monitor: "DURESS_DETECTED"
  3. Security Monitor initiates threat analysis
  4. A2A message to Alert Orchestrator: "SILENT_ALERT"
  5. Alert Orchestrator triggers emergency notifications
  6. A2A message to Data Generator: "PREPARE_DECOY_ENV"
  7. Data Generator creates personalized fake environment
```

## 🤖 AI and Agent Architecture

### Gemini AI Integration
```javascript
// AI Service Architecture
class GeminiAIService {
  async generateFakeTransactions(userContext) {
    const prompt = this.buildPersonalizedPrompt(userContext);
    const response = await this.geminiClient.generateContent({
      model: 'gemini-pro',
      prompt: prompt,
      temperature: 0.7,
      maxTokens: 2048
    });
    return this.parseTransactionData(response);
  }
}
```

### Agent Development Kit (ADK) Usage
```javascript
// Agent Lifecycle Management
const adk = new AgentDevelopmentKit({
  agents: ['security-monitor', 'data-generator', 'alert-orchestrator'],
  communication: 'grpc',
  discovery: 'kubernetes-dns',
  healthChecks: true
});

await adk.deployAgent('security-monitor', {
  capabilities: ['threat-detection', 'behavioral-analysis'],
  resources: { cpu: '500m', memory: '1Gi' },
  scaling: { min: 2, max: 10 }
});
```

## 🔒 Security Architecture

### Multi-Layer Security
1. **Authentication Layer**:
   - Dual password validation with bcrypt (12 rounds)
   - JWT tokens with RS256 signatures
   - Session management with Redis
   - Behavioral biometrics analysis

2. **Communication Security**:
   - TLS encryption for all service communication
   - gRPC with TLS for agent communication
   - mTLS for critical security operations
   - API key authentication for external services

3. **Data Security**:
   - Encrypted storage for sensitive data
   - Separate databases for real vs decoy data
   - Immutable audit logs with digital signatures
   - Zero-knowledge architecture for security events

### Threat Detection
```javascript
// Multi-factor Duress Detection
const DuressDetector = {
  factors: [
    'password_type',           // Primary vs duress password
    'behavioral_patterns',     // Typing patterns, timing
    'environmental_context',   // Location, device, time
    'biometric_indicators',    // Stress patterns in interaction
    'session_anomalies'        // Unusual navigation patterns
  ],
  
  analyze(authData) {
    const riskScore = this.calculateRiskScore(authData);
    const threatLevel = this.assessThreatLevel(riskScore);
    return { riskScore, threatLevel, confidence: 0.95 };
  }
};
```

## 📊 Data Architecture

### Database Design
```sql
-- Duress Users Table
CREATE TABLE duress_users (
  id UUID PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  primary_password_hash VARCHAR(255) NOT NULL,
  duress_password_hash VARCHAR(255) NOT NULL,
  account_id VARCHAR(10) NOT NULL,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true
);

-- Security Events Table
CREATE TABLE security_events (
  id UUID PRIMARY KEY,
  event_type VARCHAR(50) NOT NULL,
  user_id UUID REFERENCES duress_users(id),
  username VARCHAR(50),
  mode VARCHAR(10), -- 'real' or 'decoy'
  session_id UUID,
  biometric_data JSONB,
  correlation_id UUID,
  timestamp TIMESTAMP DEFAULT NOW(),
  ip_address INET,
  user_agent TEXT,
  threat_level VARCHAR(20),
  response_actions JSONB
);

-- Duress Sessions Table
CREATE TABLE duress_sessions (
  session_id UUID PRIMARY KEY,
  user_id UUID REFERENCES duress_users(id),
  username VARCHAR(50),
  mode VARCHAR(10) NOT NULL,
  biometric_data JSONB,
  correlation_id UUID,
  created_at TIMESTAMP DEFAULT NOW(),
  last_activity TIMESTAMP DEFAULT NOW(),
  ended_at TIMESTAMP,
  is_active BOOLEAN DEFAULT true
);
```

### Cache Strategy
```yaml
Redis Cache Strategy:
  Sessions:
    key: "session:{sessionId}"
    ttl: 86400  # 24 hours
    
  Tokens:
    key: "token:{sessionId}"
    ttl: 86400  # 24 hours
    
  Fake Data:
    key: "fake:{userId}:{dataType}"
    ttl: 3600   # 1 hour
    
  Biometric Patterns:
    key: "biometric:{userId}"
    ttl: 604800 # 7 days
```

## 🚀 Deployment Architecture

### Kubernetes Deployment Strategy
```yaml
Namespace Strategy:
  - duress-security:    Core security services
  - duress-monitoring:  Analytics and monitoring
  - default:           Bank of Anthos (unchanged)

Service Mesh Integration:
  - Istio sidecar injection
  - mTLS between services
  - Traffic policies for security
  - Observability and tracing

Resource Allocation:
  auth-gateway:         3 replicas, 512Mi RAM, 500m CPU
  decoy-orchestrator:   2 replicas, 1Gi RAM, 750m CPU
  security-monitor:     3 replicas, 2Gi RAM, 1 CPU
  data-generator:       2 replicas, 1.5Gi RAM, 1 CPU
  alert-orchestrator:   2 replicas, 512Mi RAM, 500m CPU
  admin-dashboard:      1 replica, 512Mi RAM, 250m CPU
```

## 🔄 Event Flow Architecture

### Normal Authentication Flow
```
1. User enters primary password
2. Auth Gateway validates against Bank of Anthos
3. User routed to real Bank of Anthos interface
4. Normal banking operations proceed
5. Security monitoring continues passively
```

### Duress Authentication Flow
```
1. User enters duress password
2. Auth Gateway detects duress mode
3. Silent alert triggered to Security Monitor
4. Security Monitor initiates threat analysis
5. Alert Orchestrator sends emergency notifications
6. Data Generator prepares fake environment
7. User routed to convincing decoy interface
8. Continuous evidence collection begins
9. Law enforcement alerted through secure channels
```

This architecture ensures:
- **Seamless Integration**: No changes to Bank of Anthos
- **Convincing Deception**: AI-powered realistic fake environment
- **Intelligent Security**: Multi-agent threat detection and response
- **Scalable Operations**: Kubernetes-native microservices
- **Compliance Ready**: Audit trails and evidence collection
