"""
Report generation and management routes
"""
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from database.db import get_db, User, Report, ChatSession
from auth.auth import get_current_user
from reports.report_generator import PenetrationTestReport
from sqlalchemy.orm import Session
import os

router = APIRouter(prefix="/reports", tags=["reports"])

# Report models
class ReportCreate(BaseModel):
    """Model for creating a new report"""
    title: str = Field(..., min_length=1, max_length=255, description="Report title")
    target: str = Field(..., min_length=1, max_length=255, description="Pentest target")
    session_id: Optional[int] = Field(None, description="Associated chat session ID")

    class Config:
        json_schema_extra = {
            "example": {
                "title": "Security Assessment Report",
                "target": "example.com",
                "session_id": 1
            }
        }


class ReportResponse(BaseModel):
    """Model for report response"""
    id: int
    title: str
    target: str
    created_at: datetime
    file_path: Optional[str]

    class Config:
        from_attributes = True


@router.post("/generate", response_model=ReportResponse)
async def generate_report(
    report_data: ReportCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Generate a PDF penetration test report
    
    Parameters:
    - title: Report title
    - target: Target of the assessment
    - session_id: Optional chat session to include
    
    Returns:
    - Created report information
    """
    try:
        # If session_id provided, verify it belongs to user
        if report_data.session_id:
            session = db.query(ChatSession).filter(
                ChatSession.id == report_data.session_id,
                ChatSession.user_id == current_user.id
            ).first()
            
            if not session:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Chat session not found"
                )
        
        # Generate report
        report_gen = PenetrationTestReport(
            target=report_data.target,
            tester_name=current_user.username,
            title=report_data.title
        )
        
        # Add sample findings (in production, these would come from actual scan results)
        report_gen.add_finding(
            title="Example Finding",
            description="This is a sample finding from the security assessment.",
            severity="Medium",
            remediation="Implement recommended security controls."
        )
        
        # Generate PDF file
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        pdf_filename = f"report_{current_user.id}_{timestamp}.pdf"
        pdf_path = f"/tmp/{pdf_filename}"  # In production, use secure storage
        
        success = report_gen.generate_pdf(pdf_path)
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to generate PDF"
            )
        
        # Save report to database
        db_report = Report(
            user_id=current_user.id,
            session_id=report_data.session_id,
            title=report_data.title,
            target=report_data.target,
            content="",  # Can store summary text
            file_path=pdf_path,
            created_at=datetime.utcnow()
        )
        
        db.add(db_report)
        db.commit()
        db.refresh(db_report)
        
        return db_report
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating report: {str(e)}"
        )


@router.get("/list", response_model=List[ReportResponse])
async def list_reports(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get list of all reports for the current user
    
    Returns:
    - List of user's reports (ordered by most recent)
    """
    reports = db.query(Report).filter(
        Report.user_id == current_user.id
    ).order_by(Report.created_at.desc()).all()
    
    return reports


@router.get("/download/{report_id}")
async def download_report(
    report_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Download a PDF report
    
    Parameters:
    - report_id: ID of the report to download
    
    Returns:
    - PDF file for download
    """
    report = db.query(Report).filter(
        Report.id == report_id,
        Report.user_id == current_user.id
    ).first()
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found"
        )
    
    if not report.file_path or not os.path.exists(report.file_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report file not found"
        )
    
    return FileResponse(
        path=report.file_path,
        filename=f"{report.title}_{report.created_at.strftime('%Y%m%d')}.pdf",
        media_type="application/pdf"
    )


@router.delete("/delete/{report_id}")
async def delete_report(
    report_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Delete a report
    
    Parameters:
    - report_id: ID of the report to delete
    
    Returns:
    - Success message
    """
    report = db.query(Report).filter(
        Report.id == report_id,
        Report.user_id == current_user.id
    ).first()
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found"
        )
    
    # Delete file if exists
    if report.file_path and os.path.exists(report.file_path):
        try:
            os.remove(report.file_path)
        except Exception as e:
            print(f"Warning: Could not delete file: {e}")
    
    # Delete from database
    db.delete(report)
    db.commit()
    
    return {"message": "Report deleted successfully"}
