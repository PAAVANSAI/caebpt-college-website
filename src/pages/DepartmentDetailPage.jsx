import React, { useState, useRef, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import PageBanner from '../components/PageBanner';
import Lightbox from '../components/Lightbox';
import { useWebsite } from '../context/WebsiteContext';
import { officialStructureData } from '../data/officialStructureData';
import { facultyData, getFacultyById } from '../data/facultyData';
import {
  Building2,
  Layers,
  Users,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Mail,
  Phone,
  BookOpen,
  Cpu,
  Compass,
  Sparkles,
  ExternalLink,
  Table as TableIcon,
  Download,
  Maximize2
} from 'lucide-react';

export default function DepartmentDetailPage() {
  const { deptSlug } = useParams();
  const { officialStructure } = useWebsite();
  const departments = officialStructure?.academics?.departments || officialStructureData.academics.departments;

  const normalizedSlug = (deptSlug || '').toLowerCase().replace(/-engineering$/, '');
  const matchedDept = departments.find((d) => {
    const dNorm = (d.slug || '').toLowerCase().replace(/-engineering$/, '');
    return (
      d.slug === deptSlug ||
      d.id === deptSlug ||
      d.shortCode?.toLowerCase() === deptSlug?.toLowerCase() ||
      dNorm === normalizedSlug ||
      (deptSlug?.includes('irrigation') && d.id === 'ide') ||
      (deptSlug?.includes('renewable') && d.id === 'ree') ||
      (deptSlug?.includes('conservation') && d.id === 'swce') ||
      (deptSlug?.includes('machinery') && d.id === 'fmpe') ||
      (deptSlug?.includes('food') && (d.id === 'apfe' || d.id === 'pfe')) ||
      (deptSlug?.includes('basic') && d.id === 'beas')
    );
  });

  const isNotFound = Boolean(deptSlug && !matchedDept);
  const activeMatchedDept = matchedDept || departments[0];

  const officialDept =
    officialStructureData.academics.departments.find(
      (d) => d.id === activeMatchedDept?.id || d.slug === activeMatchedDept?.slug || d.shortCode === activeMatchedDept?.shortCode
    ) || officialStructureData.academics.departments[0];

  // Guaranteed verified HOD and Faculty resolution:
  // Merges official verified photos and IDs so stale localStorage or Firestore snapshots never drop photos
  const defHod = officialDept?.hodAndFaculty || {};
  const userHod = activeMatchedDept?.hodAndFaculty || {};

  // Neutral fallback silhouette if photo is unavailable
  const DEFAULT_AVATAR = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2394a3b8'%3E%3Cpath d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3E%3C/svg%3E";

  const hodFacultyProfile = facultyData.find(f => 
    (defHod.hodId && f.id === defHod.hodId) || 
    (defHod.hodName && f.name?.toLowerCase() === defHod.hodName?.toLowerCase()) ||
    (defHod.hodName && f.fullName?.toLowerCase() === defHod.hodName?.toLowerCase())
  );
  const resolvedHodPhoto = userHod.hodPhoto || defHod.hodPhoto || hodFacultyProfile?.avatar || DEFAULT_AVATAR;
  const resolvedHodId = userHod.hodId || defHod.hodId || hodFacultyProfile?.id || (defHod.hodName ? defHod.hodName.toLowerCase().replace(/[^a-z0-9]+/g, '-') : null);

  const rawFacultyList =
    Array.isArray(userHod.facultyMembers) && userHod.facultyMembers.length > 0
      ? userHod.facultyMembers
      : defHod.facultyMembers || [];

  const resolvedFacultyMembers = rawFacultyList
    .filter((fac) => !resolvedHodId || fac.id !== resolvedHodId)
    .map((fac) => {
      const defFac = (defHod.facultyMembers || []).find(
        (m) => m.id === fac.id || m.name?.toLowerCase() === fac.name?.toLowerCase()
      ) || {};
      const facultyProfile = facultyData.find(f =>
        f.id === fac.id ||
        f.name?.toLowerCase() === fac.name?.toLowerCase() ||
        f.fullName?.toLowerCase() === fac.name?.toLowerCase()
      );
      const authenticPhoto = fac.photo || defFac.photo || facultyProfile?.avatar || DEFAULT_AVATAR;
      const canonicalId = fac.id || defFac.id || facultyProfile?.id || fac.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      return {
        ...defFac,
        ...fac,
        id: canonicalId,
        photo: authenticPhoto,
        qual: fac.qual || defFac.qual || facultyProfile?.qualification,
        specialization: fac.specialization || defFac.specialization || facultyProfile?.specialization,
        awards: (Array.isArray(fac.awards) && fac.awards.length > 0 ? fac.awards : null) ||
                (Array.isArray(defFac.awards) && defFac.awards.length > 0 ? defFac.awards : null) ||
                facultyProfile?.awards || [],
        administrativeRoles: (Array.isArray(fac.administrativeRoles) && fac.administrativeRoles.length > 0 ? fac.administrativeRoles : null) ||
                             (Array.isArray(defFac.administrativeRoles) && defFac.administrativeRoles.length > 0 ? defFac.administrativeRoles : null) ||
                             facultyProfile?.administrativeRoles || []
      };
    });

  const resolvedLabPhotos =
    Array.isArray(officialDept?.labPhotos) &&
    officialDept.labPhotos.length > (activeMatchedDept?.labPhotos?.length || 0)
      ? officialDept.labPhotos
      : activeMatchedDept?.labPhotos || officialDept?.labPhotos || [];

  const currentDept = {
    ...officialDept,
    ...activeMatchedDept,
    courseCategories: officialDept?.courseCategories,
    ugCourses: officialDept?.ugCourses,
    labPhotos: resolvedLabPhotos,
    hodAndFaculty: {
      ...defHod,
      ...userHod,
      hodId: resolvedHodId,
      hodName: userHod.hodName || defHod.hodName,
      hodDesignation: userHod.hodDesignation || defHod.hodDesignation,
      hodPhoto: resolvedHodPhoto,
      hodPhone: userHod.hodPhone || defHod.hodPhone,
      hodEmail: userHod.hodEmail || defHod.hodEmail,
      hodSpecialization: userHod.hodSpecialization || defHod.hodSpecialization,
      facultyMembers: resolvedFacultyMembers
    }
  };

  const deckPhotos = currentDept.labPhotos || [];
  const deckRef = useRef(null);
  const deckRafRef = useRef(null);
  const [deckState, setDeckState] = useState({ page: 0, totalPages: 1, canPrev: false, canNext: false });
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const syncDeckMetrics = () => {
    const el = deckRef.current;
    if (!el) return;
    const step = (el.clientWidth || 1) + 16;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const left = el.scrollLeft;
    const pages = Math.max(1, Math.ceil((el.scrollWidth + 16) / step - 0.05));
    const curPage =
      maxScroll <= 4
        ? 0
        : left >= maxScroll - 4
          ? pages - 1
          : Math.min(pages - 1, Math.round(left / step));
    setDeckState((prev) =>
      prev.page === curPage &&
      prev.totalPages === pages &&
      prev.canPrev === (left > 4) &&
      prev.canNext === (left < maxScroll - 4)
        ? prev
        : {
            page: curPage,
            totalPages: pages,
            canPrev: left > 4,
            canNext: left < maxScroll - 4
          }
    );
  };

  const handleDeckScroll = () => {
    if (deckRafRef.current) return;
    deckRafRef.current = requestAnimationFrame(() => {
      deckRafRef.current = null;
      syncDeckMetrics();
    });
  };

  useEffect(() => {
    if (deckRef.current) {
      deckRef.current.scrollLeft = 0;
    }
    setLightboxIndex(null);
    const rafId = requestAnimationFrame(syncDeckMetrics);
    window.addEventListener('resize', syncDeckMetrics);
    return () => {
      cancelAnimationFrame(rafId);
      if (deckRafRef.current) cancelAnimationFrame(deckRafRef.current);
      window.removeEventListener('resize', syncDeckMetrics);
    };
  }, [currentDept.id, deckPhotos.length]);

  const slideDeckBy = (direction) => {
    const el = deckRef.current;
    if (!el) return;
    const step = el.clientWidth + 16;
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const slideDeckToPage = (targetPage) => {
    const el = deckRef.current;
    if (!el) return;
    const step = el.clientWidth + 16;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const targetLeft = Math.min(maxScroll, targetPage * step);
    el.scrollTo({ left: targetLeft, behavior: 'smooth' });
  };

  const lightboxImages = deckPhotos.map((p) => ({
    image: p.image,
    title: p.caption,
    caption: p.subtext || p.caption,
    category: `${currentDept.shortCode} Laboratory & Field Facility`
  }));

  if (isNotFound) {
    return (
      <div>
        <PageBanner
          title="Department Not Found"
          subtitle="The requested department page could not be found."
          tag="Navigation Error"
          breadcrumb={[{ name: "Departments", link: "/departments" }, { name: "Not Found" }]}
        />
        <section className="section-padding bg-slate-50 border-b border-slate-200">
          <div className="container max-w-xl mx-auto text-center bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-4">
            <div className="w-14 h-14 rounded-full bg-amber-50 border border-amber-200 text-[#854d0e] font-heading font-extrabold text-lg flex items-center justify-center mx-auto">
              404
            </div>
            <h2 className="font-heading text-xl font-extrabold text-navy-950">Department Not Found</h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Please select a valid academic department from the directory below.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link to="/departments" className="btn btn-primary btn-sm text-xs font-bold inline-flex items-center gap-1.5" style={{ textDecoration: 'none' }}>
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Departments</span>
              </Link>
              <Link to="/" className="btn btn-outline btn-sm text-xs font-bold" style={{ textDecoration: 'none' }}>
                Return Home
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div>
      <PageBanner
        title={`Department of ${currentDept.name}`}
        subtitle={`Specialized division for teaching, testing, and applied research in ${currentDept.shortCode}.`}
        tag="Academic Department"
        breadcrumb={[
          { name: "Departments", link: "/departments" },
          { name: currentDept.shortCode }
        ]}
      />

      <section className="section-padding bg-slate-50 border-b border-slate-200">
        <div className="container max-w-5xl mx-auto space-y-10">
          {/* Quick Department Switcher */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
            {departments.map((d) => (
              <Link
                key={d.id}
                to={`/departments/${d.slug}`}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border whitespace-nowrap ${
                  d.slug === currentDept.slug || d.id === currentDept.id
                    ? 'bg-[#0b1a2e] text-[#f5c84c] border-[#0b1a2e] shadow-xs ring-1 ring-[#f5c84c]/50 font-extrabold'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-200'
                }`}
                style={{ textDecoration: 'none' }}
              >
                {d.shortCode} • {d.name.split(' ')[0]}
              </Link>
            ))}
          </div>

          {/* SUBSECTION 1: ABOUT THE DEPARTMENT */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-[#854d0e] text-xs font-extrabold uppercase tracking-wider mb-1">
                  <Building2 className="w-4 h-4 text-[#d4a72c]" />
                  <span>Institutional Overview</span>
                </div>
                <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy-950">
                  About the Department
                </h2>
              </div>
              {(() => {
                const deptDocs = {
                  fmpe: {
                    path: '/documents/departments/Department_Farm_Machinery_and_Power_Engineering_Profile.docx',
                    name: 'Department_Farm_Machinery_and_Power_Engineering_Profile.docx'
                  },
                  apfe: {
                    path: '/documents/departments/Department_Processing_and_Food_Engineering_Profile.docx',
                    name: 'Department_Processing_and_Food_Engineering_Profile.docx'
                  },
                  pfe: {
                    path: '/documents/departments/Department_Processing_and_Food_Engineering_Profile.docx',
                    name: 'Department_Processing_and_Food_Engineering_Profile.docx'
                  },
                  ide: {
                    path: '/documents/departments/Department_Irrigation_and_Drainage_Engineering_Profile.docx',
                    name: 'Department_Irrigation_and_Drainage_Engineering_Profile.docx'
                  },
                  swce: {
                    path: '/documents/departments/Department_Soil_and_Water_Conservation_Engineering_Profile.docx',
                    name: 'Department_Soil_and_Water_Conservation_Engineering_Profile.docx'
                  },
                  ree: {
                    path: '/documents/departments/Department_Renewable_Energy_Engineering_Profile.docx',
                    name: 'Department_Renewable_Energy_Engineering_Profile.docx'
                  },
                  beas: {
                    path: '/documents/departments/Department_Basic_Engineering_and_Applied_Sciences_Profile.docx',
                    name: 'Department_Basic_Engineering_and_Applied_Sciences_Profile.docx'
                  }
                };
                const dDoc = deptDocs[(currentDept.id || '').toLowerCase()];
                return dDoc ? (
                  <a
                    href={dDoc.path}
                    download={dDoc.name}
                    className="btn btn-outline btn-xs sm:btn-sm text-xs font-bold inline-flex items-center gap-1.5"
                    style={{ textDecoration: 'none' }}
                  >
                    <Download className="w-3.5 h-3.5 text-[#d4a72c]" />
                    <span>Department Profile (.docx)</span>
                  </a>
                ) : null;
              })()}
            </div>
            <p className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
              {currentDept.about}
            </p>

            {/* Postgraduate Initiation / History Highlights if present */}
            {(currentDept.pgHistory || currentDept.history) && (() => {
              const hist = currentDept.pgHistory || currentDept.history;
              return (
                <div className="p-4 bg-blue-50/60 rounded-xl border border-blue-200/70 text-xs text-slate-700 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(hist.mtechStarted || hist.pgStarted) && (
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">M.Tech Started</span>
                      <strong className="text-navy-950">{hist.mtechStarted || hist.pgStarted}</strong>
                    </div>
                  )}
                  {hist.mtechStipend && (
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">M.Tech Stipend</span>
                      <strong className="text-navy-950">{hist.mtechStipend}</strong>
                    </div>
                  )}
                  {hist.phdStarted && (
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Ph.D. Started</span>
                      <strong className="text-navy-950">{hist.phdStarted}</strong>
                    </div>
                  )}
                  {hist.phdStipend && (
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Ph.D. Stipend</span>
                      <strong className="text-navy-950">{hist.phdStipend}</strong>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Vision & Mission if present */}
            {currentDept.vision && (
              <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 bg-amber-50/60 rounded-xl border border-amber-200/70 space-y-2">
                  <span className="badge badge-gold text-[10px] font-extrabold uppercase">Department Vision</span>
                  <p className="text-xs text-amber-950 leading-relaxed font-medium">
                    {currentDept.vision}
                  </p>
                </div>
                {currentDept.mission && (
                  <div className="p-5 bg-blue-50/60 rounded-xl border border-blue-200/70 space-y-2">
                    <span className="badge badge-navy text-[10px] font-extrabold uppercase">Department Mission</span>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {currentDept.mission.map((m, mIdx) => (
                        <li key={mIdx} className="flex items-start gap-1.5">
                          <span className="text-[#854d0e] font-bold mt-0.5">•</span>
                          <span className="leading-relaxed">{m}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Model Watershed / PG History if present */}
            {currentDept.modelWatershed && (
              <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-200/70 text-xs text-emerald-950 space-y-1">
                <strong className="block text-emerald-900 font-bold uppercase tracking-wider text-[11px]">
                  CAE Model Watershed Facility:
                </strong>
                <p className="leading-relaxed">{currentDept.modelWatershed}</p>
              </div>
            )}
          </div>

          {/* ACADEMIC PROGRAMMES & COURSES (If Present) */}
          {(currentDept.academicProgrammes || currentDept.ugCourses) && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm space-y-6">
              <div className="flex items-center gap-2 text-[#854d0e] text-xs font-extrabold uppercase tracking-wider">
                <BookOpen className="w-4 h-4 text-[#d4a72c]" />
                <span>Curricular Components</span>
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-navy-950">
                {(currentDept.courseCategories || currentDept.ugCourses)
                  ? 'Academic Programmes & Courses Offered'
                  : 'Academic Programmes'}
              </h2>

              {currentDept.academicProgrammes && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentDept.academicProgrammes.map((prog, pIdx) => (
                    <div key={pIdx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#0b1a2e] text-sm">{prog.code}: {prog.title}</span>
                        <span className="badge badge-gold text-xs font-bold">{prog.credits}</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{prog.description}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Categorized Subject Tables (e.g. Basic Engineering & Applied Sciences) */}
              {currentDept.courseCategories ? (
                <div className="space-y-6 pt-2">
                  {currentDept.courseCategories.map((cat, catIdx) => (
                    <div key={catIdx} className="space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-slate-200 gap-1">
                        <h4 className="text-xs font-bold text-navy-950 uppercase tracking-wider flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>{cat.categoryName}</span>
                        </h4>
                        <span className="badge badge-navy text-[11px] font-bold self-start sm:self-auto">{cat.categoryCredits}</span>
                      </div>
                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-xs text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-100 text-navy-950 border-b border-slate-200">
                              <th className="py-2.5 px-3 font-bold w-12 text-center">S.No</th>
                              <th className="py-2.5 px-3 font-bold w-28">Course No.</th>
                              <th className="py-2.5 px-3 font-bold">Title of the Course</th>
                              <th className="py-2.5 px-3 font-bold w-28 text-right">Credit Hours</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {cat.courses.map((course) => (
                              <tr key={course.courseNo} className="hover:bg-slate-50 transition-colors">
                                <td className="py-2.5 px-3 text-center text-slate-500 font-mono">{course.sNo}</td>
                                <td className="py-2.5 px-3 font-mono font-bold text-[#854d0e]">{course.courseNo}</td>
                                <td className="py-2.5 px-3 font-medium text-slate-800">{course.title}</td>
                                <td className="py-2.5 px-3 text-right font-bold text-[#0b1a2e]">{course.credits}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              ) : currentDept.ugCourses ? (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-navy-950 uppercase tracking-wider">Undergraduate Subjects Offered:</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {currentDept.ugCourses.map((c, cIdx) => (
                      <div key={cIdx} className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center gap-2 text-xs font-bold text-slate-800">
                        <span className="w-5 h-5 rounded-full bg-[#fdf5df] text-[#854d0e] flex items-center justify-center text-[10px] font-extrabold flex-shrink-0">
                          {cIdx + 1}
                        </span>
                        <span>{c}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Practical Components List */}
              {currentDept.practicalComponents && (
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <h4 className="text-xs font-bold text-navy-950 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#d4a72c]" />
                    <span>Key Laboratory Practical Exercises & Field Demonstrations:</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                    {currentDept.practicalComponents.map((pr, prIdx) => (
                      <div key={prIdx} className="p-2.5 bg-slate-50/70 rounded-lg border border-slate-200/80 flex items-start gap-2">
                        <span className="text-[#854d0e] font-bold text-[11px]">{prIdx + 1}.</span>
                        <span className="leading-snug text-[11.5px]">{pr}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SUBSECTION 2: LABORATORY INFRASTRUCTURE & EQUIPMENT TABLE */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm space-y-6">
            <div className="flex items-center gap-2 text-[#854d0e] text-xs font-extrabold uppercase tracking-wider">
              <Layers className="w-4 h-4 text-[#d4a72c]" />
              <span>Laboratory Infrastructure</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy-950">
              Laboratories & Equipment Facilities
            </h2>

            {currentDept.labEquipments ? (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-xs text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="bg-slate-100 text-navy-950 border-b border-slate-200">
                      <th className="py-3 px-4 font-bold w-12 text-center">Sl.</th>
                      <th className="py-3 px-4 font-bold w-48">Name of the Laboratory</th>
                      <th className="py-3 px-4 font-bold">Important Equipment & Instruments</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {currentDept.labEquipments.map((labItem, lIdx) => (
                      <tr key={lIdx} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-bold text-center text-slate-500 font-mono">
                          {lIdx + 1}
                        </td>
                        <td className="py-3 px-4 font-bold text-navy-950">
                          {labItem.labName}
                        </td>
                        <td className="py-3 px-4 text-slate-600 leading-relaxed text-[11.5px]">
                          {labItem.equipment}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(currentDept?.labs || []).map((lab, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#d4a72c] mt-0.5 flex-shrink-0" />
                    <span className="text-xs sm:text-sm font-semibold text-navy-950">{lab}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Software Tools Suite if present */}
            {(currentDept.softwareSuite || currentDept.softwareModels) && (
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <strong className="block text-xs font-bold text-navy-950 uppercase tracking-wider flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-blue-600" />
                  <span>Advanced Computational Modeling & Simulation Software Tools:</span>
                </strong>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(currentDept.softwareSuite || currentDept.softwareModels).map((sw, swIdx) => (
                    <span key={swIdx} className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold text-[#0b1a2e] shadow-2xs">
                      {sw}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* FIELD RESEARCH & EXTENSION THRUSTS (If Present) */}
          {(currentDept.fieldResearchAreas || currentDept.thrustAreas || currentDept.fieldExperiments) && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-[#854d0e] text-xs font-extrabold uppercase tracking-wider">
                <Compass className="w-4 h-4 text-[#d4a72c]" />
                <span>R&D & Field Thrusts</span>
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-navy-950">
                Applied Field Research & Thrust Areas
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs text-slate-700 pt-2">
                {(currentDept.fieldResearchAreas || currentDept.thrustAreas || currentDept.fieldExperiments).map((fa, faIdx) => (
                  <div key={faIdx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-start gap-2">
                    <span className="text-emerald-700 font-extrabold mt-0.5">✓</span>
                    <span className="leading-snug">{fa}</span>
                  </div>
                ))}
              </div>

              {/* Special Units, ELP Unit & Field Demonstrations if present */}
              {(currentDept.elpUnit || currentDept.specialUnits || currentDept.demoFacilities || currentDept.entrepreneurshipAreas) && (
                <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {currentDept.elpUnit && (
                    <div className="p-4 bg-amber-50/70 rounded-xl border border-amber-200/80 space-y-2 md:col-span-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="text-sm font-extrabold text-navy-950">{currentDept.elpUnit.title}</strong>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {currentDept.elpUnit.established && (
                            <span className="badge badge-navy text-[10px] font-bold">Est. {currentDept.elpUnit.established}</span>
                          )}
                          {currentDept.elpUnit.course && (
                            <span className="badge badge-navy text-[10px] font-bold">{currentDept.elpUnit.course}</span>
                          )}
                          {currentDept.elpUnit.duration && (
                            <span className="badge badge-gold text-[10px] font-bold">{currentDept.elpUnit.duration}</span>
                          )}
                          {currentDept.elpUnit.fssaiLicense && (
                            <span className="badge badge-gold text-[10px] font-bold">FSSAI Lic: {currentDept.elpUnit.fssaiLicense}</span>
                          )}
                        </div>
                      </div>
                      <p className="text-slate-700 leading-relaxed">{currentDept.elpUnit.description}</p>
                      {Array.isArray(currentDept.elpUnit.products) && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {currentDept.elpUnit.products.map((prod, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-white border border-amber-200 rounded text-[11px] font-semibold text-amber-950">
                              {prod}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {Array.isArray(currentDept.demoFacilities) && currentDept.demoFacilities.length > 0 && (
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                      <strong className="text-xs font-bold uppercase tracking-wider text-navy-950 block">Field Demonstration Units</strong>
                      <ul className="space-y-1 text-slate-700">
                        {currentDept.demoFacilities.map((d, idx) => (
                          <li key={idx} className="flex items-start gap-1.5"><span className="text-[#854d0e] font-bold">•</span><span>{d}</span></li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {Array.isArray(currentDept.entrepreneurshipAreas) && currentDept.entrepreneurshipAreas.length > 0 && (
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                      <strong className="text-xs font-bold uppercase tracking-wider text-navy-950 block">Entrepreneurship & Tech Transfer</strong>
                      <ul className="space-y-1 text-slate-700">
                        {currentDept.entrepreneurshipAreas.map((e, idx) => (
                          <li key={idx} className="flex items-start gap-1.5"><span className="text-[#854d0e] font-bold">•</span><span>{e}</span></li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {Array.isArray(currentDept.specialUnits) && currentDept.specialUnits.length > 0 && (
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 md:col-span-2">
                      <strong className="text-xs font-bold uppercase tracking-wider text-navy-950 block">Specialized Departmental Centres & Units</strong>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-slate-700">
                        {currentDept.specialUnits.map((u, idx) => (
                          <div key={idx} className="flex items-start gap-1.5"><span className="text-[#d4a72c] font-bold">•</span><span>{u}</span></div>
                        ))}
                      </div>
                    </div>
                  )}

                  {Array.isArray(currentDept.extensionOutreach) && currentDept.extensionOutreach.length > 0 && (
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                      <strong className="text-xs font-bold uppercase tracking-wider text-navy-950 block">Extension & Outreach Programmes</strong>
                      <ul className="space-y-1 text-slate-700">
                        {currentDept.extensionOutreach.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-1.5"><span className="text-[#854d0e] font-bold">•</span><span>{item}</span></li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {Array.isArray(currentDept.collaborations) && currentDept.collaborations.length > 0 && (
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                      <strong className="text-xs font-bold uppercase tracking-wider text-navy-950 block">Industry & Institutional Collaborations</strong>
                      <ul className="space-y-1 text-slate-700">
                        {currentDept.collaborations.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-1.5"><span className="text-[#854d0e] font-bold">•</span><span>{item}</span></li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {Array.isArray(currentDept.agriculturalApplications) && currentDept.agriculturalApplications.length > 0 && (
                    <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-200/70 space-y-2 md:col-span-2">
                      <strong className="text-xs font-bold uppercase tracking-wider text-navy-950 block">Applications Across the Agricultural Value Chain</strong>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {currentDept.agriculturalApplications.map((app, idx) => (
                          <span key={idx} className="px-2.5 py-1 bg-white border border-amber-200 rounded-lg text-[11px] font-semibold text-slate-700">
                            {app}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* SUBSECTION 3: HEAD OF THE DEPARTMENT & FACULTY */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm space-y-6">
            <div className="flex items-center gap-2 text-[#854d0e] text-xs font-extrabold uppercase tracking-wider">
              <Users className="w-4 h-4 text-[#d4a72c]" />
              <span>Faculty Roster</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy-950">
              Head of the Department & Teaching Faculty
            </h2>

            {/* HoD Card */}
            <div className="p-6 bg-gradient-to-r from-navy-50/90 to-[#fdf5df]/60 border-2 border-navy-200/80 rounded-2xl space-y-4">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                {/* HoD Portrait Photo */}
                <div className="relative flex-shrink-0">
                  <div className="w-24 h-28 sm:w-28 sm:h-32 rounded-xl overflow-hidden border-2 border-white shadow-md ring-2 ring-[#d4a72c]/60 bg-white">
                    <img
                      src={currentDept?.hodAndFaculty?.hodPhoto}
                      alt={currentDept?.hodAndFaculty?.hodName || 'Head of Department'}
                      className="w-full h-full object-cover object-center"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2394a3b8'%3E%3Cpath d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3E%3C/svg%3E";
                      }}
                    />
                  </div>
                  <span className="badge badge-gold text-[9px] font-extrabold uppercase absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap shadow-xs">
                    Dept Head
                  </span>
                </div>

                {/* HoD Information */}
                <div className="flex-1 text-center sm:text-left space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-heading font-extrabold text-navy-950 text-xl">
                        {currentDept?.hodAndFaculty?.hodName || 'Head of Department'}
                      </h3>
                      <p className="text-xs font-bold text-[#854d0e] mt-0.5">
                        {currentDept?.hodAndFaculty?.hodDesignation || 'Professor & Head'}
                      </p>
                    </div>

                    {/* View Profile Button */}
                    {currentDept?.hodAndFaculty?.hodId && (
                      <Link
                        to={`/faculty/${currentDept.hodAndFaculty.hodId}`}
                        className="btn btn-primary btn-sm text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs"
                        style={{ textDecoration: 'none' }}
                      >
                        <span>View Profile</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>

                  {currentDept?.hodAndFaculty?.hodQualifications && (
                    <p className="text-xs text-slate-600 font-medium">
                      {currentDept.hodAndFaculty.hodQualifications}
                    </p>
                  )}

                  <div className="pt-2 text-xs text-slate-700 space-y-1">
                    <p>
                      <strong>Thrust Area / Specialization: </strong>
                      {currentDept?.hodAndFaculty?.hodSpecialization || 'Agricultural Engineering'}
                    </p>
                    {currentDept?.hodAndFaculty?.hodAwards && (
                      <p className="text-[#854d0e]">
                        <strong>Awards & Distinctions: </strong>
                        {currentDept.hodAndFaculty.hodAwards}
                      </p>
                    )}
                    {currentDept?.hodAndFaculty?.hodExperience && (
                      <p className="text-slate-600">
                        <strong>Experience: </strong>
                        {currentDept.hodAndFaculty.hodExperience}
                      </p>
                    )}
                  </div>

                  {/* Contact Links */}
                  {(currentDept?.hodAndFaculty?.hodPhone || currentDept?.hodAndFaculty?.hodEmail) && (
                    <div className="pt-2 border-t border-navy-200/50 flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs">
                      {currentDept.hodAndFaculty.hodPhone && (
                        <a
                          href={`tel:${currentDept.hodAndFaculty.hodPhone.split('/')[0].trim().replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1 font-bold text-slate-700 hover:text-navy-950"
                          style={{ textDecoration: 'none' }}
                        >
                          <Phone className="w-3.5 h-3.5 text-[#d4a72c]" />
                          <span>{currentDept.hodAndFaculty.hodPhone}</span>
                        </a>
                      )}
                      {currentDept.hodAndFaculty.hodEmail && (
                        <a
                          href={`mailto:${currentDept.hodAndFaculty.hodEmail}`}
                          className="inline-flex items-center gap-1 font-bold text-blue-700 hover:underline break-all"
                          style={{ textDecoration: 'none' }}
                        >
                          <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                          <span>{currentDept.hodAndFaculty.hodEmail}</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Department Faculty List */}
            <div>
              <h4 className="font-bold text-navy-950 text-sm mb-3">Teaching Faculty Members</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(currentDept?.hodAndFaculty?.facultyMembers || []).map((fac, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 hover:bg-white rounded-xl border border-slate-200 hover:border-[#fae4a4] transition-all space-y-3 flex flex-col justify-between shadow-2xs">
                    <div className="space-y-2">
                      <div className="flex items-start gap-3">
                        {/* Faculty Portrait Thumbnail */}
                        <div className="w-14 h-16 rounded-lg overflow-hidden border border-slate-200 flex-shrink-0 bg-slate-100 shadow-2xs">
                          <img
                            src={fac.photo}
                            alt={fac.name}
                            className="w-full h-full object-cover object-center"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2394a3b8'%3E%3Cpath d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3E%3C/svg%3E";
                            }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h5 className="font-bold text-navy-950 text-sm leading-snug">{fac.name}</h5>
                          <p className="text-xs font-bold text-[#854d0e]">{fac.designation}</p>
                          <p className="text-[11px] text-slate-600 line-clamp-1">{fac.qual}</p>
                        </div>
                      </div>

                      {fac.specialization && (
                        <p className="text-[11px] text-slate-600 pt-1.5 border-t border-slate-200/60 leading-relaxed line-clamp-2">
                          <strong>Focus: </strong>{fac.specialization}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-200/60">
                      {(fac.phone || fac.email) && (
                        <div className="flex flex-wrap items-center gap-2 text-[10.5px] text-slate-600 min-w-0">
                          {fac.phone && (
                            <span className="inline-flex items-center gap-1 font-semibold">
                              <Phone className="w-3 h-3 text-[#d4a72c] flex-shrink-0" /> {fac.phone}
                            </span>
                          )}
                          {fac.email && (
                            <a href={`mailto:${fac.email}`} className="text-blue-700 hover:underline break-all min-w-0">
                              {fac.email}
                            </a>
                          )}
                        </div>
                      )}

                      {/* View Profile Action Link */}
                      <Link
                        to={`/faculty/${fac.id || fac.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                        className="inline-flex items-center gap-1 py-1.5 text-xs font-extrabold text-[#0b1a2e] hover:text-[#854d0e] transition-colors"
                        style={{ textDecoration: 'none' }}
                      >
                        <span>View Profile</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#d4a72c]" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* DEPARTMENT LABORATORIES, EQUIPMENT & FIELD FACILITIES SLIDING DECK */}
          {deckPhotos.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-8 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[#854d0e] text-xs font-extrabold uppercase tracking-wider">
                    <Sparkles className="w-4 h-4 text-[#d4a72c]" />
                    <span>Facilities & Field Gallery</span>
                  </div>
                  <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-navy-950">
                    Laboratories, Equipment & Field Demonstrations
                  </h2>
                </div>

                {/* Deck Counter + Prev / Next Controls */}
                <div className="flex items-center gap-2.5 self-start sm:self-auto">
                  <span className="text-[11px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg whitespace-nowrap">
                    {deckPhotos.length} {deckPhotos.length === 1 ? 'photo' : 'photos'}
                    {deckState.totalPages > 1 ? ` • Slide ${deckState.page + 1}/${deckState.totalPages}` : ''}
                  </span>
                  {deckState.totalPages > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => slideDeckBy(-1)}
                        disabled={!deckState.canPrev}
                        aria-label="Previous facility photos"
                        className={`w-10 h-10 sm:w-9 sm:h-9 rounded-xl border flex items-center justify-center transition-colors ${
                          deckState.canPrev
                            ? 'bg-[#0b1a2e] text-[#f5c84c] border-[#0b1a2e] hover:bg-[#132948] shadow-xs cursor-pointer'
                            : 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
                        }`}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => slideDeckBy(1)}
                        disabled={!deckState.canNext}
                        aria-label="Next facility photos"
                        className={`w-10 h-10 sm:w-9 sm:h-9 rounded-xl border flex items-center justify-center transition-colors ${
                          deckState.canNext
                            ? 'bg-[#0b1a2e] text-[#f5c84c] border-[#0b1a2e] hover:bg-[#132948] shadow-xs cursor-pointer'
                            : 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
                        }`}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Single-Row Sliding Deck (3 cards visible on desktop, 86% mobile peek + snap) */}
              <div
                ref={deckRef}
                onScroll={handleDeckScroll}
                className="flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-1 touch-pan-x"
              >
                {deckPhotos.map((photo, pIdx) => (
                  <button
                    key={pIdx}
                    type="button"
                    onClick={() => setLightboxIndex(pIdx)}
                    className="group shrink-0 snap-start w-[86%] sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)] text-left rounded-xl overflow-hidden border border-slate-200 bg-slate-50 shadow-2xs hover:shadow-md hover:border-[#d4a72c]/70 transition-shadow flex flex-col cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#d4a72c]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                      <img
                        src={photo.image}
                        alt={photo.caption}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#0b1a2e]/80 backdrop-blur-xs text-[10px] font-bold text-[#f5c84c]">
                        {pIdx + 1} / {deckPhotos.length}
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 w-7 h-7 rounded-lg bg-[#0b1a2e]/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <div className="p-3.5 flex-1 flex flex-col justify-start">
                      <p className="text-xs font-bold text-[#0b1a2e] leading-snug line-clamp-2">
                        {photo.caption}
                      </p>
                      {photo.subtext && (
                        <p className="text-[11px] text-slate-500 mt-1 leading-tight line-clamp-2">
                          {photo.subtext}
                        </p>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {/* Pagination Bar / Clickable Dots */}
              {deckState.totalPages > 1 && (
                <div className="flex items-center justify-between gap-3 pt-1">
                  {deckState.totalPages <= 10 ? (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {Array.from({ length: deckState.totalPages }).map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => slideDeckToPage(idx)}
                          aria-label={`Go to slide ${idx + 1}`}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            deckState.page === idx
                              ? 'w-7 bg-[#d4a72c]'
                              : 'w-2 bg-slate-300 hover:bg-slate-400'
                          }`}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="flex-1 max-w-xs h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#d4a72c] rounded-full transition-all duration-300"
                        style={{ width: `${((deckState.page + 1) / deckState.totalPages) * 100}%` }}
                      />
                    </div>
                  )}
                  <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
                    Swipe, use arrows, or click any photo to enlarge
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Fullscreen Facility Photo Lightbox */}
          <Lightbox
            images={lightboxImages}
            activeIndex={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
            onPrev={() =>
              setLightboxIndex((prev) => (prev > 0 ? prev - 1 : lightboxImages.length - 1))
            }
            onNext={() =>
              setLightboxIndex((prev) => (prev < lightboxImages.length - 1 ? prev + 1 : 0))
            }
          />

          <div className="text-center pt-4">
            <Link
              to="/departments"
              className="btn btn-outline btn-sm text-xs font-bold inline-flex items-center gap-2"
              style={{ textDecoration: 'none' }}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Engineering Departments</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

