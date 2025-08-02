# /server/Dockerfile

# Use a specific, lightweight Node.js version
FROM node:18-alpine

# Set the working directory in the container
WORKDIR /app

# Copy package.json AND package-lock.json
# This is a key optimization for build speed
COPY package*.json ./

# Install ONLY production dependencies based on your package.json
# This will ignore your new devDependencies section
RUN npm install --only=production

# Copy the rest of your application code into the container
COPY . .

# Expose the port your app will run on. Railway will map this.
EXPOSE 5000

# The command to run your application.
# This uses the entrypoint from your package.json ("main": "index.js")
CMD ["node", "index.js"]