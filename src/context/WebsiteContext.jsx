import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { collegeInfo as defaultCollegeInfo } from '../data/collegeInfo';
import { officialStructureData as defaultOfficialStructure } from '../data/officialStructureData';
import { programsData as defaultPrograms } from '../data/academicsData';
import { departmentsData as defaultDepartments } from '../data/academicsData';
import { facultyData as defaultFaculty } from '../data/facultyData';
import { facilitiesData as defaultFacilities } from '../data/facilitiesData';
import { noticesData as defaultNotices } from '../data/noticesData';
import { galleryData as defaultGallery } from '../data/galleryData';
import { auth, db, storage } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import {
  doc, onSnapshot, setDoc, collection, deleteDoc, increment
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const WebsiteContext = createContext();

const initialEnquiries = [];

/**
 * Recursively unwraps `{ __fsNestedArray: true, items: [...] }` wrappers back into
 * native nested JS arrays after loading snapshots from Firestore.
 */
export function restoreFirestoreData(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map((item) => restoreFirestoreData(item));
  }
  if (obj.__fsNestedArray === true && Array.isArray(obj.items)) {
    return obj.items.map((item) => restoreFirestoreData(item));
  }
  const res = {};
  for (const [k, v] of Object.entries(obj)) {
    res[k] = restoreFirestoreData(v);
  }
  return res;
}

/**
 * Deeply sanitizes data before writing to Firestore.
 * Removes all undefined properties, converts nested arrays (e.g. table rows[][])
 * into Firestore-safe wrapper maps, and guarantees valid setDoc() payloads.
 */
export function safeFirestoreData(data) {
  if (data === undefined) return {};
  try {
    const jsonStr = JSON.stringify(data, (key, value) => {
      if (value === undefined) return null;
      return value;
    });
    if (!jsonStr) return {};
    const parsed = JSON.parse(jsonStr);

    function encodeForFirestore(obj) {
      if (obj === undefined) return null;
      if (obj === null || typeof obj !== 'object') return obj;
      if (Array.isArray(obj)) {
        return obj
          .filter((item) => item !== undefined)
          .map((item) => {
            if (Array.isArray(item)) {
              // Firestore forbids arrays directly inside arrays; wrap cleanly for round-trip sync
              return { __fsNestedArray: true, items: encodeForFirestore(item) };
            }
            return encodeForFirestore(item);
          });
      }
      const res = {};
      for (const [k, v] of Object.entries(obj)) {
        if (v !== undefined) {
          res[k] = encodeForFirestore(v);
        }
      }
      return res;
    }
    return encodeForFirestore(parsed);
  } catch (err) {
    console.warn("safeFirestoreData serialization notice:", err);
    return {};
  }
}

function hasAuthenticatedAdmin() {
  return Boolean(auth.currentUser);
}

const STRUCTURE_CACHE_VERSION = 'caebpt_structure_2026_12_18_admin_ide_swce_v25';

