# Production image for FolioCraft.
#   docker build -t foliocraft .
#   docker run -p 3000:3000 --env-file .env -v foliocraft-uploads:/app/uploads foliocraft
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-alpine AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000
COPY --from=build /app ./
RUN mkdir -p uploads .data && chown -R node:node uploads .data
USER node
EXPOSE 3000
# Apply pending migrations, then start the server.
CMD ["sh", "-c", "npm run db:migrate && npm start"]
