# --- Build ---
FROM node:18-alpine AS build
WORKDIR /app

COPY package*.json ./
# --ignore-scripts : le script "prepare" lance husky, inutile (et sans .git) dans l'image
RUN npm install --no-audit --no-fund --ignore-scripts

COPY . .

# Les variables VITE_* sont figées dans le bundle au moment du build
ARG VITE_BACK_API_URL
ARG VITE_AUTH_API_URL
ENV VITE_BACK_API_URL=$VITE_BACK_API_URL \
    VITE_AUTH_API_URL=$VITE_AUTH_API_URL

RUN npm run build

# --- Serveur statique ---
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
