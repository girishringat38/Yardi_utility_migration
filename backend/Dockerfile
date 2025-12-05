# Use the official Node.js image
FROM node:latest

# Set working directory
WORKDIR /app/backend

# Copy package.json and package-lock.json
COPY backend/package*.json ./

# Install dependencies
RUN npm install

# Copy backend source code
COPY backend .

# Expose port
EXPOSE 3000

# Command to run the backend server
CMD ["node", "src/app.js"]
