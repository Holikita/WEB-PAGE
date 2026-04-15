# Game Keys Market - Docker Configuration

FROM node:18-alpine

WORKDIR /app

# Copy backend files
COPY backend/package*.json ./backend/
RUN cd backend && npm install --production

# Copy server files
COPY backend/server.js ./backend/

# Copy frontend files
COPY frontend/ ./frontend/

# Copy database directory
COPY database/ ./database/

WORKDIR /app/backend

EXPOSE 3000

ENV NODE_ENV=production
ENV PORT=3000

CMD ["node", "server.js"]