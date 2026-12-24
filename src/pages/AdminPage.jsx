import React, { useState, useEffect } from 'react';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useWebsite } from '../context/WebsiteContext';
import { officialStructureData } from '../data/officialStructureData';
import {
  sanitizeUrl,
  sanitizeCsvCell,
  validateUploadFile,
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_IMAGE_EXTENSIONS,
  ALLOWED_DOC_MIME_TYPES,
  ALLOWED_DOC_EXTENSIONS
} from '../utils/security';
import {
  ShieldCheck,
  Activity,
  Globe,
  Sliders,
  Bell,
  Building2,
  Users,
  GraduationCap,
  Image as ImageIcon,
  Video,
  FileText,
  Inbox,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Plus,
  RefreshCw,
  Eye,
  LogOut,
  Save,
  Radio,
  ExternalLink,
  Phone,
  Clock,
  Download,
  Info,
  Calendar,
  Layers,
  Award,
  FileCheck,
  ArrowUp,
  ArrowDown,
  Upload,
  Edit,
  X,
  Search
} from 'lucide-react';
import PageBanner from '../components/PageBanner';

export default function AdminPage() {
  const {
    officialStructure,
    updateGeneralDetails,
    updateHero,
    updateLeadershipMessage,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    addGalleryPhoto,
    deleteGalleryPhoto,
    addGalleryVideo,
    deleteGalleryVideo,
    addDepartment,
    deleteDepartment,
    updateDepartment,
    updateWelfareActivity,
    updateAdministration,
    updateAboutUs,
    addAccreditationDocument,
    updateAccreditationDocument,
    deleteAccreditationDocument,
    reorderAccreditationDocuments,
    resetAccreditationDocuments,
    uploadFileToStorage,
    enquiries,
    updateEnquiryStatus,
    deleteEnquiry,
    siteSettings,
    updateSiteSettings,
    cloudSyncError,
    resetToDefaultData
  } = useWebsite();

  const currentStructure = officialStructure || officialStructureData;

  // Authentication State — Firebase Auth
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true); // true while Firebase checks session
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  // Ensure Admin Portal routes are never indexed by search engines
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => {
      if (meta.parentNode) meta.parentNode.removeChild(meta);
    };
  }, []);

  // Persist login across page refreshes via Firebase Auth session (enforcing admin authorization)
  useEffect(() => {
    try {
      sessionStorage.removeItem('caebpt_admin_logged_in');
    } catch { }
    let cancelled = false;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        if (!cancelled) {
          setIsAuthenticated(false);
          setAuthLoading(false);
        }
        return;
      }
      try {
        const tokenResult = await user.getIdTokenResult();
        const isAuthorized =
          tokenResult?.claims?.admin === true ||
          (user.email || '').toLowerCase() === 'admin@caebpt.ac.in';
        if (!isAuthorized) {
          await signOut(auth);
          if (!cancelled) {
            setIsAuthenticated(false);
            setAuthError('Access denied: this account does not have administrator privileges.');
            setAuthLoading(false);
          }
          return;
        }
        if (!cancelled) {
          setIsAuthenticated(true);
          setAuthLoading(false);
        }
      } catch {
        if (!cancelled) {
          setIsAuthenticated(false);
          setAuthLoading(false);
        }
      }
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState('overview');

  // Toast feedback
  const [toastMessage, setToastMessage] = useState('');
  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Surface accurate cloud persistence outcome after async Firestore writes
  const notifySave = async (syncPromise, successMsg) => {
    triggerToast(successMsg);
    try {
      const res = await syncPromise;
      if (res && res.ok === false && res.error) {
        triggerToast(`⚠️ Saved locally, but cloud sync failed: ${res.error}`);
      }
    } catch { }
  };

  // Login handler — Strict Firebase Authentication
  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    const rawEmail = emailInput.trim().toLowerCase();
    const pass = passwordInput;

    if (!rawEmail || !pass) {
      setAuthError('Please enter both email and password.');
      return;
    }
    if (!rawEmail.includes('@')) {
      setAuthError('Please enter your full administrator email address.');
      return;
    }
    setAuthError('');

    const email = rawEmail;

    try {
      const cred = await signInWithEmailAndPassword(auth, email, pass);
      const tokenResult = await cred.user.getIdTokenResult();
      const isAuthorized =
        tokenResult?.claims?.admin === true ||
        (cred.user.email || '').toLowerCase() === 'admin@caebpt.ac.in';
      if (!isAuthorized) {
        await signOut(auth);
        setIsAuthenticated(false);
        setAuthError('Access denied: this account does not have administrator privileges.');
        return;
      }
      setIsAuthenticated(true);
      setPasswordInput('');
      triggerToast('Signed in as CAE Bapatla Administrator');
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setAuthError('Invalid email or password.');
      } else if (code === 'auth/too-many-requests') {
        setAuthError('Too many failed login attempts. Please try again later.');
      } else if (code === 'auth/invalid-email') {
        setAuthError('Please enter a valid email address.');
      } else {
        setAuthError('Authentication failed. Please verify your credentials and network connection.');
      }
    }
  };

  // Logout handler — Firebase sign out
  const handleLogout = async () => {
    try {
      sessionStorage.removeItem('caebpt_admin_logged_in');
    } catch { }
    try {
      await signOut(auth);
    } catch {
      // ignore sign-out error
    }
    setIsAuthenticated(false);
    setEmailInput('');
    setPasswordInput('');
  };

  // Local state for live form edits
  // 1. Identity & Top Bar
  const [identityForm, setIdentityForm] = useState({
    collegeFullName: currentStructure.collegeFullName || "Dr. NTR College of Agricultural Engineering, Bapatla",
    collegeShortName: currentStructure.collegeShortName || "Dr. NTR CAE Bapatla",
    estd: currentStructure.estd || "1983",
    domain: currentStructure.domain || "caebpt.ac.in",
    angrauUrl: currentStructure.angrauUrl || "https://angrau.ac.in",
    topBarPhone: siteSettings?.topBarPhone || "+91 8643 224025",
    topBarTimings: siteSettings?.topBarTimings || "Mon - Sat: 9:00 AM - 5:00 PM",
    showTopUtilityBar: Boolean(siteSettings?.showTopUtilityBar),
    showUniversityBanner: siteSettings?.showUniversityBanner === true
  });

  // Sync identity toggles with persistent siteSettings
  useEffect(() => {
    if (siteSettings) {
      setIdentityForm((prev) => {
        const nextTopBar = Boolean(siteSettings.showTopUtilityBar);
        const nextUnivBanner = siteSettings.showUniversityBanner === true;
        const nextPhone = siteSettings.topBarPhone || prev.topBarPhone;
        const nextTimings = siteSettings.topBarTimings || prev.topBarTimings;

        if (
          prev.showTopUtilityBar === nextTopBar &&
          prev.showUniversityBanner === nextUnivBanner &&
          prev.topBarPhone === nextPhone &&
          prev.topBarTimings === nextTimings
        ) {
          return prev;
        }

        return {
          ...prev,
          showTopUtilityBar: nextTopBar,
          showUniversityBanner: nextUnivBanner,
          topBarPhone: nextPhone,
          topBarTimings: nextTimings
        };
      });
    }
  }, [siteSettings?.showTopUtilityBar, siteSettings?.showUniversityBanner, siteSettings?.topBarPhone, siteSettings?.topBarTimings]);

  // Sync Broadcast Message State
  const [broadcastMessage, setBroadcastMessage] = useState(
    siteSettings?.emergencyBannerText || "AP EAPCET & ICAR AIEEA Counseling Window: Official B.Tech (Agri Engg) admissions guidelines and verification schedules are active."
  );

  useEffect(() => {
    if (siteSettings?.emergencyBannerText) {
      setBroadcastMessage(siteSettings.emergencyBannerText);
    }
  }, [siteSettings?.emergencyBannerText]);

  // 2. Hero Section
  const [heroForm, setHeroForm] = useState({
    badge: currentStructure.hero?.badge || officialStructureData.hero.badge,
    titleMain: currentStructure.hero?.titleMain || officialStructureData.hero.titleMain,
    titleAccent: currentStructure.hero?.titleAccent || officialStructureData.hero.titleAccent,
    titleSuffix: currentStructure.hero?.titleSuffix || officialStructureData.hero.titleSuffix,
    intro: currentStructure.hero?.intro || currentStructure.hero?.subtitle || officialStructureData.hero.intro,
    mediaType: currentStructure.hero?.mediaType || "image",
    bgVideo: currentStructure.hero?.bgVideo || "",
    bgImage: currentStructure.hero?.bgImage || officialStructureData.hero.bgImage,
    highlights: Array.isArray(currentStructure.hero?.highlights) && currentStructure.hero.highlights.length >= 4
      ? currentStructure.hero.highlights
      : officialStructureData.hero.highlights
  });

  // Department Creation State
  const [isAddingDept, setIsAddingDept] = useState(false);
  const [newDeptForm, setNewDeptForm] = useState({
    name: '',
    shortCode: '',
    slug: '',
    about: '',
    hodName: '',
    hodDesignation: 'Professor & Head of Department',
    hodSpecialization: '',
    initialLab: ''
  });

  // 3. Leadership Messages
  const [deanForm, setDeanForm] = useState({
    name: currentStructure.messages?.dean?.name || officialStructureData.messages.dean.name,
    title: currentStructure.messages?.dean?.title || officialStructureData.messages.dean.title,
    role: currentStructure.messages?.dean?.role || currentStructure.messages?.dean?.designation || officialStructureData.messages.dean.role,
    photo: currentStructure.messages?.dean?.photo || currentStructure.messages?.dean?.image || officialStructureData.messages.dean.image,
    excerpt: currentStructure.messages?.dean?.excerpt || officialStructureData.messages.dean.excerpt || '',
    message: currentStructure.messages?.dean?.message || (Array.isArray(currentStructure.messages?.dean?.content) ? currentStructure.messages.dean.content.join('\n\n') : "")
  });

  const [assocDeanForm, setAssocDeanForm] = useState({
    name: currentStructure.messages?.associateDean?.name || currentStructure.messages?.assocDean?.name || officialStructureData.messages.associateDean.name,
    title: currentStructure.messages?.associateDean?.title || currentStructure.messages?.assocDean?.title || officialStructureData.messages.associateDean.title,
    role: currentStructure.messages?.associateDean?.role || currentStructure.messages?.associateDean?.designation || officialStructureData.messages.associateDean.role,
    photo: currentStructure.messages?.associateDean?.photo || currentStructure.messages?.assocDean?.photo || currentStructure.messages?.associateDean?.image || officialStructureData.messages.associateDean.image,
    excerpt: currentStructure.messages?.associateDean?.excerpt || currentStructure.messages?.assocDean?.excerpt || officialStructureData.messages.associateDean.excerpt || '',
    message: currentStructure.messages?.associateDean?.message || (Array.isArray(currentStructure.messages?.associateDean?.content) ? currentStructure.messages.associateDean.content.join('\n\n') : "")
  });

  // 4. Announcements & Circulars State
  const defaultCategoryForType = {
    newsEvents: 'Events',
    recruitment: 'Recruitment',
    tenders: 'Tenders',
    circulars: 'Academic'
  };

  const makeBlankAnnouncement = (type = 'newsEvents') => ({
    title: '',
    date: new Date().toISOString().split('T')[0],
    category: defaultCategoryForType[type] || 'Academic',
    description: '',
    pdfName: 'Official_Notice.pdf',
    fileUrl: '',
    deadline: '',
    refNo: '',
    dept: 'FMPE',
    issuingAuthority: 'Office of the Associate Dean',
    isNew: true
  });

  const [selectedAnnouncementType, setSelectedAnnouncementType] = useState('newsEvents');
  const [newAnnouncement, setNewAnnouncement] = useState(() => makeBlankAnnouncement('newsEvents'));
  const [editingAnnouncementId, setEditingAnnouncementId] = useState(null);
  const [announcementSearch, setAnnouncementSearch] = useState('');
  const [announcementError, setAnnouncementError] = useState('');
  const [announcementPdfUploading, setAnnouncementPdfUploading] = useState(false);

  // 5. Selected Department for Editing
  const [selectedDeptSlug, setSelectedDeptSlug] = useState(
    currentStructure.academics?.departments?.[0]?.slug || 'farm-machinery-and-power'
  );
  const activeDept = currentStructure.academics?.departments?.find((d) => d.slug === selectedDeptSlug) || currentStructure.academics?.departments?.[0];
  const [deptForm, setDeptForm] = useState({
    about: activeDept?.about || '',
    hodName: activeDept?.hodAndFaculty?.hodName || activeDept?.hod?.name || '',
    hodDesignation: activeDept?.hodAndFaculty?.hodDesignation || activeDept?.hod?.designation || '',
    hodEmail: activeDept?.hodAndFaculty?.hodEmail || activeDept?.hod?.email || '',
    hodSpecialization: activeDept?.hodAndFaculty?.hodSpecialization || '',
    hodPhoto: activeDept?.hodAndFaculty?.hodPhoto || activeDept?.hod?.photo || '',
    newLabName: ''
  });

  const handleSelectDept = (slug) => {
    setSelectedDeptSlug(slug);
    const d = currentStructure.academics?.departments?.find((item) => item.slug === slug);
    if (d) {
      setDeptForm({
        about: d.about || '',
        hodName: d.hodAndFaculty?.hodName || d.hod?.name || '',
        hodDesignation: d.hodAndFaculty?.hodDesignation || d.hod?.designation || '',
        hodEmail: d.hodAndFaculty?.hodEmail || d.hod?.email || '',
        hodSpecialization: d.hodAndFaculty?.hodSpecialization || '',
        hodPhoto: d.hodAndFaculty?.hodPhoto || d.hod?.photo || '',
        newLabName: ''
      });
    }
  };

  // 5B. Vice-Chancellor Controlled State
  const [vcForm, setVcForm] = useState({
    name: currentStructure.administration?.viceChancellor?.name || officialStructureData.administration.viceChancellor.name,
    designation: currentStructure.administration?.viceChancellor?.designation || officialStructureData.administration.viceChancellor.designation
  });

  // 6. Selected Welfare Activity for Editing
  const [selectedWelfareSlug, setSelectedWelfareSlug] = useState(
    currentStructure.welfare?.[0]?.slug || 'hostels'
  );
  const activeWelfare = currentStructure.welfare?.find((w) => w.slug === selectedWelfareSlug) || currentStructure.welfare?.[0];
  const [welfareForm, setWelfareForm] = useState({
    incharge: activeWelfare?.incharge || '',
    phone: activeWelfare?.phone || '',
    email: activeWelfare?.email || '',
    summary: activeWelfare?.summary || '',
    description: activeWelfare?.description || activeWelfare?.summary || ''
  });

  const handleSelectWelfare = (slug) => {
    setSelectedWelfareSlug(slug);
    const w = currentStructure.welfare?.find((item) => item.slug === slug);
    if (w) {
      setWelfareForm({
        incharge: w.incharge || '',
        phone: w.phone || '',
        email: w.email || '',
        summary: w.summary || '',
        description: w.description || w.summary || ''
      });
    }
  };

  // 7. Gallery state
  const [newPhotoForm, setNewPhotoForm] = useState({
    title: '',
    category: 'Campus & Infrastructure',
    url: '/images/gallery/photo_1.webp'
  });
  const [newVideoForm, setNewVideoForm] = useState({
    title: '',
    url: '',
    duration: '04:15',
    thumbnail: '/images/gallery/video_thumb_1.webp'
  });

  // 8. About Us state
  const [aboutForm, setAboutForm] = useState({
    history: Array.isArray(currentStructure.aboutUs?.history?.content)
      ? currentStructure.aboutUs.history.content.join('\n\n')
      : (typeof currentStructure.aboutUs?.history === 'string' ? currentStructure.aboutUs.history : ''),
    mandateIntro: currentStructure.aboutUs?.visionMandate?.mandates?.[0] || '',
    accreditationText: currentStructure.aboutUs?.accreditation?.statusStatement || currentStructure.aboutUs?.accreditation?.status || ''
  });

  // 9. Enquiries Filter & Search State
  const [enquirySearch, setEnquirySearch] = useState('');
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState('All');

  // Reactive Sync: Populate forms when currentStructure updates from Context/Firestore
  useEffect(() => {
    if (!currentStructure) return;
    if (currentStructure.collegeFullName) {
      setIdentityForm((prev) => ({
        ...prev,
        collegeFullName: currentStructure.collegeFullName,
        collegeShortName: currentStructure.collegeShortName || prev.collegeShortName,
        estd: currentStructure.estd || prev.estd,
        domain: currentStructure.domain || prev.domain,
        angrauUrl: currentStructure.angrauUrl || prev.angrauUrl
      }));
    }
    if (currentStructure.hero) {
      setHeroForm((prev) => ({
        ...prev,
        badge: currentStructure.hero.badge || prev.badge,
        titleMain: currentStructure.hero.titleMain || prev.titleMain,
        titleAccent: currentStructure.hero.titleAccent || prev.titleAccent,
        titleSuffix: currentStructure.hero.titleSuffix || prev.titleSuffix,
        intro: currentStructure.hero.intro || currentStructure.hero.subtitle || prev.intro,
        mediaType: currentStructure.hero.mediaType || prev.mediaType,
        bgVideo: currentStructure.hero.bgVideo || prev.bgVideo,
        bgImage: currentStructure.hero.bgImage || prev.bgImage,
        highlights: Array.isArray(currentStructure.hero.highlights) && currentStructure.hero.highlights.length >= 4
          ? currentStructure.hero.highlights
          : prev.highlights
      }));
    }
    if (currentStructure.messages?.dean) {
      setDeanForm((prev) => ({
        ...prev,
        name: currentStructure.messages.dean.name || prev.name,
        title: currentStructure.messages.dean.title || prev.title,
        role: currentStructure.messages.dean.role || currentStructure.messages.dean.designation || prev.role,
        photo: currentStructure.messages.dean.image || currentStructure.messages.dean.photo || prev.photo,
        excerpt: currentStructure.messages.dean.excerpt ?? prev.excerpt,
        message: Array.isArray(currentStructure.messages.dean.content)
          ? currentStructure.messages.dean.content.join('\n\n')
          : (currentStructure.messages.dean.message || prev.message)
      }));
    }
    if (currentStructure.messages?.associateDean) {
      setAssocDeanForm((prev) => ({
        ...prev,
        name: currentStructure.messages.associateDean.name || prev.name,
        title: currentStructure.messages.associateDean.title || prev.title,
        role: currentStructure.messages.associateDean.role || currentStructure.messages.associateDean.designation || prev.role,
        photo: currentStructure.messages.associateDean.image || currentStructure.messages.associateDean.photo || prev.photo,
        excerpt: currentStructure.messages.associateDean.excerpt ?? prev.excerpt,
        message: Array.isArray(currentStructure.messages.associateDean.content)
          ? currentStructure.messages.associateDean.content.join('\n\n')
          : (currentStructure.messages.associateDean.message || prev.message)
      }));
    }
    const d = currentStructure.academics?.departments?.find((item) => item.slug === selectedDeptSlug);
    if (d) {
      setDeptForm((prev) => ({
        ...prev,
        about: d.about || '',
        hodName: d.hodAndFaculty?.hodName || d.hod?.name || '',
        hodDesignation: d.hodAndFaculty?.hodDesignation || d.hod?.designation || '',
        hodEmail: d.hodAndFaculty?.hodEmail || d.hod?.email || '',
        hodSpecialization: d.hodAndFaculty?.hodSpecialization || '',
        hodPhoto: d.hodAndFaculty?.hodPhoto || d.hod?.photo || ''
      }));
    }
    if (currentStructure.administration?.viceChancellor) {
      setVcForm({
        name: currentStructure.administration.viceChancellor.name || officialStructureData.administration.viceChancellor.name,
        designation: currentStructure.administration.viceChancellor.designation || officialStructureData.administration.viceChancellor.designation
      });
    }
    const w = currentStructure.welfare?.find((item) => item.slug === selectedWelfareSlug);
    if (w) {
      setWelfareForm({
        incharge: w.incharge || '',
        phone: w.phone || '',
        email: w.email || '',
        summary: w.summary || '',
        description: w.description || w.summary || ''
      });
    }
    if (currentStructure.aboutUs) {
      setAboutForm({
        history: Array.isArray(currentStructure.aboutUs.history?.content)
          ? currentStructure.aboutUs.history.content.join('\n\n')
          : (typeof currentStructure.aboutUs.history === 'string' ? currentStructure.aboutUs.history : ''),
        mandateIntro: currentStructure.aboutUs.visionMandate?.mandates?.[0] || '',
        accreditationText: currentStructure.aboutUs.accreditation?.statusStatement || currentStructure.aboutUs.accreditation?.status || ''
      });
    }
  }, [currentStructure, selectedDeptSlug, selectedWelfareSlug]);

  // 8B. Official Documents & Accreditation Documents Management State
  const defaultDocForm = {
    id: '',
    tag: '<SELF STUDY REPORT OF COLLEGE>',
    title: '',
    refNo: '',
    type: 'Institutional Self Study Report (SSR)',
    date: 'Cycle 2026–2031',
    authority: 'Internal Quality Assurance Cell & Associate Dean',
    summary: '',
    docName: '',
    fileUrl: '',
    fileData: '',
    fileSize: ''
  };

  const [docForm, setDocForm] = useState(defaultDocForm);
  const [isEditingDoc, setIsEditingDoc] = useState(false);
  const [showDocForm, setShowDocForm] = useState(false);
  const [previewDocModal, setPreviewDocModal] = useState(null);

  const tagSuggestions = [
    '<ICAR ACCREDITATION NOTIFICATION>',
    '<GAZETTE NOTIFICATION>',
    '<SELF STUDY REPORT OF COLLEGE>',
    '<SELF STUDY REPORT OF B.TECH (AG ENGG)>',
    '<SELF STUDY REPORT OF M.TECH (AG ENGG)>',
    '<SELF STUDY OF PH.D. (AG ENGG)>',
    '<ICAR PEER REVIEW REPORT>',
    '<NIRF SUBMISSION REPORT>',
    '<ANNUAL QUALITY REPORT (AQAR)>',
    '<ACADEMIC REGULATIONS & SYLLABUS>',
    '<GOVERNMENT STATUTORY ORDER>'
  ];

  const [docUploading, setDocUploading] = useState(false);

  const handleDocFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateUploadFile(file, {
      allowedMimes: ALLOWED_DOC_MIME_TYPES,
      allowedExtensions: ALLOWED_DOC_EXTENSIONS,
      maxSizeBytes: 50 * 1024 * 1024
    });
    if (!validation.valid) {
      alert(validation.error);
      return;
    }

    setDocUploading(true);
    triggerToast(`Uploading "${validation.safeName}" to secure cloud storage…`);
    try {
      const path = `documents/${Date.now()}_${validation.safeName}`;
      const downloadUrl = await uploadFileToStorage(file, path);
      setDocForm((prev) => ({
        ...prev,
        fileUrl: downloadUrl,
        fileData: '',   // clear base64 — no longer needed
        docName: validation.safeName,
        fileSize: file.size > 1024 * 1024
          ? (file.size / (1024 * 1024)).toFixed(1) + ' MB'
          : (file.size / 1024).toFixed(1) + ' KB'
      }));
      triggerToast(`✅ "${validation.safeName}" uploaded to Firebase Storage!`);
    } catch (err) {
      alert(`Upload failed: ${err.message}. Please check Firebase Storage rules.`);
    } finally {
      setDocUploading(false);
    }
  };

  const [imageUploading, setImageUploading] = useState(false);

  const uploadImageFile = async (file, onComplete) => {
    if (!file) return;
    const validation = validateUploadFile(file, {
      allowedMimes: ALLOWED_IMAGE_MIME_TYPES,
      allowedExtensions: ALLOWED_IMAGE_EXTENSIONS,
      maxSizeBytes: 10 * 1024 * 1024
    });
    if (!validation.valid) {
      alert(`${validation.error} Allowed image formats: JPG, PNG, WebP, GIF.`);
      return;
    }

    setImageUploading(true);
    triggerToast(`Processing "${validation.safeName}"...`);

    try {
      const storagePath = `uploads/${Date.now()}_${validation.safeName}`;
      const downloadUrl = await uploadFileToStorage(file, storagePath);
      onComplete(downloadUrl);
      triggerToast(`✅ "${validation.safeName}" uploaded to cloud storage!`);
      setImageUploading(false);
      return;
    } catch {
      if (file.size > 700 * 1024) {
        alert('Cloud upload failed, and offline fallback only supports images up to 700 KB to stay within Firestore document limits.');
        setImageUploading(false);
        return;
      }
      // Offline / Local fallback: Base64 data URL
      const reader = new FileReader();
      reader.onload = (event) => {
        onComplete(event.target.result);
        triggerToast(`✅ "${validation.safeName}" loaded locally!`);
        setImageUploading(false);
      };
      reader.onerror = () => {
        alert('Failed to read image file from your computer.');
        setImageUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOpenAddDoc = () => {
    setDocForm({
      ...defaultDocForm,
      refNo: `ICAR/ANGRAU/SSR/${new Date().getFullYear()}`
    });
    setIsEditingDoc(false);
    setShowDocForm(true);
  };

  const handleOpenEditDoc = (doc) => {
    setDocForm({
      id: doc.id || '',
      tag: doc.tag || '<OFFICIAL DOCUMENT>',
      title: doc.title || '',
      refNo: doc.refNo || '',
      type: doc.type || 'Institutional Document',
      date: doc.date || 'Cycle 2026–2031',
      authority: doc.authority || '',
      summary: doc.summary || '',
      docName: doc.docName || '',
      fileUrl: doc.fileUrl || '',
      fileData: doc.fileData || '',
      fileSize: doc.fileSize || ''
    });
    setIsEditingDoc(true);
    setShowDocForm(true);
  };

  const handleSaveDoc = () => {
    if (!docForm.title.trim()) {
      alert('Please enter a Document Title.');
      return;
    }
    if (!docForm.tag.trim()) {
      alert('Please enter or select a Document Tag (e.g. <GAZETTE NOTIFICATION>).');
      return;
    }
    if (!docForm.summary.trim()) {
      alert('Please enter an Executive Summary / Description.');
      return;
    }

    if (docForm.fileUrl && docForm.fileUrl.trim()) {
      const safeFileUrl = sanitizeUrl(docForm.fileUrl, { fallback: '' });
      if (!safeFileUrl) {
        alert('Please enter a valid http(s):// or relative / document URL.');
        return;
      }
    }

    let cleanTag = docForm.tag.trim();
    if (!cleanTag.startsWith('<')) cleanTag = '<' + cleanTag;
    if (!cleanTag.endsWith('>')) cleanTag = cleanTag + '>';

    const docPayload = {
      ...docForm,
      fileUrl: docForm.fileUrl ? sanitizeUrl(docForm.fileUrl, { fallback: '' }) : '',
      tag: cleanTag.toUpperCase(),
      docName: docForm.docName || `${docForm.title.trim().replace(/\s+/g, '_')}.pdf`
    };

    if (isEditingDoc && docForm.id) {
      notifySave(
        updateAccreditationDocument(docForm.id, docPayload),
        `Document "${docPayload.title}" updated successfully!`
      );
    } else {
      notifySave(
        addAccreditationDocument(docPayload),
        `New document "${docPayload.title}" added to portal!`
      );
    }

    setShowDocForm(false);
    setIsEditingDoc(false);
    setDocForm(defaultDocForm);
  };

  const handleDeleteDoc = (doc) => {
    if (window.confirm(`Are you sure you want to remove the document "${doc.title}"?`)) {
      notifySave(deleteAccreditationDocument(doc.id), `Document "${doc.title}" deleted.`);
    }
  };

  const handleMoveDocUp = (index) => {
    if (index > 0) {
      notifySave(reorderAccreditationDocuments(index, index - 1), 'Document moved up in order.');
    }
  };

  const handleMoveDocDown = (index, total) => {
    if (index < total - 1) {
      notifySave(reorderAccreditationDocuments(index, index + 1), 'Document moved down in order.');
    }
  };

  const handleResetDocs = () => {
    const defaultCount = (officialStructureData.aboutUs?.accreditation?.documents || []).length;
    if (window.confirm(`Reset official documents list back to the ${defaultCount} official statutory documents?`)) {
      notifySave(resetAccreditationDocuments(), `Reset to default ${defaultCount} official statutory documents.`);
    }
  };

  // CSV Export for Enquiries (neutralizes spreadsheet formula injection)
  const exportEnquiriesCSV = () => {
    if (!enquiries || enquiries.length === 0) {
      triggerToast('No student applications to export.');
      return;
    }
    const headers = ['ID', 'Date', 'Full Name', 'Phone', 'Email', 'Program / Course', 'City / Native', 'Status', 'Queries'];
    const rows = enquiries.map((e) => [
      sanitizeCsvCell(e.id),
      sanitizeCsvCell(e.date || ''),
      sanitizeCsvCell(e.fullName || ''),
      sanitizeCsvCell(e.phone || ''),
      sanitizeCsvCell(e.email || ''),
      sanitizeCsvCell(e.course || ''),
      sanitizeCsvCell(e.city || ''),
      sanitizeCsvCell(e.status || 'New'),
      sanitizeCsvCell(e.message || '')
    ]);
    const csvString = [headers.map(sanitizeCsvCell).join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `CAE_Bapatla_Admissions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerToast('Student applications exported to CSV successfully.');
  };

  // ─────────────────────────────────────────────────────────────
  // LOADING — Firebase checking existing session
  // ─────────────────────────────────────────────────────────────
  if (authLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-3 border-slate-200 border-t-[#d4a72c] rounded-full animate-spin" />
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Verifying Session…</span>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER LOGIN SCREEN IF NOT AUTHENTICATED
  // ─────────────────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="bg-[#0b1a2e] text-white p-6 sm:p-8 text-center relative">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-white/10 flex items-center justify-center mb-3 border border-white/20">
              <ShieldCheck className="w-9 h-9 text-[#f5c84c]" />
            </div>
            <h1 className="font-heading font-extrabold text-xl sm:text-2xl tracking-tight text-white">
              Administrator Portal
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              College of Agricultural Engineering, Bapatla (ANGRAU)
            </p>
          </div>

          <form onSubmit={handleLogin} noValidate className="p-6 sm:p-8 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Administrator Email
              </label>
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Enter administrator email"
                autoComplete="email"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:bg-white focus:border-[#0b1a2e] focus:ring-2 focus:ring-[#0b1a2e]/10 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Administrator Password
              </label>
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter secure password"
                autoComplete="current-password"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:bg-white focus:border-[#0b1a2e] focus:ring-2 focus:ring-[#0b1a2e]/10 transition-all"
              />
              {authError && <p className="text-xs text-red-600 font-semibold mt-1.5">{authError}</p>}
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl font-heading font-bold text-sm bg-[#0b1a2e] hover:bg-[#153258] text-white transition-all shadow-md cursor-pointer"
            >
              Sign In to Control Center
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // AUTHENTICATED MASTER DASHBOARD
  // ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0b1a2e] text-white px-5 py-3.5 rounded-xl shadow-2xl border border-white/20 flex items-center gap-3 animate-slideUp">
          <CheckCircle2 className="w-5 h-5 text-[#f5c84c] flex-shrink-0" />
          <span className="text-xs sm:text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Top Admin Header Bar */}
      <div className="bg-[#0b1a2e] text-white border-b border-[#1b3459] sticky top-14 z-40 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center border border-white/20">
              <ShieldCheck className="w-5 h-5 text-[#f5c84c]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-heading font-extrabold text-white text-sm sm:text-base">
                  CAE Bapatla Master Control Center
                </span>
                <span className="badge badge-gold text-[10px] py-0.5 px-2">ADMIN ACTIVE</span>
              </div>
              <p className="text-[11px] text-slate-300">
                Live changes immediately reflect across all college web pages & menus.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={async () => {
                if (window.confirm('Reset ALL website content, announcements, departments, and settings back to original college defaults?')) {
                  await notifySave(
                    resetToDefaultData(),
                    'All data reset to official college defaults!'
                  );
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-red-900/60 hover:bg-red-900 text-red-200 border border-red-700/50 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              title="Reset everything to factory defaults"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Defaults</span>
            </button>

            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Horizontal Navigation Tabs (Touch Swipe Enabled) */}
        <div
          className="max-w-[1400px] mx-auto px-3 sm:px-6 overflow-x-auto scrollbar-none flex items-center gap-1.5 py-2 border-t border-white/10 text-xs"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {[
            { id: 'overview', label: 'Overview & Emergency', icon: Activity },
            { id: 'identity', label: 'Identity & Top Bar', icon: Globe },
            { id: 'hero', label: 'Hero & Highlights', icon: Layers },
            { id: 'leadership', label: 'Leadership Messages', icon: Users },
            { id: 'announcements', label: 'Announcements & Circulars', icon: Bell },
            { id: 'departments', label: 'Departments & Labs', icon: Building2 },
            { id: 'administration', label: 'University Officers', icon: Award },
            { id: 'welfare', label: 'Student Welfare (12 Units)', icon: GraduationCap },
            { id: 'galleries', label: 'Photo & Video Gallery', icon: ImageIcon },
            { id: 'documents', label: 'Official Documents & SSRs', icon: FileCheck },
            { id: 'about', label: 'About College & History', icon: FileText },
            { id: 'enquiries', label: `Student Applications (${enquiries.length})`, icon: Inbox },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  backgroundColor: isActive ? '#f5c84c' : 'rgba(255, 255, 255, 0.05)',
                  color: isActive ? '#06101e' : '#ffffff',
                  border: isActive ? '1.5px solid #d4a72c' : '1px solid rgba(255, 255, 255, 0.12)',
                  boxShadow: isActive ? '0 2px 10px rgba(245, 200, 76, 0.4)' : 'none',
                }}
                className={`px-3 py-1.5 rounded-lg font-extrabold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'scale-[1.02]'
                    : 'hover:text-white hover:bg-white/15'
                }`}
              >
                <Icon
                  className="w-3.5 h-3.5 flex-shrink-0"
                  style={{ color: isActive ? '#06101e' : '#f5c84c' }}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Tab Content */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
        {cloudSyncError && (
          <div className="mb-5 p-3.5 bg-red-50 border border-red-300 text-red-900 rounded-xl text-xs font-semibold flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span>
              <strong>Cloud Database Sync Warning:</strong> {cloudSyncError}. Changes are cached locally; ensure you are signed in with an authorized administrator account.
            </span>
          </div>
        )}
        {/* ─────────────────────────────────────────────────────────────
            TAB 1: OVERVIEW & SYSTEM CONTROLS
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Emergency Broadcast Control */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 flex-shrink-0">
                    <Radio className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-heading font-bold text-base text-slate-900">
                        Emergency Alert / Counseling Broadcast Banner
                      </h3>
                      <span className="badge badge-navy text-[10px] py-0.5 px-2 font-bold inline-flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Live Cloud Sync
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Displays a high-visibility urgent banner at the top of every public page.
                    </p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(siteSettings.emergencyBannerActive)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      notifySave(
                        updateSiteSettings({ emergencyBannerActive: checked }),
                        `Emergency alert banner ${checked ? 'activated' : 'deactivated'} in realtime cloud!`
                      );
                    }}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0b1a2e]"></div>
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Broadcast Alert Message
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={broadcastMessage}
                    onChange={(e) => setBroadcastMessage(e.target.value)}
                    placeholder="e.g. AP EAPCET Counseling 2025: Verification scheduled..."
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-[#0b1a2e] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!broadcastMessage.trim()) {
                        triggerToast('⚠️ Please enter a broadcast alert message before saving.');
                        return;
                      }
                      notifySave(
                        updateSiteSettings({ emergencyBannerText: broadcastMessage.trim() }),
                        'Broadcast Alert Message updated in Firebase cloud database!'
                      );
                    }}
                    className="btn btn-navy text-xs font-bold px-4 py-2.5 flex items-center justify-center gap-1.5 flex-shrink-0"
                  >
                    <Save className="w-4 h-4 text-[#ecc75f]" />
                    <span>Save Broadcast Message</span>
                  </button>
                </div>
              </div>

              {/* Maintenance Mode Toggle */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                    <span>Scheduled Maintenance Mode</span>
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Displays an administrative maintenance notice to visitors without blocking site exploration.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(siteSettings.maintenanceMode)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      notifySave(
                        updateSiteSettings({ maintenanceMode: checked }),
                        `Maintenance mode ${checked ? 'enabled' : 'disabled'} in realtime cloud!`
                      );
                    }}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-700"></div>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 2: IDENTITY & TOP BAR (Controls Image 1, 2, 3, 4)
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'identity' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="font-heading font-bold text-lg text-slate-900">
                College Identity & Header Bars Control
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Customize college names, official domains, working hours, and toggle top utility bars.
              </p>
            </div>

            {/* Toggle Bars */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
              {/* Toggle 1: Top Utility Bar */}
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs sm:text-sm text-slate-900 block">
                        Show Top Utility Bar
                      </span>
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        identityForm.showTopUtilityBar
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-slate-100 text-slate-500'
                      }`}>
                        {identityForm.showTopUtilityBar ? 'ACTIVE' : 'HIDDEN'}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 block mt-1 leading-snug">
                      Dark navy utility strip with official domain (caebpt.ac.in), phone, timings & admin link.
                    </span>
                  </div>

                  {/* Bulletproof Accessible Switch Button */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(identityForm.showTopUtilityBar)}
                    onClick={() => {
                      const nextVal = !identityForm.showTopUtilityBar;
                      setIdentityForm((prev) => ({ ...prev, showTopUtilityBar: nextVal }));
                      updateSiteSettings({ showTopUtilityBar: nextVal });
                      updateGeneralDetails({
                        headerSettings: {
                          ...(currentStructure?.headerSettings || {}),
                          showTopUtilityBar: nextVal,
                          showUniversityBanner: Boolean(identityForm.showUniversityBanner)
                        }
                      });
                      triggerToast(nextVal ? '✅ Top Utility Bar activated on live website!' : 'Top Utility Bar hidden from live website.');
                    }}
                    className={`relative inline-flex h-7 w-12 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none shadow-xs ${
                      identityForm.showTopUtilityBar ? 'bg-emerald-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                        identityForm.showTopUtilityBar ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Live Mini Preview inside Admin Card */}
                {identityForm.showTopUtilityBar && (
                  <div className="p-2.5 bg-[#0b1a2e] rounded-lg text-slate-300 text-[10.5px] border border-white/10 flex items-center justify-between gap-2 overflow-x-auto">
                    <span className="text-[#f5c84c] font-bold truncate">🌐 Domain: {identityForm.domain}</span>
                    <span className="text-slate-400 hidden sm:inline">•</span>
                    <span className="text-slate-300 truncate">{identityForm.topBarTimings}</span>
                    <span className="px-1.5 py-0.5 rounded bg-[#d4a72c] text-[#06101e] font-extrabold text-[9px]">Live</span>
                  </div>
                )}
              </div>

              {/* Toggle 2: ANGRAU University Apex Banner */}
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs sm:text-sm text-slate-900 block">
                        Show ANGRAU Apex Banner
                      </span>
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        identityForm.showUniversityBanner
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-slate-100 text-slate-500'
                      }`}>
                        {identityForm.showUniversityBanner ? 'ACTIVE' : 'HIDDEN'}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 block mt-1 leading-snug">
                      Gold apex affiliation banner linking to Acharya N.G. Ranga Agricultural University.
                    </span>
                  </div>

                  {/* Bulletproof Accessible Switch Button */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(identityForm.showUniversityBanner)}
                    onClick={() => {
                      const nextVal = !identityForm.showUniversityBanner;
                      setIdentityForm((prev) => ({ ...prev, showUniversityBanner: nextVal }));
                      updateSiteSettings({ showUniversityBanner: nextVal });
                      updateGeneralDetails({
                        headerSettings: {
                          ...(currentStructure?.headerSettings || {}),
                          showTopUtilityBar: Boolean(identityForm.showTopUtilityBar),
                          showUniversityBanner: nextVal
                        }
                      });
                      triggerToast(nextVal ? '✅ ANGRAU Apex Banner activated on live website!' : 'ANGRAU Apex Banner hidden from live website.');
                    }}
                    className={`relative inline-flex h-7 w-12 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none shadow-xs ${
                      identityForm.showUniversityBanner ? 'bg-[#d4a72c]' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                        identityForm.showUniversityBanner ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Live Mini Preview inside Admin Card */}
                {identityForm.showUniversityBanner && (
                  <div className="p-2.5 bg-gradient-to-r from-[#855e09] via-[#d4a72c] to-[#855e09] rounded-lg text-[#06101e] text-[10.5px] font-bold border border-[#b88e22] flex items-center justify-between gap-2 overflow-x-auto">
                    <span className="truncate">🏛️ Acharya N.G. Ranga Agricultural University (ANGRAU)</span>
                    <span className="px-1.5 py-0.5 rounded bg-[#06101e] text-[#f5c84c] text-[9px] font-extrabold flex-shrink-0">Apex Banner</span>
                  </div>
                )}
              </div>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  College Full Name (Shown in Brand Header)
                </label>
                <input
                  type="text"
                  value={identityForm.collegeFullName}
                  onChange={(e) => setIdentityForm({ ...identityForm, collegeFullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-[#0b1a2e]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  College Short Name / Sticky Logo Acronym
                </label>
                <input
                  type="text"
                  value={identityForm.collegeShortName}
                  onChange={(e) => setIdentityForm({ ...identityForm, collegeShortName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-[#0b1a2e]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Official Domain (caebpt.ac.in)
                </label>
                <input
                  type="text"
                  value={identityForm.domain}
                  onChange={(e) => setIdentityForm({ ...identityForm, domain: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-[#0b1a2e]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Established Year (Estd. 1983)
                </label>
                <input
                  type="text"
                  value={identityForm.estd}
                  onChange={(e) => setIdentityForm({ ...identityForm, estd: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-[#0b1a2e]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contact Phone Number
                </label>
                <input
                  type="text"
                  value={identityForm.topBarPhone}
                  onChange={(e) => setIdentityForm({ ...identityForm, topBarPhone: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-[#0b1a2e]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Campus Timings / Working Hours
                </label>
                <input
                  type="text"
                  value={identityForm.topBarTimings}
                  onChange={(e) => setIdentityForm({ ...identityForm, topBarTimings: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-[#0b1a2e]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Official ANGRAU University Portal URL
                </label>
                <input
                  type="url"
                  value={identityForm.angrauUrl}
                  onChange={(e) => setIdentityForm({ ...identityForm, angrauUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-[#0b1a2e]"
                />
              </div>
            </div>

            <button
              onClick={() => {
                const p1 = updateGeneralDetails({
                  collegeFullName: identityForm.collegeFullName || "COLLEGE OF AGRICULTURAL ENGINEERING",
                  collegeShortName: identityForm.collegeShortName || "CAE Bapatla",
                  domain: identityForm.domain || "caebpt.ac.in",
                  estd: identityForm.estd || "1983",
                  angrauUrl: sanitizeUrl(identityForm.angrauUrl, { fallback: "https://angrau.ac.in" }),
                  headerSettings: {
                    showTopUtilityBar: Boolean(identityForm.showTopUtilityBar),
                    showUniversityBanner: Boolean(identityForm.showUniversityBanner)
                  }
                });
                const p2 = updateSiteSettings({
                  showTopUtilityBar: Boolean(identityForm.showTopUtilityBar),
                  showUniversityBanner: Boolean(identityForm.showUniversityBanner),
                  topBarPhone: identityForm.topBarPhone || "+91 8643 224025",
                  topBarTimings: identityForm.topBarTimings || "Mon - Sat: 9:00 AM - 5:00 PM"
                });
                notifySave(
                  Promise.all([p1, p2]).then(([r1, r2]) => (r1?.ok === false ? r1 : r2)),
                  'Identity & Header settings saved successfully!'
                );
              }}
              className="btn btn-navy text-xs font-bold px-5 py-2.5 flex items-center gap-2"
            >
              <Save className="w-4 h-4 text-[#f5c84c]" />
              <span>Save Identity & Header Settings</span>
            </button>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 3: HERO SECTION
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'hero' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="font-heading font-bold text-lg text-slate-900">
                Hero Section & Campus Visuals
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Customize the main banner, hero headline, campus image, and institutional stats.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Hero Top Badge Text
                </label>
                <input
                  type="text"
                  value={heroForm.badge || "ESTD. 1983 • Constituent of ANGRAU • Bapatla"}
                  onChange={(e) => setHeroForm({ ...heroForm, badge: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-[#0b1a2e]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Title Prefix
                </label>
                <input
                  type="text"
                  value={heroForm.titleMain || "Excellence in"}
                  onChange={(e) => setHeroForm({ ...heroForm, titleMain: e.target.value })}
                  placeholder="e.g. Excellence in"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-[#0b1a2e]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#b88e22] mb-1">
                  Title Accent (Gold Highlight)
                </label>
                <input
                  type="text"
                  value={heroForm.titleAccent || "Agricultural Engineering"}
                  onChange={(e) => setHeroForm({ ...heroForm, titleAccent: e.target.value })}
                  placeholder="e.g. Agricultural Engineering"
                  className="w-full px-3.5 py-2.5 bg-amber-50/50 border border-[#d4a72c] rounded-xl text-xs sm:text-sm text-slate-900 font-bold focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Title Suffix
                </label>
                <input
                  type="text"
                  value={heroForm.titleSuffix || "& Technology"}
                  onChange={(e) => setHeroForm({ ...heroForm, titleSuffix: e.target.value })}
                  placeholder="e.g. & Technology"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-[#0b1a2e]"
                />
              </div>

              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Intro Subtitle / Overview Paragraph
                </label>
                <textarea
                  rows={2}
                  value={heroForm.intro || ""}
                  onChange={(e) => setHeroForm({ ...heroForm, intro: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-[#0b1a2e]"
                />
              </div>

              {/* Hero Background Media Controls: Image or Video */}
              <div className="md:col-span-3 p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Hero Background Media Type
                    </label>
                    <p className="text-[11px] text-slate-500">
                      Choose whether the homepage hero displays a high-resolution campus photo or a background video.
                    </p>
                  </div>
                  
                  {/* Media Mode Toggle Pills */}
                  <div className="flex gap-1.5 bg-slate-200 p-1 rounded-xl text-xs border border-slate-300">
                    <button
                      type="button"
                      onClick={() => setHeroForm({ ...heroForm, mediaType: 'image' })}
                      style={{
                        backgroundColor: heroForm.mediaType === 'image' ? '#0b1a2e' : 'transparent',
                        color: heroForm.mediaType === 'image' ? '#ffffff' : '#0f172a',
                      }}
                      className="px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Campus Image</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroForm({ ...heroForm, mediaType: 'video' })}
                      style={{
                        backgroundColor: heroForm.mediaType === 'video' ? '#0b1a2e' : 'transparent',
                        color: heroForm.mediaType === 'video' ? '#ffffff' : '#0f172a',
                      }}
                      className="px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Background Video</span>
                    </button>
                  </div>
                </div>

                {heroForm.mediaType === 'video' ? (
                  <div className="space-y-3 pt-2 border-t border-slate-200">
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Campus Background Video (Local MP4/WebM path or Direct URL)
                      </label>
                      <input
                        type="text"
                        value={heroForm.bgVideo}
                        onChange={(e) => setHeroForm({ ...heroForm, bgVideo: e.target.value })}
                        placeholder="/videos/campus_drone.mp4 or https://..."
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-[#0b1a2e]"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 pt-2 border-t border-slate-200">
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Official Campus Background Photograph
                      </label>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <input
                          type="text"
                          value={heroForm.bgImage || "/images/campus_hero.jpg"}
                          onChange={(e) => setHeroForm({ ...heroForm, bgImage: e.target.value })}
                          placeholder="/images/campus_hero.jpg or image URL"
                          className="flex-1 px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-[#0b1a2e]"
                        />
                        <label className="px-4 py-2.5 bg-[#0b1a2e] hover:bg-[#153258] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-all whitespace-nowrap">
                          <Upload className="w-4 h-4 text-[#f5c84c]" />
                          <span>{imageUploading ? 'Uploading...' : 'Upload Photo from Laptop'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={imageUploading}
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              e.target.value = '';
                              if (f) uploadImageFile(f, (url) => setHeroForm((prev) => ({ ...prev, bgImage: url })));
                            }}
                            className="hidden"
                          />
                        </label>
                        <div className="w-20 h-12 rounded-lg overflow-hidden border border-slate-200 flex-shrink-0 bg-slate-100 shadow-xs">
                          <img src={heroForm.bgImage || "/images/campus_hero.jpg"} alt="Hero Preview" className="w-full h-full object-cover" />
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1.5">
                        💡 Active Image: <code className="bg-slate-100 px-1 py-0.5 rounded text-navy-900 font-bold">{heroForm.bgImage || '/images/campus_hero.jpg'}</code> (Official Dr. NTR College campus facade).
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* 4 Official Institutional Highlight Stat Cards */}
              <div className="md:col-span-3 pt-2">
                <span className="font-bold text-xs text-slate-900 uppercase tracking-wider block mb-3">
                  Institutional Highlight Cards (4 Main Stats on Homepage)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {(heroForm.highlights || [
                    { count: "6", label: "Core Academic Departments", note: "Specialized Disciplines" },
                    { count: "1,415", label: "Total Graduates", note: "Graduated Agro-Engineers" },
                    { count: "25", label: "Campus Green Acreage", note: "9.51 Hectares on NH-216" },
                    { count: "2026–31", label: "ICAR Accreditation", note: "NAEAB Grade 'A' (3.01)" }
                  ]).map((stat, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Card #{idx + 1}</span>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Stat Number</label>
                        <input
                          type="text"
                          value={stat.count}
                          onChange={(e) => {
                            const newHighlights = [...(heroForm.highlights || [])];
                            newHighlights[idx] = { ...newHighlights[idx], count: e.target.value };
                            setHeroForm({ ...heroForm, highlights: newHighlights });
                          }}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-[#0b1a2e]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Stat Title / Label</label>
                        <input
                          type="text"
                          value={stat.label}
                          onChange={(e) => {
                            const newHighlights = [...(heroForm.highlights || [])];
                            newHighlights[idx] = { ...newHighlights[idx], label: e.target.value };
                            setHeroForm({ ...heroForm, highlights: newHighlights });
                          }}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Subtitle / Note</label>
                        <input
                          type="text"
                          value={stat.note}
                          onChange={(e) => {
                            const newHighlights = [...(heroForm.highlights || [])];
                            newHighlights[idx] = { ...newHighlights[idx], note: e.target.value };
                            setHeroForm({ ...heroForm, highlights: newHighlights });
                          }}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-[11px] text-slate-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                notifySave(
                  updateHero({
                    ...heroForm,
                    headline: `${heroForm.titleMain || ''} ${heroForm.titleAccent || ''} ${heroForm.titleSuffix || ''}`.trim(),
                    subtitle: heroForm.intro,
                    badgeText: heroForm.badge
                  }),
                  'Hero Section updated on Home page!'
                );
              }}
              className="btn btn-navy text-xs font-bold px-5 py-2.5 flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <Save className="w-4 h-4 text-[#f5c84c]" />
              <span>Save Hero Section</span>
            </button>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 4: LEADERSHIP MESSAGES
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'leadership' && (
          <div className="space-y-6">
            {/* Dean's Message */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-heading font-bold text-base text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-[#b88e22]" />
                <span>Dean of Agricultural Engineering Message</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Dean's Full Name *</label>
                  <input
                    type="text"
                    value={deanForm.name}
                    onChange={(e) => setDeanForm({ ...deanForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Official Role / Designation</label>
                  <input
                    type="text"
                    value={deanForm.role}
                    onChange={(e) => setDeanForm({ ...deanForm, role: e.target.value })}
                    placeholder="Dean of Agricultural Engineering & Technology (ANGRAU)"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Section Card Heading</label>
                  <input
                    type="text"
                    value={deanForm.title}
                    onChange={(e) => setDeanForm({ ...deanForm, title: e.target.value })}
                    placeholder="Message from the Dean"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Dean Official Photo</label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={deanForm.photo}
                      onChange={(e) => setDeanForm({ ...deanForm, photo: e.target.value })}
                      placeholder="/images/administration/... or URL"
                      className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900"
                    />
                    <label className="px-3.5 py-2.5 bg-[#0b1a2e] hover:bg-[#153258] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-all whitespace-nowrap">
                      <Upload className="w-3.5 h-3.5 text-[#f5c84c]" />
                      <span>{imageUploading ? 'Uploading...' : 'Upload Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={imageUploading}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          if (f) uploadImageFile(f, (url) => setDeanForm((prev) => ({ ...prev, photo: url })));
                        }}
                        className="hidden"
                      />
                    </label>
                    <div className="w-12 h-12 rounded-full overflow-hidden border border-slate-200 flex-shrink-0 bg-slate-100 shadow-2xs">
                      <img src={deanForm.photo} alt="Dean Preview" className="w-full h-full object-cover" />
                    </div>
                  </div>
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Key Quote / Excerpt (Optional)</label>
                  <input
                    type="text"
                    value={deanForm.excerpt}
                    onChange={(e) => setDeanForm({ ...deanForm, excerpt: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Official Address / Message * (Separate paragraphs with a blank line)</label>
                  <textarea
                    rows={6}
                    value={deanForm.message}
                    onChange={(e) => setDeanForm({ ...deanForm, message: e.target.value })}
                    placeholder="Enter Dean's full address..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 leading-relaxed font-sans"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!deanForm.name.trim() || !deanForm.message.trim()) {
                    triggerToast("⚠️ Please enter both the Dean's name and message body.");
                    return;
                  }
                  const contentParagraphs = deanForm.message.split('\n\n').map((p) => p.trim()).filter(Boolean);
                  const syncPromise = updateLeadershipMessage('dean', {
                    ...deanForm,
                    designation: deanForm.role,
                    content: contentParagraphs
                  });
                  notifySave(syncPromise, "Dean's message updated and published!");
                }}
                className="btn btn-navy text-xs font-bold px-4 py-2 flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5 text-[#f5c84c]" />
                <span>Save Dean's Details</span>
              </button>
            </div>

            {/* Associate Dean's Message */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-heading font-bold text-base text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-[#b88e22]" />
                <span>Associate Dean (Head of College) Message</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Associate Dean Name *</label>
                  <input
                    type="text"
                    value={assocDeanForm.name}
                    onChange={(e) => setAssocDeanForm({ ...assocDeanForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Official Role / Designation</label>
                  <input
                    type="text"
                    value={assocDeanForm.role}
                    onChange={(e) => setAssocDeanForm({ ...assocDeanForm, role: e.target.value })}
                    placeholder="Associate Dean, CAE Bapatla"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Section Card Heading</label>
                  <input
                    type="text"
                    value={assocDeanForm.title}
                    onChange={(e) => setAssocDeanForm({ ...assocDeanForm, title: e.target.value })}
                    placeholder="Message from the Associate Dean"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Associate Dean Official Photo</label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={assocDeanForm.photo}
                      onChange={(e) => setAssocDeanForm({ ...assocDeanForm, photo: e.target.value })}
                      placeholder="/images/administration/... or URL"
                      className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900"
                    />
                    <label className="px-3.5 py-2.5 bg-[#0b1a2e] hover:bg-[#153258] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-all whitespace-nowrap">
                      <Upload className="w-3.5 h-3.5 text-[#f5c84c]" />
                      <span>{imageUploading ? 'Uploading...' : 'Upload Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={imageUploading}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          if (f) uploadImageFile(f, (url) => setAssocDeanForm((prev) => ({ ...prev, photo: url })));
                        }}
                        className="hidden"
                      />
                    </label>
                    <div className="w-12 h-12 rounded-full overflow-hidden border border-slate-200 flex-shrink-0 bg-slate-100 shadow-2xs">
                      <img src={assocDeanForm.photo} alt="Associate Dean Preview" className="w-full h-full object-cover" />
                    </div>
                  </div>
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Key Quote / Excerpt (Optional)</label>
                  <input
                    type="text"
                    value={assocDeanForm.excerpt}
                    onChange={(e) => setAssocDeanForm({ ...assocDeanForm, excerpt: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Official Address / Message * (Separate paragraphs with a blank line)</label>
                  <textarea
                    rows={6}
                    value={assocDeanForm.message}
                    onChange={(e) => setAssocDeanForm({ ...assocDeanForm, message: e.target.value })}
                    placeholder="Enter Associate Dean's full address..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 leading-relaxed font-sans"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!assocDeanForm.name.trim() || !assocDeanForm.message.trim()) {
                    triggerToast("⚠️ Please enter both the Associate Dean's name and message body.");
                    return;
                  }
                  const contentParagraphs = assocDeanForm.message.split('\n\n').map((p) => p.trim()).filter(Boolean);
                  const syncPromise = updateLeadershipMessage('associateDean', {
                    ...assocDeanForm,
                    designation: assocDeanForm.role,
                    content: contentParagraphs
                  });
                  notifySave(syncPromise, "Associate Dean's message updated and published!");
                }}
                className="btn btn-navy text-xs font-bold px-4 py-2 flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5 text-[#f5c84c]" />
                <span>Save Associate Dean's Details</span>
              </button>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 5: ANNOUNCEMENTS & CIRCULARS
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'announcements' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-heading font-bold text-lg text-slate-900">
                    Announcements, Recruitment, Tenders & Circulars
                  </h3>
                  <p className="text-xs text-slate-500">
                    Create, edit, publish, search, and manage official notices across Homepage, Ticker, and Notices archive.
                  </p>
                </div>

                {/* Subcategory Picker with Live Counts */}
                <div className="flex flex-wrap gap-1.5 bg-slate-200 p-1.5 rounded-xl text-xs border border-slate-300">
                  {[
                    { id: 'newsEvents', label: 'News & Events' },
                    { id: 'recruitment', label: 'Recruitment' },
                    { id: 'tenders', label: 'Tenders' },
                    { id: 'circulars', label: 'Circulars' },
                  ].map((sub) => {
                    const isSelected = selectedAnnouncementType === sub.id;
                    const count = (currentStructure.announcements?.[sub.id] || []).length;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          setSelectedAnnouncementType(sub.id);
                          setEditingAnnouncementId(null);
                          setAnnouncementError('');
                          setNewAnnouncement(makeBlankAnnouncement(sub.id));
                        }}
                        style={{
                          backgroundColor: isSelected ? '#0b1a2e' : 'transparent',
                          color: isSelected ? '#ffffff' : '#0f172a',
                        }}
                        className={`px-3 py-1.5 rounded-lg font-extrabold transition-all cursor-pointer ${
                          isSelected
                            ? 'shadow-xs'
                            : 'hover:text-[#0b1a2e] hover:bg-slate-300/60'
                        }`}
                      >
                        {sub.label} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Add / Edit Announcement & Circular Form */}
              <div className={`p-4 rounded-xl border space-y-3 ${editingAnnouncementId ? 'bg-amber-50/70 border-[#d4a72c]' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-bold text-xs text-slate-900 uppercase tracking-wider block">
                    {editingAnnouncementId
                      ? `Editing Item in ${selectedAnnouncementType.toUpperCase()}`
                      : `Add New Item to ${selectedAnnouncementType.toUpperCase()}`}
                  </span>
                  {editingAnnouncementId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAnnouncementId(null);
                        setAnnouncementError('');
                        setNewAnnouncement(makeBlankAnnouncement(selectedAnnouncementType));
                      }}
                      className="text-xs font-bold text-slate-700 hover:text-slate-950 bg-white border border-slate-300 px-2.5 py-1 rounded-lg cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                {announcementError && (
                  <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                    <span>{announcementError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Title / Notification *</label>
                    <input
                      type="text"
                      value={newAnnouncement.title}
                      onChange={(e) => {
                        setAnnouncementError('');
                        setNewAnnouncement({ ...newAnnouncement, title: e.target.value });
                      }}
                      placeholder="e.g. Academic Calendar & Examination Schedule Circular..."
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Published Date</label>
                    <input
                      type="text"
                      value={newAnnouncement.date}
                      onChange={(e) => setNewAnnouncement({ ...newAnnouncement, date: e.target.value })}
                      placeholder="YYYY-MM-DD or Month DD, YYYY"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Public Category</label>
                    <select
                      value={newAnnouncement.category}
                      onChange={(e) => setNewAnnouncement({ ...newAnnouncement, category: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold"
                    >
                      <option value="Academic">Academic</option>
                      <option value="Examinations">Examinations</option>
                      <option value="Admissions">Admissions</option>
                      <option value="Events">Events</option>
                      <option value="News">News</option>
                      <option value="Recruitment">Recruitment</option>
                      <option value="Tenders">Tenders</option>
                    </select>
                  </div>

                  {selectedAnnouncementType === 'circulars' && (
                    <>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Issuing Authority</label>
                        <input
                          type="text"
                          value={newAnnouncement.issuingAuthority}
                          onChange={(e) => setNewAnnouncement({ ...newAnnouncement, issuingAuthority: e.target.value })}
                          placeholder="e.g. Office of the Associate Dean / OAM"
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Circular Ref No.</label>
                        <input
                          type="text"
                          value={newAnnouncement.refNo}
                          onChange={(e) => setNewAnnouncement({ ...newAnnouncement, refNo: e.target.value })}
                          placeholder="e.g. CAEBPT/CIR/2026/12"
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                    </>
                  )}

                  {selectedAnnouncementType === 'recruitment' && (
                    <>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Department</label>
                        <input
                          type="text"
                          value={newAnnouncement.dept}
                          onChange={(e) => setNewAnnouncement({ ...newAnnouncement, dept: e.target.value })}
                          placeholder="e.g. FMPE / SWCE"
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Application Deadline</label>
                        <input
                          type="text"
                          value={newAnnouncement.deadline}
                          onChange={(e) => setNewAnnouncement({ ...newAnnouncement, deadline: e.target.value })}
                          placeholder="e.g. 15-Dec-2026"
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                    </>
                  )}

                  {selectedAnnouncementType === 'tenders' && (
                    <>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Tender Ref No.</label>
                        <input
                          type="text"
                          value={newAnnouncement.refNo}
                          onChange={(e) => setNewAnnouncement({ ...newAnnouncement, refNo: e.target.value })}
                          placeholder="e.g. CAE/TNDR/2026/08"
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Submission Deadline</label>
                        <input
                          type="text"
                          value={newAnnouncement.deadline}
                          onChange={(e) => setNewAnnouncement({ ...newAnnouncement, deadline: e.target.value })}
                          placeholder="e.g. 20-Dec-2026, 4:00 PM"
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                    </>
                  )}

                  {selectedAnnouncementType === 'newsEvents' && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Reference No. (Optional)</label>
                      <input
                        type="text"
                        value={newAnnouncement.refNo}
                        onChange={(e) => setNewAnnouncement({ ...newAnnouncement, refNo: e.target.value })}
                        placeholder="e.g. CAE/EVT/2026/01"
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">PDF Attachment File Name</label>
                    <input
                      type="text"
                      value={newAnnouncement.pdfName}
                      onChange={(e) => setNewAnnouncement({ ...newAnnouncement, pdfName: e.target.value })}
                      placeholder="e.g. Notification_Circular.pdf"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Attachment PDF URL or Upload PDF (Optional)</label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={newAnnouncement.fileUrl}
                        onChange={(e) => setNewAnnouncement({ ...newAnnouncement, fileUrl: e.target.value })}
                        placeholder="/documents/... or https://..."
                        className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                      />
                      <label className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${announcementPdfUploading ? 'bg-slate-200 text-slate-600' : 'bg-[#0b1a2e] text-white hover:bg-[#153258]'}`}>
                        <Upload className="w-3.5 h-3.5 text-[#f5c84c]" />
                        <span>{announcementPdfUploading ? 'Uploading...' : 'Upload PDF'}</span>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          disabled={announcementPdfUploading}
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            if (!f) return;
                            const validation = validateUploadFile(f, {
                              allowedMimes: ALLOWED_DOC_MIME_TYPES,
                              allowedExtensions: ALLOWED_DOC_EXTENSIONS,
                              maxSizeBytes: 25 * 1024 * 1024
                            });
                            if (!validation.valid) {
                              setAnnouncementError(validation.error);
                              return;
                            }
                            setAnnouncementPdfUploading(true);
                            try {
                              const url = await uploadFileToStorage(f, `announcements/${Date.now()}_${validation.safeName}`);
                              setNewAnnouncement((prev) => ({
                                ...prev,
                                fileUrl: url,
                                pdfName: validation.safeName
                              }));
                              triggerToast(`PDF "${validation.safeName}" attached!`);
                            } catch (err) {
                              setAnnouncementError(`PDF upload failed: ${err.message}`);
                            } finally {
                              setAnnouncementPdfUploading(false);
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex items-end pb-1">
                    <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-800 bg-white px-3 py-2 rounded-lg border border-slate-300 w-full">
                      <input
                        type="checkbox"
                        checked={Boolean(newAnnouncement.isNew)}
                        onChange={(e) => setNewAnnouncement({ ...newAnnouncement, isNew: e.target.checked })}
                        className="rounded border-slate-300"
                      />
                      <span>Mark with "NEW" badge</span>
                    </label>
                  </div>

                  <div className="md:col-span-3">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Summary / Official Details *</label>
                    <textarea
                      rows={2}
                      value={newAnnouncement.description}
                      onChange={(e) => {
                        setAnnouncementError('');
                        setNewAnnouncement({ ...newAnnouncement, description: e.target.value });
                      }}
                      placeholder="Brief summary of the notice, circular, recruitment, or tender..."
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      if (!newAnnouncement.title.trim()) {
                        setAnnouncementError('Please provide a Title / Notification before publishing.');
                        return;
                      }
                      if (newAnnouncement.fileUrl && newAnnouncement.fileUrl.trim()) {
                        const safeFile = sanitizeUrl(newAnnouncement.fileUrl, { allowDataPdf: true, fallback: '' });
                        if (!safeFile) {
                          setAnnouncementError('Please enter a valid http(s):// or / relative attachment URL.');
                          return;
                        }
                      }
                      const payload = {
                        title: newAnnouncement.title.trim(),
                        date: newAnnouncement.date.trim() || new Date().toISOString().split('T')[0],
                        category: newAnnouncement.category || defaultCategoryForType[selectedAnnouncementType],
                        description: newAnnouncement.description.trim(),
                        summary: newAnnouncement.description.trim() || newAnnouncement.title.trim(),
                        content: newAnnouncement.description.trim() || newAnnouncement.title.trim(),
                        pdfName: newAnnouncement.pdfName.trim() || 'Official_Notice.pdf',
                        docName: newAnnouncement.pdfName.trim() || 'Official_Notice.pdf',
                        attachmentName: newAnnouncement.pdfName.trim() || 'Official_Notice.pdf',
                        fileUrl: newAnnouncement.fileUrl ? sanitizeUrl(newAnnouncement.fileUrl, { allowDataPdf: true, fallback: '' }) : '',
                        deadline: newAnnouncement.deadline.trim(),
                        refNo: newAnnouncement.refNo.trim(),
                        dept: newAnnouncement.dept.trim(),
                        department: newAnnouncement.dept.trim(),
                        issuingAuthority: newAnnouncement.issuingAuthority.trim() || 'Office of the Associate Dean',
                        isNew: Boolean(newAnnouncement.isNew)
                      };

                      if (editingAnnouncementId) {
                        const syncPromise = updateAnnouncement(selectedAnnouncementType, editingAnnouncementId, payload);
                        setEditingAnnouncementId(null);
                        setNewAnnouncement(makeBlankAnnouncement(selectedAnnouncementType));
                        notifySave(syncPromise, `Updated "${payload.title}" and synced to live portal!`);
                      } else {
                        const { syncPromise } = addAnnouncement(selectedAnnouncementType, payload);
                        setNewAnnouncement(makeBlankAnnouncement(selectedAnnouncementType));
                        notifySave(syncPromise, `Published "${payload.title}" to live portal!`);
                      }
                    }}
                    className="btn btn-navy text-xs font-bold px-4 py-2 flex items-center gap-1.5 cursor-pointer"
                  >
                    {editingAnnouncementId ? <Save className="w-4 h-4 text-[#f5c84c]" /> : <Plus className="w-4 h-4 text-[#f5c84c]" />}
                    <span>{editingAnnouncementId ? 'Save Changes' : 'Publish Announcement'}</span>
                  </button>

                  {editingAnnouncementId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAnnouncementId(null);
                        setAnnouncementError('');
                        setNewAnnouncement(makeBlankAnnouncement(selectedAnnouncementType));
                      }}
                      className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              {/* Search Filter Bar for Published Items */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={announcementSearch}
                    onChange={(e) => setAnnouncementSearch(e.target.value)}
                    placeholder={`Search ${selectedAnnouncementType} by title, ref no, date...`}
                    className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:bg-white focus:border-[#0b1a2e] focus:outline-none"
                  />
                  {announcementSearch && (
                    <button
                      type="button"
                      onClick={() => setAnnouncementSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      aria-label="Clear announcement search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Existing Announcements Table */}
              {(() => {
                const rawList = currentStructure.announcements?.[selectedAnnouncementType] || [];
                const q = announcementSearch.trim().toLowerCase();
                const filteredList = q
                  ? rawList.filter((item) =>
                      `${item.title || ''} ${item.summary || ''} ${item.refNo || ''} ${item.date || ''} ${item.issuingAuthority || ''} ${item.department || ''}`
                        .toLowerCase()
                        .includes(q)
                    )
                  : rawList;

                return (
                  <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-xs">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-[#0b1a2e] text-white">
                        <tr className="border-b border-[#1b3459] text-white font-extrabold uppercase tracking-wider text-[11px]">
                          <th className="py-3 px-4 text-white">Date</th>
                          <th className="py-3 px-4 text-white">Title / Notice</th>
                          <th className="py-3 px-4 text-white">Details / Attachment</th>
                          <th className="py-3 px-4 text-right text-white">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {filteredList.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="py-8 text-center text-slate-500 font-medium">
                              {q ? `No matching entries found for "${announcementSearch}".` : `No items currently listed under ${selectedAnnouncementType}.`}
                            </td>
                          </tr>
                        ) : (
                          filteredList.map((item) => (
                            <tr key={item.id} className={`transition-colors ${editingAnnouncementId === item.id ? 'bg-amber-50/70' : 'hover:bg-slate-50'}`}>
                              <td className="py-3 px-4 text-slate-600 font-medium whitespace-nowrap">
                                <div>{item.date}</div>
                                {item.isNew && <span className="badge badge-new text-[9px] py-0 px-1 mt-1">NEW</span>}
                              </td>
                              <td className="py-3 px-4">
                                <div className="font-bold text-slate-900">{item.title}</div>
                                <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{item.summary}</div>
                              </td>
                              <td className="py-3 px-4 text-slate-600 font-medium">
                                <div>{item.docName || item.pdfName || item.deadline || item.refNo || '—'}</div>
                                {(item.issuingAuthority || item.refNo) && (
                                  <div className="text-[10.5px] text-slate-400">
                                    {[item.refNo, item.issuingAuthority].filter(Boolean).join(' • ')}
                                  </div>
                                )}
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingAnnouncementId(item.id);
                                      setAnnouncementError('');
                                      setNewAnnouncement({
                                        title: item.title || '',
                                        date: item.date || new Date().toISOString().split('T')[0],
                                        category: item.category || defaultCategoryForType[selectedAnnouncementType],
                                        description: item.summary || item.description || '',
                                        pdfName: item.docName || item.pdfName || 'Official_Notice.pdf',
                                        fileUrl: item.fileUrl || '',
                                        deadline: item.deadline || '',
                                        refNo: item.refNo || '',
                                        dept: item.department || item.dept || 'FMPE',
                                        issuingAuthority: item.issuingAuthority || 'Office of the Associate Dean',
                                        isNew: Boolean(item.isNew)
                                      });
                                    }}
                                    className="p-1.5 rounded-lg text-[#0b1a2e] hover:bg-[#fdf5df] cursor-pointer transition-colors"
                                    title="Edit Item"
                                    aria-label={`Edit ${item.title}`}
                                  >
                                    <Edit className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (window.confirm(`Delete announcement "${item.title}"?`)) {
                                        const syncPromise = deleteAnnouncement(selectedAnnouncementType, item.id);
                                        if (editingAnnouncementId === item.id) {
                                          setEditingAnnouncementId(null);
                                          setNewAnnouncement(makeBlankAnnouncement(selectedAnnouncementType));
                                        }
                                        notifySave(syncPromise, 'Announcement deleted.');
                                      }
                                    }}
                                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 cursor-pointer transition-colors"
                                    title="Delete Announcement"
                                    aria-label={`Delete ${item.title}`}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 6: ACADEMIC DEPARTMENTS
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'departments' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-heading font-bold text-lg text-slate-900">
                  Academic Departments & Laboratories
                </h3>
                <p className="text-xs text-slate-500">
                  Select a department to edit its overview, Head of Department (HoD), and laboratory infrastructure.
                </p>
              </div>

              {/* Department selector & Add Department Button */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex gap-1.5 bg-slate-200 p-1.5 rounded-xl text-xs overflow-x-auto border border-slate-300">
                  {(currentStructure.academics?.departments || []).map((d) => {
                    const isSelected = !isAddingDept && selectedDeptSlug === d.slug;
                    return (
                      <button
                        key={d.slug}
                        type="button"
                        onClick={() => {
                          setIsAddingDept(false);
                          handleSelectDept(d.slug);
                        }}
                        style={{
                          backgroundColor: isSelected ? '#0b1a2e' : 'transparent',
                          color: isSelected ? '#ffffff' : '#0f172a',
                        }}
                        className={`px-3.5 py-1.5 rounded-lg font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                          isSelected
                            ? 'shadow-xs'
                            : 'hover:text-[#0b1a2e] hover:bg-slate-300/60'
                        }`}
                      >
                        {d.shortCode || d.name}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsAddingDept(true);
                    setNewDeptForm({
                      name: '',
                      shortCode: '',
                      slug: '',
                      about: '',
                      hodName: '',
                      hodDesignation: 'Professor & Head of Department',
                      hodSpecialization: '',
                      initialLab: ''
                    });
                  }}
                  style={{
                    backgroundColor: isAddingDept ? '#0b1a2e' : '#f5c84c',
                    color: isAddingDept ? '#ffffff' : '#06101e',
                    border: '1.5px solid #d4a72c'
                  }}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shadow-xs cursor-pointer transition-all hover:scale-102"
                  title="Add a new Academic Engineering Department"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Department</span>
                </button>
              </div>
            </div>

            {/* Create New Department Card */}
            {isAddingDept && (
              <div className="p-5 bg-amber-50/60 border-2 border-[#d4a72c]/50 rounded-2xl space-y-4 shadow-sm animate-fadeIn">
                <div className="flex items-center justify-between border-b border-amber-200 pb-3">
                  <div>
                    <h4 className="font-heading font-extrabold text-base text-slate-900 flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-[#b88e22]" />
                      <span>Add New Academic Department</span>
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      New departments will automatically appear in navigation menus, the academics overview, and receive a dedicated page.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddingDept(false)}
                    className="text-xs font-bold text-slate-600 hover:text-slate-900 px-3 py-1 bg-white border border-slate-300 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Department Full Name *
                    </label>
                    <input
                      type="text"
                      value={newDeptForm.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        const autoCode = val.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 5);
                        const autoSlug = val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                        setNewDeptForm({
                          ...newDeptForm,
                          name: val,
                          shortCode: newDeptForm.shortCode ? newDeptForm.shortCode : autoCode,
                          slug: newDeptForm.slug ? newDeptForm.slug : autoSlug
                        });
                      }}
                      placeholder="e.g. Artificial Intelligence & Precision Agriculture"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Short Code (Abbreviation) *
                    </label>
                    <input
                      type="text"
                      value={newDeptForm.shortCode}
                      onChange={(e) => setNewDeptForm({ ...newDeptForm, shortCode: e.target.value.toUpperCase() })}
                      placeholder="e.g. AIPA"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 font-bold uppercase"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Department Mission & Overview
                    </label>
                    <textarea
                      rows={2}
                      value={newDeptForm.about}
                      onChange={(e) => setNewDeptForm({ ...newDeptForm, about: e.target.value })}
                      placeholder="Provide an overview of academic curriculum, research mandate, and student training..."
                      className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Head of Department (HoD) Name
                    </label>
                    <input
                      type="text"
                      value={newDeptForm.hodName}
                      onChange={(e) => setNewDeptForm({ ...newDeptForm, hodName: e.target.value })}
                      placeholder="e.g. Dr. M. Srinivasa Rao, Ph.D."
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      HoD Designation
                    </label>
                    <input
                      type="text"
                      value={newDeptForm.hodDesignation}
                      onChange={(e) => setNewDeptForm({ ...newDeptForm, hodDesignation: e.target.value })}
                      placeholder="e.g. Professor & Head of Department"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Initial Research Lab Name
                    </label>
                    <input
                      type="text"
                      value={newDeptForm.initialLab}
                      onChange={(e) => setNewDeptForm({ ...newDeptForm, initialLab: e.target.value })}
                      placeholder="e.g. Drone Precision Sensing Lab"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!newDeptForm.name.trim()) {
                        triggerToast('⚠️ Please enter a department name.');
                        return;
                      }
                      const { created, syncPromise } = (() => {
                        const res = addDepartment(newDeptForm);
                        // Support either direct dept return or { created, syncPromise }
                        return res?.created ? res : { created: res, syncPromise: Promise.resolve({ ok: true }) };
                      })();
                      setIsAddingDept(false);
                      handleSelectDept(created.slug);
                      notifySave(syncPromise, `Created new department: ${created.name}!`);
                    }}
                    className="btn btn-navy text-xs font-bold px-5 py-2.5 flex items-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Plus className="w-4 h-4 text-[#f5c84c]" />
                    <span>Create Department</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsAddingDept(false)}
                    className="px-4 py-2.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Editing Active Department */}
            {!isAddingDept && activeDept && (
              <div className="space-y-5">
                <div className="flex items-center gap-2">
                  <span className="badge badge-navy text-xs font-bold">{activeDept.shortCode || activeDept.name}</span>
                  <h4 className="font-heading font-bold text-base text-slate-900">{activeDept.name}</h4>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Department Mission & Overview
                  </label>
                  <textarea
                    rows={3}
                    value={deptForm.about}
                    onChange={(e) => setDeptForm({ ...deptForm, about: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900"
                  />
                </div>

                {/* HoD details */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                  <span className="font-bold text-xs text-slate-900 uppercase tracking-wider block">
                    Head of Department (HoD)
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">HoD Name</label>
                      <input
                        type="text"
                        value={deptForm.hodName}
                        onChange={(e) => setDeptForm({ ...deptForm, hodName: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Designation</label>
                      <input
                        type="text"
                        value={deptForm.hodDesignation}
                        onChange={(e) => setDeptForm({ ...deptForm, hodDesignation: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">HoD Email</label>
                      <input
                        type="email"
                        value={deptForm.hodEmail}
                        onChange={(e) => setDeptForm({ ...deptForm, hodEmail: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">HoD Specialization</label>
                      <input
                        type="text"
                        value={deptForm.hodSpecialization}
                        onChange={(e) => setDeptForm({ ...deptForm, hodSpecialization: e.target.value })}
                        placeholder="e.g. Farm Power & Agricultural Machinery"
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">HoD Photo URL or Upload</label>
                      <div className="flex gap-2 items-center">
                        <input
                          type="text"
                          value={deptForm.hodPhoto}
                          onChange={(e) => setDeptForm({ ...deptForm, hodPhoto: e.target.value })}
                          placeholder="/images/faculty/... or https://..."
                          className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                        />
                        <label className="px-3 py-2 bg-[#0b1a2e] hover:bg-[#153258] text-white text-[11px] font-bold rounded-lg flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shadow-xs transition-all">
                          <Upload className="w-3 h-3 text-[#f5c84c]" />
                          <span>{imageUploading ? '...' : 'Upload'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={imageUploading}
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              e.target.value = '';
                              if (f) uploadImageFile(f, (url) => setDeptForm((prev) => ({ ...prev, hodPhoto: url })));
                            }}
                            className="hidden"
                          />
                        </label>
                        {deptForm.hodPhoto && (
                          <img
                            src={sanitizeUrl(deptForm.hodPhoto, { allowDataImages: true, fallback: '/images/faculty/dean_1.jpg' })}
                            alt="HoD Preview"
                            className="w-9 h-9 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Laboratories List */}
                <div>
                  <span className="font-bold text-xs text-slate-900 uppercase tracking-wider block mb-2">
                    Laboratories ({(activeDept.labs || activeDept.laboratories || []).length})
                  </span>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {(activeDept.labs || activeDept.laboratories || []).map((lab, lIdx) => (
                      <span
                        key={lIdx}
                        className="badge badge-navy text-xs font-semibold py-1 px-2.5 flex items-center gap-1.5"
                      >
                        <span>{lab}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const allLabs = activeDept.labs || activeDept.laboratories || [];
                            const updatedLabs = allLabs.filter((_, i) => i !== lIdx);
                            notifySave(
                              updateDepartment(selectedDeptSlug, { labs: updatedLabs, laboratories: updatedLabs }),
                              'Laboratory removed.'
                            );
                          }}
                          className="hover:text-red-400 cursor-pointer font-bold text-sm"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={deptForm.newLabName}
                      onChange={(e) => setDeptForm({ ...deptForm, newLabName: e.target.value })}
                      placeholder="Add new laboratory name..."
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!deptForm.newLabName.trim()) {
                          triggerToast('⚠️ Please enter a laboratory name.');
                          return;
                        }
                        const currentLabs = activeDept.labs || activeDept.laboratories || [];
                        const updated = [...currentLabs, deptForm.newLabName.trim()];
                        setDeptForm({ ...deptForm, newLabName: '' });
                        notifySave(
                          updateDepartment(selectedDeptSlug, {
                            labs: updated,
                            laboratories: updated
                          }),
                          'Laboratory added!'
                        );
                      }}
                      className="btn btn-navy text-xs font-bold px-4 py-2 cursor-pointer"
                    >
                      Add Lab
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const cleanPhoto = sanitizeUrl(deptForm.hodPhoto, { allowDataImages: true, fallback: '' });
                      notifySave(
                        updateDepartment(selectedDeptSlug, {
                          about: deptForm.about,
                          hod: {
                            ...(activeDept.hod || {}),
                            name: deptForm.hodName.trim(),
                            designation: deptForm.hodDesignation.trim(),
                            email: deptForm.hodEmail.trim(),
                            photo: cleanPhoto || activeDept.hod?.photo || ''
                          },
                          hodAndFaculty: {
                            ...(activeDept.hodAndFaculty || {}),
                            hodName: deptForm.hodName.trim(),
                            hodDesignation: deptForm.hodDesignation.trim(),
                            hodEmail: deptForm.hodEmail.trim() || activeDept.hodAndFaculty?.hodEmail || '',
                            hodSpecialization: deptForm.hodSpecialization.trim(),
                            hodPhoto: cleanPhoto || activeDept.hodAndFaculty?.hodPhoto || ''
                          }
                        }),
                        `Updated ${activeDept.name}!`
                      );
                    }}
                    className="btn btn-navy text-xs font-bold px-5 py-2.5 flex items-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Save className="w-4 h-4 text-[#f5c84c]" />
                    <span>Save Department Details</span>
                  </button>

                  {(currentStructure.academics?.departments || []).length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Are you sure you want to delete the department "${activeDept.name}"?`)) {
                          const removedName = activeDept.name;
                          const remaining = (currentStructure.academics?.departments || []).filter(d => d.slug !== activeDept.slug);
                          notifySave(
                            deleteDepartment(activeDept.slug),
                            `Deleted department "${removedName}".`
                          );
                          if (remaining.length > 0) {
                            handleSelectDept(remaining[0].slug);
                          }
                        }
                      }}
                      className="px-3.5 py-2 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 border border-red-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Department</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 7: UNIVERSITY OFFICERS (Administration)
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'administration' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="font-heading font-bold text-lg text-slate-900">
                Administration & University Officers
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Manage details for the Vice-Chancellor, Faculty Deans, and college Supporting Staff.
              </p>
            </div>

            {/* Vice-Chancellor */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <span className="font-bold text-xs text-slate-900 uppercase tracking-wider block">
                Vice-Chancellor, ANGRAU
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={vcForm.name}
                    onChange={(e) => setVcForm({ ...vcForm, name: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Designation</label>
                  <input
                    type="text"
                    value={vcForm.designation}
                    onChange={(e) => setVcForm({ ...vcForm, designation: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (!vcForm.name.trim()) {
                      triggerToast('⚠️ Please enter the Vice-Chancellor name.');
                      return;
                    }
                    notifySave(
                      updateAdministration('viceChancellor', {
                        name: vcForm.name.trim(),
                        designation: vcForm.designation.trim()
                      }),
                      'Vice-Chancellor details updated!'
                    );
                  }}
                  className="btn btn-navy text-xs font-bold px-4 py-2 flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5 text-[#f5c84c]" />
                  <span>Save Vice-Chancellor Details</span>
                </button>
              </div>
            </div>

            {/* Deans of Faculty */}
            <div>
              <span className="font-bold text-xs text-slate-900 uppercase tracking-wider block mb-2">
                Faculty Deans (ANGRAU)
              </span>
              <div className="space-y-2">
                {(Array.isArray(currentStructure.administration?.deansOfFaculty?.facultyDeans) && currentStructure.administration.deansOfFaculty.facultyDeans.length > 0
                  ? currentStructure.administration.deansOfFaculty.facultyDeans
                  : officialStructureData.administration.deansOfFaculty.facultyDeans
                ).map((dean, dIdx) => (
                  <div
                    key={dIdx}
                    className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-900">{dean.name}</span>
                      <p className="text-[11px] text-slate-500 mt-0.5">{dean.designation}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Supporting Staff Roles */}
            {(() => {
              const staffItems = Array.isArray(currentStructure.administration?.supportingStaff?.staffList) && currentStructure.administration.supportingStaff.staffList.length > 0
                ? currentStructure.administration.supportingStaff.staffList
                : officialStructureData.administration.supportingStaff.staffList;
              return (
                <div>
                  <span className="font-bold text-xs text-slate-900 uppercase tracking-wider block mb-2">
                    Supporting Staff & Key Officers ({staffItems.length} Roles)
                  </span>
                  <div className="space-y-2">
                    {staffItems.map((staff, sIdx) => (
                      <div
                        key={sIdx}
                        className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <span className="font-bold text-slate-900">{staff.role}</span>
                          <p className="text-[11px] text-slate-500 mt-0.5">{staff.name} • {staff.designation || staff.qualification || staff.email}</p>
                        </div>
                        {staff.phone && <span className="badge badge-gold text-[10px] py-0.5 px-2">{staff.phone}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 8: STUDENT WELFARE (12 DIVISIONS)
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'welfare' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-heading font-bold text-lg text-slate-900">
                  Student's Welfare Activities (12 Divisions)
                </h3>
                <p className="text-xs text-slate-500">
                  Select a welfare division to edit its in-charge officer, contact phone, and facilities summary.
                </p>
              </div>

              {/* Welfare division selector */}
              <select
                value={selectedWelfareSlug}
                onChange={(e) => handleSelectWelfare(e.target.value)}
                className="px-3 py-1.5 bg-slate-100 border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
              >
                {(currentStructure.welfare || []).map((w) => (
                  <option key={w.slug} value={w.slug}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            {activeWelfare && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="badge badge-navy text-xs font-bold">DIVISION</span>
                  <h4 className="font-heading font-bold text-base text-slate-900">{activeWelfare.name}</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">In-Charge Officer</label>
                    <input
                      type="text"
                      value={welfareForm.incharge}
                      onChange={(e) => setWelfareForm({ ...welfareForm, incharge: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Helpline / Phone</label>
                    <input
                      type="text"
                      value={welfareForm.phone}
                      onChange={(e) => setWelfareForm({ ...welfareForm, phone: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={welfareForm.email}
                      onChange={(e) => setWelfareForm({ ...welfareForm, email: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Division Summary</label>
                  <textarea
                    rows={3}
                    value={welfareForm.description}
                    onChange={(e) => setWelfareForm({ ...welfareForm, description: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    notifySave(
                      updateWelfareActivity(selectedWelfareSlug, {
                        ...welfareForm,
                        summary: welfareForm.description || welfareForm.summary
                      }),
                      `Saved ${activeWelfare.name} details!`
                    );
                  }}
                  className="btn btn-navy text-xs font-bold px-4 py-2 flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5 text-[#f5c84c]" />
                  <span>Save Welfare Division</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 9: PHOTO & VIDEO GALLERIES
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'galleries' && (
          <div className="space-y-6">
            {/* Photos */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-heading font-bold text-base text-slate-900 flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-[#b88e22]" />
                <span>Photo Gallery ({currentStructure.galleries?.photos?.length || 0})</span>
              </h3>

              {/* Add Photo Form */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Photo Title</label>
                  <input
                    type="text"
                    value={newPhotoForm.title}
                    onChange={(e) => setNewPhotoForm({ ...newPhotoForm, title: e.target.value })}
                    placeholder="e.g. Modern FMPE Tractor Lab..."
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={newPhotoForm.category}
                    onChange={(e) => setNewPhotoForm({ ...newPhotoForm, category: e.target.value })}
                    placeholder="e.g. Campus, Labs, Events"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Image URL or Upload</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newPhotoForm.url}
                      onChange={(e) => setNewPhotoForm({ ...newPhotoForm, url: e.target.value })}
                      placeholder="/images/... or URL"
                      className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                    <label className="px-3 py-2 bg-[#0b1a2e] hover:bg-[#153258] text-white text-[11px] font-bold rounded-lg flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shadow-xs transition-all">
                      <Upload className="w-3 h-3 text-[#f5c84c]" />
                      <span>{imageUploading ? '...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={imageUploading}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          if (f) uploadImageFile(f, (url) => setNewPhotoForm((prev) => ({ ...prev, url })));
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
                <div className="md:col-span-3">
                  <button
                    type="button"
                    onClick={() => {
                      const cleanTitle = newPhotoForm.title.trim();
                      const cleanUrl = sanitizeUrl(newPhotoForm.url, { allowDataImages: true, fallback: '' });
                      if (!cleanTitle) {
                        triggerToast('⚠️ Please enter a photo title.');
                        return;
                      }
                      if (!cleanUrl) {
                        triggerToast('⚠️ Please provide a valid image URL or upload an image.');
                        return;
                      }
                      notifySave(
                        addGalleryPhoto({ ...newPhotoForm, title: cleanTitle, url: cleanUrl }),
                        'Photo added to gallery!'
                      );
                      setNewPhotoForm({ title: '', category: 'Campus', url: '' });
                    }}
                    className="btn btn-navy text-xs font-bold px-4 py-2 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#f5c84c]" />
                    <span>Upload / Add Photo</span>
                  </button>
                </div>
              </div>

              {/* Photo preview grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(currentStructure.galleries?.photos || []).map((photo) => (
                  <div key={photo.id} className="relative group rounded-xl overflow-hidden border border-slate-200">
                    <img src={photo.url || photo.image} alt={photo.title} className="w-full h-28 object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity p-2 flex flex-col justify-between text-white text-[11px]">
                      <span className="font-semibold line-clamp-2">{photo.title}</span>
                      <button
                        type="button"
                        onClick={() => {
                          notifySave(deleteGalleryPhoto(photo.id), 'Photo removed.');
                        }}
                        className="self-end p-1 rounded bg-red-600 hover:bg-red-700 text-white cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Video Gallery */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-heading font-bold text-base text-slate-900 flex items-center gap-2">
                <Video className="w-5 h-5 text-[#b88e22]" />
                <span>Video Gallery ({currentStructure.galleries?.videos?.length || 0})</span>
              </h3>

              {/* Add Video Form */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Video Title *</label>
                  <input
                    type="text"
                    value={newVideoForm.title}
                    onChange={(e) => setNewVideoForm({ ...newVideoForm, title: e.target.value })}
                    placeholder="e.g. Campus Tour & Drone Showcase"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Video URL (YouTube / MP4) *</label>
                  <input
                    type="text"
                    value={newVideoForm.url}
                    onChange={(e) => setNewVideoForm({ ...newVideoForm, url: e.target.value })}
                    placeholder="https://youtube.com/watch?v=..."
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Duration</label>
                  <input
                    type="text"
                    value={newVideoForm.duration}
                    onChange={(e) => setNewVideoForm({ ...newVideoForm, duration: e.target.value })}
                    placeholder="e.g. 04:15"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Thumbnail URL or Upload</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newVideoForm.thumbnail}
                      onChange={(e) => setNewVideoForm({ ...newVideoForm, thumbnail: e.target.value })}
                      placeholder="/images/gallery/video_thumb_1.webp"
                      className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                    <label className="px-3 py-2 bg-[#0b1a2e] hover:bg-[#153258] text-white text-[11px] font-bold rounded-lg flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shadow-xs transition-all">
                      <Upload className="w-3 h-3 text-[#f5c84c]" />
                      <span>{imageUploading ? '...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={imageUploading}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          if (f) uploadImageFile(f, (url) => setNewVideoForm((prev) => ({ ...prev, thumbnail: url })));
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
                <div className="lg:col-span-4">
                  <button
                    type="button"
                    onClick={() => {
                      const cleanTitle = newVideoForm.title.trim();
                      const cleanUrl = sanitizeUrl(newVideoForm.url, { fallback: '' });
                      const cleanThumb = sanitizeUrl(newVideoForm.thumbnail, { allowDataImages: true, fallback: '/images/gallery/video_thumb_1.webp' });
                      if (!cleanTitle) {
                        triggerToast('⚠️ Please enter a video title.');
                        return;
                      }
                      if (!cleanUrl) {
                        triggerToast('⚠️ Please provide a valid http(s) or relative video URL.');
                        return;
                      }
                      notifySave(
                        addGalleryVideo({
                          title: cleanTitle,
                          url: cleanUrl,
                          videoUrl: cleanUrl,
                          duration: newVideoForm.duration.trim() || '03:00',
                          thumbnail: cleanThumb
                        }),
                        'Video added to gallery!'
                      );
                      setNewVideoForm({ title: '', url: '', duration: '04:15', thumbnail: '/images/gallery/video_thumb_1.webp' });
                    }}
                    className="btn btn-navy text-xs font-bold px-4 py-2 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#f5c84c]" />
                    <span>Add Video Highlight</span>
                  </button>
                </div>
              </div>

              {/* Video list */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {(currentStructure.galleries?.videos || []).length === 0 ? (
                  <p className="text-xs text-slate-500 col-span-full py-4 text-center">
                    No videos added yet. Use the form above to add campus highlight videos.
                  </p>
                ) : (
                  (currentStructure.galleries?.videos || []).map((video) => (
                    <div key={video.id} className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50 flex flex-col">
                      <div className="relative h-28 bg-slate-900">
                        <img
                          src={sanitizeUrl(video.thumbnail || '/images/gallery/video_thumb_1.webp', { allowDataImages: true, fallback: '/images/gallery/video_thumb_1.webp' })}
                          alt={video.title}
                          className="w-full h-full object-cover opacity-85"
                        />
                        {video.duration && (
                          <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-bold">
                            {video.duration}
                          </span>
                        )}
                      </div>
                      <div className="p-3 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="font-bold text-xs text-slate-900 line-clamp-2">{video.title}</h4>
                          {(() => {
                            const safeVidUrl = sanitizeUrl(video.videoUrl || video.url, { fallback: '' });
                            return safeVidUrl ? (
                              <a
                                href={safeVidUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-navy-700 hover:underline inline-flex items-center gap-1 mt-1 truncate max-w-full"
                              >
                                <ExternalLink className="w-3 h-3 flex-shrink-0" />
                                <span>Open Video</span>
                              </a>
                            ) : (
                              <span className="text-[11px] text-slate-400 inline-block mt-1">
                                No link attached
                              </span>
                            );
                          })()}
                        </div>
                        <button
                          type="button"
                          onClick={() => notifySave(deleteGalleryVideo(video.id), 'Video removed.')}
                          className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer flex-shrink-0"
                          title="Delete video"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB: OFFICIAL DOCUMENTS & ACCREDITATION SSRs
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'documents' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="badge badge-gold text-[10px] font-bold uppercase tracking-wider">
                    Official Records & SSRs
                  </span>
                  <span className="badge badge-navy text-[10px] font-bold uppercase tracking-wider">
                    {officialStructure?.aboutUs?.accreditation?.documents?.length || 0} Documents Active
                  </span>
                </div>
                <h3 className="font-heading font-bold text-lg text-slate-900">
                  Official Documents, Gazette Notifications & Self-Study Reports (SSRs)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Add new statutory records, upload PDF files, edit document summaries, or reorder the official documents displayed on the live college portal.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleOpenAddDoc}
                  className="btn btn-navy text-xs font-bold px-4 py-2 flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#f5c84c]" />
                  <span>Add New Document</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetDocs}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                  title="Reset list to the official 5 statutory documents"
                >
                  <RefreshCw className="w-3 h-3 text-slate-500" />
                  <span>Reset to 5 Defaults</span>
                </button>
              </div>
            </div>

            {/* Document Add / Edit Form Modal / Panel */}
            {showDocForm && (
              <div className="p-5 sm:p-6 bg-slate-50 border-2 border-[#0b1a2e]/20 rounded-2xl shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-[#d4a72c]" />
                    <h4 className="font-heading font-bold text-sm sm:text-base text-navy-950">
                      {isEditingDoc ? `Edit Document: ${docForm.title || 'Official Document'}` : 'Add New Official Document / SSR'}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowDocForm(false);
                      setIsEditingDoc(false);
                      setDocForm(defaultDocForm);
                    }}
                    className="p-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Form fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Tag Input */}
                  <div className="md:col-span-2 space-y-1.5">
                    <label className="block text-xs font-bold text-slate-800">
                      Document Tag / Identifier Badge <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={docForm.tag}
                      onChange={(e) => setDocForm({ ...docForm, tag: e.target.value })}
                      placeholder="e.g. <GAZETTE NOTIFICATION> or <SELF STUDY REPORT OF COLLEGE>"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold text-[#0b1a2e]"
                    />
                    {/* Quick suggestion pills */}
                    <div className="flex items-center gap-1.5 flex-wrap pt-1">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mr-1">Quick Select:</span>
                      {tagSuggestions.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setDocForm({ ...docForm, tag })}
                          className={`text-[10px] font-mono px-2 py-0.5 rounded transition-all cursor-pointer ${
                            docForm.tag === tag
                              ? 'bg-[#0b1a2e] text-[#f5c84c] font-bold shadow-2xs'
                              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Title */}
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Official Document Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={docForm.title}
                      onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                      placeholder="e.g. SELF STUDY REPORT OF COLLEGE"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-bold text-navy-950"
                    />
                  </div>

                  {/* Reference Number */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Document Reference Number
                    </label>
                    <input
                      type="text"
                      value={docForm.refNo}
                      onChange={(e) => setDocForm({ ...docForm, refNo: e.target.value })}
                      placeholder="e.g. ICAR/NAEAB/SSR/COLLEGE/2021-26"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                    />
                  </div>

                  {/* Classification / Type */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Classification / Type
                    </label>
                    <input
                      type="text"
                      value={docForm.type}
                      onChange={(e) => setDocForm({ ...docForm, type: e.target.value })}
                      placeholder="e.g. Institutional Self Study Report (SSR)"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>

                  {/* Accreditation Cycle / Date */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Accreditation Cycle / Date
                    </label>
                    <input
                      type="text"
                      value={docForm.date}
                      onChange={(e) => setDocForm({ ...docForm, date: e.target.value })}
                      placeholder="e.g. Cycle 2026–2031 or Official Record"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>

                  {/* Issuing Authority */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Issuing Apex Authority
                    </label>
                    <input
                      type="text"
                      value={docForm.authority}
                      onChange={(e) => setDocForm({ ...docForm, authority: e.target.value })}
                      placeholder="e.g. National Agricultural Education Accreditation Board (NAEAB), ICAR"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>

                  {/* Executive Summary */}
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Executive Summary & Statutory Declaration <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={docForm.summary}
                      onChange={(e) => setDocForm({ ...docForm, summary: e.target.value })}
                      placeholder="Provide comprehensive summary of the document, regulatory review standards, and statutory declarations..."
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs leading-relaxed"
                    />
                  </div>

                  {/* Document Attachment / Upload section */}
                  <div className="md:col-span-2 bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                    <span className="font-bold text-xs text-navy-950 block">
                      Document File Attachment & Download Settings
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Local File Upload */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Option 1: Upload to Cloud Storage (PDF / DOC)
                        </label>
                        <div className="flex items-center gap-2">
                          <label className={`px-3 py-2 ${docUploading ? 'bg-slate-200 cursor-not-allowed opacity-70' : 'bg-slate-100 hover:bg-slate-200 cursor-pointer'} border border-slate-300 rounded-lg text-xs font-bold text-slate-800 flex items-center gap-1.5`}>
                            {docUploading ? (
                              <>
                                <RefreshCw className="w-3.5 h-3.5 animate-spin text-navy-900" />
                                <span>Uploading...</span>
                              </>
                            ) : (
                              <>
                                <Upload className="w-3.5 h-3.5 text-navy-900" />
                                <span>Browse & Upload</span>
                              </>
                            )}
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx,.txt"
                              onChange={handleDocFileUpload}
                              disabled={docUploading}
                              className="hidden"
                            />
                          </label>
                          {(docForm.fileUrl || docForm.fileData) && (
                            <button
                              type="button"
                              onClick={() => setDocForm((prev) => ({ ...prev, fileUrl: '', fileData: '', fileSize: '', docName: '' }))}
                              className="text-[11px] text-red-600 hover:underline font-bold"
                            >
                              Remove Attached File
                            </button>
                          )}
                        </div>
                        {docForm.fileUrl || docForm.fileData ? (
                          <div className="text-[11px] text-emerald-700 font-bold mt-1.5 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Attached: {docForm.docName || 'File'} ({docForm.fileSize || 'Uploaded'})</span>
                          </div>
                        ) : (
                          <p className="text-[10px] text-slate-400 mt-1">
                            Uploaded directly to Firebase Storage. Supports PDF, DOC up to 50 MB.
                          </p>
                        )}
                      </div>

                      {/* External Web Link */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Option 2: External Document URL (Optional)
                        </label>
                        <input
                          type="url"
                          value={docForm.fileUrl}
                          onChange={(e) => setDocForm({ ...docForm, fileUrl: e.target.value })}
                          placeholder="https://angrau.ac.in/documents/..."
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono"
                        />
                        <p className="text-[10px] text-slate-400 mt-1">
                          Direct web address to download or read online.
                        </p>
                      </div>
                    </div>

                    {/* File Name */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Download File Name (Displayed to Users)
                      </label>
                      <input
                        type="text"
                        value={docForm.docName}
                        onChange={(e) => setDocForm({ ...docForm, docName: e.target.value })}
                        placeholder="e.g. Self_Study_Report_College_DrNTRCAE.pdf"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Form Buttons */}
                <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={handleSaveDoc}
                    className="btn btn-navy text-xs font-bold px-5 py-2.5 flex items-center gap-2 cursor-pointer shadow-xs"
                  >
                    <Save className="w-4 h-4 text-[#f5c84c]" />
                    <span>{isEditingDoc ? 'Save Document Changes' : 'Add Document to Portal'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowDocForm(false);
                      setIsEditingDoc(false);
                      setDocForm(defaultDocForm);
                    }}
                    className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Document List Display */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
                <span>Active Documents in Prescribed Order ({officialStructure?.aboutUs?.accreditation?.documents?.length || 0})</span>
                <span>Use arrows to change display order on live website</span>
              </div>

              {(!officialStructure?.aboutUs?.accreditation?.documents || officialStructure.aboutUs.accreditation.documents.length === 0) ? (
                <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl text-slate-500 space-y-3">
                  <FileText className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-sm font-semibold">No official documents currently listed.</p>
                  <button
                    type="button"
                    onClick={handleResetDocs}
                    className="btn btn-navy text-xs font-bold px-4 py-2"
                  >
                    Restore 5 Default Statutory Documents
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {officialStructure.aboutUs.accreditation.documents.map((doc, idx) => {
                    const totalDocs = officialStructure.aboutUs.accreditation.documents.length;
                    return (
                      <div
                        key={doc.id || idx}
                        className="p-4 sm:p-5 bg-slate-50 hover:bg-slate-100/70 border border-slate-200 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all"
                      >
                        {/* Left: Metadata & summary */}
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="w-6 h-6 rounded-full bg-[#0b1a2e] text-[#f5c84c] text-[11px] font-mono font-bold flex items-center justify-center flex-shrink-0">
                              {idx + 1}
                            </span>
                            {doc.isPrimaryOrder && (
                              <span className="badge bg-[#d4a72c] text-navy-950 text-[10px] font-black uppercase tracking-wider">
                                Primary Order
                              </span>
                            )}
                            <span className="px-2.5 py-0.5 bg-[#0b1a2e] text-[#f5c84c] text-[11px] font-mono font-extrabold rounded-md shadow-2xs">
                              {doc.tag}
                            </span>
                            <span className="text-xs text-slate-500 font-mono">
                              REF: {doc.refNo}
                            </span>
                            <span className="badge badge-navy text-[10px] font-bold">
                              {doc.date}
                            </span>
                            {doc.fileData && (
                              <span className="badge bg-emerald-100 text-emerald-800 border-emerald-300 text-[10px] font-bold">
                                Attached File ({doc.fileSize || 'PDF'})
                              </span>
                            )}
                            {doc.fileUrl && !doc.fileData && (
                              <span className="badge bg-emerald-50 text-emerald-800 border-emerald-300 text-[10px] font-bold flex items-center gap-1">
                                <FileText className="w-3 h-3 text-emerald-600" />
                                Hosted PDF ({doc.fileSize || 'PDF'})
                              </span>
                            )}
                          </div>

                          <h4 className="font-heading font-extrabold text-navy-950 text-base">
                            {doc.title}
                          </h4>

                          <p className="text-xs text-slate-600 line-clamp-2">
                            {doc.summary}
                          </p>

                          <div className="text-[11px] text-slate-500 flex items-center gap-2 flex-wrap">
                            <span><strong className="text-slate-700">Authority:</strong> {doc.authority}</span>
                            <span>•</span>
                            <span className="font-mono text-slate-400">File: {doc.docName}</span>
                          </div>

                          {doc.approvedPrograms && doc.approvedPrograms.length > 0 && (
                            <div className="pt-1.5 flex flex-wrap gap-1 items-center">
                              <span className="text-[10px] font-bold text-slate-700">Accredited Programmes:</span>
                              <span className="text-[10px] text-slate-500 font-medium">B.Tech (Ag Engg), M.Tech (3 disciplines), Ph.D. (3 disciplines)</span>
                            </div>
                          )}

                          {doc.subReports && doc.subReports.length > 0 && (
                            <div className="pt-1.5 flex flex-wrap gap-1.5 items-center">
                              <span className="text-[10px] font-bold text-slate-700">Sub-Reports ({doc.subReports.length}):</span>
                              {doc.subReports.map((sub, sIdx) => (
                                <a
                                  key={sIdx}
                                  href={sanitizeUrl(sub.fileUrl)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2 py-0.5 bg-white border border-slate-300 hover:border-[#d4a72c] rounded text-[10px] font-bold text-navy-950 flex items-center gap-1 shadow-2xs"
                                >
                                  <span>{sub.shortName || sub.discipline}</span>
                                  <span className="text-slate-500 font-mono">({sub.fileSize})</span>
                                </a>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Right: Actions */}
                        <div className="flex items-center gap-1.5 flex-shrink-0 pt-2 md:pt-0">
                          {/* Move Up */}
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveDocUp(idx)}
                            className="p-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-slate-700 cursor-pointer shadow-2xs"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>

                          {/* Move Down */}
                          <button
                            type="button"
                            disabled={idx === totalDocs - 1}
                            onClick={() => handleMoveDocDown(idx, totalDocs)}
                            className="p-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-slate-700 cursor-pointer shadow-2xs"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>

                          {/* Preview */}
                          <button
                            type="button"
                            onClick={() => setPreviewDocModal(doc)}
                            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all cursor-pointer shadow-2xs"
                            title="Preview Document"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit */}
                          <button
                            type="button"
                            onClick={() => handleOpenEditDoc(doc)}
                            className="p-2 rounded-lg bg-[#0b1a2e] hover:bg-[#153258] text-[#f5c84c] transition-all cursor-pointer shadow-2xs flex items-center gap-1 text-xs font-bold px-2.5"
                            title="Edit Document"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() => handleDeleteDoc(doc)}
                            className="p-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-all cursor-pointer shadow-2xs"
                            title="Delete Document"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quick Link to Status of Accreditation page */}
            <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-amber-700 flex-shrink-0" />
                <span>All changes made here are instantly reflected live on the public <strong>About Us &rarr; Status of Accreditation</strong> page.</span>
              </div>
              <a
                href="/about?tab=accreditation"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-amber-900 underline flex items-center gap-1 hover:text-amber-950"
              >
                <span>View Live Public Page</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 10: ABOUT COLLEGE & ICAR
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'about' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="font-heading font-bold text-lg text-slate-900">
                About College, History & ICAR Accreditation
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Maintain official historical narratives, 4-point mandates, and accreditation statements.
              </p>
            </div>

            {/* Quick Access Card for Official Documents */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3 flex-wrap">
              <div>
                <span className="font-bold text-xs text-navy-950 block">Official Documents & Accreditation SSRs</span>
                <span className="text-[11px] text-slate-500">
                  {officialStructure?.aboutUs?.accreditation?.documents?.length || 0} Statutory Documents Active (&lt;GAZETTE NOTIFICATION&gt;, SSRs, etc.)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('documents')}
                className="btn btn-navy text-xs font-bold px-4 py-2 flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <FileCheck className="w-3.5 h-3.5 text-[#f5c84c]" />
                <span>Open Documents Manager</span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Historical Background Narrative
              </label>
              <textarea
                rows={4}
                value={aboutForm.history}
                onChange={(e) => setAboutForm({ ...aboutForm, history: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Status of ICAR Accreditation Statement
              </label>
              <textarea
                rows={2}
                value={aboutForm.accreditationText}
                onChange={(e) => setAboutForm({ ...aboutForm, accreditationText: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                const historyParagraphs = aboutForm.history.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
                notifySave(
                  Promise.all([
                    updateAboutUs('history', { content: historyParagraphs }),
                    updateAboutUs('accreditation', { statusStatement: aboutForm.accreditationText.trim() })
                  ]).then((results) => results.find((r) => r && !r.ok) || { ok: true }),
                  'About College details updated!'
                );
              }}
              className="btn btn-navy text-xs font-bold px-5 py-2.5 flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <Save className="w-4 h-4 text-[#f5c84c]" />
              <span>Save About Us Details</span>
            </button>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 11: STUDENT ENQUIRIES & APPLICATIONS
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'enquiries' && (() => {
          const query = enquirySearch.trim().toLowerCase();
          const filteredEnquiries = enquiries.filter((enq) => {
            const matchesStatus = enquiryStatusFilter === 'All' || enq.status === enquiryStatusFilter;
            if (!matchesStatus) return false;
            if (!query) return true;
            return [enq.fullName, enq.email, enq.phone, enq.course, enq.city, enq.message]
              .filter(Boolean)
              .some((v) => String(v).toLowerCase().includes(query));
          });

          return (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-heading font-bold text-lg text-slate-900">
                    Student Admissions & Counseling Applications
                  </h3>
                  <p className="text-xs text-slate-500">
                    Showing {filteredEnquiries.length} of {enquiries.length} prospective student submissions.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={exportEnquiriesCSV}
                  className="btn btn-navy text-xs font-bold px-4 py-2 flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#f5c84c]" />
                  <span>Export Applications (CSV)</span>
                </button>
              </div>

              {/* Search & Status Filters */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={enquirySearch}
                    onChange={(e) => setEnquirySearch(e.target.value)}
                    placeholder="Search student name, email, phone, program, city..."
                    className="w-full pl-8 pr-8 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-[#0b1a2e]"
                  />
                  {enquirySearch && (
                    <button
                      type="button"
                      onClick={() => setEnquirySearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label="Clear enquiry search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {['All', 'New', 'In Review', 'Contacted', 'Admitted', 'Closed'].map((statusOpt) => {
                    const count = statusOpt === 'All'
                      ? enquiries.length
                      : enquiries.filter((e) => e.status === statusOpt).length;
                    const active = enquiryStatusFilter === statusOpt;
                    return (
                      <button
                        key={statusOpt}
                        type="button"
                        onClick={() => setEnquiryStatusFilter(statusOpt)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#0b1a2e] text-white shadow-xs'
                            : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {statusOpt} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Applications Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-xs">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#0b1a2e] text-white">
                    <tr className="border-b border-[#1b3459] text-white font-extrabold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-4 text-white">Date</th>
                      <th className="py-3 px-4 text-white">Student Name</th>
                      <th className="py-3 px-4 text-white">Contact Info</th>
                      <th className="py-3 px-4 text-white">Program & Message</th>
                      <th className="py-3 px-4 text-white">Status</th>
                      <th className="py-3 px-4 text-right text-white">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {filteredEnquiries.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-slate-500 font-medium">
                          {enquiries.length === 0
                            ? 'No student admissions applications submitted yet.'
                            : 'No applications match the active search or status filter.'}
                        </td>
                      </tr>
                    ) : (
                      filteredEnquiries.map((enq) => (
                        <tr key={enq.id} className="hover:bg-slate-50 transition-colors align-top">
                          <td className="py-3 px-4 text-slate-600 font-medium whitespace-nowrap">{enq.date}</td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900">{enq.fullName}</div>
                            {enq.city && <div className="text-[11px] text-slate-500">{enq.city}</div>}
                          </td>
                          <td className="py-3 px-4 text-slate-700">
                            <div className="font-semibold">{enq.phone}</div>
                            <div className="text-[11px] text-slate-500">{enq.email}</div>
                          </td>
                          <td className="py-3 px-4 text-slate-800 max-w-xs">
                            <div className="font-semibold">{enq.course}</div>
                            {enq.message && (
                              <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2" title={enq.message}>
                                {enq.message}
                              </p>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={enq.status}
                              onChange={(e) => {
                                const nextStatus = e.target.value;
                                notifySave(
                                  updateEnquiryStatus(enq.id, nextStatus),
                                  `Updated ${enq.fullName}'s status to ${nextStatus}`
                                );
                              }}
                              style={{
                                backgroundColor:
                                  enq.status === 'New'
                                    ? '#fef3c7'
                                    : enq.status === 'Contacted'
                                    ? '#dbeafe'
                                    : enq.status === 'In Review'
                                    ? '#f3e8ff'
                                    : enq.status === 'Closed'
                                    ? '#f1f5f9'
                                    : '#d1fae5',
                                color:
                                  enq.status === 'New'
                                    ? '#78350f'
                                    : enq.status === 'Contacted'
                                    ? '#1e3a8a'
                                    : enq.status === 'In Review'
                                    ? '#581c87'
                                    : enq.status === 'Closed'
                                    ? '#334155'
                                    : '#065f46',
                              }}
                              className="px-2.5 py-1 rounded-md text-xs font-bold border border-slate-300 cursor-pointer"
                            >
                              <option value="New">New</option>
                              <option value="In Review">In Review</option>
                              <option value="Contacted">Contacted</option>
                              <option value="Admitted">Admitted</option>
                              <option value="Closed">Closed</option>
                            </select>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Delete application for ${enq.fullName}?`)) {
                                  notifySave(deleteEnquiry(enq.id), 'Application deleted.');
                                }
                              }}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 cursor-pointer transition-colors"
                              title="Delete Application"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {/* Document Preview Modal in Admin Page */}
        {previewDocModal && (
          <div
            className="fixed inset-0 z-50 bg-navy-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
            onClick={() => setPreviewDocModal(null)}
          >
            <div
              className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-300 flex flex-col my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-[#0b1a2e] text-white px-5 py-3.5 flex items-center justify-between border-b border-white/10 sticky top-0 z-10">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#f5c84c]" />
                  <span className="font-heading font-bold text-xs sm:text-sm text-white">
                    Document Public Preview
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewDocModal(null)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-4 text-slate-800">
                <div className="text-center border-b pb-4">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Government of Andhra Pradesh • ANGRAU
                  </div>
                  <h3 className="font-heading font-extrabold text-base text-navy-950 uppercase">
                    Dr. NTR College of Agricultural Engineering, Bapatla
                  </h3>
                  <p className="text-xs text-slate-500">Accredited by ICAR, New Delhi (Cycle 2026–2031, Grade 'A')</p>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="px-2 py-0.5 bg-[#0b1a2e] text-[#f5c84c] font-mono text-xs font-bold rounded">
                      {previewDocModal.tag}
                    </span>
                    <span className="text-xs font-mono text-slate-600 font-bold">
                      REF: {previewDocModal.refNo}
                    </span>
                  </div>
                  <h4 className="font-heading font-extrabold text-base text-navy-950">
                    {previewDocModal.title}
                  </h4>
                  <div className="text-xs text-slate-600">
                    <strong>Authority:</strong> {previewDocModal.authority} • <strong>Cycle:</strong> {previewDocModal.date}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Executive Summary:</span>
                  <p className="text-xs text-slate-700 leading-relaxed text-justify">
                    {previewDocModal.summary}
                  </p>
                </div>

                {previewDocModal.approvedPrograms && previewDocModal.approvedPrograms.length > 0 && (
                  <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg text-xs space-y-1.5">
                    <span className="font-bold text-navy-950 block">Accredited Programmes Approved by ICAR (Annexure-I, Item 6):</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {previewDocModal.approvedPrograms.map((prog, pIdx) => (
                        <div key={pIdx} className="p-1.5 bg-white border border-amber-200 rounded text-[11px] font-semibold text-slate-800">
                          • {prog}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {previewDocModal.fileData && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs font-medium flex items-center justify-between">
                    <span>Attached File: {previewDocModal.docName} ({previewDocModal.fileSize})</span>
                    <span className="badge bg-emerald-200 text-emerald-900 text-[10px] font-bold">Ready for Download</span>
                  </div>
                )}
                {previewDocModal.fileUrl && (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-xs font-medium space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span>Official PDF: <span className="font-mono text-slate-600">{previewDocModal.fileUrl}</span></span>
                      <div className="flex items-center gap-1.5">
                        <a
                          href={sanitizeUrl(previewDocModal.fileUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 bg-navy-950 text-white rounded text-[11px] font-bold hover:bg-navy-900 flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3 text-[#f5c84c]" />
                          <span>Open PDF</span>
                        </a>
                        <a
                          href={sanitizeUrl(previewDocModal.fileUrl)}
                          download={previewDocModal.docName}
                          className="px-2.5 py-1 bg-[#d4a72c] text-navy-950 rounded text-[11px] font-bold hover:bg-[#b88f22] flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" />
                          <span>Download</span>
                        </a>
                      </div>
                    </div>
                  </div>
                )}
                {previewDocModal.subReports && previewDocModal.subReports.length > 0 && (
                  <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-lg text-xs space-y-1.5">
                    <span className="font-bold text-navy-950 block">Departmental Sub-Reports:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {previewDocModal.subReports.map((sub, sIdx) => (
                        <div key={sIdx} className="p-2 bg-white border border-slate-200 rounded text-center">
                          <span className="font-bold text-navy-950 block text-[11px]">{sub.shortName || sub.discipline}</span>
                          <span className="text-[10px] text-slate-500 font-mono block mb-1">{sub.fileSize}</span>
                          <a
                            href={sanitizeUrl(sub.fileUrl)}
                            download={sub.docName}
                            className="inline-flex items-center justify-center gap-1 px-2 py-0.5 bg-[#d4a72c] text-navy-950 font-bold rounded text-[10px]"
                          >
                            <Download className="w-2.5 h-2.5" />
                            <span>Save</span>
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setPreviewDocModal(null)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
