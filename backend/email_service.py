import os
import json
import time
import smtplib
import traceback
import urllib.parse
from datetime import datetime
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Optional, Dict, Any, List
from dotenv import load_dotenv

# Load local environment variables from .env
load_dotenv()

# Configuration for SMTP / Gmail
SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USERNAME = os.getenv("SMTP_USERNAME", os.getenv("GMAIL_USER", ""))
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", os.getenv("GMAIL_APP_PASSWORD", ""))
SENDER_NAME = os.getenv("SENDER_NAME", "CivicChain AI Smart Governance")
SENDER_EMAIL = os.getenv("SENDER_EMAIL", SMTP_USERNAME or "notifications@civicchain.gov.in")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

DISPATCH_LOG_FILE = os.path.join(os.path.dirname(__file__), "email_dispatches.json")
_in_memory_dispatches: List[Dict[str, Any]] = []

def _record_dispatch(dispatch_data: Dict[str, Any]):
    """Stores sent email metadata for debugging, QA, and local testing."""
    _in_memory_dispatches.insert(0, dispatch_data)
    if len(_in_memory_dispatches) > 50:
        _in_memory_dispatches.pop()
    
    try:
        # Persist top 50 dispatches to disk
        with open(DISPATCH_LOG_FILE, "w", encoding="utf-8") as f:
            json.dump(_in_memory_dispatches[:50], f, indent=2, default=str)
    except Exception as e:
        print(f"[EMAIL SERVICE] Could not write dispatch log: {e}")

def get_recent_dispatches(limit: int = 20) -> List[Dict[str, Any]]:
    """Returns the most recent dispatched emails."""
    if not _in_memory_dispatches and os.path.exists(DISPATCH_LOG_FILE):
        try:
            with open(DISPATCH_LOG_FILE, "r", encoding="utf-8") as f:
                loaded = json.load(f)
                _in_memory_dispatches.extend(loaded)
        except Exception:
            pass
    return _in_memory_dispatches[:limit]

def _get_smtp_config():
    """Dynamically reloads and returns latest SMTP configuration from .env"""
    try:
        load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), ".env"), override=True)
    except Exception:
        pass
    smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_username = os.getenv("SMTP_USERNAME") or os.getenv("GMAIL_USER") or ""
    smtp_password = os.getenv("SMTP_PASSWORD") or os.getenv("GMAIL_APP_PASSWORD") or ""
    sender_name = os.getenv("SENDER_NAME", "CivicChain AI Smart Governance")
    sender_email = os.getenv("SENDER_EMAIL") or smtp_username or "notifications@civicchain.gov.in"
    return smtp_server, smtp_port, smtp_username, smtp_password, sender_name, sender_email

def send_email(to_email: str, subject: str, html_body: str, text_body: str = "") -> Dict[str, Any]:
    """
    Sends an email to the specified recipient.
    If SMTP credentials are provided, dispatches via real Gmail SMTP.
    Otherwise, gracefully simulates email delivery and records the dispatch.
    """
    if not to_email or "@" not in to_email:
        print(f"[EMAIL SERVICE WARNING] Invalid recipient email: {to_email}")
        return {"status": "skipped", "reason": "invalid_email", "to": to_email}

    smtp_server, smtp_port, smtp_username, smtp_password, sender_name, sender_email = _get_smtp_config()

    timestamp_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    dispatch_record = {
        "id": f"mail_{int(time.time()*1000)}",
        "to": to_email,
        "from": f"{sender_name} <{sender_email}>",
        "subject": subject,
        "timestamp": timestamp_str,
        "html_body": html_body,
        "text_body": text_body or subject,
        "mode": "simulated",
        "status": "delivered"
    }

    # If real SMTP credentials are provided, attempt real delivery
    if smtp_username and smtp_password:
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = f"{sender_name} <{sender_email}>"
            msg["To"] = to_email

            if text_body:
                msg.attach(MIMEText(text_body, "plain", "utf-8"))
            msg.attach(MIMEText(html_body, "html", "utf-8"))

            with smtplib.SMTP(smtp_server, smtp_port, timeout=12) as server:
                server.starttls()
                server.login(smtp_username, smtp_password)
                server.send_message(msg)

            print(f"[EMAIL SERVICE] Real SMTP message successfully dispatched to {to_email} via {smtp_server}!")
            dispatch_record["mode"] = "real_smtp"
            _record_dispatch(dispatch_record)
            return dispatch_record
        except Exception as err:
            print(f"[EMAIL SERVICE WARNING] Real SMTP transmission notice: {err}. Falling back to simulated log.")
            dispatch_record["smtp_error"] = str(err)

    # Simulated / Non-blocking fallback delivery
    print(f"\n==================== [AUTOMATED EMAIL TO {to_email}] ====================")
    print(f"Subject: {subject}")
    print(f"Recipient: {to_email}")
    print(f"Time: {timestamp_str}")
    preview_snippet = text_body[:200] if text_body else "HTML formatted notification"
    print(f"Body Preview:\n{preview_snippet}...")
    print("=========================================================================\n")

    dispatch_record["mode"] = "simulated"
    _record_dispatch(dispatch_record)
    return dispatch_record


