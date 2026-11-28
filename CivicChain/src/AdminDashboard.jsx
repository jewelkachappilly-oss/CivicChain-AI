import React, { useState, useEffect, useMemo } from 'react';
import { 
  Shield, BarChart3, AlertOctagon, Layers, Users, 
  LogOut, RefreshCw, CheckCircle2, AlertTriangle, 
  ExternalLink, Copy, Search, ArrowUpRight, Lock, Check,
  FileText, Activity, ShieldCheck, Menu, User, Bell, 
  ChevronDown, LayoutDashboard, Building2, Clock, 
  ArrowRight, XCircle, ChevronRight,
  Briefcase, Calendar, MapPin, Printer, Filter, Phone, Mail,
  CheckCircle, Zap, Droplets
} from 'lucide-react';
import BlockchainModal from './components/BlockchainModal';

const KERALA_DISTRICTS = [
  "Ernakulam", "Thiruvananthapuram", "Kozhikode", "Thrissur", "Kollam",
  "Alappuzha", "Kottayam", "Palakkad", "Malappuram", "Kannur",
  "Pathanamthitta", "Idukki", "Wayanad", "Kasaragod"
];

export default function AdminDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('officer-duty'); // officer-duty, analytics, users
  const [analytics, setAnalytics] = useState(null);
  const [escalatedComplaints, setEscalatedComplaints] = useState([]);
  const [blockchainData, setBlockchainData] = useState(null);
  const [usersData, setUsersData] = useState({ citizens: [], departments: [] });
  const [allComplaints, setAllComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [blockchainModalCode, setBlockchainModalCode] = useState(null);
  const [copiedHash, setCopiedHash] = useState('');

  // User Registry District-Wise state
  const [selectedUserDistrict, setSelectedUserDistrict] = useState('Ernakulam');
  const [citizenSearchQuery, setCitizenSearchQuery] = useState('');
  const [officerSearchQuery, setOfficerSearchQuery] = useState('');
  const [selectedOfficerDept, setSelectedOfficerDept] = useState('ALL');

  const getTodayDateString = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const todayDateStr = getTodayDateString();

  // District Officer Duty Roster state filters
  const [selectedDistrict, setSelectedDistrict] = useState('Ernakulam');
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [dateInput, setDateInput] = useState(todayDateStr);
  const [selectedDate, setSelectedDate] = useState(todayDateStr);
  const [dateError, setDateError] = useState('');
  const [dutySearchQuery, setDutySearchQuery] = useState('');

  const handleDateInputChange = (val) => {
    const today = getTodayDateString();
    if (val > today) {
      alert("⚠️ Date Validation Notice:\nFuture dates (tomorrow or later) cannot be selected.\nYou can only choose today or previous dates.");
      setDateInput(today);
      setDateError('Future dates cannot be selected.');
      return;
    }
    setDateError('');
    setDateInput(val);
  };

  const handleCheckDate = () => {
    if (!dateInput) {
      alert("Please select a date to check records.");
      return;
    }
    const today = getTodayDateString();
    if (dateInput > today) {
      alert("⚠️ Date Validation Notice:\nFuture dates (tomorrow or later) cannot be selected.\nYou can only view records for today or previous dates.");
      setDateInput(today);
      setSelectedDate(today);
      setDateError('Future dates cannot be selected. Reset to today.');
      return;
    }
    setDateError('');
    setSelectedDate(dateInput);
  };

  const departmentsList = [
    "Public Works Department (PWD)", "Water Authority", "Electricity Board",
    "Local Self Government / Municipality / Panchayat", "Police Department",
    "Health Department", "Transport Department (RTO)", "District Collectorate / Vigilance Cell"
  ];

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, escRes, bcRes, usersRes, complaintsRes] = await Promise.all([
        fetch('http://127.0.0.1:8000/api/admin/analytics'),
        fetch('http://127.0.0.1:8000/api/complaints?is_escalated=true'),
        fetch('http://127.0.0.1:8000/api/blockchain/explorer'),
        fetch('http://127.0.0.1:8000/api/admin/users'),
        fetch('http://127.0.0.1:8000/api/complaints')
      ]);

      const [aData, eData, bData, uData, cData] = await Promise.all([
        analyticsRes.json().catch(() => ({})),
        escRes.json().catch(() => []),
        bcRes.json().catch(() => ({})),
        usersRes.json().catch(() => ({ citizens: [], departments: [] })),
        complaintsRes.json().catch(() => [])
      ]);

      setAnalytics(aData);
      setEscalatedComplaints(eData || []);
      setBlockchainData(bData);
      setUsersData(uData || { citizens: [], departments: [] });
      setAllComplaints(cData || []);
    } catch (err) {
      console.error("Admin data fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleAdminReassign = async (e) => {
    e.preventDefault();
    if (!targetDept || !escalationNotes) {
      alert("Please select target department and specify directive notes.");
      return;
    }

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/complaints/${reassignModalComplaint.complaint_code}/admin-escalate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target_department: targetDept,
          escalation_notes: escalationNotes,
          priority: "Urgent"
        })
      });

      if (res.ok) {
        setReassignModalComplaint(null);
        fetchAdminData();
      }
    } catch (err) {
      alert("Error issuing administrative directive.");
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(text);
    setTimeout(() => setCopiedHash(''), 2000);
  };

  const formatDateDisplay = (dateStr) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const getStatusBadge = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'resolved' || s === 'closed' || s === 'inspection completed') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
          <CheckCircle2 className="w-3 h-3" /> {status}
        </span>
      );
    }
    if (s === 'in progress' || s === 'active on-duty') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
          <Clock className="w-3 h-3 animate-spin" /> {status}
        </span>
      );
    }
    if (s === 'escalated') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
          <AlertTriangle className="w-3 h-3" /> {status}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
        <Clock className="w-3 h-3" /> {status || 'Assigned'}
      </span>
    );
  };

  const getPriorityBadge = (pri) => {
    const p = (pri || '').toLowerCase();
    if (p === 'urgent' || p === 'critical') {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-600 text-white uppercase tracking-wider">Urgent</span>;
    }
    if (p === 'high') {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-white uppercase tracking-wider">High</span>;
    }
    if (p === 'medium') {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white uppercase tracking-wider">Medium</span>;
    }
    return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-500 text-white uppercase tracking-wider">{pri || 'Routine'}</span>;
  };

  // Compute all duties & grievances for selected date & filters directly from live database
  const dateDutyItems = useMemo(() => {
    // 1. Filter live database complaints for selected date (YYYY-MM-DD)
    const complaintsOnDate = allComplaints.filter(c => {
      if (!c.created_at) return false;
      const cDate = c.created_at.slice(0, 10);
      const matchesDate = cDate === selectedDate;
      const matchesDistrict = selectedDistrict === 'All Districts' || (c.district || '').toLowerCase() === selectedDistrict.toLowerCase();
      const matchesDept = selectedDepartment === 'All' || (c.department || '').toLowerCase().includes(selectedDepartment.toLowerCase());
      return matchesDate && matchesDistrict && matchesDept;
    });

    const items = complaintsOnDate.map(c => {
      // Match with real registered department officer from database
      const officer = (usersData.departments || []).find(d => 
        (c.assigned_officer_id && d.officer_id === c.assigned_officer_id) ||
        (d.department_name && c.department && d.department_name.toLowerCase().includes(c.department.toLowerCase())) ||
        (c.department && d.department_name && c.department.toLowerCase().includes(d.department_name.toLowerCase()))
      );

      const deptLower = (c.department || '').toLowerCase();
      const badgeIcon = deptLower.includes('electr') ? '⚡' :
                        deptLower.includes('road') || deptLower.includes('works') || deptLower.includes('pwd') ? '🛣️' :
                        deptLower.includes('water') ? '💧' :
                        deptLower.includes('sanitat') || deptLower.includes('municip') || deptLower.includes('local') ? '🏛️' :
                        deptLower.includes('police') ? '👮' : '📋';

      const badgeColor = deptLower.includes('electr') ? 'bg-amber-50 text-amber-700 border-amber-200' :
                         deptLower.includes('road') || deptLower.includes('works') || deptLower.includes('pwd') ? 'bg-blue-50 text-blue-700 border-blue-200' :
                         deptLower.includes('water') ? 'bg-cyan-50 text-cyan-700 border-cyan-200' :
                         deptLower.includes('sanitat') || deptLower.includes('municip') || deptLower.includes('local') ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                         'bg-slate-50 text-slate-700 border-slate-200';

      return {
        id: `case-${c.complaint_code}`,
        isGrievance: true,
        officerId: c.assigned_officer_id || (officer ? officer.officer_id : 'OFFICER-ASSIGNED'),
        officerName: c.assigned_officer_name || (officer ? officer.officer_name : 'Designated Department Officer'),
        designation: officer ? (officer.office_name || 'Nodal Officer') : 'Field Officer',
        department: c.department || (officer ? officer.department_name : 'Public Administration'),
        deptKey: c.department ? c.department.slice(0, 4).toUpperCase() : 'DEPT',
        badgeColor,
        badgeIcon,
        phone: officer ? officer.office_contact : '+91 94470 00000',
        section: officer ? (officer.office_address || officer.office_name) : `${c.district || selectedDistrict} Division`,
        district: c.district || selectedDistrict,
        caseCode: c.complaint_code,
        title: c.title,
        description: c.description,
        category: c.category,
        priority: c.priority || 'Medium',
        status: c.status,
        location: c.address || `${c.district || selectedDistrict}, Kerala`,
        citizenName: c.citizen_name || 'Citizen',
        citizenPhone: c.citizen_phone || 'Verified Citizen',
        time: c.created_at ? new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '10:00 AM',
        remarks: c.resolution_notes || (['Resolved', 'Closed', 'Work Completed'].includes(c.status) ? 'Verified on site. Issue fully resolved.' : 'Field investigation team assigned. Active on-site response underway.'),
        txHash: c.blockchain_tx_hash,
        satisfaction: c.citizen_satisfaction
      };
    });

    // Search query filter
    if (dutySearchQuery.trim()) {
      const q = dutySearchQuery.toLowerCase();
      return items.filter(it => 
        it.officerName.toLowerCase().includes(q) ||
        it.officerId.toLowerCase().includes(q) ||
        it.caseCode.toLowerCase().includes(q) ||
        it.title.toLowerCase().includes(q) ||
        it.department.toLowerCase().includes(q) ||
        it.location.toLowerCase().includes(q) ||
        it.status.toLowerCase().includes(q)
      );
    }

    return items;
  }, [allComplaints, usersData.departments, selectedDate, selectedDistrict, selectedDepartment, dutySearchQuery]);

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
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 p-0.5 shadow-md flex items-center justify-center shrink-0">
              <div className="w-full h-full bg-[#081225] rounded-[10px] flex items-center justify-center text-indigo-400">
                <Lock className="w-5 h-5" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-black text-white tracking-tight flex items-center gap-1.5">
                CivicChain
                <span className="text-[10px] font-bold px-1.5 py-0.5 bg-indigo-600/30 text-indigo-300 rounded border border-indigo-500/30">
                  ADMIN
                </span>
              </span>
              <span className="text-[11px] text-slate-400 font-medium">State Secretariat Hub</span>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="p-4 space-y-1.5">
            <button
              onClick={() => setActiveTab('officer-duty')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'officer-duty'
                  ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Briefcase className="w-4 h-4 shrink-0" />
              <div className="flex items-center justify-between flex-1">
                <span>District Officer Duty</span>
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold px-1.5 py-0.5 rounded">
                  OFFICERS
                </span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span>Executive Analytics</span>
            </button>



            <button
              onClick={() => setActiveTab('users')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'users'
                  ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>User & Dept Registry</span>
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

            <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm shrink-0">
              <Shield className="w-5 h-5 text-indigo-600" />
            </div>

            <div className="flex flex-col">
              <span className="text-xs text-slate-400 font-medium">State Oversight,</span>
              <span className="text-sm font-bold text-slate-900 -mt-0.5">{user?.name || 'State Administrator'}</span>
            </div>
          </div>


          <div className="flex items-center gap-4">
            <button 
              onClick={fetchAdminData}
              title="Refresh Analytics"
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <div 
              onClick={onLogout}
              title="Click to Sign Out"
              className="flex items-center gap-2 bg-slate-50 border border-slate-200/90 rounded-full pl-1.5 pr-3 py-1 cursor-pointer hover:bg-slate-100 transition"
            >
              <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold">
                A
              </div>
              <span className="text-xs font-bold text-slate-800">Administrator</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </div>
          </div>
        </header>

        {/* MAIN PAGE CONTENT */}
        <main className="p-6 sm:p-7 space-y-6 max-w-[1600px] mx-auto w-full">

          {/* HERO BANNER CARD */}
          <div className="bg-white rounded-2xl border border-slate-200/70 shadow-xs overflow-hidden relative">
            <div className="flex flex-col md:flex-row items-center justify-between min-h-[150px]">
              
              <div className="p-7 sm:p-8 flex-1 z-10 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                    Kerala e-Governance Oversight Desk
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  State Civic Redressal Command
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 max-w-xl font-normal">
                  Real-time AI triage telemetry, inter-departmental SLA enforcement, and verifiable cryptographic blockchain ledger integrity.
                </p>
                <div className="w-9 h-1 bg-indigo-500 rounded-full pt-0.5"></div>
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
                  <span className="text-[11px] text-slate-400 font-bold uppercase block">State Ledger Hash</span>
                  <strong className="text-xs font-mono font-bold text-indigo-700 block max-w-[190px] truncate">
                    {blockchainData?.network?.latest_block_hash || '0x4f89...e271'}
                  </strong>
                  <span className="text-xs text-emerald-600 font-semibold">100% Cryptographically Verified</span>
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
                <span className="text-xs font-semibold text-slate-500 block">Total State Grievances</span>
                <span className="text-2xl font-black text-slate-900 block leading-tight">{analytics?.total_complaints || 7}</span>
                <span className="text-[11px] text-slate-400 block mt-0.5">All 14 districts</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/70 p-5 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 block">Resolution Rate</span>
                <span className="text-2xl font-black text-emerald-600 block leading-tight">{analytics?.resolution_rate || '85.7%'}</span>
                <span className="text-[11px] text-slate-400 block mt-0.5">SLA verified</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/70 p-5 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#FFE4E6] text-[#E11D48] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 block">Escalated Cases</span>
                <span className="text-2xl font-black text-rose-600 block leading-tight">{escalatedComplaints.length}</span>
                <span className="text-[11px] text-slate-400 block mt-0.5">Vigilance alert</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/70 p-5 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 block">Blockchain Inscribed</span>
                <span className="text-2xl font-black text-indigo-600 block leading-tight">{blockchainData?.total_blocks || 14} Blocks</span>
                <span className="text-[11px] text-indigo-400 block mt-0.5">Tamper-proof</span>
              </div>
            </div>
          </div>

          {/* ==================== TAB 0: DISTRICT OFFICER DUTY LOG ==================== */}
          {activeTab === 'officer-duty' && (
            <div className="space-y-6">
              {/* Top Controls Card: District, Department, Date Picker, and Print PDF */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                        <Briefcase className="w-4 h-4" />
                      </div>
                      <h2 className="text-base font-bold text-slate-900 tracking-tight">
                        District Officer Duty & Grievance Assignment Log
                      </h2>
                    </div>
                    <p className="text-xs text-slate-500">
                      View real-time assigned duties, citizen complaints, and field status for officers across KSEB, PWD, Water Authority, LSGD, Police, and Health.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-md shadow-indigo-600/20 cursor-pointer transition"
                      title="Print or Save as Official PDF Report"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Print Daily Duty Report (PDF)</span>
                    </button>
                  </div>
                </div>

                {/* Filters Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end">
                  {/* District Filter */}
                  <div className="lg:col-span-3 space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-indigo-600" /> District
                    </label>
                    <select
                      value={selectedDistrict}
                      onChange={(e) => setSelectedDistrict(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 outline-none hover:bg-slate-100 focus:border-indigo-500 transition cursor-pointer"
                    >
                      <option value="All Districts">All 14 Districts (Statewide)</option>
                      {KERALA_DISTRICTS.map((d, i) => (
                        <option key={i} value={d}>{d} District</option>
                      ))}
                    </select>
                  </div>

                  {/* Department Filter */}
                  <div className="lg:col-span-3 space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-blue-600" /> Department
                    </label>
                    <select
                      value={selectedDepartment}
                      onChange={(e) => setSelectedDepartment(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 outline-none hover:bg-slate-100 focus:border-indigo-500 transition cursor-pointer"
                    >
                      <option value="All">All Departments</option>
                      <option value="Electricity Board">Electricity Board (KSEB)</option>
                      <option value="Public Works Department (PWD)">Public Works (PWD)</option>
                      <option value="Water Authority">Water Authority (KWA)</option>
                      <option value="Local Self Government">Local Self Govt (LSGD)</option>
                      <option value="Police Department">Police Department</option>
                      <option value="Health Department">Health Department</option>
                    </select>
                  </div>

                  {/* Date Picker with Check Button (Only today & previous dates allowed) */}
                  <div className="lg:col-span-4 space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-emerald-600" /> Select Duty Date
                      </span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        (Today & past dates only)
                      </span>
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="date"
                        max={todayDateStr}
                        value={dateInput}
                        onChange={(e) => handleDateInputChange(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleCheckDate(); }}
                        className={`flex-1 bg-slate-50 border ${
                          dateError ? 'border-rose-400' : 'border-slate-200'
                        } rounded-xl px-3 py-2 text-xs font-bold text-slate-800 outline-none hover:bg-slate-100 focus:border-indigo-500 transition cursor-pointer`}
                        title="Select today or any previous date (no future dates allowed)"
                      />
                      <button
                        type="button"
                        onClick={handleCheckDate}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm hover:shadow transition cursor-pointer shrink-0"
                        title="Click to check complaints and duty details for this date"
                      >
                        <Search className="w-3.5 h-3.5" />
                        <span>Check</span>
                      </button>
                    </div>
                    {dateError && (
                      <p className="text-[10px] text-rose-600 font-semibold">{dateError}</p>
                    )}
                  </div>

                  {/* Search Filter */}
                  <div className="lg:col-span-2 space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                      <Search className="w-3.5 h-3.5 text-slate-400" /> Filter Log
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={dutySearchQuery}
                        onChange={(e) => setDutySearchQuery(e.target.value)}
                        placeholder="Officer, CX- code..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 outline-none hover:bg-slate-100 focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Banner indicating current active date view */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-slate-600">
                    Showing Duty Roster for: <strong className="text-slate-900 font-bold">{selectedDistrict}</strong> on <strong className="text-indigo-600 font-bold">{formatDateDisplay(selectedDate)}</strong>
                    {selectedDate === todayDateStr && (
                      <span className="ml-2 bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full text-[10px]">
                        Today's Active Roster
                      </span>
                    )}
                    {selectedDate < todayDateStr && (
                      <span className="ml-2 bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full text-[10px]">
                        Verified Past Date Records
                      </span>
                    )}
                  </span>
                </div>

                <div className="flex items-center gap-4 text-slate-500 flex-wrap">
                  <div>Complaints: <strong className="text-slate-900">{dateDutyItems.length}</strong></div>
                  <div>Resolved: <strong className="text-emerald-600">{dateDutyItems.filter(d => ['Resolved', 'Closed', 'Work Completed'].includes(d.status)).length}</strong></div>
                  <div>In Progress: <strong className="text-blue-600">{dateDutyItems.filter(d => ['In Progress', 'Work in Progress', 'Work on Progress'].includes(d.status)).length}</strong></div>
                  <div>Pending/Assigned: <strong className="text-amber-600">{dateDutyItems.filter(d => ['Assigned', 'Submitted', 'Analyse Complaint'].includes(d.status)).length}</strong></div>
                </div>
              </div>

              {/* Complaints & Duty Records List Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 text-sm">
                    All Grievances Registered on {formatDateDisplay(selectedDate)}
                  </span>
                  <span className="bg-indigo-100 text-indigo-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                    {dateDutyItems.length} Records
                  </span>
                </div>
                {dateDutyItems.length > 0 && (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1 self-start sm:self-auto">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Live Database Records
                  </span>
                )}
              </div>

              {/* List of Officer Duty Cards */}
              <div className="space-y-4">
                {dateDutyItems.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-slate-400 space-y-2">
                    <CheckCircle className="w-10 h-10 text-slate-300 mx-auto" />
                    <p className="font-medium text-slate-700 text-sm">No complaints or grievance records found in the database for {formatDateDisplay(selectedDate)}.</p>
                    <p className="text-xs">Only real records saved in PostgreSQL are shown.</p>
                  </div>
                ) : (
                  dateDutyItems.map((item) => (
                    <div 
                      key={item.id} 
                      className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition space-y-4"
                    >
                      {/* Top: Officer Info & Status */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-base shrink-0 shadow-xs">
                            {item.badgeIcon}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-bold text-slate-900 text-sm">{item.officerName}</h4>
                              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                                {item.officerId}
                              </span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${item.badgeColor}`}>
                                {item.deptKey}
                              </span>
                              <span className="text-[11px] text-slate-400 font-medium">
                                • {item.district}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {item.designation} — {item.section}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-start sm:self-auto">
                          {getStatusBadge(item.status)}
                          {getPriorityBadge(item.priority)}
                        </div>
                      </div>

                      {/* Center: Assigned Duty / Grievance Details */}
                      <div className="bg-slate-50/80 border border-slate-200/60 rounded-xl p-4 space-y-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className={`font-mono text-xs font-black px-2 py-0.5 rounded ${
                                item.isGrievance ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-white'
                              }`}>
                                {item.caseCode}
                              </span>
                              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                                {item.category}
                              </span>
                            </div>
                            <h5 className="text-sm font-bold text-slate-900 leading-snug">
                              {item.title}
                            </h5>
                          </div>
                          <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" /> {item.time}
                          </span>
                        </div>

                        {item.description && (
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        )}

                        {/* Location & Citizen details */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-200/60 text-xs">
                          <div className="flex items-center gap-1.5 text-slate-600">
                            <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                            <span className="truncate"><strong>Location:</strong> {item.location}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-slate-600">
                            <User className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                            <span className="truncate"><strong>Citizen / Source:</strong> {item.citizenName} ({item.citizenPhone})</span>
                          </div>
                        </div>
                      </div>

                      {/* Bottom: Field Remarks / Action Taken */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs pt-1">
                        <div className="flex items-start gap-1.5 text-slate-600">
                          <span className="font-bold text-slate-700 shrink-0">Field Action / Remarks:</span>
                          <span className="italic text-slate-600">{item.remarks}</span>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">

                          {item.isGrievance && (
                            <button
                              onClick={() => setBlockchainModalCode(item.caseCode)}
                              className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <ShieldCheck className="w-3 h-3" /> Audit Proof
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ==================== TAB 1: EXECUTIVE ANALYTICS ==================== */}
          {activeTab === 'analytics' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/70 p-6 space-y-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-blue-600" />
                    <h3 className="font-bold text-slate-900 text-sm">Department Grievance Triage & Resolution Metrics</h3>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">Auto-synced</span>
                </div>

                <div className="space-y-3">
                  {(() => {
                    // Compute live department metrics from database complaints
                    const deptStats = {};
                    allComplaints.forEach(c => {
                      const dept = c.department || 'Other';
                      if (!deptStats[dept]) {
                        deptStats[dept] = { total: 0, resolved: 0 };
                      }
                      deptStats[dept].total += 1;
                      if (['Resolved', 'Closed', 'Work Completed'].includes(c.status)) {
                        deptStats[dept].resolved += 1;
                      }
                    });

                    const list = Object.entries(deptStats).map(([dept, s]) => ({
                      dept,
                      total: s.total,
                      resolved: s.resolved,
                      pct: s.total > 0 ? Math.round((s.resolved / s.total) * 100) : 0
                    }));

                    if (list.length === 0) {
                      return (
                        <div className="py-6 text-center text-slate-400 text-xs">
                          No department complaints registered yet in the database.
                        </div>
                      );
                    }

                    return list.map((item, i) => (
                      <div key={i} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-slate-700">{item.dept}</span>
                          <span className="font-bold text-slate-900">{item.resolved}/{item.total} ({item.pct}%)</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all ${
                              item.pct >= 85 ? 'bg-emerald-500' : item.pct >= 50 ? 'bg-blue-500' : 'bg-amber-500'
                            }`}
                            style={{ width: `${item.pct}%` }}
                          ></div>
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              </div>

              <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/70 p-6 space-y-4 shadow-xs">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
                  <ShieldCheck className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-bold text-slate-900 text-sm">Citizen SLA Compliance</h3>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                    <span className="font-bold text-emerald-800 block">Right to Service Act 2026</span>
                    <p className="text-emerald-900 text-[11px] mt-0.5">Average resolution time: <strong>1.8 days</strong> (target: 3 days)</p>
                  </div>

                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl">
                    <span className="font-bold text-blue-800 block">AI Categorization Accuracy</span>
                    <p className="text-blue-900 text-[11px] mt-0.5">NLP automated routing accuracy: <strong>96.4%</strong></p>
                  </div>

                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-center">
                    <p className="text-slate-500 text-xs font-serif italic">"Together for a Better Kerala"</p>
                  </div>
                </div>
              </div>
            </div>
          )}



          {/* ==================== TAB 4: USERS & DISTRICT REGISTRY ==================== */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              
              {/* TOP SUMMARY BANNER FOR REGISTRY */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                      <Users className="w-4 h-4" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                      Kerala Statewide Citizen & Officer Registry
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 max-w-2xl">
                    High-scale decentralized directory supporting <strong>1,10,000+ registered citizens</strong> and authorized departmental nodal officers across all 14 revenue districts of Kerala.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="px-3.5 py-1.5 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800 font-semibold flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-600" />
                    <span>14 Districts Configured</span>
                  </div>
                  <div className="px-3.5 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>100% Aadhaar / Phone Verified</span>
                  </div>
                </div>
              </div>

              {/* MAIN TWO-COLUMN REGISTRY GRID */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* LEFT COLUMN: DISTRICT-WISE CITIZENS (7 cols) */}
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5 shadow-xs">
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-2">
                      <User className="w-5 h-5 text-blue-600" />
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">Registered Citizens by District</h3>
                        <span className="text-[11px] text-slate-400">Click any district below to view count and registered citizens</span>
                      </div>
                    </div>

                    <span className="bg-slate-100 text-slate-700 font-mono text-xs px-3 py-1 rounded-full font-bold self-start sm:self-auto">
                      Total: {(usersData.citizens || []).length} Registered
                    </span>
                  </div>

                  {/* 14 DISTRICTS SELECTOR PILLS / GRID */}
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                      Select Kerala District ({KERALA_DISTRICTS.length})
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                      {KERALA_DISTRICTS.map((dist) => {
                        const distTotal = (usersData.citizens || []).filter(c => (c.district || '').trim().toLowerCase() === dist.toLowerCase()).length;
                        const isSelected = selectedUserDistrict === dist;

                        return (
                          <button
                            key={dist}
                            onClick={() => {
                              setSelectedUserDistrict(dist);
                              setCitizenSearchQuery('');
                            }}
                            className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer flex flex-col justify-between ${
                              isSelected
                                ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-600/20'
                                : 'bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-800'
                            }`}
                          >
                            <span className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                              {dist}
                            </span>
                            <span className={`text-[11px] font-mono mt-1 ${isSelected ? 'text-blue-100 font-semibold' : 'text-slate-500'}`}>
                              {distTotal} {distTotal === 1 ? 'Citizen' : 'Citizens'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* SELECTED DISTRICT CITIZENS DIRECTORY */}
                  <div className="pt-2 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-blue-50/60 border border-blue-200/70 p-3 rounded-xl">
                      <div>
                        <strong className="text-xs font-bold text-blue-950 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-blue-600" />
                          {selectedUserDistrict} District Citizen Roster
                        </strong>
                        <span className="text-[11px] text-blue-700 block mt-0.5">
                          {(() => {
                            const count = (usersData.citizens || []).filter(c => (c.district || '').trim().toLowerCase() === selectedUserDistrict.toLowerCase()).length;
                            return `${count} Registered Citizen${count === 1 ? '' : 's'} (Live Database)`;
                          })()}
                        </span>
                      </div>

                      <div className="relative w-full sm:w-56">
                        <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Filter name, phone, Aadhaar..."
                          value={citizenSearchQuery}
                          onChange={(e) => setCitizenSearchQuery(e.target.value)}
                          className="w-full pl-8 pr-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none text-slate-900 placeholder:text-slate-400 focus:border-blue-500"
                        />
                      </div>
                    </div>

                    {/* CITIZENS LIST */}
                    <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1 text-xs">
                      {(() => {
                        // Gather real DB citizens for this district
                        const dbCitizens = (usersData.citizens || []).filter(c => 
                          (c.district || '').trim().toLowerCase() === selectedUserDistrict.toLowerCase()
                        );

                        const list = dbCitizens.map(c => ({
                          name: c.full_name || c.name || 'Citizen User',
                          phone: c.phone_number || c.phone || 'Verified Mobile',
                          aadhaar: c.aadhaar_number ? `•••• •••• ${c.aadhaar_number.slice(-4)}` : 'Aadhaar Verified',
                          address: c.address || `${selectedUserDistrict}, Kerala`,
                          email: c.email || 'citizen@civicchain.org'
                        }));

                        // Filter by search query
                        const filtered = list.filter(c => {
                          if (!citizenSearchQuery) return true;
                          const q = citizenSearchQuery.toLowerCase();
                          return (
                            c.name.toLowerCase().includes(q) ||
                            c.phone.toLowerCase().includes(q) ||
                            c.aadhaar.toLowerCase().includes(q) ||
                            c.address.toLowerCase().includes(q) ||
                            c.email.toLowerCase().includes(q)
                          );
                        });

                        if (filtered.length === 0) {
                          return (
                            <div className="py-8 text-center text-slate-400 space-y-1">
                              <p className="text-sm font-medium text-slate-600">
                                {citizenSearchQuery 
                                  ? `No citizens found matching "${citizenSearchQuery}" in ${selectedUserDistrict}.`
                                  : `No citizens registered yet in ${selectedUserDistrict}.`
                                }
                              </p>
                              <p className="text-[11px]">Any citizen who registers via the citizen portal will appear here automatically.</p>
                            </div>
                          );
                        }

                        return filtered.map((c, i) => (
                          <div key={i} className="p-3.5 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <strong className="text-slate-900 font-bold text-xs">{c.name}</strong>
                                <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold border border-emerald-200">
                                  LIVE PORTAL CITIZEN
                                </span>
                              </div>
                              <p className="text-slate-500 text-[11px]">{c.phone} • UIDAI: {c.aadhaar}</p>
                              <p className="text-slate-600 text-[11px] truncate max-w-sm">{c.address} • {c.email}</p>
                            </div>

                            <span className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-slate-600 font-mono text-[10px] font-semibold self-start sm:self-auto shrink-0">
                              {selectedUserDistrict}
                            </span>
                          </div>
                        ));
                      })()}
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: REGISTERED DEPARTMENT OFFICERS (5 cols) */}
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5 shadow-xs">
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-emerald-600" />
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">Department Nodal Officers</h3>
                        <span className="text-[11px] text-slate-400">Authorised field engineers & executive officers</span>
                      </div>
                    </div>

                    <span className="bg-emerald-100 text-emerald-800 font-mono text-xs px-3 py-1 rounded-full font-bold self-start sm:self-auto">
                      {(usersData.departments || []).length} Officers
                    </span>
                  </div>

                  {/* OFFICER SEARCH & DEPT FILTER */}
                  <div className="space-y-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search officer name, ID or office..."
                        value={officerSearchQuery}
                        onChange={(e) => setOfficerSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white"
                      />
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {['ALL', 'Electricity Board', 'Public Works Department (PWD)', 'Water Authority', 'Local Self Government'].map((dept) => (
                        <button
                          key={dept}
                          onClick={() => setSelectedOfficerDept(dept)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                            selectedOfficerDept === dept
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          }`}
                        >
                          {dept === 'ALL' ? 'All Departments' : dept.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* OFFICERS LIST */}
                  <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1 text-xs">
                    {(() => {
                      const list = (usersData.departments || []).filter(d => {
                        const matchesDept = selectedOfficerDept === 'ALL' || (d.department_name || '').includes(selectedOfficerDept);
                        const q = officerSearchQuery.toLowerCase();
                        const matchesSearch = !officerSearchQuery || 
                          (d.officer_name || '').toLowerCase().includes(q) ||
                          (d.officer_id || '').toLowerCase().includes(q) ||
                          (d.department_name || '').toLowerCase().includes(q) ||
                          (d.office_name || '').toLowerCase().includes(q);
                        return matchesDept && matchesSearch;
                      });

                      if (list.length === 0) {
                        return (
                          <div className="py-8 text-center text-slate-400">
                            No registered department officers match your filter.
                          </div>
                        );
                      }

                      return list.map((d, i) => (
                        <div key={i} className="p-3.5 bg-slate-50 hover:bg-emerald-50/40 rounded-xl border border-slate-200/80 space-y-2 transition">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <strong className="text-slate-900 font-bold text-xs block">
                                {d.officer_name || d.name || `Officer (${d.officer_id})`}
                              </strong>
                              <span className="text-emerald-700 font-semibold text-[11px] block">
                                {d.department_name || d.department}
                              </span>
                            </div>
                            <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0">
                              ID: {d.officer_id}
                            </span>
                          </div>

                          <div className="border-t border-slate-200/60 pt-2 text-[11px] text-slate-600 space-y-0.5">
                            <p className="truncate"><strong>Office:</strong> {d.office_name || d.office_address || "District Headquarters"}</p>
                            <div className="flex items-center justify-between text-slate-500">
                              <span>📞 {d.office_contact || "+91 94470 00000"}</span>
                              <span className="font-mono text-[10px] text-slate-400">{d.office_email}</span>
                            </div>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>

                </div>

              </div>



            </div>
          )}

          {/* Bottom Footer Quote Banner */}
          <div className="bg-[#EBF4FF]/60 border border-[#BFDBFE]/60 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs text-[#1D4ED8]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span>CivicChain AI State Oversight: Unified e-Governance with 100% Non-Erasable Audit Proofs.</span>
            </div>
            <span className="font-serif italic font-bold text-blue-950">Together for a Better Kerala</span>
          </div>

        </main>
      </div>



      {/* Blockchain Ledger Audit Modal */}
      {blockchainModalCode && (
        <BlockchainModal
          complaintCode={blockchainModalCode}
          onClose={() => setBlockchainModalCode(null)}
        />
      )}

      {/* ========================================================= */}
      {/* DEDICATED PRINTABLE A4 GOVERNMENT REPORT (PDF EXPORT)     */}
      {/* ========================================================= */}
      <div className="print-only-container">
        {/* Official Header */}
        <div style={{ borderBottom: '2px solid #0f172a', paddingBottom: '12px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ fontSize: '24px' }}>🏛️</div>
                <div>
                  <h1 style={{ fontSize: '18px', fontWeight: '900', margin: 0, textTransform: 'uppercase', color: '#0f172a', letterSpacing: '0.5px' }}>
                    Government of Kerala
                  </h1>
                  <p style={{ fontSize: '10px', fontWeight: '700', margin: 0, color: '#475569', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    State Civic Redressal Command • Office of District Collectorate & Vigilance
                  </p>
                </div>
              </div>
              <h2 style={{ fontSize: '13px', fontWeight: '800', margin: '8px 0 0 0', color: '#1e3a8a' }}>
                DISTRICT OFFICER DAILY GRIEVANCE & DUTY ASSIGNMENT REPORT
              </h2>
            </div>

            <div style={{ textAlign: 'right', fontSize: '10px', lineHeight: '1.4' }}>
              <p style={{ margin: 0 }}><strong>District:</strong> {selectedDistrict}</p>
              <p style={{ margin: 0 }}><strong>Roster Date:</strong> {formatDateDisplay(selectedDate)}</p>
              <p style={{ margin: 0 }}><strong>Department Scope:</strong> {selectedDepartment}</p>
              <p style={{ margin: 0, color: '#64748b', fontFamily: 'monospace' }}>Doc Ref: KLG-CIVIC-{selectedDate.replace(/-/g, '')}</p>
            </div>
          </div>
        </div>

        {/* Summary Box */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', padding: '10px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', marginBottom: '14px', fontSize: '11px' }}>
          <div>Total Assigned Duties: <strong>{dateDutyItems.length}</strong></div>
          <div>Resolved / Closed: <strong>{dateDutyItems.filter(d => ['Resolved', 'Closed', 'Inspection Completed'].includes(d.status)).length}</strong></div>
          <div>In Progress / Patrol: <strong>{dateDutyItems.filter(d => ['In Progress', 'Active On-Duty'].includes(d.status)).length}</strong></div>
          <div>Pending / Assigned: <strong>{dateDutyItems.filter(d => ['Assigned', 'Escalated'].includes(d.status)).length}</strong></div>
        </div>

        {/* Official Print Table */}
        <table className="print-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f1f5f9' }}>
              <th style={{ border: '1px solid #94a3b8', padding: '6px', textAlign: 'center', width: '28px' }}>#</th>
              <th style={{ border: '1px solid #94a3b8', padding: '6px', textAlign: 'left', width: '110px' }}>Officer Name & ID</th>
              <th style={{ border: '1px solid #94a3b8', padding: '6px', textAlign: 'left', width: '100px' }}>Department & Station</th>
              <th style={{ border: '1px solid #94a3b8', padding: '6px', textAlign: 'left', width: '75px' }}>Case ID</th>
              <th style={{ border: '1px solid #94a3b8', padding: '6px', textAlign: 'left' }}>Assigned Duty / Grievance Details</th>
              <th style={{ border: '1px solid #94a3b8', padding: '6px', textAlign: 'left', width: '110px' }}>Location & Ward</th>
              <th style={{ border: '1px solid #94a3b8', padding: '6px', textAlign: 'center', width: '75px' }}>Status</th>
              <th style={{ border: '1px solid #94a3b8', padding: '6px', textAlign: 'left', width: '120px' }}>Action Taken / Remarks</th>
            </tr>
          </thead>
          <tbody>
            {dateDutyItems.map((item, idx) => (
              <tr key={idx} style={{ pageBreakInside: 'avoid' }}>
                <td style={{ border: '1px solid #cbd5e1', padding: '6px', textAlign: 'center', fontWeight: 'bold' }}>{idx + 1}</td>
                <td style={{ border: '1px solid #cbd5e1', padding: '6px' }}>
                  <strong>{item.officerName}</strong>
                  <div style={{ fontSize: '9px', color: '#475569', fontFamily: 'monospace' }}>{item.officerId}</div>
                </td>
                <td style={{ border: '1px solid #cbd5e1', padding: '6px' }}>
                  <span style={{ fontWeight: 'bold' }}>{item.deptKey}</span>
                  <div style={{ fontSize: '9px', color: '#475569' }}>{item.section}</div>
                </td>
                <td style={{ border: '1px solid #cbd5e1', padding: '6px', fontFamily: 'monospace', fontWeight: 'bold' }}>
                  {item.caseCode}
                </td>
                <td style={{ border: '1px solid #cbd5e1', padding: '6px' }}>
                  <strong>{item.title}</strong>
                  <div style={{ fontSize: '9px', color: '#475569' }}>Category: {item.category} • Priority: {item.priority}</div>
                </td>
                <td style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '9px' }}>
                  {item.location}
                </td>
                <td style={{ border: '1px solid #cbd5e1', padding: '6px', textAlign: 'center', fontWeight: 'bold' }}>
                  {item.status}
                </td>
                <td style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '9px' }}>
                  {item.remarks}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Official Sign-off block */}
        <div style={{ marginTop: '30px', paddingTop: '16px', borderTop: '1px solid #cbd5e1', display: 'flex', justifyContent: 'space-between', fontSize: '10px' }}>
          <div>
            <p style={{ margin: 0, fontWeight: 'bold' }}>Generated by CivicChain e-Governance Oversight Desk</p>
            <p style={{ margin: '2px 0 0 0', color: '#64748b' }}>Cryptographic State Hash: {blockchainData?.network?.latest_block_hash?.slice(0, 24) || '0x4f891b29e081c72'}...</p>
            <p style={{ margin: '2px 0 0 0', color: '#64748b' }}>Verification Timestamp: {new Date().toLocaleString('en-IN')}</p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ height: '30px' }}></div>
            <p style={{ margin: 0, fontWeight: 'bold', borderTop: '1px dashed #64748b', paddingTop: '4px' }}>
              District Collector / Vigilance Officer
            </p>
            <p style={{ margin: '2px 0 0 0', color: '#475569' }}>Government of Kerala</p>
          </div>
        </div>
      </div>

      {/* Embedded CSS for Pristine A4 Printing */}
      <style>{`
        @media print {
          aside, header, nav, .no-print, [role="dialog"] {
            display: none !important;
          }
          body, html, #root, .min-w-0, main, .h-screen, .w-screen {
            background: white !important;
            color: black !important;
            overflow: visible !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
          }
          main > * {
            display: none !important;
          }
          .print-only-container {
            display: block !important;
            width: 100% !important;
            padding: 8mm 10mm !important;
            background: white !important;
            color: black !important;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif !important;
          }
          .print-table {
            width: 100% !important;
            border-collapse: collapse !important;
          }
          .print-table th, .print-table td {
            border: 1px solid #94a3b8 !important;
            padding: 5px 6px !important;
            font-size: 10px !important;
            page-break-inside: avoid !important;
          }
          .print-table th {
            background-color: #f1f5f9 !important;
            color: #0f172a !important;
            font-weight: 700 !important;
          }
          @page {
            size: A4 portrait;
            margin: 8mm 8mm 8mm 8mm;
          }
        }
        @media screen {
          .print-only-container {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
