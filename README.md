# Duress Mode Security System for Bank of Anthos

## 🎯 GKE 10th Birthday Hackathon Challenge

**Revolutionizing Bank of Anthos with Agentic AI Security Capabilities**

### 🚨 Project Overview

This project enhances the Bank of Anthos microservice application with cutting-edge agentic AI capabilities to create a revolutionary duress mode security system. During robbery or coercion situations, users can activate a "panic mode" by entering a secondary password, which seamlessly redirects them to a convincing fake banking interface while silently alerting authorities.

### 🏗️ Architecture Integration with Bank of Anthos

Our system integrates with Bank of Anthos **without modifying its core codebase**, instead building new agentic components that communicate with existing APIs through:

- **Model Context Protocol (MCP)**: Connecting to Bank of Anthos APIs
- **Agent2Agent (A2A) Protocol**: Orchestrating intelligent agent communication  
- **Google Kubernetes Engine (GKE)**: Deploying alongside Bank of Anthos
- **Gemini AI**: Powering intelligent fake data generation and security analysis

### 🔧 Core Technologies

**Required Technologies:**
- ✅ **Google Kubernetes Engine (GKE)**: Primary deployment platform
- ✅ **Google AI Models (Gemini)**: Powering agentic functionalities
- ✅ **Node.js**: Microservice implementation language
- ✅ **Bank of Anthos APIs**: Integration target without code modification

**Optional Technologies (Implemented):**
- ✅ **Agent Development Kit (ADK)**: Building intelligent agents
- ✅ **Model Context Protocol (MCP)**: API communication layer
- ✅ **Agent2Agent (A2A) Protocol**: Inter-agent orchestration
- ✅ **kubectl-ai**: Intelligent Kubernetes management
- ✅ **Gemini CLI**: AI workflow acceleration

### 🎯 Key Features

#### 🔐 Dual Authentication System
- **Primary Password**: Access to real Bank of Anthos interface
- **Duress Password**: Seamless redirect to AI-generated fake interface
- **Behavioral Biometrics**: ML-powered user pattern analysis
- **Zero Visual Differences**: Identical UI/UX for both modes

#### 🤖 Agentic AI Components
- **Security Monitor Agent**: Real-time threat detection and analysis
- **Data Generation Agent**: Gemini-powered realistic fake financial data
- **Alert Orchestration Agent**: Intelligent emergency response coordination
- **Evidence Collection Agent**: Forensic data gathering and preservation

#### 🎭 Convincing Decoy Interface
- **AI-Generated Transactions**: Realistic spending patterns via Gemini
- **Consistent Balances**: Mathematical coherence in fake financial data
- **Personalized History**: User-specific believable transaction patterns
- **Real-time Updates**: Dynamic fake data that responds to user actions

#### 🚨 Silent Security Response
- **Emergency Alerting**: Multi-channel notifications to authorities
- **Evidence Collection**: Encrypted forensic data preservation
- **Behavioral Analysis**: ML-based duress situation detection
- **Chain of Custody**: Immutable audit trails for legal proceedings

### 🏢 Microservices Architecture

```mermaid
graph TD
  %% =========================
  %% Namespace: bank-core
  %% =========================
  subgraph Bank_of_Anthos["🏦 bank-core (Bank of Anthos)"]
    BOA_Frontend["Frontend (Bank UI)"]
    BOA_Userservice["User Service"]
    BOA_Contacts["Contacts Service"]
    BOA_Ledgerwriter["Ledger Writer"]
    BOA_Balancereader["Balance Reader"]
    BOA_TxHistory["Transaction History"]
    BOA_AccountsDB[("Accounts DB")]
    BOA_LedgerDB[("Ledger DB")]
    BOA_LoadGen["Load Generator"]
  end

  %% =========================
  %% Namespace: duress-security
  %% =========================
  subgraph DSS["🛡️ duress-security"]
    AuthGateway["Auth Gateway 🔑\n(Dual Password Routing)"]
    DecoyOrchestrator["Decoy Orchestrator 🎭\n(Fake Banking Interface)"]
    SecurityMonitor["Security Monitor 👁️\n(Threat Detection Agent)"]
    DataGenerator["Data Generator 🤖\n(Fake Data Agent)"]
    AlertOrchestrator["Alert Orchestrator 🚨\n(Emergency Response Agent)"]
    AdminDashboard["Admin Dashboard 📊\n(Security Management)"]
    DuressFrontend["Duress Frontend 🖥️\n(Security Management UI)"]
  end

  %% =========================
  %% Namespace: duress-protocols
  %% =========================
  subgraph Protocols["🔗 duress-protocols"]
    MCP["Model Context Protocol (MCP)\n↔ Bank of Anthos APIs"]
    A2A["Agent2Agent Protocol (A2A)\n🤝 gRPC + AES-256"]
  end

  %% =========================
  %% Namespace: duress-ai
  %% =========================
  subgraph AI["🧠 duress-ai"]
    Gemini["Gemini AI Models\n(Fake Data • Risk Analysis • NLP • Prediction)"]
  end

  %% =========================
  %% Namespace: duress-monitoring
  %% =========================
  subgraph Monitoring["📈 duress-monitoring"]
    Prometheus["Prometheus"]
    Grafana["Grafana"]
    Mailhog["Mailhog (Email Testing)"]
  end

  %% =========================
  %% Namespace: duress-datastore
  %% =========================
  subgraph DataStores["💾 duress-datastore"]
    Postgres[("Postgres DB")]
    Redis[("Redis Cache")]
    External["Authorities / Emergency Contacts"]
  end

  %% =========================
  %% Flows
  %% =========================
  BOA_Frontend --> AuthGateway
  AuthGateway -->|Primary Password| BOA_Userservice
  AuthGateway -->|Duress Password| DecoyOrchestrator

  DecoyOrchestrator --> DataGenerator
  DecoyOrchestrator --> Redis
  DataGenerator --> Redis
  DataGenerator --> Postgres

  SecurityMonitor --> Postgres
  SecurityMonitor --> Redis
  SecurityMonitor --> AlertOrchestrator

  AlertOrchestrator -->|Alerts| Mailhog
  AlertOrchestrator -->|SMS/Email| External
  AlertOrchestrator --> Postgres

  AdminDashboard --> Postgres
  AdminDashboard --> Redis
  DuressFrontend --> AuthGateway
  DuressFrontend --> AdminDashboard

  %% Monitoring hooks
  Prometheus --> Grafana
  DSS --> Prometheus
  Bank_of_Anthos --> Prometheus

  %% Datastore connections
  DSS --> Postgres
  DSS --> Redis

  %% =========================
  %% Protocol Connections
  %% =========================
  MCP --- BOA_Balancereader
  MCP --- BOA_TxHistory
  MCP --- BOA_Userservice

  A2A --- SecurityMonitor
  A2A --- AlertOrchestrator
  A2A --- DataGenerator
  A2A --- DecoyOrchestrator

  %% =========================
  %% AI Layer Connections
  %% =========================
  Gemini --> DataGenerator
  Gemini --> SecurityMonitor
  Gemini --> AlertOrchestrator
  Gemini --> DecoyOrchestrator
```

