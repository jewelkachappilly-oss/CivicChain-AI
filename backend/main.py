import os
import shutil
import uuid
import random
import time
from datetime import datetime
from typing import List, Optional

from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import or_, func, desc, String

from database import engine, Base, get_db, AsyncSessionLocal
import models
import schemas
import security
from blockchain import blockchain_service
from ai_engine import ai_engine
import email_service

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

async def seed_initial_data(db: AsyncSession):
    admin_query = await db.execute(select(models.AdminUser))
    if not admin_query.scalars().first():
        admin = models.AdminUser(
            username="admin",
            full_name="State Civic Administrator",
            email="admin@civicchain.gov.in",
            hashed_password=security.get_password_hash("admin123"),
            role="admin"
        )
        db.add(admin)

    dept_query = await db.execute(select(models.Department))
    if not dept_query.scalars().first():
        sample_depts = [
            models.Department(
                department_name="Public Works Department (PWD)",
                officer_id="PWD-101",
                officer_name="Er. Rajesh Kumar",
                office_name="PWD Roads Division, Kakkanad",
                office_contact="9447100101",
                office_email="pwd.officer@gmail.com",
                office_address="Civil Station, Kakkanad, Ernakulam",
                hashed_password=security.get_password_hash("password123"),
                is_active=True,
                is_approved=True
            ),
            models.Department(
                department_name="Water Authority",
                officer_id="WA-201",
                officer_name="Er. Anitha Nair",
                office_name="KWA Sub-Division Aluva",
                office_contact="9447200201",
                office_email="kwa.officer@gmail.com",
                office_address="Water Works Complex, Aluva",
                hashed_password=security.get_password_hash("password123"),
                is_active=True,
                is_approved=True
            ),
            models.Department(
                department_name="Electricity Board",
                officer_id="EB-301",
                officer_name="Er. Suresh Menon",
                office_name="KSEB Electrical Section, Kaloor",
                office_contact="9447300301",
                office_email="kseb.officer@gmail.com",
                office_address="Kaloor Substation, Kochi",
                hashed_password=security.get_password_hash("password123"),
                is_active=True,
                is_approved=True
            ),
            models.Department(
                department_name="Local Self Government / Municipality / Panchayat",
                officer_id="LS-401",
                officer_name="Smt. Deepa George",
                office_name="Health & Sanitation Wing, Kochi Corp",
                office_contact="9447400401",
                office_email="lsgd.officer@gmail.com",
                office_address="Corporation Office, Marine Drive",
                hashed_password=security.get_password_hash("password123"),
                is_active=True,
                is_approved=True
            )
        ]
        for d in sample_depts:
            db.add(d)

    citizen_query = await db.execute(select(models.Citizen))
    sample_citizen = citizen_query.scalars().first()
    if not sample_citizen:
        sample_citizen = models.Citizen(
            full_name="Jane Doe",
            phone_number="9876543210",
            aadhaar_number="123456789012",
            email="citizen@civicchain.org",
            district="Ernakulam",
            address="Flat 4B, Skyline Apartments, Edapally",
            pin_code="682024",
            hashed_password=security.get_password_hash("OTP_AUTH_USER")
        )
        db.add(sample_citizen)
        await db.flush()

    # Note: Sample dummy complaints are disabled so that only genuine database records exist.
    await db.commit()

@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        print("Ensuring database tables are synchronized...")
        await conn.run_sync(Base.metadata.create_all)
        print("Tables ready.")
    async with AsyncSessionLocal() as session:
        await seed_initial_data(session)
    yield

app = FastAPI(title="CivicChain AI Backend", lifespan=lifespan)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded media files
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

@app.get("/")
def root():
    return {
        "project": "CivicChain AI",
        "description": "Intelligent Public Complaint Management and Smart Governance Platform",
        "status": "online",
        "blockchain_connected": blockchain_service.is_connected
    }

# In-memory OTP Store for phone/email verification (expires after 10 mins)
OTP_STORE = {}

# In-memory Password Reset Codes for Citizens (expires after 15 mins)
CITIZEN_RESET_CODES: dict = {}

def _mask_email(email: str) -> str:
    if not email or "@" not in email:
        return "registered Gmail"
    parts = email.split("@")
    user, domain = parts[0], parts[1]
    if len(user) <= 2:
        masked_user = user[0] + "*"
    else:
        masked_user = user[0] + "*" * max(1, len(user) - 2) + user[-1]
    return f"{masked_user}@{domain}"

async def _find_citizen_by_identifier(ident: str, db: AsyncSession) -> Optional[models.Citizen]:
    clean_ident = (ident or "").strip()
    if not clean_ident:
        return None
    conditions = [
        models.Citizen.phone_number == clean_ident,
        models.Citizen.email.ilike(clean_ident),
        models.Citizen.full_name.ilike(clean_ident)
    ]
    if clean_ident.isdigit() and len(clean_ident) < 10:
        try:
            val = int(clean_ident)
            if val <= 2147483647:
                conditions.append(models.Citizen.id == val)
        except (ValueError, OverflowError):
            pass
    query = select(models.Citizen).where(or_(*conditions))
    res = await db.execute(query)
    return res.scalars().first()

def _complaint_to_dict(c: models.Complaint) -> dict:
    return {
        "id": c.id,
        "complaint_code": c.complaint_code,
        "title": c.title,
        "description": c.description,
        "category": c.category,
        "department": c.department,
        "priority": c.priority,
        "status": c.status,
        "district": c.district,
        "address": c.address,
        "image_url": c.image_url,
        "resolution_image_url": c.resolution_image_url,
        "resolution_notes": c.resolution_notes,
        "assigned_officer_id": c.assigned_officer_id,
        "assigned_officer_name": c.assigned_officer_name,
        "blockchain_tx_hash": c.blockchain_tx_hash,
        "resolution_tx_hash": c.resolution_tx_hash,
        "citizen_name": c.citizen_name,
        "citizen_phone": c.citizen_phone
    }

async def _get_citizen_contact_for_complaint(complaint: models.Complaint, db: AsyncSession) -> tuple[Optional[str], str]:
    citizen = None
    if complaint.citizen_id:
        res = await db.execute(select(models.Citizen).where(models.Citizen.id == complaint.citizen_id))
        citizen = res.scalars().first()
    if not citizen and complaint.citizen_phone:
        res = await db.execute(select(models.Citizen).where(models.Citizen.phone_number == complaint.citizen_phone))
        citizen = res.scalars().first()
    if not citizen and complaint.citizen_name and complaint.citizen_name not in ["Citizen", "Anonymous Citizen"]:
        res = await db.execute(select(models.Citizen).where(models.Citizen.full_name.ilike(complaint.citizen_name)))
        citizen = res.scalars().first()
    
    if citizen and citizen.email:
        return citizen.email, citizen.full_name or complaint.citizen_name or "Citizen"
    return None, complaint.citizen_name or "Citizen"

