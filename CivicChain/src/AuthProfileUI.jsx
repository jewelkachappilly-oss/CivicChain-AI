import React, { useState, useEffect } from 'react';
import { 
  Shield, User, Building, Lock, ArrowLeft, KeyRound, 
  Sparkles, CheckCircle2, Phone, Mail, MapPin, Hash, 
  AlertCircle, Clock, Send, Eye, EyeOff, RefreshCw
} from 'lucide-react';
import CivicLogo from './components/CivicLogo';
import GovHeader from './components/GovHeader';

export default function AuthProfileUI({ 
  onLogin, 
  onBackToHome, 
  initialRole = 'citizen', 
  initialView = 'select-role', 
  securityNotice = '',
  urlResetCode = '',
  urlResetIdent = ''
}) {
  const [view, setView] = useState(initialView); // 'select-role', 'login', 'register', 'otp', 'forgot-password'
  const [role, setRole] = useState(initialRole); // 'citizen', 'department', 'admin'
  const [formData, setFormData] = useState({
    // Citizen fields
    username: '',
    phone: '',
    address: '',
    email: '',
    pincode: '',
    district: 'Ernakulam',
    // Department fields
    department: 'Public Works Department (PWD)',
    officerId: '',
    officerName: '',
    officeName: '',
    officeAddress: '',
    officeContact: '',
    officeEmail: '',
    password: '',
    confirmPassword: '',
    // Common Login identifier
    identifier: ''
  });

  const [otpCode, setOtpCode] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpTarget, setOtpTarget] = useState('');
  const [otpSentNotice, setOtpSentNotice] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [citizenPassword, setCitizenPassword] = useState('');

  // Citizen-Only Forgot Password state
  const [forgotStep, setForgotStep] = useState(1); // 1 = input phone/id, 'waiting_email' = check gmail, 2 = input code & new password
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotMaskedEmail, setForgotMaskedEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [forgotSuccessNotice, setForgotSuccessNotice] = useState('');

  // Handle auto-redirection from Gmail Reset Password link
  useEffect(() => {
    if (urlResetCode) {
      setRole('citizen');
      setView('forgot-password');
      setForgotStep(2);
      setResetCode(urlResetCode);
      if (urlResetIdent) {
        setForgotIdentifier(urlResetIdent);
        fetch(`http://127.0.0.1:8000/api/auth/citizen-validate-reset-link?code=${encodeURIComponent(urlResetCode)}&ident=${encodeURIComponent(urlResetIdent)}`)
          .then(res => res.json())
          .then(data => {
            if (data.valid) {
              setForgotMaskedEmail(data.masked_email || 'registered Gmail');
              setForgotSuccessNotice(`Verification code has been dispatched to your registered Gmail: ${data.masked_email}`);
            }
          })
          .catch(() => {});
      }
    }
  }, [urlResetCode, urlResetIdent]);

  // 11 Official Departments as requested
  const departments = [
    "Public Works Department (PWD)",
    "Local Self Government / Municipality / Panchayat",
    "Water Authority",
    "Electricity Board",
    "Police Department",
    "Health Department",
    "Transport Department (RTO)",
    "Women & Child Development",
    "Consumer Affairs, Food & Civil Supplies",
    "Cyber Cell",
    "Excise Department"
  ];

  // 14 Kerala Districts
  const keralaDistricts = [
    "Alappuzha", "Ernakulam", "Idukki", "Kannur", "Kasaragod", 
    "Kollam", "Kottayam", "Kozhikode", "Malappuram", "Palakkad", 
    "Pathanamthitta", "Thiruvananthapuram", "Thrissur", "Wayanad"
  ];

  // Trigger backend OTP dispatch
  const requestOtpDispatch = async (target, userRole, purpose) => {
    try {
      const res = await fetch('http://127.0.0.1:8000/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target, role: userRole, purpose })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail || `No registered citizen found with '${target}'. Please register first.`);
        return false;
      }
      if (data.otp) {
        setGeneratedOtp(data.otp);
        setOtpSentNotice(`OTP Code ${data.otp} sent to ${target}`);
        setOtpCode(data.otp); // Pre-fill for seamless live demo
      }
      return true;
    } catch (e) {
      setError("Cannot reach backend service on port 8000. Please verify the server is active.");
      return false;
    }
  };

  // Step 1: Handle Login Submit (Citizen OTP vs Officer Password vs Admin)
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (role === 'citizen') {
        const ident = (formData.identifier || formData.phone || '').trim();
        if (!ident) {
          setError('Please provide your registered Mobile Number or User ID');
          setLoading(false);
          return;
        }

        if (!citizenPassword) {
          setError('Please enter your citizen account password');
          setLoading(false);
          return;
        }
        const res = await fetch('http://127.0.0.1:8000/api/auth/login-citizen-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            identifier: ident,
            password: citizenPassword
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data?.detail || "Invalid credentials. If you forgot your password, click 'Forgot Password?' below.");
          setLoading(false);
          return;
        }
        const now = Date.now();
        localStorage.setItem('userRole', 'citizen');
        localStorage.setItem('userData', JSON.stringify(data.user_info));
        localStorage.setItem('lastActivityTimestamp', now.toString());
        localStorage.setItem('loginTimestamp', now.toString());
        if (onLogin) onLogin(data.user_info);
        return;
      }

      if (role === 'department') {
        const res = await fetch('http://127.0.0.1:8000/api/auth/login-officer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            officer_id: formData.officerId.trim(),
            password: formData.password
          })
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.detail || "Invalid Officer ID or Password. Note: Exiting > 5 mins requires ID & Password.");
          setLoading(false);
          return;
        }
        const now = Date.now();
        localStorage.setItem('userRole', 'officer');
        localStorage.setItem('userData', JSON.stringify(data.user_info));
        localStorage.setItem('lastActivityTimestamp', now.toString());
        localStorage.setItem('loginTimestamp', now.toString());
        if (onLogin) onLogin(data.user_info);
      }

      if (role === 'admin') {
        const res = await fetch('http://127.0.0.1:8000/api/auth/login-admin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: formData.username.trim(),
            password: formData.password
          })
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.detail || "Invalid Administrator credentials");
          setLoading(false);
          return;
        }
        const now = Date.now();
        localStorage.setItem('userRole', 'admin');
        localStorage.setItem('userData', JSON.stringify(data.user_info));
        localStorage.setItem('lastActivityTimestamp', now.toString());
        localStorage.setItem('loginTimestamp', now.toString());
        if (onLogin) onLogin(data.user_info);
      }
    } catch (err) {
      setError("Cannot reach backend service on port 8000. Please verify the server is active.");
    } finally {
      setLoading(false);
    }
  };

  // Citizen Forgot Password - Request 6-digit code to Gmail
  const handleRequestPasswordReset = async (e) => {
    e.preventDefault();
    setError('');
    setForgotSuccessNotice('');
    setLoading(true);

    const ident = (forgotIdentifier || formData.identifier || '').trim();
    if (!ident) {
      setError('Please provide your registered Mobile Number, Citizen ID, or Email.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('http://127.0.0.1:8000/api/auth/citizen-forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: ident })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.detail || "No registered citizen account found with this identifier.");
        setLoading(false);
        return;
      }

      setForgotMaskedEmail(data.masked_email || 'registered Gmail');
      setForgotSuccessNotice(`Password reset link dispatched to your registered Gmail: ${data.masked_email || 'registered Gmail'}`);
      if (data.reset_code) {
        setResetCode(data.reset_code);
      }
      setForgotStep('waiting_email');
    } catch (err) {
      setError("Cannot reach backend service. Please ensure the backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  // Citizen Reset Password - Verify code and save new password
  const handleConfirmPasswordReset = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!resetCode.trim()) {
      setError('Please enter the 6-digit verification reset code sent to your Gmail.');
      setLoading(false);
      return;
    }
    if (!newPassword || newPassword.length < 4) {
      setError('New password must be at least 4 characters long.');
      setLoading(false);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('New password and confirm password do not match.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('http://127.0.0.1:8000/api/auth/citizen-reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: (forgotIdentifier || formData.identifier || '').trim(),
          reset_code: resetCode.trim(),
          new_password: newPassword
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.detail || "Failed to reset password. Please verify the 6-digit code.");
        setLoading(false);
        return;
      }

      const now = Date.now();
      localStorage.setItem('userRole', 'citizen');
      localStorage.setItem('userData', JSON.stringify(data.user_info));
      localStorage.setItem('lastActivityTimestamp', now.toString());
      localStorage.setItem('loginTimestamp', now.toString());
      if (onLogin) onLogin(data.user_info);
    } catch (err) {
      setError("Network error. Please verify backend is running.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Handle Registration Submit (Password-based direct registration)
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (role === 'citizen') {
      if (!formData.username || !formData.phone || !formData.address || !formData.email || !formData.pincode || !formData.district) {
        setError('All citizen registration fields are required.');
        return;
      }
      if (!formData.password) {
        setError('Please create a password for your account.');
        return;
      }
      setLoading(true);
      try {
        const payload = {
          full_name: formData.username.trim(),
          phone_number: formData.phone.trim(),
          address: formData.address.trim(),
          email: formData.email.trim(),
          pin_code: formData.pincode.trim(),
          district: formData.district,
          password: formData.password
        };

        const res = await fetch('http://127.0.0.1:8000/api/auth/register-citizen', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.detail || "Citizen registration failed.");
          setLoading(false);
          return;
        }

        const now = Date.now();
        localStorage.setItem('userRole', 'citizen');
        localStorage.setItem('userData', JSON.stringify(data.user_info));
        localStorage.setItem('lastActivityTimestamp', now.toString());
        localStorage.setItem('loginTimestamp', now.toString());
        if (onLogin) onLogin(data.user_info);
      } catch (err) {
        setError("Network error. Please verify backend is running.");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (role === 'department') {
      if (!formData.officerId || !formData.officerName || !formData.officeName || !formData.officeAddress || !formData.officeContact || !formData.officeEmail || !formData.password) {
        setError('All departmental fields including password and official email are required.');
        return;
      }
      setLoading(true);
      try {
        const payload = {
          department_name: formData.department,
          officer_id: formData.officerId.trim(),
          officer_name: formData.officerName.trim(),
          office_name: formData.officeName.trim(),
          office_address: formData.officeAddress.trim(),
          office_contact: formData.officeContact.trim(),
          office_email: formData.officeEmail.trim(),
          password: formData.password
        };

        const res = await fetch('http://127.0.0.1:8000/api/auth/register-department', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.detail || "Department registration failed.");
          setLoading(false);
          return;
        }

        const now = Date.now();
        localStorage.setItem('userRole', 'officer');
        localStorage.setItem('userData', JSON.stringify(data.user_info));
        localStorage.setItem('lastActivityTimestamp', now.toString());
        localStorage.setItem('loginTimestamp', now.toString());
        if (onLogin) onLogin(data.user_info);
      } catch (err) {
        setError("Network error. Please verify backend is running.");
      } finally {
        setLoading(false);
      }
      return;
    }
  };

  // Step 3: Complete OTP Verification & Auto-Login
  const handleVerifyOtpAndLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // If registering new citizen
      if (view === 'otp' && role === 'citizen' && formData.username) {
        const payload = {
          full_name: formData.username.trim(),
          phone_number: formData.phone.trim(),
          address: formData.address.trim(),
          email: formData.email.trim(),
          pin_code: formData.pincode.trim(),
          district: formData.district,
          otp: otpCode.trim()
        };

        const res = await fetch('http://127.0.0.1:8000/api/auth/register-citizen', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.detail || "Citizen registration failed.");
          setLoading(false);
          return;
        }

        const now = Date.now();
        localStorage.setItem('userRole', 'citizen');
        localStorage.setItem('userData', JSON.stringify(data.user_info));
        localStorage.setItem('lastActivityTimestamp', now.toString());
        localStorage.setItem('loginTimestamp', now.toString());
        if (onLogin) onLogin(data.user_info);
        return;
      }

      // If registering new department officer
      if (view === 'otp' && role === 'department' && formData.officerId && formData.password) {
        const payload = {
          department_name: formData.department,
          officer_id: formData.officerId.trim(),
          officer_name: formData.officerName.trim(),
          office_name: formData.officeName.trim(),
          office_address: formData.officeAddress.trim(),
          office_contact: formData.officeContact.trim(),
          office_email: formData.officeEmail.trim(),
          password: formData.password,
          otp: otpCode.trim()
        };

        const res = await fetch('http://127.0.0.1:8000/api/auth/register-department', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.detail || "Department registration failed.");
          setLoading(false);
          return;
        }

        const now = Date.now();
        localStorage.setItem('userRole', 'officer');
        localStorage.setItem('userData', JSON.stringify(data.user_info));
        localStorage.setItem('lastActivityTimestamp', now.toString());
        localStorage.setItem('loginTimestamp', now.toString());
        if (onLogin) onLogin(data.user_info);
        return;
      }

      // If returning citizen login via OTP
      const ident = (otpTarget || formData.identifier || formData.phone || "").trim();
      if (!ident) {
        setError("Please enter your registered mobile number.");
        setLoading(false);
        return;
      }

      const res = await fetch('http://127.0.0.1:8000/api/auth/login-citizen-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: ident,
          otp: otpCode.trim()
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.detail || "No user found. Please register first.");
        setLoading(false);
        return;
      }

      const now = Date.now();
      localStorage.setItem('userRole', 'citizen');
      localStorage.setItem('userData', JSON.stringify(data.user_info));
      localStorage.setItem('lastActivityTimestamp', now.toString());
      localStorage.setItem('loginTimestamp', now.toString());
      if (onLogin) onLogin(data.user_info);

    } catch (err) {
      setError("Network or authentication error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F6F9] flex flex-col font-sans text-slate-800 relative overflow-x-hidden">
      {/* Subtle Ambient Decorative Blobs */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-400/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute top-1/4 -right-32 w-96 h-96 bg-indigo-400/10 rounded-full blur-[130px] pointer-events-none"></div>
      <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-emerald-400/10 rounded-full blur-[130px] pointer-events-none"></div>

      <div className="flex-1 flex flex-col items-center justify-center p-4 py-10 relative z-10">
        <div className="w-full max-w-2xl bg-white border border-slate-200/90 rounded-3xl shadow-xl shadow-slate-200/60 p-6 sm:p-9 relative">
          
          {/* Top Brand Header */}
          <div className="flex items-center justify-between mb-8 relative">
            {view !== 'select-role' ? (
              <button 
                onClick={() => { setView('select-role'); setError(''); setOtpSentNotice(''); }} 
                className="text-slate-500 hover:text-blue-600 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg border border-slate-200/80"
              >
                <ArrowLeft className="w-4 h-4" /> Portals
              </button>
            ) : onBackToHome ? (
              <button 
                onClick={onBackToHome} 
                className="text-slate-500 hover:text-blue-600 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg border border-slate-200/80"
              >
                <ArrowLeft className="w-4 h-4" /> Public Portal
              </button>
            ) : null}
            <div className="mx-auto">
              <CivicLogo size="lg" showSubtitle={true} inverted={true} />
            </div>
          </div>

          {/* Security / Error Notification Banner */}
          {error && (
            <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-xs flex items-center gap-2.5 font-medium animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Live Government OTP Notification Toast */}
          {otpSentNotice && (
            <div className="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs flex items-center justify-between gap-2 shadow-sm animate-in fade-in">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span><strong>Gov SMS Gateway:</strong> {otpSentNotice}</span>
              </div>
              <span className="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded text-[11px] font-mono font-bold border border-emerald-300">
                Auto-filled
              </span>
            </div>
          )}

          {/* ==================== VIEW 1: ROLE SELECTION (CLEAN MODERN WHITE THEME) ==================== */}
          {view === 'select-role' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="text-center space-y-1">
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                  Smart Governance Authentication Gateway
                </h2>
                <p className="text-xs text-slate-500">Select your designated portal to access civic services</p>
              </div>
              
              {/* Option 1: Citizen | Option 2: Department | Option 3: Administrator */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* 1. Citizen Portal Card (Royal Blue Theme) */}
                <div className="p-4.5 bg-slate-50/70 border border-slate-200 hover:border-blue-500 rounded-2xl transition-all flex flex-col justify-between shadow-xs hover:shadow-md group">
                  <div className="text-center mb-3">
                    <div className="w-12 h-12 mx-auto bg-blue-50 border border-blue-200/80 rounded-2xl flex items-center justify-center text-[#2563EB] mb-3 group-hover:scale-105 transition-transform shadow-xs">
                      <User className="w-6 h-6" />
                    </div>
                    <span className="font-bold text-slate-900 text-sm block">1. Citizen Portal</span>
                    <span className="text-[11px] text-slate-500 mt-1 block">Lodge grievances, GPS map & verify resolutions</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-200">
                    <button
                      onClick={() => { setRole('citizen'); setView('login'); setError(''); }}
                      className="py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold rounded-xl transition cursor-pointer shadow-xs"
                    >
                      Login
                    </button>
                    <button
                      onClick={() => { setRole('citizen'); setView('register'); setError(''); }}
                      className="py-2 bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm transition cursor-pointer"
                    >
                      Register
                    </button>
                  </div>
                </div>

                {/* 2. Department Portal Card (Emerald Theme) */}
                <div className="p-4.5 bg-slate-50/70 border border-slate-200 hover:border-emerald-500 rounded-2xl transition-all flex flex-col justify-between shadow-xs hover:shadow-md group">
                  <div className="text-center mb-3">
                    <div className="w-12 h-12 mx-auto bg-emerald-50 border border-emerald-200/80 rounded-2xl flex items-center justify-center text-emerald-600 mb-3 group-hover:scale-105 transition-transform shadow-xs">
                      <Building className="w-6 h-6" />
                    </div>
                    <span className="font-bold text-slate-900 text-sm block">2. Department Portal</span>
                    <span className="text-[11px] text-slate-500 mt-1 block">PWD, Water, KSEB & Municipality workstation</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-200">
                    <button
                      onClick={() => { setRole('department'); setView('login'); setError(''); }}
                      className="py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold rounded-xl transition cursor-pointer shadow-xs"
                    >
                      Login
                    </button>
                    <button
                      onClick={() => { setRole('department'); setView('register'); setError(''); }}
                      className="py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition cursor-pointer"
                    >
                      Register
                    </button>
                  </div>
                </div>

                {/* 3. State Administrator Card (Indigo Theme) */}
                <div className="p-4.5 bg-slate-50/70 border border-slate-200 hover:border-indigo-500 rounded-2xl transition-all flex flex-col justify-between shadow-xs hover:shadow-md group">
                  <div className="text-center mb-3">
                    <div className="w-12 h-12 mx-auto bg-indigo-50 border border-indigo-200/80 rounded-2xl flex items-center justify-center text-indigo-600 mb-3 group-hover:scale-105 transition-transform shadow-xs">
                      <Lock className="w-6 h-6" />
                    </div>
                    <span className="font-bold text-slate-900 text-sm block">State Administrator</span>
                    <span className="text-[11px] text-slate-500 mt-1 block">Executive metrics & blockchain explorer</span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-200">
                    <button
                      onClick={() => { setRole('admin'); setView('login'); setError(''); }}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition cursor-pointer"
                    >
                      Administrator Access
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== VIEW 2: LOGIN ==================== */}
          {view === 'login' && (
            <div className="animate-in fade-in max-w-sm mx-auto space-y-5">
              <div className="text-center space-y-1">
                <h2 className="text-lg font-extrabold text-slate-900 capitalize">
                  {role === 'citizen' ? 'Citizen Authentication' : role === 'department' ? 'Department Official Login' : 'State Administrator Login'}
                </h2>
                <p className="text-xs text-slate-500">
                  {role === 'citizen' 
                    ? 'Security Rule: Login via registered User ID or Phone Number + Password' 
                    : role === 'department' 
                    ? 'Security Rule: Login via Officer ID and Password (required on session timeout)' 
                    : 'Authorized state administrative credentials required'}
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                {/* Citizen Login: User ID / Phone and Password (No OTP) */}
                {role === 'citizen' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 flex items-center justify-between">
                        <span>User ID or Mobile Number</span>
                        <span className="text-[10px] text-blue-600 lowercase font-semibold">registered user</span>
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                        <input
                          type="text"
                          required
                          value={formData.identifier}
                          placeholder="e.g. 7902598059 or 9876543210"
                          onChange={(e) => setFormData({ ...formData, identifier: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-3 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 outline-none transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 flex items-center justify-between">
                        <span>Password</span>
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          value={citizenPassword}
                          placeholder="••••••••"
                          onChange={(e) => setCitizenPassword(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 outline-none transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* FORGOT PASSWORD ONLY FOR CITIZEN */}
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-slate-500">
                        Forgot account password?
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotIdentifier(formData.identifier || '');
                          setForgotStep(1);
                          setError('');
                          setForgotSuccessNotice('');
                          setView('forgot-password');
                        }}
                        className="text-xs text-blue-600 hover:text-blue-800 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        Forgot Password?
                      </button>
                    </div>
                  </div>
                )}

                {/* Department Login: Officer ID and Password */}
                {role === 'department' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Department Officer ID</label>
                      <input
                        type="text"
                        required
                        value={formData.officerId}
                        placeholder="e.g. PWD-101 or WA-201"
                        onChange={(e) => setFormData({ ...formData, officerId: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 outline-none transition font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Password</label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          value={formData.password}
                          placeholder="••••••••"
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </>
                )}

                {/* State Admin Login */}
                {role === 'admin' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Administrator Username</label>
                      <input
                        type="text"
                        required
                        value={formData.username}
                        placeholder="admin"
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none transition"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Password</label>
                      <input
                        type="password"
                        required
                        value={formData.password}
                        placeholder="admin123"
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none transition"
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3.5 rounded-xl text-white font-bold text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer ${
                    role === 'citizen' ? 'bg-[#2563EB] hover:bg-blue-700 shadow-blue-500/25' :
                    role === 'department' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/25' :
                    'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/25'
                  }`}
                >
                  {loading ? 'Verifying...' : role === 'citizen' ? 'Sign In' : 'Sign In to Official Dashboard'}
                </button>
              </form>

              {role !== 'admin' && (
                <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-200">
                  Don't have an active registration?{' '}
                  <button 
                    onClick={() => { setView('register'); setError(''); }} 
                    className="text-blue-600 hover:text-blue-700 font-bold underline cursor-pointer"
                  >
                    Register New Account
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ==================== VIEW: CITIZEN FORGOT PASSWORD (CITIZEN-ONLY) ==================== */}
          {view === 'forgot-password' && (
            <div className="animate-in fade-in max-w-sm mx-auto space-y-5">
              <div className="text-center space-y-1">
                <div className="w-12 h-12 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-center text-blue-600 mx-auto mb-2 shadow-xs">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Citizen Password Reset
                </h2>
                <p className="text-xs text-slate-500">
                  {forgotStep === 1 
                    ? 'Enter your registered Mobile Number or Citizen ID. A 6-digit verification code will be dispatched to your registered Gmail.' 
                    : `Enter the 6-digit verification code sent to your registered Gmail and choose a new password.`}
                </p>
              </div>

              {forgotSuccessNotice && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">{forgotSuccessNotice}</span>
                    <div className="text-[11px] text-emerald-700 mt-0.5">Please check your inbox (and spam/promotions folder).</div>
                  </div>
                </div>
              )}

              {/* Step 1: Request Link */}
              {forgotStep === 1 && (
                <form onSubmit={handleRequestPasswordReset} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 flex items-center justify-between">
                      <span>Registered Mobile or Citizen ID</span>
                      <span className="text-[10px] text-blue-600 font-semibold lowercase">Verification link</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={forgotIdentifier}
                        placeholder="e.g. 7902598059 or 9876543210"
                        onChange={(e) => setForgotIdentifier(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-3 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 outline-none transition"
                      />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1.5">
                      A secure reset link will be sent to the Gmail address you entered during registration.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#2563EB] hover:bg-blue-700 py-3.5 rounded-xl text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-blue-500/25 transition-all cursor-pointer"
                  >
                    {loading ? 'Dispatching Email...' : 'Send Reset Link to Registered Gmail'}
                  </button>
                </form>
              )}

              {/* Waiting for Citizen to Click Email Link in Gmail */}
              {forgotStep === 'waiting_email' && (
                <div className="space-y-4 text-center">
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-left space-y-2">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-emerald-900">Reset Link Sent to Your Gmail</div>
                        <div className="text-[12px] text-emerald-700 mt-1">
                          We dispatched a secure reset link to: <br/>
                          <strong className="font-mono text-emerald-900">{forgotMaskedEmail}</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 text-left space-y-2">
                    <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-blue-600" />
                      Strict Security Notice:
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-500">
                      Password reset is authorized <strong>only through the link in your Gmail</strong>. Please open your Gmail, click the <strong>"CLICK HERE TO RESET PASSWORD"</strong> button in the email from CivicChain. It will redirect you directly back here to create your new password.
                    </p>
                  </div>

                  <a
                    href="https://mail.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <Mail className="w-4 h-4" /> Open Gmail Inbox (mail.google.com)
                  </a>

                  <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
                    <button
                      type="button"
                      onClick={() => setForgotStep(2)}
                      className="text-blue-600 hover:underline cursor-pointer"
                    >
                      Already have code? Enter code manually &rarr;
                    </button>
                    <button
                      type="button"
                      onClick={handleRequestPasswordReset}
                      className="text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" /> Resend Link
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Enter Code & New Password (Matches User's Screenshot) */}
              {forgotStep === 2 && (
                <form onSubmit={handleConfirmPasswordReset} className="space-y-4">
                  <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-3 text-xs text-blue-950 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Code sent to: <strong className="font-mono text-blue-700">{forgotMaskedEmail || 'registered Gmail'}</strong></span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                      6-DIGIT VERIFICATION RESET CODE
                    </label>
                    <input
                      type="text"
                      maxLength="6"
                      required
                      value={resetCode}
                      placeholder="e.g. 123456"
                      onChange={(e) => setResetCode(e.target.value)}
                      className="w-full text-center text-2xl font-bold tracking-[0.4em] bg-slate-50 border-2 border-blue-500 rounded-2xl py-3.5 text-blue-900 outline-none font-mono focus:bg-white focus:border-blue-600 shadow-xs transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">NEW PASSWORD</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={newPassword}
                        placeholder="••••••••"
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 outline-none transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">CONFIRM NEW PASSWORD</label>
                    <input
                      type="password"
                      required
                      value={confirmNewPassword}
                      placeholder="••••••••"
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 outline-none transition"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#2563EB] hover:bg-blue-700 py-3.5 rounded-xl text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-blue-500/25 transition-all cursor-pointer"
                  >
                    {loading ? 'Updating Password...' : 'SAVE NEW PASSWORD & LOG IN'}
                  </button>

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                    <button
                      type="button"
                      onClick={handleRequestPasswordReset}
                      className="text-blue-600 hover:underline flex items-center gap-1 cursor-pointer font-semibold"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Resend Code
                    </button>
                    <button
                      type="button"
                      onClick={() => { setForgotStep(1); setError(''); }}
                      className="text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      Change Mobile/ID
                    </button>
                  </div>
                </form>
              )}

              <div className="pt-3 text-center border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => { setView('login'); setError(''); setForgotSuccessNotice(''); }}
                  className="text-xs text-slate-600 hover:text-slate-900 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Citizen Login
                </button>
              </div>
            </div>
          )}

          {/* ==================== VIEW 3: CITIZEN REGISTRATION ==================== */}
          {view === 'register' && role === 'citizen' && (
            <div className="animate-in fade-in space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900">Citizen Registration (Option 1)</h2>
                  <p className="text-xs text-slate-500">Complete required details and create a password to register.</p>
                </div>
                <button
                  onClick={() => { setRole('department'); setView('register'); setError(''); }}
                  className="text-xs text-emerald-600 hover:underline font-bold cursor-pointer"
                >
                  Switch to Department &rarr;
                </button>
              </div>

              <form onSubmit={handleRegisterSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                {/* 1. User Name */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">1. User Name *</label>
                  <input 
                    type="text" 
                    placeholder="Full Citizen Name" 
                    required 
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 outline-none transition" 
                  />
                </div>

                {/* 2. Phone Number */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">2. Phone Number *</label>
                  <input 
                    type="tel" 
                    placeholder="10-digit mobile number" 
                    required 
                    maxLength="10"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 outline-none transition font-mono" 
                  />
                </div>

                {/* 3. Address */}
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">3. Residential Address *</label>
                  <textarea 
                    placeholder="House/Door No, Street, Landmark, Area" 
                    required 
                    rows="2"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 outline-none transition" 
                  />
                </div>

                {/* 4. Email Address */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">4. Email Address *</label>
                  <input 
                    type="email" 
                    placeholder="citizen@example.com" 
                    required 
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 outline-none transition" 
                  />
                </div>

                {/* 5. Pin Code */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">5. Pin Code *</label>
                  <input 
                    type="text" 
                    placeholder="6-digit PIN code (e.g. 682001)" 
                    required 
                    maxLength="6"
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 outline-none transition font-mono" 
                  />
                </div>

                {/* 6. District */}
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">6. District (Kerala State) *</label>
                  <select
                    required
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 focus:bg-white focus:border-blue-600 outline-none cursor-pointer transition font-medium"
                  >
                    {keralaDistricts.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                {/* 7. Password */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">7. Create Password *</label>
                  <input 
                    type="password" 
                    placeholder="Create secure password" 
                    required 
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 outline-none transition" 
                  />
                </div>

                {/* 8. Confirm Password */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">8. Confirm Password *</label>
                  <input 
                    type="password" 
                    placeholder="Repeat password" 
                    required 
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 outline-none transition" 
                  />
                </div>

                <div className="sm:col-span-2 flex gap-3 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setView('login')} 
                    className="w-1/3 py-3 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl text-slate-700 font-bold cursor-pointer transition"
                  >
                    Already Registered?
                  </button>
                  <button 
                    type="submit" 
                    disabled={loading} 
                    className="w-2/3 py-3 bg-[#2563EB] hover:bg-blue-700 text-white font-bold rounded-xl shadow-md shadow-blue-500/25 cursor-pointer transition flex items-center justify-center gap-2"
                  >
                    {loading ? 'Registering...' : 'Register & Sign In'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ==================== VIEW 4: DEPARTMENT REGISTRATION ==================== */}
          {view === 'register' && role === 'department' && (
            <div className="animate-in fade-in space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900">Department Registration (Option 2)</h2>
                  <p className="text-xs text-slate-500">Register designated nodal officer under Government of Kerala departments</p>
                </div>
                <button
                  onClick={() => { setRole('citizen'); setView('register'); setError(''); }}
                  className="text-xs text-blue-600 hover:underline font-bold cursor-pointer"
                >
                  &larr; Switch to Citizen
                </button>
              </div>

              <form onSubmit={handleRegisterSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                {/* 1. Department Selector */}
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Official Department *</label>
                  <select
                    required
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full bg-emerald-50/50 border border-emerald-200 rounded-xl p-3 text-emerald-900 font-semibold focus:bg-white focus:border-emerald-600 outline-none cursor-pointer transition"
                  >
                    {departments.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                {/* 2. Officer ID */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Officer ID *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. PWD-204 or KWA-105" 
                    required 
                    value={formData.officerId}
                    onChange={(e) => setFormData({ ...formData, officerId: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 outline-none transition font-mono" 
                  />
                </div>

                {/* 3. Officer Name */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Officer Name *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Er. Rajesh Kumar" 
                    required 
                    value={formData.officerName}
                    onChange={(e) => setFormData({ ...formData, officerName: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 outline-none transition" 
                  />
                </div>

                {/* 4. Office Name */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Office Name *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. PWD Roads Division Kakkanad" 
                    required 
                    value={formData.officeName}
                    onChange={(e) => setFormData({ ...formData, officeName: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 outline-none transition" 
                  />
                </div>

                {/* 5. Office Contact Number */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Office Contact Number *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 0484-2422001 or 9447100101" 
                    required 
                    value={formData.officeContact}
                    onChange={(e) => setFormData({ ...formData, officeContact: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 outline-none transition font-mono" 
                  />
                </div>

                {/* 6. Office Email */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Office Email Address *</label>
                  <input 
                    type="email" 
                    placeholder="officer.dept@gmail.com" 
                    required 
                    value={formData.officeEmail}
                    onChange={(e) => setFormData({ ...formData, officeEmail: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 outline-none transition" 
                  />
                </div>

                {/* 7. Password */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Password *</label>
                  <input 
                    type="password" 
                    placeholder="Create secure password" 
                    required 
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 outline-none transition" 
                  />
                </div>

                {/* 8. Office Address */}
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Office Address *</label>
                  <textarea 
                    placeholder="Physical Office Building, Floor, Street, District" 
                    required 
                    rows="2"
                    value={formData.officeAddress}
                    onChange={(e) => setFormData({ ...formData, officeAddress: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 outline-none transition" 
                  />
                </div>

                <div className="sm:col-span-2 flex gap-3 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setView('login')} 
                    className="w-1/3 py-3 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl text-slate-700 font-bold cursor-pointer transition"
                  >
                    Officer Login
                  </button>
                  <button 
                    type="submit" 
                    disabled={loading} 
                    className="w-2/3 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md shadow-emerald-500/25 cursor-pointer transition flex items-center justify-center gap-2"
                  >
                    {loading ? 'Registering...' : 'Register & Sign In to Department'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ==================== VIEW 5: OTP VERIFICATION DIALOG (PAGE 2) ==================== */}
          {view === 'otp' && (
            <div className="animate-in fade-in max-w-sm mx-auto text-center space-y-5">
              <div className="w-14 h-14 bg-blue-50 border border-blue-200 rounded-3xl flex items-center justify-center text-[#2563EB] mx-auto shadow-sm">
                <KeyRound className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Enter OTP Verification Code</h2>
                <p className="text-xs text-slate-500 mt-1">
                  6-digit government authentication code dispatched to: <br/>
                  <strong className="text-slate-800 font-semibold">{otpTarget || formData.phone || formData.officeEmail || "Registered Contact"}</strong>
                </p>
              </div>

              <form onSubmit={handleVerifyOtpAndLogin} className="space-y-4 pt-1">
                <div>
                  <input
                    type="text"
                    maxLength="6"
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="e.g. 123456"
                    className="w-full text-center text-2xl font-bold tracking-[0.4em] bg-slate-50 border-2 border-blue-500 rounded-2xl py-3.5 text-blue-900 outline-none font-mono shadow-inner focus:bg-white focus:border-blue-600 transition"
                  />
                  <p className="text-[11px] text-slate-500 mt-2">
                    Master demo OTP: <strong className="text-blue-700 font-mono bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">123456</strong> or the auto-filled code
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#2563EB] hover:bg-blue-700 py-3.5 rounded-xl text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-blue-500/25 transition-all cursor-pointer"
                >
                  {loading ? 'Verifying...' : 'Verify OTP & Enter Main Portal'}
                </button>

                <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => requestOtpDispatch(otpTarget, role, 'resend')}
                    className="text-blue-600 hover:underline flex items-center gap-1 cursor-pointer font-semibold"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Resend OTP
                  </button>
                  <button
                    type="button"
                    onClick={() => { setView('login'); setError(''); }}
                    className="hover:text-slate-800 cursor-pointer font-medium"
                  >
                    Back to Login
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>

        {/* Kerala Houseboat Art & Prominent Slogan */}
        <div className="mt-8 flex flex-col items-center justify-center space-y-2 select-none animate-in fade-in">
          <div className="w-44 text-slate-400 flex items-center justify-center">
            <svg viewBox="0 0 200 70" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-44 h-auto opacity-75">
              <path d="M20 50 Q 25 25 35 15 M35 15 Q 45 10 50 18 M35 15 Q 38 3 30 5 M35 15 Q 22 8 20 18" stroke="#081225" strokeWidth="1.2" strokeLinecap="round"/>
              <path d="M170 50 Q 165 25 155 12 M155 12 Q 145 10 142 20 M155 12 Q 160 3 168 8 M155 12 Q 170 14 172 22" stroke="#081225" strokeWidth="1.2" strokeLinecap="round"/>
              <path d="M10 58 Q 30 54 50 58 T 90 58 T 130 58 T 170 58 T 195 58" stroke="#2563EB" strokeWidth="1" strokeLinecap="round" opacity="0.6"/>
              <path d="M5 63 Q 25 60 45 63 T 85 63 T 125 63 T 165 63 T 195 63" stroke="#2563EB" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
              <path d="M35 52 C 55 58, 145 58, 165 52 C 160 46, 140 45, 120 45 L 80 45 C 60 45, 40 46, 35 52 Z" stroke="#081225" strokeWidth="1.5" fill="#081225" fillOpacity="0.05"/>
              <path d="M50 45 C 50 28, 150 28, 150 45" stroke="#081225" strokeWidth="1.5" fill="none"/>
              <path d="M65 45 C 65 32, 135 32, 135 45" stroke="#081225" strokeWidth="0.8" opacity="0.5"/>
              <path d="M80 45 C 80 34, 120 34, 120 45" stroke="#081225" strokeWidth="0.8" opacity="0.5"/>
              <path d="M165 52 Q 175 48 180 42" stroke="#081225" strokeWidth="1.8" strokeLinecap="round"/>
              <path d="M35 52 Q 25 48 20 44" stroke="#081225" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </div>
          <p className="text-center text-sm font-serif italic text-slate-600 tracking-wide">
            "Together for a <strong className="font-sans font-extrabold text-[#2563EB] not-italic">Better Kerala</strong>"
          </p>
        </div>
      </div>
    </div>
  );
}
