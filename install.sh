#!/usr/bin/env bash
# Game Keys Market - Installation Script

set -e

echo "╔════════════════════════════════════════╗"
echo "║  🎮 Game Keys Market - Setup Script   ║"
echo "║  Ready for GitHub & Deployment  🌸   ║"
echo "╚════════════════════════════════════════╝"
echo

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found!"
    echo "📥 Install from: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js: $(node --version)"

# Install dependencies
echo
echo "📦 Installing dependencies..."
cd backend
npm install

echo
echo "✅ Setup complete!"
echo
echo "╔═══════════════════════════════════════════╗"
echo "║  Next Steps:                            ║"
echo "├─────────────────────────────────────────┤"
echo "║  1. npm start (in backend folder)       ║"
echo "║  2. Open: http://localhost:3000         ║"
echo "╚═══════════════════════════════════════════╝"
echo

cd ..