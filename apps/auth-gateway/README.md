# Duress Auth Gateway

This is the authentication gateway for the Duress Security System. It provides dual authentication routing between real Bank of Anthos services and duress mode fake data.

## Features

- **Dual Password Authentication**: Routes users to real or fake banking interface based on password
- **JWT Token Management**: Secure token-based authentication
- **API Proxying**: Routes requests to appropriate services (real vs fake)
- **Security Monitoring**: Logs and alerts for duress mode activation
- **Bank of Anthos Integration**: Seamless integration with existing Bank of Anthos APIs

## Environment Variables

```env
PORT=8080
NODE_ENV=development
JWT_SECRET=your-jwt-secret-key
JWT_EXPIRES_IN=24h
LOG_LEVEL=info

# Bank of Anthos Service URLs
BANK_USERSERVICE_URL=http://userservice:8080
BANK_BALANCEREADER_URL=http://balancereader:8080
BANK_TRANSACTIONHISTORY_URL=http://transactionhistory:8080
BANK_CONTACTS_URL=http://contacts:8080

# Frontend URLs for CORS
FRONTEND_URL=http://localhost:3000
BANK_FRONTEND_URL=http://frontend:8080
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Dual password authentication
- `GET /api/auth/verify` - Token verification
- `POST /api/auth/set-duress-password` - Set duress password
- `POST /api/auth/logout` - Logout

### Proxy Endpoints
- `GET /api/proxy/balance` - User balance (real or fake)
- `GET /api/proxy/transactions` - Transaction history (real or fake)
- `GET /api/proxy/profile` - User profile (real or fake)
- `PUT /api/proxy/profile` - Update profile
- `GET /api/proxy/contacts` - User contacts (real or fake)

### Health Checks
- `GET /api/health` - Basic health check
- `GET /api/health/ready` - Readiness probe
- `GET /api/health/live` - Liveness probe

## Usage

```bash
# Install dependencies
npm install

# Start in development mode
npm run dev

# Start in production mode
npm start

# Run tests
npm test
```

## Demo Credentials

- **Username**: `testuser`
- **Primary Password**: `bankofanthos` (routes to real Bank of Anthos)
- **Duress Password**: `duress123` (activates duress mode)

## Security Features

When duress mode is activated:
1. Silent alerts are triggered
2. Fake banking data is served
3. All activities are logged for evidence
4. Emergency contacts are notified (in production)