# =====================================================================
# TEMPLATE 1: CITIZEN PASSWORD RESET CODE EMAIL
# =====================================================================
def send_citizen_password_reset_email(to_email: str, citizen_name: str, reset_code: str, identifier: str = "") -> Dict[str, Any]:
    subject = f"[CivicChain AI] Your Citizen Password Reset Code - {reset_code}"
    
    clean_ident = urllib.parse.quote(identifier.strip()) if identifier else urllib.parse.quote(to_email)
    reset_url = f"{FRONTEND_URL}/?view=forgot-password&code={reset_code}&ident={clean_ident}"

    text_body = f"""Hello {citizen_name},

You requested to reset your password on the Kerala CivicChain Citizen Grievance Portal.

To reset your password, click the secure link below:
{reset_url}

Your 6-Digit Verification Reset Code is: {reset_code}

This code and link are valid for 15 minutes.

If you did not request this password reset, please ignore this email or contact support.

Smart Governance Public Grievance Redressal
Government of Kerala
"""

    html_body = f"""
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Password Reset Request</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table width="600" border="0" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
          
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%); padding: 32px 36px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">CivicChain AI</h1>
              <p style="color: #93c5fd; margin: 6px 0 0 0; font-size: 13px;">Government of Kerala • Citizen Grievance Portal</p>
            </td>
          </tr>

          <!-- Content Body -->
          <tr>
            <td style="padding: 36px 36px 24px 36px;">
              <h2 style="color: #0f172a; margin: 0 0 12px 0; font-size: 18px;">Citizen Password Reset Request</h2>
              <p style="color: #475569; font-size: 14px; line-height: 1.6; margin: 0 0 20px 0;">
                Hello <strong>{citizen_name}</strong>,<br>
                We received a request to reset the password for your citizen account. Click the button below to open the CivicChain portal and proceed directly to setting your new password:
              </p>

              <!-- Primary Reset Button CTA -->
              <div style="text-align: center; margin: 28px 0;">
                <a href="{reset_url}" target="_blank" style="background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%); color: #ffffff; padding: 15px 36px; border-radius: 30px; font-size: 15px; font-weight: 800; text-decoration: none; display: inline-block; box-shadow: 0 4px 16px rgba(37,99,235,0.35); letter-spacing: 0.5px;">
                  👉 CLICK HERE TO RESET PASSWORD
                </a>
                <p style="margin-top: 10px; font-size: 12px; color: #64748b;">
                  Clicking this link redirects you directly to the CivicChain portal to set your new password.
                </p>
              </div>

              <!-- Verification Code Box Fallback -->
              <div style="background-color: #f8fafc; border: 2px dashed #3b82f6; border-radius: 12px; padding: 18px; text-align: center; margin-bottom: 24px;">
                <span style="display: block; font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 700; letter-spacing: 1px; margin-bottom: 4px;">6-Digit Verification Code</span>
                <span style="font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; font-size: 32px; font-weight: 800; color: #1d4ed8; letter-spacing: 8px;">{reset_code}</span>
              </div>

              <div style="background-color: #eff6ff; border-left: 4px solid #3b82f6; padding: 12px 16px; border-radius: 6px; margin-bottom: 24px;">
                <p style="color: #1e40af; font-size: 12px; margin: 0; line-height: 1.5;">
                  ⏱ <strong>Time-sensitive:</strong> This code and link are valid for <strong>15 minutes</strong>. Do not share this email with anyone.
                </p>
              </div>

              <p style="color: #64748b; font-size: 12px; line-height: 1.5; margin: 0;">
                If you did not request a password reset, you can safely disregard this email. Your password will remain unchanged.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 20px 36px; border-top: 1px solid #e2e8f0; text-align: center;">
              <p style="color: #94a3b8; font-size: 11px; margin: 0;">
                CivicChain AI Smart Governance System • Public Grievance Redressal Gateway<br>
                This is an automated notification. Please do not reply directly to this email.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
"""
    return send_email(to_email, subject, html_body, text_body)


