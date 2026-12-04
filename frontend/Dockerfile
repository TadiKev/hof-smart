# frontend/Dockerfile
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package manifests first for caching
COPY package*.json ./

# Use npm ci for reproducible installs (ensure package-lock.json present)
RUN npm ci --silent

# Copy the rest of the frontend files
COPY . .

# Vite dev server port (docker-compose maps 5173:5173)
EXPOSE 5173

# Default command (docker-compose overrides command with ["npm","run","dev"])
CMD ["npm", "run", "dev"]
