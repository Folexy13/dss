# Duress Security System (DSS)

[Project Demo Video](https://youtu.be/your-video-link-here)

## 🏗️ System Architecture

```mermaid
graph TD
  %% Main Components
  User([User])
  AuthGateway["Authentication Gateway\n(Password Validation)"]
  DecoyOrchestrator["Decoy Orchestrator\n(Fake Banking Interface)"]
  BOA["Bank of Anthos API"]
  DataGenerator["AI Data Generator\n(Gemini)"]
  SecurityMonitor["Security Monitor\n(Threat Detection)"]
  AlertSystem["Alert System"]
  Authorities([Authorities])
  
  %% Data Stores
  FakeDB[(Fake Financial Data)]
  RealDB[(Real Bank Data)]
  
  %% Flow
  User -->|Login| AuthGateway
  AuthGateway -->|Normal Password| BOA
  AuthGateway -->|Duress Password| DecoyOrchestrator
  DecoyOrchestrator -->|Request Fake Data| DataGenerator
  DataGenerator -->|Store| FakeDB
  BOA -->|Real Data| RealDB
  DecoyOrchestrator -->|Present to User| User
  DecoyOrchestrator -->|Notify| SecurityMonitor
  SecurityMonitor -->|Trigger Alert| AlertSystem
  AlertSystem -->|Silent Notification| Authorities
  
  %% Styling
  classDef core fill:#f9f,stroke:#333,stroke-width:2px;
  classDef data fill:#bbf,stroke:#333,stroke-width:1px;
  classDef external fill:#fbb,stroke:#333,stroke-width:1px;
  
  class AuthGateway,DecoyOrchestrator,DataGenerator,SecurityMonitor,AlertSystem core;
  class FakeDB,RealDB data;
  class User,Authorities,BOA external;
```

[Project Demo Video](https://youtu.be/your-video-link-here)

## �️ System Architecture

```mermaid
graph TD
  %% Main Components
  User([User])
  AuthGateway["Authentication Gateway\n(Password Validation)"]
  DecoyOrchestrator["Decoy Orchestrator\n(Fake Banking Interface)"]
  BOA["Bank of Anthos API"]
  DataGenerator["AI Data Generator\n(Gemini)"]
  SecurityMonitor["Security Monitor\n(Threat Detection)"]
  AlertSystem["Alert System"]
  Authorities([Authorities])
  
  %% Data Stores
  FakeDB[(Fake Financial Data)]
  RealDB[(Real Bank Data)]
  
  %% Flow
  User -->|Login| AuthGateway
  AuthGateway -->|Normal Password| BOA
  AuthGateway -->|Duress Password| DecoyOrchestrator
  DecoyOrchestrator -->|Request Fake Data| DataGenerator
  DataGenerator -->|Store| FakeDB
  BOA -->|Real Data| RealDB
  DecoyOrchestrator -->|Present to User| User
  DecoyOrchestrator -->|Notify| SecurityMonitor
  SecurityMonitor -->|Trigger Alert| AlertSystem
  AlertSystem -->|Silent Notification| Authorities
  
  %% Styling
  classDef core fill:#f9f,stroke:#333,stroke-width:2px;
  classDef data fill:#bbf,stroke:#333,stroke-width:1px;
  classDef external fill:#fbb,stroke:#333,stroke-width:1px;
  
  class AuthGateway,DecoyOrchestrator,DataGenerator,SecurityMonitor,AlertSystem core;
  class FakeDB,RealDB data;
  class User,Authorities,BOA external;
```

## 💡 Inspiration
The inspiration struck during a conversation about banking security vulnerabilities. Traditional fraud prevention focuses on detecting suspicious transactions after they occur, but what happens when someone is physically coerced into making transfers? Stories of ATM robberies and forced banking transactions made me realize we needed a fundamentally different approach, not just detecting threats, but actively protecting users in real-time dangerous situations through intelligent deception.

## 🔍 What it does
DSS creates a "panic mode" for banking applications using AI-powered deception. Users register with two passwords: their regular password for normal banking, and a duress password for emergency situations. When the duress password is entered, the system:

- Instantly switches to a convincing fake banking interface
- Displays AI-generated fake account balances and transaction histories
- Allows "transfers" of fake money to satisfy attackers
- Silently collects evidence and alerts authorities and send to the email, i used local email for this test purposes(mailhog)
- Maintains identical UI/UX so the deception appears authentic

The attacker sees what looks like a real banking session while the user safely escapes with their actual funds untouched.

## 🔧 How we built it
Built on **Google Kubernetes Engine** with a microservices architecture, DSS operates as an intelligent security layer without modifying existing bank of anthos api rather communicating to it viz the mcpclient:

**Core Architecture:**
- **Authentication Gateway**: Dual password validation and user routing
- **Decoy Orchestrator**: Manages fake banking interface and data consistency  
- **Security Monitor**: Real-time threat detection and evidence collection
- **Data Generator**: AI-powered realistic fake financial data creation
- **Alert System**: Multi-channel emergency response coordination

**Key Technologies:**
- **GKE**: Container orchestration and scaling
- **Google Gemini AI**: Intelligent fake data generation with personalized spending patterns
- **Agent Development Kit (ADK)**: Building cooperative AI agents
- **A2A Protocol**: Agent-to-agent communication for coordinated responses
- **Model Context Protocol (MCP)**: Secure API communication with existing banking services
- **Javascript**: Programming language used for the micro backend created and the frontend too

**AI Intelligence:**
The system uses Gemini AI to analyze real user spending patterns and generate mathematically consistent fake financial histories. Each fake transaction, balance, and merchant interaction is crafted to match the user's authentic behavior, making the deception completely believable. And in real application, the transfer might be locked in a kind of pending mode which mock a network issues so that the approach won't be misused/abused for fraudulent activities.

## 🧩 Challenges we ran into
**Data Authenticity**: Creating fake financial data that's convincing required deep analysis of spending psychology. The AI needed to understand not just transaction amounts, but timing patterns, merchant preferences, and seasonal behaviors. So the algorithm was quite buggy on the many instance

**Response Time Consistency**: Ensuring fake banking responses matched real system performance was crucial - any delay could reveal the deception. We optimized caching strategies and AI inference to maintain sub-200ms response times.

**Security Architecture**: Building a system that protects users while maintaining evidence integrity posed complex encryption and audit trail challenges. Every security event needed immutable logging without compromising user safety. 

**Future Fraudulent**: Even Though this can be used wrongly or misunderstood in the future, hence supporting fake transfers and lot of money scam, but a banking operator or merchandise that will go this route, should make sure all dss transfers are in pending state and not successful to avoid story that touches.

**Agent Coordination**: Implementing seamless A2A communication between multiple AI agents required sophisticated message passing and consensus mechanisms to ensure coordinated responses.

## 🏅 Accomplishments that we're proud of
- **Deploying of the Dss cluster on the GKE engine** - After rigorous up and downs, i was able to successfully deploy the Dss application alongside the MCP client to communicate with the existing BOA microservices

- **Gemini AI Smart financial analysis and data generation** - Gemini was able to monitor user financial spending and generate fake data for the purpose of convincing robbers or threat against fake alert transfer

## 📚 What we learned
**AI Personalization Complexity**: Understanding human financial behavior patterns is incredibly nuanced. Simple randomization creates obviously fake data, but AI-driven personalization based on real patterns creates convincing deception.

**Security vs Usability Balance**: The most secure system is useless if people can't use it under stress. Every design decision prioritized user experience during high-stress situations.

**Microservices Orchestration**: Coordinating multiple AI agents across distributed services taught us valuable lessons about event-driven architectures and service mesh communication patterns.

**Ethical Technology Design**: Building deception technology requires careful consideration of use cases, safeguards, and responsible deployment practices.

## 🚀 What's next for Duress Security System (DSS)
**Enhanced AI Capabilities**: Integrate more sophisticated behavioral analysis using advanced ML models to detect duress situations automatically, even without explicit duress password usage.

**Multi-Modal Security**: Expand beyond banking to protect other financial apps, cryptocurrency wallets, and digital payment systems with similar panic mode functionality.

**Biometric Integration**: Add voice stress analysis, typing pattern changes, and other biometric indicators to automatically trigger protection modes.

**Global Emergency Integration**: Build partnerships with international emergency services and law enforcement for coordinated response protocols.

**Open Source Framework**: Develop a standardized duress protection framework that any financial institution can implement, creating an industry-wide safety standard.

**Compliance Certification**: Work toward regulatory approval and security certifications to enable widespread adoption across banking institutions.

**Mobile App Integration**: It will not be used on website, maybe admin dashboard, grafana loggings and alert might still remain web based, more functionalities will stay on the mobile app, hence bringing about more confidence from the user.

The ultimate vision is making DSS a standard security feature in all financial applications, turning a moment of vulnerability into an opportunity for protection and justice.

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

## 💻 Local Testing & Development

### Prerequisites
- Docker and Docker Compose
- Node.js (v18 or higher)
- Git
- A Google Cloud account (for GKE deployment)

### Setup & Run Locally

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/duress-security-system.git
   cd duress-security-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env file with your local settings
   ```

4. **Start the development environment**
   ```bash
   # Start all services with Docker Compose
   docker-compose up -d
   
   # Or start individual components
   docker-compose up -d auth-gateway
   docker-compose up -d decoy-orchestrator
   docker-compose up -d security-monitor
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Admin Dashboard: http://localhost:3001
   - Email Testing (Mailhog): http://localhost:8025

6. **Run tests**
   ```bash
   npm test
   ```

### Testing Features

1. **Normal Mode vs. Duress Mode**
   - Login with normal password: `regular123`
   - Login with duress password: `duress456`
   - Compare the interfaces and functionality

2. **Email Alerts**
   - Trigger duress mode and check Mailhog for alert emails
   - http://localhost:8025

3. **Admin Dashboard**
   - Monitor duress events: http://localhost:3001/events
   - View security logs: http://localhost:3001/logs

## 🚀 Deployment to Google Kubernetes Engine (GKE)

### Prerequisites
- Google Cloud SDK (gcloud CLI)
- kubectl
- A Google Cloud Project with GKE API enabled
- Docker

### Deployment Steps

1. **Set up Google Cloud Environment**
   ```bash
   # Login to Google Cloud
   gcloud auth login
   
   # Set your project
   gcloud config set project YOUR_PROJECT_ID
   
   # Enable required APIs
   gcloud services enable container.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
   ```

2. **Create a GKE Cluster**
   ```bash
   gcloud container clusters create duress-security-cluster \
     --zone us-central1-a \
     --num-nodes 3 \
     --machine-type e2-standard-2
   ```

3. **Create Artifact Registry repository**
   ```bash
   gcloud artifacts repositories create duress-security \
     --repository-format=docker \
     --location=us-central1
   ```

4. **Build and push Docker images**
   ```bash
   # Set location environment variable
   $LOCATION="us-central1"
   
   # Build and push images (example using PowerShell)
   ./Build-Images.ps1
   
   # Alternatively, build images manually
   docker build -f frontend/Dockerfile -t $LOCATION-docker.pkg.dev/$PROJECT_ID/duress-security/frontend:latest .
   docker build -f apps/auth-gateway/Dockerfile -t $LOCATION-docker.pkg.dev/$PROJECT_ID/duress-security/auth-gateway:latest .
   
   # Push images
   docker push $LOCATION-docker.pkg.dev/$PROJECT_ID/duress-security/frontend:latest
   docker push $LOCATION-docker.pkg.dev/$PROJECT_ID/duress-security/auth-gateway:latest
   # Push remaining images similarly
   ```

5. **Deploy to GKE**
   ```bash
   # Get credentials for your cluster
   gcloud container clusters get-credentials duress-security-cluster --zone us-central1-a
   
   # Deploy using script
   ./Deploy-GKE-Hackathon.ps1
   
   # Or manually apply Kubernetes manifests
   kubectl apply -f kubernetes/namespace.yaml
   kubectl apply -f kubernetes/configmap.yaml
   kubectl apply -f kubernetes/secrets.yaml
   kubectl apply -f kubernetes/auth-gateway.yaml
   kubectl apply -f kubernetes/decoy-orchestrator.yaml
   kubectl apply -f kubernetes/frontend.yaml
   # Apply remaining manifests
   ```

6. **Verify deployment**
   ```bash
   kubectl get pods -n duress-security
   kubectl get services -n duress-security
   ```

7. **Access the application**
   ```bash
   # Get the external IP of the frontend service
   kubectl get service frontend -n duress-security
   
   # Access the application at http://<EXTERNAL_IP>
   ```

### Monitoring & Logs

1. **View logs**
   ```bash
   # View logs for a specific pod
   kubectl logs -f <pod-name> -n duress-security
   
   # View logs for a specific container within a pod
   kubectl logs -f <pod-name> -c <container-name> -n duress-security
   ```

2. **Access monitoring dashboards**
   ```bash
   # Port-forward Grafana
   kubectl port-forward svc/grafana 3000:3000 -n monitoring
   # Access at http://localhost:3000
   ```

## 📚 Additional Resources

- [Deployment Status](./DEPLOYMENT-STATUS.md)
- [Security Design Documentation](./docs/security-design.md)
- [API Documentation](./docs/api-docs.md)
- [Contributing Guidelines](./CONTRIBUTING.md)

---

**Built for GKE 10th Birthday Hackathon - Revolutionizing Financial Security with Agentic AI**
