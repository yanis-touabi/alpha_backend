FROM node:18-alpine

# Create app directory
WORKDIR /usr/src/app

RUN corepack enable

# Copy package.json and package-lock.json
COPY package*.json ./


# Install dependencies
RUN yarn install

COPY . .

# Expose the port the app runs on
EXPOSE 5000

# Wait for the database to be ready before running Prisma migration
RUN yarn prisma generate

# Command to run the app
CMD [ "npm", "run", "dev" ]