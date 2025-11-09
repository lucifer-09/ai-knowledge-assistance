# 🚀 Quick Setup Guide

This guide will walk you through setting up the AI Knowledge Assistant step by step.

## ✅ Step 1: Install Prerequisites

### Install Node.js
- Download from https://nodejs.org/ (v18 or higher)
- Verify installation: `node --version`

### Install Redis

**Option A: Docker (Easiest)**
```bash
docker run -d -p 6379:6379 --name redis redis:latest
```

**Option B: Native Installation**

macOS:
```bash
brew install redis
brew services start redis
```

Ubuntu/Debian:
```bash
sudo apt-get update
sudo apt-get install redis-server
sudo systemctl start redis
```

Windows: Use WSL2 or download from https://redis.io/download

**Verify Redis:**
```bash
redis-cli ping
# Should return: PONG
```

### Install Ollama (Recommended)

1. Visit https://ollama.ai/ and download for your OS
2. Install Ollama
3. Pull the Code Llama model:
```bash
ollama pull codellama
```

4. Verify it works:
```bash
ollama run codellama "Write a hello world in Python"
```

## ✅ Step 2: Backend Setup

```bash
# Navigate to backend directory
cd ai-knowledge-assistant/backend

# Install dependencies
npm install

# Copy environment template
cp .env.example.txt .env

# Edit .env file (you can use nano, vim, or any text editor)
nano .env
```

### Configure .env file:

```env
PORT=3001
NODE_ENV=development

# For Ollama (local):
LLM_PROVIDER=ollama
LLM_MODEL=codellama
LLM_BASE_URL=http://localhost:11434

# For OpenAI (alternative):
# LLM_PROVIDER=openai
# LLM_API_KEY=sk-your-api-key-here
# LLM_MODEL=gpt-4

# Redis configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# Embedding model
EMBEDDING_MODEL=Xenova/all-MiniLM-L6-v2

# Rate limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Start the backend:
```bash
npm run dev
```

You should see:
```
🚀 Server running on port 3001
📊 Environment: development
🤖 LLM Provider: ollama
🔴 Redis: localhost:6379
```

## ✅ Step 3: Frontend Setup

Open a **new terminal** window/tab:

```bash
# Navigate to frontend directory
cd ai-knowledge-assistant/frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

You should see:
```
VITE v5.x.x ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

## ✅ Step 4: Test the Application

1. Open your browser and navigate to: http://localhost:5173

2. You should see the AI Knowledge Assistant interface

3. **Test with sample code:**

Paste this Python code:
```python
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)
```

4. Select "Python" as the language

5. Click "⚡ Optimize" button

6. Wait for the AI analysis (may take 10-30 seconds for first run)

7. You should see optimization suggestions!

## 🎯 Test All Features

### Test 1: Explain
```javascript
function calculateSum(arr) {
  return arr.reduce((a, b) => a + b, 0);
}
```
- Language: JavaScript
- Click: 💡 Explain

### Test 2: Find Bugs
```python
def divide(a, b):
    return a / b
```
- Language: Python
- Click: 🐛 Find Bugs

### Test 3: Optimize
```javascript
function containsDuplicate(nums) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] === nums[j]) return true;
    }
  }
  return false;
}
```
- Language: JavaScript
- Click: ⚡ Optimize

## 🔍 Troubleshooting

### Issue: "No response from server"

**Check if backend is running:**
```bash
curl http://localhost:3001/api/health
```

Should return JSON with `"status": "healthy"`

### Issue: "LLM returned empty response"

**For Ollama:**
```bash
# Check if Ollama is running
ollama list

# Test the model directly
ollama run codellama "test"

# Check Ollama service
curl http://localhost:11434/api/tags
```

**For OpenAI/Anthropic:**
- Verify your API key is correct
- Check you have available credits
- Review backend logs for detailed errors

### Issue: Redis connection failed

```bash
# Check Redis is running
redis-cli ping

# If using Docker
docker ps | grep redis

# Restart Redis
# macOS: brew services restart redis
# Linux: sudo systemctl restart redis
# Docker: docker restart redis
```

### Issue: Port already in use

**Change backend port:**
Edit `backend/.env`:
```env
PORT=3002
```

**Change frontend port:**
Edit `frontend/vite.config.js`:
```javascript
server: {
  port: 5174,
  // ...
}
```

### Issue: Module not found errors

```bash
# Backend
cd backend
rm -rf node_modules package-lock.json
npm install

# Frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
```

## 📊 Check System Status

### Backend Health:
```bash
curl http://localhost:3001/api/health
```

### Redis Status:
```bash
redis-cli INFO | grep connected_clients
```

### Ollama Status:
```bash
curl http://localhost:11434/api/tags
```

## 🎉 Success!

If you can analyze code and see results, you're all set! The system will:
- Analyze your code with AI
- Store contexts in Redis
- Retrieve similar previous analyses
- Provide informed recommendations

## 🔄 Daily Usage

```bash
# Terminal 1: Start Redis (if not running as service)
redis-server

# Terminal 2: Start Backend
cd backend && npm run dev

# Terminal 3: Start Frontend
cd frontend && npm run dev
```

## 💡 Tips

1. **First run is slower**: Embedding model downloads on first use (~50MB)
2. **Context builds over time**: More analyses = better recommendations
3. **Clear Redis**: `redis-cli FLUSHDB` to reset memory
4. **View logs**: Backend terminal shows detailed request logs
5. **Network mode**: Use `--host` in Vite to access from other devices

## 📚 Next Steps

- Try different programming languages
- Test with your own code
- Experiment with constraints field
- Check the main README.md for advanced configuration

---

Need help? Check the troubleshooting section or open an issue!

