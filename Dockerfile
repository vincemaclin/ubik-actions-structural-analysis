# Build stage
FROM node:20-alpine AS builder

WORKDIR /build

# Copy package files
COPY package.json tsconfig.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY src ./src

# Build TypeScript
RUN npm run build

# Runtime stage
FROM node:20-alpine

WORKDIR /app

# Copy built files
COPY --from=builder /build/dist ./dist
COPY --from=builder /build/package.json ./

# Create /ubik directory for inputs/outputs
RUN mkdir -p /ubik

# Run the model
CMD ["node", "dist/index.js"]
