import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuroraBackground, SectionBanner } from '../../components/ThemeElements';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabaseClient';

// 📌 Import ไฟล์รูปภาพจากโฟลเดอร์ src/assets/
import webAsset from '../../assets/Web.png';
import examAsset from '../../assets/Exam.png';
import scholarshipAsset from '../../assets/scholarship.png';
import studentCardAsset from '../../assets/StudentCard.png';
import bookBankAsset from '../../assets/BookBank.png';

// ==========================================
// 📌 รายการปุ่มลัดข้ามหมวดหมู่ (Quick Jump Navigation)
// ==========================================
const QUICK_NAV_SECTIONS = [
  { id: 'sec-web', label: 'เว็บไซต์ส่วนกลาง' },
  { id: 'sec-exam', label: 'ที่นั่งสอบ' },
  { id: 'sec-scholarship', label: 'ทุนการศึกษา' },
  { id: 'sec-service', label: 'บริการและสวัสดิการ' },
  { id: 'sec-accident', label: 'ประกันอุบัติเหตุ & คลินิก' },
  { id: 'sec-social', label: 'เพจหน่วยงาน' }
];

// 📌 ค่าเริ่มต้นของการ์ดไฮไลต์แต่ละหมวด
const DEFAULT_HIGHLIGHT_CARDS = {
  web: {
    title: 'รวมระบบสำคัญและแหล่งเรียนรู้สำหรับนักศึกษา',
    desc: 'เข้าถึงระบบทะเบียน ระบบการเรียนการสอน จองห้อง และบริการของมหาวิทยาลัยได้ในที่เดียว'
  },
  exam: {
    title: 'ตรวจสอบห้องสอบ เลขที่นั่ง และอาคารสอบแยกตามคณะ',
    desc: 'กรุณาตรวจสอบรายละเอียดห้องสอบล่วงหน้าก่อนวันสอบและเตรียมบัตรประจำตัวนักศึกษาให้พร้อม'
  },
  scholarship: {
    title: 'ช่องทางข่าวสารทุนการศึกษาและกองทุนสนับสนุนนักศึกษา',
    desc: 'ติดตามประกาศรับสมัครทุนเรียนดี ทุนขาดแคลน และทุนสนับสนุนจากหน่วยงานภายในและภายนอก'
  }
};

const FadeInSection = ({ children, delay = "0s", className = "" }) => {
  const [isVisible, setVisible] = useState(false);
  const domRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setVisible(true); });
    }, { threshold: 0.08 });
    if (domRef.current) observer.observe(domRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={domRef} className={`transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'} ${className}`} style={{ transitionDelay: delay }}>
      {children}
    </div>
  );
};

// ==========================================
// 📌 ปุ่มแก้ไข / ลบ มาตรฐาน (Responsive)
// ==========================================
const ActionButtons = ({ onEdit, onDelete, positionClass = "top-3 right-3", hideDelete = false, size = "md" }) => {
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
          <svg className={iconSize} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
        </button>
      )}
      {!hideDelete && onDelete && (
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(); }}
          className={`${btnSize} flex items-center justify-center bg-rose-500 text-white shadow-sm hover:bg-rose-600 transition-all active:scale-95 ring-2 ring-white/80`}
          title="ลบทิ้ง"
        >
          <svg className={iconSize} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
        </button>
      )}
    </div>
  );
};

// ==========================================
// 📌 แถบเครื่องมือแอดมินประจำหมวดหมู่
// ==========================================
const SectionAdminToolbar = ({ onEditBanner, onAddItem, addLabel }) => (
  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 mb-4 pb-3 border-b border-slate-200/60 relative z-30">
    <span className="text-[11px] font-bold text-slate-400 mr-auto hidden sm:inline-flex items-center gap-1.5">
      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
      โหมดผู้ดูแลระบบ
    </span>
    {onEditBanner && (
      <button
        type="button"
        onClick={onEditBanner}
        className="px-3 py-1.5 bg-white hover:bg-purple-50 text-slate-700 hover:text-purple-700 border border-slate-200 hover:border-purple-200 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all active:scale-95"
      >
        <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
        แก้ไขแบนเนอร์
      </button>
    )}
    {onAddItem && (
      <button
        type="button"
        onClick={onAddItem}
        className="px-3.5 py-1.5 bg-slate-900 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all active:scale-95"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path></svg>
        {addLabel}
      </button>
    )}
  </div>
);

// 📌 ธีมสีสำหรับปุ่มบริการและทุนการศึกษา
const THEME_COLORS = [
  { label: '🔵 สีฟ้า-น้ำเงิน (Blue/Cyan)', value: 'from-blue-500 to-cyan-500', baseColor: 'blue' },
  { label: '🟣 สีม่วง-ชมพู (Purple/Pink)', value: 'from-purple-500 to-pink-500', baseColor: 'purple' },
  { label: '🟠 สีส้ม-เหลือง (Orange/Yellow)', value: 'from-orange-500 to-amber-500', baseColor: 'amber' },
  { label: '🟢 สีเขียว-มิ้นต์ (Emerald/Teal)', value: 'from-emerald-500 to-teal-500', baseColor: 'emerald' },
  { label: '🔴 สีแดง-ส้ม (Rose/Orange)', value: 'from-rose-500 to-orange-500', baseColor: 'rose' },
  { label: '⚫️ สีเทา-ดำ (Slate)', value: 'from-slate-600 to-slate-800', baseColor: 'slate' }
];

// 📌 ธีมสีสำหรับที่นั่งสอบ
const EXAM_THEMES = [
  { id: 'amber', label: '🟡 สีเหลือง (Yellow)', iconColor: 'text-amber-500 bg-amber-50', hoverColor: 'hover:bg-amber-50/60' },
  { id: 'rose', label: '🔴 สีแดง (Red)', iconColor: 'text-rose-500 bg-rose-50', hoverColor: 'hover:bg-rose-50/60' },
  { id: 'blue', label: '🔵 สีฟ้า (Blue)', iconColor: 'text-blue-500 bg-blue-50', hoverColor: 'hover:bg-blue-50/60' },
  { id: 'emerald', label: '🟢 สีเขียว (Green)', iconColor: 'text-emerald-500 bg-emerald-50', hoverColor: 'hover:bg-emerald-50/60' },
  { id: 'purple', label: '🟣 สีม่วง (Purple)', iconColor: 'text-purple-500 bg-purple-50', hoverColor: 'hover:bg-purple-50/60' }
];

const SERVICE_GROUPS = [
  {
    id: 'ส่วนกลางและระบบการศึกษา',
    title: 'ส่วนกลางและระบบการศึกษา',
    desc: 'ระบบบริการการศึกษา ปฏิทินการศึกษา ทุน และเว็บไซต์ทางการ',
    iconColor: 'bg-orange-50 text-orange-600 border-orange-200',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M12 14l9-5-9-5-9 5 9 5z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
      </svg>
    )
  },
  {
    id: 'ทรัพยากร พื้นที่เรียนรู้ และกิจกรรม',
    title: 'ทรัพยากร พื้นที่เรียนรู้ และกิจกรรม',
    desc: 'จองห้องค้นคว้ากลุ่ม ห้องอัจฉริยะ หอสมุด และสารสนเทศกิจกรรมนักศึกษา',
    iconColor: 'bg-purple-50 text-purple-600 border-purple-200',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
      </svg>
    )
  }
];

