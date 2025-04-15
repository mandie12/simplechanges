# Stage 1: Build the application
FROM node:22.13.1 AS builder

# Set working directory
WORKDIR /app

# Copy only package.json and package-lock.json first (leverage Docker layer caching)
COPY package*.json ./

# Install dependencies
RUN npm ci --force

# Copy the rest of the application code
COPY . .

# Running npm tests (This will fail the build if tests fail)
RUN npm run test

# Build the application
RUN npm run build

# Stage 2: Run the application
FROM node:22.13.1-alpine

# CO-529: Update libcrypto3 & libssl3 packages to fix CVE-2024-13176
# CO-537: Update musl & musl-utils packages to fix CVE-2025-26519 in docker image
RUN apk update && apk upgrade libcrypto3 libssl3 musl musl-utils

# Set working directory
WORKDIR /app

# Copy built application from the builder stage
COPY --from=builder /app ./

# Expose the application port
EXPOSE 3000

# Add a health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 CMD curl -f http://localhost:3000 || exit 1

# Start the application
CMD ["npm", "start"]
