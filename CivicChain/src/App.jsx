import React, { useState, useEffect, useRef } from 'react';
import AuthProfileUI from './AuthProfileUI';
import PublicLandingPage from './PublicLandingPage';
import CitizenDashboard from './CitizenDashboard';
import OfficerDashboard from './OfficerDashboard';
import AdminDashboard from './AdminDashboard';
import { ArrowLeftRight, Clock, ShieldCheck, Lock } from 'lucide-react';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userData, setUserData] = useState(null);
  const [securityNotice, setSecurityNotice] = useState('');
  const [initialRole, setInitialRole] = useState('citizen');
  const [initialView, setInitialView] = useState('select-role');
  const [viewMode, setViewMode] = useState('landing'); // 'landing' | 'auth'
  const [urlResetCode, setUrlResetCode] = useState('');
  const [urlResetIdent, setUrlResetIdent] = useState('');
  const lastActiveRef = useRef(Date.now());

  // Inactivity / Exit Timeout Thresholds:
  // Citizen: 10 minutes (600,000 ms)
  // Department: 5 minutes (300,000 ms)
  // Admin: 15 minutes (900,000 ms)
  const TIMEOUT_THRESHOLDS = {
    citizen: 10 * 60 * 1000,
    officer: 5 * 60 * 1000,
    admin: 15 * 60 * 1000
  };

  const handleOpenAuth = (role = 'citizen', view = 'login') => {
    setInitialRole(role);
    setInitialView(view);
    setViewMode('auth');
    setSecurityNotice('');
  };

  const handleBackToHome = () => {
    setViewMode('landing');
    setSecurityNotice('');
  };

  const handleLogout = (notice = '', redirectRole = 'citizen', redirectView = 'login') => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userData');
    localStorage.removeItem('loginTimestamp');
    localStorage.removeItem('lastActivityTimestamp');
    setIsAuthenticated(false);
    setUserData(null);
    setSecurityNotice(notice);
    setInitialRole(redirectRole);
    setInitialView(redirectView);
    setViewMode('auth');
  };

  // Activity updater
  const recordActivity = () => {
    const now = Date.now();
    lastActiveRef.current = now;
    localStorage.setItem('lastActivityTimestamp', now.toString());
  };

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const hash = window.location.hash.toLowerCase();
    const portalParam = (searchParams.get('portal') || searchParams.get('role') || '').toLowerCase();
    const path = window.location.pathname.toLowerCase();

    // Check if citizen clicked "Reset Password" link in their Gmail
    const viewParam = (searchParams.get('view') || '').toLowerCase();
    const codeParam = searchParams.get('code') || searchParams.get('token');
    const identParam = searchParams.get('ident') || searchParams.get('identifier') || searchParams.get('email') || searchParams.get('phone');

    if (viewParam === 'forgot-password' || viewParam === 'reset-password' || codeParam) {
      if (codeParam) setUrlResetCode(codeParam);
      if (identParam) setUrlResetIdent(identParam);
      setInitialRole('citizen');
      setInitialView('forgot-password');
      setViewMode('auth');
      setIsAuthenticated(false);
      return;
    }

    // Direct URL parameter for Admin
    if (portalParam === 'admin' || hash.includes('admin') || path.includes('/admin')) {
      const adminData = {
        id: 1,
        username: "admin",
        name: "State Civic Administrator",
        role: "admin"
      };
      setUserData(adminData);
      setIsAuthenticated(true);
      localStorage.setItem('userRole', 'admin');
      localStorage.setItem('userData', JSON.stringify(adminData));
      recordActivity();
      return;
    }

    // Direct URL parameter for Officer
    if (portalParam === 'officer' || hash.includes('officer') || path.includes('/officer')) {
      const officerData = {
        id: 1,
        officer_id: "PWD-101",
        name: "Er. Rajesh Kumar",
        department: "Public Works Department (PWD)",
        office_name: "PWD Roads Division Kakkanad",
        role: "officer"
      };
      setUserData(officerData);
      setIsAuthenticated(true);
      localStorage.setItem('userRole', 'officer');
      localStorage.setItem('userData', JSON.stringify(officerData));
      recordActivity();
      return;
    }

    const savedRole = localStorage.getItem('userRole');
    const savedData = localStorage.getItem('userData');
    const savedLastActivity = localStorage.getItem('lastActivityTimestamp');
    const now = Date.now();

    if (savedRole && savedData) {
      const maxIdle = TIMEOUT_THRESHOLDS[savedRole] || TIMEOUT_THRESHOLDS.citizen;
      const lastActivityTime = savedLastActivity ? parseInt(savedLastActivity, 10) : now;
      const idleElapsed = now - lastActivityTime;

      // Check Inactivity / Exit Timeout
      if (idleElapsed > maxIdle) {
        if (savedRole === 'citizen') {
          handleLogout('', 'citizen', 'login');
          return;
        } else if (savedRole === 'officer') {
          handleLogout('', 'department', 'login');
          return;
        } else {
          handleLogout('', 'admin', 'login');
          return;
        }
      }

      try {
        const parsed = JSON.parse(savedData);
        setUserData(parsed);
        setIsAuthenticated(true);
        recordActivity();
      } catch (e) {
        setUserData({ name: "Citizen User", district: "Ernakulam", role: savedRole });
        setIsAuthenticated(true);
        recordActivity();
      }
    }
  }, []);

  // Listen for user interactions to refresh active timestamp
  useEffect(() => {
    const handleUserAction = () => {
      if (isAuthenticated) {
        recordActivity();
      }
    };

    window.addEventListener('mousemove', handleUserAction, { passive: true });
    window.addEventListener('keydown', handleUserAction, { passive: true });
    window.addEventListener('click', handleUserAction, { passive: true });
    window.addEventListener('touchstart', handleUserAction, { passive: true });

    // Periodic check every 10 seconds for real-time security timeout
    const interval = setInterval(() => {
      if (!isAuthenticated || !userData) return;
      const now = Date.now();
      const currentRole = userData.role;
      const maxIdle = TIMEOUT_THRESHOLDS[currentRole] || TIMEOUT_THRESHOLDS.citizen;
      const savedLast = localStorage.getItem('lastActivityTimestamp');
      const lastTime = savedLast ? parseInt(savedLast, 10) : lastActiveRef.current;
      
      if (now - lastTime > maxIdle) {
        if (currentRole === 'citizen') {
          handleLogout('', 'citizen', 'login');
        } else if (currentRole === 'officer') {
          handleLogout('', 'department', 'login');
        } else {
          handleLogout('', 'admin', 'login');
        }
      }
    }, 10000);

    return () => {
      window.removeEventListener('mousemove', handleUserAction);
      window.removeEventListener('keydown', handleUserAction);
      window.removeEventListener('click', handleUserAction);
      window.removeEventListener('touchstart', handleUserAction);
      clearInterval(interval);
    };
  }, [isAuthenticated, userData]);

  const handleLogin = (data) => {
    setUserData(data);
    setIsAuthenticated(true);
    setSecurityNotice('');
    recordActivity();
    localStorage.setItem('userRole', data.role);
    localStorage.setItem('userData', JSON.stringify(data));
    localStorage.setItem('loginTimestamp', Date.now().toString());
  };

  // Quick Portal Switcher for Viva Presentations
  const switchPortalQuick = (targetRole) => {
    recordActivity();
    if (targetRole === 'citizen') {
      handleLogin({
        id: 1,
        name: "Jane Doe",
        district: "Ernakulam",
        phone: "9876543210",
        role: "citizen"
      });
    } else if (targetRole === 'officer') {
      handleLogin({
        id: 1,
        officer_id: "PWD-101",
        name: "Er. Rajesh Kumar",
        department: "Public Works Department (PWD)",
        office_name: "PWD Roads Division Kakkanad",
        role: "officer"
      });
    } else if (targetRole === 'admin') {
      handleLogin({
        id: 1,
        username: "admin",
        name: "State Civic Administrator",
        role: "admin"
      });
    }
  };

  return (
    <div className={`relative ${isAuthenticated ? 'h-screen overflow-hidden' : 'min-h-screen'} bg-[#F3F6F9] text-slate-800 font-sans`}>

      {/* Main View Router */}
      {!isAuthenticated ? (
        viewMode === 'landing' ? (
          <PublicLandingPage 
            onOpenAuth={handleOpenAuth} 
            onTrackComplaint={(code) => {
              handleOpenAuth('citizen', 'login');
            }} 
          />
        ) : (
          <AuthProfileUI 
            onLogin={handleLogin}
            onBackToHome={handleBackToHome}
            initialRole={initialRole}
            initialView={initialView}
            securityNotice={securityNotice}
            urlResetCode={urlResetCode}
            urlResetIdent={urlResetIdent}
          />
        )
      ) : userData?.role === 'officer' ? (
        <OfficerDashboard user={userData} onLogout={handleLogout} />
      ) : userData?.role === 'admin' ? (
        <AdminDashboard user={userData} onLogout={handleLogout} />
      ) : (
        <CitizenDashboard user={userData} onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;