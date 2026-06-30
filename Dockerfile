FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./

ENV npm_config_platform=linux
ENV npm_config_arch=x64

RUN npm install

COPY . .

ARG VITE_API_URL=http://localhost:8000/api/
ARG VITE_FILE_URL=http://localhost:8000/
ARG VITE_ENABLE_REVIEWS=false
ARG VITE_FACEBOOK_APP_ID=

ENV VITE_API_URL=$VITE_API_URL
ENV VITE_FILE_URL=$VITE_FILE_URL
ENV VITE_ENABLE_REVIEWS=$VITE_ENABLE_REVIEWS
ENV VITE_FACEBOOK_APP_ID=$VITE_FACEBOOK_APP_ID

RUN npm run build


FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1

USER nginx

CMD ["nginx", "-g", "daemon off; pid /tmp/nginx.pid;"]