### 🔄 Integration Flow

1. **User Authentication**: Auth Gateway intercepts Bank of Anthos login
2. **Password Analysis**: Dual password validation (real vs duress)
3. **Mode Routing**: Route to real Bank of Anthos OR fake interface
4. **AI Data Generation**: Gemini creates convincing fake financial data
5. **Security Monitoring**: Continuous behavioral analysis and threat detection
6. **Emergency Response**: Silent alerting and evidence collection

### 🚀 Deployment Strategy

**GKE Cluster Setup:**
```bash
# Deploy alongside Bank of Anthos
kubectl apply -f kubernetes-manifests/
kubectl apply -f duress-security-system/kubernetes/
```

**Namespace Integration:**
- `default`: Bank of Anthos services
- `duress-security`: Security layer services
- `duress-monitoring`: Analytics and alerting

### 🎛️ Agent Communication Protocols

#### Model Context Protocol (MCP)
```javascript
// Connecting to Bank of Anthos APIs
const mcpClient = new MCPClient({
  endpoint: 'http://balancereader:8080',
  protocol: 'mcp-v1', 
  authentication: 'jwt-bearer'
});
```

#### Agent2Agent (A2A) Protocol
```javascript
// Inter-agent communication
const a2aProtocol = new A2AProtocol({
  agents: ['security-monitor', 'alert-orchestrator', 'data-generator'],
  transport: 'grpc',
  encryption: 'aes-256-gcm'
});
```

### 🧠 AI Intelligence Layer

#### Gemini AI Integration
- **Fake Transaction Generation**: Context-aware spending patterns
- **Risk Assessment**: Behavioral anomaly detection
- **Natural Language Processing**: Emergency situation analysis
- **Predictive Analytics**: Threat prediction and prevention

#### Agent Development Kit (ADK)
- **Agent Lifecycle Management**: Deploy, monitor, scale agents
- **Communication Orchestration**: Coordinate multi-agent workflows
- **Decision Making**: AI-powered security decision trees
- **Learning Systems**: Continuous improvement from incidents

### 📊 Security Analytics Dashboard

**Real-time Monitoring:**
- Active duress sessions
- Security event correlation
- Agent health and performance
- Emergency response status

**Historical Analysis:**
- Incident trends and patterns
- System performance metrics
- Agent learning progress
- Compliance reporting

### 🔒 Security & Compliance

**Data Protection:**
- End-to-end encryption for all communications
- Zero-knowledge architecture for sensitive data
- Immutable audit logs with digital signatures
- GDPR/PCI-DSS compliance readiness

**Threat Mitigation:**
- Multi-layer authentication validation
- Real-time behavioral analysis
- Automated threat response
- Evidence preservation for legal proceedings

### 🛠️ Development Setup

```bash
# Setup within Bank of Anthos project
cd duress-security-system
npm run setup:all

# Local development with Bank of Anthos
docker-compose up -d bank-of-anthos
docker-compose up -d duress-security
npm run dev:all

# Deploy to GKE alongside Bank of Anthos
npm run deploy:staging
npm run deploy:production
```

### 📚 Documentation Structure

- **Architecture Docs**: System design and security model
- **API Documentation**: Service endpoints and integration guides
- **Deployment Guides**: GKE setup and configuration
- **Security Procedures**: Incident response and compliance
- **Agent Development**: ADK integration and custom agents

### 🏆 Hackathon Innovation

This project demonstrates:
- **Creative AI Integration**: Using Gemini for security-focused fake data generation
- **Advanced Agent Orchestration**: Multi-agent coordination for complex security workflows
- **Practical Real-world Application**: Addressing genuine security concerns in banking
- **Seamless Integration**: Enhancing existing systems without disruption
- **Cutting-edge Protocols**: Implementation of MCP and A2A for agent communication

### 🚀 Future Enhancements

- **Multi-language Support**: Expand beyond Node.js to Python/Java agents
- **Advanced ML Models**: Custom threat detection models
- **Mobile Integration**: Native mobile app duress features
- **IoT Integration**: Environmental sensors for context awareness
- **Blockchain Evidence**: Immutable evidence chain using blockchain

---

**Built for GKE 10th Birthday Hackathon - Revolutionizing Financial Security with Agentic AI**
