import React, { useEffect, useRef, useState } from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from "../../supabaseClient";

import { AuroraBackground, SectionBanner } from '../../components/ThemeElements';
import { useAuth } from "../../contexts/AuthContext";
import bmeFlowImage from "../../assets/bme_flow.png";

// ==========================================
// 📌 รายการปุ่มลัดข้ามหมวดหมู่ (Quick Jump Navigation)
// ==========================================
const QUICK_NAV_SECTIONS = [
  { id: 'sec-flowchart', label: 'แผนผังการเรียน' },
  { id: 'sec-studyplan', label: 'แผนการศึกษาแต่ละชั้นปี' },
  { id: 'sec-structure', label: 'โครงสร้างรายวิชา' }
];

// ==========================================
// 📌 ธีมสีสำหรับหมวดหมู่วิชา
// ==========================================
const CATEGORY_COLORS = [
  { value: 'pink', label: '💗 สีชมพู (Pink)' },
  { value: 'orange', label: '🧡 สีส้ม (Orange)' },
  { value: 'yellow', label: '💛 สีเหลือง (Yellow)' },
  { value: 'green', label: '💚 สีเขียว (Green)' },
  { value: 'gray', label: '🩶 สีเทา (Gray)' },
  { value: 'purple', label: '💜 สีม่วง (Purple)' }
];

// ==========================================
// 📌 Component: ระบบ Fade-in
// ==========================================
const FadeInSection = ({ children, delay = "0s", className = "" }) => {
  const [isVisible, setVisible] = useState(false);
  const domRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -30px 0px" });

    if (domRef.current) observer.observe(domRef.current);

    const fallbackTimer = setTimeout(() => setVisible(true), 800);

    return () => {
      observer.disconnect();
      clearTimeout(fallbackTimer);
    };
  }, []);

  return (
    <div
      ref={domRef}
      className={`transition-all duration-700 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'} ${className}`}
      style={{ transitionDelay: delay }}
    >
      {children}
    </div>
  );
};

// ==========================================
// 📌 ปุ่มแก้ไข (Edit / Delete) มาตรฐาน (Responsive)
// ==========================================
const ActionButtons = ({ onEdit, onDelete, positionClass = "top-2.5 right-2.5", size = "md" }) => {
  const btnSize = size === "sm" ? "w-7 h-7 rounded-lg" : "w-8 h-8 rounded-xl";
  const iconSize = size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4";

  return (
    <div className={`absolute ${positionClass} flex items-center gap-1.5 z-30`}>
      {onEdit && (
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEdit(); }}
          className={`${btnSize} flex items-center justify-center bg-[#a2abb3] text-white shadow-sm hover:bg-slate-600 transition-all active:scale-95 ring-2 ring-white/80`}
          title="แก้ไข"
        >
          <svg className={iconSize} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
          </svg>
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(); }}
          className={`${btnSize} flex items-center justify-center bg-rose-500 text-white shadow-sm hover:bg-rose-600 transition-all active:scale-95 ring-2 ring-white/80`}
          title="ลบทิ้ง"
        >
          <svg className={iconSize} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
          </svg>
        </button>
      )}
    </div>
  );
};

// ==========================================
// 📌 แถบเครื่องมือแอดมินประจำหมวดหมู่
// ==========================================
const SectionAdminToolbar = ({ actionLabel, onAction, secondaryLabel, onSecondaryAction }) => (
  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 mb-4 pb-3 border-b border-slate-200/60 relative z-30">
    <span className="text-[11px] font-bold text-slate-400 mr-auto hidden sm:inline-flex items-center gap-1.5">
      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
      โหมดผู้ดูแลระบบ
    </span>
    {secondaryLabel && onSecondaryAction && (
      <button
        type="button"
        onClick={onSecondaryAction}
        className="px-3 py-1.5 bg-white hover:bg-purple-50 text-slate-700 hover:text-purple-700 border border-slate-200 hover:border-purple-200 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all active:scale-95"
      >
        <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        {secondaryLabel}
      </button>
    )}
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="px-3.5 py-1.5 bg-slate-900 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all active:scale-95"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
        </svg>
        {actionLabel}
      </button>
    )}
  </div>
);

