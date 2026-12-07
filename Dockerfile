FROM node:22-alpine AS base
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
ENV DATABASE_URL="file:./dev.db"
RUN npx prisma generate && npx prisma db push && npm run build

EXPOSE 3000
ENV NODE_ENV=production
CMD ["npm", "run", "start"]
