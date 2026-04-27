#!/bin/bash

# TaskFlow Setup & Run Script
echo "⚡ Starting TaskFlow Setup..."

# 1. Check for Homebrew, install if missing
if ! command -v brew &> /dev/null; then
    echo "🍺 Homebrew not found. Installing Homebrew..."
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
else
    echo "🍺 Homebrew is already installed."
fi

# 2. Install Node.js
if ! command -v node &> /dev/null; then
    echo "📦 Installing Node.js..."
    brew install node
else
    echo "📦 Node.js is already installed."
fi

# 3. Install Redis
if ! command -v redis-server &> /dev/null; then
    echo "🔴 Installing Redis..."
    brew install redis
else
    echo "🔴 Redis is already installed."
fi

# 4. Install MongoDB
if ! command -v mongod &> /dev/null; then
    echo "🍃 Installing MongoDB..."
    brew tap mongodb/brew
    brew install mongodb-community
else
    echo "🍃 MongoDB is already installed."
fi

# 5. Start DB Services
echo "🚀 Starting MongoDB and Redis services..."
brew services start redis
brew services start mongodb-community

# 6. Install Dependencies
echo "📥 Installing backend dependencies..."
cd server && npm install

echo "📥 Installing frontend dependencies..."
cd ../client && npm install
cd ..

# 7. Start the Application
echo "🔥 Starting the MERN stack..."
# Start backend in the background
cd server
npm run dev &
BACKEND_PID=$!

# Start frontend
cd ../client
npm run dev

# On exit, kill backend
kill $BACKEND_PID