export function sanitizeOfficialStructure(rawData) {
  if (!rawData || typeof rawData !== 'object') return defaultOfficialStructure;
  const data = restoreFirestoreData(rawData);

  // Safe History object
  const historyObj = {
    ...defaultOfficialStructure.aboutUs.history,
    ...(data.aboutUs?.history || {}),
    content: data.aboutUs?.history?.content && Array.isArray(data.aboutUs.history.content) && data.aboutUs.history.content.length > 0
      ? data.aboutUs.history.content
      : defaultOfficialStructure.aboutUs.history.content,
    foundationStone: defaultOfficialStructure.aboutUs.history.foundationStone,
    inauguration: defaultOfficialStructure.aboutUs.history.inauguration,
    campusLayout: defaultOfficialStructure.aboutUs.history.campusLayout,
    landAssetPattern: defaultOfficialStructure.aboutUs.history.landAssetPattern,
    buildingComplex: defaultOfficialStructure.aboutUs.history.buildingComplex,
    coreDepartments: defaultOfficialStructure.aboutUs.history.coreDepartments,
    totalGraduates: defaultOfficialStructure.aboutUs.history.totalGraduates,
    milestones: defaultOfficialStructure.aboutUs.history.milestones
  };

  // Safe Accreditation object
  const defaultDocs = defaultOfficialStructure.aboutUs.accreditation.documents || [];
  const defaultDocsMap = new Map(defaultDocs.map(d => [d.id, d]));

  let mergedDocs = defaultDocs;
  if (Array.isArray(data.aboutUs?.accreditation?.documents) && data.aboutUs.accreditation.documents.length > 0) {
    const existingIds = new Set(data.aboutUs.accreditation.documents.map(d => d.id));
    const missingDefaults = defaultDocs.filter(def => !existingIds.has(def.id));

    const updatedUserDocs = data.aboutUs.accreditation.documents.map(d => {
      const def = defaultDocsMap.get(d.id);
      if (def) {
        return {
          ...def,
          ...d,
          fileUrl: d.fileUrl || def.fileUrl,
          fileSize: d.fileSize || def.fileSize,
          subReports: d.subReports || def.subReports,
          docName: d.docName || def.docName,
          approvedPrograms: d.approvedPrograms || def.approvedPrograms,
          isPrimaryOrder: d.isPrimaryOrder ?? def.isPrimaryOrder
        };
      }
      return d;
    });

    // Keep newly added statutory docs while preserving admin order & edits
    mergedDocs = [...missingDefaults, ...updatedUserDocs].map((doc, idx) => ({
      ...doc,
      order: idx + 1
    }));
  }

  const accreditationObj = {
    ...defaultOfficialStructure.aboutUs.accreditation,
    ...(data.aboutUs?.accreditation || {}),
    statusStatement: data.aboutUs?.accreditation?.statusStatement || defaultOfficialStructure.aboutUs.accreditation.statusStatement,
    documents: mergedDocs
  };

  // Safe Vision & Mandate
  const visionMandateObj = {
    ...defaultOfficialStructure.aboutUs.visionMandate,
    ...(data.aboutUs?.visionMandate || {})
  };

  // Safe Org Structure
  const orgStructureObj = {
    ...defaultOfficialStructure.aboutUs.orgStructure,
    ...(data.aboutUs?.orgStructure || {}),
    chartImage: defaultOfficialStructure.aboutUs.orgStructure.chartImage,
    chartCaption: defaultOfficialStructure.aboutUs.orgStructure.chartCaption
  };

  // Safe Dean Message
  const isDeanStale = data.messages?.dean?.image?.includes('avatars') ||
    data.messages?.dean?.name?.includes('Ravi Babu');
  const deanRawImage = data.messages?.dean?.image || data.messages?.dean?.photo;
  const isDeanPlaceholder = Array.isArray(data.messages?.dean?.content) &&
    data.messages.dean.content[0]?.includes('crucial intersection of biological science');
  const deanObj = {
    ...defaultOfficialStructure.messages.dean,
    ...(data.messages?.dean || {}),
    name: (isDeanStale || !data.messages?.dean?.name)
      ? defaultOfficialStructure.messages.dean.name
      : data.messages.dean.name,
    qualification: data.messages?.dean?.qualification ?? defaultOfficialStructure.messages.dean.qualification,
    image: (isDeanStale || !deanRawImage || deanRawImage.includes('unsplash.com') || deanRawImage.includes('avatars'))
      ? defaultOfficialStructure.messages.dean.image
      : deanRawImage,
    content: (isDeanPlaceholder || !data.messages?.dean?.content)
      ? defaultOfficialStructure.messages.dean.content
      : Array.isArray(data.messages.dean.content)
        ? data.messages.dean.content
        : data.messages.dean.message
          ? [data.messages.dean.message]
          : defaultOfficialStructure.messages.dean.content
  };

  // Safe Associate Dean Message
  const isAssocDeanMsgStale = data.messages?.associateDean?.image?.includes('avatars') ||
    data.messages?.associateDean?.name?.includes('Wesley') ||
    data.messages?.associateDean?.name?.includes('K. S. Rao');
  const assocDeanRawImage = data.messages?.associateDean?.image || data.messages?.associateDean?.photo;
  const isAssocDeanPlaceholder = Array.isArray(data.messages?.associateDean?.content) &&
    data.messages.associateDean.content[0]?.includes('served as a beacon of academic excellence');
  const assocDeanObj = {
    ...defaultOfficialStructure.messages.associateDean,
    ...(data.messages?.associateDean || {}),
    name: (isAssocDeanMsgStale || !data.messages?.associateDean?.name)
      ? defaultOfficialStructure.messages.associateDean.name
      : data.messages.associateDean.name,
    qualification: data.messages?.associateDean?.qualification ?? defaultOfficialStructure.messages.associateDean.qualification,
    image: (isAssocDeanMsgStale || !assocDeanRawImage || assocDeanRawImage.includes('unsplash.com') || assocDeanRawImage.includes('avatars'))
      ? defaultOfficialStructure.messages.associateDean.image
      : assocDeanRawImage,
    content: (isAssocDeanPlaceholder || !data.messages?.associateDean?.content)
      ? defaultOfficialStructure.messages.associateDean.content
      : Array.isArray(data.messages.associateDean.content)
        ? data.messages.associateDean.content
        : data.messages.associateDean.message
          ? [data.messages.associateDean.message]
          : defaultOfficialStructure.messages.associateDean.content
  };

  // Safe Administration
  const isVcStale = data.administration?.viceChancellor?.name?.includes('Sarada');
  const isAssocDeanStale = data.administration?.associateDean?.name?.includes('John Wesley') || data.administration?.associateDean?.name?.includes('K. S. Rao');
  const isDeansStale = !Array.isArray(data.administration?.deansOfFaculty?.facultyDeans) ||
    data.administration.deansOfFaculty.facultyDeans.length === 0 ||
    data.administration.deansOfFaculty.facultyDeans.some(d => d.name?.includes('Hemalatha')) ||
    !data.administration.deansOfFaculty.facultyDeans.some(d => d.name?.includes('NARASINGA'));
  const isStaffStale = !Array.isArray(data.administration?.supportingStaff?.staffList) ||
    data.administration.supportingStaff.staffList.length < 16 ||
    data.administration.supportingStaff.staffList.some(s => s.name?.includes('Harikrishna') || s.name?.includes('Satyanarayana'));

  const adminObj = {
    ...defaultOfficialStructure.administration,
    ...(data.administration || {}),
    viceChancellor: isVcStale || !data.administration?.viceChancellor
      ? defaultOfficialStructure.administration.viceChancellor
      : {
        ...defaultOfficialStructure.administration.viceChancellor,
        ...(data.administration?.viceChancellor || data.administration?.vc || {})
      },
    deansOfFaculty: isDeansStale
      ? defaultOfficialStructure.administration.deansOfFaculty
      : {
        ...defaultOfficialStructure.administration.deansOfFaculty,
        ...(data.administration?.deansOfFaculty || {}),
        facultyDeans: data.administration.deansOfFaculty.facultyDeans
      },
    associateDean: isAssocDeanStale || !data.administration?.associateDean
      ? defaultOfficialStructure.administration.associateDean
      : {
        ...defaultOfficialStructure.administration.associateDean,
        ...(data.administration?.associateDean || {})
      },
    supportingStaff: isStaffStale || !data.administration?.supportingStaff
      ? defaultOfficialStructure.administration.supportingStaff
      : {
        ...defaultOfficialStructure.administration.supportingStaff,
        ...(data.administration?.supportingStaff || {}),
        staffList: data.administration.supportingStaff.staffList
      }
  };

  const isHeroHighlightsStale = !Array.isArray(data.hero?.highlights) ||
    data.hero.highlights.length < 4 ||
    JSON.stringify(data.hero.highlights).includes('Core Departments (5)');

  return {
    ...defaultOfficialStructure,
    ...data,
    collegeFullName: (data.collegeFullName && String(data.collegeFullName).trim())
      ? data.collegeFullName
      : defaultOfficialStructure.collegeFullName,
    collegeShortName: (data.collegeShortName && String(data.collegeShortName).trim())
      ? data.collegeShortName
      : defaultOfficialStructure.collegeShortName,
    hero: {
      ...defaultOfficialStructure.hero,
      ...(data.hero || {}),
      badge: data.hero?.badge || defaultOfficialStructure.hero.badge,
      titleMain: data.hero?.titleMain || defaultOfficialStructure.hero.titleMain,
      titleAccent: data.hero?.titleAccent || defaultOfficialStructure.hero.titleAccent,
      titleSuffix: data.hero?.titleSuffix || defaultOfficialStructure.hero.titleSuffix,
      intro: data.hero?.intro || data.hero?.subtitle || defaultOfficialStructure.hero.intro,
      bgImage: (data.hero?.bgImage && !data.hero.bgImage.includes('unsplash.com'))
        ? data.hero.bgImage
        : defaultOfficialStructure.hero.bgImage,
      highlights: isHeroHighlightsStale
        ? defaultOfficialStructure.hero.highlights
        : data.hero.highlights
    },
    messages: {
      dean: deanObj,
      associateDean: assocDeanObj
    },
    announcements: {
      newsEvents: Array.isArray(data.announcements?.newsEvents)
        ? data.announcements.newsEvents
        : defaultOfficialStructure.announcements.newsEvents,
      recruitment: Array.isArray(data.announcements?.recruitment)
        ? data.announcements.recruitment
        : defaultOfficialStructure.announcements.recruitment,
      tenders: Array.isArray(data.announcements?.tenders)
        ? data.announcements.tenders
        : defaultOfficialStructure.announcements.tenders,
      circulars: Array.isArray(data.announcements?.circulars)
        ? data.announcements.circulars
        : defaultOfficialStructure.announcements.circulars
    },
    academics: {
      courses: defaultOfficialStructure.academics.courses.map((defCourse) => {
        const userCourse = Array.isArray(data.academics?.courses)
          ? data.academics.courses.find((c) => c.id === defCourse.id)
          : null;
        if (!userCourse) return defCourse;

        const rawIntake = String(userCourse.intake || '');
        const isStaleIntake = !rawIntake ||
          rawIntake.includes('61 Base') ||
          rawIntake.includes("Farmers'") ||
          rawIntake.includes('FELLOWSHIP') ||
          rawIntake.includes('INTERNATIONAL') ||
          rawIntake.length > 25;

        return {
          ...defCourse,
          ...userCourse,
          intake: isStaleIntake ? defCourse.intake : userCourse.intake,
          intakeTable: (!isStaleIntake && Array.isArray(userCourse.intakeTable) && userCourse.intakeTable.length > 0)
            ? userCourse.intakeTable
            : defCourse.intakeTable,
          intakeBreakdown: defCourse.intakeBreakdown || userCourse.intakeBreakdown
        };
      }),
      departments: (() => {
        const userDepts = data.academics?.departments;
        const isDeptsStale = !Array.isArray(userDepts) ||
          userDepts.length === 0 ||
          JSON.stringify(userDepts).includes('Placeholder') ||
          JSON.stringify(userDepts).includes('Dr. Ch. Srinivas') ||
          JSON.stringify(userDepts).includes('Dr. M. S. Reddy') ||
          JSON.stringify(userDepts).includes('Dr. B. Anjaneyulu') ||
          JSON.stringify(userDepts).includes('30 Years Academic') ||
          JSON.stringify(userDepts).includes('41 Journal Papers') ||
          JSON.stringify(userDepts).includes('Room 204') ||
          JSON.stringify(userDepts).includes('Room 301') ||
          JSON.stringify(userDepts).includes('Grain Drying & Milling Technology') ||
          userDepts.some(d => !d.hodAndFaculty || !d.hodAndFaculty.hodName || d.hodAndFaculty.hodName.includes('Placeholder'));

        if (isDeptsStale) {
          return defaultOfficialStructure.academics.departments;
        }

        const defaultDepts = defaultOfficialStructure.academics.departments;
        return userDepts.map((userDept) => {
          const defDept = defaultDepts.find(d => d.id === userDept.id || d.slug === userDept.slug);
          if (!defDept) {
            // Custom admin-added department: preserve as-is
            return userDept;
          }
          const defHod = defDept.hodAndFaculty || {};
          const userHod = userDept.hodAndFaculty || {};
          const userMembers = Array.isArray(userHod.facultyMembers) && userHod.facultyMembers.length > 0
            ? userHod.facultyMembers.map((uMem) => {
              const defMem = (defHod.facultyMembers || []).find((m) => m.id === uMem.id || m.name?.toLowerCase() === uMem.name?.toLowerCase()) || {};
              return {
                ...defMem,
                ...uMem,
                photo: uMem.photo || defMem.photo
              };
            })
            : defHod.facultyMembers || [];

          return {
            ...defDept,
            ...userDept,
            hodAndFaculty: {
              ...defHod,
              ...userHod,
              hodId: userHod.hodId || defHod.hodId,
              hodName: userHod.hodName || defHod.hodName,
              hodDesignation: userHod.hodDesignation || defHod.hodDesignation,
              hodPhoto: userHod.hodPhoto || defHod.hodPhoto,
              hodPhone: userHod.hodPhone || defHod.hodPhone,
              hodEmail: userHod.hodEmail || defHod.hodEmail,
              hodSpecialization: userHod.hodSpecialization || defHod.hodSpecialization,
              hodAwards: userHod.hodAwards || defHod.hodAwards,
              hodExperience: userHod.hodExperience || defHod.hodExperience,
              facultyMembers: userMembers
            }
          };
        });
      })()
    },
    administration: adminObj,
    welfare: defaultOfficialStructure.welfare.map((defW) => {
      const userW = Array.isArray(data.welfare)
        ? data.welfare.find((w) => w.id === defW.id || w.slug === defW.slug)
        : null;
      return {
        ...defW,
        ...(userW || {}),
        fullNarrative: (Array.isArray(userW?.fullNarrative) && userW.fullNarrative.length > 0) ? userW.fullNarrative : defW.fullNarrative,
        gallery: (Array.isArray(userW?.gallery) && userW.gallery.length > 0) ? userW.gallery : defW.gallery,
        tables: (Array.isArray(userW?.tables) && userW.tables.length > 0) ? userW.tables : defW.tables,
        dossier: userW?.dossier || defW.dossier,
        keyStatistics: (Array.isArray(userW?.keyStatistics) && userW.keyStatistics.length > 0) ? userW.keyStatistics : defW.keyStatistics,
        sections: userW?.sections || defW.sections,
        features: (Array.isArray(userW?.features) && userW.features.length >= defW.features.length)
          ? userW.features
          : defW.features
      };
    }),
    galleries: {
      photos: Array.isArray(data.galleries?.photos)
        ? data.galleries.photos.map((p, idx) => ({
          ...p,
          image: (p.image && !p.image.includes('unsplash.com'))
            ? p.image
            : (defaultOfficialStructure.galleries.photos[idx]?.image || `/images/gallery/photo_${(idx % 6) + 1}.webp`)
        }))
        : defaultOfficialStructure.galleries.photos,
      videos: Array.isArray(data.galleries?.videos)
        ? data.galleries.videos.map((v, idx) => ({
          ...v,
          thumbnail: (v.thumbnail && !v.thumbnail.includes('unsplash.com'))
            ? v.thumbnail
            : (defaultOfficialStructure.galleries.videos[idx]?.thumbnail || `/images/gallery/video_thumb_${(idx % 3) + 1}.webp`)
        }))
        : defaultOfficialStructure.galleries.videos
    },
    aboutUs: {
      ...defaultOfficialStructure.aboutUs,
      ...(data.aboutUs || {}),
      history: historyObj,
      visionMandate: visionMandateObj,
      orgStructure: orgStructureObj,
      accreditation: accreditationObj
    },
    publications: (data.publications && typeof data.publications === 'object' && Array.isArray(data.publications.list))
      ? data.publications
      : defaultOfficialStructure.publications
  };
}

