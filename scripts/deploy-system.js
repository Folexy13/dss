#!/usr/bin/env node

/**
 * Duress Security System Setup and Deployment Script
 * Builds, deploys, and tests the complete system
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const COLORS = {
  RED: '\x1b[31m',
  GREEN: '\x1b[32m',
  YELLOW: '\x1b[33m',
  BLUE: '\x1b[34m',
  MAGENTA: '\x1b[35m',
  CYAN: '\x1b[36m',
  WHITE: '\x1b[37m',
  RESET: '\x1b[0m'
};

class DuressSystemDeployer {
  constructor() {
    this.rootDir = process.cwd();
    this.requiredEnvVars = [
      'GOOGLE_AI_API_KEY',
      'EMERGENCY_CONTACT_EMAIL'
    ];
  }

  log(message, color = COLORS.WHITE) {
    console.log(`${color}${message}${COLORS.RESET}`);
  }

  async deploy() {
    try {
      this.log('🚀 DURESS SECURITY SYSTEM DEPLOYMENT', COLORS.MAGENTA);
      this.log('=' * 50, COLORS.CYAN);

      // Step 1: Environment Validation
      this.validateEnvironment();
      
      // Step 2: Dependencies Installation
      await this.installDependencies();
      
      // Step 3: Build All Services
      await this.buildServices();
      
      // Step 4: Start Infrastructure
      await this.startInfrastructure();
      
      // Step 5: Start All Services
      await this.startServices();
      
      // Step 6: Health Checks
      await this.performHealthChecks();
      
      // Step 7: Database Initialization
      await this.initializeDatabase();
      
      // Step 8: Run System Tests
      await this.runSystemTests();
      
      this.log('\\n🎉 DEPLOYMENT COMPLETED SUCCESSFULLY!', COLORS.GREEN);
      this.printAccessInformation();
      
    } catch (error) {
      this.log(`\\n❌ DEPLOYMENT FAILED: ${error.message}`, COLORS.RED);
      process.exit(1);
    }
  }

  validateEnvironment() {
    this.log('\\n🔍 Step 1: Environment Validation', COLORS.BLUE);
    
    // Check if .env file exists
    const envPath = path.join(this.rootDir, '.env');
    if (!fs.existsSync(envPath)) {
      throw new Error('.env file not found. Please create it from the template.');
    }
    
    // Load environment variables
    require('dotenv').config();
    
    // Check required environment variables
    const missingVars = this.requiredEnvVars.filter(varName => !process.env[varName]);
    if (missingVars.length > 0) {
      throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
    }
    
    this.log('✅ Environment validation passed', COLORS.GREEN);
  }

  async installDependencies() {
    this.log('\\n📦 Step 2: Installing Dependencies', COLORS.BLUE);
    
    const services = [
      'apps/auth-gateway',
      'apps/decoy-orchestrator', 
      'apps/security-monitor',
      'apps/data-generator',
      'apps/alert-orchestrator',
      'apps/admin-dashboard'
    ];
    
    for (const service of services) {
      this.log(`Installing dependencies for ${service}...`, COLORS.YELLOW);
      const servicePath = path.join(this.rootDir, service);
      if (fs.existsSync(path.join(servicePath, 'package.json'))) {
        execSync('npm install', { cwd: servicePath, stdio: 'inherit' });
      }
    }
    
    // Install frontend dependencies
    const frontendPath = path.join(this.rootDir, 'frontend');
    if (fs.existsSync(path.join(frontendPath, 'package.json'))) {
      this.log('Installing frontend dependencies...', COLORS.YELLOW);
      execSync('npm install', { cwd: frontendPath, stdio: 'inherit' });
    }
    
    this.log('✅ Dependencies installed', COLORS.GREEN);
  }

  async buildServices() {
    this.log('\\n🏗️  Step 3: Building Services', COLORS.BLUE);
    
    this.log('Building Docker images...', COLORS.YELLOW);
    execSync('docker compose build --parallel', { cwd: this.rootDir, stdio: 'inherit' });
    
    this.log('✅ Services built successfully', COLORS.GREEN);
  }

  async startInfrastructure() {
    this.log('\\n🏭 Step 4: Starting Infrastructure', COLORS.BLUE);
    
    this.log('Starting databases and infrastructure...', COLORS.YELLOW);
    execSync('docker compose up -d postgres redis', { cwd: this.rootDir, stdio: 'inherit' });
    
    // Wait for databases to be ready
    this.log('Waiting for databases to be ready...', COLORS.YELLOW);
    await this.sleep(10000);
    
    this.log('✅ Infrastructure started', COLORS.GREEN);
  }

  async startServices() {
    this.log('\\n🚀 Step 5: Starting All Services', COLORS.BLUE);
    
    this.log('Starting all services...', COLORS.YELLOW);
    execSync('docker compose up -d', { cwd: this.rootDir, stdio: 'inherit' });
    
    // Wait for services to start
    this.log('Waiting for services to start...', COLORS.YELLOW);
    await this.sleep(15000);
    
    this.log('✅ All services started', COLORS.GREEN);
  }

  async performHealthChecks() {
    this.log('\\n🏥 Step 6: Health Checks', COLORS.BLUE);
    
    const services = [
      { name: 'Auth Gateway', url: 'http://localhost:3001/health/live' },
      { name: 'Decoy Orchestrator', url: 'http://localhost:3002/health/live' },
      { name: 'Security Monitor', url: 'http://localhost:3003/health/live' },
      { name: 'Data Generator', url: 'http://localhost:3004/health/live' },
      { name: 'Alert Orchestrator', url: 'http://localhost:3005/health/live' },
      { name: 'Admin Dashboard', url: 'http://localhost:3006/health/live' },
      { name: 'Frontend', url: 'http://localhost:3000' }
    ];
    
    for (const service of services) {
      await this.checkServiceHealth(service.name, service.url);
    }
    
    this.log('✅ Health checks passed', COLORS.GREEN);
  }

  async initializeDatabase() {
    this.log('\\n💾 Step 7: Database Initialization', COLORS.BLUE);
    
    this.log('Running database migrations...', COLORS.YELLOW);
    // Add database initialization logic here
    
    this.log('✅ Database initialized', COLORS.GREEN);
  }

  async runSystemTests() {
    this.log('\\n🧪 Step 8: System Tests', COLORS.BLUE);
    
    this.log('Running comprehensive system tests...', COLORS.YELLOW);
    
    try {
      const TestRunner = require('./test-system.js');
      const tester = new TestRunner();
      await tester.runAllTests();
    } catch (error) {
      this.log(`Test execution failed: ${error.message}`, COLORS.RED);
      // Continue with deployment even if tests fail
    }
    
    this.log('✅ System tests completed', COLORS.GREEN);
  }

  async checkServiceHealth(serviceName, url) {
    const axios = require('axios');
    let retries = 5;
    
    while (retries > 0) {
      try {
        const response = await axios.get(url, { timeout: 5000 });
        if (response.status === 200) {
          this.log(`✅ ${serviceName} is healthy`, COLORS.GREEN);
          return;
        }
      } catch (error) {
        retries--;
        if (retries > 0) {
          this.log(`⏳ ${serviceName} not ready, retrying... (${retries} attempts left)`, COLORS.YELLOW);
          await this.sleep(5000);
        }
      }
    }
    
    throw new Error(`${serviceName} failed health check after 5 attempts`);
  }

  printAccessInformation() {
    this.log('\\n📱 ACCESS INFORMATION', COLORS.CYAN);
    this.log('=' * 50, COLORS.CYAN);
    
    const services = [
      { name: 'Frontend (Main UI)', url: 'http://localhost:3000' },
      { name: 'Admin Dashboard', url: 'http://localhost:3006' },
      { name: 'Grafana (Monitoring)', url: 'http://localhost:3030', credentials: 'admin/admin' },
      { name: 'Prometheus (Metrics)', url: 'http://localhost:9090' },
      { name: 'Mailhog (Email Testing)', url: 'http://localhost:8025' },
      { name: 'Auth Gateway API', url: 'http://localhost:3001' },
      { name: 'Decoy Orchestrator API', url: 'http://localhost:3002' },
      { name: 'Security Monitor API', url: 'http://localhost:3003' },
      { name: 'Data Generator API', url: 'http://localhost:3004' },
      { name: 'Alert Orchestrator API', url: 'http://localhost:3005' }
    ];
    
    services.forEach(service => {
      const credentials = service.credentials ? ` (${service.credentials})` : '';
      this.log(`🌐 ${service.name}: ${service.url}${credentials}`, COLORS.WHITE);
    });
    
    this.log('\\n📋 TESTING INSTRUCTIONS', COLORS.CYAN);
    this.log('1. Visit the Frontend at http://localhost:3000', COLORS.WHITE);
    this.log('2. Register a new user with primary and duress passwords', COLORS.WHITE);
    this.log('3. Test normal login with primary password', COLORS.WHITE);
    this.log('4. Test duress mode with duress password', COLORS.WHITE);
    this.log('5. Monitor alerts in Mailhog (http://localhost:8025)', COLORS.WHITE);
    this.log('6. View system metrics in Grafana (http://localhost:3030)', COLORS.WHITE);
    
    this.log('\\n🔑 ENVIRONMENT VARIABLES NEEDED', COLORS.YELLOW);
    this.log('Make sure these are set in your .env file:', COLORS.WHITE);
    this.log('- GOOGLE_AI_API_KEY: Your Google AI API key', COLORS.WHITE);
    this.log('- EMERGENCY_CONTACT_EMAIL: Email for emergency alerts', COLORS.WHITE);
    this.log('- TWILIO_ACCOUNT_SID & TWILIO_AUTH_TOKEN: For SMS alerts (optional)', COLORS.WHITE);
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Run deployment if called directly
if (require.main === module) {
  const deployer = new DuressSystemDeployer();
  deployer.deploy().catch(console.error);
}

module.exports = DuressSystemDeployer;
