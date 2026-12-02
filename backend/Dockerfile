# Packages the API into a container image. Used in stage 5 (ECR + ECS).
FROM node:20-alpine

WORKDIR /app

# Copy package files first and install. Docker caches this layer, so later
# builds skip "npm install" when only your code changed.
COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src

# Do not run as root inside the container.
USER node

ENV PORT=4000
EXPOSE 4000

CMD ["node", "src/index.js"]
