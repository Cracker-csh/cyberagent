# CyberAgent

CyberAgent is an AI-powered cybersecurity assistant that combines Claude AI's reasoning with Kali Linux tools to help security professionals identify vulnerabilities, run security assessments, and generate professional penetration testing reports.

## Features

- 🤖 **AI Chat Interface** - Conversational cybersecurity assistant powered by Claude 3.5 Sonnet
- 🛠️ **Kali Linux Tool Integration** - Run nmap, sqlmap, nikto, gobuster, whois, and dig through the UI
- 📚 **Knowledge Base RAG** - Vector-based retrieval of cybersecurity knowledge (OWASP Top 10, CVEs, etc.)
- 📄 **PDF Report Generator** - Professional penetration testing reports with ReportLab
- 🔐 **User Authentication** - JWT-based auth with bcrypt password hashing
- 🗄️ **PostgreSQL Database** - Persistent storage for users, sessions, and reports
- 🎨 **Dark Theme UI** - Hacker-inspired interface with Tailwind CSS
- 🐳 **Docker Deployment** - Full stack containerization with Docker Compose

## Tech Stack

**Frontend:**
- React 18 + Vite
- Tailwind CSS
- Axios + React Router
- React Markdown + Syntax Highlighter

**Backend:**
- FastAPI + Uvicorn
- SQLAlchemy ORM
- Anthropic Claude API
- LangChain + ChromaDB (RAG)
- ReportLab (PDF Generation)

**Infrastructure:**
- PostgreSQL Database
- ChromaDB Vector Store
- Docker + Docker Compose

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Anthropic API Key (get one at https://console.anthropic.com)

### 1. Clone & Configure

```bash
cd cyberagent
# Update environment variables
export ANTHROPIC_API_KEY="your-api-key-here"
```

### 2. Start Services

```bash
docker-compose up -d
```

This will:
- Start PostgreSQL on port 5432
- Start ChromaDB on port 8001
- Start FastAPI backend on port 8000
- Start React frontend on port 3000

### 3. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## User Guide

### Registration & Login

1. Visit http://localhost:3000
2. Click "Register" to create a new account
3. Use your email and password to login

### Chat Interface

1. Create a new chat session
2. Ask questions about:
   - Cybersecurity concepts
   - Vulnerability assessment
   - Penetration testing methodology
   - Security tools usage
   - OWASP Top 10
   - CVE analysis
   - And more!

### Running Security Tools

1. Click "Run Tool" in the chat interface
2. Select a tool (nmap, nikto, sqlmap, etc.)
3. Enter target and parameters
4. **⚠️ DISCLAIMER: Only test systems you own or have explicit written permission to test**

### Generating Reports

1. Click "Generate Report"
2. Enter report title and target
3. Download the PDF for your records

## API Endpoints

### Authentication

- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and get JWT token
- `GET /auth/me` - Get current user info

### Chat

- `POST /chat/session` - Create new chat session
- `GET /chat/sessions` - List user sessions
- `POST /chat/message/{session_id}` - Send message (streaming)
- `GET /chat/history/{session_id}` - Get chat history
- `DELETE /chat/session/{session_id}` - Delete session

### Tools

- `GET /tools/list` - List available tools
- `GET /tools/info/{tool_name}` - Get tool details
- `POST /tools/run` - Execute a tool

### Reports

- `POST /reports/generate` - Generate PDF report
- `GET /reports/list` - List user reports
- `GET /reports/download/{report_id}` - Download PDF
- `DELETE /reports/delete/{report_id}` - Delete report

## Project Structure

```
cyberagent/
├── backend/
│   ├── main.py              # FastAPI app
│   ├── requirements.txt      # Python dependencies
│   ├── .env                  # Environment variables
│   ├── auth/                 # Authentication module
│   ├── agent/                # AI agent & tools
│   ├── database/             # ORM models
│   ├── reports/              # Report generation
│   └── routers/              # API endpoints
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Main app
│   │   ├── pages/           # Page components
│   │   ├── components/      # UI components
│   │   └── utils/           # API client
│   ├── package.json
│   └── tailwind.config.js
├── docker-compose.yml       # Docker services
├── Dockerfile.backend       # Backend image
├── Dockerfile.frontend      # Frontend image
└── README.md               # This file
```

## Environment Variables

### Backend (.env)

```
ANTHROPIC_API_KEY=your_api_key_here
DATABASE_URL=postgresql://cyberagent:password123@postgres:5432/cyberagent
JWT_SECRET=your_super_secret_key_change_this_in_production
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24
CHROMA_HOST=chromadb
CHROMA_PORT=8001
ALLOWED_ORIGINS=http://localhost:3000,http://frontend:3000
```

## Important Notes

⚠️ **Legal & Ethical Disclaimer**

- **ONLY** test systems you own or have explicit written permission to test
- Unauthorized security testing is illegal under computer fraud laws in most jurisdictions
- CyberAgent is for educational purposes and authorized testing only
- Users are responsible for compliance with local laws and ethical guidelines
- Always respect the rights and privacy of others

## Development

### Backend Development

```bash
cd backend
pip install -r requirements.txt
export ANTHROPIC_API_KEY=your_key
python main.py
```

### Frontend Development

```bash
cd frontend
npm install
npm run dev
```

## Troubleshooting

### PostgreSQL Connection Error
- Ensure postgres container is running: `docker-compose ps`
- Check DATABASE_URL environment variable
- Wait for postgres to be healthy: `docker-compose logs postgres`

### ChromaDB Not Connecting
- Ensure chromadb service is running
- Check CHROMA_HOST and CHROMA_PORT
- Try restarting: `docker-compose restart chromadb`

### API Errors
- Check backend logs: `docker-compose logs backend`
- Verify ANTHROPIC_API_KEY is set
- Ensure JWT_SECRET is configured

### Frontend Not Loading
- Check frontend logs: `docker-compose logs frontend`
- Clear browser cache
- Ensure backend is running and accessible

## Running Tests

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm test
```

## Production Deployment

For production deployment:

1. Update `JWT_SECRET` to a strong random value
2. Set `ENVIRONMENT=production`
3. Use a production PostgreSQL database
4. Configure proper CORS origins
5. Enable HTTPS/SSL
6. Set up proper logging and monitoring
7. Use a production container registry
8. Implement rate limiting and request validation

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is provided as-is for educational and authorized security testing purposes.

## Support

For issues, questions, or feature requests, please open a GitHub issue.

## Disclaimer

CyberAgent and its creators assume no responsibility for misuse or damage caused by this tool. Users are solely responsible for ensuring they have proper authorization before conducting any security testing.

---

**Remember: Great power comes with great responsibility.** 🔐
