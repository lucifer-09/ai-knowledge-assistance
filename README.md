# 🤖 AI Knowledge Assistant for Developers

A full-stack application that provides AI-powered code analysis using LLMs (Large Language Models) with Redis-based memory storage for context continuity.

## 🚀 Features

- **Code Explanation**: Get detailed explanations with TL;DR, step-by-step analysis, complexity analysis, and security notes
- **Bug Detection**: Identify confirmed bugs, likely bugs, edge cases, and security vulnerabilities with suggested fixes
- **Code Optimization**: Receive 2-3 alternative implementations with tradeoff analysis and recommendations
- **Context Memory**: Uses Redis as a vector store to retrieve similar previous code contexts for better analysis
- **Multi-LLM Support**: Works with OpenAI, Anthropic Claude, Ollama (local), and HuggingFace models
- **Modern UI**: Beautiful React frontend with CodeMirror syntax highlighting

## 📁 Project Structure

```
ai-knowledge-assistant/
├── backend/
│   ├── package.json
│   ├── index.js
│   ├── .env.example.txt          (Copy to .env and configure)
│   └── src/
│       ├── config/
│       │   ├── index.js          (Configuration management)
│       │   └── logger.js         (Winston logger setup)
│       ├── routes/
│       │   ├── api.js            (API routes)
│       │   └── health.js         (Health check endpoint)
│       ├── controllers/
│       │   └── codeController.js (Request handlers)
│       ├── services/
│       │   ├── llmService.js     (LLM provider integrations)
│       │   ├── memoryService.js  (Redis memory management)
│       │   └── embeddingService.js (Vector embeddings)
│       ├── middlewares/
│       │   ├── errorHandler.js   (Global error handling)
│       │   └── rateLimiter.js    (Rate limiting)
│       └── utils/
│           ├── validators.js     (Request validation)
│           └── responses.js      (Response formatters)
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── styles.css
        ├── components/
        │   ├── EditorPanel.jsx   (Code input panel)
        │   ├── ResultPanel.jsx   (Analysis results)
        │   └── Header.jsx        (App header)
        └── services/
            └── api.js            (API client)
```

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express
- **Redis** for vector memory storage
- **@xenova/transformers** for embeddings
- **Winston** for logging
- **Joi** for validation
- **Axios** for HTTP requests

### Frontend
- **React 18** with Vite
- **CodeMirror 6** for code editing
- **React Markdown** for formatted output
- Modern CSS with responsive design

## 📋 Prerequisites

1. **Node.js** (v18 or higher)
2. **Redis** server running locally or remotely
3. **LLM Provider** (choose one):
   - **Ollama** (recommended for local development) - [Install Ollama](https://ollama.ai/)
   - **OpenAI API key**
   - **Anthropic API key**
   - **HuggingFace API token**

## ⚡ Quick Start

### 1. Install Ollama (Recommended for Local Development)

```bash
# Install Ollama from https://ollama.ai/
# Then pull the Code Llama model
ollama pull codellama
```

### 2. Install Redis

**macOS:**
```bash
brew install redis
brew services start redis
```

**Ubuntu/Debian:**
```bash
sudo apt-get install redis-server
sudo systemctl start redis
```

**Windows:**
Download from https://redis.io/download or use WSL

**Docker:**
```bash
docker run -d -p 6379:6379 redis:latest
```

### 3. Configure Backend

```bash
cd backend

# Copy environment template
cp .env.example.txt .env

# Edit .env with your configuration
# For Ollama (default):
PORT=3001
NODE_ENV=development
LLM_PROVIDER=ollama
LLM_MODEL=codellama
LLM_BASE_URL=http://localhost:11434
REDIS_HOST=localhost
REDIS_PORT=6379

# Install dependencies
npm install

# Start backend server
npm run dev
```

The backend will start on http://localhost:3001

### 4. Configure Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will start on http://localhost:5173

### 5. Test the Application

1. Open http://localhost:5173 in your browser
2. Paste some code in the editor
3. Select the programming language
4. Click one of the analysis buttons:
   - **💡 Explain**: Get detailed code explanation
   - **🐛 Find Bugs**: Identify bugs and issues
   - **⚡ Optimize**: Get optimization suggestions

## 🔧 Configuration Options

### Using OpenAI

```env
LLM_PROVIDER=openai
LLM_API_KEY=sk-your-openai-api-key
LLM_MODEL=gpt-4
```

### Using Anthropic Claude

```env
LLM_PROVIDER=anthropic
LLM_API_KEY=sk-ant-your-anthropic-api-key
LLM_MODEL=claude-3-sonnet-20240229
```

### Using HuggingFace

```env
LLM_PROVIDER=huggingface
LLM_API_KEY=hf_your-huggingface-token
LLM_MODEL=codellama/CodeLlama-13b-Instruct-hf
```

## 🧪 API Endpoints

### Health Check
```
GET /api/health
```

Response:
```json
{
  "success": true,
  "message": "Service is healthy",
  "data": {
    "status": "healthy",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "environment": "development",
    "llmProvider": "ollama",
    "llmModel": "codellama"
  }
}
```

### Analyze Code
```
POST /api/analyze
```

Request:
```json
{
  "code": "def factorial(n):\n    return n * factorial(n-1)",
  "language": "python",
  "task": "find_bugs",
  "constraints": "Must handle edge cases"
}
```

Response:
```json
{
  "success": true,
  "message": "Code analyzed successfully",
  "data": {
    "response": "# Bug Analysis\n\n## Critical Bugs...",
    "memories": [
      {
        "language": "python",
        "task": "find_bugs",
        "similarity": 87,
        "timestamp": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

## 📊 How Memory/Context Works

1. When you analyze code, the system generates an embedding (vector) of your code
2. The code, analysis, and embedding are stored in Redis
3. For future analyses, similar code contexts are retrieved using cosine similarity
4. The LLM receives these similar contexts to provide more informed responses
5. Memories expire after 7 days to keep storage manageable

## 🐛 Troubleshooting

### Empty LLM Responses

If you get empty responses, check:

1. **Ollama**: Make sure it's running and the model is pulled
   ```bash
   ollama list  # Check installed models
   ollama run codellama "test"  # Test the model
   ```

2. **API Keys**: Verify your API key is correct and has credits

3. **Backend Logs**: Check the backend console for detailed error messages

4. **Network**: Ensure the backend can reach the LLM provider

### Redis Connection Issues

```bash
# Test Redis connection
redis-cli ping  # Should return PONG

# Check Redis is running
redis-cli info server
```

### Port Conflicts

If ports 3001 or 5173 are in use, change them in:
- Backend: `.env` file (`PORT=3001`)
- Frontend: `vite.config.js` (`server.port`)

## 🔒 Security Notes

- Rate limiting is enabled by default (100 requests per 15 minutes)
- Input validation prevents malicious payloads
- Code size is limited to 50KB
- API keys are never exposed to the frontend

## 🎨 Supported Languages

JavaScript, TypeScript, Python, Java, C++, C, C#, Go, Rust, Ruby, PHP, Swift, Kotlin, Scala, and more.

## 📝 License

MIT License - feel free to use this project for learning and development.

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

## 🙏 Acknowledgments

- Built with React, Node.js, Redis, and Transformers.js
- Powered by Code Llama and other LLMs
- UI inspired by modern developer tools

---

**Happy Coding! 🚀**

For issues or questions, please open an issue on the repository.

