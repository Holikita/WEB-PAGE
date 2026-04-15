#!/bin/bash

# Game Keys Market - One-Click Starter

echo "==========================================="
echo "  Game Keys Market 🎮🌸"
echo "  Starting Application..."
echo "==========================================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js not found!"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "✓ Node.js found: $(node --version)"

echo ""
echo "Checking if dependencies are installed..."
if [ ! -d "backend/node_modules" ]; then
    echo "Installing dependencies (this may take a few minutes)..."
    cd backend
    npm install
    cd ..
    echo "✓ Dependencies installed"
else
    echo "✓ Dependencies already installed"
fi

echo ""
echo "Starting Server..."
echo "Server will run on: http://localhost:3000"
echo "Frontend: Open frontend/index.html in browser"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

cd backend
node server.js