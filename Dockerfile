# Dockerfile untuk Wabot v2.0.0
FROM node:20-alpine

# Install dependencies sistem untuk sharp, canvas, python3
RUN apk add --no-cache \
  python3 \
  py3-pip \
  build-base \
  cairo-dev \
  pango-dev \
  libjpeg-turbo-dev \
  giflib-dev \
  librsvg-dev

WORKDIR /app

# Salin file konfigurasi dulu untuk layer cache
COPY package.json package-lock.json* ./

# Install npm dependencies
RUN npm install

# Salin semua file proyek
COPY . .

# Buat direktori yang diperlukan
RUN mkdir -p auth_info session database.json

# Expose port API
EXPOSE 3000 3001

# Environment default (di-override oleh .env atau docker-compose)
ENV PORT=3000
ENV HEALTH_PORT=3001
ENV ALLOWED_ORIGIN=*
ENV NODE_ENV=production

# Jalankan aplikasi
CMD ["node", "index.js"]
