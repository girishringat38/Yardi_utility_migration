#!/bin/bash

# Function to check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "Docker is not installed, installing..."
    # Install Docker if not installed
    sudo apt-get update
    sudo apt-get install -y docker.io
    sudo systemctl start docker
    sudo systemctl enable docker
    echo "Docker installed successfully."
else
    echo "Docker is installed."
fi

# Function to run Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "Docker Compose is not installed."
    echo "Please install Docker Compose first."
    exit 1
fi

# Run Docker Compose
docker-compose up --build
if [ $? -ne 0 ]; then
    echo "An error occurred while starting Docker containers."
    exit 1
else
    echo "Docker containers are running."
    xdg-open http://localhost:3001 # Opens the URL in the default browser
fi