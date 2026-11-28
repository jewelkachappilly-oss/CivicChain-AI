import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Building2, CheckCircle2, Clock, AlertTriangle, 
  MapPin, Camera, ShieldCheck, ChevronRight, FileText, 
  Upload, X, Send, Sparkles, RefreshCw, Eye, CheckCircle, 
  Layers, User, Bell, ChevronDown, Search, ArrowRight, ArrowLeft,
  Check, Filter, AlertCircle, LogOut, Menu, Calendar
} from 'lucide-react';
import BlockchainModal from './components/BlockchainModal';

export default function OfficerDashboard({ user, onLogout }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterDate, setFilterDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeNav, setActiveNav] = useState('queue');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [blockchainModalCode, setBlockchainModalCode] = useState(null);

  const getTodayDateString = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const todayDateStr = getTodayDateString();

  const handleFilterDateChange = (val) => {
    if (val > todayDateStr) {
      alert("⚠️ Date Validation Notice:\nFuture dates (tomorrow or later) cannot be selected.\nYou can only view inspections from today or earlier.");
      setFilterDate('');
      return;
    }
    setFilterDate(val);
  };

  // Resolution Modal State
  const [resolveModalOpen, setResolveModalOpen] = useState(false);
  const [activeResolvingComplaint, setActiveResolvingComplaint] = useState(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [resolutionFile, setResolutionFile] = useState(null);
  const [resolutionPreview, setResolutionPreview] = useState(null);
  const [submittingResolution, setSubmittingResolution] = useState(false);

  // Fraud / Fake Rejection Modal State
  const [fraudModalOpen, setFraudModalOpen] = useState(false);
  const [activeFraudComplaint, setActiveFraudComplaint] = useState(null);
  const [fraudReason, setFraudReason] = useState('');
  const [submittingFraud, setSubmittingFraud] = useState(false);

  // Single Complaint View & Status Dropdown Update State
  const [selectedComplaintForView, setSelectedComplaintForView] = useState(null);
  const [statusDropdownValue, setStatusDropdownValue] = useState('Analyse Complaint');
  const [statusNotes, setStatusNotes] = useState('');
  const [statusFile, setStatusFile] = useState(null);
  const [statusFilePreview, setStatusFilePreview] = useState(null);
  const [submittingStatusUpdate, setSubmittingStatusUpdate] = useState(false);

  const handleStatusFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setStatusFile(file);
      setStatusFilePreview(URL.createObjectURL(file));
    }
  };

  const getLifecycleStep = (status) => {
    const s = (status || '').toLowerCase();
    if (s.includes('completed') || s.includes('resolved') || s.includes('closed')) return 4;
    if (s.includes('work in progress') || s.includes('in progress')) return 3;
    if (s.includes('assigned')) return 2;
    return 1; // 'analyse complaint' or submitted
  };

  const fetchDepartmentComplaints = async () => {
    setLoading(true);
    try {
      const deptParam = encodeURIComponent(user?.department || '');
      const res = await fetch(`http://127.0.0.1:8000/api/complaints?department=${deptParam}`);
      if (res.ok) {
        const data = await res.json();
        setComplaints(data);
      }
    } catch (err) {
      console.error("Error loading officer complaints:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartmentComplaints();
  }, [user]);

  const handleStartInvestigation = async (complaintCode) => {
    try {
      const formData = new FormData();
      formData.append('officer_name', user?.name || 'Department Officer');
      formData.append('notes', 'Field engineering crew dispatched for on-site inspection and repair.');

      const res = await fetch(`http://127.0.0.1:8000/api/complaints/${complaintCode}/in-progress`, {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        fetchDepartmentComplaints();
      }
    } catch (err) {
      alert("Failed to update status to In Progress");
    }
  };

  const handleOpenResolveModal = (complaint) => {
    setActiveResolvingComplaint(complaint);
    setResolutionNotes('');
    setResolutionFile(null);
    setResolutionPreview(null);
    setResolveModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setResolutionFile(file);
      setResolutionPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmitResolution = async (e) => {
    e.preventDefault();
    if (!resolutionNotes.trim()) {
      alert("Please enter resolution notes describing the work completed.");
      return;
    }

    setSubmittingResolution(true);
    try {
      const formData = new FormData();
      formData.append('officer_name', user?.name || 'Department Officer');
      formData.append('resolution_notes', resolutionNotes);
      if (resolutionFile) {
        formData.append('resolution_file', resolutionFile);
        formData.append('file', resolutionFile);
      }

      const res = await fetch(`http://127.0.0.1:8000/api/complaints/${activeResolvingComplaint.complaint_code}/resolve`, {
        method: 'POST',
        body: formData
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.detail || "Error submitting resolution");
        setSubmittingResolution(false);
        return;
      }

      const updated = await res.json();
      setResolveModalOpen(false);
      fetchDepartmentComplaints();
      setBlockchainModalCode(activeResolvingComplaint.complaint_code);
    } catch (err) {
      alert("Network error updating resolution.");
    } finally {
      setSubmittingResolution(false);
    }
  };

  const handleOpenFraudModal = (complaint) => {
    setActiveFraudComplaint(complaint);
    setFraudReason('');
    setFraudModalOpen(true);
  };

  const handleSubmitFraudRejection = async (e) => {
    e.preventDefault();
    if (!fraudReason.trim()) {
      alert("Please enter inspection findings or reason for marking as fake/fraud.");
      return;
    }
    setSubmittingFraud(true);
    try {
      const formData = new FormData();
      formData.append('officer_name', user?.name || 'Department Officer');
      formData.append('rejection_reason', fraudReason);

      const res = await fetch(`http://127.0.0.1:8000/api/complaints/${activeFraudComplaint.complaint_code}/reject-fraud`, {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        setFraudModalOpen(false);
        fetchDepartmentComplaints();
        setBlockchainModalCode(activeFraudComplaint.complaint_code);
      } else {
        alert("Failed to reject complaint.");
      }
    } catch (err) {
      alert("Error submitting fraud rejection.");
    } finally {
      setSubmittingFraud(false);
    }
  };

  const handleDoneStatusUpdate = async (e) => {
    e.preventDefault();
    if (!selectedComplaintForView) return;

    setSubmittingStatusUpdate(true);
    try {
      const formData = new FormData();
      formData.append('status', statusDropdownValue);
      formData.append('notes', statusNotes || `Official status updated to '${statusDropdownValue}' by department officer.`);
      formData.append('officer_name', user?.name || 'Department Officer');
      if (statusFile) {
        formData.append('resolution_file', statusFile);
        formData.append('file', statusFile);
      }

      const res = await fetch(`http://127.0.0.1:8000/api/complaints/${selectedComplaintForView.complaint_code}/update-status`, {
        method: 'POST',
        body: formData
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.detail || "Failed to update complaint status");
        setSubmittingStatusUpdate(false);
        return;
      }

      // If Work Completed, show a nice thank you alert message
      if (statusDropdownValue === 'Work Completed' || statusDropdownValue === 'Resolved') {
        alert(`🎉 Work Completed!\nA thank-you email and resolution certificate have been officially sent to the citizen.`);
      } else {
        alert(`✅ Status successfully updated to "${statusDropdownValue}"!`);
      }

      await fetchDepartmentComplaints();
      // Redirect back to previous page (all complaints list)
      setSelectedComplaintForView(null);
      setStatusNotes('');
      setStatusFile(null);
      setStatusFilePreview(null);
    } catch (err) {
      alert("Network error updating status.");
    } finally {
      setSubmittingStatusUpdate(false);
    }
  };

  // KPI Metrics
  const totalAssigned = complaints.length;
  const inProgressCount = complaints.filter(c => ['In Progress', 'Work in Progress', 'Analyse Complaint', 'Assigned', 'Department Assigned'].includes(c.status)).length;
  const resolvedCount = complaints.filter(c => ['Resolved', 'Closed', 'Work Completed'].includes(c.status)).length;
  const submittedCount = complaints.filter(c => ['Submitted', 'Analyse Complaint', 'Assigned'].includes(c.status)).length;

  // Filter complaints
  const filteredComplaints = complaints.filter(c => {
    const matchesSearch = searchQuery === '' || 
      c.complaint_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.address && c.address.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus = filterStatus === 'ALL' || 
      (filterStatus === 'SUBMITTED' && ['SUBMITTED', 'ANALYSE COMPLAINT', 'ASSIGNED'].includes(c.status?.toUpperCase())) ||
      (filterStatus === 'IN PROGRESS' && ['IN PROGRESS', 'WORK IN PROGRESS'].includes(c.status?.toUpperCase())) ||
      (filterStatus === 'RESOLVED' && ['RESOLVED', 'CLOSED', 'WORK COMPLETED'].includes(c.status?.toUpperCase())) ||
      c.status?.toUpperCase() === filterStatus;

    const matchesDate = !filterDate || (c.created_at && c.created_at.slice(0, 10) === filterDate);
    return matchesSearch && matchesStatus && matchesDate;
  });

  const renderStatusPill = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'analyse complaint') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-600"></span>
          Analyse Complaint
        </span>
      );
    }
    if (s === 'work in progress' || s === 'in progress') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#EBF4FF] text-[#2563EB] border border-blue-200">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]"></span>
          Work in Progress
        </span>
      );
    }
    if (s === 'assigned' || s === 'department assigned' || s === 'submitted') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEF3C7] text-[#D97706] border border-amber-200">
          <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]"></span>
          Assigned
        </span>
      );
    }
    if (s === 'work completed' || s === 'resolved' || s === 'closed') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#059669] border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-[#059669]"></span>
          Work Completed
        </span>
      );
    }
    if (s === 'escalated') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FFE4E6] text-[#E11D48] border border-rose-200">
          <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48]"></span>
          Escalated
        </span>
      );
    }
    if (s.includes('reject')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
          Fake / Rejected
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
        <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
        {status}
      </span>
    );
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#F3F6F9] font-sans text-slate-800 flex antialiased">
      
      {/* ========================================================= */}
      {/* LEFT SIDEBAR: Deep Navy (#081225) - COMPLETELY FIXED      */}
      {/* ========================================================= */}
      <aside 
        className={`w-64 h-screen bg-[#081225] flex flex-col justify-between shrink-0 transition-all duration-300 z-40 overflow-y-auto select-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Logo Section */}
          <div className="px-6 pt-6 pb-5 flex items-center gap-3 border-b border-slate-800/60">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 p-0.5 shadow-md flex items-center justify-center shrink-0">
              <div className="w-full h-full bg-[#081225] rounded-[10px] flex items-center justify-center text-emerald-400">
                <Building2 className="w-5 h-5" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-black text-white tracking-tight flex items-center gap-1.5">
                CivicChain
                <span className="text-[10px] font-bold px-1.5 py-0.5 bg-emerald-600/30 text-emerald-300 rounded border border-emerald-500/30">
                  OFFICER
                </span>
              </span>
              <span className="text-[11px] text-slate-400 font-medium truncate max-w-[150px]">
                {user?.department || 'Department Desk'}
              </span>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="p-4 space-y-1.5">
            <button
              onClick={() => { setActiveNav('queue'); setFilterStatus('ALL'); }}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeNav === 'queue'
                  ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              <span>Inspection Queue</span>
            </button>

            <button
              onClick={() => { setActiveNav('in-progress'); setFilterStatus('IN PROGRESS'); }}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeNav === 'in-progress'
                  ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>In Progress ({inProgressCount})</span>
            </button>

            <button
              onClick={() => { setActiveNav('resolved'); setFilterStatus('RESOLVED'); }}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeNav === 'resolved'
                  ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Resolved Cases ({resolvedCount})</span>
            </button>

            <button
              onClick={() => alert(`Department: ${user?.department}\nOfficer: ${user?.name}\nID: ${user?.officer_id || 'OFF-01'}`)}
              className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all cursor-pointer"
            >
              <User className="w-4 h-4 shrink-0" />
              <span>Official Credentials</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Bottom: Kerala Houseboat Illustration + Slogan */}
        <div className="p-5 border-t border-slate-800/50 space-y-3">
          <div className="w-full text-cyan-400/40 flex items-center justify-center">
            <svg viewBox="0 0 200 70" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-44 h-auto opacity-70">
              <path d="M20 50 Q 25 25 35 15 M35 15 Q 45 10 50 18 M35 15 Q 38 3 30 5 M35 15 Q 22 8 20 18" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
              <path d="M170 50 Q 165 25 155 12 M155 12 Q 145 10 142 20 M155 12 Q 160 3 168 8 M155 12 Q 170 14 172 22" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
              <path d="M10 58 Q 30 54 50 58 T 90 58 T 130 58 T 170 58 T 195 58" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.6"/>
              <path d="M5 63 Q 25 60 45 63 T 85 63 T 125 63 T 165 63 T 195 63" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
              <path d="M35 52 C 55 58, 145 58, 165 52 C 160 46, 140 45, 120 45 L 80 45 C 60 45, 40 46, 35 52 Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.1"/>
              <path d="M50 45 C 50 28, 150 28, 150 45" stroke="currentColor" strokeWidth="1.5" fill="none"/>
              <path d="M65 45 C 65 32, 135 32, 135 45" stroke="currentColor" strokeWidth="0.8" opacity="0.5"/>
              <path d="M80 45 C 80 34, 120 34, 120 45" stroke="currentColor" strokeWidth="0.8" opacity="0.5"/>
              <path d="M165 52 Q 175 48 180 42" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
              <path d="M35 52 Q 25 48 20 44" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </div>

          <p className="text-center text-[13px] text-cyan-200/90 font-serif italic tracking-wide">
            Together for a<br />
            <strong className="font-sans font-bold text-white text-sm not-italic">Better Kerala</strong>
          </p>

          {onLogout && (
            <button 
              onClick={onLogout}
              className="w-full mt-2 py-2 px-3 rounded-lg bg-slate-900/80 hover:bg-rose-950/60 border border-slate-800 text-slate-400 hover:text-rose-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out Portal
            </button>
          )}
        </div>
      </aside>

      {/* ========================================================= */}
      {/* MAIN BODY (Scrolls smoothly while sidebar stays fixed)   */}
      {/* ========================================================= */}
      <div className="flex-1 h-screen overflow-y-auto flex flex-col min-w-0">

        {/* TOP HEADER: Clean White (#FFFFFF) */}
        <header className="bg-white border-b border-slate-200/80 px-6 py-3.5 flex items-center justify-between sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-3.5">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg md:hidden cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0">
              <Building2 className="w-5 h-5 text-emerald-600" />
            </div>

            <div className="flex flex-col">
              <span className="text-xs text-slate-400 font-medium">Department Officer,</span>
              <span className="text-sm font-bold text-slate-900 -mt-0.5">{user?.name || 'Officer Desk'}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline-block px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold">
              {user?.department || 'Kerala Government'}
            </span>

            <div 
              onClick={onLogout}
              title="Click to Sign Out"
              className="flex items-center gap-2 bg-slate-50 border border-slate-200/90 rounded-full pl-1.5 pr-3 py-1 cursor-pointer hover:bg-slate-100 transition"
            >
              <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">
                {user?.name?.charAt(0) || 'O'}
              </div>
              <span className="text-xs font-bold text-slate-800 font-mono">{user?.officer_id || 'OFF-01'}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </div>
          </div>
        </header>

        {/* MAIN PAGE CONTENT */}
        <main className="p-6 sm:p-7 space-y-6 max-w-[1600px] mx-auto w-full">
          {selectedComplaintForView ? (
            /* DEDICATED SINGLE COMPLAINT INSPECTION & STATUS SELECTION VIEW */
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* Back Button & Top Action Strip */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedComplaintForView(null)}
                    className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition flex items-center gap-2 text-xs font-bold cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back to All Complaints
                  </button>
                  <span className="text-slate-300">|</span>
                  <div>
                    <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider block">Inspecting Grievance</span>
                    <span className="font-mono font-bold text-slate-900 text-sm">{selectedComplaintForView.complaint_code}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleOpenFraudModal(selectedComplaintForView)}
                    className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer"
                    title="Reject as Fraudulent or Fake Complaint"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-600" /> Flag as Fake
                  </button>
                  <button
                    onClick={() => setBlockchainModalCode(selectedComplaintForView.complaint_code)}
                    className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-indigo-600" /> Verify Blockchain Audit
                  </button>
                </div>
              </div>

              {/* 4-Stage Lifecycle Stepper */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Complaint Progress Lifecycle</h3>
                    <p className="text-xs text-slate-500">Official 4-stage government resolution pipeline</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 font-semibold">Selected Stage:</span>
                    {renderStatusPill(statusDropdownValue)}
                  </div>
                </div>

                {/* Progress Steps Visual Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
                  {[
                    { step: 1, key: 'Analyse Complaint', label: '1. Analyse Complaint', desc: 'Complaint received & initial review', icon: Search },
                    { step: 2, key: 'Assigned', label: '2. Assigned', desc: 'Field officer & crew assigned', icon: User },
                    { step: 3, key: 'Work in Progress', label: '3. Work in Progress', desc: 'On-site repair & inspection ongoing', icon: Clock },
                    { step: 4, key: 'Work Completed', label: '4. Work Completed', desc: 'Resolved & thank you sent to citizen', icon: CheckCircle2 }
                  ].map((item) => {
                    const currentStepNum = getLifecycleStep(statusDropdownValue);
                    const isDone = item.step < currentStepNum;
                    const isCurrent = item.step === currentStepNum;
                    const IconComp = item.icon;

                    return (
                      <div 
                        key={item.key}
                        className={`p-4 rounded-xl border transition-all ${
                          isCurrent 
                            ? 'bg-blue-50/80 border-blue-500 ring-2 ring-blue-500/20 shadow-xs' 
                            : isDone 
                              ? 'bg-emerald-50/50 border-emerald-300' 
                              : 'bg-slate-50 border-slate-200/80 opacity-60'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                            isCurrent 
                              ? 'bg-blue-600 text-white' 
                              : isDone 
                                ? 'bg-emerald-600 text-white' 
                                : 'bg-slate-200 text-slate-600'
                          }`}>
                            {isDone ? <Check className="w-4 h-4 stroke-[3]" /> : item.step}
                          </span>
                          <IconComp className={`w-4 h-4 ${isCurrent ? 'text-blue-600' : isDone ? 'text-emerald-600' : 'text-slate-400'}`} />
                        </div>
                        <h4 className={`text-xs font-bold ${isCurrent ? 'text-blue-900' : isDone ? 'text-emerald-900' : 'text-slate-700'}`}>
                          {item.label}
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{item.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Two-Column Grid: Details Left, Action Right */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left Column: Complaint Details */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                          {selectedComplaintForView.category || 'Civic Grievance'}
                        </span>
                        <h2 className="text-xl font-bold text-slate-900 mt-2">{selectedComplaintForView.title}</h2>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                        selectedComplaintForView.priority === 'Urgent' ? 'bg-red-50 text-red-700 border border-red-200' :
                        selectedComplaintForView.priority === 'High' ? 'bg-orange-50 text-orange-700 border border-orange-200' :
                        'bg-yellow-50 text-yellow-700 border border-yellow-200'
                      }`}>
                        {selectedComplaintForView.priority || 'Medium'} Priority
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Full Description</h4>
                      <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                        {selectedComplaintForView.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-3">
                        <span className="text-[11px] text-slate-400 font-medium block">Location</span>
                        <span className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          {selectedComplaintForView.address || `${selectedComplaintForView.district}, Kerala`}
                        </span>
                      </div>
                      <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-3">
                        <span className="text-[11px] text-slate-400 font-medium block">Reporting Citizen</span>
                        <span className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                          <User className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          {selectedComplaintForView.citizen_name || 'Citizen'} 
                          {selectedComplaintForView.citizen_phone ? ` (${selectedComplaintForView.citizen_phone})` : ''}
                        </span>
                      </div>
                    </div>

                    {/* Photo Evidence If Present */}
                    {selectedComplaintForView.image_url && (
                      <div>
                        <h4 className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                          <Camera className="w-3.5 h-3.5 text-slate-500" /> Attached Photo Evidence
                        </h4>
                        <div className="rounded-xl overflow-hidden border border-slate-200 max-h-72 bg-slate-100 flex items-center justify-center">
                          <img 
                            src={selectedComplaintForView.image_url.startsWith('http') ? selectedComplaintForView.image_url : `http://127.0.0.1:8000${selectedComplaintForView.image_url}`}
                            alt="Complaint Proof"
                            className="w-full h-full object-contain max-h-72"
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Previous Resolution / Inspection Notes if any */}
                    {selectedComplaintForView.resolution_notes && (
                      <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-xl">
                        <span className="text-[11px] font-bold text-blue-900 block mb-0.5">Previous Field Notes:</span>
                        <p className="text-xs text-blue-800">{selectedComplaintForView.resolution_notes}</p>
                      </div>
                    )}

                  </div>
                </div>

                {/* Right Column: Status Selection & Done Action Box */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-white rounded-2xl border-2 border-blue-500/30 shadow-md p-6 space-y-5">
                    <div className="border-b border-slate-100 pb-4">
                      <span className="inline-block px-2.5 py-0.5 bg-blue-100 text-blue-700 rounded-full text-[11px] font-bold uppercase tracking-wider mb-1">
                        Officer Action Desk
                      </span>
                      <h3 className="text-lg font-bold text-slate-900">Select Current Status</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Select the new progress status from the dropdown list and click Done to update.
                      </p>
                    </div>

                    <form onSubmit={handleDoneStatusUpdate} className="space-y-4">
                      
                      {/* Status Dropdown */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          Progress Status <span className="text-rose-500">*</span>
                        </label>
                        <select
                          value={statusDropdownValue}
                          onChange={(e) => setStatusDropdownValue(e.target.value)}
                          className="w-full bg-slate-50 border-2 border-blue-500/50 hover:border-blue-500 focus:border-blue-600 focus:bg-white rounded-xl px-3.5 py-3 text-sm font-bold text-slate-900 outline-none transition cursor-pointer"
                        >
                          <option value="Analyse Complaint">1. Analyse Complaint (Initial Review)</option>
                          <option value="Assigned">2. Assigned (Officer & Crew Assigned)</option>
                          <option value="Work in Progress">3. Work in Progress (On-Site Repair Active)</option>
                          <option value="Work Completed">4. Work Completed (Resolution Done & Thank You)</option>
                        </select>
                      </div>

                      {/* Officer Remarks */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          Field Remarks / Action Details
                        </label>
                        <textarea
                          rows={3}
                          value={statusNotes}
                          onChange={(e) => setStatusNotes(e.target.value)}
                          placeholder="Enter actions taken, crew dispatched, or inspection notes..."
                          className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white rounded-xl p-3 text-xs text-slate-800 outline-none resize-none transition"
                        />
                      </div>

                      {/* Completion Photo & Thank You Notice if Work Completed */}
                      {statusDropdownValue === 'Work Completed' && (
                        <div className="space-y-3 p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                          <div className="flex items-start gap-2 text-emerald-900 text-xs leading-relaxed font-medium">
                            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <div>
                              <strong className="font-bold block text-emerald-800">Automatic Citizen Thank-You Notice:</strong>
                              When you click Done, an official Government Resolution and Thank You email will be sent to the citizen, sealed permanently on the Blockchain.
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-emerald-800 uppercase tracking-wider mb-1">
                              Upload Work Completion Photo (Optional)
                            </label>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleStatusFileChange}
                              className="w-full text-xs text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-600 file:text-white hover:file:bg-emerald-700 cursor-pointer"
                            />
                            {statusFilePreview && (
                              <div className="mt-2 rounded-lg overflow-hidden border border-emerald-300 max-h-36">
                                <img src={statusFilePreview} alt="Work Done Preview" className="w-full h-full object-cover max-h-36" />
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Action Buttons: Done & Cancel */}
                      <div className="pt-2 flex items-center gap-3">
                        <button
                          type="submit"
                          disabled={submittingStatusUpdate}
                          className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-black text-sm rounded-xl shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {submittingStatusUpdate ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" /> Saving...
                            </>
                          ) : (
                            <>
                              <Check className="w-4 h-4 stroke-[3]" /> Done
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedComplaintForView(null)}
                          className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                    </form>

                  </div>
                </div>

              </div>

            </div>
          ) : (
            <>
              {/* HERO BANNER CARD */}
          <div className="bg-white rounded-2xl border border-slate-200/70 shadow-xs overflow-hidden relative">
            <div className="flex flex-col md:flex-row items-center justify-between min-h-[150px]">
              
              <div className="p-7 sm:p-8 flex-1 z-10 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                    Official Workstation Active
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  {user?.department || 'Department Grievance Desk'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 max-w-xl font-normal">
                  Inspect civic complaints, dispatch engineering crews, and upload resolution proof sealed onto the state blockchain.
                </p>
                <div className="w-9 h-1 bg-emerald-500 rounded-full pt-0.5"></div>
              </div>

              <div className="relative w-full md:w-1/2 h-40 md:h-44 overflow-hidden flex items-center justify-end pr-6">
                <img 
                  src="/kerala_houseboat.jpg" 
                  alt="Kerala Backwaters Houseboat" 
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-white via-white/50 to-transparent md:block hidden"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent md:hidden block"></div>

                <div className="relative z-10 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-4 shadow-lg text-right">
                  <span className="text-[11px] text-slate-400 font-bold uppercase block">Queue Status</span>
                  <strong className="text-xl font-black text-slate-900 block">{inProgressCount} In Progress</strong>
                  <span className="text-xs text-emerald-600 font-semibold">{resolvedCount} Cases Completed</span>
                </div>
              </div>
            </div>
          </div>

          {/* 4 METRIC / STAT CARDS ROW */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4.5">
            <div className="bg-white rounded-2xl border border-slate-200/70 p-5 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#EBF4FF] text-[#2563EB] flex items-center justify-center shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 block">Assigned to Dept</span>
                <span className="text-2xl font-black text-slate-900 block leading-tight">{totalAssigned}</span>
                <span className="text-[11px] text-slate-400 block mt-0.5">All field reports</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/70 p-5 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 block">Field Inspection</span>
                <span className="text-2xl font-black text-slate-900 block leading-tight">{inProgressCount}</span>
                <span className="text-[11px] text-slate-400 block mt-0.5">Crew dispatched</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/70 p-5 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 block">Field Resolved</span>
                <span className="text-2xl font-black text-slate-900 block leading-tight">{resolvedCount}</span>
                <span className="text-[11px] text-slate-400 block mt-0.5">Proof submitted</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/70 p-5 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 block">Blockchain Sealed</span>
                <span className="text-2xl font-black text-slate-900 block leading-tight">{totalAssigned}</span>
                <span className="text-[11px] text-indigo-400 block mt-0.5">Tamper-proof</span>
              </div>
            </div>
          </div>

          {/* MAIN WORKSTATION TABLE */}
          <div className="bg-white rounded-2xl border border-slate-200/70 shadow-xs p-6 space-y-5">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Department Grievance Registry</h2>
                  <p className="text-xs text-slate-400">Review tickets, record inspection notes, and upload photo proof</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3.5 top-3 text-slate-400" />
                  <input 
                    type="text"
                    placeholder="Search by code, title or location..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 rounded-full pl-9 pr-4 py-1.5 text-xs text-slate-800 placeholder-slate-400 w-64 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
                  />
                </div>

                <div className="flex bg-slate-100 p-0.5 rounded-full border border-slate-200 text-xs">
                  {['ALL', 'SUBMITTED', 'IN PROGRESS', 'RESOLVED'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setFilterStatus(st)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        filterStatus === st 
                          ? 'bg-[#2563EB] text-white shadow-sm' 
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-full px-3 py-1 text-xs">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <input 
                    type="date"
                    max={todayDateStr}
                    value={filterDate}
                    onChange={(e) => handleFilterDateChange(e.target.value)}
                    className="bg-transparent text-xs text-slate-700 font-medium outline-none cursor-pointer"
                    title="Filter inspections by date (today or past dates only)"
                  />
                  {filterDate && (
                    <button 
                      onClick={() => setFilterDate('')}
                      className="text-slate-400 hover:text-slate-600 font-bold ml-1 text-xs cursor-pointer"
                      title="Clear date filter"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <button
                  onClick={fetchDepartmentComplaints}
                  title="Reload"
                  className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Complaint ID</th>
                    <th className="pb-3 font-semibold">Subject & Description</th>
                    <th className="pb-3 font-semibold">Location</th>
                    <th className="pb-3 font-semibold">Priority</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredComplaints.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No departmental complaints match your search or filter.
                      </td>
                    </tr>
                  ) : (
                    filteredComplaints.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-4 font-mono font-medium text-slate-800 whitespace-nowrap">
                          {c.complaint_code}
                        </td>

                        <td className="py-4 max-w-sm">
                          <strong className="text-slate-900 font-bold block text-xs">{c.title}</strong>
                          <p className="text-slate-500 text-[11px] line-clamp-2 mt-0.5">{c.description}</p>
                        </td>

                        <td className="py-4 whitespace-nowrap">
                          <span className="text-slate-700 text-xs font-medium flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                            {c.address || `${c.district}, Kerala`}
                          </span>
                        </td>

                        <td className="py-4 whitespace-nowrap">
                          <span className={`px-2.5 py-0.5 rounded-full font-semibold text-[11px] ${
                            c.priority === 'Urgent' ? 'bg-red-50 text-red-700 border border-red-200' :
                            c.priority === 'High' ? 'bg-orange-50 text-orange-700 border border-orange-200' :
                            'bg-yellow-50 text-yellow-700 border border-yellow-200'
                          }`}>
                            {c.priority}
                          </span>
                        </td>

                        <td className="py-4 whitespace-nowrap">
                          {renderStatusPill(c.status)}
                        </td>

                        <td className="py-4 text-right whitespace-nowrap">
                          <button
                            onClick={() => {
                              setSelectedComplaintForView(c);
                              let currentVal = 'Analyse Complaint';
                              const st = (c.status || '').toLowerCase();
                              if (st.includes('completed') || st.includes('resolved') || st.includes('closed')) {
                                currentVal = 'Work Completed';
                              } else if (st.includes('work in progress') || st.includes('in progress')) {
                                currentVal = 'Work in Progress';
                              } else if (st.includes('assigned')) {
                                currentVal = 'Assigned';
                              } else {
                                currentVal = 'Analyse Complaint';
                              }
                              setStatusDropdownValue(currentVal);
                              setStatusNotes(c.resolution_notes || '');
                              setStatusFile(null);
                              setStatusFilePreview(null);
                            }}
                            className="px-4 py-1.5 bg-[#2563EB] hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs transition inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="bg-[#EBF4FF]/60 border border-[#BFDBFE]/60 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs text-[#1D4ED8]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>All actions are sealed in immutable Web3 transaction blocks for public audit.</span>
              </div>
              <span className="font-serif italic text-blue-950">Together for a Better Kerala</span>
            </div>

          </div>

            </>
          )}

        </main>
      </div>

      {/* RESOLUTION MODAL */}
      {resolveModalOpen && activeResolvingComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white border border-slate-200 w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/30">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 tracking-tight">Submit Resolution Proof</h3>
                  <p className="text-xs text-slate-500">Attach field work photo and completion notes</p>
                </div>
              </div>
              <button 
                onClick={() => setResolveModalOpen(false)} 
                className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-200 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitResolution} className="p-6 space-y-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Resolving Complaint</span>
                <strong className="text-slate-900 font-mono text-xs">{activeResolvingComplaint.complaint_code}</strong>
                <p className="text-slate-700 mt-1">{activeResolvingComplaint.title}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Field Resolution Notes *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Detail the work carried out (e.g. Bitumen asphalt patchwork laid, pipeline joint clamped and pressure tested)..."
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:border-emerald-600 focus:bg-white outline-none transition"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Upload Resolution Photo Evidence (Recommended)
                </label>
                <div className="border-2 border-dashed border-slate-200 hover:border-emerald-400 rounded-xl p-4 text-center bg-slate-50 cursor-pointer">
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileChange} 
                    className="hidden" 
                    id="resolution-file" 
                  />
                  <label htmlFor="resolution-file" className="cursor-pointer block">
                    <Camera className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                    <span className="text-xs text-slate-600 font-medium block">
                      {resolutionFile ? resolutionFile.name : "Click to upload field resolution photo (JPG, PNG)"}
                    </span>
                  </label>
                </div>
                {resolutionPreview && (
                  <img src={resolutionPreview} alt="Proof Preview" className="mt-2 h-28 rounded-lg object-cover border border-slate-200 mx-auto" />
                )}
              </div>

              <div className="pt-2 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setResolveModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingResolution}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md shadow-emerald-600/30 flex items-center gap-2 cursor-pointer"
                >
                  {submittingResolution ? "Inscribing onto Blockchain..." : "Certify Resolution"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* FRAUD / FAKE COMPLAINT REJECTION MODAL */}
      {fraudModalOpen && activeFraudComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-rose-50/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shadow-md shadow-rose-600/30">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Flag as Fraudulent / Fake Complaint</h3>
                  <p className="text-xs text-rose-700">Audit finding will be permanently sealed onto the Blockchain ledger</p>
                </div>
              </div>
              <button 
                onClick={() => setFraudModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-full hover:bg-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitFraudRejection} className="p-6 space-y-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Target Grievance</span>
                <strong className="text-slate-900 font-mono text-xs">{activeFraudComplaint.complaint_code}</strong>
                <p className="text-slate-700 mt-1 font-medium">{activeFraudComplaint.title}</p>
                <span className="text-[11px] text-slate-500 block mt-0.5">Location: {activeFraudComplaint.address || `${activeFraudComplaint.district}, Kerala`}</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Rejection & Fraud Investigation Finding *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Specify verification findings (e.g. Field inspection conducted on site; no physical road defect found; uploaded image is non-genuine/downloaded from internet)..."
                  value={fraudReason}
                  onChange={(e) => setFraudReason(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:border-rose-600 focus:bg-white outline-none transition"
                ></textarea>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Notice:</strong> This action will mark status as <strong>Rejected (Fraud/Invalid)</strong> and bind the inspector's digital signature to the blockchain ledger to prevent malicious citizen abuse.
                </span>
              </div>

              <div className="pt-2 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setFraudModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingFraud}
                  className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold shadow-md shadow-rose-600/30 flex items-center gap-2 cursor-pointer"
                >
                  {submittingFraud ? "Recording Fraud on Blockchain..." : "Confirm & Flag as Fraud"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* Blockchain Ledger Audit Modal */}
      {blockchainModalCode && (
        <BlockchainModal
          complaintCode={blockchainModalCode}
          onClose={() => setBlockchainModalCode(null)}
        />
      )}

    </div>
  );
}
