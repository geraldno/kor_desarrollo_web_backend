FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
# fotos: se incluyen las que están en kor-backend/uploads al construir la imagen
# (en Kubernetes / docker compose se monta además un volumen persistente en esta ruta)
RUN mkdir -p /app/uploads
COPY --from=build /app/uploads/ /app/uploads/
EXPOSE 3000
CMD ["node", "dist/main"]
