import React, { useState } from 'react';
import { 
  Building2, ShieldCheck, FileText, Search, PhoneCall, 
  CheckCircle2, UserCheck, ArrowRight, Wrench, Droplets, 
  Zap, Building, ShieldAlert, HeartPulse, X, Sparkles, 
  Lock, Camera, FileCheck, Check
} from 'lucide-react';
import CivicLogo from './components/CivicLogo';
import BlockchainModal from './components/BlockchainModal';

export default function PublicLandingPage({ onOpenAuth, onTrackComplaint }) {
  const [trackingCode, setTrackingCode] = useState('');
  const [trackingResult, setTrackingResult] = useState(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState('');
  const [showTrackModal, setShowTrackModal] = useState(false);
  const [selectedBlockchainCode, setSelectedBlockchainCode] = useState(null);

  // Direct Complaint Tracking
  const handleTrackSubmit = async (e) => {
    e?.preventDefault();
    const code = trackingCode.trim();
    if (!code) return;

    setTrackingLoading(true);
    setTrackingError('');
    setTrackingResult(null);

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/complaints/${code}`);
      if (res.ok) {
        const data = await res.json();
        setTrackingResult(data);
        setShowTrackModal(true);
      } else {
        setTrackingError(`No public complaint found with code "${code}". Please check your Complaint Code and try again.`);
        setTrackingResult(null);
        setShowTrackModal(true);
      }
    } catch (err) {
      setTrackingError("Unable to reach grievance tracker server. Please make sure the backend is running.");
      setShowTrackModal(true);
    } finally {
      setTrackingLoading(false);
    }
  };

  const problemCategories = [
    {
      id: 'pwd',
      title: 'Roads & Potholes',
      department: 'Public Works Department (PWD)',
      desc: 'Broken roads, asphalt craters, bridge damage & street drainage',
      icon: Wrench,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      border: 'hover:border-blue-500'
    },
    {
      id: 'water',
      title: 'Water Supply & Leaks',
      department: 'Water Authority (KWA)',
      desc: 'Burst pipelines, dirty drinking water, low pressure & sewage overflow',
      icon: Droplets,
      color: 'text-cyan-600',
      bg: 'bg-cyan-50',
      border: 'hover:border-cyan-500'
    },
    {
      id: 'kseb',
      title: 'Power Cuts & Streetlights',
      department: 'Electricity Board (KSEB)',
      desc: 'Non-working streetlights, sparking transformers & dangling cables',
      icon: Zap,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      border: 'hover:border-amber-500'
    },
    {
      id: 'lsgd',
      title: 'Garbage & Sanitation',
      department: 'Local Municipality / Panchayat',
      desc: 'Waste dumps, overflowing public bins, drain blockages & mosquito breeding',
      icon: Building,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      border: 'hover:border-emerald-500'
    },
    {
      id: 'police',
      title: 'Public Safety & Traffic',
      department: 'Police & Traffic Department',
      desc: 'Traffic signal failure, illegal parking blocks, road hazards & public safety',
      icon: ShieldAlert,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
      border: 'hover:border-indigo-500'
    },
    {
      id: 'health',
      title: 'Health & Food Safety',
      department: 'Health & Food Safety Department',
      desc: 'Food contamination in restaurants, hotel hygiene & public health hazards',
      icon: HeartPulse,
      color: 'text-rose-600',
      bg: 'bg-rose-50',
      border: 'hover:border-rose-500'
    }
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-blue-600 selection:text-white relative">
      {/* Subtle Background Ambient Accents */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-400/10 rounded-full blur-[130px] pointer-events-none"></div>
      <div className="absolute top-1/3 right-10 w-96 h-96 bg-emerald-400/10 rounded-full blur-[140px] pointer-events-none"></div>

      {/* 1. Main Navigation Header Bar (Clean White / Slate-200 Theme) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Logo & Emblem */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <CivicLogo size="md" showSubtitle={true} />
          </div>

          {/* Center Navigation Links (Simple, friendly) */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-bold uppercase tracking-wider text-slate-600">
            <a href="#how-it-works" className="hover:text-blue-600 transition-colors">How It Works</a>
            <a href="#departments" className="hover:text-blue-600 transition-colors">Departments</a>
            <a href="#track-section" className="hover:text-blue-600 transition-colors">Track Complaint</a>
            <a href="#helplines" className="hover:text-blue-600 transition-colors">Emergency Numbers</a>
          </nav>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => onOpenAuth('department', 'login')}
              className="hidden sm:flex px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold uppercase tracking-wider rounded-xl transition-all items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Building2 className="w-3.5 h-3.5 text-emerald-600" /> Officer Desk
            </button>

            <button
              onClick={() => onOpenAuth('citizen', 'login')}
              className="px-4 py-2.5 bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-md shadow-blue-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" /> Citizen Sign In
            </button>
          </div>
        </div>
      </header>

      {/* 2. Clean, Welcoming Hero Section */}
      <section className="relative pt-12 pb-16 lg:pb-24 overflow-hidden border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          
          {/* Government Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-blue-50 border border-blue-200 text-blue-700 rounded-full text-xs font-bold tracking-wide shadow-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Government of Kerala • 100% Free Public Grievance Portal
          </div>

          {/* Simple Main Title */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight max-w-4xl mx-auto">
            Got a Problem in Your Area? <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600">
              Report it in 1 Minute. We Get it Fixed.
            </span>
          </h1>

          {/* Simple Explanation for All Citizens */}
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            Take a photo of a road pothole, broken water pipe, garbage pile, or dark street. 
            Our AI automatically sends it straight to the right government office. 
            You get live updates on your phone, and records cannot be deleted.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <button
              onClick={() => onOpenAuth('citizen', 'login')}
              className="px-7 py-3.5 bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-500/25 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Camera className="w-4.5 h-4.5" /> Report a Problem Now
            </button>

            <a
              href="#track-section"
              className="px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-bold text-sm rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
            >
              <Search className="w-4.5 h-4.5 text-blue-600" /> Track Existing Complaint
            </a>

            <button
              onClick={() => onOpenAuth('department', 'login')}
              className="px-6 py-3.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-sm rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
            >
              <Building2 className="w-4.5 h-4.5 text-emerald-700" /> Officer Portal
            </button>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto pt-8 border-t border-slate-200/80">
            <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="text-xl sm:text-2xl font-black text-blue-600 font-mono">100%</div>
              <div className="text-slate-500 text-xs mt-0.5">Govt Verified</div>
            </div>
            <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="text-xl sm:text-2xl font-black text-emerald-600 font-mono">&lt; 1 Min</div>
              <div className="text-slate-500 text-xs mt-0.5">AI Routing</div>
            </div>
            <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="text-xl sm:text-2xl font-black text-indigo-600 font-mono">14 Districts</div>
              <div className="text-slate-500 text-xs mt-0.5">Kerala Coverage</div>
            </div>
          </div>

        </div>
      </section>

      {/* 3. How It Works (3 Easy Steps for Everyone) */}
      <section id="how-it-works" className="py-16 bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Simple 3 Steps</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">How CivicChain Works</h2>
            <p className="text-xs sm:text-sm text-slate-500">You do not need computer knowledge or English. It is simple for everyone.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-6 relative hover:shadow-md transition group">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-black text-lg mb-4 group-hover:scale-105 transition-transform">
                1
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Upload Photo or Paper Letter</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Take a picture of the problem on the road. Or take a photo of a letter written on paper in Malayalam. Our scanner reads it automatically!
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-6 relative hover:shadow-md transition group">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-black text-lg mb-4 group-hover:scale-105 transition-transform">
                2
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">AI Sends it to the Right Office</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                You don't have to guess which office handles your issue. Our AI instantly identifies if it's PWD, Water, or Electricity and sends it directly.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-6 relative hover:shadow-md transition group">
              <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center font-black text-lg mb-4 group-hover:scale-105 transition-transform">
                3
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Get Updates & Confirm Fix</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                You get email updates as the repair begins. When the officer uploads the fixed photo, you inspect the work and approve resolution!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Common Problem Categories (Simple Grid) */}
      <section id="departments" className="py-16 bg-[#F8FAFC] border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Choose Your Problem</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">What Problem Do You Need Fixed?</h2>
            <p className="text-xs sm:text-sm text-slate-500">Click any card below to submit a complaint directly</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {problemCategories.map((cat) => {
              const IconComp = cat.icon;
              return (
                <div
                  key={cat.id}
                  onClick={() => onOpenAuth('citizen', 'login')}
                  className={`bg-white border border-slate-200/90 rounded-2xl p-5 cursor-pointer transition-all shadow-xs hover:shadow-md ${cat.border} group flex flex-col justify-between`}
                >
                  <div className="flex items-start gap-3.5 mb-3">
                    <div className={`w-11 h-11 rounded-xl ${cat.bg} ${cat.color} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}>
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {cat.title}
                      </h3>
                      <span className="text-[11px] font-semibold text-slate-400 block mt-0.5">
                        {cat.department}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed mb-3">
                    {cat.desc}
                  </p>
                  <div className="text-xs font-bold text-blue-600 flex items-center gap-1 mt-auto pt-2 border-t border-slate-100">
                    Report this issue <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Quick Complaint Tracker Box (Simple & Obvious) */}
      <section id="track-section" className="py-16 bg-white border-b border-slate-200/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto shadow-xs">
            <Search className="w-6 h-6" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Check Status of an Existing Complaint
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            Enter your Complaint ID (received on your phone or email) to see live progress and blockchain verification.
          </p>

          <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row items-center gap-2.5 max-w-lg mx-auto pt-2">
            <input
              type="text"
              required
              placeholder="e.g. CX-1010 or PWD-001"
              value={trackingCode}
              onChange={(e) => setTrackingCode(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 outline-none transition font-mono uppercase"
            />
            <button
              type="submit"
              disabled={trackingLoading}
              className="w-full sm:w-auto px-6 py-3.5 bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all shrink-0 cursor-pointer"
            >
              {trackingLoading ? 'Checking...' : 'Check Status'}
            </button>
          </form>

          {trackingError && (
            <p className="text-xs text-rose-600 font-semibold mt-2">{trackingError}</p>
          )}
        </div>
      </section>

      {/* 6. Emergency 24x7 Government Helplines */}
      <section id="helplines" className="py-14 bg-[#F8FAFC] border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 mb-6">
            <div className="flex items-center gap-2">
              <PhoneCall className="w-5 h-5 text-emerald-600" />
              <h3 className="text-base font-bold text-slate-900">Government Emergency & Helpline Numbers (Kerala)</h3>
            </div>
            <span className="text-[11px] font-bold text-slate-500 uppercase">Toll-Free 24x7</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 text-center">
            <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-xs">
              <span className="text-[11px] text-slate-500 block">Police & Emergency</span>
              <strong className="text-base font-black text-rose-600 font-mono">112</strong>
            </div>
            <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-xs">
              <span className="text-[11px] text-slate-500 block">CM Grievance Cell</span>
              <strong className="text-base font-black text-blue-600 font-mono">1076</strong>
            </div>
            <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-xs">
              <span className="text-[11px] text-slate-500 block">Water Authority (KWA)</span>
              <strong className="text-base font-black text-cyan-600 font-mono">1916</strong>
            </div>
            <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-xs">
              <span className="text-[11px] text-slate-500 block">Electricity (KSEB)</span>
              <strong className="text-base font-black text-amber-600 font-mono">1912</strong>
            </div>
            <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-xs col-span-2 sm:col-span-1">
              <span className="text-[11px] text-slate-500 block">Women & Child Helpline</span>
              <strong className="text-base font-black text-indigo-600 font-mono">1091</strong>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Clean Minimal Footer */}
      <footer className="bg-white py-8 border-t border-slate-200/90 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <CivicLogo size="sm" showSubtitle={false} />
            <span>• Government of Kerala • For a Better Kerala • Smart Public Grievance Portal</span>
          </div>

          <div className="flex items-center gap-5 font-semibold text-slate-600">
            <button onClick={() => onOpenAuth('citizen', 'login')} className="hover:text-blue-600 cursor-pointer">
              Citizen Sign In
            </button>
            <button onClick={() => onOpenAuth('department', 'login')} className="hover:text-blue-600 cursor-pointer">
              Department Portal
            </button>
            <button onClick={() => onOpenAuth('admin', 'login')} className="hover:text-blue-600 cursor-pointer">
              Admin Portal
            </button>
          </div>
        </div>
      </footer>

      {/* PUBLIC COMPLAINT TRACKER MODAL (CLEAN LIGHT THEME) */}
      {showTrackModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-6 relative shadow-2xl animate-in zoom-in-95">
            <button
              onClick={() => { setShowTrackModal(false); setTrackingResult(null); }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-xl hover:bg-slate-100 cursor-pointer transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <Search className="w-5 h-5 text-blue-600" />
              <h3 className="text-base font-bold text-slate-900">Grievance Live Status</h3>
            </div>

            {trackingError && !trackingResult ? (
              <div className="space-y-4 text-center py-4">
                <p className="text-xs text-rose-600 font-medium">{trackingError}</p>
                <button
                  onClick={() => setShowTrackModal(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
                >
                  Close
                </button>
              </div>
            ) : trackingResult ? (
              <div className="space-y-4 text-xs">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-blue-600 font-bold text-sm">{trackingResult.complaint_code}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      trackingResult.status === 'Resolved' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                      trackingResult.status === 'In Progress' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                      'bg-blue-100 text-blue-800 border border-blue-300'
                    }`}>
                      {trackingResult.status}
                    </span>
                  </div>
                  <h4 className="text-slate-900 font-bold text-sm">{trackingResult.title}</h4>
                  <div className="grid grid-cols-2 gap-2 text-slate-600 pt-1">
                    <div>Department: <strong className="text-slate-900">{trackingResult.department}</strong></div>
                    <div>District: <strong className="text-slate-900">{trackingResult.district}</strong></div>
                    <div>Location: <strong className="text-slate-900">{trackingResult.address}</strong></div>
                    <div>Assigned Officer: <strong className="text-slate-900">{trackingResult.assigned_officer_name || 'Nodal Engineer'}</strong></div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => { setShowTrackModal(false); setTrackingResult(null); }}
                    className="w-full py-3 bg-[#2563EB] hover:bg-blue-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition cursor-pointer shadow-md shadow-blue-500/20"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* BLOCKCHAIN AUDIT CERTIFICATE MODAL */}
      <BlockchainModal 
        complaintCode={selectedBlockchainCode} 
        isOpen={!!selectedBlockchainCode} 
        onClose={() => setSelectedBlockchainCode(null)} 
      />
    </div>
  );
}
