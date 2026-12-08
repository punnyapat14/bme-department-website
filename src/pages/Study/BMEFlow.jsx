import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../../supabaseClient';
import { AuroraBackground } from '../../components/ThemeElements';
import { useAuth } from "../../contexts/AuthContext";

// 📌 กำหนดค่าเกรดคงที่
const GRADE_POINTS = {
  'A': 4.0, 'B+': 3.5, 'B': 3.0, 'C+': 2.5, 'C': 2.0,
  'D+': 1.5, 'D': 1.0, 'F': 0, 'Fa': 0, 'Fe': 0,
  'W': null, 'S': null, 'U': null, 'ยังไม่ระบุ': null
};

// 📌 รายการปุ่มลัดข้ามหมวดหมู่ (Quick Jump Navigation)
const QUICK_NAV_SECTIONS = [
  { id: 'sec-summary', label: 'สรุปผลการเรียน' },
  { id: 'sec-board', label: 'แบบผังการเรียนจำลอง' }
];

// ==========================================
// 📌 ปุ่มแก้ไข (Edit / Delete) มาตรฐาน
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
          className={`${btnSize} flex items-center justify-center bg-[#a2abb3] text-white shadow-2xs hover:bg-slate-600 transition-all active:scale-95`}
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
          className={`${btnSize} flex items-center justify-center bg-[#ff1e56] text-white shadow-2xs hover:bg-rose-600 transition-all active:scale-95`}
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
const SectionAdminToolbar = ({ actionLabel, onAction }) => (
  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 mb-3.5 pb-2.5 border-b border-slate-200/70 relative z-30">
    <span className="text-[11px] font-bold text-slate-500 mr-auto hidden sm:inline-flex items-center gap-1.5">
      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
      โหมดผู้ดูแลระบบ
    </span>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="px-3.5 py-1.5 bg-slate-800 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-2xs flex items-center gap-1.5 transition-all active:scale-95"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
        </svg>
        {actionLabel}
      </button>
    )}
  </div>
);