export default function Curriculum() {
  const { user } = useAuth();
  const [activePlan, setActivePlan] = useState('normal');
  const [activeNav, setActiveNav] = useState('sec-flowchart');
  const [isLoading, setIsLoading] = useState(true);

  // State ระดับการซูมของ Flowchart (0.75 - 3.0)
  const [flowchartScale, setFlowchartScale] = useState(1);

  // States สำหรับย่อ/ขยายเนื้อหาไม่ให้รก
  const [showAllYears, setShowAllYears] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);

  // Data States
  const [pageInfo, setPageInfo] = useState({});
  const [courseMaster, setCourseMaster] = useState({});
  const [studyPlan, setStudyPlan] = useState([]);
  const [categories, setCategories] = useState([]);

  // Admin Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState(''); // 'pageInfo', 'course', 'term', 'category', 'subcategory', 'mapCourseTerm', 'mapCourseSubcat'
  const [formData, setFormData] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);

  const isAdmin = Boolean(
    user && (
      ['admin', 'faculty', 'teacher', 'staff', 'instructor'].includes(String(user.role || user?.user_metadata?.role || '').toLowerCase()) ||
      user.isAdmin === true ||
      String(user.email || '').endsWith('@sci.kmutnb.ac.th') ||
      String(user.email || '').endsWith('@email.kmutnb.ac.th') ||
      String(user.email || '').toLowerCase() === 'bme.kmutnb.th@gmail.com'
    )
  );

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchCurriculumData();
  }, []);

  // 📌 ตรวจจับตำแหน่ง Scroll เพื่อไฮไลต์แถบ Quick Jump Navigation
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 180;
      for (let i = QUICK_NAV_SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(QUICK_NAV_SECTIONS[i].id);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveNav(QUICK_NAV_SECTIONS[i].id);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleQuickJump = (sectionId) => {
    setActiveNav(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      const navOffset = 84;
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: elementPosition - navOffset,
        behavior: 'smooth'
      });
    }
  };

  const fetchCurriculumData = async () => {
    setIsLoading(true);
    try {
      // 1. ดึงข้อมูลเพจ
      const { data: infoData } = await supabase.from('curriculum_info').select('*').eq('id', 1).maybeSingle();
      if (infoData) setPageInfo(infoData);

      // 2. ดึงข้อมูลรายวิชาทำเป็น Dictionary
      const { data: coursesData } = await supabase.from('courses').select('*');
      const coursesDict = {};
      if (coursesData) {
        coursesData.forEach(c => {
          coursesDict[c.course_id] = {
            id: c.course_id,
            nameTH: c.name_th,
            nameEN: c.name_en,
            creditText: c.credit_text,
            isEng: c.is_eng,
            prereq: c.prereq || [],
            coreq: c.coreq
          };
        });
        setCourseMaster(coursesDict);
      }

      // 3. ดึงแผนการเรียน
      const { data: yearsData } = await supabase.from('study_plan_years').select(`
          id, year_number, sort_order,
          study_plan_terms (
            id, title, term_plan, is_summer, total_credits, sort_order,
            study_plan_courses ( id, course_id, sort_order )
          )
        `).order('sort_order', { ascending: true });

      if (yearsData) {
        const formattedPlan = yearsData.map(year => ({
          id: year.id,
          year: `ชั้นปีที่ ${year.year_number}`,
          year_number: year.year_number,
          terms: (year.study_plan_terms || [])
            .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
            .map(term => ({
              id: term.id,
              title: term.title,
              plan: term.term_plan,
              isSummer: term.is_summer,
              totalCredits: term.total_credits,
              courses: (term.study_plan_courses || [])
                .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
                .map(c => ({ map_id: c.id, id: c.course_id, sort_order: c.sort_order }))
            }))
        }));
        setStudyPlan(formattedPlan);
      }

      // 4. ดึงหมวดหมู่วิชา
      const { data: catData, error: catError } = await supabase
        .from('curriculum_categories')
        .select(`
          id, title, total_credits, color_theme, sort_order,
          curriculum_subcategories (
            id, title, description, sort_order,
            curriculum_subcategory_courses ( id, course_id, sort_order )
          )
        `)
        .order('sort_order', { ascending: true });

      if (catError) {
        console.error("Error fetching categories:", catError);
      }

      if (catData) {
        const formattedCategories = catData.map(cat => ({
          id: cat.id,
          title: cat.title,
          totalCredits: cat.total_credits,
          color: cat.color_theme,
          sort_order: cat.sort_order,
          subCategories: (cat.curriculum_subcategories || [])
            .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
            .map(sub => ({
              id: sub.id,
              title: sub.title,
              description: sub.description,
              sort_order: sub.sort_order,
              courses: (sub.curriculum_subcategory_courses || [])
                .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
                .map(c => ({ map_id: c.id, id: c.course_id, sort_order: c.sort_order }))
            }))
        }));
        setCategories(formattedCategories);
      }
    } catch (error) {
      console.error("Error fetching curriculum data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getColorClasses = (colorName) => {
    switch (colorName) {
      case 'pink': return 'bg-[#fff0f5]/80 border-[#fbcfe8] text-[#be185d]';
      case 'orange': return 'bg-[#fff7ed]/80 border-[#fed7aa] text-[#c2410c]';
      case 'yellow': return 'bg-[#fefce8]/80 border-[#fef08a] text-[#854d0e]';
      case 'green': return 'bg-[#f0fdf4]/80 border-[#bbf7d0] text-[#15803d]';
      case 'gray': return 'bg-[#f8fafc]/80 border-[#cbd5e1] text-[#334155]';
      case 'purple': return 'bg-purple-50/80 border-purple-200 text-purple-800';
      default: return 'bg-white/80 border-slate-200 text-slate-700';
    }
  };

  const getHeaderColor = (colorName) => {
    switch (colorName) {
      case 'pink': return 'bg-gradient-to-r from-[#d81b60] to-[#ec4899]';
      case 'orange': return 'bg-gradient-to-r from-[#ea580c] to-[#f97316]';
      case 'yellow': return 'bg-gradient-to-r from-[#ca8a04] to-[#eab308]';
      case 'green': return 'bg-gradient-to-r from-[#059669] to-[#10b981]';
      case 'gray': return 'bg-gradient-to-r from-[#475569] to-[#64748b]';
      case 'purple': return 'bg-gradient-to-r from-purple-700 to-purple-500';
      default: return 'bg-gradient-to-r from-slate-700 to-slate-500';
    }
  };

  const getFullCourseInfo = (courseId) => {
    return courseMaster[courseId] || {
      id: courseId, nameTH: 'วิชาเลือก / กำลังอัปเดตข้อมูล', nameEN: '', creditText: '-', prereq: [], coreq: null, isEng: false
    };
  };

  // ==========================================
  // 📌 ฟังก์ชันจัดการ Admin (เพิ่ม/แก้/ลบ)
  // ==========================================
  const openAdminModal = (type, data = {}) => {
    setModalType(type);
    setFormData(data);
    setUploadFile(null);
    setIsModalOpen(true);
  };

  const uploadImageToSupabase = async (file) => {
    if (!file) return null;
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.floor(Math.random() * 1000)}.${fileExt}`;
    const { error } = await supabase.storage.from('images').upload(`curriculum/${fileName}`, file);
    if (error) throw error;
    const { data } = supabase.storage.from('images').getPublicUrl(`curriculum/${fileName}`);
    return data.publicUrl;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      let payload = { ...formData };

      if (modalType === 'pageInfo') {
        if (uploadFile) {
          const imgUrl = await uploadImageToSupabase(uploadFile);
          if (imgUrl) payload.flowchart_url = imgUrl;
        }
        await supabase.from('curriculum_info').upsert({ id: 1, ...payload });
      } else if (modalType === 'course') {
        if (typeof payload.prereq === 'string') {
          payload.prereq = payload.prereq.split(',').map(s => s.trim()).filter(Boolean);
        }
        const { error } = await supabase.from('courses').upsert({
          course_id: payload.course_id,
          name_th: payload.name_th,
          name_en: payload.name_en,
          credit_text: payload.credit_text,
          is_eng: payload.is_eng === 'true' || payload.is_eng === true,
          prereq: payload.prereq,
          coreq: payload.coreq || null
        });
        if (error) throw error;
      } else if (modalType === 'category') {
        const cleanCat = {
          title: payload.title,
          total_credits: payload.total_credits,
          color_theme: payload.color_theme,
          sort_order: payload.sort_order
        };
        if (payload.id) await supabase.from('curriculum_categories').update(cleanCat).eq('id', payload.id);
        else await supabase.from('curriculum_categories').insert(cleanCat);
      } else if (modalType === 'subcategory') {
        const cleanSub = {
          category_id: payload.category_id,
          title: payload.title,
          description: payload.description,
          sort_order: payload.sort_order
        };
        if (payload.id) await supabase.from('curriculum_subcategories').update(cleanSub).eq('id', payload.id);
        else await supabase.from('curriculum_subcategories').insert(cleanSub);
      } else if (modalType === 'term') {
        const cleanTerm = {
          year_id: payload.year_id,
          title: payload.title,
          term_plan: payload.term_plan || payload.plan || 'all',
          is_summer: payload.is_summer === 'true' || payload.is_summer === true || payload.isSummer === true,
          total_credits: payload.total_credits ?? payload.totalCredits ?? 0,
          sort_order: payload.sort_order || 1
        };
        if (payload.id) await supabase.from('study_plan_terms').update(cleanTerm).eq('id', payload.id);
        else await supabase.from('study_plan_terms').insert(cleanTerm);
      } else if (modalType === 'mapCourseTerm') {
        if (payload.map_id) {
          await supabase.from('study_plan_courses').update({ course_id: payload.course_id, sort_order: payload.sort_order }).eq('id', payload.map_id);
        } else {
          await supabase.from('study_plan_courses').insert({ term_id: payload.term_id, course_id: payload.course_id, sort_order: payload.sort_order || 1 });
        }
      } else if (modalType === 'mapCourseSubcat') {
        if (payload.map_id) {
          await supabase.from('curriculum_subcategory_courses').update({ course_id: payload.course_id, sort_order: payload.sort_order }).eq('id', payload.map_id);
        } else {
          await supabase.from('curriculum_subcategory_courses').insert({ subcategory_id: payload.subcategory_id, course_id: payload.course_id, sort_order: payload.sort_order || 1 });
        }
      }

      setIsModalOpen(false);
      fetchCurriculumData();
    } catch (error) {
      alert('บันทึกไม่สำเร็จ กรุณาตรวจสอบรหัสวิชาว่ามีอยู่ในระบบหรือไม่');
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (table, idField, idValue) => {
    if (!window.confirm('ยืนยันการลบข้อมูลนี้? (รายการที่เกี่ยวข้องจะถูกลบด้วย)')) return;
    try {
      await supabase.from(table).delete().eq(idField, idValue);
      fetchCurriculumData();
    } catch (error) {
      alert('ลบไม่สำเร็จ');
    }
  };

  const bentoGlass = "rounded-3xl sm:rounded-[2.5rem] bg-white/85 backdrop-blur-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] transition-all duration-500 relative overflow-hidden";

  // รายการชั้นปีที่จะแสดงผล (เริ่มต้นเฉพาะปี 1)
  const displayedStudyPlan = showAllYears ? studyPlan : studyPlan.slice(0, 1);

  // คำนวณหน่วยกิตรวมจากหมวดหมู่ (Fallback ใช้ค่าจาก pageInfo หรือ 146)
  const summedCategoryCredits = categories.reduce((acc, cat) => acc + (Number(cat.totalCredits) || 0), 0);
  const overallCredits = pageInfo.total_credits || summedCategoryCredits || 146;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fdfcff]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="relative font-sans text-slate-900 bg-[#fdfcff] min-h-screen pt-2 sm:pt-4 pb-24 sm:pb-32 overflow-x-clip">
      <AuroraBackground />

      <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6">

        {/* ---------------- 📌 Header + Quick Jump Navigation ---------------- */}
        <FadeInSection delay="0.08s">
          <div className="text-center max-w-4xl mx-auto pt-1 sm:pt-2 pb-5 sm:pb-7 relative">
            {isAdmin && (
              <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 mb-2 sm:mb-1">
                <button
                  type="button"
                  onClick={() => openAdminModal('course', { is_eng: false })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/95 border border-slate-200 text-slate-700 hover:text-indigo-700 hover:border-indigo-200 rounded-xl text-xs font-bold shadow-sm transition-all active:scale-95"
                >
                  <svg className="w-3.5 h-3.5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                  </svg>
                  <span>เพิ่มรายวิชาใหม่</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAdminModal('pageInfo', pageInfo)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/95 border border-slate-200 text-slate-700 hover:text-purple-700 hover:border-purple-200 rounded-xl text-xs font-bold shadow-sm transition-all active:scale-95"
                >
                  <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                  </svg>
                  <span>แก้ไขข้อมูลหลักสูตร</span>
                </button>
              </div>
            )}

            <h1 className="text-[1.8rem] sm:text-4xl md:text-5xl lg:text-[3.35rem] font-extrabold mb-2 tracking-tight leading-[1.2] text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-purple-800 to-rose-600 px-1">
              {pageInfo.title || "แผนผังและโครงสร้างหลักสูตร"}
            </h1>
            <p className="font-medium text-slate-600 text-sm sm:text-base md:text-lg leading-relaxed mx-auto max-w-2xl px-2 whitespace-pre-line">
              {pageInfo.subtitle || "หลักสูตรวิศวกรรมศาสตรบัณฑิต สาขาวิชาวิศวกรรมชีวการแพทย์"}
            </p>
            <div className="mt-2 inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-50/90 border border-purple-100 text-xs sm:text-sm font-semibold text-slate-700">
              <span>หน่วยกิตรวมตลอดหลักสูตร:</span>
              <span className="font-extrabold text-purple-700">{overallCredits} หน่วยกิต</span>
            </div>

            {/* ⚡ แถบปุ่มลัดข้ามหมวดหมู่ (Quick Jump Navigation) + ปุ่มจำลองแผนการเรียน */}
            <div className="mt-3.5 sm:mt-4 flex flex-wrap items-center justify-center gap-2">
              <nav
                aria-label="ทางลัดหมวดหมู่หลักสูตร"
                className="inline-flex items-center gap-1 p-1 rounded-full bg-white/90 backdrop-blur-xl border border-slate-200/80 shadow-[0_4px_18px_rgba(0,0,0,0.04)] max-w-full overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
              >
                {QUICK_NAV_SECTIONS.map((nav) => {
                  const isActive = activeNav === nav.id;
                  return (
                    <button
                      key={nav.id}
                      type="button"
                      onClick={() => handleQuickJump(nav.id)}
                      className={`px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-bold whitespace-nowrap transition-all duration-200 shrink-0 ${
                        isActive
                          ? 'bg-gradient-to-r from-purple-600 to-rose-600 text-white shadow-sm'
                          : 'text-slate-600 hover:text-purple-700 hover:bg-purple-50/80'
                      }`}
                    >
                      {nav.label}
                    </button>
                  );
                })}
              </nav>

              <a
                href="/flow"
                className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-[13px] font-bold bg-white text-purple-700 hover:bg-purple-600 hover:text-white border border-purple-200 hover:border-purple-600 shadow-xs transition-all active:scale-95"
              >
                <span>จำลองแผนการเรียน</span>
                <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                </svg>
              </a>
            </div>
          </div>
        </FadeInSection>

        {/* ---------------- 📌 1. แผนผังการเรียน ---------------- */}
        <section id="sec-flowchart" className="scroll-mt-24">
          <FadeInSection delay="0.15s">
            <div className={`p-5 sm:p-8 md:p-10 lg:p-12 mb-8 sm:mb-12 ${bentoGlass} border border-slate-100/80`}>
              {isAdmin && (
                <SectionAdminToolbar
                  actionLabel="อัปเดตแผนผัง Flowchart"
                  onAction={() => openAdminModal('pageInfo', pageInfo)}
                />
              )}

              <div className="flex flex-col items-center">
                <SectionBanner text="แผนผังการเรียน" variant="exam" />
              </div>

              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4 sm:mb-6 mt-4 sm:mt-6 border-b border-slate-100 pb-3.5 px-1">
                <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2.5 tracking-tight">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6 text-rose-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                  </svg>
                  <span>BME Flowchart</span>
                </h3>
                <span className="text-[11px] sm:text-xs font-medium text-slate-400">
                  {flowchartScale > 1
                    ? 'ลากบนภาพเพื่อเลื่อนดูจุดต่างๆ หรือเลื่อนสเกลด้านล่าง'
                    : 'เลื่อนแถบสเกลด้านล่างเพื่อซูมดูรายละเอียดรายวิชา'}
                </span>
              </div>

              <div className="w-full rounded-2xl sm:rounded-[1.5rem] overflow-hidden border-2 border-slate-100 bg-slate-50 relative">
                <TransformWrapper
                  initialScale={1}
                  minScale={0.75}
                  maxScale={3}
                  centerOnInit={true}
                  wheel={{ disabled: true }}
                  pinch={{ disabled: true }}
                  doubleClick={{ disabled: true }}
                  panning={{ disabled: flowchartScale <= 1 }}
                  onTransformed={(_, state) => setFlowchartScale(Number(state.scale.toFixed(2)))}
                >
                  {({ setTransform, resetTransform, instance }) => {
                    const applyScale = (nextScale) => {
                      const clamped = Math.min(3, Math.max(0.75, Number(nextScale.toFixed(2))));
                      setFlowchartScale(clamped);
                      if (clamped <= 1) {
                        resetTransform(200);
                      } else {
                        const posX = instance?.transformState?.positionX || 0;
                        const posY = instance?.transformState?.positionY || 0;
                        setTransform(posX, posY, clamped, 120);
                      }
                    };

                    return (
                      <>
                        <TransformComponent
                          wrapperClass={`!w-full !h-auto min-h-[280px] sm:min-h-[420px] md:min-h-[520px] flex items-center justify-center ${
                            flowchartScale > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
                          }`}
                        >
                          <img
                            src={pageInfo.flowchart_url || bmeFlowImage}
                            alt="BME Curriculum Flowchart"
                            className="w-full h-auto object-contain max-h-[820px] select-none mix-blend-multiply p-2 sm:p-4"
                            draggable="false"
                          />
                        </TransformComponent>

                        {/* 🎚️ แถบบาร์เลื่อนสเกล (Zoom Slider Bar) */}
                        <div className="border-t border-slate-200/80 bg-white/95 backdrop-blur-md px-3.5 py-2.5 sm:px-6 sm:py-3 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-[220px]">
                            <span className="text-xs font-bold text-slate-600 hidden sm:inline shrink-0">
                              ขนาดแผนผัง:
                            </span>
                            <button
                              type="button"
                              onClick={() => applyScale(flowchartScale - 0.15)}
                              aria-label="ลดขนาดแผนผัง"
                              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-100 hover:bg-purple-600 hover:text-white text-slate-700 font-bold flex items-center justify-center transition-colors shrink-0 text-sm"
                            >
                              -
                            </button>

                            <input
                              type="range"
                              min="0.75"
                              max="3"
                              step="0.05"
                              value={flowchartScale}
                              onChange={(e) => applyScale(parseFloat(e.target.value))}
                              aria-label="แถบปรับระดับการซูมแผนผัง"
                              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                            />

                            <button
                              type="button"
                              onClick={() => applyScale(flowchartScale + 0.15)}
                              aria-label="ขยายขนาดแผนผัง"
                              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-100 hover:bg-purple-600 hover:text-white text-slate-700 font-bold flex items-center justify-center transition-colors shrink-0 text-sm"
                            >
                              +
                            </button>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 ml-auto">
                            <span className="text-xs font-mono font-extrabold text-purple-700 bg-purple-50 border border-purple-100 px-2.5 py-1 rounded-lg min-w-[54px] text-center">
                              {Math.round(flowchartScale * 100)}%
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setFlowchartScale(1);
                                resetTransform(200);
                              }}
                              className="px-3 h-7 sm:h-8 rounded-lg bg-slate-100 hover:bg-slate-800 hover:text-white text-slate-700 text-xs font-bold transition-colors"
                            >
                              Reset
                            </button>
                          </div>
                        </div>
                      </>
                    );
                  }}
                </TransformWrapper>
              </div>
            </div>
          </FadeInSection>
        </section>

        {/* ---------------- 📌 2. แผนการศึกษาแต่ละชั้นปี ---------------- */}
        <section id="sec-studyplan" className="scroll-mt-24">
          <FadeInSection delay="0.2s">
            <div className={`p-5 sm:p-8 md:p-10 lg:p-12 mb-8 sm:mb-12 ${bentoGlass} border border-slate-100/80`}>
              {isAdmin && (
                <SectionAdminToolbar
                  actionLabel="เพิ่มรายวิชาในฐานข้อมูล"
                  onAction={() => openAdminModal('course', { is_eng: false })}
                />
              )}

              <div className="flex flex-col items-center">
                <SectionBanner text="แผนการเรียนแต่ละชั้นปี" variant="calendar" />
              </div>

              <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center mb-6 sm:mb-8 mt-4 sm:mt-6 px-1 gap-3.5">
                <div>
                  <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2.5 tracking-tight">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                    </svg>
                    <span>Study Plan</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {showAllYears
                      ? `กำลังแสดงแผนการเรียนครบทั้ง ${studyPlan.length} ชั้นปี`
                      : `แสดงเริ่มต้นเฉพาะชั้นปีที่ 1 (กดดูเพิ่มเติมเพื่อดูชั้นปีที่ 2 – ${studyPlan.length || 4})`}
                  </p>
                </div>

                <div className="flex bg-slate-100/80 p-1 rounded-2xl shadow-xs border border-slate-200/60 w-full md:w-auto">
                  <button
                    type="button"
                    onClick={() => setActivePlan('normal')}
                    className={`flex-1 md:flex-none px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all ${
                      activePlan === 'normal'
                        ? 'bg-white text-indigo-600 shadow-sm border border-slate-200'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    โครงการปกติ
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePlan('coop')}
                    className={`flex-1 md:flex-none px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all ${
                      activePlan === 'coop'
                        ? 'bg-indigo-600 text-white shadow-sm border border-indigo-700'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    โครงการสหกิจศึกษา
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-6 sm:gap-8">
                {displayedStudyPlan.map((yearItem, yIdx) => {
                  const visibleTerms = yearItem.terms.filter(term => term.plan === 'all' || term.plan === activePlan);
                  if (visibleTerms.length === 0 && !isAdmin) return null;

                  return (
                    <div key={yearItem.id || yIdx} className="bg-slate-50/50 rounded-2xl sm:rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden relative">
                      <div className="bg-gradient-to-r from-slate-800 to-slate-700 text-white px-5 py-4 sm:px-8 sm:py-5 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 sm:gap-4">
                          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center font-bold text-base sm:text-lg shadow-sm shrink-0">
                            {yearItem.year_number || yIdx + 1}
                          </div>
                          <h3 className="text-lg sm:text-xl font-extrabold tracking-wide">{yearItem.year}</h3>
                        </div>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => openAdminModal('term', { year_id: yearItem.id, term_plan: 'all', is_summer: false, sort_order: yearItem.terms.length + 1 })}
                            className="px-3 py-1.5 bg-white/20 text-white rounded-xl text-xs font-bold hover:bg-white/30 transition shrink-0"
                          >
                            + เพิ่มภาคเรียน
                          </button>
                        )}
                      </div>

                      <div className="p-4 sm:p-6 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                        {visibleTerms.map((term, tIdx) => (
                          <div
                            key={term.id || tIdx}
                            className={`rounded-2xl sm:rounded-[1.5rem] border relative ${
                              term.plan === 'coop'
                                ? 'border-indigo-200 bg-indigo-50/30 shadow-[0_4px_15px_rgba(79,70,229,0.05)]'
                                : term.isSummer
                                  ? 'border-dashed border-slate-300 bg-white'
                                  : 'border-slate-200 bg-white shadow-sm'
                            } overflow-hidden flex flex-col hover:shadow-md transition-shadow`}
                          >
                            {isAdmin && (
                              <ActionButtons
                                onEdit={() => openAdminModal('term', {
                                  id: term.id,
                                  year_id: yearItem.id,
                                  title: term.title,
                                  term_plan: term.plan,
                                  is_summer: term.isSummer,
                                  total_credits: term.totalCredits,
                                  sort_order: tIdx + 1
                                })}
                                onDelete={() => handleDelete('study_plan_terms', 'id', term.id)}
                                positionClass="top-3 right-3"
                                size="sm"
                              />
                            )}

                            <div className={`px-4 py-3.5 sm:px-5 sm:py-4 border-b flex flex-wrap justify-between items-center gap-2 ${
                              term.plan === 'coop'
                                ? 'bg-indigo-100/50 border-indigo-100 text-indigo-900'
                                : term.isSummer
                                  ? 'bg-slate-50 border-slate-100 text-slate-700'
                                  : 'bg-slate-50/80 border-slate-100 text-slate-800'
                            } ${isAdmin ? 'pr-20' : ''}`}>
                              <h4 className="font-extrabold text-sm sm:text-[15px] flex items-center gap-2 min-w-0">
                                <span className={`w-2 h-2 rounded-full shrink-0 ${term.plan === 'coop' ? 'bg-indigo-500' : 'bg-purple-500'}`}></span>
                                <span className="truncate">{term.title}</span>
                                {isAdmin && <span className="text-[10px] text-slate-400 font-normal shrink-0">({term.plan})</span>}
                              </h4>
                              {!term.isSummer && (
                                <span className="text-[11px] sm:text-xs font-black bg-white px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 shadow-2xs shrink-0">
                                  รวม {term.totalCredits} นก.
                                </span>
                              )}
                            </div>

                            <div className="p-3.5 sm:p-5 flex flex-col gap-2 flex-1 relative">
                              {term.courses.map((c, cIdx) => {
                                const info = getFullCourseInfo(c.id);
                                return (
                                  <div
                                    key={c.map_id || cIdx}
                                    className="relative flex justify-between items-start gap-2.5 border-b border-slate-100 last:border-0 pb-2.5 mb-0.5 last:pb-0 last:mb-0 hover:bg-slate-50 p-2 rounded-xl transition-colors"
                                  >
                                    {isAdmin && (
                                      <ActionButtons
                                        onEdit={() => openAdminModal('course', {
                                          course_id: info.id,
                                          name_th: info.nameTH,
                                          name_en: info.nameEN,
                                          credit_text: info.creditText,
                                          is_eng: info.isEng,
                                          prereq: info.prereq?.join(','),
                                          coreq: info.coreq
                                        })}
                                        onDelete={() => handleDelete('study_plan_courses', 'id', c.map_id)}
                                        positionClass="top-1.5 right-1.5"
                                        size="sm"
                                      />
                                    )}

                                    <div className={`min-w-0 flex-1 ${isAdmin ? 'pr-16' : ''}`}>
                                      <div className="text-[10px] font-mono text-slate-400 font-bold mb-0.5 tracking-wider">{info.id}</div>
                                      <div className="text-[13px] sm:text-[13.5px] text-slate-800 font-black leading-snug break-words">{info.nameTH}</div>
                                      {info.nameEN && (
                                        <div className="text-[11px] sm:text-[11.5px] text-slate-500 font-medium leading-snug mt-0.5 break-words">{info.nameEN}</div>
                                      )}
                                    </div>

                                    <div className={`text-[11px] font-bold text-slate-500 whitespace-nowrap shrink-0 flex flex-col items-end gap-1 ${isAdmin ? 'mt-7' : 'pt-0.5'}`}>
                                      <div className="flex gap-1.5 items-center">
                                        {info.isEng && (
                                          <span className="text-[9px] font-black bg-slate-800 text-white px-1.5 py-0.5 rounded-md tracking-widest shadow-2xs">ENG</span>
                                        )}
                                        <span className="bg-slate-100 border border-slate-200 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg text-slate-700 shadow-2xs">
                                          {info.creditText}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}

                              {isAdmin && (
                                <button
                                  type="button"
                                  onClick={() => openAdminModal('mapCourseTerm', { term_id: term.id, sort_order: term.courses.length + 1 })}
                                  className="mt-2.5 w-full py-2 border-2 border-dashed border-slate-200 text-slate-500 rounded-xl text-xs font-bold hover:bg-slate-50 hover:border-purple-300 hover:text-purple-700 transition"
                                >
                                  + เพิ่มรายวิชาลงในภาคเรียนนี้
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* ปุ่มกดดูเพิ่มเติม / ย่อกลับสำหรับ Study Plan */}
              {studyPlan.length > 1 && (
                <div className="mt-6 sm:mt-8 flex flex-col items-center">
                  {!showAllYears && (
                    <div className="flex flex-wrap justify-center gap-1.5 mb-3">
                      {studyPlan.slice(1).map((y, idx) => (
                        <span
                          key={y.id || idx}
                          className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100"
                        >
                          {y.year}
                        </span>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (showAllYears) {
                        setShowAllYears(false);
                        handleQuickJump('sec-studyplan');
                      } else {
                        setShowAllYears(true);
                      }
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 shadow-md hover:shadow-lg transition-all active:scale-95"
                  >
                    <span>
                      {showAllYears
                        ? 'ย่อกลับเหลือเฉพาะชั้นปีที่ 1'
                        : `ดูเพิ่มเติม (ชั้นปีที่ 2 – ${studyPlan.length} ทั้งหมด)`}
                    </span>
                    <svg
                      className={`w-4 h-4 transition-transform duration-300 ${showAllYears ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </FadeInSection>
        </section>

        {/* ---------------- 📌 3. โครงสร้างรายวิชา ---------------- */}
        <section id="sec-structure" className="scroll-mt-24">
          <FadeInSection delay="0.25s">
            <div className={`p-5 sm:p-8 md:p-10 lg:p-12 mb-8 sm:mb-12 ${bentoGlass} border border-slate-100/80`}>
              {isAdmin && (
                <SectionAdminToolbar
                  actionLabel="เพิ่มหมวดหมู่วิชาหลัก"
                  onAction={() => openAdminModal('category', { sort_order: categories.length + 1, color_theme: 'purple' })}
                  secondaryLabel="เพิ่มรายวิชาในฐานข้อมูล"
                  onSecondaryAction={() => openAdminModal('course', { is_eng: false })}
                />
              )}

              <div className="flex flex-col items-center">
                <SectionBanner text="โครงสร้างรายวิชา" variant="website" />
              </div>

              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mt-4 sm:mt-6 mb-5 sm:mb-7 px-1">
                <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2.5 tracking-tight">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6 text-purple-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                  </svg>
                  <span>หมวดหมู่รายวิชาทั้งหมด</span>
                </h3>
                <span className="text-xs font-medium text-slate-500">
                  {showAllCategories
                    ? 'กำลังแสดงรายวิชาทั้งหมดในทุกหมวดหมู่'
                    : 'สรุปจำนวนหน่วยกิตแต่ละหมวดหมู่ (กดดูเพิ่มเติมเพื่อดูรายวิชา)'}
                </span>
              </div>

              {/* 📊 กล่องสรุปจำนวนหน่วยกิตรวม และหน่วยกิตในหมวดหมู่ต่างๆ */}
              <div className="mb-6 sm:mb-8 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-slate-50 via-purple-50/40 to-rose-50/40 border border-slate-200/80 p-4 sm:p-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200/70">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-100/80 px-2.5 py-1 rounded-lg">
                      โครงสร้างหน่วยกิตหลักสูตร
                    </span>
                    <h4 className="text-base sm:text-lg font-extrabold text-slate-800 mt-1.5">
                      สรุปจำนวนหน่วยกิตรวมและหน่วยกิตแยกตามหมวดหมู่
                    </h4>
                  </div>
                  <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl border border-purple-200/80 shadow-2xs shrink-0 self-start sm:self-auto">
                    <span className="text-xs sm:text-sm font-bold text-slate-600">หน่วยกิตรวมทั้งหมด</span>
                    <span className="text-lg sm:text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-700 to-rose-600">
                      {overallCredits} หน่วยกิต
                    </span>
                  </div>
                </div>

                {categories.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                    {categories.map((cat) => {
                      const totalCoursesInCat = cat.subCategories.reduce((sum, s) => sum + s.courses.length, 0);
                      return (
                        <div
                          key={cat.id}
                          className={`relative rounded-2xl border p-4 transition-all hover:shadow-sm ${getColorClasses(cat.color)}`}
                        >
                          {isAdmin && (
                            <ActionButtons
                              onEdit={() => openAdminModal('category', {
                                id: cat.id,
                                title: cat.title,
                                total_credits: cat.totalCredits,
                                color_theme: cat.color,
                                sort_order: cat.sort_order
                              })}
                              onDelete={() => handleDelete('curriculum_categories', 'id', cat.id)}
                              positionClass="top-2.5 right-2.5"
                              size="sm"
                            />
                          )}

                          <div className={`flex items-start justify-between gap-2 ${isAdmin ? 'pr-16' : ''}`}>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 mb-1.5">
                                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${getHeaderColor(cat.color)}`}></span>
                                <span className="text-[11px] font-bold opacity-75">
                                  {cat.subCategories.length} หมวดย่อย • {totalCoursesInCat} รายวิชา
                                </span>
                              </div>
                              <h5 className="text-sm sm:text-[15px] font-extrabold leading-snug break-words">
                                {cat.title}
                              </h5>
                            </div>
                            <div className="bg-white/90 px-3 py-1.5 rounded-xl border border-current/15 text-xs sm:text-sm font-black whitespace-nowrap shrink-0 shadow-2xs">
                              {cat.totalCredits} นก.
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-center text-sm text-slate-400 py-4">ยังไม่มีข้อมูลหมวดหมู่รายวิชา</p>
                )}
              </div>

              {/* รายละเอียดหมวดหมู่และรายวิชาทั้งหมด (แสดงเมื่อกดดูเพิ่มเติม) */}
              {showAllCategories && (
                <div className="flex flex-col gap-6 sm:gap-10">
                  {categories.map((category) => (
                    <div
                      key={category.id}
                      className={`rounded-2xl sm:rounded-[2rem] overflow-hidden border relative ${getColorClasses(category.color)} shadow-sm transition-all hover:shadow-md backdrop-blur-md`}
                    >
                      {isAdmin && (
                        <ActionButtons
                          onEdit={() => openAdminModal('category', {
                            id: category.id,
                            title: category.title,
                            total_credits: category.totalCredits,
                            color_theme: category.color,
                            sort_order: category.sort_order
                          })}
                          onDelete={() => handleDelete('curriculum_categories', 'id', category.id)}
                          positionClass="top-3.5 right-3.5"
                          size="sm"
                        />
                      )}

                      <div className={`${getHeaderColor(category.color)} text-white p-5 sm:p-6 md:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 ${isAdmin ? 'pr-20 sm:pr-24' : ''}`}>
                        <h3 className="text-lg sm:text-xl md:text-2xl font-black tracking-tight break-words">{category.title}</h3>
                        <div className="bg-white/20 backdrop-blur-sm px-4 py-1.5 sm:px-5 sm:py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap border border-white/20 shadow-sm shrink-0">
                          รวม {category.totalCredits} หน่วยกิต
                        </div>
                      </div>

                      <div className="p-4 sm:p-6 md:p-8 flex flex-col gap-8 sm:gap-10">
                        {category.subCategories.map((sub, idx) => (
                          <div key={sub.id || idx} className="relative">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 border-b border-current/25 pb-2.5">
                              <h4 className="text-sm sm:text-[16px] font-extrabold">{sub.title}</h4>
                              {isAdmin && (
                                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => openAdminModal('mapCourseSubcat', { subcategory_id: sub.id, sort_order: sub.courses.length + 1 })}
                                    className="px-2.5 py-1 bg-white/80 text-slate-700 rounded-lg text-[11px] font-bold shadow-2xs hover:bg-white hover:text-purple-700 transition-colors"
                                  >
                                    + เพิ่มวิชา
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openAdminModal('subcategory', {
                                      id: sub.id,
                                      category_id: category.id,
                                      title: sub.title,
                                      description: sub.description,
                                      sort_order: sub.sort_order
                                    })}
                                    className="px-2.5 py-1 bg-white/80 text-slate-700 rounded-lg text-[11px] font-bold shadow-2xs hover:bg-white hover:text-slate-900 transition-colors"
                                  >
                                    แก้ไข
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDelete('curriculum_subcategories', 'id', sub.id)}
                                    className="px-2.5 py-1 bg-white/80 text-rose-600 rounded-lg text-[11px] font-bold shadow-2xs hover:bg-rose-600 hover:text-white transition-colors"
                                  >
                                    ลบ
                                  </button>
                                </div>
                              )}
                            </div>

                            {sub.description && (
                              <p className="text-xs sm:text-[13px] mb-4 font-medium opacity-80">{sub.description}</p>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-5 mt-3 sm:mt-4">
                              {sub.courses.map((c, i) => {
                                const info = getFullCourseInfo(c.id);
                                return (
                                  <div
                                    key={c.map_id || i}
                                    className="relative bg-white/95 backdrop-blur-sm rounded-2xl p-4 sm:p-5 border border-slate-200/60 shadow-[0_4px_15px_rgba(0,0,0,0.02)] flex flex-col justify-between gap-3 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group"
                                  >
                                    {isAdmin && (
                                      <ActionButtons
                                        onEdit={() => openAdminModal('course', {
                                          course_id: info.id,
                                          name_th: info.nameTH,
                                          name_en: info.nameEN,
                                          credit_text: info.creditText,
                                          is_eng: info.isEng,
                                          prereq: info.prereq?.join(','),
                                          coreq: info.coreq
                                        })}
                                        onDelete={() => handleDelete('curriculum_subcategory_courses', 'id', c.map_id)}
                                        positionClass="top-2.5 right-2.5"
                                        size="sm"
                                      />
                                    )}

                                    <div className={`flex justify-between items-start gap-2.5 ${isAdmin ? 'pr-16' : ''}`}>
                                      <div className="flex flex-col gap-1 min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                          <span className="text-[11px] font-mono text-slate-500 font-bold tracking-wider">{info.id}</span>
                                          {info.isEng && (
                                            <span className="text-[9px] font-black bg-slate-800 text-white px-2 py-0.5 rounded-md tracking-widest shadow-2xs">ENG</span>
                                          )}
                                          {info.prereq?.length > 0 && (
                                            <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded-md text-[9px] font-bold border border-orange-200">มีตัวต่อ</span>
                                          )}
                                          {info.coreq && (
                                            <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-md text-[9px] font-bold border border-indigo-200">วิชาควบ</span>
                                          )}
                                        </div>
                                        <div className="text-sm sm:text-[14.5px] font-black text-slate-800 leading-snug break-words">{info.nameTH}</div>
                                        {info.nameEN && (
                                          <div className="text-[11.5px] sm:text-[12px] font-medium text-slate-500 leading-snug mt-0.5 break-words">{info.nameEN}</div>
                                        )}
                                      </div>
                                      <div className="text-[11px] font-bold text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0 shadow-2xs">
                                        {info.creditText}
                                      </div>
                                    </div>

                                    {(info.prereq?.length > 0 || info.coreq) && (
                                      <div className="pt-2.5 border-t border-slate-100 flex flex-col gap-1.5 mt-1">
                                        {info.prereq?.length > 0 && (
                                          <div className="text-[10.5px] text-slate-500 flex items-center gap-1.5">
                                            <svg className="w-3.5 h-3.5 text-orange-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7"></path>
                                            </svg>
                                            <span>ต้องผ่าน: <span className="font-mono font-bold text-slate-700">{info.prereq.join(', ')}</span></span>
                                          </div>
                                        )}
                                        {info.coreq && (
                                          <div className="text-[10.5px] text-slate-500 flex items-center gap-1.5">
                                            <svg className="w-3.5 h-3.5 text-indigo-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path>
                                            </svg>
                                            <span>เรียนควบ: <span className="font-mono font-bold text-slate-700">{info.coreq}</span></span>
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}

                        {/* ปุ่มเพิ่มหมวดย่อย */}
                        {isAdmin && (
                          <div className="mt-2 border-t border-current/20 pt-5">
                            <button
                              type="button"
                              onClick={() => openAdminModal('subcategory', { category_id: category.id, sort_order: category.subCategories.length + 1 })}
                              className="px-5 py-2.5 bg-white/60 text-slate-800 rounded-xl text-xs font-bold shadow-2xs hover:bg-white w-full border border-current/20 border-dashed transition-colors"
                            >
                              + เพิ่มหมวดย่อย (Subcategory)
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ปุ่มกดดูเพิ่มเติม / ย่อกลับสำหรับโครงสร้างรายวิชา */}
              {categories.length > 0 && (
                <div className="mt-6 sm:mt-8 flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      if (showAllCategories) {
                        setShowAllCategories(false);
                        handleQuickJump('sec-structure');
                      } else {
                        setShowAllCategories(true);
                      }
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold bg-gradient-to-r from-purple-600 to-rose-600 text-white hover:from-purple-700 hover:to-rose-700 shadow-md hover:shadow-lg transition-all active:scale-95"
                  >
                    <span>
                      {showAllCategories
                        ? 'ย่อแสดงเฉพาะสรุปหน่วยกิต'
                        : `ดูเพิ่มเติม (รายละเอียดรายวิชาทั้ง ${categories.length} หมวดหมู่)`}
                    </span>
                    <svg
                      className={`w-4 h-4 transition-transform duration-300 ${showAllCategories ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </FadeInSection>
        </section>

      </div>

      {/* 🟢 Back to Top */}
      <motion.button
        type="button"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ margin: "-300px" }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="เลื่อนกลับไปด้านบนสุด"
        className="fixed bottom-5 right-5 sm:bottom-8 sm:right-8 z-50 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-slate-900 text-white shadow-lg hover:bg-purple-600 hover:-translate-y-1 transition-all flex items-center justify-center"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 15l7-7 7 7"></path>
        </svg>
      </motion.button>

      {/* ================= MODALS (Responsive เต็มรูปแบบ) ================= */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm">
            <motion.form
              onSubmit={handleSave}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-xl flex flex-col max-h-[90vh] overflow-hidden shadow-2xl"
            >
              {/* 1. ส่วนหัว Modal */}
              <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-slate-100 flex justify-between items-center shrink-0 gap-2">
                <h2 className="text-base sm:text-xl font-extrabold text-slate-800">
                  {modalType === 'pageInfo' ? '✏️ แก้ไขข้อมูลหน้าหลัก' :
                   modalType === 'course' ? '✏️ เพิ่ม/แก้ไข ฐานข้อมูลวิชา' :
                   modalType === 'term' ? '✏️ เพิ่ม/แก้ไข ภาคเรียน' :
                   modalType === 'category' ? '✏️ เพิ่ม/แก้ไข หมวดหมู่วิชาหลัก' :
                   modalType === 'subcategory' ? '✏️ เพิ่ม/แก้ไข หมวดย่อย' :
                   '✏️ นำวิชาเข้าสู่ระบบ'}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="text-slate-400 hover:text-slate-700 font-bold text-lg w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center transition-colors shrink-0"
                >
                  ✕
                </button>
              </div>

              {/* 2. ส่วนเนื้อหา Modal */}
              <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">

                {/* Form: Page Info */}
                {modalType === 'pageInfo' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">หัวข้อหลัก</label>
                      <input type="text" value={formData.title || ''} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">คำอธิบาย</label>
                      <textarea value={formData.subtitle || ''} onChange={e => setFormData({ ...formData, subtitle: e.target.value })} rows="3" className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm"></textarea>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">หน่วยกิตรวมทั้งหลักสูตร (ตัวเลข)</label>
                      <input type="number" value={formData.total_credits || ''} onChange={e => setFormData({ ...formData, total_credits: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                    </div>
                    <div className="border border-slate-200 p-4 rounded-xl bg-slate-50 mt-2">
                      <label className="block text-xs font-bold text-slate-700 mb-2">อัปโหลดภาพ Flowchart ใหม่</label>
                      <input type="file" accept="image/*" onChange={e => setUploadFile(e.target.files[0])} className="block w-full text-xs sm:text-sm text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700" />
                    </div>
                  </>
                )}

                {/* Form: Course Master */}
                {modalType === 'course' && (
                  <>
                    <div className="bg-amber-50 text-amber-800 text-xs p-3 rounded-xl border border-amber-200 font-medium">
                      💡 <b>คำแนะนำ:</b> การแก้ไขชื่อวิชา หรือหน่วยกิตที่นี่ จะส่งผลต่อทุกๆ ที่ในหน้าเว็บที่มีวิชานี้อยู่
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">รหัสวิชา *</label>
                      <input type="text" required value={formData.course_id || ''} onChange={e => setFormData({ ...formData, course_id: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white" placeholder="เช่น 010113000" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อวิชา (ภาษาไทย) *</label>
                      <input type="text" required value={formData.name_th || ''} onChange={e => setFormData({ ...formData, name_th: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อวิชา (ภาษาอังกฤษ)</label>
                      <input type="text" value={formData.name_en || ''} onChange={e => setFormData({ ...formData, name_en: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">หน่วยกิต * (เช่น 3(3-0-6))</label>
                        <input type="text" required value={formData.credit_text || ''} onChange={e => setFormData({ ...formData, credit_text: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">เป็นวิชาภาษาอังกฤษ? (ENG)</label>
                        <select value={String(formData.is_eng ?? false)} onChange={e => setFormData({ ...formData, is_eng: e.target.value === 'true' })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white">
                          <option value="false">ไม่ใช่</option>
                          <option value="true">ใช่</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">วิชาบังคับก่อน (Prerequisite)</label>
                      <input type="text" value={formData.prereq || ''} onChange={e => setFormData({ ...formData, prereq: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" placeholder="ถ้ามีหลายวิชา ให้คั่นด้วยลูกน้ำ เช่น 01011, 01012" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">วิชาบังคับเรียนควบ (Corequisite)</label>
                      <input type="text" value={formData.coreq || ''} onChange={e => setFormData({ ...formData, coreq: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" placeholder="รหัสวิชา 1 ตัว (ถ้ามี)" />
                    </div>
                  </>
                )}

                {/* Form: Term */}
                {modalType === 'term' && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อภาคเรียน *</label>
                        <input type="text" required value={formData.title || ''} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" placeholder="เช่น ภาคเรียนที่ 1" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ลำดับการแสดงผล</label>
                        <input type="number" value={formData.sort_order || 1} onChange={e => setFormData({ ...formData, sort_order: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">รวมหน่วยกิต</label>
                        <input type="number" value={formData.total_credits ?? 0} onChange={e => setFormData({ ...formData, total_credits: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">รูปแบบแผนการเรียน</label>
                        <select value={formData.term_plan || 'all'} onChange={e => setFormData({ ...formData, term_plan: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white">
                          <option value="all">เรียนทุกแผน</option>
                          <option value="normal">เฉพาะแผนปกติ</option>
                          <option value="coop">เฉพาะสหกิจ</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">เป็นภาคฤดูร้อน?</label>
                        <select value={String(formData.is_summer ?? false)} onChange={e => setFormData({ ...formData, is_summer: e.target.value === 'true' })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white">
                          <option value="false">ไม่ใช่</option>
                          <option value="true">ใช่</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {/* Form: Category */}
                {modalType === 'category' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อหมวดหมู่วิชาหลัก *</label>
                      <input type="text" required value={formData.title || ''} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" placeholder="เช่น หมวดวิชาศึกษาทั่วไป" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">รวมหน่วยกิต</label>
                        <input type="number" value={formData.total_credits ?? 0} onChange={e => setFormData({ ...formData, total_credits: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ลำดับการแสดงผล</label>
                        <input type="number" value={formData.sort_order || 1} onChange={e => setFormData({ ...formData, sort_order: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ธีมสีของการ์ด</label>
                      <select value={formData.color_theme || 'purple'} onChange={e => setFormData({ ...formData, color_theme: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white">
                        {CATEGORY_COLORS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                      </select>
                    </div>
                  </>
                )}

                {/* Form: Subcategory */}
                {modalType === 'subcategory' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อหมวดย่อย *</label>
                      <input type="text" required value={formData.title || ''} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" placeholder="เช่น กลุ่มวิชาสังคมศาสตร์" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">คำอธิบายเพิ่มเติม (ถ้ามี)</label>
                      <textarea value={formData.description || ''} onChange={e => setFormData({ ...formData, description: e.target.value })} rows="2" className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm"></textarea>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ลำดับการแสดงผล</label>
                      <input type="number" value={formData.sort_order || 1} onChange={e => setFormData({ ...formData, sort_order: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                    </div>
                  </>
                )}

                {/* Form: Mapping Course (Term / Subcat) */}
                {(modalType === 'mapCourseTerm' || modalType === 'mapCourseSubcat') && (
                  <>
                    <div className="bg-blue-50 text-blue-800 text-xs p-3 rounded-xl border border-blue-200 font-medium">
                      💡 <b>สำคัญ:</b> กรุณาตรวจสอบให้แน่ใจว่า "รหัสวิชา" ที่คุณกรอก มีอยู่ในฐานข้อมูลวิชาเรียบร้อยแล้ว
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">รหัสวิชา *</label>
                      <input type="text" required value={formData.course_id || ''} onChange={e => setFormData({ ...formData, course_id: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" placeholder="เช่น 010113000" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ลำดับการแสดงผลวิชาในกลุ่มนี้</label>
                      <input type="number" value={formData.sort_order || 1} onChange={e => setFormData({ ...formData, sort_order: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                    </div>
                  </>
                )}

              </div>

              {/* 3. ส่วนปุ่มกด Modal */}
              <div className="px-5 py-4 sm:px-6 sm:py-5 border-t border-slate-100 flex justify-end gap-2.5 bg-slate-50 shrink-0">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 sm:px-5 py-2.5 rounded-full text-slate-600 font-bold bg-slate-200 hover:bg-slate-300 text-xs sm:text-sm">ยกเลิก</button>
                <button type="submit" disabled={isSaving} className="px-5 sm:px-6 py-2.5 rounded-full bg-purple-600 text-white font-bold hover:bg-purple-700 shadow-md text-xs sm:text-sm">{isSaving ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}</button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}