# ---- Build Stage ----
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files first (better layer caching)
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# ---- Development Stage ----
FROM node:20-alpine AS dev

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5000

# Use nodemon for hot-reloading in development
CMD ["npx", "nodemon", "src/index.js"]
