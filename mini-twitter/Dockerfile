ARG NODE_VERSION=22.21.0
FROM node:${NODE_VERSION}-alpine

ENV NODE_ENV=production
WORKDIR /usr/src/app

# Install dependencies first, so this layer is cached until package.json changes
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Run the app as a non-root user
USER node

COPY . .

EXPOSE 5000
CMD ["node", "server.js"]