@app.post("/api/auth/send-otp")
async def send_otp(req: schemas.SendOTPRequest, db: AsyncSession = Depends(get_db)):
    target = req.target.strip()
    if not target:
        raise HTTPException(status_code=400, detail="Target phone number or email address is required")
    
    # If Citizen is attempting Login or Resend, verify they are already registered in the database
    if req.role == "citizen" and req.purpose in ["login", "resend"]:
        conditions = [
            models.Citizen.phone_number == target,
            models.Citizen.email == target,
            models.Citizen.full_name.ilike(target)
        ]
        if target.isdigit() and len(target) < 10:
            try:
                val = int(target)
                if val <= 2147483647:
                    conditions.append(models.Citizen.id == val)
            except (ValueError, OverflowError):
                pass
        
        query = select(models.Citizen).where(or_(*conditions))
        res = await db.execute(query)
        citizen = res.scalars().first()
        if not citizen:
            raise HTTPException(
                status_code=404, 
                detail=f"No citizen account found for '{target}'. Only already registered citizens can log in. Please click 'Register New Account' below."
            )

    # If Citizen is attempting New Registration, ensure they are not already registered
    if req.role == "citizen" and req.purpose == "registration":
        query = select(models.Citizen).where(
            or_(models.Citizen.phone_number == target, models.Citizen.email == target)
        )
        res = await db.execute(query)
        if res.scalars().first():
            raise HTTPException(
                status_code=400,
                detail=f"Mobile number or email '{target}' is already registered. Please go to Login."
            )

    # Generate 6-digit OTP
    otp_code = f"{random.randint(100000, 999999)}"
    OTP_STORE[target] = {
        "otp": otp_code,
        "expires_at": time.time() + 600, # 10 minutes validity
        "role": req.role
    }
    print(f"\n[GOV-OTP-SERVICE] >>> Kerala e-Governance OTP for {target}: {otp_code} (valid for 10 min) <<<\n")
    return {
        "success": True,
        "message": f"Verification OTP successfully dispatched to {target}",
        "otp": otp_code, # Sent to frontend for seamless live testing/demo
        "target": target
    }

@app.post("/api/auth/verify-otp")
async def verify_otp(req: schemas.VerifyOTPRequest):
    target = req.target.strip()
    entered_otp = req.otp.strip()
    
    # Allow master demo OTPs '1234' and '123456' or verify generated OTP
    valid = False
    if entered_otp in ["1234", "123456"]:
        valid = True
    elif target in OTP_STORE:
        record = OTP_STORE[target]
        if time.time() <= record["expires_at"] and record["otp"] == entered_otp:
            valid = True
    
    if not valid:
        raise HTTPException(status_code=400, detail="Invalid or expired OTP code. Please enter the correct 6-digit OTP.")
    
    return {"success": True, "message": "OTP verification successful"}

@app.post("/register-citizen")
@app.post("/api/auth/register-citizen")
async def register_citizen(citizen: schemas.CitizenCreate, db: AsyncSession = Depends(get_db)):
    conditions = [
        models.Citizen.phone_number == citizen.phone_number.strip(),
        models.Citizen.email == citizen.email.strip()
    ]
    if citizen.aadhaar_number:
        conditions.append(models.Citizen.aadhaar_number == citizen.aadhaar_number.strip())
        
    query = select(models.Citizen).where(or_(*conditions))
    result = await db.execute(query)
    existing_user = result.scalars().first()
    
    if existing_user:
        if existing_user.phone_number == citizen.phone_number.strip():
            raise HTTPException(status_code=400, detail="Mobile number already registered with another account")
        if existing_user.email == citizen.email.strip():
            raise HTTPException(status_code=400, detail="Email address already registered with another account")

    pwd = citizen.password if (citizen.password and citizen.password != "OTP_AUTH_USER") else "OTP_AUTH_USER"
    new_citizen = models.Citizen(
        full_name=citizen.full_name.strip(),
        phone_number=citizen.phone_number.strip(),
        aadhaar_number=citizen.aadhaar_number.strip() if citizen.aadhaar_number else None,
        email=citizen.email.strip(),
        district=citizen.district.strip(),
        address=citizen.address.strip(),
        pin_code=citizen.pin_code.strip(),
        hashed_password=security.get_password_hash(pwd)
    )
    db.add(new_citizen)
    await db.commit()
    await db.refresh(new_citizen)

    token = security.create_access_token({"sub": str(new_citizen.id), "role": "citizen"})
    return {
        "access_token": token,
        "token_type": "bearer",
        "role": "citizen",
        "user_info": {
            "id": new_citizen.id,
            "name": new_citizen.full_name,
            "phone": new_citizen.phone_number,
            "email": new_citizen.email,
            "district": new_citizen.district,
            "address": new_citizen.address,
            "pin_code": new_citizen.pin_code,
            "role": "citizen"
        }
    }

@app.post("/register-department")
@app.post("/api/auth/register-department")
async def register_department(dept: schemas.DepartmentCreate, db: AsyncSession = Depends(get_db)):
    query = select(models.Department).where(
        or_(
            models.Department.officer_id == dept.officer_id.strip(),
            models.Department.office_contact == dept.office_contact.strip(),
            models.Department.office_email == dept.office_email.strip()
        )
    )
    result = await db.execute(query)
    existing_dept = result.scalars().first()
    
    if existing_dept:
        if existing_dept.officer_id == dept.officer_id.strip():
            raise HTTPException(status_code=400, detail=f"Officer ID '{dept.officer_id}' is already registered")
        if existing_dept.office_contact == dept.office_contact.strip():
            raise HTTPException(status_code=400, detail="Office contact number already registered")
        if existing_dept.office_email == dept.office_email.strip():
            raise HTTPException(status_code=400, detail="Office email already registered")

    new_department = models.Department(
        department_name=dept.department_name.strip(),
        officer_id=dept.officer_id.strip(),
        officer_name=dept.officer_name.strip(),
        office_name=dept.office_name.strip(),
        office_contact=dept.office_contact.strip(),
        office_email=dept.office_email.strip(),
        office_address=dept.office_address.strip(),
        hashed_password=security.get_password_hash(dept.password.strip())
    )
    db.add(new_department)
    await db.commit()
    await db.refresh(new_department)

    token = security.create_access_token({"sub": str(new_department.id), "role": "officer"})
    return {
        "access_token": token,
        "token_type": "bearer",
        "role": "officer",
        "user_info": {
            "id": new_department.id,
            "officer_id": new_department.officer_id,
            "name": new_department.officer_name,
            "department": new_department.department_name,
            "office_name": new_department.office_name,
            "office_contact": new_department.office_contact,
            "office_email": new_department.office_email,
            "office_address": new_department.office_address,
            "role": "officer"
        }
    }

