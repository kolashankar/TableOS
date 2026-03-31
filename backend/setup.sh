#!/bin/bash

# TableOS Backend Setup Script

echo "🚀 Setting up TableOS Backend..."

# Start Docker services
echo "📦 Starting PostgreSQL and Redis..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 5

# Initialize database
echo "🗄️  Initializing database..."
python scripts/init_db.py

# Seed initial data
echo "🌱 Seeding database..."
python scripts/seed_data.py

echo "✅ Setup complete!"
echo "🎯 Backend is ready to run: python -m src.main"