# =====================================================================
# TEMPLATE 2: COMPLAINT SUCCESSFULLY SUBMITTED EMAIL
# =====================================================================
def send_complaint_submitted_email(to_email: str, citizen_name: str, complaint: Dict[str, Any]) -> Dict[str, Any]:
    complaint_code = complaint.get("complaint_code", "CX-NEW")
    title = complaint.get("title", "Civic Grievance")
    department = complaint.get("department", "Assigned Department")
    category = complaint.get("category", "General")
    priority = complaint.get("priority", "Medium")
    district = complaint.get("district", "Ernakulam")
    address = complaint.get("address", f"{district}, Kerala")
    tx_hash = complaint.get("blockchain_tx_hash", "0x" + "0"*40)
    
    subject = f"[CivicChain AI] Grievance Registered Successfully - {complaint_code}"

    text_body = f"""Dear {citizen_name},

Your civic complaint has been registered successfully on the Kerala CivicChain Portal!

GRIEVANCE DETAILS:
---------------------------------------------
Complaint ID: {complaint_code}
Subject: {title}
Assigned Department: {department}
Category: {category}
Urgency Level: {priority} Priority
Location: {address}
District: {district}
Blockchain Receipt TxHash: {tx_hash}

WHAT HAPPENS NEXT:
Your complaint has been automatically routed to the designated nodal officer for official field inspection and remediation. You will receive real-time email updates as field action progresses.

You can track your complaint status anytime at: http://localhost:5173

Government of Kerala • CivicChain AI
"""

    html_body = f"""
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Grievance Registered Successfully</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table width="600" border="0" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
          
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #059669 0%, #10b981 100%); padding: 32px 36px; text-align: center;">
              <span style="background-color: rgba(255,255,255,0.2); color: #ffffff; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">Status: Registered Successfully</span>
              <h1 style="color: #ffffff; margin: 12px 0 0 0; font-size: 22px; font-weight: 800;">Grievance Registered</h1>
              <p style="color: #d1fae5; margin: 4px 0 0 0; font-size: 13px;">Official Tracking ID: <strong style="color: #ffffff;">{complaint_code}</strong></p>
            </td>
          </tr>

          <!-- Content Body -->
          <tr>
            <td style="padding: 32px 36px 20px 36px;">
              <p style="color: #334155; font-size: 14px; line-height: 1.6; margin: 0 0 20px 0;">
                Dear <strong>{citizen_name}</strong>,<br>
                Thank you for bringing this to our attention. Your complaint has been inscribed onto the state blockchain ledger and assigned to the relevant department for resolution.
              </p>

              <!-- Grievance Summary Table -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-size: 12px; font-weight: 600; width: 35%;">Complaint Code</td>
                  <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; color: #1e40af; font-size: 13px; font-weight: 800; font-family: monospace;">{complaint_code}</td>
                </tr>
                <tr>
                  <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-size: 12px; font-weight: 600;">Subject / Title</td>
                  <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-size: 12px; font-weight: 600;">{title}</td>
                </tr>
                <tr>
                  <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-size: 12px; font-weight: 600;">Target Department</td>
                  <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; color: #059669; font-size: 12px; font-weight: 700;">{department}</td>
                </tr>
                <tr>
                  <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-size: 12px; font-weight: 600;">Urgency Level</td>
                  <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; color: #d97706; font-size: 12px; font-weight: 700;">{priority} Priority</td>
                </tr>
                <tr>
                  <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-size: 12px; font-weight: 600;">Location & District</td>
                  <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; color: #334155; font-size: 12px;">{address} ({district})</td>
                </tr>
                <tr>
                  <td style="padding: 12px 16px; color: #64748b; font-size: 12px; font-weight: 600;">Blockchain Ledger Seal</td>
                  <td style="padding: 12px 16px; color: #059669; font-size: 11px; font-family: monospace; word-break: break-all;">{tx_hash}</td>
                </tr>
              </table>

              <!-- Next Steps Notice -->
              <div style="background-color: #f0fdf4; border-left: 4px solid #10b981; padding: 14px 16px; border-radius: 8px; margin-bottom: 24px;">
                <p style="color: #065f46; font-size: 12px; margin: 0; line-height: 1.6;">
                  <strong>What Happens Next:</strong> The designated officer from <strong>{department}</strong> has received this grievance. You will automatically receive email notifications as soon as on-site investigation and remediation begin.
                </p>
              </div>

              <!-- Button CTA -->
              <div style="text-align: center; margin: 28px 0;">
                <a href="http://localhost:5173" style="background-color: #2563eb; color: #ffffff; padding: 12px 28px; border-radius: 24px; font-size: 13px; font-weight: 700; text-decoration: none; display: inline-block;">View Live Dashboard Status</a>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 20px 36px; border-top: 1px solid #e2e8f0; text-align: center;">
              <p style="color: #94a3b8; font-size: 11px; margin: 0;">
                CivicChain AI Smart Governance System • Government of Kerala<br>
                Empowering Citizens with Transparent, Accountable Public Infrastructure.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
"""
    return send_email(to_email, subject, html_body, text_body)


