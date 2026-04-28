"""
Kali Linux tools integration and tool definitions for LangChain
"""
import subprocess
import json
from typing import Dict, List, Optional, Any
from pydantic import BaseModel, Field


class ToolDefinition(BaseModel):
    """Definition of a tool that the agent can use"""
    name: str
    description: str
    parameters: Dict[str, Any]
    requires_docker: bool = True


class ToolResult(BaseModel):
    """Result of tool execution"""
    success: bool
    output: str
    error: Optional[str] = None
    tool_name: str


# Available tools definitions
AVAILABLE_TOOLS = {
    "nmap_scan": ToolDefinition(
        name="nmap_scan",
        description="Network enumeration and port scanning using Nmap",
        parameters={
            "target": {"type": "string", "description": "Target IP or hostname"},
            "flags": {"type": "string", "description": "Nmap flags (e.g., '-sV -sC -p-')"}
        },
        requires_docker=True
    ),
    "whois_lookup": ToolDefinition(
        name="whois_lookup",
        description="Domain WHOIS information lookup",
        parameters={
            "domain": {"type": "string", "description": "Domain name to lookup"}
        },
        requires_docker=False
    ),
    "dig_lookup": ToolDefinition(
        name="dig_lookup",
        description="DNS lookup using dig/nslookup",
        parameters={
            "domain": {"type": "string", "description": "Domain to lookup"}
        },
        requires_docker=False
    ),
    "nikto_scan": ToolDefinition(
        name="nikto_scan",
        description="Web server vulnerability scanner",
        parameters={
            "target": {"type": "string", "description": "Target URL or hostname"},
            "port": {"type": "string", "description": "Port number (default 80)"}
        },
        requires_docker=True
    ),
    "gobuster_scan": ToolDefinition(
        name="gobuster_scan",
        description="Directory brute-force scanner",
        parameters={
            "target": {"type": "string", "description": "Target URL"},
            "wordlist": {"type": "string", "description": "Path to wordlist"}
        },
        requires_docker=True
    ),
    "sqlmap_scan": ToolDefinition(
        name="sqlmap_scan",
        description="Automated SQL injection detection and exploitation",
        parameters={
            "url": {"type": "string", "description": "Target URL"},
            "method": {"type": "string", "description": "HTTP method (GET/POST)"}
        },
        requires_docker=True
    )
}


def sanitize_target(target: str) -> str:
    """
    Sanitize target input to prevent command injection
    
    Args:
        target: Target host/IP/URL
        
    Returns:
        Sanitized target string
    """
    # Remove potentially dangerous characters
    dangerous_chars = [";", "|", "&", "$", "`", "\n", "\r"]
    for char in dangerous_chars:
        target = target.replace(char, "")
    return target.strip()


def run_tool_subprocess(command: List[str], timeout: int = 60) -> tuple[bool, str, Optional[str]]:
    """
    Execute a tool command with subprocess
    
    Args:
        command: Command and arguments as list
        timeout: Timeout in seconds (default 60)
        
    Returns:
        Tuple of (success, stdout, stderr)
    """
    try:
        result = subprocess.run(
            command,
            capture_output=True,
            text=True,
            timeout=timeout
        )
        
        return True, result.stdout, result.stderr if result.returncode != 0 else None
    except subprocess.TimeoutExpired:
        return False, "", "Tool execution timeout (60 seconds)"
    except FileNotFoundError:
        return False, "", "Tool not found. Ensure Kali Linux tools are installed."
    except Exception as e:
        return False, "", str(e)


def nmap_scan(target: str, flags: str = "-sV -sC") -> ToolResult:
    """
    Execute nmap network scan
    
    Args:
        target: Target IP/hostname
        flags: Nmap command flags
        
    Returns:
        ToolResult with scan output
    """
    target = sanitize_target(target)
    flags = sanitize_target(flags)
    
    command = ["nmap"] + flags.split() + [target]
    
    success, output, error = run_tool_subprocess(command)
    
    return ToolResult(
        success=success,
        output=output,
        error=error,
        tool_name="nmap_scan"
    )


