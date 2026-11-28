from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel

# --- CITIZEN SCHEMAS ---
class CitizenCreate(BaseModel):
    full_name: str
    phone_number: str
    address: str
    email: str
    pin_code: str
    district: str
    aadhaar_number: Optional[str] = None
    password: Optional[str] = "OTP_AUTH_USER"
    otp: Optional[str] = None

class CitizenResponse(BaseModel):
    id: int
    full_name: str
    phone_number: str
    aadhaar_number: Optional[str] = None
    email: Optional[str] = None
    district: Optional[str] = None
    address: Optional[str] = None
    pin_code: Optional[str] = None
    is_active: bool
    role: str = "citizen"
    
    class Config:
        from_attributes = True

# --- DEPARTMENT SCHEMAS ---
class DepartmentCreate(BaseModel):
    department_name: str
    officer_id: str
    officer_name: str
    office_name: str
    office_address: str
    office_contact: str
    office_email: str
    password: str
    otp: Optional[str] = None

class DepartmentResponse(BaseModel):
    id: int
    department_name: str
    officer_name: str
    officer_id: str
    office_name: Optional[str] = None
    office_contact: Optional[str] = None
    office_email: Optional[str] = None
    office_address: Optional[str] = None
    is_active: bool
    is_approved: bool = True
    role: str = "officer"
    
    class Config:
        from_attributes = True

# --- OTP SCHEMAS ---
class SendOTPRequest(BaseModel):
    target: str # phone or email
    role: Optional[str] = "citizen"
    purpose: Optional[str] = "registration"

class VerifyOTPRequest(BaseModel):
    target: str
    otp: str

# --- AUTH SCHEMAS ---
class CitizenLoginRequest(BaseModel):
    identifier: str # phone or aadhaar or email
    otp: Optional[str] = "1234"

class CitizenPasswordLoginRequest(BaseModel):
    identifier: str # phone or email or user ID
    password: str

class CitizenForgotPasswordRequest(BaseModel):
    identifier: str # phone or email or user ID

class CitizenResetPasswordRequest(BaseModel):
    identifier: str
    reset_code: str
    new_password: str

class OfficerLoginRequest(BaseModel):
    officer_id: str
    password: str

class AdminLoginRequest(BaseModel):
    username: str
    password: str

class AuthTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user_info: dict

# --- COMPLAINT SCHEMAS ---
class ComplaintCreate(BaseModel):
    title: str
    description: str
    category: Optional[str] = None
    department: Optional[str] = None
    priority: Optional[str] = None
    district: Optional[str] = "Ernakulam"
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    image_url: Optional[str] = None
    citizen_name: Optional[str] = "Citizen"
    citizen_phone: Optional[str] = None
    citizen_id: Optional[int] = None

class ComplaintResponse(BaseModel):
    id: int
    complaint_code: str
    title: str
    description: str
    category: str
    department: str
    priority: str
    status: str
    district: str
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    image_url: Optional[str] = None
    resolution_image_url: Optional[str] = None
    resolution_notes: Optional[str] = None
    spam_score: float
    is_spam: bool
    ai_summary: Optional[str] = None
    detected_objects: Optional[str] = None
    citizen_name: str
    assigned_officer_name: Optional[str] = None
    blockchain_tx_hash: Optional[str] = None
    resolution_tx_hash: Optional[str] = None
    escalation_tx_hash: Optional[str] = None
    citizen_satisfaction: str
    citizen_feedback: Optional[str] = None
    escalation_reason: Optional[str] = None
    escalated_to: Optional[str] = None
    is_escalated: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class StatusUpdateRequest(BaseModel):
    status: str
    notes: Optional[str] = None
    officer_id: Optional[str] = None
    officer_name: Optional[str] = None

class ResolutionSubmitRequest(BaseModel):
    resolution_notes: str
    resolution_image_url: Optional[str] = None
    officer_id: Optional[str] = None
    officer_name: Optional[str] = None

class CitizenVerificationRequest(BaseModel):
    satisfied: bool
    feedback_notes: Optional[str] = None
    escalation_reason: Optional[str] = None
    escalate_to: Optional[str] = "District Collectorate / Vigilance Cell"

class CitizenFeedbackRequest(BaseModel):
    rating: Optional[str] = "Satisfied"
    feedback: Optional[str] = None

class AdminEscalateRequest(BaseModel):
    target_department: str
    escalation_notes: str
    priority: Optional[str] = "Urgent"

# --- AI SCHEMAS ---
class AIAnalyzeRequest(BaseModel):
    title: str
    description: str
    district: Optional[str] = "Ernakulam"

class AIAnalyzeResponse(BaseModel):
    category: str
    suggested_department: str
    priority: str
    spam_score: float
    is_spam: bool
    summary: str
    keywords: List[str]
    detected_issue: Optional[str] = None

class AIChatRequest(BaseModel):
    message: str
    history: Optional[List[dict]] = None
    context: Optional[dict] = None

class AIChatResponse(BaseModel):
    response: str
    suggested_action: Optional[str] = None

# --- BLOCKCHAIN SCHEMAS ---
class BlockchainRecordResponse(BaseModel):
    id: int
    tx_hash: str
    block_number: int
    action: str
    complaint_code: str
    actor_role: str
    actor_name: str
    data_hash: str
    details: Optional[str] = None
    timestamp: datetime

    class Config:
        from_attributes = True

class BlockchainVerificationResponse(BaseModel):
    complaint_code: str
    is_verified: bool
    tx_hash: Optional[str]
    block_number: Optional[int]
    audit_trail: List[BlockchainRecordResponse]