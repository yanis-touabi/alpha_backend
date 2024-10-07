FROM node:20-slim

# Create and set the working directory
WORKDIR /usr/src/app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install the dependencies
ENV DATABASE_URL=postgresql://postgres:root@host.docker.internal:2345/alfa8
RUN apt-get update -y && apt-get install -y openssl
RUN npm install -g npm@latest
RUN npm install -g nodemon

# Copy the rest of the application code
COPY . .


# RUN npm install prisma --save-dev yes
RUN npm install
RUN npm run prisma:generate && npm run prisma:generate:sqlite

# Expose the port the app runs on
EXPOSE 4000

# Command to run the application
CMD ["nodemon", "src/server.js"]
# CMD ["/bin/sh"]
# ENTRYPOINT [ "/bin/sh" ]