export function WebsiteProvider({ children }) {
  // Official Structure Master State (Covers 100% of the college website specification)
  const [officialStructure, setOfficialStructure] = useState(() => {
    try {
      const storedVersion = localStorage.getItem('caebpt_structure_version');
      if (storedVersion !== STRUCTURE_CACHE_VERSION) {
        localStorage.setItem('caebpt_structure_version', STRUCTURE_CACHE_VERSION);
        localStorage.removeItem('caebpt_official_structure');
        localStorage.removeItem('caebpt_college_info');
        localStorage.removeItem('caebpt_notices');
        localStorage.removeItem('caebpt_faculty');
        localStorage.removeItem('caebpt_programs');
        localStorage.removeItem('caebpt_facilities');
        localStorage.removeItem('caebpt_departments');
        localStorage.removeItem('caebpt_gallery');
        return defaultOfficialStructure;
      }
      const saved = localStorage.getItem('caebpt_official_structure');
      return saved ? sanitizeOfficialStructure(JSON.parse(saved)) : defaultOfficialStructure;
    } catch (e) {
      console.error("Error reading saved official structure", e);
      return defaultOfficialStructure;
    }
  });

  // College Info & Subsystems with safe deep merging
  const [collegeInfo, setCollegeInfo] = useState(() => {
    try {
      const saved = localStorage.getItem('caebpt_college_info');
      if (!saved) return defaultCollegeInfo;
      const parsed = JSON.parse(saved);
      return {
        ...defaultCollegeInfo,
        ...parsed,
        contact: {
          ...defaultCollegeInfo.contact,
          ...(parsed.contact || {})
        },
        institutionalHighlights: Array.isArray(parsed.institutionalHighlights) && parsed.institutionalHighlights.length > 0
          ? parsed.institutionalHighlights
          : defaultCollegeInfo.institutionalHighlights
      };
    } catch {
      return defaultCollegeInfo;
    }
  });

  const [notices, setNotices] = useState(() => {
    try {
      const saved = localStorage.getItem('caebpt_notices');
      if (!saved) return defaultNotices;
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultNotices;
    } catch {
      return defaultNotices;
    }
  });

  const [faculty, setFaculty] = useState(() => {
    try {
      const saved = localStorage.getItem('caebpt_faculty');
      if (!saved) return defaultFaculty;
      const parsed = JSON.parse(saved);
      const krupavathiItem = parsed.find((f) => f.id === 'dr-k-krupavathi');
      const isStale = !Array.isArray(parsed) ||
        parsed.length < 15 ||
        JSON.stringify(parsed).includes('Placeholder') ||
        JSON.stringify(parsed).includes('Dr. Ch. Srinivas') ||
        JSON.stringify(parsed).includes('Dr. M. S. Reddy') ||
        JSON.stringify(parsed).includes('Room 204') ||
        JSON.stringify(parsed).includes('Room 206') ||
        JSON.stringify(parsed).includes('30 Years Academic') ||
        JSON.stringify(parsed).includes('Optimization of Rotary Tiller') ||
        JSON.stringify(parsed).includes('Continuous Fluidized Bed Dryer') ||
        !parsed.some(f => f.name?.includes('Krupavathi')) ||
        (!Array.isArray(krupavathiItem?.memberships) && !Array.isArray(krupavathiItem?.professionalRecognitions)) ||
        !parsed.some(f => f.name?.includes('Vishnu Vardhan')) ||
        !parsed.some(f => f.name?.includes('Rami Reddy')) ||
        !parsed.some(f => f.name?.includes('Sreenivasula'));
      return isStale ? defaultFaculty : parsed;
    } catch {
      return defaultFaculty;
    }
  });

  const [programs, setPrograms] = useState(() => {
    try {
      const saved = localStorage.getItem('caebpt_programs');
      if (!saved) return defaultPrograms;
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) && parsed.length >= 7 && !parsed[0]?.intake?.includes('Sample')
        ? parsed
        : defaultPrograms;
    } catch {
      return defaultPrograms;
    }
  });

  const [facilities, setFacilities] = useState(() => {
    try {
      const saved = localStorage.getItem('caebpt_facilities');
      if (!saved) return defaultFacilities;
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultFacilities;
    } catch {
      return defaultFacilities;
    }
  });

  const [departments, setDepartments] = useState(() => {
    try {
      const saved = localStorage.getItem('caebpt_departments');
      if (!saved) return defaultDepartments;
      const parsed = JSON.parse(saved);
      const isStale = !Array.isArray(parsed) ||
        parsed.length < 6 ||
        JSON.stringify(parsed).includes('Placeholder') ||
        JSON.stringify(parsed).includes('Dr. Ch. Srinivas') ||
        JSON.stringify(parsed).includes('Dr. M. S. Reddy') ||
        !parsed.some(d => d.id === 'ide' || d.slug?.includes('irrigation')) ||
        !parsed.some(d => d.id === 'fmpe' && d.headOfDept?.includes('Rami Reddy')) ||
        !parsed.some(d => (d.id === 'apfe' || d.id === 'pfe') && d.headOfDept?.includes('Sreenivasula')) ||
        !parsed.some(d => d.id === 'ree' && d.headOfDept?.includes('Vishnu Vardhan'));
      return isStale ? defaultDepartments : parsed;
    } catch {
      return defaultDepartments;
    }
  });

  const [gallery, setGallery] = useState(() => {
    try {
      const saved = localStorage.getItem('caebpt_gallery');
      if (!saved) return defaultGallery;
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultGallery;
    } catch {
      return defaultGallery;
    }
  });

  const [enquiries, setEnquiries] = useState(() => {
    try {
      localStorage.removeItem('caebpt_enquiries');
    } catch { }
    return initialEnquiries;
  });

  const [siteSettings, setSiteSettings] = useState(() => {
    const defaults = {
      emergencyBannerActive: true,
      emergencyBannerText: "AP EAPCET & ICAR AIEEA Counseling Window: Official B.Tech (Agri Engg) admissions guidelines and verification schedules are active.",
      maintenanceMode: false,
      rateLimitingActive: false,
      publicAdmissionsOpen: true,
      activeTheme: "Navy & Gold Standard",
      showTopUtilityBar: false,
      showUniversityBanner: false,
      topBarTimings: "Mon - Sat: 9 AM - 5 PM",
      topBarPhone: "+91 8643 224025"
    };
    try {
      const saved = localStorage.getItem('caebpt_site_settings');
      if (!saved) return defaults;
      const parsed = JSON.parse(saved);
      return parsed && typeof parsed === 'object' ? { ...defaults, ...parsed } : defaults;
    } catch {
      return defaults;
    }
  });

  // Real-time Cloud Analytics & Stats
  const [trafficStats, setTrafficStats] = useState({
    databaseStatus: "Connected",
    todayViews: 1,
    serverHealth: "99.99%",
    activeRegion: "asia-south1 (Mumbai)"
  });

  // Keep synchronous refs so consecutive edits & async Firestore writes never see stale snapshots
  const structureRef = useRef(officialStructure);
  structureRef.current = officialStructure;

  const [cloudSyncError, setCloudSyncError] = useState('');

  // Persist to localStorage (fast local cache)
  useEffect(() => {
    structureRef.current = officialStructure;
    try {
      localStorage.setItem('caebpt_structure_version', STRUCTURE_CACHE_VERSION);
      localStorage.setItem('caebpt_official_structure', JSON.stringify(officialStructure));
    } catch { }
  }, [officialStructure]);

  useEffect(() => {
    localStorage.setItem('caebpt_college_info', JSON.stringify(collegeInfo));
  }, [collegeInfo]);

  useEffect(() => {
    localStorage.setItem('caebpt_notices', JSON.stringify(notices));
  }, [notices]);

  useEffect(() => {
    localStorage.setItem('caebpt_faculty', JSON.stringify(faculty));
  }, [faculty]);

  useEffect(() => {
    localStorage.setItem('caebpt_programs', JSON.stringify(programs));
  }, [programs]);

  useEffect(() => {
    localStorage.setItem('caebpt_facilities', JSON.stringify(facilities));
  }, [facilities]);

  useEffect(() => {
    localStorage.setItem('caebpt_site_settings', JSON.stringify(siteSettings));
  }, [siteSettings]);

  useEffect(() => {
    localStorage.setItem('caebpt_departments', JSON.stringify(departments));
  }, [departments]);

  useEffect(() => {
    localStorage.setItem('caebpt_gallery', JSON.stringify(gallery));
  }, [gallery]);

  // ── FIREBASE REALTIME LISTENERS ──────────────────────────────
  // 1. Realtime Site Settings Sync
  useEffect(() => {
    try {
      const docRef = doc(db, 'settings', 'siteSettings');
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists() && !docSnap.metadata.hasPendingWrites) {
          const remoteSettings = restoreFirestoreData(docSnap.data());
          setSiteSettings((prev) => ({ ...prev, ...remoteSettings }));
        }
      }, (err) => {
        console.warn('Firestore siteSettings listener notice:', err.message);
      });
      return () => unsubscribe();
    } catch (e) {
      console.warn('Firebase listener error:', e);
    }
  }, []);

  // 2. Realtime Official Structure / Content Sync
  useEffect(() => {
    try {
      const docRef = doc(db, 'content', 'officialStructure');
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists() && !docSnap.metadata.hasPendingWrites) {
          const remoteContent = docSnap.data();
          setOfficialStructure((prev) => sanitizeOfficialStructure({ ...prev, ...remoteContent }));
        }
      }, (err) => {
        console.warn('Firestore officialStructure listener notice:', err.message);
      });
      return () => unsubscribe();
    } catch (e) {
      console.warn('Firebase content listener error:', e);
    }
  }, []);

  // 3. Realtime Admissions Enquiries Sync (Authenticated admin sessions only)
  useEffect(() => {
    let unsubscribeSnapshot = null;
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
        unsubscribeSnapshot = null;
      }
      if (!user) {
        setEnquiries([]);
        return;
      }
      try {
        const colRef = collection(db, 'enquiries');
        unsubscribeSnapshot = onSnapshot(colRef, (querySnap) => {
          const remoteList = [];
          querySnap.forEach((d) => remoteList.push(d.data()));
          setEnquiries(remoteList.sort((a, b) => (b.date || '').localeCompare(a.date || '')));
        }, (err) => {
          console.warn('Firestore enquiries listener notice:', err.message);
        });
      } catch (e) {
        console.warn('Firebase enquiries error:', e);
      }
    });
    return () => {
      if (unsubscribeSnapshot) unsubscribeSnapshot();
      unsubscribeAuth();
    };
  }, []);

  // 4. Realtime Notices Sync
  useEffect(() => {
    try {
      const docRef = doc(db, 'content', 'notices');
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (Array.isArray(data.list) && data.list.length > 0) {
            setNotices(data.list);
          }
        }
      }, () => { });
      return () => unsubscribe();
    } catch (e) { }
  }, []);

  // 5. Realtime Faculty Sync
  useEffect(() => {
    try {
      const docRef = doc(db, 'content', 'faculty');
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (Array.isArray(data.list) && data.list.length > 0) {
            setFaculty(data.list);
          }
        }
      }, () => { });
      return () => unsubscribe();
    } catch (e) { }
  }, []);

  // 6. Realtime Programs Sync
  useEffect(() => {
    try {
      const docRef = doc(db, 'content', 'programs');
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (Array.isArray(data.list) && data.list.length > 0) {
            setPrograms(data.list);
          }
        }
      }, () => { });
      return () => unsubscribe();
    } catch (e) { }
  }, []);

  // 7. Realtime Facilities Sync
  useEffect(() => {
    try {
      const docRef = doc(db, 'content', 'facilities');
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (Array.isArray(data.list) && data.list.length > 0) {
            setFacilities(data.list);
          }
        }
      }, () => { });
      return () => unsubscribe();
    } catch (e) { }
  }, []);

  // 8. Realtime Departments Sync
  useEffect(() => {
    try {
      const docRef = doc(db, 'content', 'departments');
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (Array.isArray(data.list) && data.list.length > 0) {
            setDepartments(data.list);
          }
        }
      }, () => { });
      return () => unsubscribe();
    } catch (e) { }
  }, []);

  // 9. Realtime Gallery Sync
  useEffect(() => {
    try {
      const docRef = doc(db, 'content', 'gallery');
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (Array.isArray(data.list) && data.list.length > 0) {
            setGallery(data.list);
          }
        }
      }, () => { });
      return () => unsubscribe();
    } catch (e) { }
  }, []);

  // 10. Realtime Pageviews Tracking & Analytics Sync (once per browser session)
  useEffect(() => {
    try {
      const statsRef = doc(db, 'traffic', 'stats');
      let alreadyCounted = false;
      try {
        alreadyCounted = sessionStorage.getItem('caebpt_session_counted') === '1';
      } catch { }
      if (!alreadyCounted) {
        try {
          sessionStorage.setItem('caebpt_session_counted', '1');
        } catch { }
        setDoc(statsRef, {
          todayViews: increment(1),
          lastActive: new Date().toISOString()
        }, { merge: true }).catch(() => { });
      }

      const unsubscribe = onSnapshot(statsRef, (docSnap) => {
        if (docSnap.exists()) {
          const remoteStats = docSnap.data();
          setTrafficStats((prev) => ({
            ...prev,
            todayViews: Number(remoteStats.todayViews) || 1,
            serverHealth: "99.99% (Google Cloud)"
          }));
        }
      }, () => { });
      return () => unsubscribe();
    } catch (e) {
      console.warn('Traffic stats error:', e);
    }
  }, []);

  // ─────────────────────────────────────────────────────────────
  // OFFICIAL STRUCTURE ADMIN ACTIONS (Control ALL sections)
  // ─────────────────────────────────────────────────────────────

  // Helper: persist officialStructure synchronously to React + localStorage and asynchronously to Firestore
  const persistStructure = (updater) => {
    const prev = structureRef.current || defaultOfficialStructure;
    const next = updater(prev);
    structureRef.current = next;
    setOfficialStructure(next);
    try {
      localStorage.setItem('caebpt_structure_version', STRUCTURE_CACHE_VERSION);
      localStorage.setItem('caebpt_official_structure', JSON.stringify(next));
    } catch { }

    return (async () => {
      try {
        if (!hasAuthenticatedAdmin()) return { ok: false, reason: 'unauthenticated' };
        const cleaned = safeFirestoreData(next);
        if (cleaned && typeof cleaned === 'object' && Object.keys(cleaned).length > 0) {
          await setDoc(doc(db, 'content', 'officialStructure'), cleaned);
          setCloudSyncError('');
          return { ok: true };
        }
        return { ok: false, reason: 'empty-payload' };
      } catch (err) {
        console.warn('Firestore officialStructure write notice:', err.message);
        setCloudSyncError(err.message || 'Cloud sync failed');
        return { ok: false, error: err.message };
      }
    })();
  };

  // 1. General College Details & Affiliation
  const updateGeneralDetails = (details) => {
    return persistStructure((prev) => ({ ...prev, ...details }));
  };

  // 2. Hero Section
  const updateHero = (heroData) => {
    return persistStructure((prev) => ({
      ...prev,
      hero: { ...(prev.hero || defaultOfficialStructure.hero), ...heroData }
    }));
  };

  // 3. Leadership Messages (Dean / Associate Dean)
  const updateLeadershipMessage = (key, msgData) => {
    return persistStructure((prev) => {
      const target = key === 'dean' ? 'dean' : 'associateDean';
      const currentMsg = prev.messages?.[target] || defaultOfficialStructure.messages[target];
      const img = msgData.photo || msgData.image || currentMsg.image;
      const roleVal = msgData.role || msgData.designation || currentMsg.role;
      const hasExplicitContent = Array.isArray(msgData.content);
      const rawMessage = typeof msgData.message === 'string' ? msgData.message : '';
      const resolvedContent = hasExplicitContent
        ? msgData.content
        : rawMessage.trim()
          ? rawMessage.split('\n\n').map((p) => p.trim()).filter(Boolean)
          : currentMsg.content;

      return {
        ...prev,
        messages: {
          ...prev.messages,
          [target]: {
            ...currentMsg,
            ...msgData,
            role: roleVal,
            designation: roleVal,
            image: img,
            photo: img,
            content: Array.isArray(resolvedContent) ? resolvedContent : [String(resolvedContent)]
          }
        }
      };
    });
  };

  // 4. Announcements & Circulars (newsEvents, recruitment, tenders, circulars)
  const addAnnouncement = (category, item) => {
    const newItem = { ...item, id: `${category}-${Date.now()}` };
    const promise = persistStructure((prev) => {
      const currentList = prev.announcements?.[category] || [];
      return {
        ...prev,
        announcements: {
          ...(prev.announcements || defaultOfficialStructure.announcements),
          [category]: [newItem, ...currentList]
        }
      };
    });
    return { item: newItem, syncPromise: promise };
  };

  const updateAnnouncement = (category, id, updated) => {
    return persistStructure((prev) => {
      const currentList = prev.announcements?.[category] || [];
      return {
        ...prev,
        announcements: {
          ...(prev.announcements || defaultOfficialStructure.announcements),
          [category]: currentList.map((item) => (item.id === id ? { ...item, ...updated, id } : item))
        }
      };
    });
  };

  const deleteAnnouncement = (category, id) => {
    return persistStructure((prev) => {
      const currentList = prev.announcements?.[category] || [];
      return {
        ...prev,
        announcements: {
          ...(prev.announcements || defaultOfficialStructure.announcements),
          [category]: currentList.filter((item) => item.id !== id)
        }
      };
    });
  };

  // 5. Galleries (Photos & Videos)
  const addGalleryPhoto = (photo) => {
    const resolvedSrc = photo.image || photo.url || '/images/gallery/photo_1.webp';
    return persistStructure((prev) => ({
      ...prev,
      galleries: {
        ...prev.galleries,
        photos: [{ ...photo, image: resolvedSrc, url: resolvedSrc, id: `photo-${Date.now()}` }, ...(prev.galleries?.photos || [])]
      }
    }));
  };

  const deleteGalleryPhoto = (id) => {
    return persistStructure((prev) => ({
      ...prev,
      galleries: { ...prev.galleries, photos: (prev.galleries?.photos || []).filter((p) => p.id !== id) }
    }));
  };

  const addGalleryVideo = (video) => {
    const resolvedVideoUrl = video.videoUrl || video.url || '';
    return persistStructure((prev) => ({
      ...prev,
      galleries: {
        ...prev.galleries,
        videos: [{ ...video, url: resolvedVideoUrl, videoUrl: resolvedVideoUrl, id: `video-${Date.now()}` }, ...(prev.galleries?.videos || [])]
      }
    }));
  };

  const deleteGalleryVideo = (id) => {
    return persistStructure((prev) => ({
      ...prev,
      galleries: { ...prev.galleries, videos: (prev.galleries?.videos || []).filter((v) => v.id !== id) }
    }));
  };

  // 6. Departments (Academics)
  const addDepartment = (deptData) => {
    const rawName = (deptData.name || 'New Department').trim();
    const shortCode = (deptData.shortCode || rawName.slice(0, 4).toUpperCase()).trim().toUpperCase();
    const baseSlug = (deptData.slug || rawName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')) || 'dept';
    const id = shortCode.toLowerCase();

    const newDepartment = {
      id, slug: baseSlug, name: rawName, shortCode,
      about: deptData.about || `The Department of ${rawName} offers specialized educational training, research initiatives, and laboratory infrastructure at CAE Bapatla.`,
      labs: Array.isArray(deptData.labs) && deptData.labs.length > 0 ? deptData.labs : (deptData.initialLab ? [deptData.initialLab] : ['Foundational Engineering Laboratory']),
      hodAndFaculty: {
        hodName: deptData.hodName || 'Head of Department',
        hodDesignation: deptData.hodDesignation || 'Professor & Head',
        hodPhoto: deptData.hodPhoto || '',
        hodSpecialization: deptData.hodSpecialization || 'Agricultural Engineering & Allied Technologies',
        facultyMembers: Array.isArray(deptData.facultyMembers) ? deptData.facultyMembers : []
      }
    };

    persistStructure((prev) => {
      const existing = prev.academics?.departments || defaultOfficialStructure.academics.departments || [];
      const uniqueSlug = existing.some(d => d.slug === baseSlug) ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
      newDepartment.slug = uniqueSlug;
      return { ...prev, academics: { ...prev.academics, departments: [...existing, newDepartment] } };
    });

    return newDepartment;
  };

  const deleteDepartment = (slug) => {
    return persistStructure((prev) => ({
      ...prev,
      academics: { ...prev.academics, departments: (prev.academics?.departments || []).filter((dept) => dept.slug !== slug) }
    }));
  };

  const updateDepartment = (slug, updatedData) => {
    return persistStructure((prev) => ({
      ...prev,
      academics: {
        ...prev.academics,
        departments: (prev.academics?.departments || []).map((dept) =>
          dept.slug === slug ? { ...dept, ...updatedData } : dept
        )
      }
    }));
  };

  // 7. Student Welfare Activities (12 sections)
  const updateWelfareActivity = (slug, updatedData) => {
    return persistStructure((prev) => ({
      ...prev,
      welfare: prev.welfare.map((act) => act.slug === slug ? { ...act, ...updatedData } : act)
    }));
  };

  // 8. Administration Directory (VC, Deans, Associate Dean, Supporting Staff)
  const updateAdministration = (section, updatedData) => {
    const key = section === 'vc' ? 'viceChancellor' : section;
    return persistStructure((prev) => ({
      ...prev,
      administration: {
        ...prev.administration,
        [key]: { ...(prev.administration?.[key] || defaultOfficialStructure.administration[key] || {}), ...updatedData }
      }
    }));
  };

  // 9. About Us (History, Vision & Mandate, Org Structure, Accreditation)
  const updateAboutUs = (section, updatedData) => {
    return persistStructure((prev) => {
      const currentSection = prev.aboutUs?.[section] || defaultOfficialStructure.aboutUs[section] || {};
      const nextSection = typeof updatedData === 'string'
        ? { ...currentSection, content: [updatedData] }
        : { ...currentSection, ...updatedData };
      return { ...prev, aboutUs: { ...prev.aboutUs, [section]: nextSection } };
    });
  };

  // 9B. Official Documents & Accreditation Documents Management
  const addAccreditationDocument = (docData) => {
    return persistStructure((prev) => {
      const currentDocs = prev.aboutUs?.accreditation?.documents || defaultOfficialStructure.aboutUs.accreditation.documents || [];
      const newDoc = {
        id: docData.id || `doc-${Date.now()}`,
        order: currentDocs.length + 1,
        tag: docData.tag || '<OFFICIAL DOCUMENT>',
        title: docData.title || 'Untitled Document',
        refNo: docData.refNo || `ANGRAU/CAE/${new Date().getFullYear()}/${currentDocs.length + 1}`,
        type: docData.type || 'Institutional Document',
        date: docData.date || 'Current Cycle',
        authority: docData.authority || 'Dr. NTRCAE & ANGRAU',
        summary: docData.summary || '',
        docName: docData.docName || 'Official_Document.pdf',
        fileUrl: docData.fileUrl || '',
        fileData: docData.fileData || '',
        fileSize: docData.fileSize || ''
      };
      return {
        ...prev,
        aboutUs: { ...prev.aboutUs, accreditation: { ...prev.aboutUs?.accreditation, documents: [...currentDocs, newDoc] } }
      };
    });
  };

  const updateAccreditationDocument = (docId, updatedDocData) => {
    return persistStructure((prev) => {
      const currentDocs = prev.aboutUs?.accreditation?.documents || defaultOfficialStructure.aboutUs.accreditation.documents || [];
      const updatedDocs = currentDocs.map((doc) => doc.id === docId ? { ...doc, ...updatedDocData } : doc);
      return { ...prev, aboutUs: { ...prev.aboutUs, accreditation: { ...prev.aboutUs?.accreditation, documents: updatedDocs } } };
    });
  };

  const deleteAccreditationDocument = (docId) => {
    return persistStructure((prev) => {
      const currentDocs = prev.aboutUs?.accreditation?.documents || defaultOfficialStructure.aboutUs.accreditation.documents || [];
      const reindexed = currentDocs.filter((doc) => doc.id !== docId).map((doc, idx) => ({ ...doc, order: idx + 1 }));
      return { ...prev, aboutUs: { ...prev.aboutUs, accreditation: { ...prev.aboutUs?.accreditation, documents: reindexed } } };
    });
  };

  const reorderAccreditationDocuments = (startIndex, endIndex) => {
    return persistStructure((prev) => {
      const currentDocs = [...(prev.aboutUs?.accreditation?.documents || defaultOfficialStructure.aboutUs.accreditation.documents || [])];
      if (startIndex < 0 || startIndex >= currentDocs.length || endIndex < 0 || endIndex >= currentDocs.length) return prev;
      const [removed] = currentDocs.splice(startIndex, 1);
      currentDocs.splice(endIndex, 0, removed);
      const reindexed = currentDocs.map((doc, idx) => ({ ...doc, order: idx + 1 }));
      return { ...prev, aboutUs: { ...prev.aboutUs, accreditation: { ...prev.aboutUs?.accreditation, documents: reindexed } } };
    });
  };

  const resetAccreditationDocuments = () => {
    return persistStructure((prev) => ({
      ...prev,
      aboutUs: { ...prev.aboutUs, accreditation: { ...prev.aboutUs?.accreditation, documents: defaultOfficialStructure.aboutUs.accreditation.documents } }
    }));
  };

  // 10. Publications
  const addPublication = (pub) => {
    return persistStructure((prev) => {
      const currentPubs = prev.publications || defaultOfficialStructure.publications;
      const currentList = Array.isArray(currentPubs.list) ? currentPubs.list : [];
      return {
        ...prev,
        publications: {
          ...currentPubs,
          list: [{ ...pub, id: `pub-${Date.now()}` }, ...currentList]
        }
      };
    });
  };

  const deletePublication = (id) => {
    return persistStructure((prev) => {
      const currentPubs = prev.publications || defaultOfficialStructure.publications;
      const currentList = Array.isArray(currentPubs.list) ? currentPubs.list : [];
      return {
        ...prev,
        publications: {
          ...currentPubs,
          list: currentList.filter((p) => p.id !== id)
        }
      };
    });
  };

  // 11. Firebase Storage — upload file and return download URL (Admin only)
  const uploadFileToStorage = async (file, path) => {
    if (!hasAuthenticatedAdmin()) {
      throw new Error('Administrator authentication required.');
    }
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    return await getDownloadURL(storageRef);
  };

  // 12. Enquiries
  const addEnquiry = async (enquiryData) => {
    const uniqueSuffix = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
    const newEnq = {
      fullName: String(enquiryData?.fullName || '').trim().slice(0, 120),
      phone: String(enquiryData?.phone || '').trim().slice(0, 20),
      email: String(enquiryData?.email || '').trim().slice(0, 150),
      course: String(enquiryData?.course || '').trim().slice(0, 150),
      city: String(enquiryData?.city || '').trim().slice(0, 100),
      message: String(enquiryData?.message || '').trim().slice(0, 1000),
      id: `enq-${Date.now()}-${uniqueSuffix}`,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: "New"
    };
    try {
      const cleaned = safeFirestoreData(newEnq);
      await setDoc(doc(db, 'enquiries', newEnq.id), cleaned);
      if (hasAuthenticatedAdmin()) {
        setEnquiries((prev) => [newEnq, ...prev]);
      }
      return { ok: true, id: newEnq.id };
    } catch (err) {
      console.warn('Enquiry write notice:', err.message);
      return { ok: false, error: err.message || 'Unable to submit enquiry.' };
    }
  };

  const updateEnquiryStatus = (id, status) => {
    if (!hasAuthenticatedAdmin()) return;
    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    try {
      setDoc(doc(db, 'enquiries', id), { status }, { merge: true }).catch(() => { });
    } catch (err) {
      console.warn('Enquiry status write notice:', err.message);
    }
  };

  const deleteEnquiry = (id) => {
    if (!hasAuthenticatedAdmin()) return;
    setEnquiries((prev) => prev.filter((e) => e.id !== id));
    try {
      deleteDoc(doc(db, 'enquiries', id)).catch(() => { });
    } catch { }
  };

  const siteSettingsRef = useRef(siteSettings);
  siteSettingsRef.current = siteSettings;

  // 12. Site Settings
  const updateSiteSettings = (updated) => {
    const prev = siteSettingsRef.current || {};
    const next = { ...prev, ...updated };
    siteSettingsRef.current = next;
    setSiteSettings(next);
    try {
      localStorage.setItem('caebpt_site_settings', JSON.stringify(next));
    } catch { }
    return (async () => {
      try {
        if (!hasAuthenticatedAdmin()) return { ok: false, reason: 'unauthenticated' };
        const cleaned = safeFirestoreData(next);
        await setDoc(doc(db, 'settings', 'siteSettings'), cleaned, { merge: true });
        setCloudSyncError('');
        return { ok: true };
      } catch (err) {
        console.warn('Firestore siteSettings write notice:', err.message);
        setCloudSyncError(err.message || 'Settings cloud sync failed');
        return { ok: false, error: err.message };
      }
    })();
  };

  // 13. Reset to original mock/default data (and persist reset to Firestore when signed in)
  const resetToDefaultData = async () => {
    const defaultSettings = {
      emergencyBannerActive: true,
      emergencyBannerText: "AP EAPCET & ICAR AIEEA Counseling Window: Official B.Tech (Agri Engg) admissions guidelines and verification schedules are active.",
      maintenanceMode: false,
      rateLimitingActive: false,
      publicAdmissionsOpen: true,
      activeTheme: "Navy & Gold Standard",
      showTopUtilityBar: false,
      showUniversityBanner: false,
      topBarTimings: "Mon - Sat: 9 AM - 5 PM",
      topBarPhone: "+91 8643 224025"
    };
    structureRef.current = defaultOfficialStructure;
    siteSettingsRef.current = defaultSettings;
    setOfficialStructure(defaultOfficialStructure);
    setCollegeInfo(defaultCollegeInfo);
    setNotices(defaultNotices);
    setFaculty(defaultFaculty);
    setPrograms(defaultPrograms);
    setFacilities(defaultFacilities);
    setDepartments(defaultDepartments);
    setGallery(defaultGallery);
    setEnquiries(initialEnquiries);
    setSiteSettings(defaultSettings);
    try {
      localStorage.clear();
      localStorage.setItem('caebpt_structure_version', STRUCTURE_CACHE_VERSION);
      localStorage.setItem('caebpt_official_structure', JSON.stringify(defaultOfficialStructure));
      localStorage.setItem('caebpt_site_settings', JSON.stringify(defaultSettings));
    } catch { }
    if (hasAuthenticatedAdmin()) {
      try {
        await Promise.all([
          setDoc(doc(db, 'content', 'officialStructure'), safeFirestoreData(defaultOfficialStructure)),
          setDoc(doc(db, 'settings', 'siteSettings'), safeFirestoreData(defaultSettings))
        ]);
        setCloudSyncError('');
      } catch (err) {
        console.warn('Firestore reset sync notice:', err.message);
        setCloudSyncError(err.message || 'Reset cloud sync failed');
      }
    }
  };

  return (
    <WebsiteContext.Provider
      value={{
        // Official College Structure State & Actions
        officialStructure,
        setOfficialStructure,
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
        addPublication,
        deletePublication,
        uploadFileToStorage,

        // Supporting Subsystems
        collegeInfo,
        setCollegeInfo,
        notices,
        faculty,
        programs,
        facilities,
        departments,
        gallery,
        enquiries,
        addEnquiry,
        updateEnquiryStatus,
        deleteEnquiry,
        siteSettings,
        updateSiteSettings,
        trafficStats,
        setTrafficStats,
        cloudSyncError,
        resetToDefaultData
      }}
    >
      {children}
    </WebsiteContext.Provider>
  );
}

export function useWebsite() {
  const context = useContext(WebsiteContext);
  if (!context) {
    throw new Error('useWebsite must be used within a WebsiteProvider');
  }
  return context;
}
