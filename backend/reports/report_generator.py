"""
PDF Report generation using ReportLab for penetration testing reports
"""
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak, Image
from reportlab.lib import colors
from reportlab.pdfgen import canvas
from datetime import datetime
import io
from typing import Dict, List, Optional


class PenetrationTestReport:
    """
    Generate professional PDF penetration testing reports using ReportLab
    """
    
    def __init__(self, target: str, tester_name: str, title: str = "Security Assessment Report"):
        """
        Initialize report generator
        
        Args:
            target: Target of penetration test
            tester_name: Name of tester/organization
            title: Report title
        """
        self.target = target
        self.tester_name = tester_name
        self.title = title
        self.date = datetime.now().strftime("%Y-%m-%d")
        self.findings = []  # List of findings with severity
    
    def add_finding(self, title: str, description: str, severity: str, remediation: str):
        """
        Add a security finding to the report
        
        Args:
            title: Finding title
            description: Detailed description
            severity: Severity level (Critical, High, Medium, Low, Info)
            remediation: Recommended remediation steps
        """
        self.findings.append({
            "title": title,
            "description": description,
            "severity": severity,
            "remediation": remediation
        })
    
    def generate_pdf(self, output_path: str) -> bool:
        """
        Generate PDF report and save to file
        
        Args:
            output_path: Path to save PDF file
            
        Returns:
            True if successful, False otherwise
        """
        try:
            # Create PDF document
            doc = SimpleDocTemplate(
                output_path,
                pagesize=letter,
                rightMargin=0.75 * inch,
                leftMargin=0.75 * inch,
                topMargin=0.75 * inch,
                bottomMargin=0.75 * inch
            )
            
            # Container for PDF elements
            elements = []
            
            # Define styles
            styles = getSampleStyleSheet()
            title_style = ParagraphStyle(
                'CustomTitle',
                parent=styles['Heading1'],
                fontSize=24,
                textColor=colors.HexColor('#000000'),
                spaceAfter=30,
                alignment=1  # Center alignment
            )
            heading_style = ParagraphStyle(
                'CustomHeading',
                parent=styles['Heading2'],
                fontSize=14,
                textColor=colors.HexColor('#1f4788'),
                spaceAfter=12,
                spaceBefore=12,
                borderColor=colors.HexColor('#1f4788'),
                borderWidth=1,
                borderPadding=6
            )
            
            # Cover Page
            elements.append(Spacer(1, 2 * inch))
            elements.append(Paragraph(self.title, title_style))
            elements.append(Spacer(1, 0.3 * inch))
            
            cover_data = [
                ["Target", self.target],
                ["Tester", self.tester_name],
                ["Date", self.date],
                ["Report Generated", datetime.now().strftime("%Y-%m-%d %H:%M:%S")]
            ]
            cover_table = Table(cover_data, colWidths=[2 * inch, 3 * inch])
            cover_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#e0e0e0')),
                ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
                ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, -1), 11),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
                ('GRID', (0, 0), (-1, -1), 1, colors.grey)
            ]))
            elements.append(cover_table)
            elements.append(PageBreak())
            
            # Executive Summary
            elements.append(Paragraph("Executive Summary", heading_style))
            summary_text = f"""
            This penetration test was conducted on <b>{self.target}</b> to identify security vulnerabilities and assess the overall security posture.
            The assessment was performed using industry-standard tools and methodologies. This report details all findings, including:
            <br/><br/>
            • <b>Critical Issues:</b> Vulnerabilities requiring immediate remediation<br/>
            • <b>High Priority:</b> Significant security risks<br/>
            • <b>Medium Priority:</b> Important security weaknesses<br/>
            • <b>Low Priority:</b> Minor issues for improvement<br/>
            • <b>Informational:</b> General observations<br/>
            <br/>
            All recommendations should be reviewed and prioritized according to organizational risk tolerance.
            """
            elements.append(Paragraph(summary_text, styles['Normal']))
            elements.append(Spacer(1, 0.3 * inch))
            
            # Scope & Methodology
            elements.append(Paragraph("Scope & Methodology", heading_style))
            scope_text = f"""
            <b>Scope:</b><br/>
            Target: {self.target}<br/>
            Test Date: {self.date}<br/>
            <br/>
            <b>Methodology:</b><br/>
            The assessment followed the Penetration Testing Execution Standard (PTES):<br/>
            1. <b>Reconnaissance:</b> Passive information gathering<br/>
            2. <b>Scanning & Enumeration:</b> Active reconnaissance and service identification<br/>
            3. <b>Vulnerability Analysis:</b> Identification of security weaknesses<br/>
            4. <b>Exploitation:</b> Proof-of-concept attacks where authorized<br/>
            5. <b>Post-Exploitation:</b> Assessment of system compromise impact<br/>
            6. <b>Reporting:</b> Documentation and recommendations<br/>
            <br/>
            <b>Tools Used:</b><br/>
            Nmap, Nikto, SQLMap, GoBuster, OWASP ZAP, Burp Suite, and custom scripts.
            """
            elements.append(Paragraph(scope_text, styles['Normal']))
            elements.append(Spacer(1, 0.3 * inch))
            
            # Findings Section
            if self.findings:
                elements.append(PageBreak())
                elements.append(Paragraph("Security Findings", heading_style))
                
                # Sort by severity
                severity_order = {"Critical": 0, "High": 1, "Medium": 2, "Low": 3, "Info": 4}
                sorted_findings = sorted(
                    self.findings,
                    key=lambda x: severity_order.get(x["severity"], 5)
                )
                
                for idx, finding in enumerate(sorted_findings, 1):
                    # Severity colors
                    severity_colors = {
                        "Critical": colors.HexColor('#ff0000'),
                        "High": colors.HexColor('#ff6600'),
                        "Medium": colors.HexColor('#ffcc00'),
                        "Low": colors.HexColor('#0066cc'),
                        "Info": colors.HexColor('#00cc00')
                    }
                    color = severity_colors.get(finding["severity"], colors.black)
                    
                    # Finding header
                    finding_style = ParagraphStyle(
                        f'Finding{idx}',
                        parent=styles['Heading3'],
                        fontSize=11,
                        textColor=color,
                        spaceAfter=6,
                        spaceBefore=12
                    )
                    
                    elements.append(
                        Paragraph(
                            f"{idx}. [{finding['severity']}] {finding['title']}",
                            finding_style
                        )
                    )
                    
                    # Finding details
                    details = f"""
                    <b>Description:</b><br/>
                    {finding['description']}<br/>
                    <br/>
                    <b>Remediation:</b><br/>
                    {finding['remediation']}
                    """
                    elements.append(Paragraph(details, styles['Normal']))
                    elements.append(Spacer(1, 0.15 * inch))
            
            # Conclusion
            elements.append(PageBreak())
            elements.append(Paragraph("Conclusion & Recommendations", heading_style))
            conclusion_text = f"""
            This security assessment revealed several areas requiring attention. The findings outlined in this report should be
            addressed according to their severity levels and business impact.
            <br/><br/>
            <b>Recommended Priority Actions:</b><br/>
            1. Remediate all Critical findings immediately<br/>
            2. Develop a timeline for High-priority findings<br/>
            3. Plan remediation for Medium and Low findings<br/>
            4. Notify stakeholders of identified risks<br/>
            5. Conduct follow-up testing after remediation<br/>
            <br/>
            For questions or clarifications regarding this report, please contact {self.tester_name}.
            """
            elements.append(Paragraph(conclusion_text, styles['Normal']))
            
            # Build PDF
            doc.build(elements)
            return True
            
        except Exception as e:
            print(f"Error generating PDF: {e}")
            return False
    
    def generate_pdf_bytes(self) -> Optional[bytes]:
        """
        Generate PDF and return as bytes (for streaming/downloading)
        
        Returns:
            PDF content as bytes, or None if failed
        """
        try:
            buffer = io.BytesIO()
            
            doc = SimpleDocTemplate(
                buffer,
                pagesize=letter,
                rightMargin=0.75 * inch,
                leftMargin=0.75 * inch,
                topMargin=0.75 * inch,
                bottomMargin=0.75 * inch
            )
            
            elements = []
            styles = getSampleStyleSheet()
            
            # Title
            title_style = ParagraphStyle(
                'CustomTitle',
                parent=styles['Heading1'],
                fontSize=24,
                spaceAfter=30,
                alignment=1
            )
            elements.append(Paragraph(self.title, title_style))
            elements.append(Spacer(1, 0.3 * inch))
            
            # Cover info
            cover_data = [
                ["Target:", self.target],
                ["Tester:", self.tester_name],
                ["Date:", self.date]
            ]
            cover_table = Table(cover_data)
            cover_table.setStyle(TableStyle([
                ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
                ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                ('GRID', (0, 0), (-1, -1), 1, colors.grey)
            ]))
            elements.append(cover_table)
            
            # Build and return
            doc.build(elements)
            buffer.seek(0)
            return buffer.getvalue()
            
        except Exception as e:
            print(f"Error generating PDF bytes: {e}")
            return None