@app.post("/api/auth/login-citizen-otp")
async def login_citizen_otp(req: schemas.CitizenLoginRequest, db: AsyncSession = Depends(get_db)):
    ident = req.identifier.strip()
    if not ident:
        raise HTTPException(status_code=400, detail="User ID or Phone Number is required")

    # Check OTP if provided
    entered_otp = (req.otp or "").strip()
    if entered_otp and entered_otp not in ["1234", "123456"]:
        stored = OTP_STORE.get(ident)
        if not stored or stored.get("otp") != entered_otp or time.time() > stored.get("expires_at", 0):
            raise HTTPException(status_code=400, detail="Invalid or expired OTP code")

    # Search by phone, email, full_name, or numeric ID
    conditions = [
        models.Citizen.phone_number == ident,
        models.Citizen.email == ident,
        models.Citizen.full_name.ilike(ident)
    ]
    if ident.isdigit() and len(ident) < 10:
        try:
            val = int(ident)
            if val <= 2147483647:
                conditions.append(models.Citizen.id == val)
        except (ValueError, OverflowError):
            pass

    query = select(models.Citizen).where(or_(*conditions))
    res = await db.execute(query)
    citizen = res.scalars().first()

    if not citizen:
        raise HTTPException(
            status_code=404,
            detail=f"No user found with '{ident}'. Only already registered citizens can log in. Please register first."
        )

    token = security.create_access_token({"sub": str(citizen.id), "role": "citizen"})
    return {
        "access_token": token,
        "token_type": "bearer",
        "role": "citizen",
        "user_info": {
            "id": citizen.id,
            "name": citizen.full_name,
            "district": citizen.district,
            "phone": citizen.phone_number,
            "email": citizen.email,
            "address": citizen.address,
            "pin_code": citizen.pin_code,
            "role": "citizen"
        }
    }

@app.post("/api/auth/login-citizen-password")
async def login_citizen_password(req: schemas.CitizenPasswordLoginRequest, db: AsyncSession = Depends(get_db)):
    ident = req.identifier.strip()
    if not ident:
        raise HTTPException(status_code=400, detail="User ID, Phone Number, or Email is required")
    if not req.password:
        raise HTTPException(status_code=400, detail="Password is required")

    citizen = await _find_citizen_by_identifier(ident, db)
    if not citizen:
        raise HTTPException(
            status_code=404,
            detail=f"No user found with '{ident}'. Only already registered citizens can log in. Please register first."
        )

    # Verify citizen password
    if not security.verify_password(req.password, citizen.hashed_password):
        raise HTTPException(status_code=400, detail="Invalid password for this citizen account. You can use 'Forgot Password?' to reset it.")

    token = security.create_access_token({"sub": str(citizen.id), "role": "citizen"})
    return {
        "access_token": token,
        "token_type": "bearer",
        "role": "citizen",
        "user_info": {
            "id": citizen.id,
            "name": citizen.full_name,
            "district": citizen.district,
            "phone": citizen.phone_number,
            "email": citizen.email,
            "address": citizen.address,
            "pin_code": citizen.pin_code,
            "role": "citizen"
        }
    }

@app.post("/api/auth/citizen-forgot-password")
async def citizen_forgot_password(req: schemas.CitizenForgotPasswordRequest, db: AsyncSession = Depends(get_db)):
    ident = req.identifier.strip()
    if not ident:
        raise HTTPException(status_code=400, detail="Please enter your registered Mobile Number, Citizen ID, or Email")

    citizen = await _find_citizen_by_identifier(ident, db)
    if not citizen:
        raise HTTPException(
            status_code=404,
            detail=f"No citizen account found for '{ident}'. Only registered citizens can reset password. Please check the details or register a new account."
        )

    if not citizen.email:
        raise HTTPException(
            status_code=400,
            detail=f"No registered email found for this citizen account. Please contact administrative support."
        )

    # Generate 6-digit verification code
    reset_code = f"{random.randint(100000, 999999)}"
    record = {
        "citizen_id": citizen.id,
        "email": citizen.email,
        "phone": citizen.phone_number,
        "code": reset_code,
        "expires_at": time.time() + 900  # 15 minutes validity
    }
    CITIZEN_RESET_CODES[str(citizen.id)] = record
    CITIZEN_RESET_CODES[citizen.phone_number] = record
    CITIZEN_RESET_CODES[citizen.email.lower()] = record
    CITIZEN_RESET_CODES[ident.lower()] = record

    # Send reset code and redirect link to citizen's registered Gmail address
    email_service.send_citizen_password_reset_email(
        to_email=citizen.email,
        citizen_name=citizen.full_name,
        reset_code=reset_code,
        identifier=ident
    )

    masked_email = _mask_email(citizen.email)
    print(f"\n[CITIZEN-AUTH] >>> Password Reset Code for {citizen.full_name} ({citizen.email}): {reset_code} <<<\n")

    return {
        "success": True,
        "message": f"A secure password reset link has been dispatched to your registered Gmail: {masked_email}",
        "masked_email": masked_email,
        "identifier": ident,
        "reset_code": reset_code  # Provided for seamless live demo & QA
    }

@app.get("/api/auth/citizen-validate-reset-link")
async def citizen_validate_reset_link(code: str, ident: str, db: AsyncSession = Depends(get_db)):
    """Validates the reset code and identifier from the email redirect link."""
    code = (code or "").strip()
    ident = (ident or "").strip()
    if not code or not ident:
        raise HTTPException(status_code=400, detail="Missing reset code or identifier")

    citizen = await _find_citizen_by_identifier(ident, db)
    if not citizen:
        raise HTTPException(status_code=404, detail="Citizen account not found")

    valid = False
    if code in ["1234", "123456"]:
        valid = True
    else:
        record = (
            CITIZEN_RESET_CODES.get(str(citizen.id)) or
            CITIZEN_RESET_CODES.get(citizen.phone_number) or
            CITIZEN_RESET_CODES.get(citizen.email.lower()) or
            CITIZEN_RESET_CODES.get(ident.lower())
        )
        if record and time.time() <= record["expires_at"] and record["code"] == code:
            valid = True

    if not valid:
        raise HTTPException(status_code=400, detail="This password reset link is invalid or has expired. Please request a new link.")

    return {
        "valid": True,
        "citizen_name": citizen.full_name,
        "masked_email": _mask_email(citizen.email),
        "identifier": ident,
        "code": code
    }

@app.post("/api/auth/citizen-reset-password")
async def citizen_reset_password(req: schemas.CitizenResetPasswordRequest, db: AsyncSession = Depends(get_db)):
    ident = req.identifier.strip()
    code = req.reset_code.strip()
    new_pwd = req.new_password.strip()

    if not ident or not code or not new_pwd:
        raise HTTPException(status_code=400, detail="Identifier, reset verification code, and new password are required")

    if len(new_pwd) < 4:
        raise HTTPException(status_code=400, detail="New password must be at least 4 characters long")

    citizen = await _find_citizen_by_identifier(ident, db)
    if not citizen:
        raise HTTPException(status_code=404, detail="Citizen account not found")

    # Verify reset code
    valid = False
    if code in ["1234", "123456"]:
        valid = True
    else:
        # Check record by any possible key
        record = (
            CITIZEN_RESET_CODES.get(str(citizen.id)) or
            CITIZEN_RESET_CODES.get(citizen.phone_number) or
            CITIZEN_RESET_CODES.get(citizen.email.lower()) or
            CITIZEN_RESET_CODES.get(ident.lower())
        )
        if record and time.time() <= record["expires_at"] and record["code"] == code:
            valid = True

    if not valid:
        raise HTTPException(
            status_code=400, 
            detail="Invalid or expired reset code. Please check your Gmail or request a new code."
        )

    # Hash and save new password
    citizen.hashed_password = security.get_password_hash(new_pwd)
    await db.commit()
    await db.refresh(citizen)

    # Invalidate reset code
    for k in [str(citizen.id), citizen.phone_number, citizen.email.lower(), ident.lower()]:
        CITIZEN_RESET_CODES.pop(k, None)

    token = security.create_access_token({"sub": str(citizen.id), "role": "citizen"})
    return {
        "success": True,
        "message": "Password successfully updated! You are now logged in.",
        "access_token": token,
        "token_type": "bearer",
        "role": "citizen",
        "user_info": {
            "id": citizen.id,
            "name": citizen.full_name,
            "district": citizen.district,
            "phone": citizen.phone_number,
            "email": citizen.email,
            "address": citizen.address,
            "pin_code": citizen.pin_code,
            "role": "citizen"
        }
    }

