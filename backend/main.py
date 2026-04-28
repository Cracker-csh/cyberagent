"""
CyberAgent - AI-Powered Cybersecurity Assistant
FastAPI backend server
"""
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from dotenv import load_dotenv
import os
import logging

# Import routers
from routers import auth, chat, tools, reports
from database.db import init_db

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan management
    Startup and shutdown events
    """
    # Startup
    logger.info("Starting CyberAgent Backend...")
    init_db()
    logger.info("[OK] Database initialized")
    
    yield
    
    # Shutdown
    logger.info("Shutting down CyberAgent Backend...")


# Create FastAPI application
app = FastAPI(
    title="CyberAgent API",
    description="AI-Powered Cybersecurity Assistant with Kali Linux Integration",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS
origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:3000,http://frontend:3000"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Add security headers middleware
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    """Add security headers to all responses"""
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response


# Include routers
app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(tools.router)
app.include_router(reports.router)


# Root endpoint
@app.get("/")
async def root():
    """Root endpoint - API information"""
    return {
        "name": "CyberAgent API",
        "version": "1.0.0",
        "description": "AI-Powered Cybersecurity Assistant",
        "status": "running",
        "endpoints": {
            "auth": "/auth",
            "chat": "/chat",
            "tools": "/tools",
            "reports": "/reports",
            "docs": "/docs"
        }
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "CyberAgent API"
    }


# Error handling
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Global exception handler"""
    logger.error(f"Unhandled exception: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "detail": str(exc)
        }
    )


if __name__ == "__main__":
    import uvicorn
    
    host = os.getenv("SERVER_HOST", "0.0.0.0")
    port = int(os.getenv("SERVER_PORT", "8000"))
    
    uvicorn.run(
        "main:app",
        host=host,
        port=port,
        reload=os.getenv("ENVIRONMENT", "development") == "development"
    )