# =====================================================================
# TEMPLATE 3: COMPLAINT ASSIGNED TO OFFICER EMAIL ("Problem Assigned")
# =====================================================================
def send_complaint_assigned_email(to_email: str, citizen_name: str, complaint: Dict[str, Any], officer_name: str = "") -> Dict[str, Any]:
    complaint_code = complaint.get("complaint_code", "CX-ASSIGN")
    title = complaint.get("title", "Civic Grievance")
    department = complaint.get("department", "Assigned Department")
    officer = officer_name or complaint.get("assigned_officer_name") or "Designated Officer"
    priority = complaint.get("priority", "Medium")
    district = complaint.get("district", "Ernakulam")

    subject = f"[CivicChain AI] Problem Assigned to Officer - {complaint_code}"

    text_body = f"""Dear {citizen_name},

Your complaint {complaint_code} has been officially ASSIGNED to a designated nodal officer!

ASSIGNMENT DETAILS:
---------------------------------------------
Complaint ID: {complaint_code}
Subject: {title}
Department: {department}
Assigned Officer: {officer}
Urgency Level: {priority} Priority
District: {district}

The assigned officer has acknowledged your complaint and scheduled on-site inspection. You will receive an email as soon as field operations commence.

Track live status: http://localhost:5173

CivicChain AI • Government of Kerala
"""

    html_body = f"""
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Problem Assigned</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table width="600" border="0" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
          
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 32px 36px; text-align: center;">
              <span style="background-color: rgba(255,255,255,0.2); color: #ffffff; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">Status: Problem Assigned</span>
              <h1 style="color: #ffffff; margin: 12px 0 0 0; font-size: 22px; font-weight: 800;">Officer Assigned</h1>
              <p style="color: #bfdbfe; margin: 4px 0 0 0; font-size: 13px;">Grievance: <strong style="color: #ffffff;">{complaint_code}</strong></p>
            </td>
          </tr>

          <!-- Content Body -->
          <tr>
            <td style="padding: 32px 36px 20px 36px;">
              <p style="color: #334155; font-size: 14px; line-height: 1.6; margin: 0 0 20px 0;">
                Dear <strong>{citizen_name}</strong>,<br>
                Your complaint has been assigned to a department official for field inspection and problem resolution.
              </p>

              <!-- Officer Assignment Card -->
              <div style="background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px; padding: 18px 20px; margin-bottom: 24px;">
                <div style="font-size: 12px; text-transform: uppercase; color: #1d4ed8; font-weight: 700; margin-bottom: 6px;">Assigned Department Officer</div>
                <div style="font-size: 15px; color: #0f172a; font-weight: 800;">{officer}</div>
                <div style="font-size: 12px; color: #475569; margin-top: 4px;">{department}</div>
              </div>

              <!-- Grievance Table -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-size: 12px; font-weight: 600; width: 35%;">Complaint ID</td>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #e2e8f0; color: #1e40af; font-size: 12px; font-weight: 800; font-family: monospace;">{complaint_code}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-size: 12px; font-weight: 600;">Subject</td>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-size: 12px;">{title}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 16px; color: #64748b; font-size: 12px; font-weight: 600;">Priority Level</td>
                  <td style="padding: 10px 16px; color: #d97706; font-size: 12px; font-weight: 700;">{priority} Priority</td>
                </tr>
              </table>

              <!-- Button CTA -->
              <div style="text-align: center; margin: 24px 0;">
                <a href="http://localhost:5173" style="background-color: #2563eb; color: #ffffff; padding: 12px 28px; border-radius: 24px; font-size: 13px; font-weight: 700; text-decoration: none; display: inline-block;">Track On Dashboard</a>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 20px 36px; border-top: 1px solid #e2e8f0; text-align: center;">
              <p style="color: #94a3b8; font-size: 11px; margin: 0;">
                CivicChain AI Smart Governance System • Government of Kerala
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
"""
    return send_email(to_email, subject, html_body, text_body)


