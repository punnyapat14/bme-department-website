import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../supabaseClient';
import { 
  AuroraBackground, 
  SectionBanner, 
  ALL_THEMES, 
  getIconSvg, 
  ThemeSelector, 
  IconSelector 
} from "../components/ThemeElements";
import { useAuth } from '../contexts/AuthContext';

// ==========================================
// 📌 ค่าเริ่มต้นสำหรับ Portfolio Guidelines
// ==========================================
const DEFAULT_PORTFOLIO_ITEMS = [
  "ชื่อ-นามสกุล",
  "สถาบัน และแผนการเรียนปัจจุบันที่กำลังศึกษา",
  "สถาบัน และสาขาวิชาที่จะยื่นสมัครสอบ",
  "เหตุผล หรือแรงบันดาลใจ",
  "ข้อมูลส่วนตัว ที่อยู่ ความสามารถพิเศษ งานอดิเรก เกรดเฉลี่ย ช่องทางการติดต่อกลับ",
  "ผลงานประกวดแข่งขัน",
  "ผลงานกิจกรรม",
  "ใบรับรอง หรือประกาศนียบัตร",
  "เนื้อหาไม่เกิน 10 หน้า + หน้าปก 1 หน้า + ปิดท้าย 1 หน้า"
];

const DEFAULT_SORT_ORDER = "ระดับนานาชาติ ➔ ประเทศ ➔ ภูมิภาค ➔ จังหวัด ➔ อำเภอ ➔ โรงเรียน";
const DEFAULT_HIERARCHY = "สาขาวิชาวิศวกรรมชีวการแพทย์ - ภาควิชาฟิสิกส์อุตสาหกรรมและอุปกรณ์การแพทย์ - คณะวิทยาศาสตร์ประยุกต์ - มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ";

const DEFAULT_MEDICAL_DOC_URL = "https://www.admission.kmutnb.ac.th/sites/default/files/2025-01/Medical_certificate-n.pdf";

// จำนวนผลงานรุ่นพี่ที่แสดงเริ่มต้นก่อนกดดูเพิ่มเติม
const INITIAL_PORTFOLIO_PREVIEW_COUNT = 3;

// โทนสีสว่างสำหรับการ์ดแจ้งเตือน DAYS LEFT (อ้างอิงตามภาพตัวอย่าง ชมพู-ม่วง และโทนสว่างอื่นๆ)
const ALERT_DAYS_LEFT_THEMES = {
  'pink-purple': {
    label: 'ชมพู - ม่วง (ตามแบบตัวอย่าง)',
    outerBorder: 'border-[#ec1c79]',
    calHeader: 'bg-[#ec1c79]',
    calBody: 'bg-[#ec1c79]',
    calShadow: 'bg-[#7e22ce]',
    daysTag: 'bg-[#ec1c79] text-white',
    leftTag: 'bg-[#7e22ce] text-white',
    badge: 'bg-pink-50 text-[#ec1c79] border-pink-200',
    btn: 'bg-gradient-to-r from-[#ec1c79] to-[#7e22ce] text-white'
  },
  'purple-indigo': {
    label: 'ม่วง - ครามสว่าง',
    outerBorder: 'border-purple-600',
    calHeader: 'bg-purple-600',
    calBody: 'bg-purple-600',
    calShadow: 'bg-indigo-700',
    daysTag: 'bg-purple-600 text-white',
    leftTag: 'bg-indigo-700 text-white',
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
    btn: 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white'
  },
  'rose-amber': {
    label: 'แดงกุหลาบ - ส้มทอง',
    outerBorder: 'border-rose-500',
    calHeader: 'bg-rose-500',
    calBody: 'bg-rose-500',
    calShadow: 'bg-amber-600',
    daysTag: 'bg-rose-500 text-white',
    leftTag: 'bg-amber-500 text-white',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    btn: 'bg-gradient-to-r from-rose-500 to-amber-500 text-white'
  },
  'sky-blue': {
    label: 'ฟ้า - น้ำเงินสว่าง',
    outerBorder: 'border-sky-500',
    calHeader: 'bg-sky-500',
    calBody: 'bg-sky-500',
    calShadow: 'bg-blue-700',
    daysTag: 'bg-sky-500 text-white',
    leftTag: 'bg-blue-700 text-white',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    btn: 'bg-gradient-to-r from-sky-500 to-blue-600 text-white'
  },
  'emerald-teal': {
    label: 'เขียวมิ้นต์ - เขียวเข้ม',
    outerBorder: 'border-emerald-500',
    calHeader: 'bg-emerald-500',
    calBody: 'bg-emerald-500',
    calShadow: 'bg-teal-700',
    daysTag: 'bg-emerald-500 text-white',
    leftTag: 'bg-teal-700 text-white',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    btn: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white'
  }
};

// รายการปุ่มลัดข้ามหมวดหมู่ (Quick Jump Navigation)
const QUICK_NAV_SECTIONS = [
  { id: 'section-graphic', label: 'ประกาศรับสมัคร' },
  { id: 'section-bme-info', label: 'ข้อมูลรับสมัคร BME' },
  { id: 'section-countdown', label: 'แจ้งเตือนเปิดรับสมัคร' },
  { id: 'section-quotas', label: 'โครงการและโควตา' },
  { id: 'section-portfolio', label: 'แนวทาง Portfolio' },
  { id: 'section-steps', label: 'ขั้นตอนการสมัคร' },
  { id: 'section-links', label: 'ระบบที่เกี่ยวข้อง' },
  { id: 'section-contact', label: 'ติดต่อสอบถาม' }
];

// ==========================================
// 📌 UI Micro-Components
// ==========================================
const EditButton = ({ onClick, className = "", title = "แก้ไขข้อมูล" }) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    className={`z-30 w-8 h-8 flex items-center justify-center bg-[#a2abb3] text-white rounded-xl shadow-sm hover:bg-slate-600 transition-all active:scale-95 shrink-0 cursor-pointer ${className}`}
  >
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
    </svg>
  </button>
);

const BannerEditButton = ({ onClick, className = "" }) => (
  <button
    type="button"
    onClick={onClick}
    title="แก้ไขหัวข้อแบนเนอร์"
    className={`z-30 px-3 py-1.5 bg-white/95 border border-slate-200 text-slate-700 rounded-xl shadow-sm hover:bg-purple-50 hover:text-purple-700 hover:border-purple-200 transition-all active:scale-95 inline-flex items-center gap-1.5 text-xs font-bold shrink-0 cursor-pointer ${className}`}
  >
    <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
    </svg>
    <span>แก้ไขแบนเนอร์</span>
  </button>
);

const ActionButtons = ({ onEdit, onDelete, className = "" }) => (
  <div className={`absolute flex items-center gap-1.5 z-20 ${className}`}>
    <button type="button" onClick={onEdit} title="แก้ไข" className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-[#a2abb3] text-white rounded-lg sm:rounded-xl shadow-sm hover:bg-slate-600 active:scale-95 transition-all cursor-pointer">
      <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
    </button>
    <button type="button" onClick={onDelete} title="ลบ" className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-rose-500 text-white rounded-lg sm:rounded-xl shadow-sm hover:bg-rose-600 active:scale-95 transition-all cursor-pointer">
      <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
    </button>
  </div>
);

const SectionHeaderBlock = ({
  title,
  subtitle,
  variant,
  canManage,
  onEditBanner,
  addButtonLabel,
  onAddClick,
  extraRightButton
}) => (
  <div className="relative w-full mb-5 sm:mb-7">
    {canManage && (
      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 mb-3 pb-2.5 border-b border-slate-100">
        {onEditBanner && <BannerEditButton onClick={onEditBanner} />}
        {extraRightButton}
        {addButtonLabel && onAddClick && (
          <button
            type="button"
            onClick={onAddClick}
            className="px-3.5 py-1.5 bg-[#0f172a] text-white rounded-xl text-xs font-bold shadow-sm hover:bg-purple-700 transition-colors flex items-center gap-1.5 whitespace-nowrap active:scale-95 cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path>
            </svg>
            {addButtonLabel}
          </button>
        )}
      </div>
    )}

    <div className="w-full max-w-4xl mx-auto">
      <SectionBanner text={title} variant={variant} />
      {subtitle && (
        <p className="text-slate-500 font-medium text-xs sm:text-sm text-center -mt-3 sm:-mt-6 md:-mt-10 mb-2 px-2">
          {subtitle}
        </p>
      )}
    </div>
  </div>
);

// ==========================================
// 📌 Helper คำนวณจำนวนวันที่เหลือ (DAYS LEFT) & วันที่ภาษาไทย
// ==========================================
const calculateDaysRemaining = (targetDateStr) => {
  if (!targetDateStr) return { days: 0, isExpired: true };
  const diff = new Date(targetDateStr).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, isExpired: true };
  }
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  return { days, isExpired: false };
};

const formatThaiDate = (isoString) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const toDatetimeLocalInput = (isoString) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const tzOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
};

