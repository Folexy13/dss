# Auth Gateway Service - Duress Security System (DSS)
# Multi-stage Docker build for production optimization

# Development stage
FROM node:18-alpine AS development
WORKDIR /app
COPY package*.json ./
RUN npm install --only=development
COPY . .
EXPOSE 8080
CMD ["npm", "run", "dev"]

# Build stage  
FROM node:18-alpine AS build
RUN apk add --no-cache python3 make g++
WORKDIR /app
COPY package*.json ./
RUN npm install --only=production

# Production stage
FROM node:18-alpine AS production

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs
RUN adduser -S authgateway -u 1001

WORKDIR /app

# Copy node_modules from build stage
COPY --from=build /app/node_modules ./node_modules

# Copy application code
COPY --chown=authgateway:nodejs . .

# Create logs directory
RUN mkdir -p logs && chown authgateway:nodejs logs

# Security: Update packages (npm comes with Node.js, don't remove it)
RUN apk update && apk upgrade && rm -rf /var/cache/apk/*

# Switch to non-root user
USER authgateway

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:8080/api/health/live', (res) => { \
    process.exit(res.statusCode === 200 ? 0 : 1) \
  }).on('error', () => process.exit(1))"

# Expose port
EXPOSE 8080

# Start the application  
CMD ["npm", "start"]