# =====================================================================
# TEMPLATE 4: COMPLAINT IN-PROGRESS / TRYING TO RESOLVE EMAIL
# =====================================================================
def send_complaint_in_progress_email(to_email: str, citizen_name: str, complaint: Dict[str, Any], notes: str = "") -> Dict[str, Any]:
    complaint_code = complaint.get("complaint_code", "CX-UPDATE")
    title = complaint.get("title", "Civic Grievance")
    department = complaint.get("department", "Assigned Department")
    officer_name = complaint.get("assigned_officer_name") or "Designated Officer"
    
    subject = f"[CivicChain AI] Action in Progress - Grievance {complaint_code}"

    text_body = f"""Dear {citizen_name},

Action is currently in progress for your complaint {complaint_code}!

GRIEVANCE STATUS: IN PROGRESS / TRYING TO RESOLVE
--------------------------------------------------
Complaint ID: {complaint_code}
Subject: {title}
Department: {department}
Assigned Officer: {officer_name}
Official Inspection Notes: {notes or 'Field maintenance crew and machinery deployed to the site for remediation.'}

Our department team is actively working to resolve this civic issue as swiftly as possible. You will receive another notification once work is officially completed.

Track progress: http://localhost:5173

CivicChain AI • Government of Kerala
"""

    html_body = f"""
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Action in Progress</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table width="600" border="0" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
          
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #d97706 0%, #f59e0b 100%); padding: 32px 36px; text-align: center;">
              <span style="background-color: rgba(255,255,255,0.2); color: #ffffff; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">Status: In Progress</span>
              <h1 style="color: #ffffff; margin: 12px 0 0 0; font-size: 22px; font-weight: 800;">Action in Progress</h1>
              <p style="color: #fef3c7; margin: 4px 0 0 0; font-size: 13px;">Grievance: <strong style="color: #ffffff;">{complaint_code}</strong></p>
            </td>
          </tr>

          <!-- Content Body -->
          <tr>
            <td style="padding: 32px 36px 20px 36px;">
              <p style="color: #334155; font-size: 14px; line-height: 1.6; margin: 0 0 20px 0;">
                Dear <strong>{citizen_name}</strong>,<br>
                We want to update you that departmental work is actively underway to resolve your grievance.
              </p>

              <!-- Status Card -->
              <div style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 12px; padding: 18px 20px; margin-bottom: 24px;">
                <div style="font-size: 13px; color: #92400e; font-weight: 700; margin-bottom: 8px;">Department Field Update:</div>
                <p style="font-size: 13px; color: #78350f; margin: 0; line-height: 1.6;">
                  "{notes or 'Field investigation crew and maintenance machinery have been dispatched to the site to execute necessary repairs and remediation.'}"
                </p>
                <div style="margin-top: 12px; font-size: 11px; color: #b45309; font-weight: 600;">
                  Assigned Official: {officer_name} • {department}
                </div>
              </div>

              <!-- Grievance Brief -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-size: 12px; font-weight: 600; width: 35%;">Subject</td>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-size: 12px;">{title}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 16px; color: #64748b; font-size: 12px; font-weight: 600;">Department</td>
                  <td style="padding: 10px 16px; color: #0f172a; font-size: 12px; font-weight: 600;">{department}</td>
                </tr>
              </table>

              <!-- Button CTA -->
              <div style="text-align: center; margin: 24px 0;">
                <a href="http://localhost:5173" style="background-color: #d97706; color: #ffffff; padding: 12px 28px; border-radius: 24px; font-size: 13px; font-weight: 700; text-decoration: none; display: inline-block;">Track On Dashboard</a>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 20px 36px; border-top: 1px solid #e2e8f0; text-align: center;">
              <p style="color: #94a3b8; font-size: 11px; margin: 0;">
                CivicChain AI Smart Governance System • Government of Kerala
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
"""
    return send_email(to_email, subject, html_body, text_body)


