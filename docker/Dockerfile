FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./
COPY apps/api/package*.json ./apps/api/
COPY apps/web/package*.json ./apps/web/
COPY packages/shared/package*.json ./packages/shared/
COPY packages/config/package*.json ./packages/config/
RUN npm install
COPY . .
RUN cd apps/api && npx prisma generate

FROM node:20-alpine AS api
WORKDIR /app
COPY --from=base /app .
RUN cd apps/api && npm run build
EXPOSE 4000
CMD ["node", "apps/api/dist/index.js"]

FROM node:20-alpine AS web
WORKDIR /app
COPY --from=base /app .
RUN cd apps/web && npm run build
FROM nginx:alpine
COPY --from=web /app/apps/web/dist /usr/share/nginx/html
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
