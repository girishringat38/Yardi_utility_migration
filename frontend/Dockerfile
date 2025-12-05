# Use the official Node.js image with Yarn
FROM node:latest

# Set working directory
WORKDIR /app/frontend

# Copy package.json and package-lock.json
COPY frontend/package*.json ./

# Install dependencies
RUN npm install

# Copy frontend source code
COPY frontend .

# Expose port (if needed, Next.js usually runs on port 3000)
EXPOSE 3001

# Command to run the frontend server
CMD ["npm", "run", "dev"]