export default function StudentServices() {
  const { user } = useAuth();
  const [activeNav, setActiveNav] = useState('sec-web');

  const [servicesData, setServicesData] = useState([]);
  const [pageSettings, setPageSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Lightbox สำหรับดูภาพขยาย
  const [previewLightbox, setPreviewLightbox] = useState(null);

  // States สำหรับ Admin Modal (Web Services Database)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({ id: '', category: 'ส่วนกลางและระบบการศึกษา', name: '', short: '', url: '', description: '', color: 'from-blue-500 to-cyan-500', img_url: '' });
  const [uploadFile, setUploadFile] = useState(null);

  // States สำหรับอัปโหลดรูปภาพในการตั้งค่าทั่วไป & ICIT
  const [settingsUploadFile, setSettingsUploadFile] = useState(null);
  const [icitLogoUploadFile, setIcitLogoUploadFile] = useState(null);
  const [icitMainUploadFile, setIcitMainUploadFile] = useState(null);

  // States สำหรับ Modal ตั้งค่าข้อความ (Text Settings & Highlight Cards)
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [settingsModalType, setSettingsModalType] = useState('header');
  const [editBannerField, setEditBannerField] = useState('');
  const [editHighlightCardKey, setEditHighlightCardKey] = useState('web');
  const [settingsForm, setSettingsForm] = useState({});

  // States สำหรับ Modal จัดการ JSON Arrays รายตัว (เพิ่ม/แก้ไขการ์ดย่อย)
  const [jsonModalState, setJsonModalState] = useState({ isOpen: false, field: '', index: -1, data: {} });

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
    fetchData();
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
      const navOffset = 88;
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: elementPosition - navOffset,
        behavior: 'smooth'
      });
    }
  };

  const fetchData = async () => {
    try {
      const { data: webServices } = await supabase.from('web_services').select('*').order('created_at', { ascending: true });
      if (webServices) setServicesData(webServices);

      const { data: pSettings } = await supabase.from('service_page_settings').select('*').eq('id', 1).single();
      if (pSettings) setPageSettings(pSettings);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getGroupItems = (categoryId) => {
    return servicesData.filter(item => item.category === categoryId);
  };

  const getHighlightCardContent = (key) => {
    const fallback = DEFAULT_HIGHLIGHT_CARDS[key];
    return {
      title: pageSettings?.[`${key}_card_title`] ?? fallback.title,
      desc: pageSettings?.[`${key}_card_desc`] ?? fallback.desc
    };
  };

  // ----------------------------------------------------
  // 📌 1. ฟังก์ชันจัดการเว็บไซต์บริการ (web_services table)
  // ----------------------------------------------------
  const handleOpenModal = (service = null) => {
    setUploadFile(null);
    if (service) setFormData(service);
    else setFormData({ id: '', category: 'ส่วนกลางและระบบการศึกษา', name: '', short: '', url: '', description: '', color: 'from-blue-500 to-cyan-500', img_url: '' });
    setIsModalOpen(true);
  };

  const uploadImageToSupabase = async (file) => {
    if (!file) return null;
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.floor(Math.random() * 1000)}.${fileExt}`;
    const { error } = await supabase.storage.from('Event').upload(`services/${fileName}`, file, { upsert: true });
    if (error) throw error;
    const { data } = supabase.storage.from('Event').getPublicUrl(`services/${fileName}`);
    return data.publicUrl;
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      let finalImgUrl = formData.img_url;
      if (uploadFile) {
        const uploadedUrl = await uploadImageToSupabase(uploadFile);
        if (uploadedUrl) finalImgUrl = uploadedUrl;
      }

      const payload = { ...formData, img_url: finalImgUrl };
      if (payload.id) {
        await supabase.from('web_services').update(payload).eq('id', payload.id);
      } else {
        delete payload.id;
        await supabase.from('web_services').insert([payload]);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      alert('บันทึกไม่สำเร็จ');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteService = async (id) => {
    if (!window.confirm('ลบข้อมูลบริการนี้ใช่หรือไม่?')) return;
    try {
      await supabase.from('web_services').delete().eq('id', id);
      fetchData();
    } catch (error) {
      alert('ลบไม่สำเร็จ');
    }
  };

  // ----------------------------------------------------
  // 📌 2. ฟังก์ชันจัดการข้อความ Text (service_page_settings table)
  // ----------------------------------------------------
  const handleOpenSettingsModal = (type) => {
    setSettingsUploadFile(null);
    setIcitLogoUploadFile(null);
    setIcitMainUploadFile(null);
    setSettingsModalType(type);
    setSettingsForm({
      ...pageSettings,
      bank_student_title: pageSettings?.bank_student_title ?? 'บัตรประจำตัวนักศึกษาและบัญชีธนาคาร',
      bank_student_desc: pageSettings?.bank_student_desc ?? 'ใช้ยืนยันตัวตนในการติดต่อราชการ ขึ้นรถโดยสาร สวัสดิการ และรับเงินสนับสนุน/ค่าตอบแทนผ่านบัญชีธนาคารที่กำหนด',
      student_card_label: pageSettings?.student_card_label ?? 'บัตรประจำตัวนักศึกษา (Student Card)',
      student_card_note: pageSettings?.student_card_note ?? 'ใช้แสดงตัวตน สอบเข้าห้องสอบ ยืมคืนอุปกรณ์ และรับสวัสดิการนักศึกษา',
      student_card_img_url: pageSettings?.student_card_img_url ?? '',
      bookbank_label: pageSettings?.bookbank_label ?? 'สมุดบัญชีธนาคาร (Book Bank)',
      bookbank_note: pageSettings?.bookbank_note ?? 'สำหรับรับเงินทุนการศึกษา ค่าตอบแทนผู้ช่วยวิจัย หรือเงินโอนสวัสดิการ',
      bookbank_img_url: pageSettings?.bookbank_img_url ?? '',
      unihub_title: pageSettings?.unihub_title ?? 'แอปพลิเคชันบริการการศึกษา KMUTNB UNI HUB',
      unihub_desc: pageSettings?.unihub_desc ?? 'ศูนย์รวมบริการดิจิทัลสำหรับนักศึกษา มจพ. ตรวจสอบตารางเรียน ผลการเรียน ข่าวสารประกาศ และบริการต่างๆ ครบจบในแอปเดียว',
      unihub_poster_url: pageSettings?.unihub_poster_url ?? '',
      unihub_url: pageSettings?.unihub_url ?? '',
      accident_title: pageSettings?.accident_title ?? 'สวัสดิการประกันอุบัติเหตุนักศึกษา',
      accident_desc: pageSettings?.accident_desc ?? 'ความคุ้มครองอุบัติเหตุสำหรับนักศึกษาตามสิทธิสวัสดิการมหาวิทยาลัย ตรวจสอบเงื่อนไขความคุ้มครองและขั้นตอนการเคลมได้จากโปสเตอร์ประชาสัมพันธ์',
      accident_poster_url: pageSettings?.accident_poster_url ?? '',
      accident_url: pageSettings?.accident_url ?? '',
      clinic_title: pageSettings?.clinic_title ?? 'การให้บริการคลินิก (คลินิกเวชกรรม มจพ.)',
      clinic_desc: pageSettings?.clinic_desc ?? 'บริการตรวจรักษาโรคทั่วไป ปฐมพยาบาลเบื้องต้น ให้คำปรึกษาด้านสุขภาพ และออกใบรับรองแพทย์สำหรับนักศึกษาและบุคลากร',
      clinic_poster_url: pageSettings?.clinic_poster_url ?? '',
      clinic_url: pageSettings?.clinic_url ?? ''
    });
    setIsSettingsModalOpen(true);
  };

  const handleOpenBannerModal = (fieldPrefix) => {
    setSettingsModalType('banner');
    setEditBannerField(fieldPrefix);
    const descField = ['exam', 'scholarship', 'social'].includes(fieldPrefix) ? `${fieldPrefix}_desc` : `${fieldPrefix}_subtitle`;
    setSettingsForm({
      title: pageSettings[`${fieldPrefix}_title`] || '',
      subtitle: pageSettings[descField] || ''
    });
    setIsSettingsModalOpen(true);
  };

  const handleOpenHighlightCardModal = (cardKey) => {
    const current = getHighlightCardContent(cardKey);
    setSettingsModalType('highlight_card');
    setEditHighlightCardKey(cardKey);
    setSettingsForm({
      title: current.title,
      desc: current.desc
    });
    setIsSettingsModalOpen(true);
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      let payload = {};

      if (settingsModalType === 'header') {
        payload.header_title = settingsForm.header_title;
        payload.header_subtitle = settingsForm.header_subtitle;
      } else if (settingsModalType === 'banner') {
        const descField = ['exam', 'scholarship', 'social'].includes(editBannerField) ? `${editBannerField}_desc` : `${editBannerField}_subtitle`;
        payload[`${editBannerField}_title`] = settingsForm.title;
        payload[descField] = settingsForm.subtitle;
      } else if (settingsModalType === 'highlight_card') {
        const key = editHighlightCardKey;
        payload[`${key}_card_title`] = settingsForm.title;
        payload[`${key}_card_desc`] = settingsForm.desc;
      } else if (settingsModalType === 'bank_student_header') {
        payload.bank_student_title = settingsForm.bank_student_title;
        payload.bank_student_desc = settingsForm.bank_student_desc;
      } else if (settingsModalType === 'student_card') {
        payload.student_card_label = settingsForm.student_card_label;
        payload.student_card_note = settingsForm.student_card_note;
        payload.student_card_img_url = settingsForm.student_card_img_url || null;
        if (settingsUploadFile) {
          const uploadedUrl = await uploadImageToSupabase(settingsUploadFile);
          if (uploadedUrl) payload.student_card_img_url = uploadedUrl;
        }
      } else if (settingsModalType === 'book_bank') {
        payload.bookbank_label = settingsForm.bookbank_label;
        payload.bookbank_note = settingsForm.bookbank_note;
        payload.bookbank_img_url = settingsForm.bookbank_img_url || null;
        if (settingsUploadFile) {
          const uploadedUrl = await uploadImageToSupabase(settingsUploadFile);
          if (uploadedUrl) payload.bookbank_img_url = uploadedUrl;
        }
      } else if (settingsModalType === 'unihub') {
        payload.unihub_title = settingsForm.unihub_title;
        payload.unihub_desc = settingsForm.unihub_desc;
        payload.unihub_url = settingsForm.unihub_url || null;
        payload.unihub_poster_url = settingsForm.unihub_poster_url || null;
        if (settingsUploadFile) {
          const uploadedUrl = await uploadImageToSupabase(settingsUploadFile);
          if (uploadedUrl) payload.unihub_poster_url = uploadedUrl;
        }
      } else if (settingsModalType === 'accident_insurance') {
        payload.accident_title = settingsForm.accident_title;
        payload.accident_desc = settingsForm.accident_desc;
        payload.accident_url = settingsForm.accident_url || null;
        payload.accident_poster_url = settingsForm.accident_poster_url || null;
        if (settingsUploadFile) {
          const uploadedUrl = await uploadImageToSupabase(settingsUploadFile);
          if (uploadedUrl) payload.accident_poster_url = uploadedUrl;
        }
      } else if (settingsModalType === 'clinic_service') {
        payload.clinic_title = settingsForm.clinic_title;
        payload.clinic_desc = settingsForm.clinic_desc;
        payload.clinic_url = settingsForm.clinic_url || null;
        payload.clinic_poster_url = settingsForm.clinic_poster_url || null;
        if (settingsUploadFile) {
          const uploadedUrl = await uploadImageToSupabase(settingsUploadFile);
          if (uploadedUrl) payload.clinic_poster_url = uploadedUrl;
        }
      } else if (settingsModalType === 'icit_wifi_software') {
        payload.icit_title = settingsForm.icit_title;
        payload.icit_subtitle = settingsForm.icit_subtitle;
        payload.icit_desc = settingsForm.icit_desc;
        payload.icit_url = settingsForm.icit_url;
        payload.icit_logo_img = settingsForm.icit_logo_img;
        payload.icit_main_img = settingsForm.icit_main_img;
        payload.software_title = settingsForm.software_title;
        payload.software_url = settingsForm.software_url;
        payload.wifi_title = settingsForm.wifi_title;
        payload.wifi_url = settingsForm.wifi_url;
        payload.wifi_kmutnb_desc1 = settingsForm.wifi_kmutnb_desc1;
        payload.wifi_kmutnb_desc2 = settingsForm.wifi_kmutnb_desc2;
        payload.wifi_eduroam_user = settingsForm.wifi_eduroam_user;
        payload.wifi_eduroam_pass = settingsForm.wifi_eduroam_pass;

        if (icitLogoUploadFile) {
          const uploadedLogoUrl = await uploadImageToSupabase(icitLogoUploadFile);
          if (uploadedLogoUrl) payload.icit_logo_img = uploadedLogoUrl;
        }
        if (icitMainUploadFile) {
          const uploadedMainUrl = await uploadImageToSupabase(icitMainUploadFile);
          if (uploadedMainUrl) payload.icit_main_img = uploadedMainUrl;
        }
      } else if (settingsModalType === 'clinic_hosting') {
        payload.it_clinic_title = settingsForm.it_clinic_title;
        payload.it_clinic_url = settingsForm.it_clinic_url;
        payload.it_clinic_student_price = settingsForm.it_clinic_student_price;
        payload.it_clinic_staff_price = settingsForm.it_clinic_staff_price;
        payload.hosting_title = settingsForm.hosting_title;
        payload.hosting_url = settingsForm.hosting_url;
        payload.hosting_desc = settingsForm.hosting_desc;
      } else if (settingsModalType === 'social') {
        payload.social_title = settingsForm.social_title;
        payload.social_desc = settingsForm.social_desc;
      }

      const { error } = await supabase
        .from('service_page_settings')
        .update(payload)
        .eq('id', 1);

      if (error) throw error;

      setPageSettings({ ...pageSettings, ...payload });
      setSettingsUploadFile(null);
      setIcitLogoUploadFile(null);
      setIcitMainUploadFile(null);
      setIsSettingsModalOpen(false);
    } catch (error) {
      console.error('Save settings error:', error);
      alert(`บันทึกการตั้งค่าไม่สำเร็จ: ${error.message || 'ตรวจสอบคอลัมน์ในตาราง service_page_settings'}`);
    } finally {
      setIsSaving(false);
    }
  };

  // ----------------------------------------------------
  // 📌 3. ฟังก์ชันจัดการข้อมูล Array JSON (เพิ่ม/ลบ/แก้ไข การ์ดย่อย)
  // ----------------------------------------------------
  const openJsonItemModal = (field, index = -1) => {
    setUploadFile(null);
    let initialData = {};
    if (index >= 0 && pageSettings[field] && pageSettings[field][index]) {
      initialData = { ...pageSettings[field][index] };
    } else {
      if (field === 'exam_links') initialData = { faculty: '', url: '', theme: 'blue' };
      else if (field === 'scholarship_links') initialData = { title: '', desc: '', url: '', color: 'blue' };
      else if (field === 'software_list') initialData = { name: '', img: '' };
      else if (field === 'it_clinic_table') initialData = { name: '', private: 'YES', kmutnb: 'YES' };
      else if (field === 'facebook_pages' || field === 'instagram_pages') initialData = { name: '', url: '' };
    }
    setJsonModalState({ isOpen: true, field, index, data: initialData });
  };

  const handleSaveJsonItem = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const { field, index, data } = jsonModalState;
      let newArray = Array.isArray(pageSettings[field]) ? [...pageSettings[field]] : [];
      let itemToSave = { ...data };

      if (uploadFile && field === 'software_list') {
        const uploadedUrl = await uploadImageToSupabase(uploadFile);
        if (uploadedUrl) itemToSave.img = uploadedUrl;
      }

      if (field === 'exam_links') {
        const themeObj = EXAM_THEMES.find(t => t.id === itemToSave.theme) || EXAM_THEMES[2];
        itemToSave.iconColor = themeObj.iconColor;
        itemToSave.hoverColor = themeObj.hoverColor;
      }

      if (index >= 0) {
        newArray[index] = itemToSave;
      } else {
        newArray.push(itemToSave);
      }

      await supabase.from('service_page_settings').update({ [field]: newArray }).eq('id', 1);
      setPageSettings({ ...pageSettings, [field]: newArray });
      setJsonModalState({ isOpen: false, field: '', index: -1, data: {} });
    } catch (error) {
      alert('บันทึกไม่สำเร็จ');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteJsonItem = async (field, index) => {
    if (!window.confirm('ยืนยันการลบข้อมูลนี้?')) return;
    try {
      let newArray = [...pageSettings[field]];
      newArray.splice(index, 1);
      await supabase.from('service_page_settings').update({ [field]: newArray }).eq('id', 1);
      setPageSettings({ ...pageSettings, [field]: newArray });
    } catch (error) {
      alert('ลบไม่สำเร็จ');
    }
  };

  const bentoGlass = "rounded-3xl sm:rounded-[2.5rem] bg-white/85 backdrop-blur-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] transition-all duration-500 relative overflow-hidden";

  if (isLoading || !pageSettings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fdfcff]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  const webHighlight = getHighlightCardContent('web');
  const examHighlight = getHighlightCardContent('exam');
  const scholarshipHighlight = getHighlightCardContent('scholarship');

  const bankStudentTitle = pageSettings.bank_student_title ?? 'บัตรประจำตัวนักศึกษาและบัญชีธนาคาร';
  const bankStudentDesc = pageSettings.bank_student_desc ?? 'ใช้ยืนยันตัวตนในการติดต่อราชการ ขึ้นรถโดยสาร สวัสดิการ และรับเงินสนับสนุน/ค่าตอบแทนผ่านบัญชีธนาคารที่กำหนด';
  const studentCardLabel = pageSettings.student_card_label ?? 'บัตรประจำตัวนักศึกษา (Student Card)';
  const studentCardNote = pageSettings.student_card_note ?? 'ใช้แสดงตัวตน สอบเข้าห้องสอบ ยืมคืนอุปกรณ์ และรับสวัสดิการนักศึกษา';
  const resolvedStudentCardImg = pageSettings.student_card_img_url || studentCardAsset;

  const bookBankLabel = pageSettings.bookbank_label ?? 'สมุดบัญชีธนาคาร (Book Bank)';
  const bookBankNote = pageSettings.bookbank_note ?? 'สำหรับรับเงินทุนการศึกษา ค่าตอบแทนผู้ช่วยวิจัย หรือเงินโอนสวัสดิการ';
  const resolvedBookBankImg = pageSettings.bookbank_img_url || bookBankAsset;

  // ข้อมูลการ์ด KMUTNB UNI HUB
  const unihubTitle = pageSettings.unihub_title ?? 'แอปพลิเคชันบริการการศึกษา KMUTNB UNI HUB';
  const unihubDesc = pageSettings.unihub_desc ?? 'ศูนย์รวมบริการดิจิทัลสำหรับนักศึกษา มจพ. ตรวจสอบตารางเรียน ผลการเรียน ข่าวสารประกาศ และบริการต่างๆ ครบจบในแอปเดียว';
  const unihubPosterUrl = pageSettings.unihub_poster_url || '';
  const unihubUrl = pageSettings.unihub_url || '';

  // ข้อมูลการ์ดสวัสดิการประกันอุบัติเหตุนักศึกษา
  const accidentTitle = pageSettings.accident_title ?? 'สวัสดิการประกันอุบัติเหตุนักศึกษา';
  const accidentDesc = pageSettings.accident_desc ?? 'ความคุ้มครองอุบัติเหตุสำหรับนักศึกษาตามสิทธิสวัสดิการมหาวิทยาลัย ตรวจสอบเงื่อนไขความคุ้มครองและขั้นตอนการเคลมได้จากโปสเตอร์ประชาสัมพันธ์';
  const accidentPosterUrl = pageSettings.accident_poster_url || '';
  const accidentUrl = pageSettings.accident_url || '';

  // ข้อมูลการ์ดการให้บริการคลินิก
  const clinicTitle = pageSettings.clinic_title ?? 'การให้บริการคลินิก (คลินิกเวชกรรม มจพ.)';
  const clinicDesc = pageSettings.clinic_desc ?? 'บริการตรวจรักษาโรคทั่วไป ปฐมพยาบาลเบื้องต้น ให้คำปรึกษาด้านสุขภาพ และออกใบรับรองแพทย์สำหรับนักศึกษาและบุคลากร';
  const clinicPosterUrl = pageSettings.clinic_poster_url || '';
  const clinicUrl = pageSettings.clinic_url || '';

  return (
    <div className="relative font-sans text-slate-900 bg-[#fdfcff] min-h-screen pt-2 sm:pt-4 pb-24 sm:pb-32 overflow-x-clip">
      <AuroraBackground />

      <div className="relative z-10 max-w-[1250px] mx-auto px-4 sm:px-6">

        {/* ---------------- 📌 Header + Quick Jump Navigation ---------------- */}
        <FadeInSection delay="0.1s">
          <div className="text-center max-w-4xl mx-auto pt-1 sm:pt-2 pb-5 sm:pb-7 relative">
            {isAdmin && (
              <div className="flex justify-center sm:justify-end mb-2 sm:mb-1">
                <button
                  type="button"
                  onClick={() => handleOpenSettingsModal('header')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/95 border border-slate-200 text-slate-700 hover:text-purple-700 hover:border-purple-200 rounded-xl text-xs font-bold shadow-sm transition-all active:scale-95"
                >
                  <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                  <span>แก้ไขส่วนหัวหน้าเว็บ</span>
                </button>
              </div>
            )}

            <h1 className="text-[1.85rem] sm:text-4xl md:text-5xl lg:text-[3.35rem] font-extrabold mb-2 tracking-tight leading-[1.2] text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-purple-800 to-rose-600 px-1">
              {pageSettings.header_title}
            </h1>
            {pageSettings.header_subtitle && (
              <p className="font-medium text-slate-600 text-sm sm:text-base md:text-lg leading-relaxed mx-auto max-w-2xl px-2 whitespace-pre-line">
                {pageSettings.header_subtitle}
              </p>
            )}

            {/* ⚡ แถบปุ่มลัดข้ามหมวดหมู่ (Quick Jump Navigation) */}
            <div className="mt-3.5 sm:mt-4 flex justify-center">
              <nav
                aria-label="ทางลัดหมวดหมู่บริการนักศึกษา"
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
            </div>
          </div>
        </FadeInSection>

        {/* ---------------- 📌 1. เว็บไซต์บริการส่วนกลาง (ไฟล์ web) ---------------- */}
        <section id="sec-web" className="scroll-mt-24">
          <FadeInSection delay="0.15s">
            <div className={`p-5 sm:p-8 md:p-10 lg:p-12 mb-8 sm:mb-12 ${bentoGlass} border border-slate-100/80`}>

              {isAdmin && (
                <SectionAdminToolbar
                  onEditBanner={() => handleOpenBannerModal('sec_web')}
                  onAddItem={() => handleOpenModal()}
                  addLabel="เพิ่มบริการส่วนกลาง"
                />
              )}

              <div className="flex flex-col items-center">
                <SectionBanner text={pageSettings.sec_web_title || "เว็บไซต์บริการส่วนกลาง"} variant="website" />
                {pageSettings.sec_web_subtitle && (
                  <p className="text-slate-500 font-medium text-xs sm:text-sm text-center -mt-4 md:-mt-8 mb-4 whitespace-pre-line">
                    {pageSettings.sec_web_subtitle}
                  </p>
                )}
              </div>

              {/* 🎨 การ์ดไฮไลต์หมวดเว็บไซต์บริการส่วนกลาง */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6 }}
                className="relative mt-4 mb-7 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-purple-50/80 via-white to-indigo-50/80 border border-purple-100/80 p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6 shadow-xs"
              >
                {isAdmin && (
                  <ActionButtons
                    onEdit={() => handleOpenHighlightCardModal('web')}
                    hideDelete={true}
                    positionClass="top-3 right-3"
                    size="sm"
                  />
                )}

                <div className={`text-center sm:text-left space-y-1.5 flex-1 ${isAdmin ? 'sm:pr-10' : ''}`}>
                  <h4 className="text-base sm:text-lg font-black text-slate-800">
                    {webHighlight.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium whitespace-pre-line">
                    {webHighlight.desc}
                  </p>
                </div>

                <div className="relative shrink-0 group">
                  <div className="absolute -inset-2 rounded-2xl bg-gradient-to-tr from-purple-400/25 via-indigo-400/20 to-amber-300/25 blur-xl group-hover:blur-2xl transition-all duration-500"></div>
                  <motion.img
                    src={webAsset}
                    alt="เว็บไซต์บริการส่วนกลาง"
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
                    whileHover={{ scale: 1.07, rotate: 1.5 }}
                    className="relative w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-md cursor-pointer"
                  />
                </div>
              </motion.div>

              <div className="space-y-8 sm:space-y-10 mt-5 sm:mt-6">
                {SERVICE_GROUPS.map((group) => {
                  const services = getGroupItems(group.id);
                  if (services.length === 0) return null;
                  return (
                    <div key={group.id} className="pt-2 first:pt-0">
                      <div className="flex items-start sm:items-center gap-3 sm:gap-3.5 mb-5 pb-3.5 border-b border-slate-100">
                        <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shadow-sm shrink-0 ${group.iconColor}`}>
                          {group.icon}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base sm:text-lg md:text-xl font-black text-slate-800 tracking-tight">{group.title}</h3>
                          <p className="text-xs sm:text-sm text-slate-500 font-medium">{group.desc}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                        <AnimatePresence>
                          {services.map((item) => (
                            <motion.div
                              layout
                              key={item.id}
                              initial={{ opacity: 0, scale: 0.96 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.96 }}
                              whileHover={{ y: -6, scale: 1.015 }}
                              transition={{ type: "spring", stiffness: 320, damping: 24 }}
                              className="relative rounded-2xl bg-white shadow-sm hover:shadow-lg border border-slate-100 overflow-hidden group flex flex-col p-4 sm:p-5 transition-shadow"
                            >
                              {isAdmin && (
                                <ActionButtons
                                  onEdit={() => handleOpenModal(item)}
                                  onDelete={() => handleDeleteService(item.id)}
                                  positionClass="top-2.5 right-2.5"
                                  size="sm"
                                />
                              )}

                              <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${item.color} transition-all duration-300 group-hover:h-2`}></div>
                              <div className={`flex justify-between items-center mb-3 pt-1 ${isAdmin ? 'pr-14' : ''}`}>
                                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 truncate">
                                  {item.short}
                                </span>
                              </div>
                              <div className="relative w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-3.5 flex items-center justify-center p-2.5 sm:p-3 rounded-2xl bg-slate-50 shadow-inner group-hover:scale-105 group-hover:rotate-1 transition-all duration-300">
                                <img
                                  src={item.img_url || webAsset}
                                  alt={item.name}
                                  title={item.name}
                                  className="w-full h-full object-contain mix-blend-multiply"
                                  onError={(e) => { e.target.src = webAsset; }}
                                />
                              </div>
                              <div className="text-center flex-1 flex flex-col justify-between">
                                <div>
                                  <h4 className="text-sm font-black text-slate-800 mb-1 group-hover:text-purple-700 transition-colors break-words">{item.name}</h4>
                                  <p className="text-[11px] font-medium text-slate-500 line-clamp-2 mb-4">{item.description}</p>
                                </div>
                                <a
                                  href={item.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r ${item.color} shadow-sm flex items-center justify-center gap-1.5 hover:shadow-md active:scale-95 transition-all`}
                                >
                                  <span>เข้าสู่เว็บไซต์</span>
                                  <svg className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                                </a>
                              </div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </FadeInSection>
        </section>

        {/* ---------------- 📌 2. ตรวจสอบห้องสอบ / ที่นั่งสอบ (ไฟล์ exam) ---------------- */}
        <section id="sec-exam" className="scroll-mt-24">
          <FadeInSection delay="0.2s">
            <div className={`p-5 sm:p-8 md:p-10 lg:p-12 mb-8 sm:mb-12 ${bentoGlass} border border-slate-100/80 relative`}>
              {isAdmin && (
                <SectionAdminToolbar
                  onEditBanner={() => handleOpenBannerModal('exam')}
                  onAddItem={() => openJsonItemModal('exam_links')}
                  addLabel="เพิ่มที่นั่งสอบคณะ"
                />
              )}

              <div className="flex flex-col items-center">
                <SectionBanner text={pageSettings.exam_title || "ตรวจสอบห้องสอบและที่นั่งสอบ"} variant="exam" />
                {pageSettings.exam_desc && (
                  <p className="text-slate-500 font-medium text-xs sm:text-sm text-center -mt-4 md:-mt-8 mb-4 whitespace-pre-line">
                    {pageSettings.exam_desc}
                  </p>
                )}
              </div>

              {/* 📝 การ์ดไฮไลต์ตรวจสอบห้องสอบ */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6 }}
                className="relative mt-4 mb-6 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-amber-50/85 via-white to-rose-50/75 border border-amber-100/80 p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6 shadow-xs"
              >
                {isAdmin && (
                  <ActionButtons
                    onEdit={() => handleOpenHighlightCardModal('exam')}
                    hideDelete={true}
                    positionClass="top-3 right-3"
                    size="sm"
                  />
                )}

                <div className="relative shrink-0 group">
                  <div className="absolute -inset-2 rounded-2xl bg-gradient-to-tr from-amber-300/30 via-rose-300/20 to-sky-300/25 blur-xl group-hover:blur-2xl transition-all duration-500"></div>
                  <motion.img
                    src={examAsset}
                    alt="ตรวจสอบห้องสอบ"
                    animate={{ y: [0, -5, 0], rotate: [0, -1.5, 1.5, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    whileHover={{ scale: 1.08 }}
                    className="relative w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-md cursor-pointer"
                  />
                </div>

                <div className={`text-center sm:text-right space-y-1.5 flex-1 ${isAdmin ? 'sm:pr-10' : ''}`}>
                  <h4 className="text-base sm:text-lg font-black text-slate-800">
                    {examHighlight.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium whitespace-pre-line">
                    {examHighlight.desc}
                  </p>
                </div>
              </motion.div>

              <div className="mt-5 sm:mt-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                  {(pageSettings.exam_links || []).map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.25) }}
                      whileHover={{ y: -4 }}
                      className={`relative flex flex-col justify-between p-4 sm:p-5 rounded-2xl bg-white shadow-sm border border-slate-100 hover:border-slate-200 hover:shadow-md transition-all group ${item.hoverColor || ''}`}
                    >
                      {isAdmin && (
                        <ActionButtons
                          onEdit={() => openJsonItemModal('exam_links', idx)}
                          onDelete={() => handleDeleteJsonItem('exam_links', idx)}
                          positionClass="top-2.5 right-2.5"
                          size="sm"
                        />
                      )}

                      <a href={item.url} target="_blank" rel="noreferrer" className="flex flex-col h-full z-10">
                        <div className="mb-3.5 flex items-start justify-between gap-2">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300 ${item.iconColor || 'bg-blue-50 text-blue-500'}`}>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                          </div>
                        </div>
                        <h4 className={`text-sm font-bold text-slate-800 group-hover:text-slate-900 break-words mb-3 ${isAdmin ? 'pr-14' : ''}`}>
                          {item.faculty}
                        </h4>
                        <div className="flex items-center text-[11px] font-bold text-slate-500 group-hover:text-slate-800 mt-auto pt-1">
                          <span>ตรวจสอบห้องสอบ</span>
                          <svg className="w-3.5 h-3.5 ml-1.5 transform group-hover:translate-x-1.5 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                        </div>
                      </a>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </FadeInSection>
        </section>

        {/* ---------------- 📌 3. ทุนการศึกษา (ไฟล์ scholarship) ---------------- */}
        <section id="sec-scholarship" className="scroll-mt-24">
          <FadeInSection delay="0.25s">
            <div className={`p-5 sm:p-8 md:p-10 lg:p-12 mb-8 sm:mb-12 ${bentoGlass} border border-slate-100/80 relative`}>
              {isAdmin && (
                <SectionAdminToolbar
                  onEditBanner={() => handleOpenBannerModal('scholarship')}
                  onAddItem={() => openJsonItemModal('scholarship_links')}
                  addLabel="เพิ่มทุนการศึกษา"
                />
              )}

              <div className="flex flex-col items-center">
                <SectionBanner text={pageSettings.scholarship_title || "ทุนการศึกษา"} variant="scholarship" />
                {pageSettings.scholarship_desc && (
                  <p className="text-slate-500 font-medium text-xs sm:text-sm text-center -mt-4 md:-mt-8 mb-4 whitespace-pre-line">
                    {pageSettings.scholarship_desc}
                  </p>
                )}
              </div>

              {/* 🎓 การ์ดไฮไลต์หมวดทุนการศึกษา */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6 }}
                className="relative mt-4 mb-6 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-emerald-50/75 via-white to-purple-50/80 border border-emerald-100/80 p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6 shadow-xs"
              >
                {isAdmin && (
                  <ActionButtons
                    onEdit={() => handleOpenHighlightCardModal('scholarship')}
                    hideDelete={true}
                    positionClass="top-3 right-3"
                    size="sm"
                  />
                )}

                <div className={`text-center sm:text-left space-y-1.5 flex-1 ${isAdmin ? 'sm:pr-10' : ''}`}>
                  <h4 className="text-base sm:text-lg font-black text-slate-800">
                    {scholarshipHighlight.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium whitespace-pre-line">
                    {scholarshipHighlight.desc}
                  </p>
                </div>

                <div className="relative shrink-0 group">
                  <div className="absolute -inset-2 rounded-2xl bg-gradient-to-tr from-emerald-300/25 via-amber-300/25 to-purple-300/25 blur-xl group-hover:blur-2xl transition-all duration-500"></div>
                  <motion.img
                    src={scholarshipAsset}
                    alt="ทุนการศึกษา"
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
                    whileHover={{ scale: 1.08, rotate: -2 }}
                    className="relative w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-md cursor-pointer"
                  />
                </div>
              </motion.div>

              <div className="mt-5 sm:mt-6">
                <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {(pageSettings.scholarship_links || []).map((item, idx) => {
                    const baseColor = item.color || 'blue';
                    return (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.3) }}
                        whileHover={{ y: -5 }}
                        className="relative overflow-hidden bg-white p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group flex flex-col items-center text-center"
                      >
                        <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-${baseColor}-400 to-${baseColor}-600 opacity-75 group-hover:h-1.5 group-hover:opacity-100 transition-all duration-300`}></div>
                        {isAdmin && (
                          <ActionButtons
                            onEdit={() => openJsonItemModal('scholarship_links', idx)}
                            onDelete={() => handleDeleteJsonItem('scholarship_links', idx)}
                            positionClass="top-2.5 right-2.5"
                            size="sm"
                          />
                        )}
                        <a href={item.url} target="_blank" rel="noreferrer" className="flex flex-col items-center z-10 w-full">
                          <div className={`w-12 h-12 rounded-full bg-gradient-to-br from-${baseColor}-100 to-${baseColor}-200 text-${baseColor}-600 flex items-center justify-center mb-3.5 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}>
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.315 48.315 0 0012 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75z"></path></svg>
                          </div>
                          <h4 className={`text-sm sm:text-base font-black text-slate-800 mb-1.5 group-hover:text-${baseColor}-600 transition-colors break-words ${isAdmin ? 'px-8' : ''}`}>
                            {item.title}
                          </h4>
                          <p className="text-xs text-slate-500 font-medium leading-relaxed">{item.desc}</p>
                        </a>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>
          </FadeInSection>
        </section>

        {/* ---------------- 📌 4. บริการและสวัสดิการ (ICIT, บัตรนักศึกษา, KMUTNB UNI HUB) ---------------- */}
        <section id="sec-service" className="scroll-mt-24">
          <FadeInSection delay="0.3s">
            <div className={`p-5 sm:p-8 md:p-10 lg:p-12 mb-8 sm:mb-12 ${bentoGlass} border border-slate-100/80`}>
              {isAdmin && (
                <SectionAdminToolbar
                  onEditBanner={() => handleOpenBannerModal('sec_service')}
                  addLabel={null}
                />
              )}

              <div className="flex flex-col items-center">
                <SectionBanner text={pageSettings.sec_service_title || "บริการและสวัสดิการ"} variant="service" />
                {pageSettings.sec_service_subtitle && (
                  <p className="text-slate-500 font-medium text-xs sm:text-sm text-center -mt-4 md:-mt-8 mb-4 whitespace-pre-line">
                    {pageSettings.sec_service_subtitle}
                  </p>
                )}
              </div>

              {/* 4.1 ICIT Service */}
              <div className="mt-5 sm:mt-6 space-y-5 sm:space-y-6">
                <div className="relative overflow-hidden rounded-2xl sm:rounded-[2rem] bg-[#293896] shadow-lg p-5 sm:p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8 border border-blue-800/50">
                  {isAdmin && (
                    <ActionButtons
                      onEdit={() => handleOpenSettingsModal('icit_wifi_software')}
                      positionClass="top-3.5 right-3.5"
                      hideDelete={true}
                      size="sm"
                    />
                  )}
                  <div className="absolute inset-0 bg-blue-500/10 opacity-30 mix-blend-overlay pointer-events-none"></div>
                  <div className={`relative z-10 flex-1 max-w-2xl w-full ${isAdmin ? 'pr-12 sm:pr-14' : ''}`}>
                    <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
                      <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white rounded-2xl flex items-center justify-center p-2 shadow-md shrink-0">
                        <img
                          src={pageSettings.icit_logo_img || 'https://via.placeholder.com/150'}
                          alt="ICIT"
                          className="w-full h-full object-contain"
                          onError={(e) => { e.target.src = "https://via.placeholder.com/150"; }}
                        />
                      </div>
                      <h2 className="text-xl sm:text-2xl md:text-4xl font-extrabold text-white tracking-tight drop-shadow-md break-words">
                        {pageSettings.icit_title}
                      </h2>
                    </div>
                    <h3 className="text-base sm:text-lg md:text-xl font-bold text-blue-200 mb-2">{pageSettings.icit_subtitle}</h3>
                    <p className="text-slate-200 text-xs sm:text-sm leading-relaxed mb-5">{pageSettings.icit_desc}</p>
                    <a
                      href={pageSettings.icit_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 bg-white text-[#293896] px-5 py-2.5 sm:py-3 rounded-full font-bold text-xs hover:bg-blue-50 transition-colors shadow-md transform hover:-translate-y-0.5"
                    >
                      <span>ไปที่งานบริการ</span>
                      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                    </a>
                  </div>
                  <div className="relative z-10 w-full md:w-[40%] flex justify-center items-center">
                    <motion.img
                      src={pageSettings.icit_main_img || 'https://via.placeholder.com/350'}
                      alt="ICIT Options"
                      whileHover={{ scale: 1.04 }}
                      transition={{ duration: 0.35 }}
                      className="w-full max-w-[260px] sm:max-w-[340px] object-cover rounded-2xl sm:rounded-[1.5rem] shadow-xl border-4 border-white/10"
                      onError={(e) => { e.target.src = "https://via.placeholder.com/350"; }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
                  {/* 💻 ซอฟต์แวร์ลิขสิทธิ์ */}
                  <div className="bg-slate-50/60 rounded-2xl sm:rounded-[2rem] p-5 sm:p-6 border border-slate-100 flex flex-col shadow-sm hover:shadow-md transition-shadow relative">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-5">
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-slate-800 truncate">{pageSettings.software_title}</h3>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <a href={pageSettings.software_url} target="_blank" rel="noreferrer" className="text-[11px] font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors">
                          ดาวน์โหลด
                        </a>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => openJsonItemModal('software_list')}
                            className="text-[11px] font-bold text-white bg-slate-900 hover:bg-purple-700 px-2.5 py-1.5 rounded-lg shadow-sm transition-colors"
                          >
                            + เพิ่ม
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-auto">
                      {(pageSettings.software_list || []).map((sw, i) => (
                        <div key={i} className="relative group/sw">
                          {isAdmin && (
                            <ActionButtons
                              onEdit={() => openJsonItemModal('software_list', i)}
                              onDelete={() => handleDeleteJsonItem('software_list', i)}
                              positionClass="top-1.5 right-1.5"
                              size="sm"
                            />
                          )}
                          <a href={pageSettings.software_url} target="_blank" rel="noreferrer" className="flex items-center justify-center rounded-xl bg-white border border-slate-100 shadow-sm overflow-hidden h-20 w-full group-hover/sw:scale-105 group-hover/sw:shadow-md transition-all duration-300">
                            <img
                              src={sw.img || 'https://via.placeholder.com/150'}
                              alt={sw.name}
                              title={sw.name}
                              className="w-full h-full object-contain p-2"
                              onError={(e) => { e.target.src = "https://via.placeholder.com/150"; }}
                            />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 📡 บริการเครือข่าย Wi-Fi */}
                  <div className="bg-slate-50/60 rounded-2xl sm:rounded-[2rem] p-5 sm:p-6 border border-slate-100 flex flex-col shadow-sm hover:shadow-md transition-shadow relative">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-5">
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 shrink-0">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" /></svg>
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-slate-800 truncate">{pageSettings.wifi_title}</h3>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <a href={pageSettings.wifi_url} target="_blank" rel="noreferrer" className="text-[11px] font-bold text-teal-600 bg-teal-50 px-3 py-1.5 rounded-full hover:bg-teal-100 transition-colors">
                          คู่มือใช้งาน
                        </a>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleOpenSettingsModal('icit_wifi_software')}
                            className="w-7 h-7 rounded-lg bg-[#a2abb3] text-white hover:bg-slate-600 inline-flex items-center justify-center transition-colors"
                            title="แก้ไขข้อมูล Wi-Fi"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-100 shadow-sm">
                        <div className="flex flex-wrap gap-2 mb-2">
                          <span className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-md text-[10px] font-bold text-slate-700">@KMUTNB</span>
                          <span className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-md text-[10px] font-bold text-slate-700">@KMUTNB by AIS / TRUE</span>
                        </div>
                        <p className="text-xs font-medium text-slate-600 mb-1">{pageSettings.wifi_kmutnb_desc1}</p>
                        <p className="text-[11px] text-rose-500">{pageSettings.wifi_kmutnb_desc2}</p>
                      </div>
                      <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-md text-[10px] font-bold text-slate-700">eduroam</span>
                        </div>
                        <div className="text-xs text-slate-600 space-y-1 break-all">
                          <p><span className="font-bold">User:</span> {pageSettings.wifi_eduroam_user}</p>
                          <p><span className="font-bold">Pass:</span> {pageSettings.wifi_eduroam_pass}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
                  {/* 🔧 IT Clinic */}
                  <div className="bg-slate-50/60 rounded-2xl sm:rounded-[2rem] p-5 sm:p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-5">
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 shrink-0">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-slate-800 truncate">{pageSettings.it_clinic_title}</h3>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <a href={pageSettings.it_clinic_url} target="_blank" rel="noreferrer" className="text-[11px] font-bold text-purple-600 bg-purple-50 px-3 py-1.5 rounded-full hover:bg-purple-100 transition-colors">
                          ติดต่อใช้บริการ
                        </a>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleOpenSettingsModal('clinic_hosting')}
                            className="w-7 h-7 rounded-lg bg-[#a2abb3] text-white hover:bg-slate-600 inline-flex items-center justify-center transition-colors"
                            title="แก้ไขข้อมูล IT Clinic"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4">
                      <div className="bg-white p-3 rounded-xl border border-purple-100 text-center shadow-sm">
                        <p className="text-[11px] text-purple-700 font-bold">นักศึกษา</p>
                        <p className="text-lg sm:text-xl font-black text-slate-800">{pageSettings.it_clinic_student_price} <span className="text-[11px] font-normal">บาท</span></p>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-pink-100 text-center shadow-sm">
                        <p className="text-[11px] text-pink-700 font-bold">บุคลากร</p>
                        <p className="text-lg sm:text-xl font-black text-slate-800">{pageSettings.it_clinic_staff_price} <span className="text-[11px] font-normal">บาท</span></p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold text-slate-500">รายการซอฟต์แวร์ที่รองรับ</span>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => openJsonItemModal('it_clinic_table')}
                          className="text-[11px] font-bold bg-slate-900 hover:bg-purple-700 text-white px-2.5 py-1 rounded-lg shadow-sm transition-colors"
                        >
                          + เพิ่มรายการ
                        </button>
                      )}
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm text-xs overflow-hidden">
                      <div className="overflow-x-auto w-full">
                        <table className="w-full min-w-[300px] text-left">
                          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                            <tr>
                              <th className="py-2 px-3 font-bold">Software</th>
                              <th className="py-2 px-2 text-center">ส่วนตัว</th>
                              <th className="py-2 px-2 text-center">มจพ.</th>
                              {isAdmin && <th className="py-2 px-3 text-right">จัดการ</th>}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-600">
                            {(pageSettings.it_clinic_table || []).map((row, i) => (
                              <tr key={i} className="hover:bg-slate-50">
                                <td className="py-1.5 px-3 font-medium">{row.name}</td>
                                <td className={`py-1.5 px-2 text-center ${row.private === 'YES' ? 'text-emerald-600 font-bold' : 'text-slate-300'}`}>{row.private}</td>
                                <td className={`py-1.5 px-2 text-center ${row.kmutnb === 'YES' ? 'text-emerald-600 font-bold' : 'text-slate-300'}`}>{row.kmutnb}</td>
                                {isAdmin && (
                                  <td className="py-1.5 px-3 text-right whitespace-nowrap">
                                    <button type="button" onClick={() => openJsonItemModal('it_clinic_table', i)} className="text-purple-600 hover:text-purple-800 mr-2 font-bold">แก้ไข</button>
                                    <button type="button" onClick={() => handleDeleteJsonItem('it_clinic_table', i)} className="text-rose-500 hover:text-rose-700 font-bold">ลบ</button>
                                  </td>
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* ☁️ Hosting */}
                  <div className="relative overflow-hidden rounded-2xl sm:rounded-[2rem] bg-gradient-to-br from-indigo-900 to-slate-900 p-5 sm:p-7 shadow-sm border border-slate-700 flex flex-col justify-center">
                    {isAdmin && (
                      <ActionButtons
                        onEdit={() => handleOpenSettingsModal('clinic_hosting')}
                        positionClass="top-3.5 right-3.5"
                        hideDelete={true}
                        size="sm"
                      />
                    )}
                    <div className="relative z-10 pr-10">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 border border-white/20 text-cyan-300 text-[10px] font-bold tracking-widest uppercase mb-3 backdrop-blur-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
                        <span>Web & Database</span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-white mb-2 tracking-tight">{pageSettings.hosting_title}</h3>
                      <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-5">{pageSettings.hosting_desc}</p>
                      <a
                        href={pageSettings.hosting_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold text-xs shadow-md transform hover:-translate-y-0.5 transition-all"
                      >
                        <span>ขอใช้บริการ</span>
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                      </a>
                    </div>
                  </div>
                </div>

                {/* 4.2 💳 บัตรประจำตัวนักศึกษาและบัญชีธนาคาร */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.6 }}
                  className="relative overflow-hidden rounded-2xl sm:rounded-[2rem] bg-gradient-to-br from-slate-50 via-white to-purple-50/60 border border-slate-200/80 p-5 sm:p-8 shadow-sm"
                >
                  {isAdmin && (
                    <ActionButtons
                      onEdit={() => handleOpenSettingsModal('bank_student_header')}
                      positionClass="top-3.5 right-3.5"
                      hideDelete={true}
                      size="sm"
                    />
                  )}

                  <div className={`flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6 ${isAdmin ? 'pr-12' : ''}`}>
                    <div>
                      <h3 className="text-lg sm:text-xl font-black text-slate-800 tracking-tight">
                        {bankStudentTitle}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1 whitespace-pre-line">
                        {bankStudentDesc}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                    {/* การ์ด 1: บัตรประจำตัวนักศึกษา (StudentCard) */}
                    <motion.div
                      whileHover={{ y: -6, rotateY: 3, rotateX: -2 }}
                      transition={{ type: "spring", stiffness: 260, damping: 20 }}
                      style={{ transformStyle: "preserve-3d" }}
                      onClick={() => setPreviewLightbox({
                        title: studentCardLabel,
                        subtitle: studentCardNote,
                        src: resolvedStudentCardImg,
                        ratioClass: "max-h-[78vh] w-auto object-contain"
                      })}
                      className="group cursor-pointer relative overflow-hidden rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-sm hover:shadow-xl transition-shadow flex flex-col justify-between"
                    >
                      {isAdmin && (
                        <ActionButtons
                          onEdit={() => handleOpenSettingsModal('student_card')}
                          positionClass="top-3 right-3"
                          hideDelete={true}
                          size="sm"
                        />
                      )}

                      <motion.div
                        initial={{ x: "-130%", opacity: 0 }}
                        whileHover={{ x: "160%", opacity: [0, 0.45, 0] }}
                        transition={{ duration: 0.9, ease: "easeInOut" }}
                        className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/80 to-transparent skew-x-12 z-20"
                      />

                      <div className="relative aspect-[16/10] w-full rounded-xl bg-gradient-to-br from-slate-100 to-purple-50/70 border border-slate-100 overflow-hidden flex items-center justify-center p-2.5 mb-4">
                        <motion.img
                          src={resolvedStudentCardImg}
                          alt={studentCardLabel}
                          animate={{ y: [0, -4, 0] }}
                          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                          onError={(e) => { e.target.src = studentCardAsset; }}
                          className="w-full h-full object-contain rounded-lg drop-shadow-md group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute bottom-2 right-2 px-2.5 py-1 rounded-full bg-slate-900/75 backdrop-blur-xs text-white text-[10px] font-bold opacity-90 group-hover:bg-purple-600 transition-colors">
                          คลิกเพื่อขยายดู
                        </span>
                      </div>

                      <div>
                        <h4 className="text-sm sm:text-base font-black text-slate-800 group-hover:text-purple-700 transition-colors">
                          {studentCardLabel}
                        </h4>
                        <p className="text-xs text-slate-500 font-medium mt-1 whitespace-pre-line">
                          {studentCardNote}
                        </p>
                      </div>
                    </motion.div>

                    {/* การ์ด 2: สมุดบัญชีธนาคาร (BookBank) */}
                    <motion.div
                      whileHover={{ y: -6, rotateY: -3, rotateX: -2 }}
                      transition={{ type: "spring", stiffness: 260, damping: 20 }}
                      style={{ transformStyle: "preserve-3d" }}
                      onClick={() => setPreviewLightbox({
                        title: bookBankLabel,
                        subtitle: bookBankNote,
                        src: resolvedBookBankImg,
                        ratioClass: "max-h-[78vh] w-auto object-contain"
                      })}
                      className="group cursor-pointer relative overflow-hidden rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-sm hover:shadow-xl transition-shadow flex flex-col justify-between"
                    >
                      {isAdmin && (
                        <ActionButtons
                          onEdit={() => handleOpenSettingsModal('book_bank')}
                          positionClass="top-3 right-3"
                          hideDelete={true}
                          size="sm"
                        />
                      )}

                      <motion.div
                        initial={{ x: "-130%", opacity: 0 }}
                        whileHover={{ x: "160%", opacity: [0, 0.45, 0] }}
                        transition={{ duration: 0.9, ease: "easeInOut" }}
                        className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/80 to-transparent skew-x-12 z-20"
                      />

                      <div className="relative aspect-[16/10] w-full rounded-xl bg-gradient-to-br from-blue-50/80 to-indigo-100/60 border border-blue-100/70 overflow-hidden flex items-center justify-center p-2.5 mb-4">
                        <motion.img
                          src={resolvedBookBankImg}
                          alt={bookBankLabel}
                          animate={{ y: [0, -4, 0] }}
                          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
                          onError={(e) => { e.target.src = bookBankAsset; }}
                          className="w-full h-full object-contain rounded-lg drop-shadow-md group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute bottom-2 right-2 px-2.5 py-1 rounded-full bg-slate-900/75 backdrop-blur-xs text-white text-[10px] font-bold opacity-90 group-hover:bg-blue-600 transition-colors">
                          คลิกเพื่อขยายดู
                        </span>
                      </div>

                      <div>
                        <h4 className="text-sm sm:text-base font-black text-slate-800 group-hover:text-blue-700 transition-colors">
                          {bookBankLabel}
                        </h4>
                        <p className="text-xs text-slate-500 font-medium mt-1 whitespace-pre-line">
                          {bookBankNote}
                        </p>
                      </div>
                    </motion.div>
                  </div>
                </motion.div>

                {/* 4.3 📱 ประชาสัมพันธ์ แอปพลิเคชันบริการการศึกษา KMUTNB UNI HUB (อยู่ในส่วน ICIT ช่วงท้ายแทนการ์ดประกันเดิม) */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.6 }}
                  className="relative overflow-hidden rounded-2xl sm:rounded-[2rem] bg-gradient-to-br from-blue-50/80 via-white to-indigo-50/70 border border-blue-100/90 p-5 sm:p-8 shadow-sm"
                >
                  {isAdmin && (
                    <ActionButtons
                      onEdit={() => handleOpenSettingsModal('unihub')}
                      positionClass="top-3.5 right-3.5"
                      hideDelete={true}
                      size="sm"
                    />
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                    <div className={`lg:col-span-7 space-y-4 ${isAdmin ? 'pr-10 lg:pr-4' : ''}`}>
                      <h3 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
                        {unihubTitle}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed whitespace-pre-line">
                        {unihubDesc}
                      </p>

                      <div className="p-4 rounded-2xl bg-white/90 border border-blue-100 text-xs text-slate-600 space-y-1.5 shadow-2xs">
                        <p className="font-bold text-slate-800 flex items-center gap-1.5">
                          <svg className="w-4 h-4 text-blue-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                          <span>สัดส่วนกราฟิกประชาสัมพันธ์ที่รองรับ: 1080 × 1350 px (แนวตั้ง 4:5)</span>
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {isAdmin
                            ? 'กดปุ่มแก้ไขด้านขวาบนเพื่ออัปโหลดภาพโปสเตอร์ KMUTNB UNI HUB ขนาด 1080×1350 px หรือใส่ลิงก์ดาวน์โหลดแอป'
                            : 'สามารถคลิกที่ภาพโปสเตอร์ด้านข้างเพื่อขยายดูรายละเอียดได้'}
                        </p>
                      </div>

                      {unihubUrl && (
                        <div className="pt-1">
                          <a
                            href={unihubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs shadow-md transition-all transform hover:-translate-y-0.5"
                          >
                            <span>ดาวน์โหลด / เข้าใช้งาน KMUTNB UNI HUB</span>
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-5 flex flex-col items-center">
                      <motion.div
                        whileHover={{ y: -5, scale: 1.015 }}
                        transition={{ type: "spring", stiffness: 280, damping: 22 }}
                        onClick={() => {
                          if (unihubPosterUrl) {
                            setPreviewLightbox({
                              title: unihubTitle,
                              subtitle: 'กราฟิกประชาสัมพันธ์ขนาด 1080 × 1350 px',
                              src: unihubPosterUrl,
                              ratioClass: "max-h-[82vh] w-auto object-contain"
                            });
                          }
                        }}
                        className={`relative w-full max-w-[340px] aspect-[1080/1350] rounded-2xl sm:rounded-3xl bg-white border-2 border-dashed border-blue-200/90 shadow-md overflow-hidden flex items-center justify-center ${unihubPosterUrl ? 'cursor-pointer group' : ''}`}
                      >
                        {unihubPosterUrl ? (
                          <>
                            <img
                              src={unihubPosterUrl}
                              alt={unihubTitle}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-slate-950/75 via-slate-900/35 to-transparent flex items-center justify-between text-white text-[11px] font-bold">
                              <span>1080 × 1350 px</span>
                              <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-xs">ขยายดูภาพ</span>
                            </div>
                          </>
                        ) : (
                          <div className="p-6 text-center space-y-2.5">
                            <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-inner">
                              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                            </div>
                            <p className="text-xs font-black text-slate-700">ช่องแสดงรูป KMUTNB UNI HUB</p>
                            <p className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full inline-block">
                              ขนาด 1080 × 1350 px (4:5)
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {isAdmin ? 'อัปโหลดรูปภาพได้ในปุ่มแก้ไขด้านขวาบน' : 'รอการอัปเดตภาพโปสเตอร์ประชาสัมพันธ์'}
                            </p>
                          </div>
                        )}
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </FadeInSection>
        </section>

        {/* ---------------- 📌 5. สวัสดิการประกันอุบัติเหตุนักศึกษา & การให้บริการคลินิก (แยกการ์ดอิสระ + แบนเนอร์ใหม่) ---------------- */}
        <section id="sec-accident" className="scroll-mt-24">
          <FadeInSection delay="0.32s">
            <div className={`p-5 sm:p-8 md:p-10 lg:p-12 mb-8 sm:mb-12 ${bentoGlass} border border-slate-100/80`}>
              {isAdmin && (
                <SectionAdminToolbar
                  onEditBanner={() => handleOpenBannerModal('sec_accident')}
                  addLabel={null}
                />
              )}

              <div className="flex flex-col items-center">
                <SectionBanner text={pageSettings.sec_accident_title || "สวัสดิการประกันอุบัติเหตุนักศึกษา"} variant="service" />
                {pageSettings.sec_accident_subtitle && (
                  <p className="text-slate-500 font-medium text-xs sm:text-sm text-center -mt-4 md:-mt-8 mb-4 whitespace-pre-line">
                    {pageSettings.sec_accident_subtitle}
                  </p>
                )}
              </div>

              <div className="mt-5 sm:mt-6 space-y-6 sm:space-y-8">
                {/* 5.1 🛡️ สวัสดิการประกันอุบัติเหตุนักศึกษา */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.6 }}
                  className="relative overflow-hidden rounded-2xl sm:rounded-[2rem] bg-gradient-to-br from-rose-50/70 via-white to-amber-50/60 border border-rose-100/90 p-5 sm:p-8 shadow-sm"
                >
                  {isAdmin && (
                    <ActionButtons
                      onEdit={() => handleOpenSettingsModal('accident_insurance')}
                      positionClass="top-3.5 right-3.5"
                      hideDelete={true}
                      size="sm"
                    />
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                    <div className={`lg:col-span-7 space-y-4 ${isAdmin ? 'pr-10 lg:pr-4' : ''}`}>
                      <h3 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
                        {accidentTitle}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed whitespace-pre-line">
                        {accidentDesc}
                      </p>

                      <div className="p-4 rounded-2xl bg-white/90 border border-rose-100 text-xs text-slate-600 space-y-1.5 shadow-2xs">
                        <p className="font-bold text-slate-800 flex items-center gap-1.5">
                          <svg className="w-4 h-4 text-rose-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                          <span>สัดส่วนกราฟิกประชาสัมพันธ์ที่รองรับ: 1080 × 1350 px (แนวตั้ง 4:5)</span>
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {isAdmin
                            ? 'กดปุ่มแก้ไขด้านขวาบนเพื่ออัปโหลดภาพโปสเตอร์ขนาด 1080×1350 px หรือใส่ลิงก์ข้อมูลประกันอุบัติเหตุ'
                            : 'สามารถคลิกที่ภาพโปสเตอร์ด้านข้างเพื่อขยายดูรายละเอียดได้'}
                        </p>
                      </div>

                      {accidentUrl && (
                        <div className="pt-1">
                          <a
                            href={accidentUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white font-bold text-xs shadow-md transition-all transform hover:-translate-y-0.5"
                          >
                            <span>ดูรายละเอียด / แบบฟอร์มประกันอุบัติเหตุ</span>
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-5 flex flex-col items-center">
                      <motion.div
                        whileHover={{ y: -5, scale: 1.015 }}
                        transition={{ type: "spring", stiffness: 280, damping: 22 }}
                        onClick={() => {
                          if (accidentPosterUrl) {
                            setPreviewLightbox({
                              title: accidentTitle,
                              subtitle: 'กราฟิกประชาสัมพันธ์ขนาด 1080 × 1350 px',
                              src: accidentPosterUrl,
                              ratioClass: "max-h-[82vh] w-auto object-contain"
                            });
                          }
                        }}
                        className={`relative w-full max-w-[340px] aspect-[1080/1350] rounded-2xl sm:rounded-3xl bg-white border-2 border-dashed border-rose-200/90 shadow-md overflow-hidden flex items-center justify-center ${accidentPosterUrl ? 'cursor-pointer group' : ''}`}
                      >
                        {accidentPosterUrl ? (
                          <>
                            <img
                              src={accidentPosterUrl}
                              alt={accidentTitle}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-slate-950/75 via-slate-900/35 to-transparent flex items-center justify-between text-white text-[11px] font-bold">
                              <span>1080 × 1350 px</span>
                              <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-xs">ขยายดูภาพ</span>
                            </div>
                          </>
                        ) : (
                          <div className="p-6 text-center space-y-2.5">
                            <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center shadow-inner">
                              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            </div>
                            <p className="text-xs font-black text-slate-700">ช่องแสดงรูปกราฟิกประกันอุบัติเหตุ</p>
                            <p className="text-[11px] font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full inline-block">
                              ขนาด 1080 × 1350 px (4:5)
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {isAdmin ? 'อัปโหลดรูปภาพได้ในปุ่มแก้ไขด้านขวาบน' : 'รอการอัปเดตภาพโปสเตอร์ประชาสัมพันธ์'}
                            </p>
                          </div>
                        )}
                      </motion.div>
                    </div>
                  </div>
                </motion.div>

                {/* 5.2 🏥 การให้บริการคลินิก (ต่อจากการ์ดประกันอุบัติเหตุ) */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.6 }}
                  className="relative overflow-hidden rounded-2xl sm:rounded-[2rem] bg-gradient-to-br from-emerald-50/75 via-white to-teal-50/60 border border-emerald-100/90 p-5 sm:p-8 shadow-sm"
                >
                  {isAdmin && (
                    <ActionButtons
                      onEdit={() => handleOpenSettingsModal('clinic_service')}
                      positionClass="top-3.5 right-3.5"
                      hideDelete={true}
                      size="sm"
                    />
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                    <div className={`lg:col-span-7 space-y-4 ${isAdmin ? 'pr-10 lg:pr-4' : ''}`}>
                      <h3 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
                        {clinicTitle}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed whitespace-pre-line">
                        {clinicDesc}
                      </p>

                      <div className="p-4 rounded-2xl bg-white/90 border border-emerald-100 text-xs text-slate-600 space-y-1.5 shadow-2xs">
                        <p className="font-bold text-slate-800 flex items-center gap-1.5">
                          <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                          <span>สัดส่วนกราฟิกประชาสัมพันธ์ที่รองรับ: 1080 × 1350 px (แนวตั้ง 4:5)</span>
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {isAdmin
                            ? 'กดปุ่มแก้ไขด้านขวาบนเพื่ออัปโหลดภาพโปสเตอร์การให้บริการคลินิกขนาด 1080×1350 px หรือใส่ลิงก์ข้อมูลเพิ่มเติม'
                            : 'สามารถคลิกที่ภาพโปสเตอร์ด้านข้างเพื่อขยายดูรายละเอียดได้'}
                        </p>
                      </div>

                      {clinicUrl && (
                        <div className="pt-1">
                          <a
                            href={clinicUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs shadow-md transition-all transform hover:-translate-y-0.5"
                          >
                            <span>ดูรายละเอียดการให้บริการคลินิก</span>
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-5 flex flex-col items-center">
                      <motion.div
                        whileHover={{ y: -5, scale: 1.015 }}
                        transition={{ type: "spring", stiffness: 280, damping: 22 }}
                        onClick={() => {
                          if (clinicPosterUrl) {
                            setPreviewLightbox({
                              title: clinicTitle,
                              subtitle: 'กราฟิกประชาสัมพันธ์ขนาด 1080 × 1350 px',
                              src: clinicPosterUrl,
                              ratioClass: "max-h-[82vh] w-auto object-contain"
                            });
                          }
                        }}
                        className={`relative w-full max-w-[340px] aspect-[1080/1350] rounded-2xl sm:rounded-3xl bg-white border-2 border-dashed border-emerald-200/90 shadow-md overflow-hidden flex items-center justify-center ${clinicPosterUrl ? 'cursor-pointer group' : ''}`}
                      >
                        {clinicPosterUrl ? (
                          <>
                            <img
                              src={clinicPosterUrl}
                              alt={clinicTitle}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-slate-950/75 via-slate-900/35 to-transparent flex items-center justify-between text-white text-[11px] font-bold">
                              <span>1080 × 1350 px</span>
                              <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-xs">ขยายดูภาพ</span>
                            </div>
                          </>
                        ) : (
                          <div className="p-6 text-center space-y-2.5">
                            <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-inner">
                              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                            </div>
                            <p className="text-xs font-black text-slate-700">ช่องแสดงรูปกราฟิกการให้บริการคลินิก</p>
                            <p className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full inline-block">
                              ขนาด 1080 × 1350 px (4:5)
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {isAdmin ? 'อัปโหลดรูปภาพได้ในปุ่มแก้ไขด้านขวาบน' : 'รอการอัปเดตภาพโปสเตอร์ประชาสัมพันธ์'}
                            </p>
                          </div>
                        )}
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </FadeInSection>
        </section>

        {/* ---------------- 📌 6. เพจหน่วยงาน ---------------- */}
        <section id="sec-social" className="scroll-mt-24">
          <FadeInSection delay="0.35s">
            <div className={`p-5 sm:p-8 md:p-10 lg:p-12 mb-8 sm:mb-12 ${bentoGlass} border border-slate-100/80 relative`}>
              {isAdmin && (
                <SectionAdminToolbar
                  onEditBanner={() => handleOpenBannerModal('social')}
                  addLabel={null}
                />
              )}

              <div className="flex flex-col items-center">
                <SectionBanner text={pageSettings.social_title || "เพจหน่วยงาน"} variant="social" />
                {pageSettings.social_desc && (
                  <p className="text-slate-500 font-medium text-xs sm:text-sm text-center -mt-4 md:-mt-8 mb-4 whitespace-pre-line">
                    {pageSettings.social_desc}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-8 relative z-10 mt-5 sm:mt-6">
                {/* Facebook */}
                <div className="bg-slate-50/60 rounded-2xl sm:rounded-[2rem] p-5 sm:p-7 border border-slate-100/80 relative">
                  <div className="flex items-center justify-between gap-2 mb-4 sm:mb-6">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#1877F2]/10 flex items-center justify-center text-[#1877F2] shrink-0">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                      </div>
                      <h3 className="font-extrabold text-slate-800 text-lg sm:text-xl truncate">Facebook</h3>
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => openJsonItemModal('facebook_pages')}
                        className="text-xs font-bold text-white bg-[#1877F2] px-3 py-1.5 rounded-lg hover:bg-blue-600 transition-colors shrink-0"
                      >
                        + เพิ่มเพจ
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(pageSettings.facebook_pages || []).map((page, idx) => (
                      <div key={idx} className="relative group/social">
                        {isAdmin && (
                          <ActionButtons
                            onEdit={() => openJsonItemModal('facebook_pages', idx)}
                            onDelete={() => handleDeleteJsonItem('facebook_pages', idx)}
                            positionClass="top-2 right-2"
                            size="sm"
                          />
                        )}
                        <a href={page.url} target="_blank" rel="noreferrer" className="flex items-center px-3.5 py-3 bg-white rounded-xl border border-slate-200/70 shadow-sm hover:border-blue-400 hover:shadow-md transition-all h-full">
                          <div className="flex-shrink-0 w-7 h-7 rounded-full bg-[#1877F2] flex items-center justify-center text-white mr-3">
                            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                          </div>
                          <span className={`font-bold text-slate-700 text-xs group-hover/social:text-[#1877F2] line-clamp-2 ${isAdmin ? 'pr-12' : ''}`}>
                            {page.name}
                          </span>
                        </a>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Instagram */}
                <div className="bg-slate-50/60 rounded-2xl sm:rounded-[2rem] p-5 sm:p-7 border border-slate-100/80 relative">
                  <div className="flex items-center justify-between gap-2 mb-4 sm:mb-6">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 shrink-0">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                      </div>
                      <h3 className="font-extrabold text-slate-800 text-lg sm:text-xl truncate">Instagram</h3>
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => openJsonItemModal('instagram_pages')}
                        className="text-xs font-bold text-white bg-pink-600 px-3 py-1.5 rounded-lg hover:bg-pink-700 transition-colors shrink-0"
                      >
                        + เพิ่มเพจ
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(pageSettings.instagram_pages || []).map((page, idx) => (
                      <div key={idx} className="relative group/social">
                        {isAdmin && (
                          <ActionButtons
                            onEdit={() => openJsonItemModal('instagram_pages', idx)}
                            onDelete={() => handleDeleteJsonItem('instagram_pages', idx)}
                            positionClass="top-2 right-2"
                            size="sm"
                          />
                        )}
                        <a href={page.url} target="_blank" rel="noreferrer" className="flex items-center px-3.5 py-3 bg-white rounded-xl border border-slate-200/70 shadow-sm hover:border-pink-400 hover:shadow-md transition-all h-full">
                          <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-500 flex items-center justify-center text-white mr-3">
                            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                          </div>
                          <span className={`font-bold text-slate-700 text-xs group-hover/social:text-pink-600 line-clamp-2 ${isAdmin ? 'pr-12' : ''}`}>
                            {page.name}
                          </span>
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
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
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 15l7-7 7 7"></path></svg>
      </motion.button>

      {/* ================= Lightbox Modal ดูภาพขยาย ================= */}
      <AnimatePresence>
        {previewLightbox && (
          <div
            onClick={() => setPreviewLightbox(null)}
            className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl p-4 sm:p-6"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-800">{previewLightbox.title}</h3>
                  {previewLightbox.subtitle && (
                    <p className="text-xs text-slate-500 mt-0.5">{previewLightbox.subtitle}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewLightbox(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold flex items-center justify-center shrink-0"
                >
                  ✕
                </button>
              </div>
              <div className="flex items-center justify-center bg-slate-50 rounded-2xl p-3 border border-slate-100">
                <img
                  src={previewLightbox.src}
                  alt={previewLightbox.title}
                  className={previewLightbox.ratioClass || "max-h-[75vh] w-auto object-contain rounded-xl"}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= Admin Modals ================= */}

      {/* 📌 Modal 1: เว็บไซต์บริการส่วนกลาง (Main Card) */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-2xl flex flex-col max-h-[90vh] overflow-hidden shadow-2xl">
              <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-slate-100 flex justify-between items-center shrink-0 gap-2">
                <h2 className="text-base sm:text-xl font-extrabold text-slate-800">{formData.id ? '✏️ แก้ไขเว็บไซต์บริการ' : '✨ เพิ่มเว็บไซต์บริการใหม่'}</h2>
                <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center transition-colors shrink-0">✕</button>
              </div>

              <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">หมวดหมู่</label>
                  <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} className="w-full p-2.5 sm:p-3 bg-white border border-slate-200 rounded-xl text-sm">
                    <option value="ส่วนกลางและระบบการศึกษา">ส่วนกลางและระบบการศึกษา</option>
                    <option value="ทรัพยากร พื้นที่เรียนรู้ และกิจกรรม">ทรัพยากร พื้นที่เรียนรู้ และกิจกรรม</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อเว็บไซต์</label>
                    <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full p-2.5 sm:p-3 bg-white border border-slate-200 rounded-xl text-sm" required />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อย่อ (Tag)</label>
                    <input type="text" value={formData.short} onChange={e => setFormData({ ...formData, short: e.target.value })} className="w-full p-2.5 sm:p-3 bg-white border border-slate-200 rounded-xl text-sm" required />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">URL เว็บไซต์</label>
                  <input type="url" value={formData.url} onChange={e => setFormData({ ...formData, url: e.target.value })} className="w-full p-2.5 sm:p-3 bg-white border border-slate-200 rounded-xl text-sm" required />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">คำอธิบาย</label>
                  <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} rows="2" className="w-full p-2.5 sm:p-3 bg-white border border-slate-200 rounded-xl text-sm"></textarea>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">สีของปุ่ม</label>
                  <select value={formData.color} onChange={e => setFormData({ ...formData, color: e.target.value })} className="w-full p-2.5 sm:p-3 bg-white border border-slate-200 rounded-xl text-sm">
                    {THEME_COLORS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>

                <div className="border border-slate-200 p-4 rounded-xl bg-slate-50">
                  <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                    <label className="block text-xs font-bold text-slate-700">อัปโหลดรูปภาพ (โลโก้บริการ)</label>
                    <span className="text-[10px] font-medium text-slate-500 bg-white px-2 py-1 rounded-md border border-slate-200 shadow-sm">
                      💡 แนะนำสัดส่วน 1:1 โปร่งใส (เช่น 400 x 400 px)
                    </span>
                  </div>
                  <input type="file" accept="image/*" onChange={(e) => setUploadFile(e.target.files[0])} className="block w-full text-xs sm:text-sm text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-colors mt-2" />

                  <div className="mt-3">
                    <label className="block text-xs font-bold text-slate-700 mb-1">หรือ URL รูปภาพโดยตรง</label>
                    <input type="text" value={formData.img_url} onChange={e => setFormData({ ...formData, img_url: e.target.value })} placeholder="https://..." className="w-full p-2.5 sm:p-3 bg-white border border-slate-200 rounded-xl text-sm" />
                  </div>

                  {formData.img_url && (
                    <div className="mt-4 pt-4 border-t border-slate-200">
                      <img src={formData.img_url} alt="Preview" className="h-16 w-16 object-contain mix-blend-multiply" />
                    </div>
                  )}
                </div>
              </div>

              <div className="px-5 py-4 sm:px-6 sm:py-5 border-t border-slate-100 flex justify-end gap-2.5 bg-slate-50 shrink-0">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 sm:px-5 py-2.5 rounded-full text-slate-600 font-bold bg-slate-200 hover:bg-slate-300 text-xs sm:text-sm">ยกเลิก</button>
                <button type="button" onClick={handleSaveService} disabled={isSaving} className="px-5 sm:px-6 py-2.5 rounded-full bg-purple-600 text-white font-bold hover:bg-purple-700 shadow-md text-xs sm:text-sm">{isSaving ? 'บันทึก...' : 'บันทึกข้อมูล'}</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 📌 Modal 2: ตั้งค่าข้อความหน้าเว็บแบบแยกการ์ดชัดเจน */}
      <AnimatePresence>
        {isSettingsModalOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm">
            <motion.form onSubmit={handleSaveSettings} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-[1.5rem] sm:rounded-[2rem] w-full max-w-xl flex flex-col max-h-[90vh] overflow-hidden shadow-2xl">
              <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-slate-100 flex justify-between items-center shrink-0 gap-2">
                <h2 className="text-base sm:text-xl font-extrabold text-slate-800">
                  {settingsModalType === 'header' ? '✏️ แก้ไขข้อความส่วนหัว' :
                   settingsModalType === 'banner' ? '✏️ แก้ไขแบนเนอร์' :
                   settingsModalType === 'highlight_card' ? '✏️ แก้ไขข้อมูลการ์ดไฮไลต์' :
                   settingsModalType === 'icit_wifi_software' ? '✏️ ตั้งค่า ICIT & Wi-Fi' :
                   settingsModalType === 'clinic_hosting' ? '✏️ ตั้งค่า IT Clinic & Hosting' :
                   settingsModalType === 'bank_student_header' ? '✏️ แก้ไขหัวข้อบัตรนักศึกษาและบัญชีธนาคาร' :
                   settingsModalType === 'student_card' ? '✏️ แก้ไขการ์ดบัตรประจำตัวนักศึกษา' :
                   settingsModalType === 'book_bank' ? '✏️ แก้ไขการ์ดสมุดบัญชีธนาคาร' :
                   settingsModalType === 'unihub' ? '✏️ แก้ไขประชาสัมพันธ์ KMUTNB UNI HUB' :
                   settingsModalType === 'accident_insurance' ? '✏️ แก้ไขสวัสดิการประกันอุบัติเหตุนักศึกษา' :
                   settingsModalType === 'clinic_service' ? '✏️ แก้ไขการให้บริการคลินิก' :
                   settingsModalType === 'social' ? '✏️ ตั้งค่าโซเชียลมีเดีย' :
                   '✏️ ตั้งค่าข้อมูล'}
                </h2>
                <button type="button" onClick={() => setIsSettingsModalOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center transition-colors shrink-0">✕</button>
              </div>

              <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">
                {settingsModalType === 'header' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold mb-1">หัวข้อหลัก</label>
                      <input type="text" value={settingsForm.header_title || ''} onChange={e => setSettingsForm({ ...settingsForm, header_title: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">คำบรรยายหลัก (กด Enter เว้นบรรทัดได้)</label>
                      <textarea value={settingsForm.header_subtitle || ''} onChange={e => setSettingsForm({ ...settingsForm, header_subtitle: e.target.value })} rows="4" className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white whitespace-pre-line"></textarea>
                    </div>
                  </>
                )}

                {settingsModalType === 'banner' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">ชื่อแบนเนอร์</label>
                      <input type="text" value={settingsForm.title || ''} onChange={(e) => setSettingsForm({ ...settingsForm, title: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">คำอธิบายแบนเนอร์ (กด Enter เว้นบรรทัดได้ - เว้นว่างได้)</label>
                      <textarea rows="3" value={settingsForm.subtitle || ''} onChange={(e) => setSettingsForm({ ...settingsForm, subtitle: e.target.value })} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm whitespace-pre-line"></textarea>
                    </div>
                  </>
                )}

                {settingsModalType === 'highlight_card' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">หัวข้อการ์ด</label>
                      <input
                        type="text"
                        value={settingsForm.title || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, title: e.target.value })}
                        className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">คำอธิบายการ์ด (กด Enter เว้นบรรทัดได้)</label>
                      <textarea
                        rows="3"
                        value={settingsForm.desc || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, desc: e.target.value })}
                        className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm whitespace-pre-line"
                      ></textarea>
                    </div>
                  </>
                )}

                {/* 1️⃣ แก้ไขเฉพาะหัวข้อส่วนบัตรนักศึกษาและบัญชีธนาคาร */}
                {settingsModalType === 'bank_student_header' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold mb-1">หัวข้อส่วนบัตรประจำตัวนักศึกษาและบัญชีธนาคาร</label>
                      <input
                        type="text"
                        required
                        value={settingsForm.bank_student_title || ''}
                        onChange={e => setSettingsForm({ ...settingsForm, bank_student_title: e.target.value })}
                        className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">คำอธิบายภาพรวม</label>
                      <textarea
                        rows="3"
                        value={settingsForm.bank_student_desc || ''}
                        onChange={e => setSettingsForm({ ...settingsForm, bank_student_desc: e.target.value })}
                        className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white whitespace-pre-line"
                      ></textarea>
                    </div>
                  </>
                )}

                {/* 2️⃣ แก้ไขเฉพาะการ์ดบัตรประจำตัวนักศึกษา (Student Card) */}
                {settingsModalType === 'student_card' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold mb-1">ชื่อการ์ดบัตรประจำตัวนักศึกษา</label>
                      <input
                        type="text"
                        required
                        value={settingsForm.student_card_label || ''}
                        onChange={e => setSettingsForm({ ...settingsForm, student_card_label: e.target.value })}
                        className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">คำอธิบายการใช้งานบัตรนักศึกษา</label>
                      <textarea
                        rows="3"
                        value={settingsForm.student_card_note || ''}
                        onChange={e => setSettingsForm({ ...settingsForm, student_card_note: e.target.value })}
                        className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white whitespace-pre-line"
                      ></textarea>
                    </div>

                    <div className="border border-purple-200/80 p-4 rounded-xl bg-purple-50/40 space-y-3">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <label className="block text-xs font-bold text-slate-700">เปลี่ยนรูปบัตรประจำตัวนักศึกษา (ไม่ใส่จะใช้รูปเริ่มต้น)</label>
                        <span className="text-[10px] font-bold text-purple-700 bg-white px-2.5 py-1 rounded-md border border-purple-200">
                          สัดส่วนแนะนำ 16:10
                        </span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setSettingsUploadFile(e.target.files[0])}
                        className="block w-full text-xs sm:text-sm text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-purple-100 file:text-purple-700 hover:file:bg-purple-200"
                      />
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">หรือ URL รูปบัตรประจำตัวนักศึกษา</label>
                        <input
                          type="text"
                          value={settingsForm.student_card_img_url || ''}
                          onChange={e => setSettingsForm({ ...settingsForm, student_card_img_url: e.target.value })}
                          placeholder="เว้นว่างเพื่อใช้รูปเริ่มต้นจากระบบ"
                          className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-white"
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* 3️⃣ แก้ไขเฉพาะการ์ดสมุดบัญชีธนาคาร (Book Bank) */}
                {settingsModalType === 'book_bank' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold mb-1">ชื่อการ์ดสมุดบัญชีธนาคาร</label>
                      <input
                        type="text"
                        required
                        value={settingsForm.bookbank_label || ''}
                        onChange={e => setSettingsForm({ ...settingsForm, bookbank_label: e.target.value })}
                        className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">คำอธิบายการใช้งานสมุดบัญชีธนาคาร</label>
                      <textarea
                        rows="3"
                        value={settingsForm.bookbank_note || ''}
                        onChange={e => setSettingsForm({ ...settingsForm, bookbank_note: e.target.value })}
                        className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white whitespace-pre-line"
                      ></textarea>
                    </div>

                    <div className="border border-blue-200/80 p-4 rounded-xl bg-blue-50/40 space-y-3">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <label className="block text-xs font-bold text-slate-700">เปลี่ยนรูปสมุดบัญชีธนาคาร (ไม่ใส่จะใช้รูปเริ่มต้น)</label>
                        <span className="text-[10px] font-bold text-blue-700 bg-white px-2.5 py-1 rounded-md border border-blue-200">
                          สัดส่วนแนะนำ 16:10
                        </span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setSettingsUploadFile(e.target.files[0])}
                        className="block w-full text-xs sm:text-sm text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200"
                      />
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">หรือ URL รูปสมุดบัญชีธนาคาร</label>
                        <input
                          type="text"
                          value={settingsForm.bookbank_img_url || ''}
                          onChange={e => setSettingsForm({ ...settingsForm, bookbank_img_url: e.target.value })}
                          placeholder="เว้นว่างเพื่อใช้รูปเริ่มต้นจากระบบ"
                          className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-white"
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* 4️⃣ แก้ไขเฉพาะการ์ดประชาสัมพันธ์ KMUTNB UNI HUB */}
                {settingsModalType === 'unihub' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold mb-1">หัวข้อแอปพลิเคชัน</label>
                      <input
                        type="text"
                        required
                        value={settingsForm.unihub_title || ''}
                        onChange={e => setSettingsForm({ ...settingsForm, unihub_title: e.target.value })}
                        className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">รายละเอียด KMUTNB UNI HUB</label>
                      <textarea
                        rows="3"
                        value={settingsForm.unihub_desc || ''}
                        onChange={e => setSettingsForm({ ...settingsForm, unihub_desc: e.target.value })}
                        className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white whitespace-pre-line"
                      ></textarea>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">ลิงก์ดาวน์โหลด / เข้าใช้งานแอป (ถ้ามี)</label>
                      <input
                        type="text"
                        value={settingsForm.unihub_url || ''}
                        onChange={e => setSettingsForm({ ...settingsForm, unihub_url: e.target.value })}
                        placeholder="https://..."
                        className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white"
                      />
                    </div>

                    <div className="border border-blue-200/80 p-4 rounded-xl bg-blue-50/40 space-y-3">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <label className="block text-xs font-bold text-slate-700">อัปโหลดรูปกราฟิก KMUTNB UNI HUB</label>
                        <span className="text-[10px] font-bold text-blue-700 bg-white px-2.5 py-1 rounded-md border border-blue-200 shadow-2xs">
                          📐 แนะนำขนาด 1080 × 1350 px (สัดส่วน 4:5)
                        </span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setSettingsUploadFile(e.target.files[0])}
                        className="block w-full text-xs sm:text-sm text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200"
                      />
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">หรือ URL รูปกราฟิก (1080×1350 px)</label>
                        <input
                          type="text"
                          value={settingsForm.unihub_poster_url || ''}
                          onChange={e => setSettingsForm({ ...settingsForm, unihub_poster_url: e.target.value })}
                          placeholder="https://..."
                          className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-white"
                        />
                      </div>
                      {(settingsUploadFile || settingsForm.unihub_poster_url) && (
                        <div className="pt-2">
                          <img
                            src={settingsUploadFile ? URL.createObjectURL(settingsUploadFile) : settingsForm.unihub_poster_url}
                            alt="ตัวอย่างโปสเตอร์"
                            className="max-h-40 rounded-lg border border-blue-200 object-contain mx-auto"
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* 5️⃣ แก้ไขเฉพาะการ์ดสวัสดิการประกันอุบัติเหตุนักศึกษา */}
                {settingsModalType === 'accident_insurance' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold mb-1">หัวข้อสวัสดิการประกันอุบัติเหตุ</label>
                      <input
                        type="text"
                        required
                        value={settingsForm.accident_title || ''}
                        onChange={e => setSettingsForm({ ...settingsForm, accident_title: e.target.value })}
                        className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">รายละเอียดสวัสดิการประกันอุบัติเหตุ</label>
                      <textarea
                        rows="3"
                        value={settingsForm.accident_desc || ''}
                        onChange={e => setSettingsForm({ ...settingsForm, accident_desc: e.target.value })}
                        className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white whitespace-pre-line"
                      ></textarea>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">ลิงก์รายละเอียด / แบบฟอร์มประกันอุบัติเหตุ (ถ้ามี)</label>
                      <input
                        type="text"
                        value={settingsForm.accident_url || ''}
                        onChange={e => setSettingsForm({ ...settingsForm, accident_url: e.target.value })}
                        placeholder="https://..."
                        className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white"
                      />
                    </div>

                    <div className="border border-rose-200/80 p-4 rounded-xl bg-rose-50/40 space-y-3">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <label className="block text-xs font-bold text-slate-700">อัปโหลดรูปกราฟิกประกันอุบัติเหตุ</label>
                        <span className="text-[10px] font-bold text-rose-700 bg-white px-2.5 py-1 rounded-md border border-rose-200 shadow-2xs">
                          📐 แนะนำขนาด 1080 × 1350 px (สัดส่วน 4:5)
                        </span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setSettingsUploadFile(e.target.files[0])}
                        className="block w-full text-xs sm:text-sm text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-rose-100 file:text-rose-700 hover:file:bg-rose-200"
                      />
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">หรือ URL รูปกราฟิก (1080×1350 px)</label>
                        <input
                          type="text"
                          value={settingsForm.accident_poster_url || ''}
                          onChange={e => setSettingsForm({ ...settingsForm, accident_poster_url: e.target.value })}
                          placeholder="https://..."
                          className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-white"
                        />
                      </div>
                      {(settingsUploadFile || settingsForm.accident_poster_url) && (
                        <div className="pt-2">
                          <img
                            src={settingsUploadFile ? URL.createObjectURL(settingsUploadFile) : settingsForm.accident_poster_url}
                            alt="ตัวอย่างโปสเตอร์"
                            className="max-h-40 rounded-lg border border-rose-200 object-contain mx-auto"
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* 6️⃣ แก้ไขเฉพาะการ์ดการให้บริการคลินิก */}
                {settingsModalType === 'clinic_service' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold mb-1">หัวข้อการให้บริการคลินิก</label>
                      <input
                        type="text"
                        required
                        value={settingsForm.clinic_title || ''}
                        onChange={e => setSettingsForm({ ...settingsForm, clinic_title: e.target.value })}
                        className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">รายละเอียดการให้บริการคลินิก</label>
                      <textarea
                        rows="3"
                        value={settingsForm.clinic_desc || ''}
                        onChange={e => setSettingsForm({ ...settingsForm, clinic_desc: e.target.value })}
                        className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white whitespace-pre-line"
                      ></textarea>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">ลิงก์รายละเอียดเพิ่มเติม (ถ้ามี)</label>
                      <input
                        type="text"
                        value={settingsForm.clinic_url || ''}
                        onChange={e => setSettingsForm({ ...settingsForm, clinic_url: e.target.value })}
                        placeholder="https://..."
                        className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm bg-white"
                      />
                    </div>

                    <div className="border border-emerald-200/80 p-4 rounded-xl bg-emerald-50/40 space-y-3">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <label className="block text-xs font-bold text-slate-700">อัปโหลดรูปกราฟิกการให้บริการคลินิก</label>
                        <span className="text-[10px] font-bold text-emerald-700 bg-white px-2.5 py-1 rounded-md border border-emerald-200 shadow-2xs">
                          📐 แนะนำขนาด 1080 × 1350 px (สัดส่วน 4:5)
                        </span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setSettingsUploadFile(e.target.files[0])}
                        className="block w-full text-xs sm:text-sm text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-emerald-100 file:text-emerald-700 hover:file:bg-emerald-200"
                      />
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">หรือ URL รูปกราฟิก (1080×1350 px)</label>
                        <input
                          type="text"
                          value={settingsForm.clinic_poster_url || ''}
                          onChange={e => setSettingsForm({ ...settingsForm, clinic_poster_url: e.target.value })}
                          placeholder="https://..."
                          className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-white"
                        />
                      </div>
                      {(settingsUploadFile || settingsForm.clinic_poster_url) && (
                        <div className="pt-2">
                          <img
                            src={settingsUploadFile ? URL.createObjectURL(settingsUploadFile) : settingsForm.clinic_poster_url}
                            alt="ตัวอย่างโปสเตอร์"
                            className="max-h-40 rounded-lg border border-emerald-200 object-contain mx-auto"
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}

                {settingsModalType === 'icit_wifi_software' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold mb-1">หัวข้อ ICIT</label>
                      <input type="text" value={settingsForm.icit_title || ''} onChange={e => setSettingsForm({ ...settingsForm, icit_title: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">หัวข้อรอง ICIT</label>
                      <input type="text" value={settingsForm.icit_subtitle || ''} onChange={e => setSettingsForm({ ...settingsForm, icit_subtitle: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">รายละเอียด ICIT</label>
                      <textarea value={settingsForm.icit_desc || ''} onChange={e => setSettingsForm({ ...settingsForm, icit_desc: e.target.value })} rows="3" className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white"></textarea>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">URL งานบริการ ICIT</label>
                      <input type="text" value={settingsForm.icit_url || ''} onChange={e => setSettingsForm({ ...settingsForm, icit_url: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                    </div>

                    {/* ✅ อัปโหลดไฟล์รูปโลโก้ ICIT & รูปภาพหลัก ICIT */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                      {/* กล่องที่ 1: โลโก้ ICIT */}
                      <div className="border border-blue-200/80 p-3.5 rounded-xl bg-blue-50/40 space-y-2.5">
                        <div className="flex justify-between items-center">
                          <label className="block text-xs font-bold text-slate-700">โลโก้ ICIT</label>
                          <span className="text-[10px] font-bold text-blue-700 bg-white px-2 py-0.5 rounded border border-blue-200">1:1 (150×150)</span>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setIcitLogoUploadFile(e.target.files[0])}
                          className="block w-full text-xs text-slate-500 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-[11px] file:font-semibold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200"
                        />
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">หรือ URL โลโก้ ICIT</label>
                          <input
                            type="text"
                            value={settingsForm.icit_logo_img || ''}
                            onChange={e => setSettingsForm({ ...settingsForm, icit_logo_img: e.target.value })}
                            placeholder="https://..."
                            className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-white"
                          />
                        </div>
                        {(icitLogoUploadFile || settingsForm.icit_logo_img) && (
                          <div className="pt-1 flex justify-center">
                            <img
                              src={icitLogoUploadFile ? URL.createObjectURL(icitLogoUploadFile) : settingsForm.icit_logo_img}
                              alt="Preview Logo"
                              className="h-14 w-14 object-contain bg-white rounded-lg p-1 border border-slate-200"
                            />
                          </div>
                        )}
                      </div>

                      {/* กล่องที่ 2: รูปภาพหลัก ICIT */}
                      <div className="border border-indigo-200/80 p-3.5 rounded-xl bg-indigo-50/40 space-y-2.5">
                        <div className="flex justify-between items-center">
                          <label className="block text-xs font-bold text-slate-700">รูปภาพหลัก ICIT</label>
                          <span className="text-[10px] font-bold text-indigo-700 bg-white px-2 py-0.5 rounded border border-indigo-200">1:1 (350×350)</span>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setIcitMainUploadFile(e.target.files[0])}
                          className="block w-full text-xs text-slate-500 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-[11px] file:font-semibold file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200"
                        />
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">หรือ URL รูปภาพหลัก ICIT</label>
                          <input
                            type="text"
                            value={settingsForm.icit_main_img || ''}
                            onChange={e => setSettingsForm({ ...settingsForm, icit_main_img: e.target.value })}
                            placeholder="https://..."
                            className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-white"
                          />
                        </div>
                        {(icitMainUploadFile || settingsForm.icit_main_img) && (
                          <div className="pt-1 flex justify-center">
                            <img
                              src={icitMainUploadFile ? URL.createObjectURL(icitMainUploadFile) : settingsForm.icit_main_img}
                              alt="Preview Main"
                              className="h-14 w-14 object-cover bg-white rounded-lg border border-slate-200"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <hr className="my-3 border-slate-100" />
                    <div>
                      <label className="block text-xs font-bold mb-1">หัวข้อ ซอฟต์แวร์</label>
                      <input type="text" value={settingsForm.software_title || ''} onChange={e => setSettingsForm({ ...settingsForm, software_title: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">URL ดาวน์โหลดซอฟต์แวร์</label>
                      <input type="text" value={settingsForm.software_url || ''} onChange={e => setSettingsForm({ ...settingsForm, software_url: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                    </div>

                    <hr className="my-3 border-slate-100" />
                    <div><label className="block text-xs sm:text-sm font-bold text-teal-600 mb-1">ตั้งค่า Wi-Fi</label></div>
                    <div>
                      <label className="block text-xs font-bold mb-1">หัวข้อ Wi-Fi</label>
                      <input type="text" value={settingsForm.wifi_title || ''} onChange={e => setSettingsForm({ ...settingsForm, wifi_title: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">URL คู่มือ Wi-Fi</label>
                      <input type="text" value={settingsForm.wifi_url || ''} onChange={e => setSettingsForm({ ...settingsForm, wifi_url: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                      <div>
                        <label className="block text-xs font-bold mb-1">KMUTNB คำอธิบาย 1</label>
                        <input type="text" value={settingsForm.wifi_kmutnb_desc1 || ''} onChange={e => setSettingsForm({ ...settingsForm, wifi_kmutnb_desc1: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1">KMUTNB คำอธิบาย 2</label>
                        <input type="text" value={settingsForm.wifi_kmutnb_desc2 || ''} onChange={e => setSettingsForm({ ...settingsForm, wifi_kmutnb_desc2: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1">Eduroam User</label>
                        <input type="text" value={settingsForm.wifi_eduroam_user || ''} onChange={e => setSettingsForm({ ...settingsForm, wifi_eduroam_user: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1">Eduroam Pass</label>
                        <input type="text" value={settingsForm.wifi_eduroam_pass || ''} onChange={e => setSettingsForm({ ...settingsForm, wifi_eduroam_pass: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                      </div>
                    </div>
                  </>
                )}

                {settingsModalType === 'clinic_hosting' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold mb-1">หัวข้อ IT Clinic</label>
                      <input type="text" value={settingsForm.it_clinic_title || ''} onChange={e => setSettingsForm({ ...settingsForm, it_clinic_title: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">URL ติดต่อ IT Clinic</label>
                      <input type="text" value={settingsForm.it_clinic_url || ''} onChange={e => setSettingsForm({ ...settingsForm, it_clinic_url: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                      <div>
                        <label className="block text-xs font-bold mb-1">ราคา นศ.</label>
                        <input type="text" value={settingsForm.it_clinic_student_price || ''} onChange={e => setSettingsForm({ ...settingsForm, it_clinic_student_price: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1">ราคา บุคลากร</label>
                        <input type="text" value={settingsForm.it_clinic_staff_price || ''} onChange={e => setSettingsForm({ ...settingsForm, it_clinic_staff_price: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                      </div>
                    </div>

                    <hr className="my-3 border-slate-100" />
                    <div><label className="block text-xs sm:text-sm font-bold text-indigo-600 mb-1">ตั้งค่า Hosting</label></div>
                    <div>
                      <label className="block text-xs font-bold mb-1">หัวข้อ Hosting</label>
                      <input type="text" value={settingsForm.hosting_title || ''} onChange={e => setSettingsForm({ ...settingsForm, hosting_title: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">URL ขอโฮสติ้ง</label>
                      <input type="text" value={settingsForm.hosting_url || ''} onChange={e => setSettingsForm({ ...settingsForm, hosting_url: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">รายละเอียด Hosting</label>
                      <textarea value={settingsForm.hosting_desc || ''} onChange={e => setSettingsForm({ ...settingsForm, hosting_desc: e.target.value })} rows="3" className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white"></textarea>
                    </div>
                  </>
                )}

                {settingsModalType === 'social' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold mb-1">หัวข้อ โซเชียล</label>
                      <input type="text" value={settingsForm.social_title || ''} onChange={e => setSettingsForm({ ...settingsForm, social_title: e.target.value })} className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">คำบรรยาย โซเชียล</label>
                      <textarea value={settingsForm.social_desc || ''} onChange={e => setSettingsForm({ ...settingsForm, social_desc: e.target.value })} rows="3" className="w-full p-2.5 sm:p-3 border rounded-xl text-sm bg-white whitespace-pre-line"></textarea>
                    </div>
                  </>
                )}
              </div>

              <div className="px-5 py-4 sm:px-6 sm:py-5 border-t border-slate-100 flex justify-end gap-2.5 bg-slate-50 shrink-0">
                <button type="button" onClick={() => setIsSettingsModalOpen(false)} className="px-4 sm:px-5 py-2.5 rounded-full text-slate-600 font-bold bg-slate-200 hover:bg-slate-300 text-xs sm:text-sm">ยกเลิก</button>
                <button type="submit" disabled={isSaving} className="px-5 sm:px-6 py-2.5 rounded-full bg-purple-600 text-white font-bold hover:bg-purple-700 shadow-md text-xs sm:text-sm">{isSaving ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่า'}</button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* 📌 Modal 3: ฟอร์มจัดการ JSON Arrays (เพิ่ม/แก้ไขการ์ดย่อยแบบฟอร์มกรอกง่ายๆ) */}
      <AnimatePresence>
        {jsonModalState.isOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm">
            <motion.form onSubmit={handleSaveJsonItem} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-[1.5rem] sm:rounded-[2rem] w-full max-w-xl flex flex-col max-h-[90vh] overflow-hidden shadow-2xl">
              <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-slate-100 flex justify-between items-center shrink-0 gap-2">
                <h3 className="text-base sm:text-xl font-extrabold text-slate-900">
                  {jsonModalState.index >= 0 ? '✏️ แก้ไขข้อมูลการ์ด' : '✨ เพิ่มข้อมูลการ์ดใหม่'}
                </h3>
                <button type="button" onClick={() => setJsonModalState({ isOpen: false, field: '', index: -1, data: {} })} className="text-slate-400 hover:text-slate-700 font-bold text-lg w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center transition-colors shrink-0">✕</button>
              </div>

              <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">
                {jsonModalState.field === 'exam_links' && (
                  <>
                    <div>
                      <label className="text-xs font-bold mb-1 block text-slate-600">ชื่อคณะ/หน่วยงาน</label>
                      <input required className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={jsonModalState.data.faculty || ''} onChange={e => setJsonModalState(prev => ({ ...prev, data: { ...prev.data, faculty: e.target.value } }))} />
                    </div>
                    <div>
                      <label className="text-xs font-bold mb-1 block text-slate-600">URL ระบบตรวจสอบที่นั่ง</label>
                      <input required type="url" className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={jsonModalState.data.url || ''} onChange={e => setJsonModalState(prev => ({ ...prev, data: { ...prev.data, url: e.target.value } }))} />
                    </div>
                    <div>
                      <label className="text-xs font-bold mb-1 block text-slate-600">ธีมสีของไอคอน</label>
                      <select className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl bg-white text-sm" value={jsonModalState.data.theme || 'blue'} onChange={e => setJsonModalState(prev => ({ ...prev, data: { ...prev.data, theme: e.target.value } }))}>
                        {EXAM_THEMES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                      </select>
                    </div>
                  </>
                )}

                {jsonModalState.field === 'scholarship_links' && (
                  <>
                    <div>
                      <label className="text-xs font-bold mb-1 block text-slate-600">หัวข้อทุน</label>
                      <input required className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={jsonModalState.data.title || ''} onChange={e => setJsonModalState(prev => ({ ...prev, data: { ...prev.data, title: e.target.value } }))} />
                    </div>
                    <div>
                      <label className="text-xs font-bold mb-1 block text-slate-600">รายละเอียด</label>
                      <input required className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={jsonModalState.data.desc || ''} onChange={e => setJsonModalState(prev => ({ ...prev, data: { ...prev.data, desc: e.target.value } }))} />
                    </div>
                    <div>
                      <label className="text-xs font-bold mb-1 block text-slate-600">URL ลิงก์รายละเอียด</label>
                      <input required type="url" className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={jsonModalState.data.url || ''} onChange={e => setJsonModalState(prev => ({ ...prev, data: { ...prev.data, url: e.target.value } }))} />
                    </div>
                    <div>
                      <label className="text-xs font-bold mb-1 block text-slate-600">ธีมสี</label>
                      <select className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl bg-white text-sm" value={jsonModalState.data.color || 'blue'} onChange={e => setJsonModalState(prev => ({ ...prev, data: { ...prev.data, color: e.target.value } }))}>
                        {THEME_COLORS.map(c => <option key={c.baseColor} value={c.baseColor}>{c.label}</option>)}
                      </select>
                    </div>
                  </>
                )}

                {jsonModalState.field === 'software_list' && (
                  <>
                    <div>
                      <label className="text-xs font-bold mb-1 block text-slate-600">ชื่อ Software</label>
                      <input required className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={jsonModalState.data.name || ''} onChange={e => setJsonModalState(prev => ({ ...prev, data: { ...prev.data, name: e.target.value } }))} />
                    </div>

                    <div className="border border-slate-200 p-4 rounded-xl bg-slate-50">
                      <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                        <label className="block text-xs font-bold text-slate-700">อัปโหลดรูปภาพโลโก้ซอฟต์แวร์</label>
                        <span className="text-[10px] font-medium text-slate-500 bg-white px-2 py-1 rounded-md border border-slate-200 shadow-sm">
                          💡 แนะนำสัดส่วน 1:1 หรือ 4:3 (เช่น 400 x 400 px)
                        </span>
                      </div>
                      <input type="file" accept="image/*" onChange={e => setUploadFile(e.target.files[0])} className="block w-full text-xs sm:text-sm text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />

                      <div className="mt-3">
                        <label className="block text-xs font-bold text-slate-700 mb-1">หรือระบุ URL รูปภาพโดยตรง</label>
                        <input type="text" value={jsonModalState.data.img || ''} onChange={e => setJsonModalState(prev => ({ ...prev, data: { ...prev.data, img: e.target.value } }))} className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl text-sm bg-white" />
                      </div>
                    </div>
                  </>
                )}

                {jsonModalState.field === 'it_clinic_table' && (
                  <>
                    <div>
                      <label className="text-xs font-bold mb-1 block text-slate-600">ชื่อ Software</label>
                      <input required className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={jsonModalState.data.name || ''} onChange={e => setJsonModalState(prev => ({ ...prev, data: { ...prev.data, name: e.target.value } }))} />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                      <div>
                        <label className="text-xs font-bold mb-1 block text-slate-600">ส่วนตัว</label>
                        <select className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl bg-white text-sm" value={jsonModalState.data.private || 'YES'} onChange={e => setJsonModalState(prev => ({ ...prev, data: { ...prev.data, private: e.target.value } }))}>
                          <option value="YES">รองรับ (YES)</option>
                          <option value="NO">ไม่รองรับ (NO)</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-bold mb-1 block text-slate-600">อุปกรณ์ มจพ.</label>
                        <select className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl bg-white text-sm" value={jsonModalState.data.kmutnb || 'YES'} onChange={e => setJsonModalState(prev => ({ ...prev, data: { ...prev.data, kmutnb: e.target.value } }))}>
                          <option value="YES">รองรับ (YES)</option>
                          <option value="NO">ไม่รองรับ (NO)</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {(jsonModalState.field === 'facebook_pages' || jsonModalState.field === 'instagram_pages') && (
                  <>
                    <div>
                      <label className="text-xs font-bold mb-1 block text-slate-600">ชื่อเพจ / ชื่อช่อง</label>
                      <input required className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={jsonModalState.data.name || ''} onChange={e => setJsonModalState(prev => ({ ...prev, data: { ...prev.data, name: e.target.value } }))} />
                    </div>
                    <div>
                      <label className="text-xs font-bold mb-1 block text-slate-600">URL ลิงก์ไปยังเพจ</label>
                      <input required type="url" className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={jsonModalState.data.url || ''} onChange={e => setJsonModalState(prev => ({ ...prev, data: { ...prev.data, url: e.target.value } }))} />
                    </div>
                  </>
                )}
              </div>

              <div className="px-5 py-4 sm:px-6 sm:py-5 border-t border-slate-100 flex justify-end gap-2.5 bg-slate-50 shrink-0">
                <button type="button" onClick={() => setJsonModalState({ isOpen: false, field: '', index: -1, data: {} })} className="px-4 sm:px-5 py-2.5 rounded-full text-slate-600 font-bold bg-slate-200 hover:bg-slate-300 text-xs sm:text-sm">ยกเลิก</button>
                <button type="submit" disabled={isSaving} className="px-5 sm:px-6 py-2.5 rounded-full bg-purple-600 text-white font-bold hover:bg-purple-700 shadow-md text-xs sm:text-sm">{isSaving ? 'บันทึก...' : 'บันทึกข้อมูล'}</button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}