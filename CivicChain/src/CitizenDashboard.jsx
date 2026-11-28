import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, FileText, Plus, Landmark, HelpCircle, 
  User, Settings, Bell, MapPin, ChevronDown, ChevronRight, 
  Menu, Clock, CheckCircle2, XCircle, Search, ArrowRight, 
  Headphones, Leaf, Droplets, Zap, Utensils, Lightbulb, 
  Building2, Camera, ShieldCheck, LogOut, X, Check, 
  ThumbsUp, ThumbsDown, Upload, RefreshCw, AlertTriangle, Globe, Calendar
} from 'lucide-react';
import MapPicker from './components/MapPicker';
import BlockchainModal from './components/BlockchainModal';
import AIChatWidget from './components/AIChatWidget';

const TRANSLATIONS = {
  en: {
    portal_name: "CivicChain AI",
    tagline: "Public Grievance Portal",
    welcome_back: "Welcome back,",
    hello_user: "Hello,",
    hero_sub: "Your grievances matter. We are here to ensure a quick and transparent resolution.",
    slogan: "Together for a better Kerala",
    new_complaint: "New Complaint",
    scan_paper_petition: "Scan Paper Petition",
    scanning_petition: "Scanning Paper Petition...",
    or_divider: "OR",
    my_grievances: "My Grievances",
    department_directory: "Department Directory",
    help_support: "Help & Support",
    profile: "Profile",
    settings: "Settings",
    sign_out: "Sign Out",
    district: "District",
    all_districts: "All Districts",
    total_grievances: "Total Grievances",
    total_sub: "All your complaints",
    in_progress: "In Progress",
    in_progress_sub: "Being processed",
    resolved: "Resolved",
    resolved_sub: "Successfully closed",
    rejected: "Rejected / Escalated",
    rejected_sub: "Action taken",
    search_placeholder: "Search by ID, title, department...",
    status_filter: "Status",
    priority_filter: "Priority",
    tracking_id: "Tracking ID",
    subject_department: "Subject & Department",
    date: "Date",
    status: "Status",
    blockchain_ledger: "Blockchain Ledger",
    action: "Action",
    view_details: "View Details",
    verify_seal: "Verify Seal",
    no_complaints_found: "No complaints found matching criteria.",
    lodge_new_prompt: "File a new grievance using the button above.",
    // Complaint Form
    form_title: "New Complaint",
    form_sub: "AI-triage routing with tamper-proof blockchain seal",
    grievance_subject: "Grievance Subject / Title *",
    subject_placeholder: "e.g. Major water pipe burst flooding road near Vyttila Junction",
    dept_category: "Department / Category",
    auto_detect_ai: "Auto-Detect via AI (Recommended)",
    detailed_desc: "Detailed Grievance Description *",
    desc_placeholder: "Detail the problem, location landmarks, severity, and any urgency indicators...",
    exact_location: "Exact Location / Street Address",
    location_placeholder: "e.g. Near Metro Pillar 420, Civil Station Road, Kakkanad",
    pin_map: "Pin Exact GPS Location on Map",
    attach_file: "Attach Supporting Photo / Document",
    submit_complaint: "Submit Complaint to Ledger",
    submitting: "Registering on Blockchain...",
    cancel: "Cancel",
    paper_scanned_success: "Paper petition scanned! Form fields auto-filled below.",
    clear_scan: "Clear",
    // Settings Modal
    settings_title: "Settings & Profile",
    settings_sub: "Manage profile photo, language, and system preferences",
    profile_photo: "Profile Photo (Optional)",
    upload_photo: "Upload Photo",
    remove_photo: "Remove",
    photo_hint: "Upload a JPG/PNG photo for your citizen account avatar.",
    language_pref: "Language Preference",
    choose_lang: "Choose portal interface language:",
    lang_en: "English (English)",
    lang_ml: "മലയാളം (Malayalam)",
    save_settings: "Save Settings",
    settings_saved: "Settings updated successfully!",
    // Quick Actions
    quick_actions: "Quick Actions",
    submit_new_sub: "Submit an official complaint",
    view_all_sub: "Check your complaint history",
    directory_sub: "Find department contacts",
    help_sub: "Get assistance",
    need_help: "Need Help?",
    need_help_sub: "For any assistance or queries, contact our support team.",
    contact_support: "Contact Support",
    cleaner_kerala: "A Cleaner, Greener Kerala",
    cleaner_kerala_sub: "Together for a better Kerala • Building smarter, accountable civic infrastructure.",
    // Success Modal
    grievance_success: "Grievance Registered Successfully",
    official_id: "Official Tracking ID:",
    assigned_dept: "AI Assigned Department:",
    urgency_level: "Urgency Level:",
    view_seal: "View Official Ledger Seal",
    return_dashboard: "Return to Dashboard"
  },
  ml: {
    portal_name: "സിവിക് ചെയിൻ AI",
    tagline: "പൗര പരാതി പരിഹാര പോർട്ടൽ",
    welcome_back: "സ്വാഗതം,",
    hello_user: "നമസ്കാരം,",
    hero_sub: "നിങ്ങളുടെ പരാതികൾ ഞങ്ങൾക്ക് വിലപ്പെട്ടതാണ്. വേഗത്തിലുള്ളതും സുതാര്യവുമായ പരിഹാരം ഞങ്ങൾ ഉറപ്പുനൽകുന്നു.",
    slogan: "ഒരുമിച്ചു മെച്ചപ്പെട്ട കേരളത്തിനായി",
    new_complaint: "പുതിയ പരാതി",
    scan_paper_petition: "പേപ്പർ പരാതി സ്കാൻ ചെയ്യുക",
    scanning_petition: "പേപ്പർ പരാതി സ്കാൻ ചെയ്യുന്നു...",
    or_divider: "അല്ലെങ്കിൽ",
    my_grievances: "എന്റെ പരാതികൾ",
    department_directory: "വകുപ്പ് ഡയറക്ടറി",
    help_support: "സഹായവും പിന്തുണയും",
    profile: "പ്രൊഫൈൽ",
    settings: "ക്രമീകരണങ്ങൾ",
    sign_out: "പുറത്തുകടക്കുക",
    district: "ജില്ല",
    all_districts: "എല്ലാ ജില്ലകളും",
    total_grievances: "ആകെ പരാതികൾ",
    total_sub: "നിങ്ങൾ സമർപ്പിച്ചവ",
    in_progress: "പരിഹാര ഘട്ടത്തിൽ",
    in_progress_sub: "നടപടി പുരോഗമിക്കുന്നു",
    resolved: "പരിഹരിച്ചവ",
    resolved_sub: "വിജയകരമായി പൂർത്തിയായി",
    rejected: "തള്ളിയവ / മറ്റ് നടപടികൾ",
    rejected_sub: "തീരുമാനം എടുത്തവ",
    search_placeholder: "പരാതി ഐഡി, വിഷയം, വകുപ്പ് എന്നിവ തിരയുക...",
    status_filter: "സ്റ്റാറ്റസ്",
    priority_filter: "മുൻഗണന",
    tracking_id: "ട്രാക്കിംഗ് ഐഡി",
    subject_department: "വിഷയവും വകുപ്പും",
    date: "തീയതി",
    status: "സ്റ്റാറ്റസ്",
    blockchain_ledger: "ബ്ലോക്ക്‌ചെയിൻ ലെഡ്ജർ",
    action: "നടപടി",
    view_details: "വിശദാംശങ്ങൾ",
    verify_seal: "ലെഡ്ജർ സീൽ",
    no_complaints_found: "പരാതികളൊന്നും കണ്ടെത്തിയില്ല.",
    lodge_new_prompt: "മുകളിലുള്ള ബട്ടൺ ഉപയോഗിച്ച് പുതിയ പരാതി സമർപ്പിക്കുക.",
    // Complaint Form
    form_title: "പുതിയ പരാതി സമർപ്പിക്കുക",
    form_sub: "AI റൂട്ടിംഗും സുരക്ഷിതമായ ബ്ലോക്ക്‌ചെയിൻ സീലും",
    grievance_subject: "പരാതിയുടെ വിഷയം / ശീർഷകം *",
    subject_placeholder: "ഉദാ: വൈറ്റില ജംഗ്ഷന് സമീപം കുടിവെള്ള പൈപ്പ് പൊട്ടി വെള്ളം ഒഴുകുന്നു",
    dept_category: "വകുപ്പ് / വിഭാഗം",
    auto_detect_ai: "AI വഴി സ്വയം കണ്ടെത്തുക (ശുപാർശ ചെയ്യുന്നത്)",
    detailed_desc: "പരാതിയുടെ വിശദാംശങ്ങൾ *",
    desc_placeholder: "പ്രശ്നത്തിന്റെ സ്വഭാവം, സ്ഥലം, തീവ്രത തുടങ്ങിയ വിശദവിവരങ്ങൾ രേഖപ്പെടുത്തുക...",
    exact_location: "കൃത്യമായ സ്ഥലം / വിലാസം",
    location_placeholder: "ഉദാ: കാക്കനാട് സിവിൽ സ്റ്റേഷൻ റോഡ്, മെട്രോ പില്ലർ 420ന് സമീപം",
    pin_map: "മാപ്പിൽ കൃത്യമായ സ്ഥലം അടയാളപ്പെടുത്തുക",
    attach_file: "ഫോട്ടോ / രേഖ അറ്റാച്ച് ചെയ്യുക",
    submit_complaint: "പരാതി ഔദ്യോഗികമായി സമർപ്പിക്കുക",
    submitting: "ബ്ലോക്ക്‌ചെയിനിൽ രേഖപ്പെടുത്തുന്നു...",
    cancel: "റദ്ദാക്കുക",
    paper_scanned_success: "പേപ്പർ പരാതി സ്കാൻ ചെയ്തു! വിവരങ്ങൾ താഴെ പൂരിപ്പിച്ചിട്ടുണ്ട്.",
    clear_scan: "ഒഴിവാക്കുക",
    // Settings Modal
    settings_title: "ക്രമീകരണങ്ങളും പ്രൊഫൈലും",
    settings_sub: "പ്രൊഫൈൽ ഫോട്ടോ, ഭാഷാ ക്രമീകരണം എന്നിവ കൈകാര്യം ചെയ്യുക",
    profile_photo: "പ്രൊഫൈൽ ഫോട്ടോ (ഓപ്ഷണൽ)",
    upload_photo: "ഫോട്ടോ മാറ്റുക",
    remove_photo: "ഒഴിവാക്കുക",
    photo_hint: "നിങ്ങളുടെ സിറ്റിസൺ അക്കൗണ്ടിനായി ഫോട്ടോ (JPG/PNG) തിരഞ്ഞെടുക്കുക.",
    language_pref: "പോർട്ടൽ ഭാഷ (Language)",
    choose_lang: "നിങ്ങൾക്ക് അനുയോജ്യമായ ഭാഷ തിരഞ്ഞെടുക്കുക:",
    lang_en: "English (ഇംഗ്ലീഷ്)",
    lang_ml: "മലയാളം (Malayalam)",
    save_settings: "സൂക്ഷിക്കുക (Save)",
    settings_saved: "ക്രമീകരണങ്ങൾ വിജയകരമായി അപ്‌ഡേറ്റ് ചെയ്തു!",
    // Quick Actions
    quick_actions: "വേഗത്തിലുള്ള നടപടികൾ",
    submit_new_sub: "പുതിയ പരാതി നൽകുക",
    view_all_sub: "പരാതി ചരിത്രം കാണുക",
    directory_sub: "വകുപ്പ് നമ്പറുകൾ കണ്ടെത്തുക",
    help_sub: "സഹായം നേടുക",
    need_help: "സഹായം ആവശ്യമുണ്ടോ?",
    need_help_sub: "ഏതൊരു സഹായത്തിനും ഞങ്ങളുടെ സപ്പോർട്ട് ടീമിനെ ബന്ധപ്പെടാം.",
    contact_support: "സപ്പോർട്ട് ബന്ധപ്പെടുക",
    cleaner_kerala: "ഒരുമിച്ചു മെച്ചപ്പെട്ട കേരളത്തിനായി",
    cleaner_kerala_sub: "Together for a better Kerala • സുതാര്യവും കാര്യക്ഷമവുമായ ജനസേവനം.",
    // Success Modal
    grievance_success: "പരാതി വിജയകരമായി രജിസ്റ്റർ ചെയ്തു",
    official_id: "ഔദ്യോഗിക ട്രാക്കിംഗ് ഐഡി:",
    assigned_dept: "AI നിർണ്ണയിച്ച വകുപ്പ്:",
    urgency_level: "മുൻഗണന:",
    view_seal: "ലെഡ്ജർ സീൽ കാണുക",
    return_dashboard: "ഡാഷ്‌ബോർഡിലേക്ക് മടങ്ങുക"
  }
};

