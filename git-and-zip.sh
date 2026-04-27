#!/bin/bash

echo "⚡ Initializing Git repository..."
cd ~/Desktop/mern

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install it first."
    exit 1
fi

git init
git add .
git commit -m "Initial commit: MERN TaskFlow platform"
echo "✅ Git repository initialized and code committed!"

echo "📦 Creating zip file..."
cd ~/Desktop
zip -r mern-taskflow.zip mern -x "mern/server/node_modules/*" -x "mern/client/node_modules/*" -x "mern/.git/*"

echo "✅ All done! 'mern-taskflow.zip' is now on your Desktop."