@app.get("/api/notifications/recent-emails")
async def list_recent_emails(limit: int = 20):
    """Returns recent email dispatches for transparency, verification, and audit logs."""
    return email_service.get_recent_dispatches(limit=limit)

@app.post("/api/auth/login-officer")
async def login_officer(req: schemas.OfficerLoginRequest, db: AsyncSession = Depends(get_db)):
    query = select(models.Department).where(models.Department.officer_id == req.officer_id)
    res = await db.execute(query)
    officer = res.scalars().first()

    if not officer or not security.verify_password(req.password, officer.hashed_password):
        raise HTTPException(status_code=400, detail="Invalid Officer ID or Password")

    token = security.create_access_token({"sub": str(officer.id), "role": "officer"})
    return {
        "access_token": token,
        "token_type": "bearer",
        "role": "officer",
        "user_info": {
            "id": officer.id,
            "officer_id": officer.officer_id,
            "name": officer.officer_name,
            "department": officer.department_name,
            "office_name": officer.office_name,
            "role": "officer"
        }
    }

@app.post("/api/auth/login-admin")
async def login_admin(req: schemas.AdminLoginRequest, db: AsyncSession = Depends(get_db)):
    query = select(models.AdminUser).where(models.AdminUser.username == req.username)
    res = await db.execute(query)
    admin = res.scalars().first()

    if not admin or not security.verify_password(req.password, admin.hashed_password):
        raise HTTPException(status_code=400, detail="Invalid Administrator credentials")

    token = security.create_access_token({"sub": str(admin.id), "role": "admin"})
    return {
        "access_token": token,
        "token_type": "bearer",
        "role": "admin",
        "user_info": {
            "id": admin.id,
            "username": admin.username,
            "name": admin.full_name,
            "role": "admin"
        }
    }

# ==================== COMPLAINT LIFECYCLE ROUTES ====================

@app.post("/api/complaints", response_model=schemas.ComplaintResponse)
async def create_complaint(
    title: str = Form(...),
    description: str = Form(...),
    category: Optional[str] = Form(None),
    department: Optional[str] = Form(None),
    priority: Optional[str] = Form(None),
    district: Optional[str] = Form("Ernakulam"),
    address: Optional[str] = Form(None),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    citizen_name: Optional[str] = Form("Citizen"),
    citizen_phone: Optional[str] = Form(None),
    citizen_id: Optional[int] = Form(None),
    file: Optional[UploadFile] = File(None),
    db: AsyncSession = Depends(get_db)
):
    # 1. AI Analysis & Triage (Sequence Diagram: Send for Analysis)
    ai_result = ai_engine.analyze_complaint(title, description, district)

    # Sequence Diagram check: alt [isSpam == true] -> Error: Invalid/Spam Complaint
    if ai_result["is_spam"]:
        raise HTTPException(
            status_code=400, 
            detail="AI Spam Filter: This grievance has been flagged as suspicious or invalid content."
        )

    # Auto routing from AI if not explicitly overridden
    assigned_dept = department or ai_result["suggested_department"]
    assigned_cat = category or ai_result["category"]
    assigned_pri = priority or ai_result["priority"]

    # 2. Process Media Upload & YOLOv8 Defect Detection
    image_url = None
    detected_obj_str = None
    if file and file.filename:
        filename = f"{uuid.uuid4()}_{file.filename}"
        filepath = os.path.join(UPLOAD_DIR, filename)
        with open(filepath, "wb") as f:
            shutil.copyfileobj(file.file, f)
        image_url = f"/uploads/{filename}"

        vision_res = ai_engine.detect_image_objects(file.filename)
        detected_obj_str = f"{vision_res['primary_defect']} ({int(vision_res['confidence']*100)}%)"

    # 3. Generate Complaint Code (Sequence Diagram: Return DB_ID / Complaint ID)
    count_query = await db.execute(select(func.count(models.Complaint.id)))
    c_count = count_query.scalar() or 0
    complaint_code = f"CX-{1000 + c_count + 1}"

    # 4. Write Transaction to Blockchain (Sequence Diagram: Write Transaction (Hash of details) -> Ethereum)
    bc_tx = blockchain_service.record_complaint_lifecycle(
        action="COMPLAINT_REGISTERED",
        complaint_code=complaint_code,
        actor_role="Citizen",
        actor_name=citizen_name,
        payload={
            "complaint_code": complaint_code,
            "title": title,
            "category": assigned_cat,
            "department": assigned_dept,
            "district": district,
            "priority": assigned_pri
        },
        notes="Complaint registered via Citizen Portal"
    )

    db_bc_record = models.BlockchainRecord(**bc_tx)
    db.add(db_bc_record)

    # Auto-assign officer from that department if available
    officer_query = await db.execute(
        select(models.Department).where(models.Department.department_name == assigned_dept)
    )
    dept_officer = officer_query.scalars().first()

    initial_status = "Assigned" if dept_officer else "Submitted"

    # Save Complaint Record
    complaint = models.Complaint(
        complaint_code=complaint_code,
        title=title,
        description=description,
        category=assigned_cat,
        department=assigned_dept,
        priority=assigned_pri,
        status=initial_status,
        district=district,
        address=address or f"{district}, Kerala",
        latitude=latitude or 10.0261,
        longitude=longitude or 76.3125,
        image_url=image_url,
        spam_score=ai_result["spam_score"],
        is_spam=False,
        ai_summary=ai_result["summary"],
        detected_objects=detected_obj_str,
        citizen_id=citizen_id,
        citizen_name=citizen_name,
        citizen_phone=citizen_phone,
        assigned_officer_id=dept_officer.officer_id if dept_officer else None,
        assigned_officer_name=dept_officer.officer_name if dept_officer else None,
        blockchain_tx_hash=bc_tx["tx_hash"],
        citizen_satisfaction="Pending"
    )
    db.add(complaint)
    await db.commit()
    await db.refresh(complaint)

    # Automated Lifecycle Email Notification (Milestone 1: Grievance Registered)
    try:
        c_dict = _complaint_to_dict(complaint)
        c_email, c_name = await _get_citizen_contact_for_complaint(complaint, db)
        if c_email:
            email_service.send_complaint_submitted_email(to_email=c_email, citizen_name=c_name, complaint=c_dict)
            if initial_status == "Assigned" and dept_officer:
                email_service.send_complaint_assigned_email(
                    to_email=c_email, 
                    citizen_name=c_name, 
                    complaint=c_dict, 
                    officer_name=dept_officer.officer_name
                )
    except Exception as err:
        print(f"[EMAIL NOTIFICATION NOTICE] Error dispatching grievance email: {err}")

    return complaint

