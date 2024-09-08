FROM node:20-slim

# Create and set the working directory
WORKDIR /usr/src/app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install the dependencies
RUN apt-get update -y && apt-get install -y openssl
RUN npm install -g npm@10.8.3
RUN npm install -g nodemon
RUN npm install prisma --save-dev
RUN npm install
ENV DATABASE_URL=postgresql://postgres:root@host.docker.internal:2345/alfa8
# Copy the rest of the application code
COPY . .
RUN npx prisma migrate dev --name dev yes
RUN npx prisma generate
RUN npx prisma generate --schema=prisma_sqlite/schema.prisma 

# RUN npx prisma migrate dev --name dev

# Expose the port the app runs on
EXPOSE 4000

# Command to run the application
CMD ["nodemon", "src/server.js"]
# CMD ["/bin/bash"]