def whois_lookup(domain: str) -> ToolResult:
    """
    Execute WHOIS lookup
    
    Args:
        domain: Domain name
        
    Returns:
        ToolResult with WHOIS information
    """
    domain = sanitize_target(domain)
    command = ["whois", domain]
    
    success, output, error = run_tool_subprocess(command)
    
    return ToolResult(
        success=success,
        output=output,
        error=error,
        tool_name="whois_lookup"
    )


def dig_lookup(domain: str) -> ToolResult:
    """
    Execute DNS lookup using dig
    
    Args:
        domain: Domain name
        
    Returns:
        ToolResult with DNS records
    """
    domain = sanitize_target(domain)
    command = ["dig", domain]
    
    success, output, error = run_tool_subprocess(command)
    
    return ToolResult(
        success=success,
        output=output,
        error=error,
        tool_name="dig_lookup"
    )


def nikto_scan(target: str, port: str = "80") -> ToolResult:
    """
    Execute nikto web server scan
    
    Args:
        target: Target URL or hostname
        port: Target port
        
    Returns:
        ToolResult with vulnerability findings
    """
    target = sanitize_target(target)
    port = sanitize_target(port)
    
    command = ["nikto", "-h", target, "-p", port]
    
    success, output, error = run_tool_subprocess(command, timeout=120)
    
    return ToolResult(
        success=success,
        output=output,
        error=error,
        tool_name="nikto_scan"
    )


def gobuster_scan(target: str, wordlist: str = "/usr/share/wordlists/dirb/common.txt") -> ToolResult:
    """
    Execute gobuster directory brute-force
    
    Args:
        target: Target URL
        wordlist: Path to wordlist file
        
    Returns:
        ToolResult with found directories
    """
    target = sanitize_target(target)
    wordlist = sanitize_target(wordlist)
    
    command = ["gobuster", "dir", "-u", target, "-w", wordlist, "-q"]
    
    success, output, error = run_tool_subprocess(command, timeout=120)
    
    return ToolResult(
        success=success,
        output=output,
        error=error,
        tool_name="gobuster_scan"
    )


def sqlmap_scan(url: str, method: str = "GET") -> ToolResult:
    """
    Execute sqlmap SQL injection scan
    
    Args:
        url: Target URL
        method: HTTP method (GET/POST)
        
    Returns:
        ToolResult with injection findings
    """
    url = sanitize_target(url)
    method = sanitize_target(method)
    
    command = ["sqlmap", "-u", url, "--method", method, "--batch", "-q"]
    
    success, output, error = run_tool_subprocess(command, timeout=120)
    
    return ToolResult(
        success=success,
        output=output,
        error=error,
        tool_name="sqlmap_scan"
    )


# Tool execution function
def execute_tool(tool_name: str, **kwargs) -> ToolResult:
    """
    Execute a named tool with given parameters
    
    Args:
        tool_name: Name of the tool to execute
        **kwargs: Tool-specific parameters
        
    Returns:
        ToolResult with execution outcome
    """
    if tool_name == "nmap_scan":
        return nmap_scan(kwargs.get("target", ""), kwargs.get("flags", "-sV"))
    elif tool_name == "whois_lookup":
        return whois_lookup(kwargs.get("domain", ""))
    elif tool_name == "dig_lookup":
        return dig_lookup(kwargs.get("domain", ""))
    elif tool_name == "nikto_scan":
        return nikto_scan(kwargs.get("target", ""), kwargs.get("port", "80"))
    elif tool_name == "gobuster_scan":
        return gobuster_scan(kwargs.get("target", ""), kwargs.get("wordlist", "/usr/share/wordlists/dirb/common.txt"))
    elif tool_name == "sqlmap_scan":
        return sqlmap_scan(kwargs.get("url", ""), kwargs.get("method", "GET"))
    else:
        return ToolResult(
            success=False,
            output="",
            error=f"Unknown tool: {tool_name}",
            tool_name=tool_name
        )