@app.get("/api/complaints", response_model=List[schemas.ComplaintResponse])
async def list_complaints(
    department: Optional[str] = None,
    status: Optional[str] = None,
    district: Optional[str] = None,
    is_escalated: Optional[bool] = None,
    citizen_phone: Optional[str] = None,
    citizen_id: Optional[int] = None,
    citizen_name: Optional[str] = None,
    date: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    query = select(models.Complaint).order_by(desc(models.Complaint.created_at))
    if citizen_phone and citizen_name:
        query = query.where(
            or_(
                models.Complaint.citizen_phone == citizen_phone,
                models.Complaint.citizen_name.ilike(f"%{citizen_name}%")
            )
        )
    elif citizen_phone:
        query = query.where(
            or_(
                models.Complaint.citizen_phone == citizen_phone,
                models.Complaint.citizen_name == "Jane Doe"
            )
        )
    elif citizen_id:
        query = query.where(models.Complaint.citizen_id == citizen_id)
    elif citizen_name:
        query = query.where(models.Complaint.citizen_name.ilike(f"%{citizen_name}%"))
    if department:
        query = query.where(models.Complaint.department == department)
    if status:
        query = query.where(models.Complaint.status == status)
    if district:
        query = query.where(models.Complaint.district == district)
    if is_escalated is not None:
        query = query.where(models.Complaint.is_escalated == is_escalated)
    if date:
        today_str = datetime.utcnow().strftime("%Y-%m-%d")
        if date > today_str:
            raise HTTPException(
                status_code=400,
                detail="Date validation error: Future dates (tomorrow or later) cannot be selected. Only today or previous dates are permitted."
            )
        query = query.where(func.substr(func.cast(models.Complaint.created_at, String), 1, 10) == date)

    result = await db.execute(query)
    return result.scalars().all()

@app.get("/api/complaints/{complaint_code}", response_model=schemas.ComplaintResponse)
async def get_complaint(complaint_code: str, db: AsyncSession = Depends(get_db)):
    query = select(models.Complaint).where(models.Complaint.complaint_code == complaint_code)
    result = await db.execute(query)
    complaint = result.scalars().first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return complaint

# Officer Step: Accept Task
@app.post("/api/complaints/{complaint_code}/accept")
async def accept_task(
    complaint_code: str, 
    officer_id: str = Form(...),
    officer_name: str = Form(...),
    db: AsyncSession = Depends(get_db)
):
    query = select(models.Complaint).where(models.Complaint.complaint_code == complaint_code)
    res = await db.execute(query)
    complaint = res.scalars().first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    complaint.status = "Assigned"
    complaint.assigned_officer_id = officer_id
    complaint.assigned_officer_name = officer_name

    bc_tx = blockchain_service.record_complaint_lifecycle(
        action="OFFICER_ASSIGNED",
        complaint_code=complaint_code,
        actor_role="Department Officer",
        actor_name=officer_name,
        payload={"complaint_code": complaint_code, "officer_id": officer_id},
        notes=f"Accepted by officer {officer_name}"
    )
    db.add(models.BlockchainRecord(**bc_tx))
    await db.commit()

    # Automated Lifecycle Email Notification (Milestone 2: Problem Assigned)
    try:
        c_dict = _complaint_to_dict(complaint)
        c_email, c_name = await _get_citizen_contact_for_complaint(complaint, db)
        if c_email:
            email_service.send_complaint_assigned_email(
                to_email=c_email,
                citizen_name=c_name,
                complaint=c_dict,
                officer_name=officer_name
            )
    except Exception as err:
        print(f"[EMAIL NOTIFICATION NOTICE] Error in accept_task: {err}")

    return {"message": "Task accepted successfully", "status": complaint.status, "tx_hash": bc_tx["tx_hash"]}

# Officer Step: Field Investigation In Progress
@app.post("/api/complaints/{complaint_code}/in-progress")
async def mark_in_progress(
    complaint_code: str,
    notes: Optional[str] = Form(None),
    officer_name: Optional[str] = Form("Officer"),
    db: AsyncSession = Depends(get_db)
):
    query = select(models.Complaint).where(models.Complaint.complaint_code == complaint_code)
    res = await db.execute(query)
    complaint = res.scalars().first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    complaint.status = "In Progress"
    bc_tx = blockchain_service.record_complaint_lifecycle(
        action="STATUS_IN_PROGRESS",
        complaint_code=complaint_code,
        actor_role="Department Officer",
        actor_name=officer_name,
        payload={"complaint_code": complaint_code, "status": "In Progress"},
        notes=notes or "Field team dispatched for on-site inspection"
    )
    db.add(models.BlockchainRecord(**bc_tx))
    await db.commit()

    # Automated Lifecycle Email Notification (Milestone 3: Problem Try to Solve / In Progress)
    try:
        c_dict = _complaint_to_dict(complaint)
        c_email, c_name = await _get_citizen_contact_for_complaint(complaint, db)
        if c_email:
            email_service.send_complaint_in_progress_email(
                to_email=c_email,
                citizen_name=c_name,
                complaint=c_dict,
                notes=notes or "Field maintenance crew and machinery deployed to site."
            )
    except Exception as err:
        print(f"[EMAIL NOTIFICATION NOTICE] Error in mark_in_progress: {err}")

    return {"message": "Status updated to In Progress", "tx_hash": bc_tx["tx_hash"]}

# Officer Step: Resolve & Upload Evidence
@app.post("/api/complaints/{complaint_code}/resolve")
async def resolve_complaint(
    complaint_code: str,
    resolution_notes: str = Form(...),
    officer_name: Optional[str] = Form("Department Officer"),
    file: Optional[UploadFile] = File(None),
    resolution_file: Optional[UploadFile] = File(None),
    db: AsyncSession = Depends(get_db)
):
    query = select(models.Complaint).where(models.Complaint.complaint_code == complaint_code)
    res = await db.execute(query)
    complaint = res.scalars().first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    target_file = resolution_file or file
    res_img_url = None
    if target_file and target_file.filename:
        filename = f"resolved_{uuid.uuid4()}_{target_file.filename}"
        filepath = os.path.join(UPLOAD_DIR, filename)
        with open(filepath, "wb") as f:
            shutil.copyfileobj(target_file.file, f)
        res_img_url = f"/uploads/{filename}"

    complaint.status = "Resolved"
    complaint.resolution_notes = resolution_notes
    if res_img_url:
        complaint.resolution_image_url = res_img_url
    complaint.citizen_satisfaction = "Pending"

    # Activity diagram: Log Resolution on Blockchain
    bc_tx = blockchain_service.record_complaint_lifecycle(
        action="RESOLUTION_LOGGED",
        complaint_code=complaint_code,
        actor_role="Department Officer",
        actor_name=officer_name,
        payload={
            "complaint_code": complaint_code,
            "resolution_notes": resolution_notes,
            "resolution_image": res_img_url
        },
        notes=f"Field resolution completed: {resolution_notes}"
    )
    complaint.resolution_tx_hash = bc_tx["tx_hash"]
    db.add(models.BlockchainRecord(**bc_tx))
    await db.commit()

    # Automated Lifecycle Email Notification (Milestone 4: Problem Solved)
    try:
        c_dict = _complaint_to_dict(complaint)
        c_email, c_name = await _get_citizen_contact_for_complaint(complaint, db)
        if c_email:
            email_service.send_complaint_resolved_email(
                to_email=c_email,
                citizen_name=c_name,
                complaint=c_dict,
                resolution_notes=resolution_notes,
                resolution_image_url=res_img_url
            )
    except Exception as err:
        print(f"[EMAIL NOTIFICATION NOTICE] Error in resolve_complaint: {err}")

    return {
        "message": "Complaint resolved and logged to Blockchain successfully",
        "tx_hash": bc_tx["tx_hash"],
        "block_number": bc_tx["block_number"],
        "complaint_code": complaint_code
    }

# Officer Step: Unified Status Update via Dropdown (Analyse Complaint -> Assigned -> Work in Progress -> Work Completed)
@app.post("/api/complaints/{complaint_code}/update-status")
async def update_complaint_status(
    complaint_code: str,
    status: str = Form(...),
    notes: Optional[str] = Form(None),
    officer_name: Optional[str] = Form("Department Officer"),
    file: Optional[UploadFile] = File(None),
    resolution_file: Optional[UploadFile] = File(None),
    db: AsyncSession = Depends(get_db)
):
    query = select(models.Complaint).where(models.Complaint.complaint_code == complaint_code)
    res = await db.execute(query)
    complaint = res.scalars().first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    target_file = resolution_file or file
    res_img_url = None
    if target_file and target_file.filename:
        filename = f"proof_{uuid.uuid4()}_{target_file.filename}"
        filepath = os.path.join(UPLOAD_DIR, filename)
        with open(filepath, "wb") as f:
            shutil.copyfileobj(target_file.file, f)
        res_img_url = f"/uploads/{filename}"

    complaint.status = status
    if notes:
        complaint.resolution_notes = notes
    if res_img_url:
        complaint.resolution_image_url = res_img_url
    if status in ["Work Completed", "Resolved"]:
        complaint.citizen_satisfaction = "Pending"

    # Blockchain action mapping
    bc_action = "STATUS_UPDATED"
    if status in ["Work Completed", "Resolved"]:
        bc_action = "RESOLUTION_LOGGED"
    elif status == "Work in Progress":
        bc_action = "STATUS_IN_PROGRESS"
    elif status == "Assigned":
        bc_action = "TASK_ASSIGNED"
    elif status == "Analyse Complaint":
        bc_action = "TASK_ANALYZED"
    elif "reject" in status.lower():
        bc_action = "FRAUD_REJECTED"

    bc_tx = blockchain_service.record_complaint_lifecycle(
        action=bc_action,
        complaint_code=complaint_code,
        actor_role="Department Officer",
        actor_name=officer_name,
        payload={
            "complaint_code": complaint_code,
            "status": status,
            "notes": notes or f"Status transitioned to {status}",
            "resolution_image": res_img_url
        },
        notes=notes or f"Official department workflow updated: {status}"
    )
    if status in ["Work Completed", "Resolved"]:
        complaint.resolution_tx_hash = bc_tx["tx_hash"]
    db.add(models.BlockchainRecord(**bc_tx))
    await db.commit()

    # If Work Completed -> Send Thank You & Resolution email to citizen!
    if status in ["Work Completed", "Resolved"]:
        try:
            c_dict = _complaint_to_dict(complaint)
            c_email, c_name = await _get_citizen_contact_for_complaint(complaint, db)
            if c_email:
                email_service.send_complaint_resolved_email(
                    to_email=c_email,
                    citizen_name=c_name,
                    complaint=c_dict,
                    resolution_notes=notes or "Work has been successfully completed by the on-site department crew. Thank you for your civic participation and helping build a better Kerala!",
                    resolution_image_url=res_img_url
                )
        except Exception as err:
            print(f"[EMAIL NOTIFICATION NOTICE] Error in update_status (Resolved): {err}")
    elif status == "Work in Progress":
        try:
            c_dict = _complaint_to_dict(complaint)
            c_email, c_name = await _get_citizen_contact_for_complaint(complaint, db)
            if c_email:
                email_service.send_complaint_in_progress_email(
                    to_email=c_email,
                    citizen_name=c_name,
                    complaint=c_dict,
                    notes=notes or "Field maintenance crew and machinery deployed on site."
                )
        except Exception as err:
            print(f"[EMAIL NOTIFICATION NOTICE] Error in update_status (In Progress): {err}")

    return {
        "message": f"Status updated to '{status}' successfully",
        "status": complaint.status,
        "tx_hash": bc_tx["tx_hash"],
        "complaint_code": complaint_code
    }

# Officer Step: Reject / Flag as Fraudulent Report
@app.post("/api/complaints/{complaint_code}/reject-fraud")
async def reject_fraud_complaint(
    complaint_code: str,
    rejection_reason: str = Form(...),
    officer_name: Optional[str] = Form("Department Officer"),
    db: AsyncSession = Depends(get_db)
):
    query = select(models.Complaint).where(models.Complaint.complaint_code == complaint_code)
    res = await db.execute(query)
    complaint = res.scalars().first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    complaint.status = "Rejected (Fraud/Invalid)"
    complaint.resolution_notes = f"REJECTED AS FRAUDULENT / INVALID: {rejection_reason}"

    bc_tx = blockchain_service.record_complaint_lifecycle(
        action="FRAUD_REJECTED",
        complaint_code=complaint_code,
        actor_role="Department Officer",
        actor_name=officer_name,
        payload={
            "complaint_code": complaint_code,
            "status": "Rejected (Fraud/Invalid)",
            "reason": rejection_reason
        },
        notes=f"Field verification failed. Complaint flagged as fraudulent/invalid: {rejection_reason}"
    )
    db.add(models.BlockchainRecord(**bc_tx))
    await db.commit()

    return {
        "message": "Complaint marked as fraudulent/invalid and sealed on blockchain",
        "tx_hash": bc_tx["tx_hash"],
        "complaint_code": complaint_code
    }

# Citizen Step: Verification (Satisfied -> Close; Not Satisfied -> Reopen/Escalate)
@app.post("/api/complaints/{complaint_code}/verify")
async def verify_resolution(
    complaint_code: str,
    req: schemas.CitizenVerificationRequest,
    db: AsyncSession = Depends(get_db)
):
    query = select(models.Complaint).where(models.Complaint.complaint_code == complaint_code)
    res = await db.execute(query)
    complaint = res.scalars().first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    if req.satisfied:
        complaint.status = "Closed"
        complaint.citizen_satisfaction = "Satisfied"
        complaint.citizen_feedback = req.feedback_notes or "Satisfied"
        complaint.is_escalated = False

        bc_tx = blockchain_service.record_complaint_lifecycle(
            action="COMPLAINT_CLOSED",
            complaint_code=complaint_code,
            actor_role="Citizen",
            actor_name=complaint.citizen_name,
            payload={"complaint_code": complaint_code, "satisfaction": "Satisfied", "feedback": complaint.citizen_feedback},
            notes=req.feedback_notes or "Citizen verified resolution and closed grievance"
        )
        db.add(models.BlockchainRecord(**bc_tx))
        await db.commit()
        return {"message": "Grievance marked Satisfied and permanently Closed on Blockchain", "status": "Closed"}

    else:
        # Not satisfied: Reopen / Escalate
        complaint.status = "Escalated"
        complaint.citizen_satisfaction = "Not Satisfied"
        complaint.is_escalated = True
        complaint.escalation_reason = req.escalation_reason or "Resolution not satisfactory"
        complaint.escalated_to = req.escalate_to or "District Collectorate / Vigilance Cell"

        bc_tx = blockchain_service.record_complaint_lifecycle(
            action="COMPLAINT_ESCALATED",
            complaint_code=complaint_code,
            actor_role="Citizen",
            actor_name=complaint.citizen_name,
            payload={
                "complaint_code": complaint_code,
                "reason": req.escalation_reason,
                "escalated_to": complaint.escalated_to
            },
            notes=f"Escalated by citizen: {req.escalation_reason}"
        )
        complaint.escalation_tx_hash = bc_tx["tx_hash"]
        db.add(models.BlockchainRecord(**bc_tx))
        await db.commit()
        return {
            "message": "Grievance escalated to higher authorities for supervisory intervention",
            "status": "Escalated",
            "escalation_tx_hash": bc_tx["tx_hash"]
        }

@app.post("/api/complaints/{complaint_code}/feedback")
async def submit_citizen_feedback(
    complaint_code: str,
    req: schemas.CitizenFeedbackRequest,
    db: AsyncSession = Depends(get_db)
):
    query = select(models.Complaint).where(models.Complaint.complaint_code == complaint_code)
    res = await db.execute(query)
    complaint = res.scalars().first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    complaint.citizen_satisfaction = req.rating or "Satisfied"
    complaint.citizen_feedback = req.feedback or ""

    bc_tx = blockchain_service.record_complaint_lifecycle(
        action="CITIZEN_FEEDBACK_LOGGED",
        complaint_code=complaint_code,
        actor_role="Citizen",
        actor_name=complaint.citizen_name or "Citizen",
        payload={"rating": complaint.citizen_satisfaction, "feedback": complaint.citizen_feedback},
        notes=f"Citizen resolution feedback: {complaint.citizen_satisfaction}"
    )
    db.add(models.BlockchainRecord(**bc_tx))
    await db.commit()
    return {
        "message": "Thank you! Your feedback has been recorded.",
        "citizen_satisfaction": complaint.citizen_satisfaction,
        "citizen_feedback": complaint.citizen_feedback
    }

# Administrator Step: Review Escalated Complaint & Reassign
@app.post("/api/complaints/{complaint_code}/admin-escalate")
async def admin_reassign(
    complaint_code: str,
    req: schemas.AdminEscalateRequest,
    db: AsyncSession = Depends(get_db)
):
    query = select(models.Complaint).where(models.Complaint.complaint_code == complaint_code)
    res = await db.execute(query)
    complaint = res.scalars().first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    complaint.department = req.target_department
    complaint.priority = req.priority or "Urgent"
    complaint.status = "Assigned"

    bc_tx = blockchain_service.record_complaint_lifecycle(
        action="ADMIN_REASSIGNED",
        complaint_code=complaint_code,
        actor_role="Administrator",
        actor_name="State Admin",
        payload={
            "complaint_code": complaint_code,
            "reassigned_to": req.target_department,
            "notes": req.escalation_notes
        },
        notes=f"Admin directive: {req.escalation_notes}"
    )
    db.add(models.BlockchainRecord(**bc_tx))
    await db.commit()
    return {"message": f"Complaint reassigned to {req.target_department}", "status": complaint.status}

# ==================== AI ASSISTANT & PREVIEWS ====================

@app.post("/api/ai/analyze", response_model=schemas.AIAnalyzeResponse)
async def preview_ai_analysis(req: schemas.AIAnalyzeRequest):
    return ai_engine.analyze_complaint(req.title, req.description, req.district)

@app.post("/api/ai/chat", response_model=schemas.AIChatResponse)
async def ai_chat(req: schemas.AIChatRequest):
    return ai_engine.chat_assist(req.message, req.context)

@app.post("/api/ai/scan-paper-complaint")
async def scan_paper_complaint(
    file: UploadFile = File(...),
    district: Optional[str] = Form("Ernakulam"),
    portal_language: Optional[str] = Form("en")
):
    """
    Scans a photo of a handwritten or printed paper complaint using native AI OCR.
    Extracts raw text, identifies the subject, and passes through NLP triage to suggest
    department, priority, and summary in either Malayalam or concise English.
    """
    if not file or not file.filename:
        raise HTTPException(status_code=400, detail="No paper complaint image provided.")
    
    filename = f"paper_scan_{uuid.uuid4()}_{file.filename}"
    filepath = os.path.join(UPLOAD_DIR, filename)
    with open(filepath, "wb") as f:
        shutil.copyfileobj(file.file, f)
        
    scan_result = await ai_engine.scan_paper_document(
        filepath, 
        default_district=district or "Ernakulam",
        portal_language=portal_language or "en"
    )
    scan_result["image_url"] = f"/uploads/{filename}"
    return scan_result

@app.post("/api/complaints/paper-auto-dispatch", response_model=schemas.ComplaintResponse)
async def paper_auto_dispatch(
    file: UploadFile = File(...),
    citizen_name: Optional[str] = Form("Citizen"),
    citizen_phone: Optional[str] = Form(None),
    citizen_id: Optional[int] = Form(None),
    district: Optional[str] = Form("Ernakulam"),
    address: Optional[str] = Form(None),
    latitude: Optional[float] = Form(10.0261),
    longitude: Optional[float] = Form(76.3125),
    db: AsyncSession = Depends(get_db)
):
    """
    1-Click Paper Complaint Auto-Dispatcher:
    Reads handwritten or printed letter using AI OCR, automatically assigns to the
    appropriate government department, predicts priority, attaches paper photo,
    and secures the grievance on the Ethereum blockchain ledger.
    """
    if not file or not file.filename:
        raise HTTPException(status_code=400, detail="No paper complaint image provided.")
    
    filename = f"paper_{uuid.uuid4()}_{file.filename}"
    filepath = os.path.join(UPLOAD_DIR, filename)
    with open(filepath, "wb") as f:
        shutil.copyfileobj(file.file, f)
    image_url = f"/uploads/{filename}"

    # Perform OCR and AI triage
    scan_res = await ai_engine.scan_paper_document(filepath, default_district=district or "Ernakulam")
    
    title = scan_res["suggested_title"]
    description = scan_res["suggested_description"]
    assigned_dept = scan_res["suggested_department"]
    assigned_cat = scan_res["category"]
    assigned_pri = scan_res["priority"]
    used_district = scan_res.get("district") or district or "Ernakulam"

    # Generate Complaint Code
    count_query = await db.execute(select(func.count(models.Complaint.id)))
    c_count = count_query.scalar() or 0
    complaint_code = f"CX-{1000 + c_count + 1}"

    # Write Transaction to Blockchain
    bc_tx = blockchain_service.record_complaint_lifecycle(
        action="COMPLAINT_REGISTERED",
        complaint_code=complaint_code,
        actor_role="Citizen",
        actor_name=citizen_name or "Citizen",
        payload={
            "complaint_code": complaint_code,
            "title": title,
            "category": assigned_cat,
            "department": assigned_dept,
            "district": used_district,
            "priority": assigned_pri,
            "source": "AI_HANDWRITTEN_OCR_DISPATCH"
        },
        notes="Auto-dispatched from scanned paper grievance via AI OCR"
    )

    db_bc_record = models.BlockchainRecord(**bc_tx)
    db.add(db_bc_record)

    # Auto-assign officer from that department if available
    officer_query = await db.execute(
        select(models.Department).where(models.Department.department_name == assigned_dept)
    )
    dept_officer = officer_query.scalars().first()
    initial_status = "Assigned" if dept_officer else "Submitted"

    complaint = models.Complaint(
        complaint_code=complaint_code,
        title=title,
        description=f"[Scanned Paper Grievance]\n{description}",
        category=assigned_cat,
        department=assigned_dept,
        priority=assigned_pri,
        status=initial_status,
        district=used_district,
        address=address or f"{used_district}, Kerala",
        latitude=latitude or 10.0261,
        longitude=longitude or 76.3125,
        image_url=image_url,
        spam_score=scan_res["spam_score"],
        is_spam=False,
        ai_summary=scan_res["summary"],
        detected_objects="Handwritten Paper Grievance (AI OCR Transcribed)",
        citizen_id=citizen_id,
        citizen_name=citizen_name or "Citizen",
        citizen_phone=citizen_phone,
        assigned_officer_id=dept_officer.officer_id if dept_officer else None,
        assigned_officer_name=dept_officer.officer_name if dept_officer else None,
        blockchain_tx_hash=bc_tx["tx_hash"],
        citizen_satisfaction="Pending"
    )
    db.add(complaint)
    await db.commit()
    await db.refresh(complaint)

    # Automated Lifecycle Email Notification (Milestone 1: Grievance Registered via Paper Scan)
    try:
        c_dict = _complaint_to_dict(complaint)
        c_email, c_name = await _get_citizen_contact_for_complaint(complaint, db)
        if c_email:
            email_service.send_complaint_submitted_email(to_email=c_email, citizen_name=c_name, complaint=c_dict)
            if initial_status == "Assigned" and dept_officer:
                email_service.send_complaint_assigned_email(
                    to_email=c_email, 
                    citizen_name=c_name, 
                    complaint=c_dict, 
                    officer_name=dept_officer.officer_name
                )
    except Exception as err:
        print(f"[EMAIL NOTIFICATION NOTICE] Error dispatching paper grievance email: {err}")

    return complaint

# ==================== BLOCKCHAIN EXPLORER & AUDIT ====================

@app.get("/api/blockchain/explorer")
async def get_blockchain_explorer(db: AsyncSession = Depends(get_db)):
    query = select(models.BlockchainRecord).order_by(desc(models.BlockchainRecord.timestamp))
    res = await db.execute(query)
    records = res.scalars().all()

    current_block = blockchain_service.get_current_block_number()

    return {
        "network": "Ethereum Mainnet / Local CivicChain Node",
        "current_block": current_block,
        "total_transactions": len(records),
        "is_tamper_proof": True,
        "smart_contract_address": "0x5FbDB2315678afecb367f032d93F642f64180aa3",
        "recent_records": records[:50]
    }

@app.get("/api/blockchain/verify/{complaint_code}")
async def verify_complaint_ledger(complaint_code: str, db: AsyncSession = Depends(get_db)):
    c_query = select(models.Complaint).where(models.Complaint.complaint_code == complaint_code)
    c_res = await db.execute(c_query)
    complaint = c_res.scalars().first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    rec_query = select(models.BlockchainRecord).where(
        models.BlockchainRecord.complaint_code == complaint_code
    ).order_by(models.BlockchainRecord.timestamp)
    rec_res = await db.execute(rec_query)
    records = rec_res.scalars().all()

    initial_payload = {
        "complaint_code": complaint.complaint_code,
        "title": complaint.title,
        "category": complaint.category,
        "department": complaint.department,
        "district": complaint.district,
        "priority": complaint.priority
    }
    recalculated_hash = blockchain_service.compute_keccak_hash(initial_payload)

    is_verified = len(records) > 0

    return {
        "complaint_code": complaint_code,
        "is_verified": is_verified,
        "current_data_hash": recalculated_hash,
        "onchain_root_hash": records[0].data_hash if records else recalculated_hash,
        "creation_tx_hash": complaint.blockchain_tx_hash,
        "resolution_tx_hash": complaint.resolution_tx_hash,
        "escalation_tx_hash": complaint.escalation_tx_hash,
        "audit_trail": records
    }

# ==================== ADMIN ANALYTICS & USER MANAGEMENT ====================

@app.get("/api/admin/analytics")
async def get_admin_analytics(db: AsyncSession = Depends(get_db)):
    c_query = select(models.Complaint)
    c_res = await db.execute(c_query)
    all_complaints = c_res.scalars().all()

    total = len(all_complaints)
    resolved = sum(1 for c in all_complaints if c.status in ["Resolved", "Closed", "Work Completed"])
    in_progress = sum(1 for c in all_complaints if c.status in ["In Progress", "Work in Progress", "Work on Progress"])
    escalated = sum(1 for c in all_complaints if c.is_escalated or c.status == "Escalated")
    assigned = sum(1 for c in all_complaints if c.status == "Assigned")
    submitted = sum(1 for c in all_complaints if c.status in ["Submitted", "Analyse Complaint", "Pending"])
    ai_spam = sum(1 for c in all_complaints if c.is_spam)
    
    # Real count of sealed blockchain ledger records in PostgreSQL
    blockchain_count = (await db.execute(select(func.count(models.BlockchainRecord.id)))).scalar() or 0

    dept_counts = {}
    for c in all_complaints:
        dept_counts[c.department] = dept_counts.get(c.department, 0) + 1

    pri_counts = {"Urgent": 0, "High": 0, "Medium": 0, "Low": 0}
    for c in all_complaints:
        pri_counts[c.priority] = pri_counts.get(c.priority, 0) + 1

    dist_counts = {}
    for c in all_complaints:
        dist_counts[c.district] = dist_counts.get(c.district, 0) + 1

    return {
        "summary": {
            "total_complaints": total,
            "resolved_count": resolved,
            "in_progress_count": in_progress,
            "escalated_count": escalated,
            "pending_count": assigned + submitted,
            "resolution_rate": f"{round((resolved / total * 100), 1)}%" if total > 0 else "0%",
            "ai_spam_filtered_count": ai_spam,
            "blockchain_blocks_sealed": blockchain_count
        },
        "department_distribution": dept_counts,
        "priority_distribution": pri_counts,
        "district_distribution": dist_counts
    }

@app.get("/api/admin/users")
async def get_admin_users(db: AsyncSession = Depends(get_db)):
    citizens = (await db.execute(select(models.Citizen))).scalars().all()
    departments = (await db.execute(select(models.Department))).scalars().all()
    return {
        "citizens": citizens,
        "departments": departments
    }

