# Duress Security System - Frontend

This is the React frontend for the Duress Security System, designed for the GKE 10th Birthday Hackathon. The frontend provides a banking interface with dual-password authentication and AI-powered security features.

## 🏆 Hackathon Features

### Dual Password System
- **Normal Password**: Standard banking interface with real data
- **Duress Password**: Activates enhanced security mode with AI-generated decoy data
- Seamless switching between modes without user indication

### AI-Powered Security
- **Behavioral Biometrics**: Mouse movement and typing pattern analysis
- **Decoy Data Generation**: Realistic fake transactions and balances in duress mode
- **Agent-Based Monitoring**: Integration with Google Gemini AI for threat detection

### Banking Interface
- **Account Dashboard**: Balance overview, recent transactions, quick actions
- **Money Transfer**: Secure transfer system with enhanced validation in duress mode
- **Transaction History**: Comprehensive transaction management with filtering
- **Profile Management**: User settings with security preferences

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Docker and Docker Compose (for full development environment)

### Development Setup

1. **Environment Configuration**
   ```bash
   # Copy environment template
   cp .env.example .env
   
   # Edit .env with your configuration
   # Key variables:
   # - REACT_APP_API_BASE_URL=http://localhost:3001
   # - REACT_APP_GOOGLE_AI_API_KEY=your_key_here
   # - REACT_APP_ENABLE_BIOMETRIC_TRACKING=true
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start Development Server**
   ```bash
   npm start
   ```
   
   The app will open at `http://localhost:3000`

### Full Stack Development

1. **Start All Services**
   ```bash
   # From project root
   docker-compose up -d
   ```

2. **Services Available**
   - Frontend: `http://localhost:3000`
   - Auth Gateway: `http://localhost:3001`
   - Decoy Orchestrator: `http://localhost:3002`
   - PostgreSQL: `localhost:5432`
   - Redis: `localhost:6379`
   - Prometheus: `http://localhost:9090`
   - Grafana: `http://localhost:3010`

## 🏗️ Architecture

### Component Structure
```
src/
├── components/          # Reusable UI components
│   ├── layout/         # Layout components (Header, Sidebar, Footer)
│   └── common/         # Common components (LoadingSpinner, etc.)
├── pages/              # Page components
│   ├── DashboardPage.js    # Account overview and quick actions
│   ├── TransferPage.js     # Money transfer interface
│   ├── TransactionsPage.js # Transaction history and filtering
│   ├── ProfilePage.js      # User profile and security settings
│   ├── LoginPage.js        # Authentication interface
│   └── RegisterPage.js     # Dual password registration
├── contexts/           # React contexts
│   └── AuthContext.js      # Authentication and mode state
├── services/           # API services
│   ├── authService.js      # Authentication API calls
│   └── bankingService.js   # Banking operations API
├── hooks/              # Custom React hooks
└── utils/              # Utility functions
```

### State Management
- **React Context**: Authentication state, user mode (normal/duress)
- **React Query**: API state management and caching
- **React Hook Form**: Form state and validation
- **Local Storage**: Persistent authentication tokens
- **Session Storage**: Temporary session data

### Security Features
- **Biometric Tracking**: Mouse movement and keystroke pattern collection
- **Correlation IDs**: Request tracking for security analysis
- **Session Monitoring**: Automatic session duration tracking
- **Security Event Reporting**: Automatic reporting of suspicious activities

## 🎯 Demo Scenarios

### Normal Mode Demo
1. Register with both normal and duress passwords
2. Login with normal password
3. View real account balance and transactions
4. Perform money transfers with immediate processing
5. Access full banking features

### Duress Mode Demo
1. Login with duress password (triggers automatic mode switch)
2. View AI-generated decoy balance and transactions
3. Perform transfers with enhanced security delays
4. All actions appear normal but trigger backend security protocols
5. Security monitoring active with behavioral analysis

### Key Demo Points
- **Seamless UX**: No visible indication of mode to user
- **AI Integration**: Real-time data generation and behavioral analysis
- **Security Orchestration**: Backend systems coordinate response
- **Realistic Decoys**: Believable fake data maintains illusion