export default function BMEFlow() {
  const { user } = useAuth();
  const [activePlan, setActivePlan] = useState('normal');
  const [activeNav, setActiveNav] = useState('sec-summary');
  const [selectedYear, setSelectedYear] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // 📌 State สำหรับเก็บข้อมูลตั้งต้นจาก Supabase
  const [pageInfo, setPageInfo] = useState({
    title: 'จำลองแผนการเรียน',
    subtitle: 'หลักสูตรวิศวกรรมศาสตรบัณฑิต สาขาวิชาวิศวกรรมชีวการแพทย์',
    description: 'ลากรายวิชาจากฝั่งซ้ายมาวางลงในเทอมที่ต้องการ หรือกดเพิ่มวิชาและระบุเกรดเพื่อคำนวณ GPAX อัตโนมัติ',
    total_required_credits: 146,
    standard_study_years: 4,
    max_study_years: 8,
    sec_flow_title: 'แบบผังการเรียนจำลอง',
    min_gpax: 2.00
  });
  const [courseMaster, setCourseMaster] = useState([]);
  const [yearlyPlanTemplate, setYearlyPlanTemplate] = useState([]);

  // 📌 State สำหรับการจำลองฝั่งผู้ใช้
  const [myPlan, setMyPlan] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [targetSemester, setTargetSemester] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // 📌 State สำหรับ Drag & Drop และค้นหารายวิชาเพิ่มเติมฝั่งซ้าย
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [draggedCourse, setDraggedCourse] = useState(null);
  const [dragOverSemesterId, setDragOverSemesterId] = useState(null);

  // 📌 State สำหรับ Admin
  const [isAdminSettingsOpen, setIsAdminSettingsOpen] = useState(false);
  const [settingsModalType, setSettingsModalType] = useState('header');
  const [settingsForm, setSettingsForm] = useState({});
  const [isAdminMapOpen, setIsAdminMapOpen] = useState(false);
  const [mapForm, setMapForm] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  // 🔒 ตรวจสอบสิทธิ์ Admin
  const canManage = useMemo(() => {
    if (!user) return false;
    const role = String(user.role || '').toLowerCase();
    const metaRole = String(user.user_metadata?.role || '').toLowerCase();
    const email = String(user.email || '').toLowerCase();

    return (
      ['admin', 'faculty', 'teacher', 'staff', 'instructor'].includes(role) ||
      ['admin', 'faculty', 'teacher', 'staff', 'instructor'].includes(metaRole) ||
      user.isAdmin === true ||
      email.endsWith('@sci.kmutnb.ac.th') ||
      email.endsWith('@email.kmutnb.ac.th') ||
      email === 'bme.kmutnb.th@gmail.com'
    );
  }, [user]);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchSimulationData();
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

  useEffect(() => {
    if (yearlyPlanTemplate.length > 0 && courseMaster.length > 0) {
      setMyPlan(generateDefaultPlanState(activePlan, yearlyPlanTemplate, courseMaster));
    }
  }, [activePlan, yearlyPlanTemplate, courseMaster]);

  // 📌 ฟังก์ชันดึงข้อมูลจาก Supabase
  const fetchSimulationData = async () => {
    setIsLoading(true);
    try {
      const { data: configData } = await supabase.from('simulation_config').select('*').eq('id', 1).maybeSingle();
      if (configData) setPageInfo(prev => ({ ...prev, ...configData }));

      const { data: coursesData } = await supabase.from('courses').select('*');
      if (coursesData) setCourseMaster(coursesData);

      const { data: yearsData } = await supabase.from('study_plan_years').select(`
          id, year_number, sort_order,
          study_plan_terms (
            id, title, term_plan, is_summer, total_credits, sort_order,
            study_plan_courses ( id, course_id, sort_order )
          )
        `).order('sort_order', { ascending: true });

      if (yearsData) {
        setYearlyPlanTemplate(yearsData);
        if (yearsData.length > 0 && !yearsData.some(y => y.year_number === selectedYear)) {
          setSelectedYear(yearsData[0].year_number);
        }
      }
    } catch (error) {
      console.error("Error fetching simulation data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // 📌 ฟังก์ชันจัดเรียงวิชาเริ่มต้น
  const generateDefaultPlanState = (targetPlan, planData, coursesData) => {
    const defaultState = [];
    if (!planData || planData.length === 0) return defaultState;

    planData.forEach((yearItem) => {
      const yearNum = yearItem.year_number;
      const terms = yearItem.study_plan_terms || [];
      const visibleTerms = terms
        .filter(term => term.term_plan === 'all' || term.term_plan === targetPlan)
        .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

      visibleTerms.forEach((term, tIdx) => {
        const termTitle = String(term.title || '');
        let termNum;
        if (term.is_summer || termTitle.includes('ฤดูร้อน')) { termNum = 3; }
        else if (termTitle.includes('สหกิจศึกษา') && !termTitle.includes('ที่ 1') && !termTitle.includes('ที่ 2')) { termNum = 4; }
        else if (termTitle.includes('ที่ 1') || termTitle.includes('เทอม 1')) { termNum = 1; }
        else if (termTitle.includes('ที่ 2') || termTitle.includes('เทอม 2')) { termNum = 2; }
        else { termNum = tIdx + 1; }

        const semesterId = `y${yearNum}s${termNum}`;
        const coursesInTerm = [...(term.study_plan_courses || [])].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

        coursesInTerm.forEach((c) => {
          const masterData = coursesData.find(master => String(master.course_id) === String(c.course_id));
          if (!masterData) return;

          const nameTH = String(masterData.name_th).replace('*', '');

          defaultState.push({
            uid: `${masterData.course_id}-${semesterId}-${Date.now()}-${Math.random()}`,
            map_id: c.id,
            term_id: term.id,
            sort_order: c.sort_order,
            id: masterData.course_id,
            nameTH: nameTH,
            nameEN: masterData.name_en || '',
            creditText: masterData.credit_text || '-',
            semesterId: semesterId,
            grade: 'ยังไม่ระบุ'
          });
        });
      });
    });
    return defaultState;
  };

  // ----------------------------------------------------
  // 📌 ส่วนของ Admin: จัดการ Database
  // ----------------------------------------------------
  const handleOpenSettings = (type) => {
    setSettingsModalType(type);
    let initialForm = { ...pageInfo };
    if (type === 'banner') {
      initialForm.sec_flow_title = pageInfo.sec_flow_title || 'แบบผังการเรียนจำลอง';
    } else if (type === 'gpa') {
      initialForm.min_gpax = pageInfo.min_gpax || 2.00;
    }
    setSettingsForm(initialForm);
    setIsAdminSettingsOpen(true);
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const { error } = await supabase.from('simulation_config').upsert({ id: 1, ...settingsForm });
      if (error) throw error;
      setPageInfo(settingsForm);
      setIsAdminSettingsOpen(false);
    } catch (err) {
      alert('บันทึกไม่สำเร็จ');
    }
    setIsSaving(false);
  };

  const handleOpenYearEdit = (yearObj) => {
    setMapForm({ id: yearObj.id, year_number: yearObj.yearNum, sort_order: yearObj.sort_order || 1, type: 'year' });
    setIsAdminMapOpen(true);
  };

  const handleOpenTermEdit = (termObj) => {
    setMapForm({
      id: termObj.id,
      title: termObj.title,
      term_plan: termObj.term_plan || 'all',
      is_summer: termObj.is_summer || false,
      total_credits: termObj.total_credits || 0,
      sort_order: termObj.sort_order || 1,
      type: 'term'
    });
    setIsAdminMapOpen(true);
  };

  const handleOpenMapEdit = (courseItem) => {
    setMapForm({ id: courseItem.map_id, course_id: courseItem.id, sort_order: courseItem.sort_order || 1, type: 'courseMap' });
    setIsAdminMapOpen(true);
  };

  const handleSaveMapEdit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (mapForm.type === 'year') {
        await supabase.from('study_plan_years').update({ year_number: mapForm.year_number, sort_order: mapForm.sort_order }).eq('id', mapForm.id);
      } else if (mapForm.type === 'term') {
        await supabase.from('study_plan_terms').update({
          title: mapForm.title,
          term_plan: mapForm.term_plan,
          is_summer: String(mapForm.is_summer) === 'true',
          total_credits: mapForm.total_credits,
          sort_order: mapForm.sort_order
        }).eq('id', mapForm.id);
      } else if (mapForm.type === 'courseMap') {
        await supabase.from('study_plan_courses').update({ sort_order: mapForm.sort_order }).eq('id', mapForm.id);
      }
      setIsAdminMapOpen(false);
      fetchSimulationData();
    } catch (err) {
      alert('บันทึกไม่สำเร็จ');
    }
    setIsSaving(false);
  };

  const handleDeleteStructure = async (type, id) => {
    const confirmMsg = type === 'term'
      ? 'ลบภาคเรียนนี้พร้อมวิชาทั้งหมดในภาคเรียนนี้หรือไม่?'
      : 'ลบวิชานี้ออกจากโครงสร้างหลักสูตรถาวรหรือไม่?';
    if (!window.confirm(confirmMsg)) return;
    try {
      if (type === 'term') {
        await supabase.from('study_plan_terms').delete().eq('id', id);
      } else {
        await supabase.from('study_plan_courses').delete().eq('id', id);
      }
      fetchSimulationData();
    } catch (err) {
      alert('ลบไม่สำเร็จ');
    }
  };

  // ----------------------------------------------------
  // 📌 ส่วนของ Student / Guest: จำลองแผนการเรียน + Drag & Drop
  // ----------------------------------------------------
  const appendCourseToSemester = (course, semesterId) => {
    const newCourseEntry = {
      ...course,
      uid: `${course.course_id}-${semesterId}-${Date.now()}-${Math.random()}`,
      id: course.course_id,
      nameTH: String(course.name_th || '').replace('*', ''),
      nameEN: course.name_en || '',
      creditText: course.credit_text || '-',
      semesterId: semesterId,
      grade: 'ยังไม่ระบุ'
    };
    setMyPlan(prev => [...prev, newCourseEntry]);
  };

  const handleCustomDetailChange = (uid, field, value) => {
    setMyPlan(prev => prev.map(c => c.uid === uid ? { ...c, [field]: value } : c));
  };

  const handleGradeChange = (uid, newGrade) => {
    setMyPlan(prev => prev.map(c => c.uid === uid ? { ...c, grade: newGrade } : c));
  };

  const handleRemoveCourse = (uid) => {
    setMyPlan(prev => prev.filter(c => c.uid !== uid));
  };

  const handleResetPlan = () => {
    if (!window.confirm('รีเซ็ตแผนการเรียนและเกรดจำลองกลับเป็นค่าเริ่มต้นของหลักสูตรหรือไม่?')) return;
    setMyPlan(generateDefaultPlanState(activePlan, yearlyPlanTemplate, courseMaster));
  };

  const openCourseModal = (semanticSemesterId, termTitle, dbTermId = null, isAdminAdd = false) => {
    setTargetSemester({ id: semanticSemesterId, title: termTitle, dbTermId, isAdminAdd });
    setSearchQuery('');
    setIsModalOpen(true);
  };

  const handleAddCourse = async (course) => {
    if (targetSemester.isAdminAdd) {
      setIsSaving(true);
      try {
        const currentTermCourses = myPlan.filter(c => c.term_id === targetSemester.dbTermId);
        const nextSortOrder = currentTermCourses.length > 0 ? Math.max(...currentTermCourses.map(c => c.sort_order || 0)) + 1 : 1;

        const { error } = await supabase.from('study_plan_courses').insert({
          term_id: targetSemester.dbTermId,
          course_id: course.course_id,
          sort_order: nextSortOrder
        });
        if (error) throw error;
        setIsModalOpen(false);
        fetchSimulationData();
      } catch (err) {
        alert('เพิ่มรายวิชาไม่สำเร็จ');
      }
      setIsSaving(false);
    } else {
      appendCourseToSemester(course, targetSemester.id);
      setIsModalOpen(false);
    }
  };

  // 🎯 Handlers สำหรับลากเมาส์วางรายวิชา (Drag & Drop)
  const handleDragStartCourse = (e, course) => {
    setDraggedCourse(course);
    e.dataTransfer.effectAllowed = 'copy';
    try {
      e.dataTransfer.setData('application/json', JSON.stringify(course));
    } catch (_) {}
  };

  const handleDragEndCourse = () => {
    setDraggedCourse(null);
    setDragOverSemesterId(null);
  };

  const handleDragOverSemester = (e, semanticSemesterId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (dragOverSemesterId !== semanticSemesterId) {
      setDragOverSemesterId(semanticSemesterId);
    }
  };

  const handleDropOnSemester = (e, semanticSemesterId) => {
    e.preventDefault();
    let courseToDrop = draggedCourse;
    if (!courseToDrop) {
      try {
        const raw = e.dataTransfer.getData('application/json');
        if (raw) courseToDrop = JSON.parse(raw);
      } catch (_) {}
    }

    if (courseToDrop) {
      appendCourseToSemester(courseToDrop, semanticSemesterId);
    }
    setDraggedCourse(null);
    setDragOverSemesterId(null);
  };

  // 📌 จัดกลุ่มรายวิชาทั้งหมดทั้ง 4 ชั้นปีสำหรับฝั่งซ้าย ("รายวิชาเพิ่มเติม")
  const sidebarCourseGroups = useMemo(() => {
    if (!courseMaster || courseMaster.length === 0) return [];

    const searchLower = sidebarSearch.trim().toLowerCase();
    const matchesSearch = (course) => {
      if (!searchLower) return true;
      return (
        String(course.course_id || '').toLowerCase().includes(searchLower) ||
        String(course.name_th || '').toLowerCase().includes(searchLower) ||
        String(course.name_en || '').toLowerCase().includes(searchLower)
      );
    };

    const assignedCourseIds = new Set();
    const groups = [];

    yearlyPlanTemplate.forEach((yearItem) => {
      const yearCoursesMap = new Map();
      const terms = (yearItem.study_plan_terms || []).filter(
        t => t.term_plan === 'all' || t.term_plan === activePlan
      );

      terms.forEach((term) => {
        (term.study_plan_courses || []).forEach((c) => {
          const master = courseMaster.find(m => String(m.course_id) === String(c.course_id));
          if (master) {
            assignedCourseIds.add(String(master.course_id));
            if (matchesSearch(master)) {
              yearCoursesMap.set(String(master.course_id), master);
            }
          }
        });
      });

      const coursesList = Array.from(yearCoursesMap.values());
      if (coursesList.length > 0) {
        groups.push({
          key: `year-${yearItem.year_number}`,
          label: `ชั้นปีที่ ${yearItem.year_number}`,
          courses: coursesList
        });
      }
    });

    const extraCourses = courseMaster.filter(
      m => !assignedCourseIds.has(String(m.course_id)) && matchesSearch(m)
    );
    if (extraCourses.length > 0) {
      groups.push({
        key: 'extra-electives',
        label: 'วิชาเลือก / อื่นๆ',
        courses: extraCourses
      });
    }

    return groups;
  }, [courseMaster, yearlyPlanTemplate, activePlan, sidebarSearch]);

  // 📌 คำนวณผลการเรียนรวมทั้งหมด
  const computedData = useMemo(() => {
    let passedCredits = 0;
    let totalEnrolledCredits = 0;
    let pendingCredits = 0;
    let qualityPoints = 0;
    let gradedCredits = 0;

    const planWithDetails = myPlan.map(instance => {
      const courseIdStr = String(instance.id || '');
      const masterData = courseMaster.find(c => String(c.course_id) === courseIdStr);

      const creditStr = String(instance.creditText || '0');
      const creditNumber = parseInt(creditStr.split('(')[0].replace(/\D/g, '')) || 0;

      totalEnrolledCredits += creditNumber;

      if (!instance.grade || instance.grade === 'ยังไม่ระบุ') {
        pendingCredits += creditNumber;
      }

      const points = GRADE_POINTS[instance.grade];
      if (points !== undefined && points !== null) {
        qualityPoints += (creditNumber * points);
        gradedCredits += creditNumber;
        if (points > 0) passedCredits += creditNumber;
      }

      return {
        ...instance,
        credit: creditNumber,
        prereq: masterData?.prereq || [],
        isEng: String(instance.nameTH || '').includes('*') || masterData?.is_eng
      };
    });

    const gpax = gradedCredits > 0 ? (qualityPoints / gradedCredits).toFixed(2) : '0.00';

    let currentYear = 1;
    if (myPlan.length > 0) {
      const years = myPlan.map(c => parseInt(String(c.semesterId || '').replace('y', '').split('s')[0]) || 1);
      currentYear = Math.max(...years);
    }

    return { planWithDetails, gpax, passedCredits, totalEnrolledCredits, pendingCredits, currentYear };
  }, [myPlan, courseMaster]);

  const filteredCourses = useMemo(() => {
    if (!courseMaster || courseMaster.length === 0) return [];
    return courseMaster.filter(c => {
      const isAlreadyInPlan = myPlan.some(p => String(p.id) === String(c.course_id));
      if (isAlreadyInPlan && !targetSemester?.isAdminAdd) return false;

      const searchLower = String(searchQuery || '').toLowerCase();
      const idStr = String(c.course_id || '').toLowerCase();
      const nameTHStr = String(c.name_th || '').toLowerCase();
      const nameENStr = String(c.name_en || '').toLowerCase();

      return idStr.includes(searchLower) || nameTHStr.includes(searchLower) || nameENStr.includes(searchLower);
    });
  }, [myPlan, searchQuery, courseMaster, targetSemester]);

  const safeGradePointsKeys = Object.keys(GRADE_POINTS).filter(g => g !== 'ยังไม่ระบุ');

  const renderStructure = useMemo(() => {
    const structure = [];
    yearlyPlanTemplate.forEach(yearItem => {
      const terms = yearItem.study_plan_terms || [];
      const visibleTerms = terms
        .filter(t => t.term_plan === 'all' || t.term_plan === activePlan)
        .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
      if (visibleTerms.length > 0) {
        structure.push({
          id: yearItem.id,
          yearTitle: `ชั้นปีที่ ${yearItem.year_number}`,
          yearNum: yearItem.year_number,
          sort_order: yearItem.sort_order,
          terms: visibleTerms
        });
      }
    });
    return structure;
  }, [yearlyPlanTemplate, activePlan]);

  const displayedYears = useMemo(() => {
    if (selectedYear === 'all') return renderStructure;
    return renderStructure.filter(y => Number(y.yearNum) === Number(selectedYear));
  }, [renderStructure, selectedYear]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fdfcff]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-700"></div>
      </div>
    );
  }

  return (
    <div className="relative font-sans text-slate-900 bg-[#fdfcff] min-h-screen pt-2 sm:pt-4 pb-24 sm:pb-32 overflow-x-clip">
      <AuroraBackground />

      <div className="relative z-10 max-w-[1560px] mx-auto px-3 sm:px-5 lg:px-6">

        {/* ---------------- 📌 Header + Quick Jump Navigation ---------------- */}
        <div className="text-center max-w-4xl mx-auto pt-1 sm:pt-2 pb-5 sm:pb-7 relative">
          {canManage && (
            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 mb-2 sm:mb-1">
              <button
                type="button"
                onClick={() => handleOpenSettings('header')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/95 border border-slate-200 text-slate-700 hover:text-purple-700 hover:border-purple-200 rounded-xl text-xs font-bold shadow-2xs transition-all active:scale-95"
              >
                <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                </svg>
                <span>แก้ไขหัวข้อหน้าเพจ</span>
              </button>
            </div>
          )}

          <h1 className="text-[1.8rem] sm:text-4xl md:text-5xl lg:text-[3.25rem] font-extrabold mb-2 tracking-tight leading-[1.2] text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-purple-800 to-rose-600 px-1">
            {pageInfo.title || 'จำลองแผนการเรียน'}
          </h1>
          {pageInfo.subtitle && (
            <p className="font-medium text-slate-600 text-sm sm:text-base md:text-lg leading-relaxed mx-auto max-w-2xl px-2 whitespace-pre-line">
              {pageInfo.subtitle}
            </p>
          )}
          {pageInfo.description && (
            <p className="text-slate-500 text-xs sm:text-sm leading-relaxed mx-auto max-w-2xl mt-1 px-2 whitespace-pre-line">
              {pageInfo.description}
            </p>
          )}

          {/* ⚡ แถบปุ่มลัดข้ามหมวดหมู่ */}
          <div className="mt-3.5 sm:mt-4 flex flex-wrap items-center justify-center gap-2">
            <nav
              aria-label="ทางลัดหมวดหมู่จำลองแผนการเรียน"
              className="inline-flex items-center gap-1 p-1 rounded-full bg-white/95 backdrop-blur-xl border border-slate-200/80 shadow-[0_4px_18px_rgba(0,0,0,0.04)] max-w-full overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
            >
              {QUICK_NAV_SECTIONS.map((nav) => {
                const isActive = activeNav === nav.id;
                return (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => handleQuickJump(nav.id)}
                    className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-bold whitespace-nowrap transition-all duration-200 shrink-0 ${
                      isActive
                        ? 'bg-gradient-to-r from-purple-700 to-indigo-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-purple-700 hover:bg-purple-50/80'
                    }`}
                  >
                    {nav.label}
                  </button>
                );
              })}
            </nav>

            <a
              href="/curriculum"
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-[13px] font-bold bg-white text-purple-700 hover:bg-purple-700 hover:text-white border border-purple-200 hover:border-purple-700 shadow-2xs transition-all active:scale-95"
            >
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
              </svg>
              <span>โครงสร้างหลักสูตร</span>
            </a>
          </div>
        </div>

        {/* ---------------- 📌 1. Dashboard สรุปผล ---------------- */}
        <section id="sec-summary" className="scroll-mt-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 w-full mb-7 sm:mb-10">

            {/* การ์ดหน่วยกิตสะสม (สีเดิมตามภาพแนบ: ส้ม-โรสอ่อน) */}
            <div className="rounded-2xl sm:rounded-[1.75rem] p-5 sm:p-6 bg-gradient-to-br from-rose-50 to-orange-50 border border-rose-100/80 text-slate-700 shadow-sm relative overflow-hidden flex flex-col hover:shadow-md transition-shadow">
              {canManage && (
                <ActionButtons
                  onEdit={() => handleOpenSettings('credits')}
                  positionClass="top-3.5 right-3.5"
                  size="sm"
                />
              )}
              <h3 className={`text-lg sm:text-xl font-black mb-3.5 border-b border-rose-200/60 pb-2.5 text-rose-600 ${canManage ? 'pr-10' : ''}`}>
                หน่วยกิตสะสม
              </h3>
              <div className="flex-1 space-y-2 font-medium text-xs sm:text-sm z-10">
                <div className="flex justify-between text-slate-500">
                  <span>หน่วยกิตขั้นต่ำ</span>
                  <span className="font-bold text-slate-700">{pageInfo.total_required_credits} นก.</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>ลงทะเบียนแล้ว</span>
                  <span className="font-bold text-slate-700">{computedData.totalEnrolledCredits} นก.</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>สอบผ่านแล้ว</span>
                  <span className="font-bold text-emerald-600">{computedData.passedCredits} นก.</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>อยู่ระหว่างศึกษา</span>
                  <span className="font-bold text-slate-400">{computedData.pendingCredits} นก.</span>
                </div>
              </div>
            </div>

            {/* การ์ดระยะเวลาศึกษา (สีเดิมตามภาพแนบ: ฟ้า-ไซแอนอ่อน) */}
            <div className="rounded-2xl sm:rounded-[1.75rem] p-5 sm:p-6 bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-100/80 text-slate-700 shadow-sm relative overflow-hidden flex flex-col hover:shadow-md transition-shadow">
              {canManage && (
                <ActionButtons
                  onEdit={() => handleOpenSettings('years')}
                  positionClass="top-3.5 right-3.5"
                  size="sm"
                />
              )}
              <h3 className={`text-lg sm:text-xl font-black mb-3.5 border-b border-blue-200/60 pb-2.5 text-blue-600 ${canManage ? 'pr-10' : ''}`}>
                ระยะเวลาศึกษา
              </h3>
              <div className="flex-1 space-y-2 font-medium text-xs sm:text-sm z-10">
                <div className="flex justify-between text-slate-500">
                  <span>ระยะเวลาตามหลักสูตร</span>
                  <span className="font-bold text-slate-700">{pageInfo.standard_study_years} ปี</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>ระยะเวลาสูงสุด</span>
                  <span className="font-bold text-slate-700">{pageInfo.max_study_years} ปี</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-blue-100/70 text-sm sm:text-base text-slate-600">
                  <span className="font-bold">ชั้นปีสูงสุดที่วางแผน</span>
                  <span className="font-black text-blue-600">ปีที่ {computedData.currentYear}</span>
                </div>
              </div>
            </div>

            {/* การ์ดเกรดเฉลี่ยสะสม (สีเขียวอ่อนพาสเทล) */}
            <div className="rounded-2xl sm:rounded-[1.75rem] p-5 sm:p-6 bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 border border-emerald-200/80 text-slate-700 shadow-sm relative overflow-hidden flex flex-col hover:shadow-md transition-shadow">
              {canManage && (
                <ActionButtons
                  onEdit={() => handleOpenSettings('gpa')}
                  positionClass="top-3.5 right-3.5"
                  size="sm"
                />
              )}
              <h3 className={`text-lg sm:text-xl font-black mb-3.5 border-b border-emerald-200/70 pb-2.5 text-emerald-700 ${canManage ? 'pr-10' : ''}`}>
                เกรดเฉลี่ยสะสม (GPAX)
              </h3>
              <div className="flex-1 flex flex-col justify-center items-center py-1 z-10">
                <span className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter drop-shadow-2xs text-emerald-700">
                  {computedData.gpax}
                </span>
                <span className="text-xs sm:text-sm font-semibold mt-1.5 text-slate-500">
                  เกณฑ์ขั้นต่ำ {Number(pageInfo.min_gpax || 2.00).toFixed(2)}
                </span>
              </div>
            </div>

          </div>
        </section>

        {/* ---------------- 📌 2. กระดาน 2 ฝั่ง (ซ้าย: รายวิชาเพิ่มเติม | ขวา: แบบผังการเรียนจำลอง) ---------------- */}
        <section id="sec-board" className="scroll-mt-24">
          {canManage && (
            <SectionAdminToolbar
              actionLabel="แก้ไขชื่อแบนเนอร์กระดาน"
              onAction={() => handleOpenSettings('banner')}
            />
          )}

          {/* Grid แบ่ง 2 ฝั่งชัดเจน: ฝั่งซ้ายแผงรายวิชา / ฝั่งขวากระดานแผนการเรียน */}
          <div className="grid grid-cols-1 lg:grid-cols-[335px_minmax(0,1fr)] xl:grid-cols-[365px_minmax(0,1fr)] gap-5 sm:gap-6 items-start">

            {/* ==================== ฝั่งซ้าย: รายวิชาเพิ่มเติม ==================== */}
            <aside className="flex flex-col gap-3.5 lg:sticky lg:top-20">
              {/* แบนเนอร์หัวข้อฝั่งซ้าย: โทนฟ้าครามพาสเทลไล่ไปม่วงลาเวนเดอร์ กลมกลืนกับฝั่งขวาแต่แยกสัดส่วนชัดเจน */}
              <div
                style={{ background: 'linear-gradient(135deg, #8EC5FC 0%, #A8A4E6 52%, #C39BE8 100%)' }}
                className="w-full py-4 sm:py-4.5 px-5 rounded-[1.5rem] border border-[#A8A4E6]/80 shadow-[0_6px_22px_rgba(142,197,252,0.22)] flex items-center justify-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-white/85 text-indigo-700 shadow-2xs flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.3" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
                  รายวิชาเพิ่มเติม
                </h2>
              </div>

              {/* กล่องรายการวิชาทั้งหมด 4 ชั้นปี แบบ Scroll ภายใน */}
              <div className="rounded-[1.75rem] bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-[0_8px_28px_rgba(15,23,42,0.04)] p-4 sm:p-5 flex flex-col">
                {/* ช่องค้นหาด่วนในแถบซ้าย */}
                <div className="relative mb-3">
                  <svg
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    value={sidebarSearch}
                    onChange={(e) => setSidebarSearch(e.target.value)}
                    placeholder="ค้นหารหัส หรือชื่อรายวิชา..."
                    className="w-full pl-9 pr-3 py-2 text-xs font-semibold bg-slate-50/90 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:bg-white transition-colors"
                  />
                </div>

                {/* แถบคำแนะนำการลากวาง */}
                <div className="text-[11px] font-bold mb-3.5 flex items-center gap-2 bg-indigo-50/80 text-indigo-900 px-3 py-2 rounded-xl border border-indigo-200/70">
                  <svg className="w-3.5 h-3.5 text-indigo-700 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
                  </svg>
                  <span>ลากรายวิชาไปวางในเทอมฝั่งขวาได้ทันที</span>
                </div>

                {/* พื้นที่เลื่อน Scroll รายวิชาทั้ง 4 ชั้นปี (แสดงรหัส + ชื่อวิชาภาษาไทยเต็มครบทุกตัว) */}
                <div className="max-h-[450px] lg:max-h-[calc(100vh-275px)] overflow-y-auto pr-1.5 space-y-5 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-slate-100 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-slate-400">
                  {sidebarCourseGroups.map((group) => (
                    <div key={group.key} className="space-y-2.5">
                      {/* หัวข้อกลุ่มชั้นปี */}
                      <div className="flex items-center gap-2">
                        <span className="px-3.5 py-1 rounded-lg bg-purple-700 text-white text-xs font-extrabold shadow-2xs">
                          {group.label}
                        </span>
                        <div className="h-px flex-1 bg-slate-200/80" />
                      </div>

                      {/* การ์ดรายวิชาพื้นสีเทาอ่อน อ่านง่าย ไม่ตัดคำ */}
                      <div className="flex flex-col gap-2">
                        {group.courses.map((course) => {
                          const cleanNameTH = String(course.name_th || '').replace('*', '').trim();
                          return (
                            <div
                              key={`${group.key}-${course.course_id}`}
                              draggable
                              onDragStart={(e) => handleDragStartCourse(e, course)}
                              onDragEnd={handleDragEndCourse}
                              title={`ลากวิชา ${course.course_id} ${cleanNameTH} ไปวางในภาคเรียนฝั่งขวา`}
                              className="group p-3 rounded-2xl bg-slate-100/85 hover:bg-slate-200/75 active:scale-[0.98] text-slate-800 transition-all shadow-2xs border border-slate-200/90 hover:border-slate-300 cursor-grab active:cursor-grabbing select-none"
                            >
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span className="font-mono text-[11px] font-extrabold text-indigo-700 bg-white px-2 py-0.5 rounded-md border border-slate-200/80">
                                  {course.course_id}
                                </span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {course.credit_text && (
                                    <span className="text-[10px] font-bold text-slate-600 bg-white px-2 py-0.5 rounded-md border border-slate-200/80">
                                      {course.credit_text.split('(')[0]} นก.
                                    </span>
                                  )}
                                  <svg
                                    className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 shrink-0 transition-colors"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M4 8h16M4 16h16" />
                                  </svg>
                                </div>
                              </div>
                              <div className="text-xs sm:text-[13px] font-bold text-slate-800 group-hover:text-slate-950 leading-snug break-words">
                                {cleanNameTH}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  {sidebarCourseGroups.length === 0 && (
                    <div className="text-center py-8 text-xs font-semibold text-slate-400">
                      ไม่พบรายวิชาที่ค้นหา
                    </div>
                  )}
                </div>
              </div>
            </aside>

            {/* ==================== ฝั่งขวา: แบบผังการเรียนจำลอง ==================== */}
            <div className="flex flex-col gap-3.5 min-w-0">
              {/* แบนเนอร์หัวข้อฝั่งขวา: โทนม่วง-ชมพูพาสเทล (Gradient 3: #b88ce0 -> #EC93B7) */}
              <div
                style={{ background: 'linear-gradient(135deg, #b88ce0 0%, #d492ce 50%, #EC93B7 100%)' }}
                className="w-full py-4 sm:py-4.5 px-6 rounded-[1.5rem] border border-[#d492ce]/80 shadow-[0_6px_22px_rgba(236,147,183,0.22)] flex items-center justify-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-white/85 text-purple-800 shadow-2xs flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.3" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                  </svg>
                </div>
                <h2 className="text-lg sm:text-xl md:text-2xl font-extrabold tracking-tight text-slate-900">
                  {pageInfo.sec_flow_title || 'แบบผังการเรียนจำลอง'}
                </h2>
              </div>

              {/* กล่องกระดานแผนการเรียนหลัก */}
              <div className="rounded-[1.75rem] bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.04)] p-4 sm:p-6 md:p-7">

                {/* แถบปุ่มเลือกชั้นปี + ปุ่มแสดงทั้งหมด */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4 pb-3.5 border-b border-slate-100">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    {renderStructure.map((yr) => {
                      const isSelected = Number(selectedYear) === Number(yr.yearNum);
                      return (
                        <button
                          key={yr.id || yr.yearNum}
                          type="button"
                          onClick={() => setSelectedYear(yr.yearNum)}
                          className={`px-3.5 sm:px-4 py-1.5 rounded-xl text-xs sm:text-[13px] font-extrabold transition-all whitespace-nowrap ${
                            isSelected
                              ? 'bg-gradient-to-r from-purple-700 to-indigo-600 text-white shadow-xs'
                              : 'bg-slate-50 text-slate-600 hover:text-purple-700 hover:bg-purple-50 border border-slate-200/80'
                          }`}
                        >
                          {yr.yearTitle}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 ml-auto">
                    <button
                      type="button"
                      onClick={() => setSelectedYear('all')}
                      className={`px-3.5 sm:px-4 py-1.5 rounded-xl text-xs sm:text-[13px] font-extrabold transition-all whitespace-nowrap ${
                        selectedYear === 'all'
                          ? 'bg-slate-800 text-white shadow-xs'
                          : 'bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80'
                      }`}
                    >
                      แสดงทั้งหมด ({renderStructure.length} ชั้นปี)
                    </button>
                  </div>
                </div>

                {/* แถบเลือกแผน (โครงการปกติ / สหกิจศึกษา) + ปุ่มรีเซ็ตแผน */}
                <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-2.5 mb-5">
                  <div className="inline-flex bg-slate-100/90 p-1 rounded-xl border border-slate-200/70">
                    <button
                      type="button"
                      onClick={() => setActivePlan('normal')}
                      className={`flex-1 sm:flex-none px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                        activePlan === 'normal'
                          ? 'bg-white text-purple-700 shadow-2xs border border-slate-200/80'
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      โครงการปกติ
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePlan('coop')}
                      className={`flex-1 sm:flex-none px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                        activePlan === 'coop'
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      โครงการสหกิจศึกษา
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetPlan}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-50 hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200 hover:border-rose-200 transition-colors"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span>รีเซ็ตแผนเริ่มต้น</span>
                  </button>
                </div>

                {/* รายการชั้นปีและภาคเรียนที่แสดง */}
                <div className="flex flex-col gap-7">
                  {displayedYears.map((yearObj, yIdx) => (
                    <div
                      key={yearObj.id || yIdx}
                      className="bg-slate-50/70 p-4 sm:p-6 rounded-[1.5rem] border border-slate-200/80 relative"
                    >
                      {/* หัวข้อชั้นปี */}
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                        <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white border border-purple-200/80 shadow-2xs">
                          <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-700 to-indigo-600 text-white font-black text-sm flex items-center justify-center">
                            {yearObj.yearNum}
                          </span>
                          <span className="font-extrabold text-slate-800 text-base sm:text-lg">
                            {yearObj.yearTitle}
                          </span>
                        </div>

                        {canManage && (
                          <button
                            type="button"
                            onClick={() => handleOpenYearEdit(yearObj)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-purple-700 hover:border-purple-200 text-xs font-bold shadow-2xs transition-colors"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                            </svg>
                            <span>แก้ไขชั้นปี</span>
                          </button>
                        )}
                      </div>

                      {/* คอลัมน์ภาคการศึกษาที่ 1 / ภาคการศึกษาที่ 2 / ภาคฤดูร้อน */}
                      <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4 sm:gap-5">
                        {yearObj.terms.map((term, tIdx) => {
                          const termTitle = String(term.title || '');
                          let termNum;
                          if (term.is_summer || termTitle.includes('ฤดูร้อน')) { termNum = 3; }
                          else if (termTitle.includes('สหกิจศึกษา') && !termTitle.includes('ที่ 1') && !termTitle.includes('ที่ 2')) { termNum = 4; }
                          else if (termTitle.includes('ที่ 1') || termTitle.includes('เทอม 1')) { termNum = 1; }
                          else if (termTitle.includes('ที่ 2') || termTitle.includes('เทอม 2')) { termNum = 2; }
                          else { termNum = tIdx + 1; }

                          const semanticSemesterId = `y${yearObj.yearNum}s${termNum}`;
                          const coursesInTerm = computedData.planWithDetails.filter(c => c.semesterId === semanticSemesterId);
                          const enrolledCredits = coursesInTerm.reduce((sum, c) => sum + c.credit, 0);

                          const limit = term.is_summer || termTitle.includes('ฤดูร้อน') ? 9 : 22;
                          const hasInternship = coursesInTerm.some(c => String(c.nameTH || '').includes('สหกิจ') || String(c.nameTH || '').includes('ฝึกงาน'));

                          const isOverLimit = enrolledCredits > limit;
                          const isUnderCredit = enrolledCredits > 0 && enrolledCredits < 9 && !term.is_summer && !termTitle.includes('ฤดูร้อน') && !hasInternship;
                          const isDropTarget = dragOverSemesterId === semanticSemesterId;

                          return (
                            <div
                              key={semanticSemesterId}
                              onDragOver={(e) => handleDragOverSemester(e, semanticSemesterId)}
                              onDragLeave={() => setDragOverSemesterId(null)}
                              onDrop={(e) => handleDropOnSemester(e, semanticSemesterId)}
                              className={`rounded-2xl border relative p-4 sm:p-5 flex flex-col transition-all ${
                                isDropTarget
                                  ? 'border-2 border-dashed border-purple-600 bg-purple-50/80 ring-4 ring-purple-500/10'
                                  : isOverLimit || isUnderCredit
                                    ? 'border-rose-300 bg-rose-50/40 shadow-xs'
                                    : term.is_summer || termTitle.includes('ฤดูร้อน')
                                      ? 'border-dashed border-slate-300 bg-white'
                                      : 'border-slate-200/90 bg-white shadow-xs hover:shadow-md'
                              }`}
                            >
                              {canManage && (
                                <ActionButtons
                                  onEdit={() => handleOpenTermEdit(term)}
                                  onDelete={() => handleDeleteStructure('term', term.id)}
                                  positionClass="top-3 right-3"
                                  size="sm"
                                />
                              )}

                              {/* หัวข้อภาคเรียน + หน่วยกิตรวม */}
                              <div className={`flex flex-wrap justify-between items-center gap-2 mb-4 border-b border-slate-100 pb-3 ${canManage ? 'pr-16' : ''}`}>
                                <h4 className="font-extrabold text-sm sm:text-[15px] text-slate-800 tracking-tight flex items-center gap-2 min-w-0">
                                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 shrink-0"></span>
                                  <span className="truncate">{term.title}</span>
                                </h4>
                                <div className="text-right whitespace-nowrap shrink-0">
                                  <div className={`text-xs sm:text-[13px] font-black ${isOverLimit || isUnderCredit ? 'text-rose-600' : 'text-emerald-600'}`}>
                                    รวม {enrolledCredits} <span className="font-medium text-slate-400">/ {limit} นก.</span>
                                  </div>
                                  {isOverLimit && <div className="text-[10px] font-bold text-rose-500 bg-rose-100 px-2 py-0.5 rounded mt-1">เกินเกณฑ์ ({limit})</div>}
                                  {isUnderCredit && <div className="text-[10px] font-bold text-rose-500 bg-rose-100 px-2 py-0.5 rounded mt-1">ต่ำกว่าเกณฑ์ (9)</div>}
                                </div>
                              </div>

                              {(isOverLimit || isUnderCredit) && (
                                <div className="bg-rose-50 border border-rose-200/80 text-rose-800 rounded-xl p-2.5 mb-3.5 flex gap-2 items-start">
                                  <svg className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                                  </svg>
                                  <div className="text-[11px] font-medium leading-relaxed">
                                    <strong className="font-bold">แจ้งเตือน:</strong> หน่วยกิต{isOverLimit ? 'เกิน' : 'ต่ำกว่า'}เกณฑ์ ยื่นคำร้องขอลงทะเบียน{isOverLimit ? 'สูง' : 'ต่ำ'}กว่าเกณฑ์
                                  </div>
                                </div>
                              )}

                              {/* รายการการ์ดวิชาในภาคเรียน (โทนสีเทาตามเดิม) */}
                              <div className="flex flex-col gap-3 flex-1 mb-4">
                                {coursesInTerm.map(c => {
                                  const isElectivePlaceholder =
                                    String(c.nameTH || '').includes('วิชาเลือก') ||
                                    String(c.nameTH || '').includes('วิชาเสรี') ||
                                    String(c.id || '').includes('X');

                                  return (
                                    <div
                                      key={c.uid}
                                      className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 relative transition-colors ${
                                        c.grade === 'ยังไม่ระบุ'
                                          ? 'bg-slate-50/80 border-slate-200/90'
                                          : 'bg-slate-100/75 border-slate-200 shadow-2xs hover:border-slate-300'
                                      }`}
                                    >
                                      {canManage && c.map_id && (
                                        <ActionButtons
                                          onEdit={() => handleOpenMapEdit(c)}
                                          onDelete={() => handleDeleteStructure('courseMap', c.map_id)}
                                          positionClass="top-2.5 right-2.5"
                                          size="sm"
                                        />
                                      )}

                                      <div className={`flex justify-between items-start gap-2 ${canManage && c.map_id ? 'pr-16' : ''}`}>
                                        <div className="min-w-0 flex-1">
                                          <div className="text-[10.5px] font-mono text-indigo-600 font-bold tracking-wider mb-0.5">
                                            {c.customCode || c.id}
                                          </div>
                                          <div className="text-[13px] font-black text-slate-800 leading-snug break-words">
                                            {c.customNameTH || c.nameTH}
                                          </div>
                                          {(c.customNameEN || c.nameEN) && (
                                            <div className="text-[11px] text-slate-400 font-medium leading-snug mt-0.5 break-words">
                                              {c.customNameEN || c.nameEN}
                                            </div>
                                          )}
                                        </div>
                                        <div className={`flex flex-col items-end gap-1 shrink-0 ${canManage && c.map_id ? 'mt-7' : 'pt-0.5'}`}>
                                          <span className="text-[10.5px] font-black text-slate-700 bg-slate-200/75 border border-slate-200 px-2 py-0.5 rounded-lg whitespace-nowrap">
                                            {c.creditText}
                                          </span>
                                          {c.isEng && (
                                            <span className="text-[9px] font-black bg-slate-800 text-white px-1.5 py-0.5 rounded-md tracking-widest">
                                              ENG
                                            </span>
                                          )}
                                        </div>
                                      </div>

                                      {/* ช่องกรอกรหัส/ชื่อวิชาเองสำหรับวิชาเลือกหรือวิชาเสรี */}
                                      {isElectivePlaceholder && (
                                        <div className="mt-0.5 pt-2.5 border-t border-slate-200/80 border-dashed flex flex-col gap-1.5">
                                          <div className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                                            <svg className="w-3 h-3 text-slate-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path>
                                            </svg>
                                            <span>ระบุวิชาที่เลือกลงเรียน (จำลอง):</span>
                                          </div>
                                          <input
                                            type="text"
                                            placeholder="รหัสวิชา..."
                                            value={c.customCode || ''}
                                            onChange={(e) => handleCustomDetailChange(c.uid, 'customCode', e.target.value)}
                                            className="text-[11px] px-2.5 py-1.5 rounded-lg border border-slate-200 outline-none focus:border-slate-500 focus:bg-white w-full font-mono bg-white"
                                          />
                                          <input
                                            type="text"
                                            placeholder="ชื่อวิชา (ภาษาไทย)..."
                                            value={c.customNameTH || ''}
                                            onChange={(e) => handleCustomDetailChange(c.uid, 'customNameTH', e.target.value)}
                                            className="text-[11px] px-2.5 py-1.5 rounded-lg border border-slate-200 outline-none focus:border-slate-500 focus:bg-white w-full bg-white"
                                          />
                                        </div>
                                      )}

                                      {/* แถวเลือกเกรด + ปุ่มนำออก */}
                                      <div className="pt-2 border-t border-slate-200/70 flex justify-between items-center mt-0.5 gap-2">
                                        <select
                                          value={c.grade}
                                          onChange={(e) => handleGradeChange(c.uid, e.target.value)}
                                          className={`text-xs font-bold px-2.5 py-1.5 rounded-lg outline-none shadow-2xs appearance-none pr-7 transition-colors ${
                                            c.grade === 'ยังไม่ระบุ'
                                              ? 'bg-amber-50 text-amber-900 border border-amber-200/90'
                                              : 'bg-slate-800 text-white border border-slate-700'
                                          }`}
                                          style={{
                                            backgroundImage: c.grade === 'ยังไม่ระบุ'
                                              ? 'url("data:image/svg+xml,%3csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 20 20\'%3e%3cpath stroke=\'%23d97706\' stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'1.5\' d=\'M6 8l4 4 4-4\'/%3e%3c/svg%3e")'
                                              : 'url("data:image/svg+xml,%3csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 20 20\'%3e%3cpath stroke=\'%23ffffff\' stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'1.5\' d=\'M6 8l4 4 4-4\'/%3e%3c/svg%3e")',
                                            backgroundPosition: 'right 0.45rem center',
                                            backgroundRepeat: 'no-repeat',
                                            backgroundSize: '1.15em 1.15em'
                                          }}
                                        >
                                          <option value="ยังไม่ระบุ">รอระบุเกรด</option>
                                          {safeGradePointsKeys.map(grade => (
                                            <option key={grade} value={grade}>{grade}</option>
                                          ))}
                                        </select>

                                        <button
                                          type="button"
                                          onClick={() => handleRemoveCourse(c.uid)}
                                          className="text-[11px] font-bold text-slate-400 hover:text-rose-600 px-2 py-1 rounded-lg hover:bg-rose-50 transition-colors whitespace-nowrap"
                                        >
                                          นำออก
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}

                                {/* โซนรองรับการลากวาง (Drop Hint) */}
                                {isDropTarget ? (
                                  <div className="text-center py-5 text-xs font-extrabold text-purple-700 border-2 border-dashed border-purple-500 bg-purple-50 rounded-xl">
                                    ปล่อยเมาส์เพื่อเพิ่มวิชาลงในเทอมนี้
                                  </div>
                                ) : coursesInTerm.length === 0 ? (
                                  <div className="text-center py-8 px-3 text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                                    ลากรายวิชาจากฝั่งซ้ายมาวางที่นี่ หรือกดปุ่มด้านล่างเพื่อเพิ่มวิชา
                                  </div>
                                ) : null}
                              </div>

                              {/* ปุ่มเพิ่มวิชา */}
                              <div className="mt-auto pt-3 border-t border-slate-100 flex flex-col gap-2">
                                <button
                                  type="button"
                                  onClick={() => openCourseModal(semanticSemesterId, term.title)}
                                  className="w-full py-2.5 rounded-xl text-center text-xs font-bold transition-all flex items-center justify-center gap-1.5 hover:-translate-y-0.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 border border-slate-200 shadow-2xs"
                                >
                                  <span>+ เพิ่มวิชาลงกระดานจำลอง</span>
                                </button>
                                {canManage && (
                                  <button
                                    type="button"
                                    onClick={() => openCourseModal(semanticSemesterId, term.title, term.id, true)}
                                    className="w-full py-2 rounded-xl text-center text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 bg-purple-50/80 hover:bg-purple-100 text-purple-700 border border-purple-200/80"
                                  >
                                    <span>+ เพิ่มวิชาลงฐานข้อมูล (Admin)</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </section>
      </div>

      {/* ---------------- Modal ค้นหาและเลือกวิชา ---------------- */}
      <AnimatePresence>
        {isModalOpen && targetSemester && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              className="bg-white w-full max-w-3xl rounded-2xl sm:rounded-[2rem] overflow-hidden relative z-10 shadow-2xl flex flex-col max-h-[88vh]"
            >
              <div className={`p-4 sm:p-6 md:p-7 border-b border-slate-100 bg-gradient-to-b shrink-0 ${targetSemester.isAdminAdd ? 'from-purple-50 to-white' : 'from-slate-50 to-white'}`}>
                <div className="flex justify-between items-center gap-2 mb-4">
                  <h3 className="font-extrabold text-slate-900 text-base sm:text-xl flex items-center gap-2.5 min-w-0">
                    <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 ${targetSemester.isAdminAdd ? 'bg-purple-100 text-purple-700' : 'bg-slate-200 text-slate-700'}`}>
                      <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path>
                      </svg>
                    </div>
                    <span className="truncate">
                      {targetSemester.isAdminAdd ? 'เลือกวิชาเพิ่มลงฐานข้อมูล' : `เพิ่มวิชาลงใน ${targetSemester.title}`}
                    </span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="text-slate-400 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-full w-8 h-8 flex items-center justify-center transition-colors shrink-0"
                  >
                    ✕
                  </button>
                </div>

                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 sm:pl-4 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                    </svg>
                  </div>
                  <input
                    type="text"
                    placeholder="พิมพ์ค้นหารหัสวิชา, ชื่อภาษาไทย หรือ English name..."
                    className="w-full pl-10 sm:pl-12 pr-4 py-3 sm:py-3.5 bg-white border border-slate-200 rounded-xl sm:rounded-2xl focus:ring-4 focus:ring-purple-500/10 focus:border-purple-600 outline-none text-slate-700 text-xs sm:text-sm font-bold shadow-2xs transition-all"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50/50">
                <div className="flex flex-col gap-2.5 sm:gap-3">
                  {filteredCourses.map(course => {
                    const prereqArr = Array.isArray(course.prereq) ? course.prereq : [];
                    const isEngFlag = String(course.name_th || '').includes('*') || course.is_eng;
                    return (
                      <div
                        key={course.course_id}
                        onClick={() => !isSaving && handleAddCourse(course)}
                        className={`bg-white p-4 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-200 shadow-2xs hover:border-purple-500 hover:shadow-md cursor-pointer transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group ${isSaving ? 'opacity-50 pointer-events-none' : ''}`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-mono text-[11px] sm:text-xs font-bold text-purple-700 mb-1 flex flex-wrap items-center gap-1.5">
                            <span>{course.course_id}</span>
                            {prereqArr.length > 0 && (
                              <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded-md text-[9px] border border-orange-200">มีตัวต่อ</span>
                            )}
                            {course.coreq && (
                              <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-md text-[9px] border border-indigo-200">มีวิชาเรียนควบ</span>
                            )}
                            {isEngFlag && (
                              <span className="bg-slate-800 text-white px-2 py-0.5 rounded-md text-[9px] tracking-widest">ENG</span>
                            )}
                          </div>
                          <div className="text-sm sm:text-[15px] font-extrabold text-slate-800 leading-snug group-hover:text-purple-700 transition-colors break-words">
                            {String(course.name_th || '').replace('*', '')}
                          </div>
                          {course.name_en && (
                            <div className="text-[11px] sm:text-[12px] text-slate-500 font-medium mt-0.5 break-words">
                              {course.name_en}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-0 border-slate-100">
                          <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                            {course.credit_text}
                          </span>
                          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-50 text-slate-500 border border-slate-200 flex items-center justify-center group-hover:bg-purple-700 group-hover:text-white group-hover:border-purple-700 transition-all shadow-2xs">
                            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path>
                            </svg>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {filteredCourses.length === 0 && (
                    <div className="text-center py-12 text-slate-400">
                      <p className="text-xs sm:text-sm font-bold text-slate-500">ไม่พบรายวิชาที่ค้นหา (หรือถูกเพิ่มในแผนแล้ว)</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= Admin Modals (Settings & Map Edit) ================= */}
      <AnimatePresence>
        {canManage && isAdminSettingsOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm">
            <motion.form
              onSubmit={handleSaveSettings}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-xl flex flex-col max-h-[90vh] overflow-hidden shadow-2xl"
            >
              <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-slate-100 flex justify-between items-center shrink-0 gap-2">
                <h2 className="text-base sm:text-xl font-extrabold text-slate-800">
                  {settingsModalType === 'header' ? '✏️ ตั้งค่าข้อความหน้าจำลอง' :
                   settingsModalType === 'banner' ? '✏️ ตั้งค่าแบนเนอร์' :
                   settingsModalType === 'credits' ? '✏️ ตั้งค่าหน่วยกิตขั้นต่ำ' :
                   settingsModalType === 'years' ? '✏️ ตั้งค่าระยะเวลาศึกษา' :
                   settingsModalType === 'gpa' ? '✏️ ตั้งค่าเกณฑ์เกรดเฉลี่ย' : 'ตั้งค่า'}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsAdminSettingsOpen(false)}
                  className="text-slate-400 hover:text-slate-700 font-bold text-lg w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center transition-colors shrink-0"
                >
                  ✕
                </button>
              </div>

              <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1 bg-slate-50/30">
                {settingsModalType === 'header' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">หัวข้อหลัก</label>
                      <input type="text" value={settingsForm.title || ''} onChange={e => setSettingsForm({ ...settingsForm, title: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">พาดหัวย่อย</label>
                      <textarea value={settingsForm.subtitle || ''} onChange={e => setSettingsForm({ ...settingsForm, subtitle: e.target.value })} rows="2" className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm"></textarea>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">คำอธิบาย</label>
                      <textarea value={settingsForm.description || ''} onChange={e => setSettingsForm({ ...settingsForm, description: e.target.value })} rows="2" className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm"></textarea>
                    </div>
                  </>
                )}

                {settingsModalType === 'banner' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อแบนเนอร์ตาราง</label>
                    <input type="text" value={settingsForm.sec_flow_title || ''} onChange={e => setSettingsForm({ ...settingsForm, sec_flow_title: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                  </div>
                )}

                {settingsModalType === 'credits' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">หน่วยกิตที่ต้องการ (ขั้นต่ำ)</label>
                    <input type="number" value={settingsForm.total_required_credits || ''} onChange={e => setSettingsForm({ ...settingsForm, total_required_credits: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                  </div>
                )}

                {settingsModalType === 'years' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ปีตามหลักสูตร</label>
                      <input type="number" value={settingsForm.standard_study_years || ''} onChange={e => setSettingsForm({ ...settingsForm, standard_study_years: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ปีสูงสุด</label>
                      <input type="number" value={settingsForm.max_study_years || ''} onChange={e => setSettingsForm({ ...settingsForm, max_study_years: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                    </div>
                  </div>
                )}

                {settingsModalType === 'gpa' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">เกณฑ์เกรดเฉลี่ยขั้นต่ำ (GPAX)</label>
                    <input type="number" step="0.01" value={settingsForm.min_gpax || ''} onChange={e => setSettingsForm({ ...settingsForm, min_gpax: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                  </div>
                )}
              </div>

              <div className="px-5 py-4 sm:px-6 sm:py-5 border-t border-slate-100 flex justify-end gap-2.5 bg-slate-50 shrink-0">
                <button type="button" onClick={() => setIsAdminSettingsOpen(false)} className="px-4 sm:px-5 py-2.5 rounded-full text-slate-600 font-bold bg-slate-200 hover:bg-slate-300 text-xs sm:text-sm transition-colors">ยกเลิก</button>
                <button type="submit" disabled={isSaving} className="px-5 sm:px-6 py-2.5 rounded-full bg-purple-700 text-white font-bold hover:bg-purple-800 shadow-md text-xs sm:text-sm transition-colors">{isSaving ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่า'}</button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {canManage && isAdminMapOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm">
            <motion.form
              onSubmit={handleSaveMapEdit}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-md flex flex-col max-h-[90vh] overflow-hidden shadow-2xl"
            >
              <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-slate-100 flex justify-between items-center shrink-0 gap-2">
                <h2 className="text-base sm:text-xl font-extrabold text-slate-800">
                  {mapForm.type === 'year' ? '✏️ แก้ไขชั้นปี' : mapForm.type === 'term' ? '✏️ แก้ไขภาคเรียน' : '✏️ แก้ไขลำดับวิชาในเทอม'}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsAdminMapOpen(false)}
                  className="text-slate-400 hover:text-slate-700 font-bold text-lg w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center transition-colors shrink-0"
                >
                  ✕
                </button>
              </div>

              <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1 bg-slate-50/30">
                {mapForm.type === 'year' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ชั้นปีที่ (ตัวเลข)</label>
                      <input type="number" value={mapForm.year_number || ''} onChange={e => setMapForm({ ...mapForm, year_number: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ลำดับการแสดงผล</label>
                      <input type="number" value={mapForm.sort_order || 1} onChange={e => setMapForm({ ...mapForm, sort_order: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                    </div>
                  </>
                )}

                {mapForm.type === 'term' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อภาคเรียน *</label>
                      <input type="text" required value={mapForm.title || ''} onChange={e => setMapForm({ ...mapForm, title: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">รวมหน่วยกิต</label>
                        <input type="number" value={mapForm.total_credits || 0} onChange={e => setMapForm({ ...mapForm, total_credits: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ลำดับการแสดงผล</label>
                        <input type="number" value={mapForm.sort_order || 1} onChange={e => setMapForm({ ...mapForm, sort_order: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">รูปแบบแผนการเรียน</label>
                      <select value={mapForm.term_plan || 'all'} onChange={e => setMapForm({ ...mapForm, term_plan: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white">
                        <option value="all">เรียนทุกแผน</option>
                        <option value="normal">เฉพาะโครงการปกติ</option>
                        <option value="coop">เฉพาะสหกิจศึกษา</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">เป็นภาคฤดูร้อน?</label>
                      <select value={String(mapForm.is_summer || false)} onChange={e => setMapForm({ ...mapForm, is_summer: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white">
                        <option value="false">ไม่ใช่</option>
                        <option value="true">ใช่ (ฤดูร้อน)</option>
                      </select>
                    </div>
                  </>
                )}

                {mapForm.type === 'courseMap' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">รหัสวิชา</label>
                      <input type="text" value={mapForm.course_id || ''} disabled className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-slate-100 text-slate-500 font-mono" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ลำดับการแสดงผล</label>
                      <input type="number" value={mapForm.sort_order || 1} onChange={e => setMapForm({ ...mapForm, sort_order: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" />
                    </div>
                  </>
                )}
              </div>

              <div className="px-5 py-4 sm:px-6 sm:py-5 border-t border-slate-100 flex justify-end gap-2.5 bg-slate-50 shrink-0">
                <button type="button" onClick={() => setIsAdminMapOpen(false)} className="px-4 sm:px-5 py-2.5 rounded-full text-slate-600 font-bold bg-slate-200 hover:bg-slate-300 text-xs sm:text-sm transition-colors">ยกเลิก</button>
                <button type="submit" disabled={isSaving} className="px-5 sm:px-6 py-2.5 rounded-full bg-purple-700 text-white font-bold hover:bg-purple-800 shadow-md text-xs sm:text-sm transition-colors">{isSaving ? 'บันทึก...' : 'บันทึก'}</button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}