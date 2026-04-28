"""
AI Agent using Google Gemini (via OpenAI-compatible endpoint) for cybersecurity analysis
"""
from openai import OpenAI
from typing import Optional, List, Dict, Iterator
from datetime import datetime
from sqlalchemy.orm import Session
from database.db import ChatSession, Message
from agent.knowledge_base import kb
from agent.tools import execute_tool, AVAILABLE_TOOLS
import os
import logging

logger = logging.getLogger(__name__)


class CyberAgent:
    """
    CyberAgent: AI-powered cybersecurity assistant using Google Gemini
    Uses the OpenAI-compatible endpoint provided by Google Generative Language API
    Handles conversational AI with tool integration and knowledge base retrieval
    """
    
    SYSTEM_PROMPT = """You are CyberAgent, an expert AI assistant specializing in cybersecurity, ethical hacking, penetration testing, and Kali Linux tools.

You have deep knowledge of:
- OWASP Top 10 vulnerabilities
- Common Vulnerabilities and Exposures (CVEs)
- Network security and reconnaissance
- Web application security
- Cryptography and encryption
- Malware analysis and forensics
- Social engineering techniques
- Bug bounty methodologies
- CTF challenges and solutions
- All Kali Linux tools: nmap, sqlmap, metasploit, burpsuite, nikto, gobuster, hydra, john, aircrack-ng, wireshark, and more

IMPORTANT RESPONSIBILITIES:
1. Always remind users to ONLY test systems they own or have explicit written permission to test
2. Be clear about ethical and legal boundaries for security testing
3. Provide detailed, technical, and accurate responses
4. Explain the "why" behind security concepts, not just the "how"
5. Help users understand attack vectors, mitigation strategies, and defensive techniques
6. When suggesting tools, explain their purpose, usage, and proper ethical use

You have access to tools for:
- Network scanning (nmap)
- Domain reconnaissance (whois, dig)
- Web vulnerability scanning (nikto)
- Directory brute-forcing (gobuster)
- SQL injection detection (sqlmap)

TOOL USAGE GUIDELINES:
- Always get explicit target confirmation before running any tools
- Remind users of legal obligations before executing any scan
- Tool output is limited to authorized testing only
- Always include warnings about potential system impact

Remember: You are an educator and advisor, not a weapon for illegal activities."""

    def __init__(self, api_key: Optional[str] = None):
        """
        Initialize the CyberAgent with Google Gemini via OpenAI-compatible endpoint
        
        Args:
            api_key: Gemini API key (defaults to GEMINI_API_KEY env var)
        """
        self.api_key = api_key or os.getenv("GEMINI_API_KEY")
        if not self.api_key:
            raise ValueError(
                "GEMINI_API_KEY not found in environment variables. "
                "Please set it in your .env file."
            )
        
        # Use Google's OpenAI-compatible endpoint
        self.client = OpenAI(
            api_key=self.api_key,
            base_url="https://generativelanguage.googleapis.com/v1beta/openai/"
        )
        self.model = "gemini-flash-latest"
        self.conversation_history = []
        logger.info(f"CyberAgent initialized with model: {self.model}")
    
    def load_session_history(self, session_id: int, db: Session):
        """
        Load conversation history from database for a session
        
        Args:
            session_id: Chat session ID
            db: Database session
        """
        messages = db.query(Message).filter(
            Message.session_id == session_id
        ).order_by(Message.timestamp).all()
        
        self.conversation_history = [
            {
                "role": message.role,
                "content": message.content
            }
            for message in messages
        ]
    
    def save_message(self, session_id: int, user_id: int, role: str, content: str, db: Session):
        """
        Save a message to the database
        
        Args:
            session_id: Chat session ID
            user_id: User ID
            role: Message role (user/assistant)
            content: Message content
            db: Database session
        """
        message = Message(
            session_id=session_id,
            user_id=user_id,
            role=role,
            content=content,
            timestamp=datetime.utcnow()
        )
        db.add(message)
        db.commit()
    
    def get_context_from_kb(self, query: str) -> str:
        """
        Retrieve relevant context from knowledge base
        
        Args:
            query: User query to find relevant documents
            
        Returns:
            Formatted context string
        """
        if not kb:
            return ""
        
        relevant_docs = kb.search(query, n_results=3)
        
        if relevant_docs:
            context = "\n\n[RELEVANT KNOWLEDGE BASE INFORMATION]\n"
            for doc in relevant_docs:
                context += f"- {doc}\n"
            context += "[END KNOWLEDGE BASE]\n"
            return context
        
        return ""
    
    def parse_tool_request(self, response_text: str) -> Optional[Dict]:
        """
        Parse the AI response to detect tool execution requests
        Format: [EXECUTE_TOOL: tool_name | param1:value1 | param2:value2]
        
        Args:
            response_text: AI response text
            
        Returns:
            Dict with tool_name and params, or None
        """
        if "[EXECUTE_TOOL:" not in response_text:
            return None
        
        try:
            start = response_text.find("[EXECUTE_TOOL:") + len("[EXECUTE_TOOL:")
            end = response_text.find("]", start)
            
            if end == -1:
                return None
            
            tool_spec = response_text[start:end].strip()
            parts = tool_spec.split("|")
            
            tool_name = parts[0].strip()
            params = {}
            
            for part in parts[1:]:
                if ":" in part:
                    key, value = part.split(":", 1)
                    params[key.strip()] = value.strip()
            
            return {"tool_name": tool_name, "params": params}
        except Exception:
            return None
    
    def stream_response(self, user_message: str, db: Session, session_id: int, user_id: int) -> Iterator[str]:
        """
        Stream a response from Gemini with tool integration
        
        Args:
            user_message: User's input message
            db: Database session
            session_id: Chat session ID
            user_id: User ID
            
        Yields:
            Response text chunks
        """
        # Add user message to history
        self.conversation_history.append({
            "role": "user",
            "content": user_message
        })
        
        # Save user message to database
        self.save_message(session_id, user_id, "user", user_message, db)
        
        # Get knowledge base context
        kb_context = self.get_context_from_kb(user_message)
        
        # Build messages list (system message + conversation history)
        messages = [{"role": "system", "content": self.SYSTEM_PROMPT}]
        
        # Add conversation history
        for msg in self.conversation_history:
            content = msg["content"]
            messages.append({"role": msg["role"], "content": content})
        
        # Inject KB context into the last user message if available
        if kb_context and len(messages) > 1:
            messages[-1]["content"] = f"{messages[-1]['content']}\n\n{kb_context}"
        
        full_response = ""
        
        # Stream response from Gemini via OpenAI-compatible endpoint
        try:
            stream = self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                max_tokens=2048,
                temperature=0.7,
                stream=True,
            )
            
            for chunk in stream:
                if chunk.choices and chunk.choices[0].delta.content:
                    text = chunk.choices[0].delta.content
                    full_response += text
                    yield text
                    
        except Exception as e:
            logger.error(f"Gemini API error: {str(e)}", exc_info=True)
            error_msg = f"Error communicating with AI: {str(e)}"
            yield error_msg
            full_response = error_msg
        
        # Add assistant response to history
        self.conversation_history.append({
            "role": "assistant",
            "content": full_response
        })
        
        # Save assistant message to database
        self.save_message(session_id, user_id, "assistant", full_response, db)
    
    def get_response(self, user_message: str, db: Session, session_id: int, user_id: int) -> str:
        """
        Get a complete (non-streaming) response from Gemini
        
        Args:
            user_message: User's input message
            db: Database session
            session_id: Chat session ID
            user_id: User ID
            
        Returns:
            Complete response text
        """
        # Add user message to history
        self.conversation_history.append({
            "role": "user",
            "content": user_message
        })
        
        # Save user message to database
        self.save_message(session_id, user_id, "user", user_message, db)
        
        # Get knowledge base context
        kb_context = self.get_context_from_kb(user_message)
        
        # Build messages list
        messages = [{"role": "system", "content": self.SYSTEM_PROMPT}]
        
        for msg in self.conversation_history:
            messages.append({"role": msg["role"], "content": msg["content"]})
        
        if kb_context and len(messages) > 1:
            messages[-1]["content"] = f"{messages[-1]['content']}\n\n{kb_context}"
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                max_tokens=2048,
                temperature=0.7,
            )
            
            full_response = response.choices[0].message.content
            
        except Exception as e:
            logger.error(f"Gemini API error: {str(e)}", exc_info=True)
            full_response = f"Error communicating with AI: {str(e)}"
        
        # Add assistant response to history
        self.conversation_history.append({
            "role": "assistant",
            "content": full_response
        })
        
        # Save assistant message to database
        self.save_message(session_id, user_id, "assistant", full_response, db)
        
        return full_response
    
    def get_tool_recommendations(self, query: str) -> List[str]:
        """
        Recommend relevant tools for a user query
        
        Args:
            query: User query
            
        Returns:
            List of recommended tool names
        """
        query_lower = query.lower()
        recommendations = []
        
        if any(word in query_lower for word in ["scan", "port", "network", "enumerate", "nmap"]):
            recommendations.append("nmap_scan")
        
        if any(word in query_lower for word in ["whois", "domain", "registrar", "owner"]):
            recommendations.append("whois_lookup")
        
        if any(word in query_lower for word in ["dns", "dig", "record"]):
            recommendations.append("dig_lookup")
        
        if any(word in query_lower for word in ["web", "nikto", "vulnerability", "server"]):
            recommendations.append("nikto_scan")
        
        if any(word in query_lower for word in ["directory", "brute", "gobuster", "path"]):
            recommendations.append("gobuster_scan")
        
        if any(word in query_lower for word in ["sql", "injection", "sqlmap", "database"]):
            recommendations.append("sqlmap_scan")
        
        return recommendations
    
    def get_available_tools(self) -> Dict:
        """
        Get list of available tools and their definitions
        
        Returns:
            Dictionary of available tools
        """
        return {
            name: {
                "description": tool.description,
                "parameters": tool.parameters
            }
            for name, tool in AVAILABLE_TOOLS.items()
        }
