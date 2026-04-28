"""
Tool execution routes for running security tools
"""
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from typing import Dict, Any, List
from database.db import get_db, User
from auth.auth import get_current_user
from agent.tools import execute_tool, AVAILABLE_TOOLS
from sqlalchemy.orm import Session

router = APIRouter(prefix="/tools", tags=["tools"])


class ToolRequest(BaseModel):
    """Request model for tool execution"""
    tool_name: str = Field(..., description="Name of the tool to execute")
    parameters: Dict[str, Any] = Field(default={}, description="Tool parameters")

    class Config:
        json_schema_extra = {
            "example": {
                "tool_name": "nmap_scan",
                "parameters": {
                    "target": "example.com",
                    "flags": "-sV -sC"
                }
            }
        }


class ToolResponse(BaseModel):
    """Response model for tool execution"""
    success: bool
    tool_name: str
    output: str
    error: str = None


class ToolListItem(BaseModel):
    """Tool information in list"""
    name: str
    description: str
    parameters: Dict[str, Any]


@router.post("/run", response_model=ToolResponse)
async def run_tool(
    request: ToolRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Execute a security testing tool
    
    SECURITY WARNING: Only run tools on targets you own or have explicit permission to test.
    Unauthorized testing is illegal.
    
    Parameters:
    - tool_name: Name of the tool (nmap_scan, nikto_scan, etc.)
    - parameters: Tool-specific parameters
    
    Returns:
    - Tool execution result with output
    """
    # Verify tool exists
    if request.tool_name not in AVAILABLE_TOOLS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unknown tool: {request.tool_name}"
        )
    
    # Log tool execution for audit trail
    # TODO: Implement audit logging
    
    try:
        # Execute tool
        result = execute_tool(request.tool_name, **request.parameters)
        
        return ToolResponse(
            success=result.success,
            tool_name=result.tool_name,
            output=result.output,
            error=result.error
        )
    
    except Exception as e:
        return ToolResponse(
            success=False,
            tool_name=request.tool_name,
            output="",
            error=str(e)
        )


@router.get("/list", response_model=List[ToolListItem])
async def list_tools(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get list of available security tools
    
    Returns:
    - List of available tools with description and parameters
    """
    tools = []
    
    for tool_name, tool_def in AVAILABLE_TOOLS.items():
        tools.append(ToolListItem(
            name=tool_name,
            description=tool_def.description,
            parameters=tool_def.parameters
        ))
    
    return tools


@router.get("/info/{tool_name}")
async def get_tool_info(
    tool_name: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get detailed information about a specific tool
    
    Parameters:
    - tool_name: Name of the tool
    
    Returns:
    - Detailed tool information
    """
    if tool_name not in AVAILABLE_TOOLS:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Tool not found: {tool_name}"
        )
    
    tool = AVAILABLE_TOOLS[tool_name]
    
    return {
        "name": tool.name,
        "description": tool.description,
        "parameters": tool.parameters,
        "requires_docker": tool.requires_docker
    }
