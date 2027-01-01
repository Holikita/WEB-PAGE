FROM node:22-bookworm-slim

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY backend/server.js ./backend/
COPY database/schema.sql ./database/
COPY frontend/ ./frontend/

ENV NODE_ENV=production PORT=3000 DATABASE_PATH=/app/data/gamekeys.db
RUN mkdir -p /app/data && chown node:node /app/data
VOLUME /app/data
USER node

EXPOSE 3000
CMD ["npm", "start"]