# =====================================================================
# TEMPLATE 4: COMPLAINT RESOLVED EMAIL
# =====================================================================
def send_complaint_resolved_email(
    to_email: str, 
    citizen_name: str, 
    complaint: Dict[str, Any], 
    resolution_notes: str = "", 
    resolution_image_url: Optional[str] = None
) -> Dict[str, Any]:
    complaint_code = complaint.get("complaint_code", "CX-DONE")
    title = complaint.get("title", "Civic Grievance")
    department = complaint.get("department", "Department")
    officer_name = complaint.get("assigned_officer_name") or "Department Officer"
    tx_hash = complaint.get("resolution_tx_hash") or complaint.get("blockchain_tx_hash") or ("0x" + "1"*40)
    
    subject = f"[CivicChain AI] Grievance Resolved - {complaint_code}"

    text_body = f"""Dear {citizen_name},

Good news! Your complaint {complaint_code} has been officially RESOLVED.

RESOLUTION DETAILS:
---------------------------------------------
Complaint ID: {complaint_code}
Subject: {title}
Department: {department}
Resolved By: {officer_name}
Resolution Notes: {resolution_notes or 'Remediation completed according to state quality standards.'}
Blockchain Audit Hash: {tx_hash}

CITIZEN VERIFICATION:
Please log in to the portal to review the photo evidence submitted by the officer and confirm your satisfaction with this resolution.

Portal Link: http://localhost:5173

Thank you for helping build a cleaner, safer Kerala!
Government of Kerala • CivicChain AI
"""

    html_body = f"""
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Grievance Resolved</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table width="600" border="0" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
          
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #15803d 0%, #16a34a 100%); padding: 32px 36px; text-align: center;">
              <span style="background-color: rgba(255,255,255,0.2); color: #ffffff; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">Status: Officially Resolved</span>
              <h1 style="color: #ffffff; margin: 12px 0 0 0; font-size: 22px; font-weight: 800;">Grievance Resolved</h1>
              <p style="color: #dcfce7; margin: 4px 0 0 0; font-size: 13px;">Complaint ID: <strong style="color: #ffffff;">{complaint_code}</strong></p>
            </td>
          </tr>

          <!-- Content Body -->
          <tr>
            <td style="padding: 32px 36px 20px 36px;">
              <p style="color: #334155; font-size: 14px; line-height: 1.6; margin: 0 0 20px 0;">
                Dear <strong>{citizen_name}</strong>,<br>
                We are pleased to inform you that your civic complaint has been addressed and officially resolved by <strong>{department}</strong>.
              </p>

              <!-- Resolution Details Box -->
              <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
                <div style="font-size: 12px; text-transform: uppercase; color: #166534; font-weight: 800; letter-spacing: 0.5px; margin-bottom: 8px;">Official Resolution Notes</div>
                <p style="font-size: 13px; color: #14532d; margin: 0; line-height: 1.6;">
                  "{resolution_notes or 'All repair and remediation works have been executed on-site according to government safety and quality standards.'}"
                </p>
                <div style="margin-top: 14px; font-size: 11px; color: #166534;">
                  Verified by: <strong>{officer_name}</strong> • Cryptographic Ledger Seal: <span style="font-family: monospace;">{tx_hash[:18]}...</span>
                </div>
              </div>

              <!-- Citizen Verification Prompt -->
              <div style="background-color: #eff6ff; border-left: 4px solid #3b82f6; padding: 14px 16px; border-radius: 8px; margin-bottom: 24px;">
                <p style="color: #1e40af; font-size: 12px; margin: 0; line-height: 1.5;">
                  🔍 <strong>Are you satisfied with the resolution?</strong><br>
                  Please visit your dashboard to inspect the official resolution photo and mark your satisfaction, or request escalation if additional work is needed.
                </p>
              </div>

              <!-- Button CTA -->
              <div style="text-align: center; margin: 28px 0;">
                <a href="http://localhost:5173" style="background-color: #16a34a; color: #ffffff; padding: 12px 28px; border-radius: 24px; font-size: 13px; font-weight: 700; text-decoration: none; display: inline-block;">Verify Resolution & Close</a>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 20px 36px; border-top: 1px solid #e2e8f0; text-align: center;">
              <p style="color: #94a3b8; font-size: 11px; margin: 0;">
                CivicChain AI Smart Governance System • Government of Kerala<br>
                Thank you for pair-partnering with local governance for a better Kerala!
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
"""
    return send_email(to_email, subject, html_body, text_body)
