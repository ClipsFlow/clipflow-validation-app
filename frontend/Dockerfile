# syntax=docker/dockerfile:1
#
# ClipFlow — frontend (CF-099). O bundle estático atrás do nginx, que repassa /api e
# /oauth ao gateway: a aplicação fica numa origem só, como no CloudFront.
#
#   docker build -t clipflow/frontend frontend

FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.29-alpine AS final
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/clipflow-frontend/browser /usr/share/nginx/html
ENV GATEWAY_URL=http://gateway:8080     NGINX_ENVSUBST_FILTER=GATEWAY_URL
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --retries=5 CMD ["wget", "-qO-", "http://127.0.0.1:8080/healthz"]