## 🔧 Configuration

### Environment Variables
```bash
# API Configuration
REACT_APP_API_BASE_URL=http://localhost:3001
REACT_APP_AUTH_GATEWAY_URL=http://localhost:3001
REACT_APP_DECOY_ORCHESTRATOR_URL=http://localhost:3002

# AI Integration
REACT_APP_GOOGLE_AI_API_KEY=your_gemini_api_key
REACT_APP_ENABLE_AI_FEATURES=true

# Security Features
REACT_APP_ENABLE_BIOMETRIC_TRACKING=true
REACT_APP_SECURITY_MONITORING=true
REACT_APP_SESSION_TIMEOUT=3600000

# Development
REACT_APP_ENVIRONMENT=development
REACT_APP_DEBUG_MODE=true
REACT_APP_MOCK_API=false
```

### Feature Flags
- `REACT_APP_ENABLE_BIOMETRIC_TRACKING`: Enable mouse/keyboard tracking
- `REACT_APP_ENABLE_AI_FEATURES`: Enable AI-powered features
- `REACT_APP_SECURITY_MONITORING`: Enable security event reporting
- `REACT_APP_DEBUG_MODE`: Show demo information and debug panels

## 🧪 Testing

### Unit Tests
```bash
npm test
```

### Integration Tests
```bash
npm run test:integration
```

### E2E Tests (with Cypress)
```bash
npm run cypress:open
```

### Test Coverage
```bash
npm run test:coverage
```

## 📦 Build & Deploy

### Production Build
```bash
npm run build
```

### Docker Build
```bash
docker build -t duress-frontend .
```

### Kubernetes Deployment
```bash
kubectl apply -f k8s/
```

## 🔍 Monitoring & Debugging

### Development Tools
- React Developer Tools
- Redux DevTools (if needed)
- Network tab for API monitoring
- Console logs for biometric data

### Production Monitoring
- Error boundaries for graceful error handling
- Performance monitoring with Web Vitals
- Security event logging
- User behavior analytics

## 🎨 Styling

### Design System
- **Tailwind CSS**: Utility-first CSS framework
- **Styled Components**: Component-scoped styling
- **Lucide React**: Consistent iconography
- **Responsive Design**: Mobile-first approach

### Color Scheme
- Primary: Blue tones for trust and security
- Success: Green for positive actions
- Warning: Orange for duress mode indicators
- Error: Red for alerts and errors
- Neutral: Gray scale for content

## 🚀 Performance

### Optimization Strategies
- **Code Splitting**: Route-based lazy loading
- **Image Optimization**: Lazy loading and responsive images
- **API Caching**: React Query for intelligent caching
- **Bundle Analysis**: Webpack Bundle Analyzer
- **Service Worker**: Offline capabilities (optional)

### Performance Targets
- First Contentful Paint: < 1.5s
- Largest Contentful Paint: < 2.5s
- Cumulative Layout Shift: < 0.1
- First Input Delay: < 100ms

## 🔐 Security Considerations

### Client-Side Security
- **Input Validation**: Client-side validation with server-side verification
- **XSS Prevention**: Sanitized user inputs and CSP headers
- **Token Management**: Secure storage and automatic refresh
- **HTTPS Only**: Production deployment requires HTTPS

### Data Protection
- **Sensitive Data**: No sensitive banking data stored client-side
- **Biometric Data**: Encrypted before transmission
- **Session Security**: Automatic timeout and secure cookies
- **Privacy**: User consent for data collection

## 📄 License

This project is developed for the GKE 10th Birthday Hackathon and is intended for demonstration purposes.

## 🤝 Contributing

This is a hackathon project. For questions or suggestions:
1. Check existing issues
2. Create detailed bug reports
3. Follow coding standards
4. Include tests for new features

## 📞 Support

For hackathon-related questions:
- Check the demo documentation
- Review the API documentation
- Test with the provided environment
- Contact the development team

---

**🏆 GKE 10th Birthday Hackathon Project**
*Demonstrating AI-powered security with Google Cloud technologies*
