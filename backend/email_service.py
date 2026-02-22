import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional
import os
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

# SMTP Configuration
SMTP_HOST = os.environ.get("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.environ.get("SMTP_PORT", "587"))
SMTP_USER = os.environ.get("SMTP_USER", "")
SMTP_PASSWORD = os.environ.get("SMTP_PASSWORD", "")
TEMPLE_EMAIL = os.environ.get("TEMPLE_EMAIL", "info@someshwarnath.org")

def send_email(to_email: str, subject: str, html_content: str, cc: Optional[str] = None) -> bool:
    """Send email using SMTP"""
    if not SMTP_USER or not SMTP_PASSWORD:
        logger.warning("SMTP credentials not configured. Email not sent.")
        return False
    
    try:
        msg = MIMEMultipart('alternative')
        msg['From'] = f"Someshwar Nath Mandir <{SMTP_USER}>"
        msg['To'] = to_email
        msg['Subject'] = subject
        
        if cc:
            msg['Cc'] = cc
        
        html_part = MIMEText(html_content, 'html')
        msg.attach(html_part)
        
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls()
            server.login(SMTP_USER, SMTP_PASSWORD)
            recipients = [to_email]
            if cc:
                recipients.append(cc)
            server.sendmail(SMTP_USER, recipients, msg.as_string())
        
        logger.info(f"Email sent successfully to {to_email}")
        return True
        
    except Exception as e:
        logger.error(f"Failed to send email: {str(e)}")
        return False

def send_donation_receipt(donor_email: str, donor_name: str, amount: float, 
                         receipt_number: str, category: str, date: datetime) -> bool:
    """Send donation receipt email"""
    subject = f"Donation Receipt - {receipt_number} - Someshwar Nath Mandir"
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: linear-gradient(135deg, #f97316 0%, #fb923c 100%); 
                      color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
            .content {{ background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; }}
            .receipt-box {{ background: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; }}
            .amount {{ font-size: 32px; color: #f97316; font-weight: bold; }}
            .footer {{ background: #f3f4f6; padding: 20px; text-align: center; 
                      border-radius: 0 0 10px 10px; font-size: 12px; color: #6b7280; }}
            table {{ width: 100%; margin: 20px 0; }}
            td {{ padding: 8px; border-bottom: 1px solid #e5e7eb; }}
            .label {{ font-weight: bold; color: #6b7280; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1 style="margin: 0; font-size: 28px;">ॐ Someshwar Nath Mandir</h1>
                <p style="margin: 10px 0 0 0;">Kashi of Bihar | बिहार का काशी</p>
            </div>
            
            <div class="content">
                <h2 style="color: #f97316; margin-top: 0;">Thank You for Your Generous Donation!</h2>
                
                <p>Dear {donor_name},</p>
                
                <p>We are deeply grateful for your generous contribution to Someshwar Nath Mandir. 
                Your donation helps us serve devotees and maintain our sacred traditions.</p>
                
                <div class="receipt-box">
                    <h3 style="margin-top: 0; color: #92400e;">Donation Receipt</h3>
                    <div class="amount">₹{amount:,.2f}</div>
                    
                    <table>
                        <tr>
                            <td class="label">Receipt Number:</td>
                            <td>{receipt_number}</td>
                        </tr>
                        <tr>
                            <td class="label">Date:</td>
                            <td>{date.strftime("%B %d, %Y at %I:%M %p")}</td>
                        </tr>
                        <tr>
                            <td class="label">Category:</td>
                            <td>{category.title()}</td>
                        </tr>
                        <tr>
                            <td class="label">Donor Name:</td>
                            <td>{donor_name}</td>
                        </tr>
                        <tr>
                            <td class="label">Payment Status:</td>
                            <td><strong style="color: #059669;">Completed</strong></td>
                        </tr>
                    </table>
                </div>
                
                <p><strong>Note:</strong> This email serves as your official donation receipt. 
                Please keep it for your records.</p>
                
                <p style="margin-top: 30px;">
                    May Lord Shiva bless you with health, prosperity, and happiness.<br>
                    <strong>Har Har Mahadev! 🙏</strong>
                </p>
            </div>
            
            <div class="footer">
                <p><strong>Someshwar Nath Mandir</strong><br>
                Areraj, East Champaran, Bihar - 845301<br>
                Email: {TEMPLE_EMAIL} | Website: someshwarnath.org</p>
                <p style="margin-top: 10px;">
                    © 2024 Someshwar Nath Mandir. All rights reserved.
                </p>
            </div>
        </div>
    </body>
    </html>
    """
    
    return send_email(donor_email, subject, html_content, cc=TEMPLE_EMAIL)

def send_contact_form_notification(admin_email: str, form_data: dict) -> bool:
    """Send contact form submission notification to admin"""
    subject = f"New Contact Form Submission - {form_data['name']}"
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: #f97316; color: white; padding: 20px; text-align: center; }}
            .content {{ background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; }}
            table {{ width: 100%; margin: 20px 0; }}
            td {{ padding: 8px; border-bottom: 1px solid #e5e7eb; }}
            .label {{ font-weight: bold; color: #6b7280; width: 30%; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h2 style="margin: 0;">New Contact Form Submission</h2>
            </div>
            
            <div class="content">
                <p>A new contact form has been submitted on the website.</p>
                
                <table>
                    <tr>
                        <td class="label">Name:</td>
                        <td>{form_data['name']}</td>
                    </tr>
                    <tr>
                        <td class="label">Email:</td>
                        <td><a href="mailto:{form_data['email']}">{form_data['email']}</a></td>
                    </tr>
                    <tr>
                        <td class="label">Phone:</td>
                        <td>{form_data.get('phone', 'Not provided')}</td>
                    </tr>
                    <tr>
                        <td class="label">Message:</td>
                        <td>{form_data['message']}</td>
                    </tr>
                    <tr>
                        <td class="label">Submitted:</td>
                        <td>{datetime.utcnow().strftime("%B %d, %Y at %I:%M %p")}</td>
                    </tr>
                </table>
                
                <p><a href="https://areraj-mandir.preview.emergentagent.com/admin/dashboard" 
                   style="background: #f97316; color: white; padding: 10px 20px; 
                   text-decoration: none; border-radius: 5px; display: inline-block;">
                   View in Admin Dashboard
                </a></p>
            </div>
        </div>
    </body>
    </html>
    """
    
    return send_email(admin_email, subject, html_content)

def send_event_registration_confirmation(email: str, event_name: str, 
                                        event_date: datetime, num_people: int) -> bool:
    """Send event registration confirmation"""
    subject = f"Event Registration Confirmed - {event_name}"
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: linear-gradient(135deg, #f97316 0%, #fb923c 100%); 
                      color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
            .content {{ background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; }}
            .event-box {{ background: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1 style="margin: 0;">✓ Registration Confirmed</h1>
            </div>
            
            <div class="content">
                <p>Your registration for the following event has been confirmed:</p>
                
                <div class="event-box">
                    <h2 style="color: #f97316; margin-top: 0;">{event_name}</h2>
                    <p><strong>Date:</strong> {event_date.strftime("%B %d, %Y at %I:%M %p")}</p>
                    <p><strong>Number of People:</strong> {num_people}</p>
                </div>
                
                <p>Please arrive 15 minutes before the event starts. We look forward to seeing you!</p>
                
                <p style="margin-top: 30px;">
                    <strong>Har Har Mahadev! 🙏</strong>
                </p>
            </div>
        </div>
    </body>
    </html>
    """
    
    return send_email(email, subject, html_content)
