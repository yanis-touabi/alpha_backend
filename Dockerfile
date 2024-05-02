FROM node:20-alpine

# Create app directory
WORKDIR /usr/src/app

RUN corepack enable

# Copy package.json and package-lock.json
COPY package*.json ./


# Install dependencies
RUN pnpm install

COPY . .

# Expose the port the app runs on
EXPOSE 4000

# Wait for the database to be ready before running Prisma migration
RUN pnpm prisma migrate dev
RUN pnpm prisma generate --schema=./prisma_sqlite/schema.prisma

# Command to run the app
CMD [ "pnpm", "run", "dev" ]