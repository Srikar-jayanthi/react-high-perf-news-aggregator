# --- Build Stage ---
FROM node:22-alpine AS builder
WORKDIR /app

# Copy package descriptors
COPY package*.json ./

# Install all dependencies
RUN npm ci

# Copy all source files
COPY . .

# Compile optimized bundle
RUN npm run build

# --- Production Stage ---
FROM node:22-alpine
WORKDIR /app

# Set environment
ENV NODE_ENV=production
ENV PORT=3000

# Copy compiled assets and server script from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.js ./server.js

# Expose port (documented, overridden by docker-compose port binding)
EXPOSE 3000

# Health check configuration (using curl in alpine)
# Alpine doesn't have curl by default, let's install it or use node to perform the healthcheck!
# Yes, we can use a native Node healthcheck script or install curl. Installing curl is simple.
RUN apk add --no-cache curl

# Start production server
CMD ["node", "server.js"]
