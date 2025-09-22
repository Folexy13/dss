FROM node:18-alpine

# Install system dependencies
RUN apk add --no-cache wget python3 make g++

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install --only=production

# Copy source code
COPY src/ ./src/

# Create logs directory
RUN mkdir -p logs

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3005/health/live || exit 1

# Expose port
EXPOSE 3005

# Start the application
CMD ["npm", "start"]