// ==========================================
// 📌 Main Component
// ==========================================
export default function Admission() {
  const { user } = useAuth();
  
  const canManage = useMemo(() => {
    if (!user) return false;
    const role = String(user.role || '').toLowerCase();
    const metaRole = String(user.user_metadata?.role || '').toLowerCase();
    const email = String(user.email || '').toLowerCase();
    return (
      ['admin', 'faculty', 'teacher', 'staff', 'instructor'].includes(role) ||
      ['admin', 'faculty', 'teacher', 'staff', 'instructor'].includes(metaRole) ||
      user.isAdmin === true ||
      email.endsWith('@sci.kmutnb.ac.th') || email.endsWith('@email.kmutnb.ac.th') || email === 'bme.kmutnb.th@gmail.com'
    );
  }, [user]);

  const [pageData, setPageData] = useState(null);
  const [qualifications, setQualifications] = useState([]);
  const [tcasRounds, setTcasRounds] = useState([]);
  const [steps, setSteps] = useState([]);
  const [links, setLinks] = useState([]);
  const [bmeCards, setBmeCards] = useState([]); 
  const [quotas, setQuotas] = useState([]); 
  const [seniorPortfolios, setSeniorPortfolios] = useState([]);
  const [countdowns, setCountdowns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(''); 
  const [editingItem, setEditingItem] = useState(null);
  const [editBannerField, setEditBannerField] = useState(''); 
  const [formData, setFormData] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [expandedSections, setExpandedSections] = useState({});
  const toggleSectionExpand = (sectionKey) => setExpandedSections(prev => ({ ...prev, [sectionKey]: !prev[sectionKey] }));

  // สถานะเปิด/ปิดการแสดงตัวอย่าง Portfolio รุ่นพี่ทั้งหมด
  const [showAllSeniorPortfolios, setShowAllSeniorPortfolios] = useState(false);

  // อัปเดตเวลาทุกนาทีเพื่อให้ตัวเลข DAYS LEFT เป็นปัจจุบัน
  const [, setClockTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setClockTick(prev => (prev + 1) % 10000);
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const [activeNav, setActiveNav] = useState('section-graphic');

  const scrollToSection = (sectionId) => {
    setActiveNav(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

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

  const fetchAllData = async () => {
    try {
      setIsLoading(true);
      const [
        { data: pageRes }, { data: qualRes }, { data: tcasRes }, { data: stepsRes }, 
        { data: linksRes }, { data: bmeCardsRes }, { data: quotasRes }, { data: seniorPortRes },
        { data: countdownRes }
      ] = await Promise.all([
        supabase.from('page_admission').select('*').eq('id', 1).maybeSingle(),
        supabase.from('admission_qualifications').select('*').order('order_num', { ascending: true }),
        supabase.from('admission_tcas_rounds').select('*').order('order_num', { ascending: true }),
        supabase.from('admission_steps').select('*').order('step_number', { ascending: true }),
        supabase.from('admission_links').select('*').order('order_num', { ascending: true }),
        supabase.from('admission_bme_cards').select('*').order('order_num', { ascending: true }),
        supabase.from('admission_quotas').select('*').order('round_name', { ascending: true }).order('order_num', { ascending: true }),
        supabase.from('admission_senior_portfolios').select('*').order('order_num', { ascending: true }).order('created_at', { ascending: false }),
        supabase.from('admission_countdowns').select('*').order('order_num', { ascending: true }).order('target_date', { ascending: true })
      ]);

      if (pageRes) setPageData(pageRes);
      if (qualRes) setQualifications(qualRes);
      if (tcasRes) setTcasRounds(tcasRes);
      if (stepsRes) setSteps(stepsRes);
      if (linksRes) setLinks(linksRes);
      if (bmeCardsRes) setBmeCards(bmeCardsRes);
      if (quotasRes) setQuotas(quotasRes);
      if (seniorPortRes) setSeniorPortfolios(seniorPortRes);
      if (countdownRes) setCountdowns(countdownRes);
    } catch (error) {
      console.error('Error fetching admission data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchAllData();
  }, []);

  const openBannerModal = (baseField) => {
    setModalType('banner');
    setEditBannerField(baseField);
    setFormData({ 
      [`${baseField}_title`]: pageData[`${baseField}_title`] || '',
      [`${baseField}_subtitle`]: pageData[`${baseField}_subtitle`] || ''
    });
    setShowModal(true);
  };

  const openModal = (type, item = null) => {
    setModalType(type);
    setEditingItem(item);
    
    if (['header', 'poster', 'fee', 'footer', 'contact'].includes(type)) {
      setFormData(pageData || {});
    } else if (type === 'status_badge') {
      setFormData({
        status_active: pageData?.status_active !== false,
        status_color: pageData?.status_color || 'emerald',
        status_text: pageData?.status_text || 'กำลังเปิดรับสมัคร: รอบที่ 1 Portfolio',
        status_btn_text: pageData?.status_btn_text || 'สมัครเลย',
        status_btn_url: pageData?.status_btn_url || 'https://www.admission.kmutnb.ac.th/apply/round'
      });
    } else if (type === 'countdown') {
      setFormData(item ? {
        ...item,
        target_date_local: toDatetimeLocalInput(item.target_date)
      } : {
        order_num: countdowns.length + 1,
        round_badge: 'รอบที่ 1 Portfolio',
        title: 'เปิดรับสมัครโครงการโควตากีฬา/วัฒนธรรม',
        subtitle: '',
        target_date_local: '',
        date_range_text: '10 ตุลาคม 2569 - 20 มกราคม 2570',
        color_theme: 'pink-purple',
        btn_text: '',
        btn_url: '',
        is_active: true
      });
    } else if (type === 'chat_channel') {
      setFormData({
        chat_img_url: pageData?.chat_img_url || '',
        chat_title: pageData?.chat_title || 'ช่องทางการพูดคุยการรับสมัคร LINE OPENCHAT',
        chat_subtitle: pageData?.chat_subtitle || 'BME.KMUTNB TCAS70',
        chat_desc: pageData?.chat_desc || 'เข้าร่วมกลุ่ม OpenChat เพื่อสอบถามข้อมูลการรับสมัคร พูดคุยกับรุ่นพี่และคณาจารย์สาขาวิชาวิศวกรรมชีวการแพทย์',
        chat_btn_text: pageData?.chat_btn_text || 'เข้าร่วมกลุ่ม LINE OpenChat',
        chat_btn_url: pageData?.chat_btn_url || ''
      });
    } else if (type === 'portfolio_guide') {
      const currentItems = Array.isArray(pageData?.portfolio_items) && pageData.portfolio_items.length > 0
        ? pageData.portfolio_items
        : DEFAULT_PORTFOLIO_ITEMS;
      setFormData({
        items: currentItems.map(text => ({ text })),
        portfolio_sort_order: pageData?.portfolio_sort_order || DEFAULT_SORT_ORDER,
        portfolio_hierarchy: pageData?.portfolio_hierarchy || DEFAULT_HIERARCHY
      });
    } else if (type === 'portfolio_share') {
      setFormData({
        portfolio_share_title: pageData?.portfolio_share_title || 'ร่วมแบ่งปันแฟ้มสะสมผลงาน (Portfolio) เพื่อเป็นแนวทางให้น้องๆ',
        portfolio_share_desc: pageData?.portfolio_share_desc || 'ขอเชิญชวนรุ่นพี่นักศึกษาสาขาวิชาวิศวกรรมชีวการแพทย์ ร่วมแบ่งปันไฟล์แฟ้มสะสมผลงาน (Portfolio) ที่ใช้ยื่นสมัครเข้าศึกษาต่อ เพื่อเป็นคลังความรู้และแรงบันดาลใจให้กับน้องๆ รุ่นต่อไป',
        portfolio_share_img: pageData?.portfolio_share_img || '',
        portfolio_share_btn_text: pageData?.portfolio_share_btn_text || '',
        portfolio_share_btn_url: pageData?.portfolio_share_btn_url || ''
      });
    } else if (type === 'senior_portfolio') {
      setFormData(item || {
        order_num: seniorPortfolios.length + 1,
        full_name: '',
        nickname: '',
        school: '',
        admission_year: '2569',
        drive_url: '',
        cover_img_url: ''
      });
    } else if (type === 'medical_doc') {
      setFormData({
        medical_doc_title: pageData?.medical_doc_title || 'ใบรายงานผลการตรวจร่างกายผู้สมัครเข้าศึกษาต่อ',
        medical_doc_desc: pageData?.medical_doc_desc || 'แบบฟอร์มใบรับรองแพทย์และรายการตรวจร่างกายสำหรับผู้ผ่านการคัดเลือกเข้าศึกษาต่อ มจพ. (ดาวน์โหลดแบบฟอร์ม PDF เพื่อนำไปให้แพทย์ตรวจและรับรองผล)',
        medical_doc_url: pageData?.medical_doc_url || DEFAULT_MEDICAL_DOC_URL
      });
    } else if (type === 'qual_list') {
      setFormData({ items: qualifications.length > 0 ? JSON.parse(JSON.stringify(qualifications)) : [{ text: '' }] });
    } else if (type === 'tcas_list') {
      setFormData({ items: tcasRounds.length > 0 ? JSON.parse(JSON.stringify(tcasRounds)) : [{ round_name: '', description: '' }] });
    } else if (type === 'step') {
      setFormData(item ? { ...item, sub_list_text: item.sub_list?.join('\n') || '' } : { step_number: steps.length + 1, color_theme: 'amber-solid', title: '', description: '', icon_name: 'clipboard' });
    } else if (type === 'link') {
      setFormData(item || { order_num: links.length + 1, title: '', url: '', color_classes: 'blue-solid', icon_path: 'check-circle' });
    } else if (type === 'bme_card') {
      setFormData(item || { order_num: bmeCards.length + 1, title: '', description: '', link_url: '', color_theme: 'blue-solid', icon_path: 'clipboard' });
    } else if (type === 'quota') {
      let parsedItems = [{ project_name: '', project_details: '' }];
      if (item) {
         try {
            const parsed = JSON.parse(item.details);
            if (Array.isArray(parsed) && parsed.length > 0) {
                parsedItems = parsed;
            } else {
                parsedItems = [{ project_name: item.project_name, project_details: item.details }];
            }
         } catch (e) {
            parsedItems = [{ project_name: item.project_name, project_details: item.details }];
         }
      }
      setFormData(item ? { ...item, items: parsedItems } : { 
          order_num: quotas.length + 1, 
          round_name: 'รอบที่ 1 Portfolio', 
          items: parsedItems,
          color_theme: 'purple-solid', 
          icon_name: 'clipboard' 
      });
    }
    setShowModal(true);
  };

  // อัปโหลดรูปภาพ (ใช้ได้ทั้งโปสเตอร์, กราฟิก 1080x1350 ช่องทางพูดคุย, แบ่งปัน Portfolio และหน้าปก Portfolio รุ่นพี่)
  const handleImageUpload = async (e, targetField = 'graphic_img_url') => {
    const file = e.target.files[0];
    if (!file) return;
    setIsUploading(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `admission_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `admission/${fileName}`; 

    try {
      const { error: uploadError } = await supabase.storage.from('EVENT').upload(filePath, file);
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from('EVENT').getPublicUrl(filePath);
      setFormData(prev => ({ ...prev, [targetField]: data.publicUrl }));
    } catch (error) {
      alert('อัปโหลดรูปภาพไม่สำเร็จ: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleListItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    setFormData({ ...formData, items: newItems });
  };
  const addListItem = (defaultObj) => setFormData({ ...formData, items: [...formData.items, defaultObj] });
  const removeListItem = (index) => setFormData({ ...formData, items: formData.items.filter((_, i) => i !== index) });

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canManage) return;
    setSubmitting(true);

    try {
      if (modalType === 'banner') {
        const updateData = { 
          [`${editBannerField}_title`]: formData[`${editBannerField}_title`],
          [`${editBannerField}_subtitle`]: formData[`${editBannerField}_subtitle`]
        };
        await supabase.from('page_admission').update(updateData).eq('id', 1);
      } 
      else if (modalType === 'status_badge') {
        const updateData = {
          status_active: formData.status_active,
          status_color: formData.status_color,
          status_text: formData.status_text,
          status_btn_text: formData.status_btn_text,
          status_btn_url: formData.status_btn_url
        };
        const { error } = await supabase.from('page_admission').update(updateData).eq('id', 1);
        if (error) throw error;
      }
      else if (modalType === 'countdown') {
        const parsedDate = new Date(formData.target_date_local);
        if (Number.isNaN(parsedDate.getTime())) {
          throw new Error('กรุณาระบุวันและเวลาปิดรับสมัครให้ถูกต้อง');
        }
        const payload = {
          order_num: Number(formData.order_num || 1),
          round_badge: formData.round_badge || '',
          title: formData.title,
          subtitle: formData.subtitle || '',
          target_date: parsedDate.toISOString(),
          date_range_text: formData.date_range_text || '',
          color_theme: formData.color_theme || 'pink-purple',
          btn_text: formData.btn_text || '',
          btn_url: formData.btn_url || '',
          is_active: formData.is_active !== false
        };
        if (editingItem && editingItem.id) {
          const { error } = await supabase.from('admission_countdowns').update(payload).eq('id', editingItem.id);
          if (error) throw error;
        } else {
          const { error } = await supabase.from('admission_countdowns').insert([payload]);
          if (error) throw error;
        }
      }
      else if (modalType === 'chat_channel') {
        const updateData = {
          chat_img_url: formData.chat_img_url || '',
          chat_title: formData.chat_title || '',
          chat_subtitle: formData.chat_subtitle || '',
          chat_desc: formData.chat_desc || '',
          chat_btn_text: formData.chat_btn_text || '',
          chat_btn_url: formData.chat_btn_url || ''
        };
        const { error } = await supabase.from('page_admission').update(updateData).eq('id', 1);
        if (error) throw error;
      }
      else if (modalType === 'portfolio_guide') {
        const cleanItems = formData.items.map(i => i.text?.trim()).filter(Boolean);
        const updateData = {
          portfolio_items: cleanItems,
          portfolio_sort_order: formData.portfolio_sort_order,
          portfolio_hierarchy: formData.portfolio_hierarchy
        };
        const { error } = await supabase.from('page_admission').update(updateData).eq('id', 1);
        if (error) throw error;
      }
      else if (modalType === 'portfolio_share') {
        const updateData = {
          portfolio_share_title: formData.portfolio_share_title,
          portfolio_share_desc: formData.portfolio_share_desc,
          portfolio_share_img: formData.portfolio_share_img,
          portfolio_share_btn_text: formData.portfolio_share_btn_text,
          portfolio_share_btn_url: formData.portfolio_share_btn_url
        };
        const { error } = await supabase.from('page_admission').update(updateData).eq('id', 1);
        if (error) throw error;
      }
      else if (modalType === 'medical_doc') {
        const updateData = {
          medical_doc_title: formData.medical_doc_title,
          medical_doc_desc: formData.medical_doc_desc,
          medical_doc_url: formData.medical_doc_url
        };
        const { error } = await supabase.from('page_admission').update(updateData).eq('id', 1);
        if (error) throw error;
      }
      else if (modalType === 'senior_portfolio') {
        const payload = {
          full_name: formData.full_name,
          nickname: formData.nickname || '',
          school: formData.school || '',
          admission_year: formData.admission_year || '',
          drive_url: formData.drive_url,
          cover_img_url: formData.cover_img_url || '',
          order_num: Number(formData.order_num || 1)
        };
        if (editingItem && editingItem.id) {
          const { error } = await supabase.from('admission_senior_portfolios').update(payload).eq('id', editingItem.id);
          if (error) throw error;
        } else {
          const { error } = await supabase.from('admission_senior_portfolios').insert([payload]);
          if (error) throw error;
        }
      }
      else if (['header', 'poster', 'fee', 'footer', 'contact'].includes(modalType)) {
        let updateData = {};
        if (modalType === 'header') updateData = { header_title: formData.header_title, header_subtitle: formData.header_subtitle };
        else if (modalType === 'poster') updateData = { graphic_img_url: formData.graphic_img_url, graphic_btn_text: formData.graphic_btn_text, graphic_btn_url: formData.graphic_btn_url };
        else if (modalType === 'fee') updateData = { tuition_fee: formData.tuition_fee, tuition_period: formData.tuition_period };
        else if (modalType === 'footer') updateData = { footer_note: formData.footer_note };
        else if (modalType === 'contact') updateData = { contact_office: formData.contact_office, contact_address: formData.contact_address, contact_phone: formData.contact_phone, contact_fax: formData.contact_fax, contact_fb_url: formData.contact_fb_url, contact_fb_name: formData.contact_fb_name, contact_fb_subtitle: formData.contact_fb_subtitle };
        
        await supabase.from('page_admission').update(updateData).eq('id', 1);
      } 
      else if (modalType === 'qual_list') {
        const keepIds = formData.items.map(i => i.id).filter(Boolean);
        const idsToDelete = qualifications.map(q => q.id).filter(id => !keepIds.includes(id));
        if (idsToDelete.length > 0) await supabase.from('admission_qualifications').delete().in('id', idsToDelete);
        for (let i = 0; i < formData.items.length; i++) {
          const item = formData.items[i];
          if (!item.text?.trim()) continue;
          if (item.id) await supabase.from('admission_qualifications').update({ text: item.text, order_num: i + 1 }).eq('id', item.id);
          else await supabase.from('admission_qualifications').insert({ text: item.text, order_num: i + 1 });
        }
      }
      else if (modalType === 'tcas_list') {
        const keepIds = formData.items.map(i => i.id).filter(Boolean);
        const idsToDelete = tcasRounds.map(t => t.id).filter(id => !keepIds.includes(id));
        if (idsToDelete.length > 0) await supabase.from('admission_tcas_rounds').delete().in('id', idsToDelete);
        for (let i = 0; i < formData.items.length; i++) {
          const item = formData.items[i];
          if (!item.round_name?.trim() || !item.description?.trim()) continue;
          if (item.id) await supabase.from('admission_tcas_rounds').update({ round_name: item.round_name, description: item.description, order_num: i + 1 }).eq('id', item.id);
          else await supabase.from('admission_tcas_rounds').insert({ round_name: item.round_name, description: item.description, order_num: i + 1 });
        }
      }
      else {
        let table = 'admission_steps';
        if (modalType === 'link') table = 'admission_links';
        if (modalType === 'bme_card') table = 'admission_bme_cards';
        if (modalType === 'quota') table = 'admission_quotas';

        let payload = { ...formData };
        if (modalType === 'step') {
          payload.sub_list = payload.sub_list_text ? payload.sub_list_text.split('\n').map(s => s.trim()).filter(Boolean) : null;
          delete payload.sub_list_text;
        }
        if (modalType === 'quota') {
          payload.project_name = payload.items[0]?.project_name || 'รายละเอียด'; 
          payload.details = JSON.stringify(payload.items);
          delete payload.items;
        }
        if (!editingItem) delete payload.id;
        if (editingItem && editingItem.id) await supabase.from(table).update(payload).eq('id', editingItem.id);
        else await supabase.from(table).insert([payload]);
      }

      setShowModal(false);
      await fetchAllData();
    } catch (err) {
      alert('บันทึกไม่สำเร็จ: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (type, item) => {
    if (!canManage || !window.confirm('ยืนยันการลบข้อมูลนี้?')) return;
    try {
      let table = 'admission_steps';
      if (type === 'link') table = 'admission_links';
      if (type === 'bme_card') table = 'admission_bme_cards';
      if (type === 'quota') table = 'admission_quotas';
      if (type === 'senior_portfolio') table = 'admission_senior_portfolios';
      if (type === 'countdown') table = 'admission_countdowns';

      await supabase.from(table).delete().eq('id', item.id);
      await fetchAllData();
    } catch (err) {
      alert('ลบข้อมูลไม่สำเร็จ');
    }
  };

  const bentoGlass = "rounded-3xl sm:rounded-[2.5rem] bg-white/90 backdrop-blur-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-slate-100/80 relative overflow-hidden";

  const resolveTheme = (themeValue) => ALL_THEMES.find(t => t.value === themeValue) || ALL_THEMES[0];

  const statusColorMap = {
    emerald: {
      ping: 'bg-emerald-400',
      dot: 'bg-emerald-500',
      border: 'border-emerald-200/80',
      bg: 'bg-emerald-50/95',
      text: 'text-emerald-900',
      btn: 'bg-emerald-600 hover:bg-emerald-700 text-white'
    },
    amber: {
      ping: 'bg-amber-400',
      dot: 'bg-amber-500',
      border: 'border-amber-200/80',
      bg: 'bg-amber-50/95',
      text: 'text-amber-900',
      btn: 'bg-amber-600 hover:bg-amber-700 text-white'
    },
    rose: {
      ping: 'bg-rose-400',
      dot: 'bg-rose-500',
      border: 'border-rose-200/80',
      bg: 'bg-rose-50/95',
      text: 'text-rose-900',
      btn: 'bg-rose-600 hover:bg-rose-700 text-white'
    }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-[#fdfcff]"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div></div>;
  if (!pageData) return <div className="min-h-screen flex items-center justify-center bg-[#fdfcff]"><div className="text-rose-500 font-bold">ไม่มีข้อมูล โปรดเพิ่มข้อมูลตั้งต้นใน Supabase</div></div>;

  const isStatusActive = pageData.status_active !== false;
  const activeStatusStyle = statusColorMap[pageData.status_color] || statusColorMap.emerald;
  const statusText = pageData.status_text || 'กำลังเปิดรับสมัคร: รอบที่ 1 Portfolio';
  const statusBtnText = pageData.status_btn_text || 'สมัครเลย';
  const statusBtnUrl = pageData.status_btn_url || 'https://www.admission.kmutnb.ac.th/apply/round';

  // การ์ดแจ้งเตือนโครงการที่เปิดรับสมัคร (แอดมินเห็นทั้งหมดรวมรายการที่ซ่อน)
  const visibleCountdowns = canManage
    ? countdowns
    : countdowns.filter(c => c.is_active !== false);

  // ข้อมูลการ์ดช่องทางการพูดคุยการรับสมัคร (LINE OpenChat / กราฟิก 1080x1350 + คำอธิบาย)
  const chatImgUrl = pageData.chat_img_url || '';
  const chatTitle = pageData.chat_title || 'ช่องทางการพูดคุยการรับสมัคร LINE OPENCHAT';
  const chatSubtitle = pageData.chat_subtitle || 'BME.KMUTNB TCAS70';
  const chatDesc = pageData.chat_desc || 'เข้าร่วมกลุ่ม OpenChat เพื่อสอบถามข้อมูลการรับสมัคร พูดคุยกับรุ่นพี่และคณาจารย์สาขาวิชาวิศวกรรมชีวการแพทย์';
  const chatBtnText = pageData.chat_btn_text || 'เข้าร่วมกลุ่ม LINE OpenChat';
  const chatBtnUrl = pageData.chat_btn_url || '';

  const portfolioItems = Array.isArray(pageData.portfolio_items) && pageData.portfolio_items.length > 0
    ? pageData.portfolio_items
    : DEFAULT_PORTFOLIO_ITEMS;
  const portfolioSortOrder = pageData.portfolio_sort_order || DEFAULT_SORT_ORDER;
  const portfolioHierarchy = pageData.portfolio_hierarchy || DEFAULT_HIERARCHY;

  // ข้อมูลส่วนรุ่นพี่แบ่งปัน Portfolio
  const shareTitle = pageData.portfolio_share_title || 'ร่วมแบ่งปันแฟ้มสะสมผลงาน (Portfolio) เพื่อเป็นแนวทางให้น้องๆ';
  const shareDesc = pageData.portfolio_share_desc || 'ขอเชิญชวนรุ่นพี่นักศึกษาสาขาวิชาวิศวกรรมชีวการแพทย์ ร่วมแบ่งปันไฟล์แฟ้มสะสมผลงาน (Portfolio) ที่ใช้ยื่นสมัครเข้าศึกษาต่อ เพื่อเป็นคลังความรู้และแรงบันดาลใจให้กับน้องๆ รุ่นต่อไป';
  const shareImg = pageData.portfolio_share_img || '';

  // การแบ่งจำนวนตัวอย่าง Portfolio รุ่นพี่ที่จะแสดงเริ่มต้น (3 ชิ้น) และปุ่มดูเพิ่มเติม
  const hasMoreSeniorPortfolios = seniorPortfolios.length > INITIAL_PORTFOLIO_PREVIEW_COUNT;
  const visibleSeniorPortfolios = showAllSeniorPortfolios
    ? seniorPortfolios
    : seniorPortfolios.slice(0, INITIAL_PORTFOLIO_PREVIEW_COUNT);
  const remainingSeniorPortfoliosCount = Math.max(0, seniorPortfolios.length - INITIAL_PORTFOLIO_PREVIEW_COUNT);

  // ข้อมูลใบรายงานผลการตรวจร่างกาย
  const medicalDocTitle = pageData.medical_doc_title || 'ใบรายงานผลการตรวจร่างกายผู้สมัครเข้าศึกษาต่อ';
  const medicalDocDesc = pageData.medical_doc_desc || 'แบบฟอร์มใบรับรองแพทย์และรายการตรวจร่างกายสำหรับผู้ผ่านการคัดเลือกเข้าศึกษาต่อ มจพ. (ดาวน์โหลดแบบฟอร์ม PDF เพื่อนำไปให้แพทย์ตรวจและรับรองผล)';
  const medicalDocUrl = pageData.medical_doc_url || DEFAULT_MEDICAL_DOC_URL;

  return (
    <div className="relative font-sans text-slate-900 bg-[#fdfcff] min-h-screen pt-2 sm:pt-3 pb-24 sm:pb-32 overflow-x-clip">
      <AuroraBackground />

      <div className="relative z-10 max-w-[1250px] mx-auto px-4 sm:px-6">
        
        {/* ---------------- Live Status Badge ---------------- */}
        {(isStatusActive || canManage) && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="flex justify-center pt-1">
            <div className={`relative inline-flex items-center justify-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full shadow-sm border backdrop-blur-md transition-all max-w-full ${isStatusActive ? `${activeStatusStyle.bg} ${activeStatusStyle.border}` : 'bg-slate-100/90 border-slate-200 opacity-75'}`}>
              <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0">
                {isStatusActive && <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${activeStatusStyle.ping}`}></span>}
                <span className={`relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 ${isStatusActive ? activeStatusStyle.dot : 'bg-slate-400'}`}></span>
              </span>

              <span className={`text-[11px] sm:text-xs md:text-sm font-extrabold tracking-tight truncate ${isStatusActive ? activeStatusStyle.text : 'text-slate-600'}`}>
                {statusText}
                {!isStatusActive && canManage && <span className="ml-1 text-[10px] font-bold text-slate-500">(ซ่อน)</span>}
              </span>

              {statusBtnUrl && (
                <a 
                  href={statusBtnUrl} 
                  target="_blank" 
                  rel="noreferrer" 
                  className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold shadow-sm transition-all hover:scale-105 shrink-0 ${isStatusActive ? activeStatusStyle.btn : 'bg-slate-600 text-white'}`}
                >
                  {statusBtnText}
                  <svg className="w-3 h-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                </a>
              )}

              {canManage && (
                <button
                  type="button"
                  onClick={() => openModal('status_badge')}
                  title="แก้ไขแถบสถานะการรับสมัคร"
                  className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center bg-[#a2abb3] text-white rounded-full shadow-sm hover:bg-slate-600 transition-all active:scale-95 shrink-0 cursor-pointer"
                >
                  <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* ---------------- Header Section ---------------- */}
        <div className="text-center max-w-4xl mx-auto pt-2 sm:pt-3 pb-3 sm:pb-4 relative">
          {canManage && (
            <div className="flex justify-center sm:justify-end mb-2 sm:mb-1">
              <button
                type="button"
                onClick={() => openModal('header')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/95 border border-slate-200 text-slate-700 hover:text-purple-700 hover:border-purple-200 rounded-xl text-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                <span>แก้ไขส่วนหัวหน้าเว็บ</span>
              </button>
            </div>
          )}
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            <h1 className="text-[1.85rem] sm:text-4xl md:text-5xl lg:text-[3.35rem] font-extrabold mb-2 tracking-tight leading-[1.2] text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-purple-800 to-rose-600 px-1">
              {pageData.header_title}
            </h1>
            {pageData.header_subtitle && (
              <p className="font-medium text-slate-600 text-sm sm:text-base md:text-lg leading-relaxed mx-auto max-w-2xl px-2 whitespace-pre-line">
                {pageData.header_subtitle}
              </p>
            )}
          </motion.div>
        </div>

        {/* ---------------- Quick Jump Navigation ---------------- */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="mb-6 sm:mb-8 -mx-4 px-4 sm:mx-0 sm:px-0 flex justify-start md:justify-center overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          <nav
            aria-label="ทางลัดหมวดหมู่การรับสมัคร"
            className="inline-flex items-center gap-1 p-1 rounded-full bg-white/90 backdrop-blur-xl border border-slate-200/80 shadow-[0_4px_18px_rgba(0,0,0,0.04)]"
          >
            {QUICK_NAV_SECTIONS.map((nav) => {
              const isActive = activeNav === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => scrollToSection(nav.id)}
                  className={`px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer ${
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
        </motion.div>

        {/* ---------------- 1. ภาพกราฟิกการรับสมัคร ---------------- */}
        <motion.div id="section-graphic" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`scroll-mt-20 p-5 sm:p-7 md:p-10 mb-8 sm:mb-12 ${bentoGlass} relative`}>
          <SectionHeaderBlock
            title={pageData.banner_graphic_title || "ประกาศการรับสมัครนักศึกษาใหม่"}
            subtitle={pageData.banner_graphic_subtitle}
            variant="exam"
            canManage={canManage}
            onEditBanner={() => openBannerModal('banner_graphic')}
          />

          <div className="flex flex-col items-center relative z-10">
            <div className="relative w-full max-w-3xl rounded-2xl sm:rounded-3xl overflow-hidden shadow-[0_12px_32px_rgba(0,0,0,0.1)] border-[3px] sm:border-8 border-white group/img transition-shadow duration-500">
               {canManage && <EditButton onClick={() => openModal('poster')} title="แก้ไขโปสเตอร์และลิงก์สมัคร" className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 z-40" />}
               <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px] z-20 pointer-events-none">
                   <a href={pageData.graphic_img_url} download="KMUTNB_Admission.jpg" target="_blank" rel="noreferrer" className="flex items-center gap-2 bg-white text-slate-900 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full font-bold text-xs sm:text-sm shadow-[0_4px_15px_rgba(0,0,0,0.2)] hover:bg-slate-100 hover:scale-105 transition-all pointer-events-auto">
                       <svg className="w-4 h-4 sm:w-5 sm:h-5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                       ดาวน์โหลดประกาศ
                   </a>
               </div>
              <img src={pageData.graphic_img_url} alt="กราฟิกการรับสมัคร" className="w-full h-auto object-cover group-hover/img:scale-105 transition-transform duration-700" onError={(e)=>{e.target.src="https://via.placeholder.com/1200x675?text=No+Poster"}} />
            </div>
            
            <div className="mt-6 sm:mt-8 text-center w-full sm:w-auto">
              <a href={pageData.graphic_btn_url} target="_blank" rel="noreferrer" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-rose-600 text-white px-6 sm:px-8 py-3.5 rounded-full text-sm sm:text-base font-bold shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all">
                <span>{pageData.graphic_btn_text || 'เข้าสู่เว็บไซต์รับสมัครนักศึกษา (ส่วนกลาง)'}</span>
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
              </a>
            </div>
          </div>
        </motion.div>
        
        {/* ---------------- 1.5 ข้อมูลรับสมัครเฉพาะสาขาวิชา BME ---------------- */}
        <motion.div id="section-bme-info" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`scroll-mt-20 p-5 sm:p-7 md:p-10 mb-8 sm:mb-12 ${bentoGlass}`}>
          <SectionHeaderBlock
            title={pageData.banner_bme_title || "ข้อมูลรับสมัครสาขาวิชาวิศวกรรมชีวการแพทย์"}
            subtitle={pageData.banner_bme_subtitle}
            variant="scholarship"
            canManage={canManage}
            onEditBanner={() => openBannerModal('banner_bme')}
            addButtonLabel="เพิ่มข้อมูล (การ์ดใหม่)"
            onAddClick={() => openModal('bme_card')}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6 relative">
            {/* การ์ดคุณสมบัติผู้สมัคร */}
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50/40 rounded-2xl sm:rounded-3xl p-5 lg:p-6 shadow-sm border border-blue-100 flex flex-col hover:-translate-y-1 transition-transform relative">
              {canManage && <EditButton onClick={() => openModal('qual_list')} title="แก้ไขคุณสมบัติผู้สมัคร" className="absolute top-3.5 right-3.5" />}
              <div className={`flex items-center gap-3 sm:flex-col sm:items-start sm:gap-0 mb-3.5 sm:mb-3 ${canManage ? 'pr-10 sm:pr-0' : ''}`}>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl sm:rounded-full bg-blue-500 text-white flex items-center justify-center sm:mb-4 shadow-md shrink-0">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                </div>
                <h3 className="text-base sm:text-[17px] font-extrabold text-slate-800">คุณสมบัติผู้สมัคร</h3>
              </div>
              <ul className="space-y-2.5 sm:space-y-3 text-[13.5px] xl:text-[14px] text-slate-600 font-medium flex-1">
                {qualifications.map((q, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-blue-500 mt-1 shrink-0 text-xs">▪</span>
                    <span className="leading-relaxed break-words flex-1">{q.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* การ์ดรอบที่เปิดรับ (TCAS) */}
            <div className="bg-gradient-to-br from-purple-50 to-fuchsia-50/40 rounded-2xl sm:rounded-3xl p-5 lg:p-6 shadow-sm border border-purple-100 flex flex-col hover:-translate-y-1 transition-transform relative">
              {canManage && <EditButton onClick={() => openModal('tcas_list')} title="แก้ไขรอบ TCAS" className="absolute top-3.5 right-3.5" />}
              <div className={`flex items-center gap-3 sm:flex-col sm:items-start sm:gap-0 mb-3.5 sm:mb-3 ${canManage ? 'pr-10 sm:pr-0' : ''}`}>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl sm:rounded-full bg-purple-500 text-white flex items-center justify-center sm:mb-4 shadow-md shrink-0">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                </div>
                <h3 className="text-base sm:text-[17px] font-extrabold text-slate-800">รอบที่เปิดรับ (TCAS)</h3>
              </div>
              <ul className="space-y-2.5 sm:space-y-3 text-[13.5px] xl:text-[14px] text-slate-600 font-medium flex-1">
                {tcasRounds.map((tcas, idx) => (
                  <li key={idx} className="flex flex-wrap sm:flex-nowrap items-baseline gap-2 leading-relaxed border-b border-purple-100/80 pb-2.5 last:border-0 last:pb-0">
                    <span className="font-extrabold text-purple-700 bg-purple-100/80 px-2 py-0.5 rounded-md text-xs shrink-0">{tcas.round_name}</span>
                    <span className="break-words flex-1">{tcas.description}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* การ์ดค่าธรรมเนียมการศึกษา */}
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50/40 rounded-2xl sm:rounded-3xl p-5 lg:p-6 shadow-sm border border-emerald-100 flex flex-col hover:-translate-y-1 transition-transform relative md:col-span-2 lg:col-span-1">
              {canManage && <EditButton onClick={() => openModal('fee')} title="แก้ไขค่าธรรมเนียม" className="absolute top-3.5 right-3.5" />}
              <div className={`flex items-center gap-3 sm:flex-col sm:items-start sm:gap-0 mb-3.5 sm:mb-3 ${canManage ? 'pr-10 sm:pr-0' : ''}`}>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl sm:rounded-full bg-emerald-500 text-white flex items-center justify-center sm:mb-4 shadow-md shrink-0">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </div>
                <h3 className="text-base sm:text-[17px] font-extrabold text-slate-800">ค่าธรรมเนียมการศึกษา</h3>
              </div>
              <div className="flex-1 flex flex-col justify-center bg-white/60 sm:bg-transparent p-3.5 sm:p-0 rounded-2xl">
                <p className="text-3xl lg:text-4xl font-black text-emerald-600 tracking-tight flex items-baseline gap-1.5">
                  {pageData.tuition_fee?.toLocaleString()} <span className="text-sm font-extrabold text-slate-500">บาท</span>
                </p>
                <p className="text-[13px] text-slate-500 mt-1.5 sm:mt-2 font-medium break-words">{pageData.tuition_period}</p>
              </div>
            </div>

            {bmeCards.map((card) => {
              const theme = resolveTheme(card.color_theme);
              return (
                <div key={card.id} className={`bg-gradient-to-br from-white to-slate-50 rounded-2xl sm:rounded-3xl p-5 lg:p-6 shadow-sm border border-slate-100 flex flex-col hover:-translate-y-1 transition-transform relative group/bcard`}>
                  {canManage && <ActionButtons onEdit={() => openModal('bme_card', card)} onDelete={() => handleDelete('bme_card', card)} className="top-3.5 right-3.5" />}
                  
                  <div className={`flex items-center gap-3 sm:flex-col sm:items-start sm:gap-0 mb-3.5 sm:mb-3 ${canManage ? 'pr-16 sm:pr-0' : ''}`}>
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl sm:rounded-full ${theme.bg} text-white flex items-center justify-center sm:mb-4 shadow-md shrink-0`}>
                      {getIconSvg(card.icon_path, "w-5 h-5 sm:w-6 sm:h-6 text-white")}
                    </div>
                    <h3 className="text-base sm:text-[17px] font-extrabold text-slate-800">{card.title}</h3>
                  </div>
                  <p className="text-[13.5px] xl:text-[14px] text-slate-600 font-medium whitespace-pre-line flex-1 mb-4 break-words leading-relaxed">
                    {card.description}
                  </p>
                  
                  {card.link_url && (
                    <div className="mt-auto pt-3.5 border-t border-slate-100">
                      <a href={card.link_url} target="_blank" rel="noreferrer" className={`text-[13px] font-bold ${theme.text} hover:underline flex items-center gap-1`}>
                        ดูรายละเอียดเพิ่มเติม <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* ---------------- 1.55 การ์ดแจ้งเตือนโครงการที่เปิดรับสมัคร (DAYS LEFT) + ช่องทางการพูดคุย ---------------- */}
        {(visibleCountdowns.length > 0 || chatImgUrl || chatTitle || canManage) && (
          <motion.div
            id="section-countdown"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={`scroll-mt-20 p-5 sm:p-7 md:p-10 mb-8 sm:mb-12 ${bentoGlass}`}
          >
            <SectionHeaderBlock
              title={pageData.banner_countdown_title || "แจ้งเตือนโครงการที่กำลังเปิดรับสมัคร"}
              subtitle={pageData.banner_countdown_subtitle || "ติดตามโครงการที่กำลังเปิดรับสมัคร จำนวนวันที่เหลือ และช่องทางพูดคุยสอบถามข้อมูล"}
              variant="calendar"
              canManage={canManage}
              onEditBanner={() => openBannerModal('banner_countdown')}
              addButtonLabel="เพิ่มการ์ดแจ้งเตือน (DAYS LEFT)"
              onAddClick={() => openModal('countdown')}
              extraRightButton={
                <button
                  type="button"
                  onClick={() => openModal('chat_channel')}
                  className="px-3.5 py-1.5 bg-white border border-purple-200 text-purple-800 hover:bg-purple-50 rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 whitespace-nowrap active:scale-95 cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
                  <span>แก้ไขช่องทางพูดคุย (1080×1350)</span>
                </button>
              }
            />

            <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8">
              {/* 📌 ส่วนที่ 1: การ์ดแจ้งเตือนโครงการที่กำลังเปิดรับสมัคร (แอดได้มากกว่า 1 อัน) */}
              {visibleCountdowns.length > 0 ? (
                <div className="space-y-5">
                  {visibleCountdowns.map((item) => {
                    const { days, isExpired } = calculateDaysRemaining(item.target_date);
                    const theme = ALERT_DAYS_LEFT_THEMES[item.color_theme] || ALERT_DAYS_LEFT_THEMES['pink-purple'];

                    return (
                      <div
                        key={item.id}
                        className={`relative pt-4 sm:pt-3 pl-2 sm:pl-10 ${item.is_active === false ? 'opacity-65' : ''}`}
                      >
                        {canManage && (
                          <ActionButtons
                            onEdit={() => openModal('countdown', item)}
                            onDelete={() => handleDelete('countdown', item)}
                            className="top-6 right-3 sm:top-5 sm:right-4"
                          />
                        )}

                        {/* ไอคอนปฏิทิน DAYS LEFT ลอยทับขอบซ้ายตามแบบตัวอย่าง */}
                        <div className="flex flex-col sm:flex-row items-center">
                          <div className="relative z-20 flex items-center shrink-0 -mb-6 sm:mb-0 sm:-mr-12 select-none">
                            {/* ตัวปฏิทิน */}
                            <div className="relative">
                              {/* เงาซ้อนด้านหลังปฏิทิน */}
                              <div className={`absolute top-1.5 left-1.5 w-24 h-24 sm:w-28 sm:h-28 rounded-[1.35rem] ${theme.calShadow} -rotate-3`} />
                              {/* ห่วงปฏิทิน 2 อันด้านบน */}
                              <div className="relative z-10 flex justify-around px-4 -mb-2.5">
                                <span className={`w-3 h-5 rounded-full ${theme.calHeader} border-2 border-white shadow-xs`} />
                                <span className={`w-3 h-5 rounded-full ${theme.calHeader} border-2 border-white shadow-xs`} />
                              </div>
                              {/* ตัวกล่องปฏิทิน */}
                              <div className={`relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-[1.35rem] bg-white p-1.5 border-[3px] ${theme.outerBorder} shadow-md flex flex-col -rotate-3`}>
                                <div className={`h-4 sm:h-5 rounded-t-xl ${theme.calHeader}`} />
                                <div className={`flex-1 mt-1 rounded-b-xl ${theme.calBody} flex items-center justify-center`}>
                                  <span className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-none tabular-nums">
                                    {isExpired ? '0' : days}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* ป้ายแท็ก DAYS / LEFT ด้านข้างปฏิทิน */}
                            <div className="relative z-10 flex flex-col gap-1 -ml-2">
                              <span className={`px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-r-xl rounded-tl-md font-black text-sm sm:text-base tracking-wider shadow-sm -rotate-2 ${theme.daysTag}`}>
                                {isExpired ? 'CLOSED' : 'DAYS'}
                              </span>
                              <span className={`px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-r-xl rounded-bl-md font-black text-sm sm:text-base tracking-wider shadow-sm rotate-1 ${theme.leftTag}`}>
                                {isExpired ? 'END' : 'LEFT'}
                              </span>
                            </div>
                          </div>

                          {/* กรอบสี่เหลี่ยมมนขอบสีชมพู/ธีมสว่างด้านขวา */}
                          <div className={`w-full rounded-[2rem] bg-white border-[3.5px] sm:border-[4px] ${theme.outerBorder} shadow-[0_10px_28px_rgba(236,28,121,0.08)] pt-8 pb-5 px-5 sm:py-6 sm:pl-16 sm:pr-7 ${canManage ? 'sm:pr-24' : ''} flex flex-col items-center justify-center text-center`}>
                            {(item.round_badge || item.is_active === false) && (
                              <div className="flex flex-wrap items-center justify-center gap-1.5 mb-1.5">
                                {item.round_badge && (
                                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${theme.badge}`}>
                                    {item.round_badge}
                                  </span>
                                )}
                                {item.is_active === false && canManage && (
                                  <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold">
                                    ซ่อนจากหน้าเว็บ
                                  </span>
                                )}
                              </div>
                            )}

                            <h3 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 leading-snug whitespace-pre-line">
                              {item.title}
                            </h3>

                            <p className="text-xs sm:text-sm md:text-[15px] font-bold text-slate-700 mt-1.5">
                              {item.date_range_text || `ปิดรับสมัคร ${formatThaiDate(item.target_date)}`}
                            </p>

                            {item.subtitle && (
                              <p className="text-xs text-slate-500 font-medium mt-1 max-w-xl whitespace-pre-line">
                                {item.subtitle}
                              </p>
                            )}

                            {item.btn_url && (
                              <div className="mt-3">
                                <a
                                  href={item.btn_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold shadow-xs hover:opacity-95 transition-all ${theme.btn}`}
                                >
                                  <span>{item.btn_text || 'ดูรายละเอียด / สมัคร'}</span>
                                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                                </a>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                canManage && (
                  <div className="text-center py-8 px-4 rounded-3xl bg-pink-50/40 border-2 border-dashed border-pink-200">
                    <p className="text-xs sm:text-sm font-bold text-slate-600">
                      ยังไม่มีการ์ดแจ้งเตือนโครงการที่กำลังเปิดรับสมัคร
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      กดปุ่ม "+ เพิ่มการ์ดแจ้งเตือน (DAYS LEFT)" ด้านบนเพื่อเพิ่มการ์ดแจ้งเตือนได้มากกว่า 1 โครงการ
                    </p>
                  </div>
                )
              )}

              {/* 📌 ส่วนที่ 2: การ์ดช่องทางการพูดคุยการรับสมัคร (รองรับรูปกราฟิก 1080×1350 px + คำอธิบาย) */}
              <div className="relative rounded-[2rem] bg-slate-50/95 border border-slate-200/90 p-5 sm:p-7 md:p-8 shadow-sm">
                {canManage && (
                  <EditButton
                    onClick={() => openModal('chat_channel')}
                    title="แก้ไขช่องทางการพูดคุยการรับสมัคร"
                    className="absolute top-3.5 right-3.5"
                  />
                )}

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
                  {/* กรอบรูปกราฟิก / QR Code สัดส่วน 1080 × 1350 px (aspect-[4/5]) */}
                  <div className="md:col-span-5 flex justify-center">
                    <div className="w-full max-w-[250px] sm:max-w-[280px] aspect-[4/5] rounded-2xl bg-white p-2.5 border border-slate-200/90 shadow-sm flex items-center justify-center overflow-hidden">
                      {chatImgUrl ? (
                        <img
                          src={chatImgUrl}
                          alt={chatTitle}
                          className="w-full h-full object-cover rounded-xl"
                        />
                      ) : (
                        <div className="w-full h-full rounded-xl bg-slate-50 border border-dashed border-slate-200 flex flex-col items-center justify-center p-4 text-center text-slate-400">
                          <svg className="w-12 h-12 text-emerald-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"></path></svg>
                          <p className="text-xs font-extrabold text-slate-600">รูปกราฟิก / QR Code</p>
                          <p className="text-[11px] font-semibold text-slate-400 mt-0.5">สัดส่วน 1080 × 1350 px</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ข้อความหัวข้อ + ชื่อกลุ่ม + คำอธิบายเพิ่มเติม */}
                  <div className={`md:col-span-7 flex flex-col items-center md:items-start text-center md:text-left justify-center ${canManage ? 'pr-0 md:pr-8' : ''}`}>
                    <h3 className="text-xl sm:text-2xl md:text-[1.7rem] font-black text-slate-900 leading-snug whitespace-pre-line">
                      {chatTitle}
                    </h3>

                    {chatSubtitle && (
                      <p className="text-base sm:text-lg font-extrabold text-slate-800 mt-2 tracking-wide">
                        {chatSubtitle}
                      </p>
                    )}

                    {chatDesc && (
                      <p className="text-xs sm:text-sm md:text-[15px] text-slate-600 font-medium mt-3 leading-relaxed whitespace-pre-line">
                        {chatDesc}
                      </p>
                    )}

                    {chatBtnUrl && (
                      <div className="mt-5">
                        <a
                          href={chatBtnUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#06C755] hover:bg-[#05b34c] text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
                        >
                          <span>{chatBtnText || 'เข้าร่วมกลุ่มพูดคุย'}</span>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ---------------- 1.6 รายละเอียดการรับสมัคร (โครงการ/โควตา) ---------------- */}
        <motion.div id="section-quotas" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`scroll-mt-20 p-5 sm:p-7 md:p-10 mb-8 sm:mb-12 ${bentoGlass} w-full block`}>
          <SectionHeaderBlock
            title={pageData.banner_quota_title || "รายละเอียดโครงการและโควตา"}
            subtitle={pageData.banner_quota_subtitle}
            variant="calendar"
            canManage={canManage}
            onEditBanner={() => openBannerModal('banner_quota')}
            addButtonLabel="เพิ่มโครงการ"
            onAddClick={() => openModal('quota')}
          />

          {quotas.length > 0 ? (
            <div className="flex flex-col space-y-8 sm:space-y-10 w-full">
              {(() => {
                const isExpanded = expandedSections['quota'];
                const needsExpand = quotas.length > 2;

                return (
                  <>
                    <div className={`relative w-full transition-all duration-700 ease-in-out ${!isExpanded && needsExpand ? 'max-h-[650px] overflow-hidden' : ''}`}>
                      <div className="flex flex-col space-y-8 sm:space-y-10 w-full">
                        {Array.from(new Set(quotas.map(q => q.round_name))).map(roundName => {
                          const roundQuotas = quotas.filter(q => q.round_name === roundName);

                          return (
                            <div key={roundName} className="flex flex-col space-y-4 w-full">
                              
                              <div className="flex items-center gap-3 sm:gap-4 w-full">
                                <div className="relative flex items-center max-w-full gap-2">
                                  <h3 className="text-sm sm:text-lg md:text-xl font-black text-slate-800 bg-slate-100 px-4 py-1.5 sm:py-2 rounded-full border border-slate-200 shadow-sm truncate">
                                    {roundName}
                                  </h3>
                                  {canManage && (
                                    <button type="button" onClick={async () => {
                                        const newName = window.prompt(`แก้ไขชื่อโซน "${roundName}":`, roundName);
                                        if (newName && newName.trim() !== '' && newName !== roundName) {
                                          try { await supabase.from('admission_quotas').update({ round_name: newName.trim() }).eq('round_name', roundName); fetchAllData(); } catch(e) { alert('แก้ไขชื่อรอบไม่สำเร็จ'); }
                                        }
                                      }} title="แก้ไขชื่อรอบ" className="w-7 h-7 bg-[#a2abb3] text-white rounded-full shadow-sm flex items-center justify-center hover:bg-slate-600 transition-colors shrink-0 cursor-pointer">
                                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                                    </button>
                                  )}
                                </div>
                                <div className="flex-1 h-px bg-slate-200 min-w-[20px]"></div>
                              </div>

                              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full">
                                {roundQuotas.map((quota) => {
                                  const theme = resolveTheme(quota.color_theme);
                                  let projectItems = [];
                                  try {
                                      projectItems = JSON.parse(quota.details);
                                      if (!Array.isArray(projectItems)) projectItems = [];
                                  } catch(e) { projectItems = [{ project_name: quota.project_name, project_details: quota.details }]; }
                                  
                                  const isSingleItem = projectItems.length === 1;

                                  return (
                                    <div key={quota.id} className="relative w-full bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all group flex flex-col h-full min-w-0">
                                      {canManage && <ActionButtons onEdit={() => openModal('quota', quota)} onDelete={() => handleDelete('quota', quota)} className="top-3.5 right-3.5" />}
                                      
                                      <div className={`mb-3 border-b border-slate-50 pb-3 flex items-center ${canManage ? 'pr-16' : ''}`}>
                                        <span className={`inline-block px-3.5 py-1 rounded-full text-xs font-bold border ${theme.lightBg} ${theme.text} ${theme.border} break-words max-w-full`}>
                                          {quota.project_name}
                                        </span>
                                      </div>

                                      <div className="flex-1 flex flex-col gap-3 w-full">
                                         {projectItems.map((item, idx) => (
                                            <div key={idx} className={`w-full flex flex-col ${isSingleItem ? '' : 'bg-slate-50 rounded-xl p-3.5 sm:p-4 border border-slate-100 transition-colors'}`}>
                                                <div className={`${isSingleItem ? 'mb-1.5' : 'mb-2'}`}>
                                                    <h4 className="text-[13.5px] md:text-[14px] font-bold text-slate-800 leading-snug break-words">
                                                       {!isSingleItem && item.project_order && <span className={`${theme.text} shrink-0 mr-1.5`}>{item.project_order}.</span>}
                                                       {item.project_name}
                                                    </h4>
                                                </div>
                                                
                                                {item.project_details && (
                                                  <p className="text-[12.5px] text-slate-600 font-medium whitespace-pre-line leading-relaxed break-words">
                                                     {item.project_details}
                                                  </p>
                                                )}
                                            </div>
                                         ))}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      
                      {!isExpanded && needsExpand && (
                        <div className="absolute bottom-0 left-0 w-full pt-40 sm:pt-48 pb-6 sm:pb-8 bg-gradient-to-t from-white via-white/95 to-transparent flex justify-center items-end pointer-events-none z-10">
                            <button type="button" onClick={() => toggleSectionExpand('quota')} className="pointer-events-auto bg-[#8b5cf6] text-white px-7 sm:px-8 py-2.5 sm:py-3 rounded-full font-bold text-xs sm:text-[14px] shadow-[0_8px_20px_rgba(139,92,246,0.3)] hover:bg-[#7c3aed] hover:-translate-y-1 transition-all flex items-center gap-2 cursor-pointer">
                                อ่านเพิ่มเติม
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7"></path></svg>
                            </button>
                        </div>
                      )}
                    </div>

                    {isExpanded && needsExpand && (
                        <div className="flex justify-center mt-6">
                          <button type="button" onClick={() => toggleSectionExpand('quota')} className="bg-slate-100 text-slate-600 px-6 py-2.5 rounded-full font-bold text-xs hover:bg-slate-200 transition-colors flex items-center gap-2 shadow-sm border border-slate-200 cursor-pointer">
                              ย่อเนื้อหา
                              <svg className="w-4 h-4 transform rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7"></path></svg>
                          </button>
                        </div>
                    )}
                  </>
                );
              })()}
            </div>
          ) : <p className="text-center text-slate-400 py-6 w-full text-sm">ยังไม่มีข้อมูลโครงการ/โควตา</p>}

          {/* 🔗 ส่วนท้ายไปยังหน้าเว็บระเบียบการรับสมัครของมหาวิทยาลัย */}
          <div className="mt-7 sm:mt-8 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-purple-50/70 rounded-2xl p-4 sm:p-5 border border-purple-100">
            <div className="text-center sm:text-left">
              <p className="text-xs sm:text-sm font-extrabold text-slate-800">ตรวจสอบระเบียบการรับสมัครและจำนวนรับแต่ละรอบฉบับเต็ม</p>
              <p className="text-[11px] sm:text-xs text-slate-500 font-medium mt-1 leading-relaxed">ดูรายละเอียดคุณสมบัติ เกณฑ์การคัดเลือก และประกาศอย่างเป็นทางการจากระบบรับสมัคร มจพ.</p>
            </div>
            <a 
              href="https://www.admission.kmutnb.ac.th/apply/round" 
              target="_blank" 
              rel="noreferrer" 
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-5 sm:px-6 py-3 rounded-full text-xs sm:text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all shrink-0"
            >
              ดูระเบียบการรับสมัคร (มจพ.)
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
            </a>
          </div>
        </motion.div>

        {/* ---------------- 1.7 แนวทางการจัดทำแฟ้มสะสมผลงาน (Portfolio) + รุ่นพี่แบ่งปัน + คลังตัวอย่าง ---------------- */}
        <motion.div id="section-portfolio" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`scroll-mt-20 p-5 sm:p-7 md:p-10 mb-8 sm:mb-12 ${bentoGlass} relative`}>
          <SectionHeaderBlock
            title={pageData.banner_portfolio_title || "แนวทางการจัดทำแฟ้มสะสมผลงาน (Portfolio)"}
            subtitle={pageData.banner_portfolio_subtitle}
            variant="exam"
            canManage={canManage}
            onEditBanner={() => openBannerModal('banner_portfolio')}
            extraRightButton={
              <button
                type="button"
                onClick={() => openModal('portfolio_guide')}
                className="px-3.5 py-1.5 bg-[#0f172a] text-white rounded-xl text-xs font-bold shadow-sm hover:bg-purple-700 transition-colors flex items-center gap-1.5 whitespace-nowrap active:scale-95 cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                แก้ไขรายการ Portfolio
              </button>
            }
          />

          <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
            {/* องค์ประกอบสำคัญในเล่ม */}
            <div className="bg-gradient-to-br from-slate-50/90 to-purple-50/40 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-7 border border-slate-200/70 shadow-sm">
              <div className="flex items-start sm:items-center gap-3 mb-4 sm:mb-5 pb-4 border-b border-slate-200/70">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-purple-600 to-rose-500 text-white flex items-center justify-center shadow-md shrink-0">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                </div>
                <div>
                  <h3 className="text-[15px] sm:text-lg font-extrabold text-slate-800">รายละเอียดที่แนะนำว่าควรมีในเล่ม</h3>
                  <p className="text-[11px] sm:text-xs font-medium text-slate-500 mt-0.5 leading-snug">องค์ประกอบสำคัญสำหรับการยื่นแฟ้มสะสมผลงานเข้าศึกษาต่อสาขาวิชาวิศวกรรมชีวการแพทย์</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
                {portfolioItems.map((itemText, idx) => (
                  <div key={idx} className="flex items-start gap-3 bg-white p-3 sm:p-3.5 rounded-xl sm:rounded-2xl border border-slate-100 shadow-sm hover:border-purple-200 transition-colors">
                    <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-purple-100 text-purple-700 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="text-[13px] sm:text-[14px] font-semibold text-slate-700 leading-snug break-words">
                      {itemText}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* กล่องเน้นย้ำสำคัญ */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
              <div className="bg-amber-50/90 border border-amber-200/80 rounded-2xl p-4 sm:p-5 flex items-start gap-3 sm:gap-3.5 shadow-sm">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"></path></svg>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] sm:text-xs font-extrabold text-amber-800 uppercase tracking-wide mb-1">การเรียงลำดับผลงานและเกียรติบัตร</p>
                  <p className="text-[13px] sm:text-sm font-bold text-slate-800 leading-relaxed whitespace-pre-line break-words">
                    {portfolioSortOrder}
                  </p>
                </div>
              </div>

              <div className="bg-rose-50/90 border border-rose-200/80 rounded-2xl p-4 sm:p-5 flex items-start gap-3 sm:gap-3.5 shadow-sm">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] sm:text-xs font-extrabold text-rose-800 uppercase tracking-wide mb-1">ข้อมูลสาขาวิชาและสังกัดที่ถูกต้อง</p>
                  <p className="text-[13px] sm:text-sm font-bold text-slate-800 leading-relaxed whitespace-pre-line break-words">
                    {portfolioHierarchy}
                  </p>
                </div>
              </div>
            </div>

            {/* 📌 1. ช่องให้รุ่นพี่แบ่งปันตัวอย่างแฟ้มสะสมผลงาน (รองรับรูปกราฟิก 1080x1350 px / 4:5) */}
            <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-purple-50/95 via-white to-indigo-50/90 border border-purple-200/80 p-5 sm:p-7 shadow-sm relative">
              {canManage && (
                <button
                  type="button"
                  onClick={() => openModal('portfolio_share')}
                  className="absolute top-3.5 right-3.5 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-purple-200 text-purple-800 hover:bg-purple-600 hover:text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                  <span>แก้ไขช่องแบ่งปัน Portfolio</span>
                </button>
              )}

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-7 items-center">
                {/* กรอบรูปกราฟิกขนาด 1080x1350 px (อัตราส่วน 4:5) */}
                <div className="md:col-span-5 lg:col-span-4 flex justify-center">
                  <div className="w-full max-w-[260px] sm:max-w-[290px] aspect-[4/5] rounded-2xl overflow-hidden bg-gradient-to-br from-purple-100 via-indigo-50 to-rose-100 border-4 border-white shadow-[0_10px_28px_rgba(126,34,206,0.14)] flex flex-col items-center justify-center relative">
                    {shareImg ? (
                      <img
                        src={shareImg}
                        alt={shareTitle}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="p-5 text-center flex flex-col items-center justify-center text-purple-700/80">
                        <div className="w-14 h-14 rounded-2xl bg-white/90 shadow-sm flex items-center justify-center mb-3 text-purple-600">
                          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                        </div>
                        <p className="text-xs font-extrabold text-purple-900">พื้นที่รูปภาพกราฟิก</p>
                        <p className="text-[11px] font-semibold text-purple-600 mt-1">สัดส่วน 1080 × 1350 px</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* หัวข้อและคำอธิบาย */}
                <div className={`md:col-span-7 lg:col-span-8 flex flex-col justify-center ${canManage ? 'pt-4 md:pt-0' : ''}`}>
                  <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-[11px] font-extrabold tracking-wide mb-2.5">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.3" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                    <span>SENIOR PORTFOLIO SHARING</span>
                  </span>

                  <h3 className="text-lg sm:text-2xl font-black text-slate-900 leading-snug mb-2.5">
                    {shareTitle}
                  </h3>

                  <p className="text-xs sm:text-sm md:text-[15px] text-slate-600 font-medium leading-relaxed whitespace-pre-line">
                    {shareDesc}
                  </p>

                  {pageData.portfolio_share_btn_url && (
                    <div className="mt-5">
                      <a
                        href={pageData.portfolio_share_btn_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-purple-700 to-indigo-600 text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
                      >
                        <span>{pageData.portfolio_share_btn_text || 'ส่งลิงก์แบ่งปัน Portfolio'}</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 📌 2. คลังตัวอย่างแฟ้มสะสมผลงานจากรุ่นพี่ (แสดงตัวอย่าง 3 ผลงาน + ปุ่มดูเพิ่มเติม) */}
            <div className="rounded-2xl sm:rounded-3xl bg-white/95 border border-slate-200/80 p-5 sm:p-7 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-md shrink-0">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[16px] sm:text-xl font-black text-slate-900">ตัวอย่างแฟ้มสะสมผลงานจากรุ่นพี่</h3>
                      {seniorPortfolios.length > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[11px] font-extrabold">
                          ทั้งหมด {seniorPortfolios.length} ผลงาน
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] sm:text-xs font-medium text-slate-500 mt-0.5">คลิกที่การ์ดเพื่อเปิดดูไฟล์ตัวอย่าง Portfolio ฉบับเต็มผ่าน Google Drive</p>
                  </div>
                </div>

                {canManage && (
                  <button
                    type="button"
                    onClick={() => openModal('senior_portfolio')}
                    className="self-start sm:self-center px-4 py-2 rounded-xl bg-[#0f172a] hover:bg-purple-700 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 shrink-0 cursor-pointer active:scale-95"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path></svg>
                    <span>เพิ่มตัวอย่าง Portfolio รุ่นพี่</span>
                  </button>
                )}
              </div>

              {seniorPortfolios.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    {visibleSeniorPortfolios.map((port) => (
                      <motion.div
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.28 }}
                        key={port.id}
                        className="group/port bg-slate-50/70 hover:bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-[0_14px_32px_rgba(126,34,206,0.12)] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col relative"
                      >
                        {canManage && (
                          <ActionButtons
                            onEdit={() => openModal('senior_portfolio', port)}
                            onDelete={() => handleDelete('senior_portfolio', port)}
                            className="top-3 right-3"
                          />
                        )}

                        {/* หน้าปกแฟ้มสะสมผลงาน (สัดส่วน 1080x1350 px -> aspect-[4/5]) */}
                        <a
                          href={port.drive_url}
                          target="_blank"
                          rel="noreferrer"
                          className="block relative w-full aspect-[4/5] bg-gradient-to-br from-purple-100 via-slate-100 to-indigo-100 overflow-hidden"
                        >
                          {port.cover_img_url ? (
                            <img
                              src={port.cover_img_url}
                              alt={`หน้าปก Portfolio ${port.full_name}`}
                              className="w-full h-full object-cover group-hover/port:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-slate-500">
                              <svg className="w-12 h-12 text-purple-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                              <span className="text-xs font-bold text-slate-600">PORTFOLIO</span>
                              <span className="text-[11px] text-slate-400 mt-0.5">{port.full_name}</span>
                            </div>
                          )}

                          {port.admission_year && (
                            <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-slate-900/85 backdrop-blur-md text-white text-[11px] font-extrabold shadow-sm">
                              ปีที่ยื่น {port.admission_year}
                            </span>
                          )}

                          <div className="absolute inset-0 bg-purple-950/40 opacity-0 group-hover/port:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[1px]">
                            <span className="px-4 py-2 rounded-full bg-white text-purple-800 text-xs font-extrabold shadow-lg flex items-center gap-1.5">
                              <span>เปิดดูผลงาน</span>
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                            </span>
                          </div>
                        </a>

                        {/* ข้อมูลรุ่นพี่ */}
                        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-baseline gap-1.5">
                              <h4 className="text-[15px] sm:text-base font-black text-slate-900 leading-snug">
                                {port.full_name}
                              </h4>
                              {port.nickname && (
                                <span className="text-xs font-extrabold text-purple-700 bg-purple-100/80 px-2 py-0.5 rounded-md">
                                  ({port.nickname})
                                </span>
                              )}
                            </div>

                            {port.school && (
                              <p className="text-xs text-slate-600 font-semibold mt-1.5 flex items-start gap-1.5">
                                <svg className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                                <span className="leading-snug">{port.school}</span>
                              </p>
                            )}
                          </div>

                          <a
                            href={port.drive_url}
                            target="_blank"
                            rel="noreferrer"
                            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-bold shadow-xs transition-all"
                          >
                            <span>เปิดดูตัวอย่าง Portfolio</span>
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                          </a>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* ปุ่มกดดูเพิ่มเติม / ย่อรายการ เมื่อมีผลงานมากกว่า 3 ชิ้น */}
                  {hasMoreSeniorPortfolios && (
                    <div className="mt-6 sm:mt-8 pt-5 border-t border-slate-100 flex flex-col items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAllSeniorPortfolios(prev => !prev)}
                        className={`inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer active:scale-95 ${
                          showAllSeniorPortfolios
                            ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 shadow-xs'
                            : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_8px_22px_rgba(124,58,237,0.28)] hover:shadow-[0_10px_26px_rgba(124,58,237,0.36)] hover:-translate-y-0.5'
                        }`}
                      >
                        {showAllSeniorPortfolios ? (
                          <>
                            <span>ย่อรายการตัวอย่างผลงาน</span>
                            <svg className="w-4 h-4 transform rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7"></path></svg>
                          </>
                        ) : (
                          <>
                            <span>ดูตัวอย่างผลงานทั้งหมด (+{remainingSeniorPortfoliosCount} ผลงาน)</span>
                            <svg className="w-4 h-4 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7"></path></svg>
                          </>
                        )}
                      </button>
                      <p className="text-[11px] text-slate-400 font-medium">
                        กำลังแสดง {visibleSeniorPortfolios.length} จากทั้งหมด {seniorPortfolios.length} ผลงาน
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-10 px-4 rounded-2xl bg-slate-50/80 border border-dashed border-slate-200">
                  <p className="text-xs sm:text-sm font-bold text-slate-500">
                    ยังไม่มีตัวอย่างแฟ้มสะสมผลงานจากรุ่นพี่ในระบบ
                  </p>
                  {canManage && (
                    <p className="text-[11px] text-slate-400 mt-1">
                      กดปุ่ม "+ เพิ่มตัวอย่าง Portfolio รุ่นพี่" ด้านบนเพื่อเพิ่มผลงานจาก Google Drive
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* ---------------- 2. สรุปขั้นตอนการสมัคร ---------------- */}
        <motion.div id="section-steps" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`scroll-mt-20 p-5 sm:p-7 md:p-10 mb-8 sm:mb-12 ${bentoGlass}`}>
          <SectionHeaderBlock
            title={pageData.banner_step_title || "สรุปขั้นตอนการสมัครเข้าศึกษา"}
            subtitle={pageData.banner_step_subtitle}
            variant="calendar"
            canManage={canManage}
            onEditBanner={() => openBannerModal('banner_step')}
            addButtonLabel="เพิ่มข้อมูล (ขั้นตอน)"
            onAddClick={() => openModal('step')}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 mt-4">
            {steps.map((step) => {
              const theme = resolveTheme(step.color_theme);
              return (
                <div key={step.id} className={`bg-gradient-to-br ${theme.lightBg} rounded-2xl p-5 border-t-4 ${theme.border} shadow-sm relative group/item hover:shadow-md transition-shadow`}>
                  {canManage && <ActionButtons onEdit={() => openModal('step', step)} onDelete={() => handleDelete('step', step)} className="top-3.5 right-3.5" />}
                  
                  <div className={`flex items-center gap-3 sm:block mb-2.5 sm:mb-0 ${canManage ? 'pr-16 sm:pr-0' : ''}`}>
                    <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full ${theme.bg} text-white flex items-center justify-center font-black text-base sm:text-lg sm:mb-3.5 shadow-sm shrink-0`}>
                      {step.step_number}
                    </div>
                    <h3 className="font-bold text-slate-800 sm:mb-2 text-[15px] sm:text-base leading-snug">{step.title}</h3>
                  </div>
                  <p className="text-[13px] sm:text-sm text-slate-600 leading-relaxed mb-2 break-words">{step.description}</p>
                  
                  {step.sub_list && Array.isArray(step.sub_list) && step.sub_list.length > 0 && (
                    <ul className="text-xs sm:text-[13px] text-slate-500 list-disc pl-4 space-y-1 mt-2">
                      {step.sub_list.map((item, idx) => <li key={idx}>{item}</li>)}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>

          {pageData.footer_note && (
            <div className="mt-6 bg-blue-50 border border-blue-100 rounded-2xl p-4 sm:p-5 text-center shadow-sm relative hover:shadow-md transition-shadow">
              {canManage && <EditButton onClick={() => openModal('footer')} title="แก้ไขหมายเหตุ" className="absolute top-3 right-3" />}
              <p className={`text-xs sm:text-sm font-bold text-blue-800 leading-relaxed ${canManage ? 'pr-10 sm:px-10' : ''}`} dangerouslySetInnerHTML={{ __html: pageData.footer_note }} />
            </div>
          )}
        </motion.div>

        {/* ---------------- 3. ระบบและข้อมูลที่เกี่ยวข้อง + เอกสารใบรายงานผลการตรวจร่างกาย ---------------- */}
        <motion.div id="section-links" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`scroll-mt-20 p-5 sm:p-7 md:p-10 mb-8 sm:mb-12 ${bentoGlass}`}>
          <SectionHeaderBlock
            title={pageData.banner_link_title || "ระบบและข้อมูลที่เกี่ยวข้อง"}
            subtitle={pageData.banner_link_subtitle}
            variant="website"
            canManage={canManage}
            onEditBanner={() => openBannerModal('banner_link')}
            addButtonLabel="เพิ่มข้อมูล (ลิงก์)"
            onAddClick={() => openModal('link')}
          />
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-4">
            {links.map((link) => {
              const theme = resolveTheme(link.color_classes);
              return (
                <div key={link.id} className="relative block h-full">
                  {canManage && <ActionButtons onEdit={() => openModal('link', link)} onDelete={() => handleDelete('link', link)} className="top-2.5 right-2.5" />}
                  <a 
                    href={link.url} 
                    target="_blank" 
                    rel="noreferrer"
                    className={`group/link relative overflow-hidden bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all hover:-translate-y-1 flex items-center gap-3.5 h-full ${canManage ? 'pt-11' : ''}`}
                  >
                    <div className={`w-11 h-11 rounded-xl ${theme.bg} text-white flex items-center justify-center shrink-0 shadow-inner group-hover/link:scale-110 transition-transform`}>
                      {getIconSvg(link.icon_path, "w-5 h-5 text-white")}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-bold text-slate-800 text-[13.5px] sm:text-[13px] leading-snug transition-colors break-words group-hover/link:${theme.text}`}>{link.title}</h3>
                    </div>
                  </a>
                </div>
              );
            })}
          </div>

          {/* 📄 ช่องแสดงเอกสาร ใบรายงานผลการตรวจร่างกายผู้สมัครเข้าศึกษาต่อ (PDF Download) */}
          <div className="mt-6 sm:mt-8 pt-6 border-t border-slate-100">
            <div className="relative rounded-2xl sm:rounded-3xl bg-gradient-to-r from-rose-50/90 via-white to-amber-50/80 border border-rose-200/80 p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              {canManage && (
                <EditButton
                  onClick={() => openModal('medical_doc')}
                  title="แก้ไขลิงก์เอกสารใบตรวจร่างกาย"
                  className="absolute top-3 right-3"
                />
              )}

              <div className={`flex items-start sm:items-center gap-3.5 sm:gap-4 ${canManage ? 'pr-10 sm:pr-0' : ''}`}>
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 text-white flex flex-col items-center justify-center shrink-0 shadow-[0_6px_18px_rgba(244,63,94,0.28)]">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                  <span className="text-[9px] font-black tracking-wider mt-0.5">PDF</span>
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-extrabold tracking-wide">
                      เอกสารประกอบการรายงานตัว
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base md:text-lg font-black text-slate-900 leading-snug">
                    {medicalDocTitle}
                  </h3>
                  <p className="text-xs text-slate-600 font-medium mt-1 leading-relaxed max-w-2xl">
                    {medicalDocDesc}
                  </p>
                </div>
              </div>

              <a
                href={medicalDocUrl}
                target="_blank"
                rel="noreferrer"
                download="Medical_certificate-n.pdf"
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-full bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all shrink-0 ${canManage ? 'sm:mr-9' : ''}`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                <span>ดาวน์โหลดเอกสาร (PDF)</span>
              </a>
            </div>
          </div>
        </motion.div>

        {/* ---------------- 4. ข้อมูลติดต่อ ---------------- */}
        <motion.div id="section-contact" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`scroll-mt-20 p-5 sm:p-7 md:p-10 mb-6 ${bentoGlass}`}>
          <SectionHeaderBlock
            title={pageData.banner_contact_title || "ติดต่อสอบถามข้อมูล"}
            subtitle={pageData.banner_contact_subtitle}
            variant="website"
            canManage={canManage}
            onEditBanner={() => openBannerModal('banner_contact')}
            extraRightButton={
              <button
                type="button"
                onClick={() => openModal('contact')}
                className="px-3.5 py-1.5 bg-[#0f172a] text-white rounded-xl text-xs font-bold shadow-sm hover:bg-purple-700 transition-colors flex items-center gap-1.5 whitespace-nowrap active:scale-95 cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                แก้ไขข้อมูลติดต่อ
              </button>
            }
          />

          <div className="relative rounded-2xl sm:rounded-3xl p-1 sm:p-2 md:p-3">
            <div className="flex flex-col md:flex-row gap-6 sm:gap-8 items-stretch md:items-start justify-between relative z-10">
              <div className="flex-1 text-left w-full">
                <h3 className="text-[15px] sm:text-[17px] font-extrabold text-[#1e293b] mb-3.5">{pageData.contact_office}</h3>
                <div className="space-y-3 text-slate-600 text-[13px] sm:text-sm font-medium">
                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-[#ff4757] shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                    <p className="max-w-sm whitespace-pre-line leading-relaxed">{pageData.contact_address}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-[#ff4757] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                    <p>{pageData.contact_phone}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-[#ff4757] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
                    <p>{pageData.contact_fax}</p>
                  </div>
                </div>
              </div>

              <div className="w-full md:w-auto flex-shrink-0">
                <a href={pageData.contact_fb_url} target="_blank" rel="noreferrer" className="flex flex-row sm:flex-col items-center justify-center gap-4 sm:gap-2 bg-[#eef4ff] border border-blue-100 hover:shadow-md px-5 sm:px-8 py-4 sm:py-6 rounded-2xl transition-all text-left sm:text-center w-full md:w-64 h-full">
                  <svg className="w-10 h-10 sm:w-12 sm:h-12 text-[#1877F2] shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                  <div className="min-w-0">
                    <p className="font-black text-slate-800 text-sm sm:text-[15px]">{pageData.contact_fb_name}</p>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">{pageData.contact_fb_subtitle || 'กลุ่มงานรับเข้าศึกษา มจพ.'}</p>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ========================================================= */}
      {/* 🔒 5. Modals (สำหรับแก้ไข/เพิ่มข้อมูล) */}
      {/* ========================================================= */}
      <AnimatePresence>
        {canManage && showModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
            
            <motion.form onSubmit={handleSave} initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="relative z-10 bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-6 md:p-8 shadow-2xl border border-slate-100 flex flex-col">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3 sm:pb-4 mb-4 shrink-0 gap-2">
                <h3 className="text-base sm:text-xl font-extrabold text-slate-900">
                  {modalType === 'status_badge' && '🟢 แก้ไขแถบสถานะการรับสมัคร'}
                  {modalType === 'countdown' && (editingItem ? '✏️ แก้ไขการ์ดแจ้งเตือน (DAYS LEFT)' : '🔔 เพิ่มการ์ดแจ้งเตือนโครงการที่เปิดรับสมัคร')}
                  {modalType === 'chat_channel' && '💬 แก้ไขการ์ดช่องทางการพูดคุยการรับสมัคร'}
                  {modalType === 'portfolio_guide' && '📁 แก้ไขแนวทางการจัดทำแฟ้มสะสมผลงาน'}
                  {modalType === 'portfolio_share' && '🤝 แก้ไขช่องรุ่นพี่แบ่งปัน Portfolio'}
                  {modalType === 'senior_portfolio' && (editingItem ? '✏️ แก้ไขตัวอย่าง Portfolio รุ่นพี่' : '✨ เพิ่มตัวอย่าง Portfolio รุ่นพี่')}
                  {modalType === 'medical_doc' && '📄 แก้ไขเอกสารใบรายงานผลการตรวจร่างกาย'}
                  {modalType === 'banner' && '✏️ แก้ไขข้อความป้ายแบนเนอร์'}
                  {modalType === 'header' && '✏️ แก้ไขข้อความส่วนหัวเว็บ'}
                  {modalType === 'poster' && '🖼️ แก้ไขรูปภาพและปุ่มสมัคร'}
                  {modalType === 'bme_card' && (editingItem ? '✏️ แก้ไขการ์ดข้อมูล' : '✨ เพิ่มการ์ดข้อมูลใหม่')}
                  {modalType === 'fee' && '✏️ แก้ไขค่าธรรมเนียมการศึกษา'}
                  {modalType === 'footer' && '✏️ แก้ไขหมายเหตุท้ายขั้นตอน'}
                  {modalType === 'contact' && '✏️ แก้ไขข้อมูลติดต่อ'}
                  {modalType === 'qual_list' && '📋 จัดการคุณสมบัติผู้สมัคร'}
                  {modalType === 'tcas_list' && '📋 จัดการรอบ TCAS'}
                  {modalType === 'step' && (editingItem ? '✏️ แก้ไขขั้นตอน' : '✨ เพิ่มขั้นตอน')}
                  {modalType === 'link' && (editingItem ? '✏️ แก้ไขลิงก์' : '✨ เพิ่มลิงก์')}
                  {modalType === 'quota' && (editingItem ? '✏️ แก้ไขโครงการ/โควตา' : '✨ เพิ่มโครงการ/โควตาใหม่')}
                </h3>
                <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg sm:text-xl bg-slate-50 hover:bg-slate-100 w-8 h-8 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer">✕</button>
              </div>

              <div className="space-y-4 overflow-y-auto p-1 flex-1">

                {/* Modal: เพิ่ม/แก้ไข การ์ดแจ้งเตือนโครงการที่กำลังเปิดรับสมัคร (DAYS LEFT) */}
                {modalType === 'countdown' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-slate-800">แสดงการ์ดแจ้งเตือนนี้บนหน้าเว็บ</p>
                        <p className="text-[11px] text-slate-500">ระบบจะคำนวณจำนวนวันที่เหลือ (DAYS LEFT) ให้อัตโนมัติจากวันปิดรับสมัคร</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={formData.is_active ?? true}
                          onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">ป้ายรอบการรับสมัคร (ไม่บังคับ)</label>
                        <input
                          value={formData.round_badge || ''}
                          onChange={e => setFormData({ ...formData, round_badge: e.target.value })}
                          placeholder="เช่น รอบที่ 1 Portfolio"
                          className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ลำดับแสดงผล</label>
                        <input
                          type="number"
                          value={formData.order_num || 1}
                          onChange={e => setFormData({ ...formData, order_num: e.target.value })}
                          className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อโครงการที่กำลังเปิดรับสมัคร *</label>
                      <textarea
                        required
                        rows="2"
                        value={formData.title || ''}
                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                        placeholder="เช่น เปิดรับสมัครโครงการ&#10;โควตากีฬา/วัฒนธรรม"
                        className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold whitespace-pre-line"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">วันและเวลาปิดรับสมัคร (ใช้คำนวณ DAYS LEFT) *</label>
                        <input
                          required
                          type="datetime-local"
                          value={formData.target_date_local || ''}
                          onChange={e => setFormData({ ...formData, target_date_local: e.target.value })}
                          className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ข้อความช่วงวันที่รับสมัคร *</label>
                        <input
                          required
                          value={formData.date_range_text || ''}
                          onChange={e => setFormData({ ...formData, date_range_text: e.target.value })}
                          placeholder="เช่น 10 ตุลาคม 2569 - 20 มกราคม 2570"
                          className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">รายละเอียดเพิ่มเติม (ไม่บังคับ)</label>
                      <input
                        value={formData.subtitle || ''}
                        onChange={e => setFormData({ ...formData, subtitle: e.target.value })}
                        placeholder="เช่น สมัครผ่านระบบรับสมัครกลาง มจพ."
                        className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">เลือกโทนสีการ์ดแจ้งเตือน</label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {Object.entries(ALERT_DAYS_LEFT_THEMES).map(([key, th]) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setFormData({ ...formData, color_theme: key })}
                            className={`p-2.5 rounded-xl text-xs font-bold border text-left flex items-center gap-2 transition-all cursor-pointer ${
                              (formData.color_theme || 'pink-purple') === key
                                ? 'border-purple-600 bg-purple-50 text-purple-900 shadow-xs'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${th.calHeader}`} />
                            <span className="truncate">{th.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border border-slate-200 p-4 rounded-2xl bg-slate-50">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">ข้อความปุ่ม (ไม่บังคับ)</label>
                        <input
                          value={formData.btn_text || ''}
                          onChange={e => setFormData({ ...formData, btn_text: e.target.value })}
                          placeholder="เช่น สมัครโครงการนี้"
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">ลิงก์สมัครหรือรายละเอียดโครงการ (เว้นว่างได้)</label>
                        <input
                          type="url"
                          value={formData.btn_url || ''}
                          onChange={e => setFormData({ ...formData, btn_url: e.target.value })}
                          placeholder="https://www.admission.kmutnb.ac.th/..."
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Modal: แก้ไขการ์ดช่องทางการพูดคุยการรับสมัคร (รองรับกราฟิก 1080x1350 + คำอธิบาย) */}
                {modalType === 'chat_channel' && (
                  <div className="space-y-4">
                    <div className="border border-slate-200 p-4 rounded-2xl bg-slate-50">
                      <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                        <label className="block text-xs font-bold text-slate-700">อัปโหลดไฟล์รูปกราฟิก / QR Code</label>
                        <span className="text-[11px] font-bold text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-md">
                          ขนาดแนะนำ 1080 × 1350 px (4:5)
                        </span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, 'chat_img_url')}
                        disabled={isUploading}
                        className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-purple-100 file:text-purple-700 hover:file:bg-purple-200 transition-colors mt-1 cursor-pointer"
                      />
                      {isUploading && <p className="text-xs font-bold text-purple-600 mt-2 animate-pulse">กำลังอัปโหลดรูปกราฟิก...</p>}
                      <input
                        value={formData.chat_img_url || ''}
                        onChange={e => setFormData({ ...formData, chat_img_url: e.target.value })}
                        placeholder="หรือวาง URL รูปภาพโดยตรง (https://...)"
                        className="w-full p-2.5 mt-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                      />
                      {formData.chat_img_url && (
                        <div className="mt-3 flex justify-center">
                          <img
                            src={formData.chat_img_url}
                            alt="Preview 1080x1350"
                            className="w-36 aspect-[4/5] object-cover rounded-xl border border-slate-200 shadow-sm"
                          />
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">หัวข้อช่องทางการพูดคุย *</label>
                      <textarea
                        required
                        rows="2"
                        value={formData.chat_title || ''}
                        onChange={e => setFormData({ ...formData, chat_title: e.target.value })}
                        placeholder="เช่น ช่องทางการพูดคุย&#10;การรับสมัคร&#10;LINE OPENCHAT"
                        className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold whitespace-pre-line"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อกลุ่ม / รหัสกลุ่ม (บรรทัดเน้น)</label>
                      <input
                        value={formData.chat_subtitle || ''}
                        onChange={e => setFormData({ ...formData, chat_subtitle: e.target.value })}
                        placeholder="เช่น BME.KMUTNB TCAS70"
                        className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">คำอธิบายเพิ่มเติม</label>
                      <textarea
                        rows="3"
                        value={formData.chat_desc || ''}
                        onChange={e => setFormData({ ...formData, chat_desc: e.target.value })}
                        placeholder="กรอกรายละเอียดคำอธิบายการเข้าร่วมกลุ่มพูดคุย..."
                        className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm whitespace-pre-line"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border border-slate-200 p-4 rounded-2xl bg-slate-50">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">ข้อความปุ่ม (ไม่บังคับ)</label>
                        <input
                          value={formData.chat_btn_text || ''}
                          onChange={e => setFormData({ ...formData, chat_btn_text: e.target.value })}
                          placeholder="เช่น เข้าร่วม LINE OpenChat"
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">ลิงก์เข้าร่วมกลุ่ม (เว้นว่างได้หากสแกน QR Code อย่างเดียว)</label>
                        <input
                          type="url"
                          value={formData.chat_btn_url || ''}
                          onChange={e => setFormData({ ...formData, chat_btn_url: e.target.value })}
                          placeholder="https://line.me/ti/g2/..."
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Modal: ช่องรุ่นพี่แบ่งปัน Portfolio */}
                {modalType === 'portfolio_share' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">หัวข้อส่วนแบ่งปัน Portfolio *</label>
                      <input
                        required
                        value={formData.portfolio_share_title || ''}
                        onChange={e => setFormData({ ...formData, portfolio_share_title: e.target.value })}
                        className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                        placeholder="เช่น ร่วมแบ่งปันแฟ้มสะสมผลงาน (Portfolio) เพื่อเป็นแนวทางให้น้องๆ"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">คำอธิบายรายละเอียด</label>
                      <textarea
                        rows="4"
                        value={formData.portfolio_share_desc || ''}
                        onChange={e => setFormData({ ...formData, portfolio_share_desc: e.target.value })}
                        className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm whitespace-pre-line"
                        placeholder="กรอกข้อความเชิญชวนหรือช่องทางติดต่อส่งไฟล์..."
                      />
                    </div>

                    <div className="border border-slate-200 p-4 rounded-2xl bg-slate-50">
                      <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                        <label className="block text-xs font-bold text-slate-700">ไฟล์รูปภาพกราฟิก</label>
                        <span className="text-[11px] font-bold text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-md">
                          ขนาดแนะนำ 1080 × 1350 px (4:5)
                        </span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, 'portfolio_share_img')}
                        disabled={isUploading}
                        className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-purple-100 file:text-purple-700 hover:file:bg-purple-200 transition-colors mt-1 cursor-pointer"
                      />
                      {isUploading && <p className="text-xs font-bold text-purple-600 mt-2 animate-pulse">กำลังอัปโหลดรูปภาพ...</p>}
                      <input
                        value={formData.portfolio_share_img || ''}
                        onChange={e => setFormData({ ...formData, portfolio_share_img: e.target.value })}
                        placeholder="หรือวาง URL รูปภาพโดยตรง (https://...)"
                        className="w-full p-2.5 mt-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                      />
                      {formData.portfolio_share_img && (
                        <div className="mt-3 flex justify-center">
                          <img
                            src={formData.portfolio_share_img}
                            alt="Preview 1080x1350"
                            className="w-36 aspect-[4/5] object-cover rounded-xl border border-slate-200 shadow-sm"
                          />
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border border-slate-200 p-4 rounded-2xl bg-slate-50">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">ข้อความปุ่ม (ไม่บังคับ)</label>
                        <input
                          value={formData.portfolio_share_btn_text || ''}
                          onChange={e => setFormData({ ...formData, portfolio_share_btn_text: e.target.value })}
                          placeholder="เช่น ส่งไฟล์ Portfolio"
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">ลิงก์ฟอร์มส่งผลงาน / ช่องทางติดต่อ (เว้นว่างได้)</label>
                        <input
                          type="url"
                          value={formData.portfolio_share_btn_url || ''}
                          onChange={e => setFormData({ ...formData, portfolio_share_btn_url: e.target.value })}
                          placeholder="https://forms.gle/..."
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Modal: เพิ่ม/แก้ไข ตัวอย่าง Portfolio รุ่นพี่ (Google Drive) */}
                {modalType === 'senior_portfolio' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อ-นามสกุล รุ่นพี่ *</label>
                        <input
                          required
                          value={formData.full_name || ''}
                          onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                          placeholder="เช่น นายปุญญพัฒน์ หล่าบุตรศรี"
                          className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อเล่น *</label>
                        <input
                          required
                          value={formData.nickname || ''}
                          onChange={e => setFormData({ ...formData, nickname: e.target.value })}
                          placeholder="เช่น พี่..."
                          className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">โรงเรียนเดิม *</label>
                        <input
                          required
                          value={formData.school || ''}
                          onChange={e => setFormData({ ...formData, school: e.target.value })}
                          placeholder="เช่น โรงเรียน..."
                          className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ปีที่ยื่นเข้าศึกษา *</label>
                        <input
                          required
                          value={formData.admission_year || ''}
                          onChange={e => setFormData({ ...formData, admission_year: e.target.value })}
                          placeholder="เช่น 2569"
                          className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div className="sm:col-span-3">
                        <label className="block text-xs font-bold text-slate-700 mb-1">ลิงก์ Google Drive เปิดดูผลงาน *</label>
                        <input
                          required
                          type="url"
                          value={formData.drive_url || ''}
                          onChange={e => setFormData({ ...formData, drive_url: e.target.value })}
                          placeholder="https://drive.google.com/file/d/..."
                          className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ลำดับแสดงผล</label>
                        <input
                          type="number"
                          value={formData.order_num || 1}
                          onChange={e => setFormData({ ...formData, order_num: e.target.value })}
                          className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                        />
                      </div>
                    </div>

                    {/* แนบไฟล์รูปหน้าปกแฟ้ม (ขนาด 1080x1350 px) */}
                    <div className="border border-slate-200 p-4 rounded-2xl bg-slate-50">
                      <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                        <label className="block text-xs font-bold text-slate-700">แนบไฟล์รูปหน้าปกแฟ้มสะสมผลงาน</label>
                        <span className="text-[11px] font-bold text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-md">
                          ขนาดแนะนำ 1080 × 1350 px (4:5)
                        </span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, 'cover_img_url')}
                        disabled={isUploading}
                        className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-purple-100 file:text-purple-700 hover:file:bg-purple-200 transition-colors mt-1 cursor-pointer"
                      />
                      {isUploading && <p className="text-xs font-bold text-purple-600 mt-2 animate-pulse">กำลังอัปโหลดรูปหน้าปก...</p>}
                      <input
                        value={formData.cover_img_url || ''}
                        onChange={e => setFormData({ ...formData, cover_img_url: e.target.value })}
                        placeholder="หรือวาง URL รูปหน้าปกโดยตรง (https://...)"
                        className="w-full p-2.5 mt-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                      />
                      {formData.cover_img_url && (
                        <div className="mt-3 flex justify-center">
                          <img
                            src={formData.cover_img_url}
                            alt="Cover Preview"
                            className="w-36 aspect-[4/5] object-cover rounded-xl border border-slate-200 shadow-sm"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Modal: แก้ไขเอกสารใบรายงานผลการตรวจร่างกาย */}
                {modalType === 'medical_doc' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อเอกสาร *</label>
                      <input
                        required
                        value={formData.medical_doc_title || ''}
                        onChange={e => setFormData({ ...formData, medical_doc_title: e.target.value })}
                        className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">คำอธิบายเอกสาร</label>
                      <textarea
                        rows="3"
                        value={formData.medical_doc_desc || ''}
                        onChange={e => setFormData({ ...formData, medical_doc_desc: e.target.value })}
                        className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ลิงก์ดาวน์โหลดไฟล์ PDF *</label>
                      <input
                        required
                        type="url"
                        value={formData.medical_doc_url || ''}
                        onChange={e => setFormData({ ...formData, medical_doc_url: e.target.value })}
                        className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                  </div>
                )}

                {/* Modal: Live Status Badge */}
                {modalType === 'status_badge' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3 p-3.5 sm:p-4 bg-slate-50 rounded-2xl border border-slate-200">
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-slate-800">แสดงแถบประกาศสถานะด้านบนสุด</p>
                        <p className="text-[11px] sm:text-xs text-slate-500">เปิดหรือปิดการมองเห็นสำหรับผู้เข้าชมทั่วไป</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer shrink-0">
                        <input type="checkbox" checked={formData.status_active ?? true} onChange={e => setFormData({...formData, status_active: e.target.checked})} className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                      </label>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-2">สีสถานะ</label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {[
                          { value: 'emerald', label: '🟢 เขียว (เปิดรับ)' },
                          { value: 'amber', label: '🟡 เหลือง (ใกล้ปิด/รอประกาศ)' },
                          { value: 'rose', label: '🔴 แดง (ปิดรับสมัคร)' }
                        ].map(opt => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setFormData({...formData, status_color: opt.value})}
                            className={`p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${formData.status_color === opt.value ? 'border-purple-600 bg-purple-50 text-purple-800 shadow-sm' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">ข้อความสถานะ</label>
                      <input required value={formData.status_text || ''} onChange={e=>setFormData({...formData, status_text: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" placeholder="เช่น กำลังเปิดรับสมัคร: รอบที่ 1 Portfolio" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">ข้อความปุ่มลัด</label>
                        <input value={formData.status_btn_text || ''} onChange={e=>setFormData({...formData, status_btn_text: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" placeholder="เช่น สมัครเลย" />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">ลิงก์ปุ่มลัด (เว้นว่างได้หากไม่แสดงปุ่ม)</label>
                        <input type="url" value={formData.status_btn_url || ''} onChange={e=>setFormData({...formData, status_btn_url: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" placeholder="https://www.admission.kmutnb.ac.th/apply/round" />
                      </div>
                    </div>
                  </div>
                )}

                {/* Modal: Portfolio Guidelines */}
                {modalType === 'portfolio_guide' && (
                  <div className="space-y-5">
                    <div>
                      <p className="text-xs font-bold text-slate-700 mb-2">รายละเอียดที่แนะนำว่าควรมีในเล่ม (เพิ่ม/แก้ไข/ลบรายการ)</p>
                      <div className="space-y-2.5">
                        {formData.items?.map((item, index) => (
                          <div key={index} className="flex gap-2 items-center">
                            <span className="font-bold text-purple-600 w-6 text-sm text-center shrink-0">{index + 1}.</span>
                            <input
                              className="flex-1 min-w-0 p-2.5 bg-white border border-slate-200 rounded-xl text-sm"
                              value={item.text || ''}
                              onChange={(e) => handleListItemChange(index, 'text', e.target.value)}
                              placeholder="กรอกรายการแนะนำใน Portfolio..."
                            />
                            <button type="button" onClick={() => removeListItem(index)} className="p-2.5 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-colors shrink-0 cursor-pointer">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                            </button>
                          </div>
                        ))}
                      </div>
                      <button type="button" onClick={() => addListItem({ text: '' })} className="mt-3 text-xs font-bold text-purple-700 bg-purple-50 px-4 py-2.5 rounded-xl w-full hover:bg-purple-100 transition-colors cursor-pointer">
                        + เพิ่มรายการแนะนำใหม่
                      </button>
                    </div>

                    <div className="bg-amber-50/80 p-3.5 sm:p-4 rounded-2xl border border-amber-200/80 space-y-2">
                      <label className="block text-xs font-bold text-amber-900">การเรียงลำดับผลงานและเกียรติบัตร</label>
                      <input
                        value={formData.portfolio_sort_order || ''}
                        onChange={e => setFormData({...formData, portfolio_sort_order: e.target.value})}
                        className="w-full p-3 bg-white border border-amber-200 rounded-xl text-sm"
                      />
                    </div>

                    <div className="bg-rose-50/80 p-3.5 sm:p-4 rounded-2xl border border-rose-200/80 space-y-2">
                      <label className="block text-xs font-bold text-rose-900">ข้อมูลสาขาวิชาและสังกัดที่ถูกต้อง</label>
                      <textarea
                        rows="2"
                        value={formData.portfolio_hierarchy || ''}
                        onChange={e => setFormData({...formData, portfolio_hierarchy: e.target.value})}
                        className="w-full p-3 bg-white border border-rose-200 rounded-xl text-sm"
                      />
                    </div>
                  </div>
                )}
                
                {modalType === 'banner' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">หัวข้อบนแบนเนอร์</label>
                      <input required value={formData[`${editBannerField}_title`] || ''} onChange={e=>setFormData({...formData, [`${editBannerField}_title`]: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">คำอธิบายใต้แบนเนอร์ (ไม่บังคับ)</label>
                      <input value={formData[`${editBannerField}_subtitle`] || ''} onChange={e=>setFormData({...formData, [`${editBannerField}_subtitle`]: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm" placeholder="เว้นว่างไว้ได้หากไม่ต้องการแสดง" />
                    </div>
                  </div>
                )}

                {modalType === 'header' && (
                  <div className="space-y-4">
                    <div><label className="block text-[11px] font-bold text-slate-600 mb-1">หัวข้อหลัก</label><input required value={formData.header_title || ''} onChange={e=>setFormData({...formData, header_title: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" /></div>
                    <div><label className="block text-[11px] font-bold text-slate-700 mb-1">คำอธิบายย่อย</label><textarea required rows="4" value={formData.header_subtitle || ''} onChange={e=>setFormData({...formData, header_subtitle: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm whitespace-pre-line" /></div>
                  </div>
                )}

                {modalType === 'poster' && (
                  <div className="space-y-4">
                    <div className="border border-slate-200 p-4 rounded-xl bg-slate-50">
                      <div className="flex flex-wrap justify-between items-end gap-2 mb-2">
                        <label className="block text-[11px] font-bold text-slate-700">อัปโหลดโปสเตอร์รับสมัคร</label>
                        <span className="text-[10px] font-medium text-slate-500 bg-white px-2 py-1 rounded-md border border-slate-200 shadow-sm flex items-center gap-1">
                          <span className="text-amber-500 text-[12px] leading-none">💡</span> แนะนำสัดส่วน 16:9
                        </span>
                      </div>
                      <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'graphic_img_url')} disabled={isUploading} className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-colors mt-2" />
                      {isUploading && <p className="text-sm font-bold text-purple-600 mt-2 animate-pulse">กำลังอัปโหลดรูปภาพ...</p>}
                      <p className="text-[11px] font-bold text-slate-400 mt-3 mb-1">หรือวาง URL รูปภาพโดยตรง:</p>
                      <input value={formData.graphic_img_url || ''} onChange={e=>setFormData({...formData, graphic_img_url: e.target.value})} placeholder="https://..." className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border border-slate-200 p-4 rounded-xl bg-slate-50">
                       <div className="md:col-span-2">
                         <label className="block text-[11px] font-bold text-slate-700 mb-1">ข้อความบนปุ่มกด</label>
                         <input required value={formData.graphic_btn_text || ''} onChange={e=>setFormData({...formData, graphic_btn_text: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" placeholder="เข้าสู่เว็บไซต์รับสมัครนักศึกษา..." />
                       </div>
                       <div className="md:col-span-2">
                         <label className="block text-[11px] font-bold text-slate-700 mb-1">ลิงก์ปลายทางเมื่อคลิกปุ่ม</label>
                         <input required type="url" value={formData.graphic_btn_url || ''} onChange={e=>setFormData({...formData, graphic_btn_url: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" placeholder="https://..." />
                       </div>
                    </div>
                  </div>
                )}

                {modalType === 'bme_card' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="block text-[11px] font-bold text-slate-700 mb-1">ลำดับการแสดงผล</label><input type="number" required value={formData.order_num || 1} onChange={e=>setFormData({...formData, order_num: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" /></div>
                    <div className="md:col-span-2"><label className="block text-[11px] font-bold text-slate-700 mb-1">หัวข้อการ์ด</label><input required value={formData.title || ''} onChange={e=>setFormData({...formData, title: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" /></div>
                    <div className="md:col-span-2"><label className="block text-[11px] font-bold text-slate-700 mb-1">คำอธิบาย</label><textarea rows="3" required value={formData.description || ''} onChange={e=>setFormData({...formData, description: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm whitespace-pre-line" /></div>
                    <div className="md:col-span-2"><label className="block text-[11px] font-bold text-slate-700 mb-1">ลิงก์ที่เกี่ยวข้อง (ไม่บังคับ)</label><input type="url" value={formData.link_url || ''} onChange={e=>setFormData({...formData, link_url: e.target.value})} placeholder="https://..." className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" /></div>
                    
                    <div className="md:col-span-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <label className="block text-[11px] font-bold text-slate-700 mb-3">ธีมสี (คลิกเพื่อเลือก)</label>
                      <ThemeSelector selectedTheme={formData.color_theme || 'blue-solid'} onSelect={(theme) => setFormData({...formData, color_theme: theme})} />
                    </div>
                    <div className="md:col-span-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <label className="block text-[11px] font-bold text-slate-700 mb-3">ไอคอนแสดงผล (คลิกเพื่อเลือก)</label>
                      <IconSelector selectedIcon={formData.icon_path || 'clipboard'} onSelect={(icon) => setFormData({...formData, icon_path: icon})} />
                    </div>
                  </div>
                )}

                {modalType === 'fee' && (
                  <div className="grid grid-cols-1 gap-4">
                    <div><label className="block text-[11px] font-bold text-slate-600 mb-1">ค่าธรรมเนียม (ตัวเลข)</label><input type="number" value={formData.tuition_fee || 0} onChange={e=>setFormData({...formData, tuition_fee: Number(e.target.value)})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold" /></div>
                    <div><label className="block text-[11px] font-bold text-slate-600 mb-1">ระยะเวลา (เช่น ต่อภาคการศึกษา)</label><input value={formData.tuition_period || ''} onChange={e=>setFormData({...formData, tuition_period: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" /></div>
                  </div>
                )}

                {modalType === 'footer' && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">ข้อความหมายเหตุ</label>
                    <textarea rows="3" value={formData.footer_note || ''} onChange={e=>setFormData({...formData, footer_note: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" />
                  </div>
                )}

                {modalType === 'contact' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2"><label className="text-xs font-bold text-slate-600">ชื่อหน่วยงานติดต่อ</label><input value={formData.contact_office || ''} onChange={e=>setFormData({...formData, contact_office: e.target.value})} className="w-full mt-1 p-3 border rounded-xl text-sm" /></div>
                    <div className="md:col-span-2"><label className="text-xs font-bold text-slate-600">ที่อยู่</label><textarea rows="2" value={formData.contact_address || ''} onChange={e=>setFormData({...formData, contact_address: e.target.value})} className="w-full mt-1 p-3 border rounded-xl whitespace-pre-line text-sm" /></div>
                    <div><label className="text-xs font-bold text-slate-600">เบอร์โทร</label><input value={formData.contact_phone || ''} onChange={e=>setFormData({...formData, contact_phone: e.target.value})} className="w-full mt-1 p-3 border rounded-xl text-sm" /></div>
                    <div><label className="text-xs font-bold text-slate-600">โทรสาร (แฟกซ์)</label><input value={formData.contact_fax || ''} onChange={e=>setFormData({...formData, contact_fax: e.target.value})} className="w-full mt-1 p-3 border rounded-xl text-sm" /></div>
                    <div className="md:col-span-2"><label className="text-xs font-bold text-slate-600">Facebook URL</label><input value={formData.contact_fb_url || ''} onChange={e=>setFormData({...formData, contact_fb_url: e.target.value})} className="w-full mt-1 p-3 border rounded-xl text-sm" /></div>
                    <div><label className="text-xs font-bold text-slate-600">ชื่อเพจ Facebook</label><input value={formData.contact_fb_name || ''} onChange={e=>setFormData({...formData, contact_fb_name: e.target.value})} className="w-full mt-1 p-3 border rounded-xl text-sm" /></div>
                    <div><label className="text-xs font-bold text-slate-600">คำอธิบายเพจ Facebook</label><input value={formData.contact_fb_subtitle || ''} onChange={e=>setFormData({...formData, contact_fb_subtitle: e.target.value})} className="w-full mt-1 p-3 border rounded-xl text-sm" placeholder="เช่น กลุ่มงานรับเข้าศึกษา มจพ." /></div>
                  </div>
                )}

                {modalType === 'qual_list' && (
                  <div className="space-y-3">
                    <p className="text-[11px] text-slate-500 mb-2">เพิ่ม/แก้ไข/ลบ รายการคุณสมบัติ</p>
                    {formData.items?.map((item, index) => (
                      <div key={index} className="flex gap-2 items-start">
                        <span className="mt-3 font-bold text-slate-400 w-5 text-sm shrink-0">{index + 1}.</span>
                        <input className="flex-1 min-w-0 p-3 bg-white border border-slate-200 rounded-xl text-sm" value={item.text || ''} onChange={(e) => handleListItemChange(index, 'text', e.target.value)} placeholder="กรอกข้อความคุณสมบัติ..." />
                        <button type="button" onClick={() => removeListItem(index)} className="p-3 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-colors shrink-0 cursor-pointer">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                      </div>
                    ))}
                    <button type="button" onClick={() => addListItem({ text: '' })} className="mt-4 text-sm font-bold text-blue-600 bg-blue-50 px-4 py-3 rounded-xl w-full hover:bg-blue-100 transition-colors cursor-pointer">
                      + เพิ่มคุณสมบัติใหม่
                    </button>
                  </div>
                )}

                {modalType === 'tcas_list' && (
                  <div className="space-y-4">
                    <p className="text-[11px] text-slate-500 mb-2">เพิ่ม/แก้ไข/ลบ รอบการรับสมัคร</p>
                    {formData.items?.map((item, index) => (
                      <div key={index} className="flex flex-col gap-2 p-3.5 sm:p-4 bg-slate-50 rounded-xl border border-slate-200 relative group">
                        <button type="button" onClick={() => removeListItem(index)} className="absolute top-3.5 right-3.5 text-rose-400 hover:text-rose-600 bg-white p-1 rounded-md shadow-sm cursor-pointer">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                        <div className="flex items-center gap-2 w-full pr-8">
                          <span className="font-bold text-slate-400 text-sm shrink-0">{index + 1}.</span>
                          <input className="flex-1 min-w-0 p-2.5 sm:p-3 bg-white border border-slate-200 rounded-lg text-sm font-bold" value={item.round_name || ''} onChange={(e) => handleListItemChange(index, 'round_name', e.target.value)} placeholder="ชื่อรอบ (เช่น รอบ 1:)" />
                        </div>
                        <div className="pl-5 sm:pl-6 w-full">
                          <input className="w-full p-2.5 sm:p-3 bg-white border border-slate-200 rounded-lg text-sm" value={item.description || ''} onChange={(e) => handleListItemChange(index, 'description', e.target.value)} placeholder="คำอธิบาย (เช่น Portfolio)" />
                        </div>
                      </div>
                    ))}
                    <button type="button" onClick={() => addListItem({ round_name: '', description: '' })} className="mt-4 text-sm font-bold text-purple-600 bg-purple-50 px-4 py-3 rounded-xl w-full hover:bg-purple-100 transition-colors cursor-pointer">
                      + เพิ่มรอบ TCAS ใหม่
                    </button>
                  </div>
                )}

                {modalType === 'step' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="block text-[11px] font-bold text-slate-700 mb-1">เลขขั้นตอน</label><input type="number" required value={formData.step_number || 1} onChange={e=>setFormData({...formData, step_number: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" /></div>
                    <div className="md:col-span-2"><label className="block text-[11px] font-bold text-slate-700 mb-1">หัวข้อขั้นตอน</label><input required value={formData.title || ''} onChange={e=>setFormData({...formData, title: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" /></div>
                    <div className="md:col-span-2"><label className="block text-[11px] font-bold text-slate-700 mb-1">คำอธิบาย</label><textarea required rows="2" value={formData.description || ''} onChange={e=>setFormData({...formData, description: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" /></div>
                    <div className="md:col-span-2"><label className="block text-[11px] font-bold text-slate-700 mb-1">ลิสต์ย่อย (กด Enter เพื่อขึ้นบรรทัดใหม่ - เว้นว่างได้)</label><textarea rows="3" value={formData.sub_list_text || ''} onChange={e=>setFormData({...formData, sub_list_text: e.target.value})} placeholder="เช่น Mobile Banking&#10;ตู้ ATM" className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm whitespace-pre-line" /></div>
                    
                    <div className="md:col-span-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <label className="block text-[11px] font-bold text-slate-700 mb-3">ธีมสี (คลิกเพื่อเลือก)</label>
                      <ThemeSelector selectedTheme={formData.color_theme || 'amber-solid'} onSelect={(theme) => setFormData({...formData, color_theme: theme})} />
                    </div>
                  </div>
                )}

                {modalType === 'link' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="block text-[11px] font-bold text-slate-700 mb-1">ลำดับการแสดงผล</label><input type="number" required value={formData.order_num || 1} onChange={e=>setFormData({...formData, order_num: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" /></div>
                    <div className="md:col-span-2"><label className="block text-[11px] font-bold text-slate-700 mb-1">ชื่อลิงก์</label><input required value={formData.title || ''} onChange={e=>setFormData({...formData, title: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" /></div>
                    <div className="md:col-span-2"><label className="block text-[11px] font-bold text-slate-700 mb-1">URL (ลิงก์ปลายทาง)</label><input required type="url" value={formData.url || ''} onChange={e=>setFormData({...formData, url: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" /></div>
                    
                    <div className="md:col-span-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <label className="block text-[11px] font-bold text-slate-700 mb-3">ธีมสี (คลิกเพื่อเลือก)</label>
                      <ThemeSelector selectedTheme={formData.color_classes || 'blue-solid'} onSelect={(theme) => setFormData({...formData, color_classes: theme})} />
                    </div>
                    <div className="md:col-span-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <label className="block text-[11px] font-bold text-slate-700 mb-3">ไอคอนแสดงผล (คลิกเพื่อเลือก)</label>
                      <IconSelector selectedIcon={formData.icon_path || 'check-circle'} onSelect={(icon) => setFormData({...formData, icon_path: icon})} />
                    </div>
                  </div>
                )}

                {modalType === 'quota' && (
                  <div className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[13px] font-bold text-slate-700 mb-1">รอบ</label>
                        <input required value={formData.round_name || ''} onChange={e=>setFormData({...formData, round_name: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" placeholder="เช่น รอบที่ 1 Portfolio" />
                      </div>
                      <div>
                        <label className="block text-[13px] font-bold text-slate-700 mb-1">ลำดับ</label>
                        <input type="number" required value={formData.order_num || 1} onChange={e=>setFormData({...formData, order_num: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" />
                      </div>
                    </div>

                    <div className="space-y-4 mt-2">
                       {formData.items?.map((item, index) => (
                          <div key={index} className="relative flex flex-col gap-3 pb-4 border-b border-slate-200 last:border-0 last:pb-0 pt-2">
                             {formData.items.length > 1 && (
                               <button type="button" onClick={() => removeListItem(index)} className="absolute -top-1 right-0 text-rose-400 hover:text-rose-600 bg-slate-50 p-1.5 rounded-lg transition-colors z-10 cursor-pointer">
                                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                               </button>
                             )}
                             
                             <div>
                                <label className="block text-[13px] font-bold text-slate-700 mb-1">ชื่อโครงการ</label>
                                <input className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" value={item.project_name || ''} onChange={(e) => handleListItemChange(index, 'project_name', e.target.value)} />
                             </div>
                             <div>
                                <label className="block text-[13px] font-bold text-slate-700 mb-1">รายละเอียดโครงการ</label>
                                <textarea rows="4" className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm whitespace-pre-line" value={item.project_details || ''} onChange={(e) => handleListItemChange(index, 'project_details', e.target.value)} />
                             </div>
                          </div>
                       ))}
                       
                       <button type="button" onClick={() => addListItem({ project_name: '', project_details: '' })} className="text-sm font-bold text-slate-700 bg-white border-2 border-slate-200 px-4 py-3 rounded-xl w-full hover:bg-slate-50 transition-colors flex justify-center items-center gap-2 cursor-pointer">
                          + เพิ่มโครงการย่อย
                       </button>
                    </div>

                    <div className="flex flex-col gap-4 mt-4">
                      <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
                        <label className="block text-[13px] font-bold text-slate-800 mb-3">สีธีม</label>
                        <ThemeSelector selectedTheme={formData.color_theme || 'purple-solid'} onSelect={(theme) => setFormData({...formData, color_theme: theme})} />
                      </div>
                      <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
                        <label className="block text-[13px] font-bold text-slate-800 mb-3">ไอคอน</label>
                        <IconSelector selectedIcon={formData.icon_name || 'clipboard'} onSelect={(icon) => setFormData({...formData, icon_name: icon})} />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-4 sm:pt-6 border-t border-slate-100 mt-4 sm:mt-6 shrink-0">
                <button type="button" onClick={() => setShowModal(false)} disabled={submitting || isUploading} className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer">ยกเลิก</button>
                <button type="submit" disabled={submitting || isUploading} className="px-5 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 flex items-center gap-2 transition-colors shadow-md cursor-pointer">
                  {(submitting || isUploading) && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>}
                  บันทึกข้อมูล
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}