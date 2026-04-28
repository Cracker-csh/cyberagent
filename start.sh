#!/bin/bash

# CyberAgent Startup Script

echo "🚀 Starting CyberAgent..."

# Check if Docker is running
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check for API key
if [ -z "$ANTHROPIC_API_KEY" ]; then
    echo "⚠️  ANTHROPIC_API_KEY not set. Using placeholder value."
    echo "Please set your API key: export ANTHROPIC_API_KEY=your_key_here"
    export ANTHROPIC_API_KEY="dev-key-placeholder"
fi

# Start services
echo "📦 Starting Docker containers..."
docker-compose up -d

# Wait for services to be healthy
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check service health
echo "🔍 Checking service health..."
docker-compose ps

echo ""
echo "✅ CyberAgent is running!"
echo ""
echo "📍 URLs:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:8000"
echo "   API Docs: http://localhost:8000/docs"
echo ""
echo "🔐 Default Credentials:"
echo "   Register or login at http://localhost:3000"
echo ""
echo "⚠️  Remember: Only test systems you own or have permission to test!"
echo ""
echo "To stop: docker-compose down"
