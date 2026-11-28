from datetime import datetime
from typing import Optional
from sqlalchemy import Text, Float, DateTime, Boolean, Integer, String
from sqlalchemy.orm import Mapped, mapped_column
from database import Base

class Citizen(Base):
    __tablename__ = "citizens"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    full_name: Mapped[str] = mapped_column(String(150))
    phone_number: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    aadhaar_number: Mapped[Optional[str]] = mapped_column(String(20), unique=True, index=True, nullable=True)
    email: Mapped[str] = mapped_column(String(150), unique=True)
    district: Mapped[str] = mapped_column(String(100))
    address: Mapped[str] = mapped_column(Text)
    pin_code: Mapped[str] = mapped_column(String(10))
    hashed_password: Mapped[str] = mapped_column(String(255), default="OTP_AUTH_USER")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

class Department(Base):
    __tablename__ = "departments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    department_name: Mapped[str] = mapped_column(String(150))
    officer_id: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    officer_name: Mapped[str] = mapped_column(String(150))
    office_name: Mapped[str] = mapped_column(String(150))
    office_contact: Mapped[str] = mapped_column(String(20), unique=True)
    office_email: Mapped[str] = mapped_column(String(150), unique=True)
    office_address: Mapped[str] = mapped_column(Text)
    hashed_password: Mapped[str] = mapped_column(String(255))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    is_approved: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

class Complaint(Base):
    __tablename__ = "complaints"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    complaint_code: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    category: Mapped[str] = mapped_column(String(100), index=True)
    department: Mapped[str] = mapped_column(String(150), index=True)
    priority: Mapped[str] = mapped_column(String(20), default="Medium") # Urgent, High, Medium, Low
    status: Mapped[str] = mapped_column(String(50), default="Submitted") # Submitted, Assigned, In Progress, Resolved, Closed, Escalated
    
    # Location & Media
    latitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    longitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    address: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    district: Mapped[str] = mapped_column(String(100), default="Ernakulam")
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    
    # Resolution Evidence
    resolution_image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    resolution_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    # AI Triage & Analysis
    spam_score: Mapped[float] = mapped_column(Float, default=0.0)
    is_spam: Mapped[bool] = mapped_column(Boolean, default=False)
    ai_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    detected_objects: Mapped[Optional[str]] = mapped_column(String(255), nullable=True) # e.g. "Pothole (92%), Road Crack (84%)"
    
    # Citizen & Officer Relations
    citizen_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    citizen_name: Mapped[str] = mapped_column(String(150), default="Anonymous Citizen")
    citizen_phone: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    assigned_officer_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    assigned_officer_name: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    
    # Blockchain Hashes
    blockchain_tx_hash: Mapped[Optional[str]] = mapped_column(String(100), nullable=True, index=True)
    resolution_tx_hash: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    escalation_tx_hash: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    
    # Citizen Satisfaction Verification & Escalation
    citizen_satisfaction: Mapped[str] = mapped_column(String(50), default="Pending") # Pending, Satisfied, Not Satisfied, etc.
    citizen_feedback: Mapped[Optional[str]] = mapped_column(Text, nullable=True) # Comments submitted by citizen
    escalation_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    escalated_to: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    is_escalated: Mapped[bool] = mapped_column(Boolean, default=False)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class BlockchainRecord(Base):
    __tablename__ = "blockchain_records"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    tx_hash: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    block_number: Mapped[int] = mapped_column(Integer, index=True)
    action: Mapped[str] = mapped_column(String(100)) # COMPLAINT_REGISTERED, IN_PROGRESS, RESOLVED, ESCALATED, CLOSED
    complaint_code: Mapped[str] = mapped_column(String(50), index=True)
    actor_role: Mapped[str] = mapped_column(String(50)) # Citizen, Officer, Admin
    actor_name: Mapped[str] = mapped_column(String(150))
    data_hash: Mapped[str] = mapped_column(String(100))
    details: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

class AdminUser(Base):
    __tablename__ = "admin_users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    username: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    full_name: Mapped[str] = mapped_column(String(150))
    email: Mapped[str] = mapped_column(String(150), unique=True)
    hashed_password: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(30), default="admin")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)