export default function CitizenDashboard({ 
  user = { name: "Citizen 8059", phone: "9876543210", district: "Ernakulam" }, 
  onLogout 
}) {
  // Sidebar active navigation
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Complaints & Filter
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [filterDate, setFilterDate] = useState('');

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
      alert("⚠️ Date Validation Notice:\nFuture dates (tomorrow or later) cannot be selected.\nYou can only view complaints from today or earlier.");
      setFilterDate('');
      return;
    }
    setFilterDate(val);
  };
  const [selectedDistrict, setSelectedDistrict] = useState(user.district || 'Ernakulam');
  const [selectedDetailComplaint, setSelectedDetailComplaint] = useState(null);
  const [blockchainModalCode, setBlockchainModalCode] = useState(null);

  // File Complaint Modal
  const [fileModalOpen, setFileModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    district: user.district || 'Ernakulam',
    address: '',
    latitude: 10.0261,
    longitude: 76.3125
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [aiPreview, setAiPreview] = useState(null);
  const [analyzingAI, setAnalyzingAI] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(null);
  const [paperScanLoading, setPaperScanLoading] = useState(false);
  const [paperScanResult, setPaperScanResult] = useState(null);

  // Verification & Escalation Modal
  const [verifyModalComplaint, setVerifyModalComplaint] = useState(null);
  const [escalationReason, setEscalationReason] = useState('');
  const [submittingVerify, setSubmittingVerify] = useState(false);

  // Citizen Resolution Feedback Form State
  const [feedbackRating, setFeedbackRating] = useState('5 Stars - Highly Satisfied');
  const [feedbackComment, setFeedbackComment] = useState('');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [feedbackSuccessMessage, setFeedbackSuccessMessage] = useState('');

  // Directory Modal
  const [directoryModalOpen, setDirectoryModalOpen] = useState(false);
  // Help Modal
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  // Settings & Profile Photo Modal
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [language, setLanguage] = useState(() => localStorage.getItem('civic_portal_lang') || 'en');
  const [userPhoto, setUserPhoto] = useState(() => localStorage.getItem('civic_user_photo') || null);

  // Translation helper function
  const t = (key) => {
    return TRANSLATIONS[language]?.[key] || TRANSLATIONS['en']?.[key] || key;
  };

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    localStorage.setItem('civic_portal_lang', newLang);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert(language === 'ml' ? "ഫയൽ സൈസ് 5MB-യിൽ താഴെയായിരിക്കണം" : "File size must be less than 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserPhoto(reader.result);
        localStorage.setItem('civic_user_photo', reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setUserPhoto(null);
    localStorage.removeItem('civic_user_photo');
  };

  // Fetch real database complaints only
  const fetchCitizenComplaints = async () => {
    setLoading(true);
    try {
      let url = 'http://127.0.0.1:8000/api/complaints';
      if (user?.phone) {
        url += `?citizen_phone=${encodeURIComponent(user.phone)}`;
      } else if (user?.id) {
        url += `?citizen_id=${encodeURIComponent(user.id)}`;
      } else if (user?.name) {
        url += `?citizen_name=${encodeURIComponent(user.name)}`;
      }

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const formattedDbComplaints = (data || []).map(c => ({
          ...c,
          last_update: c.created_at ? new Date(c.created_at).toLocaleDateString('en-GB', {
            day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
          }) : 'Just now'
        }));
        setComplaints(formattedDbComplaints);
      } else {
        setComplaints([]);
      }
    } catch (err) {
      console.error("Error fetching complaints from DB:", err);
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCitizenComplaints();
  }, [user]);

  // Real-time AI preview when title & description are entered
  useEffect(() => {
    if (paperScanResult && formData.title === paperScanResult.suggested_title) {
      return;
    }
    if (formData.title.length > 5 && formData.description.length > 10) {
      const timer = setTimeout(async () => {
        setAnalyzingAI(true);
        try {
          const res = await fetch('http://127.0.0.1:8000/api/ai/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: formData.title,
              description: formData.description,
              district: formData.district
            })
          });
          if (res.ok) {
            const data = await res.json();
            setAiPreview(data);
            if (!formData.category) {
              setFormData(prev => ({ ...prev, category: data.category }));
            }
          }
        } catch (e) {
          console.error("AI preview error:", e);
        } finally {
          setAnalyzingAI(false);
        }
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [formData.title, formData.description, formData.district, paperScanResult]);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setFilePreview(URL.createObjectURL(file));
    }
  };

  const handlePaperScanUpload = async (file) => {
    if (!file) return;
    setPaperScanLoading(true);
    setPaperScanResult(null);

    // Attach file as the complaint's image proof
    setSelectedFile(file);
    setFilePreview(URL.createObjectURL(file));

    try {
      const data = new FormData();
      data.append('file', file);
      data.append('district', formData.district || user.district || 'Ernakulam');
      data.append('portal_language', language);

      const res = await fetch('http://127.0.0.1:8000/api/ai/scan-paper-complaint', {
        method: 'POST',
        body: data
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.detail || "Could not analyze paper complaint. Please verify image clarity.");
        setPaperScanLoading(false);
        return;
      }

      const scanData = await res.json();
      setPaperScanResult(scanData);

      if (scanData.confidence === 'low' || (!scanData.suggested_title && !scanData.suggested_description)) {
        alert(language === 'ml' 
          ? "ചിത്രത്തിലെ എഴുത്ത് വ്യക്തമായി വായിക്കാൻ സാധിച്ചില്ല. ദയവായി വിവരങ്ങൾ നേരിട്ട് നൽകുക." 
          : "Could not clearly read text from the image. Please enter the details manually.");
        return;
      }

      // Auto-populate the complaint form fields with OCR & AI extracted details
      setFormData(prev => ({
        ...prev,
        title: scanData.suggested_title || prev.title,
        description: scanData.suggested_description || prev.description,
        category: scanData.category || prev.category,
        district: scanData.district || prev.district,
        address: (scanData.address && scanData.address.length > 4) ? scanData.address : prev.address
      }));

      // Auto-set AI classification preview
      setAiPreview({
        suggested_department: scanData.suggested_department,
        priority: scanData.priority,
        summary: scanData.summary,
        category: scanData.category
      });

    } catch (err) {
      console.error("Paper scan error:", err);
      alert("Failed to reach AI OCR service on backend. Please ensure the server is active.");
    } finally {
      setPaperScanLoading(false);
    }
  };

  const handleSubmitComplaint = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      alert("Please fill in both title and description");
      return;
    }

    setSubmitting(true);
    try {
      const body = new FormData();
      body.append('title', formData.title);
      body.append('description', formData.description);
      if (formData.category) body.append('category', formData.category);
      if (aiPreview?.suggested_department) body.append('department', aiPreview.suggested_department);
      if (aiPreview?.priority) body.append('priority', aiPreview.priority);
      body.append('district', formData.district);
      body.append('address', formData.address || `${formData.district}, Kerala`);
      body.append('latitude', formData.latitude.toString());
      body.append('longitude', formData.longitude.toString());
      body.append('citizen_name', user.name || 'Citizen 8059');
      if (user.phone) body.append('citizen_phone', user.phone);
      if (user.id) body.append('citizen_id', user.id.toString());
      if (selectedFile) {
        body.append('file', selectedFile);
      }

      const res = await fetch('http://127.0.0.1:8000/api/complaints', {
        method: 'POST',
        body: body
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.detail || "Error filing grievance");
        setSubmitting(false);
        return;
      }

      const newComplaint = await res.json();
      setSubmissionSuccess(newComplaint);
      fetchCitizenComplaints();
    } catch (err) {
      alert("Network error. Please verify the backend server is running.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCitizenVerification = async (complaintCode, satisfied, reason = '') => {
    setSubmittingVerify(true);
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/complaints/${complaintCode}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          satisfied: satisfied,
          escalation_reason: reason,
          feedback_notes: satisfied ? "Citizen verified resolution and closed grievance" : reason
        })
      });

      if (res.ok) {
        setVerifyModalComplaint(null);
        setEscalationReason('');
        fetchCitizenComplaints();
        setBlockchainModalCode(complaintCode);
      }
    } catch (err) {
      alert("Error submitting verification feedback");
    } finally {
      setSubmittingVerify(false);
    }
  };

  // Synchronize feedback form state when a complaint is opened
  useEffect(() => {
    if (selectedDetailComplaint) {
      const existingSatisfaction = selectedDetailComplaint.citizen_satisfaction;
      setFeedbackRating(
        existingSatisfaction && existingSatisfaction !== 'Pending'
          ? existingSatisfaction
          : '5 Stars - Highly Satisfied'
      );
      setFeedbackComment(selectedDetailComplaint.citizen_feedback || '');
      setFeedbackSuccessMessage('');
    }
  }, [selectedDetailComplaint]);

  // Handle citizen feedback submission for solved grievances
  const handleFeedbackSubmit = async (complaintCode) => {
    if (!complaintCode) return;
    setIsSubmittingFeedback(true);
    setFeedbackSuccessMessage('');
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/complaints/${complaintCode}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating: feedbackRating,
          feedback: feedbackComment
        })
      });

      if (res.ok) {
        const data = await res.json();
        setFeedbackSuccessMessage(data.message || (language === 'ml' ? 'നിങ്ങളുടെ അഭിപ്രായം വിജയകരമായി രേഖപ്പെടുത്തി!' : 'Thank you! Your feedback has been recorded.'));
        // Update local complaint object
        setSelectedDetailComplaint(prev => prev ? {
          ...prev,
          citizen_satisfaction: feedbackRating,
          citizen_feedback: feedbackComment
        } : null);
        // Refresh citizen complaints list from DB
        fetchCitizenComplaints();
      } else {
        alert(language === 'ml' ? 'അഭിപ്രായം രേഖപ്പെടുത്താൻ കഴിഞ്ഞില്ല. ദയവായി വീണ്ടും ശ്രമിക്കുക.' : 'Could not save feedback. Please try again.');
      }
    } catch (err) {
      alert(language === 'ml' ? 'സെർവറുമായി ബന്ധപ്പെടാൻ കഴിഞ്ഞില്ല.' : 'Error connecting to server to submit feedback.');
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  // Metrics calculation
  const totalCount = complaints.length;
  const inProgressCount = complaints.filter(c => ['In Progress', 'Work in Progress', 'Department Assigned', 'Submitted', 'Assigned', 'Analyse Complaint'].includes(c.status)).length;
  const resolvedCount = complaints.filter(c => ['Resolved', 'Closed', 'Work Completed'].includes(c.status)).length;
  const rejectedCount = complaints.filter(c => (c.status || '').toLowerCase().includes('reject')).length;

  // Filter complaints list
  const filteredComplaints = complaints.filter(c => {
    const matchesSearch = searchQuery === '' || 
      c.complaint_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.department.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'All' ||
      (statusFilter === 'In Progress' && ['In Progress', 'Work in Progress', 'Department Assigned', 'Submitted', 'Assigned', 'Analyse Complaint'].includes(c.status)) ||
      (statusFilter === 'Resolved' && ['Resolved', 'Closed', 'Work Completed'].includes(c.status)) ||
      (statusFilter === 'Rejected' && (c.status || '').toLowerCase().includes('reject'));

    const matchesDate = !filterDate || (c.created_at && c.created_at.slice(0, 10) === filterDate);

    return matchesSearch && matchesStatus && matchesDate;
  });

  // Department icon helper
  const renderDeptBadge = (deptName) => {
    const lower = (deptName || '').toLowerCase();
    if (lower.includes('water')) {
      return (
        <span className="w-6 h-6 rounded-md bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
          <Droplets className="w-3.5 h-3.5" />
        </span>
      );
    }
    if (lower.includes('electric') || lower.includes('kseb')) {
      return (
        <span className="w-6 h-6 rounded-md bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
          <Zap className="w-3.5 h-3.5" />
        </span>
      );
    }
    if (lower.includes('food') || lower.includes('civil')) {
      return (
        <span className="w-6 h-6 rounded-md bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
          <Utensils className="w-3.5 h-3.5" />
        </span>
      );
    }
    if (lower.includes('local') || lower.includes('municipality') || lower.includes('panchayat')) {
      return (
        <span className="w-6 h-6 rounded-md bg-cyan-100 text-cyan-600 flex items-center justify-center shrink-0">
          <Lightbulb className="w-3.5 h-3.5" />
        </span>
      );
    }
    return (
      <span className="w-6 h-6 rounded-md bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 font-bold text-[11px]">
        A
      </span>
    );
  };

  // Status Badge helper
  const renderStatusPill = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'analyse complaint') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-600"></span>
          {language === 'ml' ? 'പരിശോധനയിൽ' : 'Analyse Complaint'}
        </span>
      );
    }
    if (s === 'work in progress' || s === 'in progress') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#EBF4FF] text-[#2563EB] border border-blue-200">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]"></span>
          {language === 'ml' ? 'പരിഹാര ഘട്ടത്തിൽ' : 'Work in Progress'}
        </span>
      );
    }
    if (s === 'assigned' || s === 'department assigned' || s === 'submitted') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEF3C7] text-[#D97706] border border-amber-200">
          <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]"></span>
          {language === 'ml' ? 'വകുപ്പിന് കൈമാറി' : 'Assigned'}
        </span>
      );
    }
    if (s === 'work completed' || s === 'resolved' || s === 'closed') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#059669] border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-[#059669]"></span>
          {language === 'ml' ? 'പരിഹരിച്ചു (പൂർത്തിയായി)' : 'Work Completed'}
        </span>
      );
    }
    if (s.includes('reject')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FFE4E6] text-[#E11D48] border border-rose-200">
          <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48]"></span>
          {language === 'ml' ? 'തള്ളി' : 'Rejected'}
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

  const displayName = user.name || "Citizen 8059";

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
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 p-0.5 shadow-md flex items-center justify-center shrink-0">
                <div className="w-full h-full bg-[#081225] rounded-[10px] flex items-center justify-center text-cyan-400">
                  <Landmark className="w-5 h-5" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-black text-white tracking-tight flex items-center gap-1.5">
                  CivicChain
                  <span className="text-[10px] font-bold px-1.5 py-0.5 bg-blue-600/30 text-blue-300 rounded border border-blue-500/30">
                    AI
                  </span>
                </span>
                <span className="text-[11px] text-slate-400 font-medium">Public Grievance Portal</span>
              </div>
            </div>

            {/* Navigation Menu */}
            <nav className="p-4 space-y-1.5">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                <span>{language === 'ml' ? 'ഡാഷ്‌ബോർഡ്' : 'Dashboard'}</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('my-grievances');
                  const elem = document.getElementById('grievances-table-section');
                  if (elem) elem.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'my-grievances'
                    ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>{t('my_grievances')}</span>
              </button>

              <button
                onClick={() => {
                  setSubmissionSuccess(null);
                  setAiPreview(null);
                  setFormData({
                    title: '',
                    description: '',
                    category: '',
                    district: selectedDistrict || 'Ernakulam',
                    address: '',
                    latitude: 10.0261,
                    longitude: 76.3125
                  });
                  setSelectedFile(null);
                  setFilePreview(null);
                  setFileModalOpen(true);
                }}
                className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>{t('new_complaint')}</span>
              </button>

              <button
                onClick={() => setDirectoryModalOpen(true)}
                className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all cursor-pointer"
              >
                <Building2 className="w-4 h-4 shrink-0" />
                <span>{t('department_directory')}</span>
              </button>

              <button
                onClick={() => setHelpModalOpen(true)}
                className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all cursor-pointer"
              >
                <HelpCircle className="w-4 h-4 shrink-0" />
                <span>{t('help_support')}</span>
              </button>

              <button
                onClick={() => setSettingsModalOpen(true)}
                className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all cursor-pointer"
              >
                {userPhoto ? (
                  <div className="w-4 h-4 rounded-full overflow-hidden shrink-0 border border-cyan-400/50">
                    <img src={userPhoto} alt="" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <User className="w-4 h-4 shrink-0" />
                )}
                <span>{t('profile')}</span>
              </button>

              <button
                onClick={() => setSettingsModalOpen(true)}
                className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all cursor-pointer"
              >
                <Settings className="w-4 h-4 shrink-0" />
                <span>{t('settings')}</span>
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
              {language === 'ml' ? 'ഒരുമിച്ചു മെച്ചപ്പെട്ട കേരളത്തിനായി' : 'Together for a Better Kerala'}
            </p>

            {onLogout && (
              <button 
                onClick={onLogout}
                className="w-full mt-2 py-2 px-3 rounded-lg bg-slate-900/80 hover:bg-rose-950/60 border border-slate-800 text-slate-400 hover:text-rose-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> <span>{t('sign_out')}</span>
              </button>
            )}
          </div>
        </aside>

        {/* ========================================================= */}
        {/* MAIN BODY (Light background: #F3F6F9)                     */}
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

              <div 
                onClick={() => setSettingsModalOpen(true)}
                className="w-9 h-9 rounded-full overflow-hidden border border-blue-200 flex items-center justify-center font-bold text-sm shrink-0 cursor-pointer shadow-xs"
              >
                {userPhoto ? (
                  <img src={userPhoto} alt={displayName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-blue-100 text-blue-600 flex items-center justify-center">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                )}
              </div>

              <div className="flex flex-col">
                <span className="text-xs text-slate-400 font-medium">{t('welcome_back')}</span>
                <span className="text-sm font-bold text-slate-900 -mt-0.5">{displayName}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
              {/* Quick 1-Click Language Switcher */}
              <button
                onClick={() => handleLanguageChange(language === 'en' ? 'ml' : 'en')}
                className="flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/90 rounded-full px-3 py-1.5 text-xs font-bold transition shadow-xs cursor-pointer"
                title={language === 'en' ? "മലയാളത്തിലേക്ക് മാറ്റുക" : "Switch to English"}
              >
                <Globe className="w-3.5 h-3.5 text-blue-600" />
                <span>{language === 'en' ? 'മലയാളം' : 'English'}</span>
              </button>

              <button className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-full transition-colors cursor-pointer">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center border-2 border-white">
                  3
                </span>
              </button>

              <div className="hidden sm:flex items-center gap-2 bg-slate-50 border border-slate-200/90 rounded-full px-3.5 py-1.5 text-xs text-slate-700">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <div className="flex flex-col text-left leading-none">
                  <span className="text-[9px] text-slate-400 font-semibold uppercase">{t('district')}</span>
                  <select 
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    className="bg-transparent text-xs font-bold text-slate-900 outline-none cursor-pointer py-0.5"
                  >
                    {[
                      "Alappuzha", "Ernakulam", "Idukki", "Kannur", "Kasaragod", 
                      "Kollam", "Kottayam", "Kozhikode", "Malappuram", "Palakkad", 
                      "Pathanamthitta", "Thiruvananthapuram", "Thrissur", "Wayanad"
                    ].map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div 
                onClick={() => setSettingsModalOpen(true)}
                title={language === 'ml' ? "പ്രൊഫൈൽ & ക്രമീകരണങ്ങൾ" : "Profile & Settings"}
                className="flex items-center gap-2 bg-slate-50 border border-slate-200/90 rounded-full pl-1.5 pr-3 py-1 cursor-pointer hover:bg-slate-100 transition"
              >
                <div className="w-6 h-6 rounded-full overflow-hidden flex items-center justify-center text-xs font-bold shrink-0">
                  {userPhoto ? (
                    <img src={userPhoto} alt={displayName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-blue-600 text-white flex items-center justify-center">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
                <span className="text-xs font-bold text-slate-800">{displayName}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </div>
            </div>
          </header>

          {/* MAIN PAGE CONTENT */}
          <main className="p-6 sm:p-7 space-y-6 max-w-[1600px] mx-auto w-full">

            {/* HERO BANNER CARD: Kerala Backwaters + Greeting */}
            {/* HERO BANNER CARD: Kerala Backwaters + Greeting */}
            <div className="bg-white rounded-2xl border border-slate-200/70 shadow-xs overflow-hidden relative">
              <div className="flex flex-col md:flex-row items-center justify-between min-h-[160px]">
                
                <div className="p-7 sm:p-8 flex-1 z-10 space-y-2">
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    {language === 'ml' ? `നമസ്കാരം, ${displayName}` : `Hello, ${displayName}`}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 max-w-xl font-normal">
                    {t('hero_sub')}
                  </p>
                  <div className="w-9 h-1 bg-emerald-500 rounded-full pt-0.5"></div>
                </div>

                <div className="relative w-full md:w-1/2 h-44 md:h-48 overflow-hidden flex items-center justify-end pr-6">
                  <img 
                    src="/kerala_houseboat.jpg" 
                    alt="Kerala Backwaters Houseboat" 
                    className="absolute inset-0 w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-white via-white/50 to-transparent md:block hidden"></div>
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent md:hidden block"></div>

                  <div className="relative z-10 flex flex-wrap items-center gap-3">
                    <button 
                      onClick={() => {
                        setSubmissionSuccess(null);
                        setAiPreview(null);
                        setPaperScanResult(null);
                        setFormData({
                          title: '',
                          description: '',
                          category: '',
                          district: selectedDistrict || 'Ernakulam',
                          address: '',
                          latitude: 10.0261,
                          longitude: 76.3125
                        });
                        setSelectedFile(null);
                        setFilePreview(null);
                        setFileModalOpen(true);
                      }}
                      className="bg-[#2563EB] hover:bg-blue-700 text-white text-xs sm:text-sm font-bold py-3 px-6 rounded-full shadow-lg shadow-blue-600/30 flex items-center gap-2 transition-all transform hover:scale-105 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{t('new_complaint')}</span>
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </button>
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
                  <span className="text-xs font-semibold text-slate-500 block">{t('total_grievances')}</span>
                  <span className="text-2xl font-black text-slate-900 block leading-tight">{totalCount || 7}</span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">{t('total_sub')}</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/70 p-5 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">{t('in_progress')}</span>
                  <span className="text-2xl font-black text-slate-900 block leading-tight">{inProgressCount || 2}</span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">{t('in_progress_sub')}</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/70 p-5 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">{t('resolved')}</span>
                  <span className="text-2xl font-black text-slate-900 block leading-tight">{resolvedCount || 5}</span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">{t('resolved_sub')}</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/70 p-5 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#FFE4E6] text-[#E11D48] flex items-center justify-center shrink-0">
                  <XCircle className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">{t('rejected')}</span>
                  <span className="text-2xl font-black text-slate-900 block leading-tight">{rejectedCount || 0}</span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">{t('rejected_sub')}</span>
                </div>
              </div>
            </div>

            {/* MAIN CONTENT SPLIT GRID: Table (70%) + Quick Actions (30%) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* LEFT: "My Grievances" Table Card */}
              <div id="grievances-table-section" className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/70 shadow-xs p-6 space-y-5">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900">{t('my_grievances')}</h2>
                      <p className="text-xs text-slate-400">
                        {language === 'ml' ? 'നിങ്ങളുടെ പരാതികളുടെ നിലവിലെ വിവരങ്ങൾ' : 'Track the status of your complaints'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3.5 top-3 text-slate-400" />
                      <input 
                        type="text"
                        placeholder={t('search_placeholder')}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 rounded-full pl-9 pr-4 py-1.5 text-xs text-slate-800 placeholder-slate-400 w-64 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
                      />
                    </div>

                    <select 
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-full px-3.5 py-1.5 text-xs text-slate-700 font-medium outline-none cursor-pointer"
                    >
                      <option value="All">{language === 'ml' ? 'എല്ലാ സ്റ്റാറ്റസും' : 'All Status'}</option>
                      <option value="In Progress">{language === 'ml' ? 'പരിഹാര ഘട്ടത്തിൽ' : 'In Progress'}</option>
                      <option value="Resolved">{language === 'ml' ? 'പരിഹരിച്ചവ' : 'Resolved'}</option>
                      <option value="Rejected">{language === 'ml' ? 'തള്ളിയവ' : 'Rejected'}</option>
                    </select>

                    <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-full px-3 py-1 text-xs">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <input 
                        type="date"
                        max={todayDateStr}
                        value={filterDate}
                        onChange={(e) => handleFilterDateChange(e.target.value)}
                        className="bg-transparent text-xs text-slate-700 font-medium outline-none cursor-pointer"
                        title={language === 'ml' ? "തീയതി അടിസ്ഥാനത്തിൽ പരിശോധിക്കുക" : "Check by date (today or past dates only)"}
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
                      onClick={fetchCitizenComplaints}
                      title={language === 'ml' ? 'പുതുക്കുക' : 'Reload Grievances'}
                      className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Grievances Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="pb-3 font-semibold">{t('tracking_id')}</th>
                        <th className="pb-3 font-semibold">{language === 'ml' ? 'വിഷയം' : 'Subject'}</th>
                        <th className="pb-3 font-semibold">{language === 'ml' ? 'വകുപ്പ്' : 'Department'}</th>
                        <th className="pb-3 font-semibold">{language === 'ml' ? 'സമർപ്പിച്ച തീയതി' : 'Submitted On'}</th>
                        <th className="pb-3 font-semibold">{t('status')}</th>
                        <th className="pb-3 font-semibold">{language === 'ml' ? 'അവസാന മാറ്റം' : 'Last Update'}</th>
                        <th className="pb-3 text-right font-semibold">{t('action')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredComplaints.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-slate-400">
                            {t('no_complaints_found')}
                          </td>
                        </tr>
                      ) : (
                        filteredComplaints.map((c) => (
                          <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-4 font-mono font-medium text-slate-800 whitespace-nowrap">
                              {c.complaint_code}
                            </td>

                            <td className="py-4 text-slate-800 font-medium max-w-[200px] truncate" title={c.title}>
                              {c.title}
                            </td>

                            <td className="py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                {renderDeptBadge(c.department)}
                                <span className="text-slate-700 text-xs font-medium max-w-[150px] truncate" title={c.department}>
                                  {c.department}
                                </span>
                              </div>
                            </td>

                            <td className="py-4 text-slate-500 whitespace-nowrap">
                              <div className="flex flex-col leading-tight">
                                <span className="text-slate-700 font-medium">
                                  {new Date(c.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                </span>
                                <span className="text-[11px] text-slate-400">
                                  {new Date(c.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                            </td>

                            <td className="py-4 whitespace-nowrap">
                              {renderStatusPill(c.status)}
                            </td>

                            <td className="py-4 text-slate-500 whitespace-nowrap">
                              <div className="flex flex-col leading-tight">
                                <span className="text-slate-700 font-medium">{c.last_update?.split(',')[0] || 'Today'}</span>
                                <span className="text-[11px] text-slate-400">{c.last_update?.split(',')[1] || 'Just now'}</span>
                              </div>
                            </td>

                            <td className="py-4 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-2">
                                <button 
                                  onClick={() => setSelectedDetailComplaint(c)}
                                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-slate-200 hover:border-blue-400 text-slate-600 hover:text-blue-600 text-xs font-semibold transition cursor-pointer hover:bg-blue-50/50"
                                >
                                  {language === 'ml' ? 'കാണുക' : 'View'} <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="bg-[#EBF4FF]/60 border border-[#BFDBFE]/60 rounded-2xl p-3.5 flex items-center gap-3 text-xs text-[#1D4ED8] mt-2">
                  <HelpCircle className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <div>
                    {language === 'ml' ? (
                      <span><strong>പരാതികളുടെ പട്ടിക പൂർണ്ണമാണ്!</strong> നിങ്ങളുടെ എല്ലാ പരാതികളും മുകളിൽ കാണാം.</span>
                    ) : (
                      <span><strong>That's all for now!</strong> You've reached the end of your grievance list.</span>
                    )}
                  </div>
                </div>

              </div>

              {/* RIGHT: Quick Actions & Help Cards */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* 1. Quick Actions Card */}
                <div className="bg-white rounded-2xl border border-slate-200/70 shadow-xs p-5 space-y-4">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <Zap className="w-4 h-4 text-blue-600" />
                    <span>{t('quick_actions')}</span>
                  </div>

                  <div className="space-y-2.5">
                    <button 
                      onClick={() => {
                        setSubmissionSuccess(null);
                        setAiPreview(null);
                        setFormData({
                          title: '',
                          description: '',
                          category: '',
                          district: selectedDistrict || 'Ernakulam',
                          address: '',
                          latitude: 10.0261,
                          longitude: 76.3125
                        });
                        setSelectedFile(null);
                        setFilePreview(null);
                        setFileModalOpen(true);
                      }}
                      className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition cursor-pointer group text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <strong className="text-xs font-bold text-slate-800 block group-hover:text-blue-600 transition">
                            {t('new_complaint')}
                          </strong>
                          <span className="text-[11px] text-slate-400 block">
                            {t('submit_new_sub')}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition" />
                    </button>

                    <button 
                      onClick={() => {
                        setStatusFilter('All');
                        setSearchQuery('');
                        const elem = document.getElementById('grievances-table-section');
                        if (elem) elem.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition cursor-pointer group text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                          <LayoutDashboard className="w-4 h-4" />
                        </div>
                        <div>
                          <strong className="text-xs font-bold text-slate-800 block group-hover:text-blue-600 transition">
                            {language === 'ml' ? 'എല്ലാ പരാതികളും കാണുക' : 'View All Grievances'}
                          </strong>
                          <span className="text-[11px] text-slate-400 block">
                            {t('view_all_sub')}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition" />
                    </button>

                    <button 
                      onClick={() => setDirectoryModalOpen(true)}
                      className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition cursor-pointer group text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                          <Landmark className="w-4 h-4" />
                        </div>
                        <div>
                          <strong className="text-xs font-bold text-slate-800 block group-hover:text-blue-600 transition">
                            {t('department_directory')}
                          </strong>
                          <span className="text-[11px] text-slate-400 block">
                            {t('directory_sub')}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition" />
                    </button>

                    <button 
                      onClick={() => setHelpModalOpen(true)}
                      className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition cursor-pointer group text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                          <HelpCircle className="w-4 h-4" />
                        </div>
                        <div>
                          <strong className="text-xs font-bold text-slate-800 block group-hover:text-blue-600 transition">
                            {t('help_support')}
                          </strong>
                          <span className="text-[11px] text-slate-400 block">
                            {t('help_sub')}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition" />
                    </button>
                  </div>
                </div>

                {/* 2. Need Help? Support Card */}
                <div className="bg-gradient-to-b from-[#EFF6FF] to-[#E0E7FF] rounded-2xl border border-blue-100 p-6 text-center space-y-3">
                  <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto shadow-inner">
                    <Headphones className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{t('need_help')}</h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto leading-relaxed">
                      {t('need_help_sub')}
                    </p>
                  </div>
                  <button 
                    onClick={() => setHelpModalOpen(true)}
                    className="w-full bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs py-2.5 px-4 rounded-full shadow-md shadow-blue-600/20 transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>{t('contact_support')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 3. A Cleaner Greener Kerala Card */}
                <div className="bg-gradient-to-br from-[#E6F9F0] via-[#EBF7F2] to-[#D5F3E4] rounded-2xl border border-emerald-200/60 p-5 relative overflow-hidden shadow-xs">
                  <div className="absolute right-0 bottom-0 w-32 h-24 opacity-25 text-emerald-800 pointer-events-none">
                    <svg viewBox="0 0 100 80" fill="none" stroke="currentColor">
                      <path d="M10 80 Q 25 30 50 15 M50 15 Q 70 5 80 18 M50 15 Q 35 5 25 15 M50 15 Q 55 0 60 5" strokeWidth="2" strokeLinecap="round" />
                      <path d="M60 80 Q 70 40 85 25 M85 25 Q 95 15 100 25" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </div>

                  <div className="relative z-10 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-serif italic text-emerald-800 text-sm">
                          {language === 'ml' ? 'ഒരുമിച്ചു മെച്ചപ്പെട്ട' : 'A Cleaner'}
                        </span>
                        <Leaf className="w-4 h-4 text-emerald-600 fill-emerald-500" />
                      </div>
                      <span className="font-serif italic font-bold text-emerald-900 text-lg block -mt-1">
                        {language === 'ml' ? 'കേരളത്തിനായി' : 'Greener Kerala'}
                      </span>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </main>
        </div>

      {/* MODAL: COMPLAINT DETAILS & LEDGER AUDIT VIEW */}
      {selectedDetailComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white border border-slate-200 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {selectedDetailComplaint.complaint_code}
                    </span>
                    {renderStatusPill(selectedDetailComplaint.status)}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-1">{selectedDetailComplaint.title}</h3>
                </div>
              </div>
              <button 
                onClick={() => setSelectedDetailComplaint(null)} 
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-200/60 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase block mb-1">
                  {language === 'ml' ? 'പരാതിയുടെ വിവരങ്ങൾ' : 'Description'}
                </span>
                <p className="text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100 leading-relaxed">
                  {selectedDetailComplaint.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">
                    {language === 'ml' ? 'വകുപ്പ്' : 'Department'}
                  </span>
                  <span className="text-slate-800 font-semibold mt-0.5 block">{selectedDetailComplaint.department}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">
                    {language === 'ml' ? 'മുൻഗണന' : 'Priority Level'}
                  </span>
                  <span className="text-amber-600 font-semibold mt-0.5 block">
                    {selectedDetailComplaint.priority} {language === 'ml' ? 'മുൻഗണന' : 'Priority'}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">
                    {language === 'ml' ? 'സ്ഥലം / വിലാസം' : 'Location / Address'}
                  </span>
                  <span className="text-slate-800 font-semibold mt-0.5 block flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" />
                    {selectedDetailComplaint.address || `${selectedDistrict}, Kerala`}
                  </span>
                </div>
              </div>

              {selectedDetailComplaint.resolution_notes && (
                <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200/80">
                  <span className="text-[10px] text-emerald-800 font-bold uppercase block flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> 
                    {language === 'ml' ? 'ഔദ്യോഗിക പരിഹാര കുറിപ്പ്' : 'Official Resolution Notes'}
                  </span>
                  <p className="text-emerald-900 mt-1">{selectedDetailComplaint.resolution_notes}</p>
                </div>
              )}

              {selectedDetailComplaint.resolution_image_url && (
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">
                    {language === 'ml' ? 'പരിഹാര തെളിവ് ഫോട്ടോ' : 'Resolution Proof Photo'}
                  </span>
                  <img 
                    src={`http://127.0.0.1:8000${selectedDetailComplaint.resolution_image_url}`} 
                    alt="Resolution Evidence" 
                    className="w-full max-h-48 object-cover rounded-xl border border-slate-200" 
                  />
                </div>
              )}

              {/* CITIZEN FEEDBACK FORM: Displayed after complaint status is solved */}
              {['Resolved', 'Closed', 'Work Completed'].includes(selectedDetailComplaint.status) && (
                <div className="p-4 bg-blue-50/80 rounded-2xl border border-blue-200/90 space-y-3 mt-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                        ⭐
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">
                          {language === 'ml' ? 'പരാതി പരിഹാര അഭിപ്രായം (Feedback)' : 'Citizen Resolution Feedback'}
                        </h4>
                        <span className="text-[11px] text-slate-500">
                          {language === 'ml' ? 'പ്രശ്നം പരിഹരിച്ചതിനെക്കുറിച്ചുള്ള നിങ്ങളുടെ അനുഭവം അറിയിക്കുക' : 'How was your experience with this resolution?'}
                        </span>
                      </div>
                    </div>

                    {selectedDetailComplaint.citizen_satisfaction && selectedDetailComplaint.citizen_satisfaction !== 'Pending' && (
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 shrink-0">
                        ✓ {selectedDetailComplaint.citizen_satisfaction}
                      </span>
                    )}
                  </div>

                  {feedbackSuccessMessage && (
                    <div className="p-2.5 bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs rounded-xl flex items-center gap-2 font-medium animate-in fade-in">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{feedbackSuccessMessage}</span>
                    </div>
                  )}

                  {/* Rating Selector */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-700 block">
                      {language === 'ml' ? 'സംതൃപ്തി നിലവാരം (Satisfaction):' : 'Rating / Satisfaction:'}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { label: '⭐⭐⭐⭐⭐ Highly Satisfied', val: '5 Stars - Highly Satisfied' },
                        { label: '⭐⭐⭐⭐ Satisfied', val: '4 Stars - Satisfied' },
                        { label: '⭐⭐⭐ Neutral / Okay', val: '3 Stars - Neutral' },
                        { label: '⭐⭐ Not Satisfied', val: '2 Stars - Not Satisfied' },
                        { label: '⭐ Poor', val: '1 Star - Poor' }
                      ].map((item) => (
                        <button
                          key={item.val}
                          type="button"
                          onClick={() => setFeedbackRating(item.val)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                            feedbackRating === item.val
                              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                              : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Feedback Text Area */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700 block">
                      {language === 'ml' ? 'നിങ്ങളുടെ അഭിപ്രായം (Comments):' : 'Your Feedback / Experience:'}
                    </label>
                    <textarea
                      rows={2}
                      value={feedbackComment}
                      onChange={(e) => setFeedbackComment(e.target.value)}
                      placeholder={language === 'ml' ? 'പ്രവർത്തന മികവിനെക്കുറിച്ചുള്ള നിങ്ങളുടെ അഭിപ്രായം എഴുതുക...' : 'Write your feedback or experience regarding the work completed...'}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 outline-none focus:border-blue-500 placeholder:text-slate-400 resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      disabled={isSubmittingFeedback}
                      onClick={() => handleFeedbackSubmit(selectedDetailComplaint.complaint_code)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer disabled:opacity-50"
                    >
                      {isSubmittingFeedback ? (
                        <span>Submitting...</span>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>{language === 'ml' ? 'അഭിപ്രായം രേഖപ്പെടുത്തുക' : 'Submit Feedback'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3">
              <button
                onClick={() => setSelectedDetailComplaint(null)}
                className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-bold cursor-pointer transition"
              >
                {language === 'ml' ? 'അടയ്ക്കുക' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: FILE NEW OFFICIAL GRIEVANCE */}
      {fileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white border border-slate-200 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/30">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 tracking-tight">{t('form_title')}</h3>
                  <p className="text-xs text-slate-500">{t('form_sub')}</p>
                </div>
              </div>
              <button 
                onClick={() => setFileModalOpen(false)} 
                className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-200 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submissionSuccess ? (
              <div className="p-8 text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-100 border border-emerald-300 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">{t('grievance_success')}</h3>
                <p className="text-xs text-slate-600">
                  {t('official_id')} <strong className="text-blue-600 font-mono text-sm">{submissionSuccess.complaint_code}</strong>
                </p>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs space-y-2 max-w-md mx-auto">
                  <div className="flex justify-between">
                    <span className="text-slate-500">{t('assigned_dept')}</span>
                    <strong className="text-slate-900">{submissionSuccess.department}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">{t('urgency_level')}</span>
                    <strong className="text-amber-600">
                      {submissionSuccess.priority} {language === 'ml' ? 'മുൻഗണന' : 'Priority'}
                    </strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">
                      {language === 'ml' ? 'ബ്ലോക്ക്‌ചെയിൻ ട്രാൻസാക്ഷൻ ഹാഷ്:' : 'Blockchain Inscription TxHash:'}
                    </span>
                    <span className="font-mono text-emerald-600 text-[11px] truncate max-w-[190px]">
                      {submissionSuccess.blockchain_tx_hash}
                    </span>
                  </div>
                </div>

                <div className="flex justify-center gap-3 pt-3">
                  <button
                    onClick={() => {
                      setFileModalOpen(false);
                      setBlockchainModalCode(submissionSuccess.complaint_code);
                    }}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
                  >
                    {t('view_seal')}
                  </button>
                  <button
                    onClick={() => setFileModalOpen(false)}
                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium cursor-pointer"
                  >
                    {t('return_dashboard')}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitComplaint} className="p-6 overflow-y-auto space-y-4 text-xs">
                
                {/* ================= 📸 SCAN PAPER PETITION (BUTTON ONLY) ================= */}
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    id="paper-complaint-upload"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handlePaperScanUpload(e.target.files[0]);
                      }
                    }}
                  />
                  <label
                    htmlFor="paper-complaint-upload"
                    className={`w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm text-white shadow-md flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
                      paperScanLoading 
                        ? 'bg-slate-400 cursor-not-allowed' 
                        : 'bg-[#2563EB] hover:bg-blue-700 shadow-blue-600/25 active:scale-[0.99]'
                    }`}
                  >
                    <Camera className="w-4.5 h-4.5" />
                    <span>{paperScanLoading ? t('scanning_petition') : t('scan_paper_petition')}</span>
                  </label>
                </div>

                {/* Live Scanning Spinner */}
                {paperScanLoading && (
                  <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-center gap-3 animate-pulse">
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin shrink-0"></div>
                    <div>
                      {language === 'ml' ? (
                        <span><strong>പേപ്പർ പരാതി വായിക്കുന്നു:</strong> AI രേഖ പരിശോധിച്ച് വകുപ്പ് നിർണ്ണയിക്കുന്നു...</span>
                      ) : (
                        <span><strong>Reading Paper Petition:</strong> AI is analyzing document text and department...</span>
                      )}
                    </div>
                  </div>
                )}

                {/* Scanned Success Notification */}
                {paperScanResult && (
                  <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl flex items-center justify-between text-xs animate-in fade-in">
                    <div className="flex items-center gap-2 text-emerald-800 font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{t('paper_scanned_success')}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPaperScanResult(null)}
                      className="text-slate-400 hover:text-slate-600 text-[11px] underline ml-2 cursor-pointer"
                    >
                      {t('clear_scan')}
                    </button>
                  </div>
                )}

                {/* OR Divider */}
                <div className="relative flex items-center justify-center my-3">
                  <div className="border-t border-slate-200 w-full"></div>
                  <span className="bg-white px-3 text-[11px] font-bold tracking-widest text-slate-400 uppercase shrink-0">
                    {t('or_divider')}
                  </span>
                  <div className="border-t border-slate-200 w-full"></div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {t('grievance_subject')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={t('subject_placeholder')}
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:border-blue-600 focus:bg-white outline-none transition"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      {t('dept_category')}
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:border-blue-600 focus:bg-white outline-none transition cursor-pointer"
                    >
                      <option value="">{t('auto_detect_ai')}</option>
                      <option value="Roads & Footpaths">
                        {language === 'ml' ? 'റോഡുകളും നടപ്പാതകളും (PWD)' : 'Roads & Footpaths (PWD)'}
                      </option>
                      <option value="Water Supply & Drainage">
                        {language === 'ml' ? 'കുടിവെള്ള വിതരണവും ഡ്രെയിനേജും (Water Authority)' : 'Water Supply & Drainage (Water Authority)'}
                      </option>
                      <option value="Electricity & Streetlights">
                        {language === 'ml' ? 'വൈദ്യുതിയും വഴിവിളക്കുകളും (KSEB)' : 'Electricity & Streetlights (KSEB)'}
                      </option>
                      <option value="Waste Management & Sanitation">
                        {language === 'ml' ? 'മാലിന്യ നിർമ്മാർജ്ജനവും ശുചിത്വവും (LSGD)' : 'Waste Management & Sanitation (LSGD)'}
                      </option>
                      <option value="Public Safety & Traffic">
                        {language === 'ml' ? 'പൊതുസുരക്ഷയും ട്രാഫിക്കും (Police)' : 'Public Safety & Traffic (Police)'}
                      </option>
                      <option value="Public Health & Hygiene">
                        {language === 'ml' ? 'പൊതുജനാരോഗ്യവും ശുചിത്വവും (Health Dept)' : 'Public Health & Hygiene (Health Dept)'}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      {t('district')}
                    </label>
                    <select
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:border-blue-600 focus:bg-white outline-none transition cursor-pointer"
                    >
                      {[
                        "Alappuzha", "Ernakulam", "Idukki", "Kannur", "Kasaragod", 
                        "Kollam", "Kottayam", "Kozhikode", "Malappuram", "Palakkad", 
                        "Pathanamthitta", "Thiruvananthapuram", "Thrissur", "Wayanad"
                      ].map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {t('detailed_desc')}
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder={t('desc_placeholder')}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:border-blue-600 focus:bg-white outline-none transition"
                  ></textarea>
                </div>

                {analyzingAI && (
                  <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-700 flex items-center gap-2">
                    <div className="w-3.5 h-3.5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    {language === 'ml' ? 'AI എൻജിൻ പരാതി പരിശോധിച്ച് വകുപ്പും മുൻഗണനയും നിർണ്ണയിക്കുന്നു...' : 'AI NLP engine is analyzing grievance text for department routing & urgency...'}
                  </div>
                )}

                {aiPreview && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                    <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 
                      {language === 'ml' ? 'AI വർഗ്ഗീകരണം പൂർത്തിയായി' : 'AI Classification Completed'}
                    </span>
                    <p className="text-emerald-900">
                      {language === 'ml' ? 'നിർദ്ദേശിച്ച വകുപ്പ്:' : 'Target Department:'} <strong>{aiPreview.suggested_department}</strong> | {language === 'ml' ? 'മുൻഗണന:' : 'Urgency:'} <strong>{aiPreview.priority}</strong>
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {t('exact_location')}
                  </label>
                  <input
                    type="text"
                    placeholder={t('location_placeholder')}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:border-blue-600 focus:bg-white outline-none transition"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 uppercase">
                    {t('pin_map')}
                  </label>
                  <MapPicker
                    latitude={formData.latitude}
                    longitude={formData.longitude}
                    onChange={({ latitude, longitude }) => {
                      setFormData(prev => ({ ...prev, latitude, longitude }));
                    }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {language === 'ml' ? 'ഫോട്ടോ തെളിവ് അപ്‌ലോഡ് ചെയ്യുക (ഓപ്ഷണൽ)' : 'Upload Photo Evidence (Optional)'}
                  </label>
                  <div className="border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-xl p-4 text-center bg-slate-50 cursor-pointer">
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileSelect} 
                      className="hidden" 
                      id="evidence-file" 
                    />
                    <label htmlFor="evidence-file" className="cursor-pointer block">
                      <Camera className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                      <span className="text-xs text-slate-600 font-medium block">
                        {selectedFile ? selectedFile.name : (language === 'ml' ? 'ഫോട്ടോ അറ്റാച്ച് ചെയ്യാൻ ഇവിടെ ക്ലിക്ക് ചെയ്യുക (JPG, PNG)' : 'Click to attach photo evidence (JPG, PNG)')}
                      </span>
                    </label>
                  </div>
                  {filePreview && (
                    <img src={filePreview} alt="Preview" className="mt-2 h-24 rounded-lg object-cover border border-slate-200" />
                  )}
                </div>

                <div className="pt-2 flex justify-end gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setFileModalOpen(false)}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl font-bold shadow-md shadow-blue-600/30 flex items-center gap-2 cursor-pointer"
                  >
                    {submitting ? t('submitting') : t('submit_complaint')}
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

      {/* MODAL: SETTINGS & PROFILE (Photo Upload + Bilingual Language Switcher) */}
      {settingsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/30">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 tracking-tight">{t('settings_title')}</h3>
                  <p className="text-xs text-slate-500">{t('settings_sub')}</p>
                </div>
              </div>
              <button 
                onClick={() => setSettingsModalOpen(false)} 
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-200 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs">
              
              {/* 1. Profile Photo (Optional) */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wide">
                  {t('profile_photo')}
                </label>
                
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                  {/* Avatar Preview */}
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-blue-500/40 shrink-0 bg-blue-100 flex items-center justify-center shadow-inner relative group">
                    {userPhoto ? (
                      <img src={userPhoto} alt={displayName} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-8 h-8 text-blue-600" />
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="file"
                        accept="image/*"
                        id="user-profile-photo-input"
                        className="hidden"
                        onChange={handlePhotoUpload}
                      />
                      <label
                        htmlFor="user-profile-photo-input"
                        className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer flex items-center gap-1.5"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>{t('upload_photo')}</span>
                      </label>

                      {userPhoto && (
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-xl text-xs font-semibold transition cursor-pointer"
                        >
                          {t('remove_photo')}
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 leading-normal">
                      {t('photo_hint')}
                    </p>
                  </div>
                </div>
              </div>

              {/* 2. Language Selection (Bilingual) */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wide">
                  {t('language_pref')}
                </label>
                <p className="text-[11px] text-slate-500 -mt-1">
                  {t('choose_lang')}
                </p>

                <div className="grid grid-cols-2 gap-3">
                  {/* English Card */}
                  <div
                    onClick={() => handleLanguageChange('en')}
                    className={`p-4 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between ${
                      language === 'en'
                        ? 'border-blue-600 bg-blue-50/70 shadow-xs ring-2 ring-blue-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-base font-black text-slate-900">English</span>
                      {language === 'en' && (
                        <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                      )}
                    </div>
                    <span className="text-[11px] text-slate-500 font-medium">
                      English Interface
                    </span>
                    <span className="mt-3 inline-block self-start text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700">
                      EN
                    </span>
                  </div>

                  {/* Malayalam Card */}
                  <div
                    onClick={() => handleLanguageChange('ml')}
                    className={`p-4 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between ${
                      language === 'ml'
                        ? 'border-blue-600 bg-blue-50/70 shadow-xs ring-2 ring-blue-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-base font-black text-slate-900 font-serif">മലയാളം</span>
                      {language === 'ml' && (
                        <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                      )}
                    </div>
                    <span className="text-[11px] text-slate-500 font-medium">
                      മലയാളം ഇന്റർഫേസ്
                    </span>
                    <span className="mt-3 inline-block self-start text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700">
                      ML
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. Citizen Profile Info Card */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  {language === 'ml' ? 'പൗര വിവരങ്ങൾ' : 'Citizen Account Info'}
                </span>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">{language === 'ml' ? 'പേര്:' : 'Name:'}</span>
                  <span className="font-bold text-slate-800">{displayName}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">{language === 'ml' ? 'ഫോൺ നമ്പർ:' : 'Phone:'}</span>
                  <span className="font-mono text-slate-800">{user?.phone || '9876543210'}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">{language === 'ml' ? 'രജിസ്റ്റർ ചെയ്ത ജില്ല:' : 'District:'}</span>
                  <span className="font-semibold text-slate-800">{selectedDistrict || 'Ernakulam'}</span>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end">
              <button
                onClick={() => setSettingsModalOpen(false)}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
              >
                {t('save_settings')}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL: DEPARTMENT DIRECTORY */}
      {directoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white border border-slate-200 w-full max-w-xl rounded-3xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <Landmark className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900">{t('department_directory')}</h3>
              </div>
              <button onClick={() => setDirectoryModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-[60vh] overflow-y-auto text-xs pr-1">
              {[
                { name: "Public Works Department (PWD)", toll: "1800-425-7733", email: "pwd.helpdesk@kerala.gov.in", head: "Chief Engineer (Roads)" },
                { name: "Kerala Water Authority (KWA)", toll: "1916", email: "kwa.complaints@kerala.gov.in", head: "Superintending Engineer" },
                { name: "Kerala State Electricity Board (KSEB)", toll: "1912", email: "kseb.control@kerala.gov.in", head: "Executive Engineer" },
                { name: "Local Self Government (LSGD)", toll: "1076", email: "lsgd.grievance@kerala.gov.in", head: "Municipal Secretary" },
                { name: "Police & Traffic Department", toll: "112", email: "police.help@kerala.gov.in", head: "District Police Chief" },
                { name: "Food & Civil Supplies", toll: "1967", email: "civilsupplies@kerala.gov.in", head: "District Supply Officer" }
              ].map((dept, i) => (
                <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                  <div>
                    <strong className="text-slate-900 block">{dept.name}</strong>
                    <span className="text-slate-500 text-[11px] block">{dept.head} • {dept.email}</span>
                  </div>
                  <span className="bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-mono font-bold text-[11px]">
                    {dept.toll}
                  </span>
                </div>
              ))}
            </div>

            <button 
              onClick={() => setDirectoryModalOpen(false)} 
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-xs transition cursor-pointer"
            >
              {language === 'ml' ? 'ഡയറക്ടറി അടയ്ക്കുക' : 'Close Directory'}
            </button>
          </div>
        </div>
      )}

      {/* MODAL: HELP & SUPPORT */}
      {helpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-3xl shadow-2xl p-6 space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {language === 'ml' ? 'സംസ്ഥാന പൗര പരാതി പരിഹാര സഹായം' : 'State Citizen Redressal Support'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {language === 'ml' ? 'പൗരന്മാരുടെ പരാതികൾക്കായി 24x7 സേവനം ലഭ്യമാണ്' : 'Available 24x7 for civic grievance escalation'}
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">
                  {language === 'ml' ? 'മുഖ്യമന്ത്രിയുടെ പൊതുപരാതി ഹെൽപ്പ്‌ലൈൻ:' : 'CM Public Grievance Helpline:'}
                </span>
                <strong className="text-blue-600 font-mono">1076</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">
                  {language === 'ml' ? 'എമർജൻസി പോലീസ് / രക്ഷാപ്രവർത്തനം:' : 'Emergency Police / Rescue:'}
                </span>
                <strong className="text-rose-600 font-mono">112</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">
                  {language === 'ml' ? 'നേരിട്ടുള്ള സപ്പോർട്ട് ഇമെയിൽ:' : 'Direct Support Email:'}
                </span>
                <strong className="text-slate-800">support@civicchain.in</strong>
              </div>
            </div>

            <button 
              onClick={() => setHelpModalOpen(false)} 
              className="w-full py-2.5 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-md cursor-pointer"
            >
              {t('return_dashboard')}
            </button>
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

      {/* AI Floating Chatbot Widget */}
      <AIChatWidget />

    </div>
  );
}
