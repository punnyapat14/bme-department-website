import React, { useEffect, useRef, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

import {
  AuroraBackground,
  SectionBanner,
  ThemeSelector,
  IconSelector,
  getIconSvg,
  ALL_THEMES
} from '../../components/ThemeElements';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabaseClient';

import bmeAlumniLogo from '../../assets/BME_Alumni2.png';

// 📌 อีเมลปลายทางสำหรับรับข้อความจากศิษย์เก่า
const TARGET_ALUMNI_EMAIL = 'bme.kmutnb.th@gmail.com';

// 📌 รายการปุ่มลัดข้ามหมวดหมู่ (Quick Jump Navigation)
const QUICK_NAV_SECTIONS = [
  { id: 'sec-events', label: 'กิจกรรมสานสัมพันธ์' },
  { id: 'sec-services', label: 'บริการและเครือข่าย' },
  { id: 'sec-messages', label: 'ฝากข้อความถึงรุ่นน้อง' }
];

// 📌 ค่าเริ่มต้นสำรองกรณีฐานข้อมูลยังไม่มีข้อมูลหรือโหลดไม่สำเร็จ
const DEFAULT_SETTINGS = {
  page_title: 'เครือข่ายศิษย์เก่า BME',
  page_subtitle: 'เชื่อมโยงความสัมพันธ์ แลกเปลี่ยนประสบการณ์ และสร้างเครือข่ายวิศวกรชีวการแพทย์ มจพ.',
  banner_event_title: 'กิจกรรมสานสัมพันธ์',
  banner_event_subtitle: '',
  banner_message_title: 'ฝากข้อความถึงรุ่นน้อง',
  banner_message_subtitle: '',
  events: [],
  services: []
};

// ==========================================
// 📌 1. UI Micro-Components
// ==========================================
const FadeInSection = ({ children, delay = '0s', className = '' }) => {
  const [isVisible, setVisible] = useState(false);
  const domRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setVisible(true);
        });
      },
      { threshold: 0.1 }
    );
    if (domRef.current) observer.observe(domRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={domRef}
      className={`transition-all duration-700 ease-out ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      } ${className}`}
      style={{ transitionDelay: delay }}
    >
      {children}
    </div>
  );
};

const EditButton = ({ onClick, className = '', label = '' }) => (
  <button
    type="button"
    onClick={onClick}
    className={`z-30 inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-white/95 border border-slate-200 text-slate-600 rounded-xl shadow-2xs hover:bg-purple-50 hover:text-purple-700 hover:border-purple-200 transition-all active:scale-95 text-xs font-bold cursor-pointer ${className}`}
    title="แก้ไขข้อมูล"
  >
    <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.4"
        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
      />
    </svg>
    {label && <span>{label}</span>}
  </button>
);

const BannerEditButton = ({ onClick, className = '' }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex-shrink-0 z-30 p-2 bg-white/95 border border-slate-200 text-slate-500 rounded-xl shadow-2xs hover:bg-purple-50 hover:text-purple-700 hover:border-purple-200 transition-all active:scale-95 cursor-pointer ${className}`}
    title="แก้ไขข้อความป้ายแบนเนอร์"
  >
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.4"
        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
      />
    </svg>
  </button>
);

const ActionButtons = ({ onEdit, onDelete, className = '' }) => (
  <div className={`absolute flex gap-1.5 z-20 ${className}`}>
    <button
      type="button"
      onClick={onEdit}
      className="p-1.5 sm:p-2 bg-slate-800/85 backdrop-blur-md text-white rounded-xl shadow-sm hover:bg-purple-700 active:scale-95 transition-all border border-white/15 cursor-pointer"
      title="แก้ไข"
    >
      <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.4"
          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
        />
      </svg>
    </button>
    <button
      type="button"
      onClick={onDelete}
      className="p-1.5 sm:p-2 bg-rose-500/90 backdrop-blur-md text-white rounded-xl shadow-sm hover:bg-rose-600 active:scale-95 transition-all border border-white/15 cursor-pointer"
      title="ลบ"
    >
      <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.4"
          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
        />
      </svg>
    </button>
  </div>
);

// 📌 Helper: แปลงลิงก์ Google Drive
const formatImageUrl = (url) => {
  if (!url) return '';
  const trimmed = String(url).trim();
  const driveMatch =
    trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/) ||
    trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1000`;
  return trimmed;
};

// 📌 Initial Forms
const EMPTY_MESSAGE_FORM = { id: '', name: '', role: '', message: '', image_url: '', is_visible: true };
const EMPTY_EVENT_FORM = {
  title: '',
  highlight_text: '',
  badge: '',
  description: '',
  date: '',
  location: '',
  image_url: '',
  register_url: '',
  gallery_url: ''
};
const EMPTY_SERVICE_FORM = {
  title: '',
  desc: '',
  theme: 'purple-solid',
  icon: 'users',
  action_text: '',
  url: ''
};

// ==========================================
// 📌 2. Main Component
// ==========================================
export default function AlumniRelations() {
  const { user } = useAuth();

  // 🔒 เช็คสิทธิ์ Admin / อาจารย์
  const canManage = useMemo(() => {
    if (!user) return false;
    const role = String(user.role || '').toLowerCase();
    const metaRole = String(user.user_metadata?.role || '').toLowerCase();
    const email = String(user.email || '').toLowerCase();
    return (
      ['admin', 'faculty', 'teacher', 'staff', 'instructor'].includes(role) ||
      ['admin', 'faculty', 'teacher', 'staff', 'instructor'].includes(metaRole) ||
      user.isAdmin === true ||
      user.user_metadata?.isAdmin === true ||
      email.endsWith('@sci.kmutnb.ac.th') ||
      email.endsWith('@email.kmutnb.ac.th') ||
      email === TARGET_ALUMNI_EMAIL
    );
  }, [user]);

  // 📦 State ข้อมูล
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeNav, setActiveNav] = useState('sec-events');

  // ⚙️ State จัดการ Modal
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [editBannerField, setEditBannerField] = useState('');
  const [editingIndex, setEditingIndex] = useState(-1);
  const [formData, setFormData] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // 📝 State ฟอร์มฝากข้อความถึงรุ่นน้อง (ทุกคนกรอกได้โดยไม่ต้องล็อกอิน + ส่งเข้าอีเมล)
  const [inlineMsg, setInlineMsg] = useState('');
  const [inlineName, setInlineName] = useState('');
  const [inlineRole, setInlineRole] = useState('');
  const [inlineEmail, setInlineEmail] = useState('');
  const [inlineImage, setInlineImage] = useState('');
  const [isInlineSubmitting, setIsInlineSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user) {
      setInlineName((prev) => prev || user?.user_metadata?.displayName || user?.user_metadata?.name || '');
      setInlineEmail((prev) => prev || user?.email || '');
    }
  }, [user]);

  // 📌 ตรวจจับตำแหน่ง Scroll เพื่อไฮไลต์แถบ Quick Jump Navigation
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 170;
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
      const navOffset = 80;
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: elementPosition - navOffset,
        behavior: 'smooth'
      });
    }
  };

  // 📌 โหลดข้อมูลสำหรับทุกคน
  useEffect(() => {
    window.scrollTo(0, 0);
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: settingsData } = await supabase
        .from('alumni_relations_settings')
        .select('*')
        .eq('id', 1)
        .single();
      const { data: msgData } = await supabase
        .from('alumni_messages')
        .select('*')
        .order('created_at', { ascending: false });

      if (settingsData) setSettings(settingsData);
      if (msgData) setMessages(msgData);
    } catch (err) {
      console.error('Fetch data error:', err);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 📌 ฟังก์ชันจัดการ Modal เปิด-ปิด และ บันทึก
  // ==========================================
  const openBannerModal = (prefix) => {
    setModalType('banner');
    setEditBannerField(prefix);
    setFormData({
      [`${prefix}_title`]: settings[`${prefix}_title`] || '',
      [`${prefix}_subtitle`]: settings[`${prefix}_subtitle`] || ''
    });
    setShowModal(true);
  };

  const openModal = (type, item = null) => {
    setModalType(type);
    setEditingItem(item);

    if (type === 'header') {
      setFormData({
        page_title: settings.page_title || '',
        page_subtitle: settings.page_subtitle || ''
      });
    } else if (type === 'message') {
      setFormData(item || EMPTY_MESSAGE_FORM);
    }
    setShowModal(true);
  };

  const openEventModal = (evt = null, index = -1) => {
    setModalType('event');
    setEditingIndex(index);
    setFormData(evt || EMPTY_EVENT_FORM);
    setShowModal(true);
  };

  const openServiceModal = (srv = null, index = -1) => {
    setModalType('service');
    setEditingIndex(index);
    setFormData(srv || EMPTY_SERVICE_FORM);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canManage) return;
    setSubmitting(true);

    try {
      if (modalType === 'banner') {
        await supabase
          .from('alumni_relations_settings')
          .update({
            [`${editBannerField}_title`]: formData[`${editBannerField}_title`],
            [`${editBannerField}_subtitle`]: formData[`${editBannerField}_subtitle`]
          })
          .eq('id', 1);
      } else if (modalType === 'header') {
        await supabase.from('alumni_relations_settings').update(formData).eq('id', 1);
      } else if (modalType === 'event') {
        const newEvents = [...(settings.events || [])];
        if (editingIndex >= 0) newEvents[editingIndex] = formData;
        else newEvents.push(formData);
        await supabase.from('alumni_relations_settings').update({ events: newEvents }).eq('id', 1);
      } else if (modalType === 'service') {
        const newServices = [...(settings.services || [])];
        if (editingIndex >= 0) newServices[editingIndex] = formData;
        else newServices.push(formData);
        await supabase.from('alumni_relations_settings').update({ services: newServices }).eq('id', 1);
      } else if (modalType === 'message') {
        if (editingItem && editingItem.id) {
          await supabase.from('alumni_messages').update(formData).eq('id', editingItem.id);
        } else {
          const { id, ...insertPayload } = formData;
          await supabase.from('alumni_messages').insert([insertPayload]);
        }
      }

      setShowModal(false);
      await fetchData();
    } catch (err) {
      alert('บันทึกไม่สำเร็จ: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const deleteEvent = async (index) => {
    if (!window.confirm('ยืนยันการลบกิจกรรมนี้?')) return;
    const newEvents = [...(settings.events || [])];
    newEvents.splice(index, 1);
    await supabase.from('alumni_relations_settings').update({ events: newEvents }).eq('id', 1);
    fetchData();
  };

  const deleteService = async (index) => {
    if (!window.confirm('ยืนยันการลบการ์ดข้อมูลนี้?')) return;
    const newServices = [...(settings.services || [])];
    newServices.splice(index, 1);
    await supabase.from('alumni_relations_settings').update({ services: newServices }).eq('id', 1);
    fetchData();
  };

  const deleteMessage = async (id, name) => {
    if (!window.confirm(`ยืนยันการลบข้อความของ "${name}" ?`)) return;
    await supabase.from('alumni_messages').delete().eq('id', id);
    fetchData();
  };

  // ✉️ ส่งข้อความถึงรุ่นน้องเข้าอีเมล bme.kmutnb.th@gmail.com (ไม่ต้องล็อกอินก็ส่งได้)
  const handleInlineSubmit = async (e) => {
    e.preventDefault();
    if (!inlineName.trim() || !inlineMsg.trim()) {
      setSubmitFeedback({ type: 'error', text: 'กรุณากรอกชื่อและข้อความถึงรุ่นน้อง' });
      return;
    }

    setIsInlineSubmitting(true);
    setSubmitFeedback({ type: '', text: '' });

    try {
      // 1. ส่งอีเมลเข้า bme.kmutnb.th@gmail.com ผ่าน FormSubmit AJAX API
      const response = await fetch(`https://formsubmit.co/ajax/${TARGET_ALUMNI_EMAIL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          _subject: `[BME Alumni] ฝากข้อความถึงรุ่นน้องจาก ${inlineName.trim()}`,
          _template: 'table',
          _captcha: 'false',
          'ชื่อผู้ฝากข้อความ': inlineName.trim(),
          'รุ่น / ตำแหน่งงาน': inlineRole.trim() || '-',
          'อีเมลติดต่อกลับ': inlineEmail.trim() || '-',
          'ข้อความถึงรุ่นน้อง': inlineMsg.trim(),
          'ลิงก์รูปโปรไฟล์': inlineImage.trim() || '-'
        })
      });

      const result = await response.json();
      if (!response.ok || result.success === 'false') {
        throw new Error(result.message || 'ไม่สามารถส่งอีเมลได้ในขณะนี้');
      }

      // 2. บันทึกสำรองลง Supabase (ตั้งสถานะรอแอดมินอนุมัติแสดงผล is_visible: false)
      await supabase.from('alumni_messages').insert([
        {
          name: inlineName.trim(),
          role: inlineRole.trim(),
          message: inlineMsg.trim(),
          image_url: inlineImage.trim(),
          is_visible: false
        }
      ]);

      setInlineMsg('');
      setInlineRole('');
      setInlineImage('');
      if (!user) {
        setInlineName('');
        setInlineEmail('');
      }

      setSubmitFeedback({
        type: 'success',
        text: `ส่งข้อความไปยังอีเมล ${TARGET_ALUMNI_EMAIL} เรียบร้อยแล้ว ขอบคุณที่ร่วมส่งต่อกำลังใจให้รุ่นน้องครับ!`
      });
      fetchData();
    } catch (err) {
      console.error('Send email error:', err);
      setSubmitFeedback({
        type: 'error',
        text: `เกิดข้อผิดพลาดในการส่งข้อความ (${err.message}) สามารถกดปุ่ม "ส่งผ่านแอปอีเมลโดยตรง" ด้านล่างได้ทันที`
      });
    } finally {
      setIsInlineSubmitting(false);
    }
  };

  // สร้างลิงก์ mailto สำรองกรณีต้องการเปิดโปรแกรมอีเมลโดยตรง
  const buildMailtoLink = () => {
    const subject = encodeURIComponent(`[BME Alumni] ฝากข้อความถึงรุ่นน้องจาก ${inlineName || 'ศิษย์เก่า BME'}`);
    const body = encodeURIComponent(
      `ชื่อผู้ฝากข้อความ: ${inlineName || '-'}\n` +
        `รุ่น / ตำแหน่งงาน: ${inlineRole || '-'}\n` +
        `อีเมลติดต่อกลับ: ${inlineEmail || '-'}\n` +
        `ลิงก์รูปโปรไฟล์: ${inlineImage || '-'}\n\n` +
        `ข้อความถึงรุ่นน้อง:\n${inlineMsg || ''}`
    );
    return `mailto:${TARGET_ALUMNI_EMAIL}?subject=${subject}&body=${body}`;
  };

  const bentoGlass =
    'rounded-3xl sm:rounded-[2.25rem] bg-white/90 backdrop-blur-2xl shadow-[0_8px_30px_rgba(15,23,42,0.04)] border border-slate-200/70 relative overflow-hidden';
  const inputClass =
    'w-full px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-white border border-slate-200 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-300/50 font-medium text-slate-900 text-sm';
  const labelClass = 'text-xs font-bold text-slate-600 mb-1 block';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fdfcff]">
        <div className="animate-spin rounded-full h-11 w-11 border-b-2 border-purple-700" />
      </div>
    );
  }

  const visibleMessages = messages.filter((m) => canManage || m.is_visible);

  return (
    <div className="relative font-sans text-slate-900 bg-[#fdfcff] min-h-screen pt-2 sm:pt-4 pb-24 sm:pb-32 overflow-x-clip">
      <AuroraBackground />

      <div className="relative z-10 max-w-[1250px] mx-auto px-3 sm:px-5 lg:px-6">
        {/* ---------------- 📌 1. Header Section + Quick Jump Navigation ---------------- */}
        <FadeInSection delay="0.05s">
          <div className="text-center max-w-4xl mx-auto pt-1 sm:pt-2 pb-5 sm:pb-7 relative">
            {canManage && (
              <div className="flex justify-center sm:justify-end mb-2 sm:mb-1">
                <EditButton onClick={() => openModal('header')} label="แก้ไขส่วนหัว (Admin)" />
              </div>
            )}

            <h1 className="text-[1.75rem] sm:text-4xl md:text-5xl font-extrabold mb-2 tracking-tight leading-[1.2] text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-purple-800 to-rose-600 px-1">
              {settings.page_title}
            </h1>
            <p className="font-medium text-slate-600 text-sm sm:text-base md:text-lg leading-relaxed mx-auto max-w-2xl whitespace-pre-line px-2">
              {settings.page_subtitle}
            </p>

            {/* โลโก้ BME_Alumni2 ขนาดกะทัดรัด */}
            <div className="flex justify-center mt-3 sm:mt-4">
              <img
                src={bmeAlumniLogo}
                alt="BME Alumni"
                className="h-16 sm:h-20 md:h-24 object-contain drop-shadow-xs pointer-events-none select-none"
              />
            </div>

            {/* ⚡ แถบปุ่มลัดข้ามหมวดหมู่ (Quick Jump Navigation) */}
            <div className="mt-3.5 sm:mt-4 flex flex-wrap items-center justify-center gap-2">
              <nav
                aria-label="ทางลัดหมวดหมู่ศิษย์เก่าสัมพันธ์"
                className="inline-flex items-center gap-1 p-1 rounded-full bg-white/95 backdrop-blur-xl border border-slate-200/80 shadow-[0_4px_18px_rgba(0,0,0,0.04)] max-w-full overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
              >
                {QUICK_NAV_SECTIONS.map((nav) => {
                  const isActive = activeNav === nav.id;
                  return (
                    <button
                      key={nav.id}
                      type="button"
                      onClick={() => handleQuickJump(nav.id)}
                      className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-bold whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer ${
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
            </div>
          </div>
        </FadeInSection>

        {/* ---------------- 📌 2. ไฮไลท์กิจกรรม (Events Feed) ---------------- */}
        <section id="sec-events" className="scroll-mt-20">
          <FadeInSection delay="0.1s">
            <div className={`p-4 sm:p-6 md:p-9 mb-8 sm:mb-10 relative ${bentoGlass}`}>
              <div className="relative w-full mb-6 sm:mb-8 flex flex-col items-center">
                <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 w-full relative">
                  <div className="text-center">
                    <SectionBanner text={settings.banner_event_title || 'กิจกรรมสานสัมพันธ์'} variant="social" />
                    {settings.banner_event_subtitle && (
                      <p className="text-slate-500 font-medium text-xs sm:text-sm text-center -mt-3 mb-2">
                        {settings.banner_event_subtitle}
                      </p>
                    )}
                  </div>
                  {canManage && (
                    <BannerEditButton
                      onClick={() => openBannerModal('banner_event')}
                      className="sm:absolute sm:right-0"
                    />
                  )}
                </div>

                {canManage && (
                  <button
                    type="button"
                    onClick={() => openEventModal()}
                    className="mt-3 sm:mt-4 px-5 py-2.5 bg-slate-900 text-white rounded-full text-xs sm:text-sm font-bold shadow-sm hover:bg-purple-800 inline-flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" d="M12 4v16m8-8H4" />
                    </svg>
                    <span>เพิ่มกิจกรรมใหม่</span>
                  </button>
                )}
              </div>

              {/* รายการกิจกรรม (Feed) */}
              <div className="flex flex-col gap-6 sm:gap-8">
                {(settings.events || []).map((evt, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col lg:flex-row bg-slate-900 rounded-2xl sm:rounded-[2rem] overflow-hidden shadow-xl border border-slate-800 relative group"
                  >
                    {canManage && (
                      <ActionButtons
                        onEdit={() => openEventModal(evt, idx)}
                        onDelete={() => deleteEvent(idx)}
                        className="top-3 right-3 sm:top-4 sm:right-4 z-40"
                      />
                    )}

                    {/* รูปภาพกิจกรรม */}
                    <div className="w-full lg:w-1/2 h-52 sm:h-64 md:h-72 lg:h-auto relative overflow-hidden bg-slate-800">
                      <img
                        src={formatImageUrl(evt.image_url)}
                        alt={evt.title || 'Event'}
                        className="w-full h-full object-cover transition-transform duration-700 hover:scale-105 opacity-85"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-slate-900 via-slate-900/50 to-transparent" />
                      {evt.badge && (
                        <div className="absolute top-3.5 left-3.5 sm:top-5 sm:left-5 bg-rose-500 text-white px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold tracking-wider uppercase shadow-md">
                          {evt.badge}
                        </div>
                      )}
                    </div>

                    {/* เนื้อหากิจกรรม */}
                    <div className="w-full lg:w-1/2 p-5 sm:p-8 md:p-10 flex flex-col justify-center relative z-10">
                      <h3
                        className={`text-2xl sm:text-3xl md:text-4xl font-black text-white mb-2 leading-tight ${
                          canManage ? 'pr-16 sm:pr-20' : ''
                        }`}
                      >
                        {evt.title}
                        {evt.highlight_text && (
                          <>
                            <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-purple-400">
                              {evt.highlight_text}
                            </span>
                          </>
                        )}
                      </h3>
                      <p className="text-slate-300 font-medium mb-5 mt-3 leading-relaxed text-xs sm:text-sm md:text-base whitespace-pre-line">
                        {evt.description}
                      </p>

                      <div className="space-y-2.5 mb-6">
                        {evt.date && (
                          <div className="flex items-center text-slate-200 text-xs sm:text-sm font-medium">
                            <svg
                              className="w-4 h-4 sm:w-5 sm:h-5 mr-2.5 text-rose-400 shrink-0"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2.3"
                                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                            <span>
                              {new Date(evt.date).toLocaleDateString('th-TH', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              }) !== 'Invalid Date'
                                ? new Date(evt.date).toLocaleDateString('th-TH', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric'
                                  })
                                : evt.date}
                            </span>
                          </div>
                        )}
                        {evt.location && (
                          <div className="flex items-center text-slate-200 text-xs sm:text-sm font-medium">
                            <svg
                              className="w-4 h-4 sm:w-5 sm:h-5 mr-2.5 text-purple-400 shrink-0"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2.3"
                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2.3"
                                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                            </svg>
                            <span>{evt.location}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3 mt-auto">
                        {evt.register_url &&
                          (evt.register_url.startsWith('/') ? (
                            <Link
                              to={evt.register_url}
                              className="bg-gradient-to-r from-rose-500 to-purple-600 hover:from-rose-600 hover:to-purple-700 text-white font-bold py-2.5 sm:py-3 px-5 rounded-xl shadow-lg transition-all text-center text-xs sm:text-sm flex-1 hover:-translate-y-0.5"
                            >
                              ลงทะเบียน
                            </Link>
                          ) : (
                            <a
                              href={evt.register_url}
                              target="_blank"
                              rel="noreferrer"
                              className="bg-gradient-to-r from-rose-500 to-purple-600 hover:from-rose-600 hover:to-purple-700 text-white font-bold py-2.5 sm:py-3 px-5 rounded-xl shadow-lg transition-all text-center text-xs sm:text-sm flex-1 hover:-translate-y-0.5"
                            >
                              ลงทะเบียน
                            </a>
                          ))}
                        {evt.gallery_url && (
                          <a
                            href={evt.gallery_url}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-white/10 hover:bg-white/20 text-white font-bold py-2.5 sm:py-3 px-5 rounded-xl transition-all text-center text-xs sm:text-sm backdrop-blur-md flex-1"
                          >
                            ดูภาพบรรยากาศ
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {(!settings.events || settings.events.length === 0) && (
                  <div className="text-center py-8 text-slate-400 text-sm font-medium bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
                    ยังไม่มีกิจกรรมไฮไลท์ในขณะนี้
                  </div>
                )}
              </div>
            </div>
          </FadeInSection>
        </section>

        {/* ---------------- 📌 3. บริการและเครือข่ายศิษย์เก่า (Services) ---------------- */}
        <section id="sec-services" className="scroll-mt-20">
          <FadeInSection delay="0.15s">
            <div className="mb-8 sm:mb-10 relative">
              {canManage && (
                <div className="w-full mb-5 flex justify-center">
                  <button
                    type="button"
                    onClick={() => openServiceModal()}
                    className="px-5 py-2.5 bg-slate-900 text-white rounded-full text-xs sm:text-sm font-bold shadow-sm hover:bg-purple-800 inline-flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" d="M12 4v16m8-8H4" />
                    </svg>
                    <span>เพิ่มการ์ดบริการ / เครือข่าย</span>
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {(settings.services || []).map((srv, idx) => {
                  const themeDef = ALL_THEMES.find((t) => t.value === srv.theme) || ALL_THEMES[0];
                  const isInternalLink = srv.url && srv.url.startsWith('/');

                  const CardContent = (
                    <>
                      {canManage && (
                        <ActionButtons
                          onEdit={(e) => {
                            e.preventDefault();
                            openServiceModal(srv, idx);
                          }}
                          onDelete={(e) => {
                            e.preventDefault();
                            deleteService(idx);
                          }}
                          className="top-3.5 right-3.5 z-20"
                        />
                      )}

                      <div
                        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center mb-4 sm:mb-5 shadow-2xs group-hover:scale-110 transition-transform relative z-10 ${themeDef.lightBg} ${themeDef.text}`}
                      >
                        {getIconSvg(srv.icon, 'w-5 h-5 sm:w-6 sm:h-6')}
                      </div>

                      <h3
                        className={`text-lg sm:text-xl font-extrabold text-slate-800 mb-1.5 relative z-10 ${
                          canManage ? 'pr-16' : ''
                        }`}
                      >
                        {srv.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 font-medium mb-5 relative z-10 leading-relaxed">
                        {srv.desc}
                      </p>

                      <div
                        className={`${themeDef.text} font-bold text-xs sm:text-sm flex items-center gap-1.5 group-hover:gap-2.5 transition-all mt-auto relative z-10`}
                      >
                        <span>{srv.action_text}</span>
                        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2.5"
                            d="M14 5l7 7m0 0l-7 7m7-7H3"
                          />
                        </svg>
                      </div>
                    </>
                  );

                  const cardClassName =
                    'p-5 sm:p-7 rounded-3xl sm:rounded-[2rem] bg-white/90 backdrop-blur-2xl shadow-[0_8px_30px_rgba(15,23,42,0.04)] border border-slate-200/70 hover:-translate-y-1 hover:shadow-lg transition-all flex flex-col justify-between relative group overflow-hidden';

                  return isInternalLink ? (
                    <Link key={idx} to={srv.url} className={cardClassName}>
                      {CardContent}
                    </Link>
                  ) : (
                    <a key={idx} href={srv.url} target="_blank" rel="noreferrer" className={cardClassName}>
                      {CardContent}
                    </a>
                  );
                })}
              </div>
            </div>
          </FadeInSection>
        </section>

        {/* ---------------- 📌 4. จากพี่สู่น้อง (Messages to Juniors — ทุกคนกรอกส่งเข้าอีเมลได้ทันที) ---------------- */}
        <section id="sec-messages" className="scroll-mt-20">
          <FadeInSection delay="0.2s">
            <div className={`p-4 sm:p-6 md:p-9 mb-10 ${bentoGlass} relative`}>
              <div className="relative w-full mb-6 sm:mb-8 flex flex-col items-center">
                <div className="flex flex-col sm:flex-row justify-center items-center gap-2 sm:gap-3 w-full relative">
                  <div className="text-center">
                    <SectionBanner
                      text={settings.banner_message_title || 'ฝากข้อความถึงรุ่นน้อง'}
                      variant="scholarship"
                    />
                    {settings.banner_message_subtitle && (
                      <p className="text-slate-500 font-medium text-xs sm:text-sm text-center -mt-3 mb-2">
                        {settings.banner_message_subtitle}
                      </p>
                    )}
                  </div>
                  {canManage && (
                    <BannerEditButton
                      onClick={() => openBannerModal('banner_message')}
                      className="sm:absolute sm:right-0"
                    />
                  )}
                </div>

                {canManage && (
                  <button
                    type="button"
                    onClick={() => openModal('message')}
                    className="mt-3 sm:mt-4 px-5 py-2.5 bg-slate-900 text-white rounded-full text-xs sm:text-sm font-bold shadow-sm hover:bg-purple-800 inline-flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" d="M12 4v16m8-8H4" />
                    </svg>
                    <span>เพิ่มข้อความขึ้นหน้าเว็บโดยตรง</span>
                  </button>
                )}
              </div>

              {/* ✅ กล่องส่งข้อความสำหรับทุกคน (ไม่ต้องล็อกอิน ส่งเข้าอีเมล bme.kmutnb.th@gmail.com) */}
              <div className="mb-8 p-4 sm:p-6 md:p-7 bg-gradient-to-br from-amber-50/90 to-orange-50/90 border border-amber-200/70 rounded-2xl sm:rounded-3xl shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                  <h3 className="font-bold text-amber-900 text-base sm:text-lg flex items-center gap-2">
                    <svg
                      className="w-5 h-5 shrink-0 text-amber-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.3"
                        d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                      />
                    </svg>
                    <span>ฝากข้อความทักทาย หรือให้กำลังใจรุ่นน้อง</span>
                  </h3>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 bg-white/85 px-3 py-1 rounded-full border border-amber-200/80 w-fit">
                    <span>✉️ ส่งตรงถึงอีเมล: {TARGET_ALUMNI_EMAIL}</span>
                  </span>
                </div>

                <form onSubmit={handleInlineSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className="text-xs font-bold text-amber-900 mb-1 block">ชื่อของคุณ / รุ่นพี่ *</label>
                      <input
                        required
                        value={inlineName}
                        onChange={(e) => setInlineName(e.target.value)}
                        placeholder="เช่น นายสมชาย ใจดี"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-amber-900 mb-1 block">รุ่น / ตำแหน่งงาน</label>
                      <input
                        value={inlineRole}
                        onChange={(e) => setInlineRole(e.target.value)}
                        placeholder="เช่น BME 08 · Clinical Engineer"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-amber-900 mb-1 block">อีเมลติดต่อกลับ (ถ้ามี)</label>
                      <input
                        type="email"
                        value={inlineEmail}
                        onChange={(e) => setInlineEmail(e.target.value)}
                        placeholder="เช่น alumni@example.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-amber-900 mb-1 block">ข้อความถึงรุ่นน้อง *</label>
                    <textarea
                      required
                      rows={3}
                      value={inlineMsg}
                      onChange={(e) => setInlineMsg(e.target.value)}
                      placeholder="พิมพ์คำแนะนำ ประสบการณ์การทำงาน หรือข้อความให้กำลังใจรุ่นน้อง BME..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm resize-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-amber-900 mb-1 block">ลิงก์รูปโปรไฟล์ (ไม่บังคับ)</label>
                    <input
                      value={inlineImage}
                      onChange={(e) => setInlineImage(e.target.value)}
                      placeholder="วางลิงก์รูปภาพ หรือ Google Drive (ถ้ามี)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm"
                    />
                  </div>

                  {submitFeedback.text && (
                    <div
                      className={`p-3 rounded-xl text-xs sm:text-sm font-bold border ${
                        submitFeedback.type === 'success'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {submitFeedback.text}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row items-center justify-end gap-2.5 pt-1">
                    <a
                      href={buildMailtoLink()}
                      className="w-full sm:w-auto text-center px-4 py-2.5 rounded-full bg-white hover:bg-amber-100/70 text-amber-800 border border-amber-300 font-bold text-xs transition-all"
                    >
                      เปิดแอปอีเมลส่งโดยตรง
                    </a>
                    <button
                      type="submit"
                      disabled={isInlineSubmitting}
                      className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 px-7 rounded-full text-xs sm:text-sm transition-all shadow-sm cursor-pointer disabled:opacity-50"
                    >
                      {isInlineSubmitting ? 'กำลังส่งอีเมล...' : 'ส่งข้อความถึงรุ่นน้อง'}
                    </button>
                  </div>
                </form>
              </div>

              {/* การ์ดข้อความทั้งหมด */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {visibleMessages.length === 0 ? (
                  <p className="col-span-full text-center text-slate-400 py-8 text-sm font-medium bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
                    ยังไม่มีข้อความจากรุ่นพี่ที่แสดงบนหน้าเว็บในขณะนี้
                  </p>
                ) : (
                  visibleMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 flex flex-col relative group hover:-translate-y-1 transition-transform ${
                        !msg.is_visible ? 'opacity-60 bg-amber-50/30 border-amber-200' : ''
                      }`}
                    >
                      <svg
                        className="absolute top-5 right-5 w-9 h-9 sm:w-11 sm:h-11 text-amber-100 opacity-70 pointer-events-none"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                      </svg>

                      {canManage && (
                        <ActionButtons
                          onEdit={() => openModal('message', msg)}
                          onDelete={() => deleteMessage(msg.id, msg.name)}
                          className="top-3.5 right-3.5 z-20"
                        />
                      )}

                      {!msg.is_visible && canManage && (
                        <span className="inline-block w-fit mb-2 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-bold">
                          รออนุมัติแสดงผล (กดแก้ไขเพื่อเปิดแสดง)
                        </span>
                      )}

                      <p
                        className={`text-slate-600 font-medium text-xs sm:text-sm leading-relaxed mb-6 mt-2 relative z-10 italic whitespace-pre-line ${
                          canManage ? 'pr-16' : ''
                        }`}
                      >
                        "{msg.message}"
                      </p>

                      <div className="flex items-center gap-3 mt-auto border-t border-slate-100 pt-4 relative z-10">
                        <img
                          src={formatImageUrl(msg.image_url) || 'https://placehold.co/100x100?text=BME'}
                          alt={msg.name}
                          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover border-2 border-amber-100 bg-slate-50 shrink-0"
                        />
                        <div className="min-w-0">
                          <h4 className="font-extrabold text-slate-800 text-xs sm:text-sm leading-tight truncate">
                            {msg.name}
                          </h4>
                          <p className="text-[11px] text-slate-500 font-medium mt-0.5 truncate">{msg.role}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </FadeInSection>
        </section>
      </div>

      {/* ========================================================= */}
      {/* 🔒 5. Unified Modal (สำหรับแก้ไขแยกส่วนตามที่กด) */}
      {/* ========================================================= */}
      <AnimatePresence>
        {canManage && showModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm"
              onClick={() => setShowModal(false)}
            />

            <motion.form
              onSubmit={handleSave}
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative z-10 bg-white w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-2xl sm:rounded-[2rem] shadow-2xl border border-slate-100 flex flex-col"
            >
              <div className="flex justify-between items-center border-b border-slate-100 p-4 sm:p-6 shrink-0">
                <h3 className="text-base sm:text-xl font-extrabold text-slate-900">
                  {modalType === 'header' && 'ตั้งค่าข้อความส่วนหัว'}
                  {modalType === 'banner' && 'แก้ไขข้อความป้ายแบนเนอร์'}
                  {modalType === 'event' && (editingIndex >= 0 ? 'แก้ไขกิจกรรม' : 'เพิ่มกิจกรรมใหม่')}
                  {modalType === 'service' && (editingIndex >= 0 ? 'แก้ไขการ์ดข้อมูล' : 'เพิ่มการ์ดข้อมูลใหม่')}
                  {modalType === 'message' && (editingItem ? 'แก้ไขข้อความรุ่นพี่' : 'เพิ่มข้อความใหม่')}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="text-slate-400 hover:text-slate-700 font-bold text-base bg-slate-100 hover:bg-slate-200 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 sm:space-y-5 overflow-y-auto p-4 sm:p-6 flex-1">
                {/* --- Form: Header --- */}
                {modalType === 'header' && (
                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>หัวข้อหลัก (H1)</label>
                      <input
                        required
                        value={formData.page_title || ''}
                        onChange={(e) => setFormData({ ...formData, page_title: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>คำอธิบายใต้หัวข้อ</label>
                      <textarea
                        rows={3}
                        value={formData.page_subtitle || ''}
                        onChange={(e) => setFormData({ ...formData, page_subtitle: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}

                {/* --- Form: ป้ายแบนเนอร์ (Section Banner) --- */}
                {modalType === 'banner' && (
                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>หัวข้อบนแบนเนอร์</label>
                      <input
                        required
                        value={formData[`${editBannerField}_title`] || ''}
                        onChange={(e) =>
                          setFormData({ ...formData, [`${editBannerField}_title`]: e.target.value })
                        }
                        className={inputClass}
                        placeholder="เช่น กิจกรรมสานสัมพันธ์"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>คำอธิบายใต้แบนเนอร์ (ไม่บังคับ)</label>
                      <input
                        value={formData[`${editBannerField}_subtitle`] || ''}
                        onChange={(e) =>
                          setFormData({ ...formData, [`${editBannerField}_subtitle`]: e.target.value })
                        }
                        className={inputClass}
                        placeholder="เว้นว่างไว้ได้หากไม่ต้องการแสดง"
                      />
                    </div>
                  </div>
                )}

                {/* --- Form: แบนเนอร์กิจกรรม --- */}
                {modalType === 'event' && (
                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>ชื่อกิจกรรม</label>
                      <input
                        required
                        value={formData.title || ''}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className={inputClass}
                        placeholder="เช่น 12th Anniversary"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>ข้อความไฮไลท์สี</label>
                        <input
                          value={formData.highlight_text || ''}
                          onChange={(e) => setFormData({ ...formData, highlight_text: e.target.value })}
                          className={inputClass}
                          placeholder="เช่น BME Connext"
                        />
                      </div>
                      <div>
                        <label className={labelClass}>ป้ายกำกับมุมซ้ายบน</label>
                        <input
                          value={formData.badge || ''}
                          onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                          className={inputClass}
                          placeholder="เช่น Upcoming Event"
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>รายละเอียด</label>
                      <textarea
                        rows={4}
                        value={formData.description || ''}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>วัน-เวลา</label>
                        <input
                          type="date"
                          value={formData.date || ''}
                          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>สถานที่</label>
                        <input
                          value={formData.location || ''}
                          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                          className={inputClass}
                          placeholder="เช่น ลานอเนกประสงค์..."
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>ลิงก์รูปภาพ (Google Drive หรือ URL)</label>
                      <input
                        value={formData.image_url || ''}
                        onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>ลิงก์ลงทะเบียน</label>
                        <input
                          value={formData.register_url || ''}
                          onChange={(e) => setFormData({ ...formData, register_url: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>ลิงก์อัลบั้มภาพ</label>
                        <input
                          value={formData.gallery_url || ''}
                          onChange={(e) => setFormData({ ...formData, gallery_url: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* --- Form: เพิ่ม/แก้ไขการ์ดบริการ --- */}
                {modalType === 'service' && (
                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>หัวข้อ</label>
                      <input
                        required
                        value={formData.title || ''}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className={inputClass}
                        placeholder="เช่น ทำเนียบศิษย์เก่า"
                      />
                    </div>

                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                      <ThemeSelector
                        selectedTheme={formData.theme}
                        onSelect={(val) => setFormData({ ...formData, theme: val })}
                      />
                    </div>

                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                      <label className="text-xs font-bold text-slate-600 mb-2 block">เลือกไอคอน (Icon)</label>
                      <IconSelector
                        selectedIcon={formData.icon}
                        onSelect={(val) => setFormData({ ...formData, icon: val })}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>คำอธิบาย</label>
                      <textarea
                        rows={2}
                        required
                        value={formData.desc || ''}
                        onChange={(e) => setFormData({ ...formData, desc: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>ข้อความบนปุ่ม</label>
                        <input
                          required
                          value={formData.action_text || ''}
                          onChange={(e) => setFormData({ ...formData, action_text: e.target.value })}
                          className={inputClass}
                          placeholder="เช่น เข้าสู่ระบบศิษย์เก่า"
                        />
                      </div>
                      <div>
                        <label className={labelClass}>ลิงก์ปลายทาง (URL)</label>
                        <input
                          required
                          value={formData.url || ''}
                          onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                          className={inputClass}
                          placeholder="เช่น /alumni-directory"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* --- Form: Message --- */}
                {modalType === 'message' && (
                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>ชื่อ-นามสกุล / รุ่นพี่ (BME 00) *</label>
                      <input
                        required
                        value={formData.name || ''}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>ตำแหน่งงาน (Role)</label>
                      <input
                        value={formData.role || ''}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>ข้อความถึงน้องๆ *</label>
                      <textarea
                        required
                        rows={4}
                        value={formData.message || ''}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>ลิงก์รูปโปรไฟล์ (Google Drive หรือ URL)</label>
                      <input
                        value={formData.image_url || ''}
                        onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.is_visible !== false}
                        onChange={(e) => setFormData({ ...formData, is_visible: e.target.checked })}
                        className="w-4 h-4 accent-purple-600"
                      />
                      <span className="text-xs sm:text-sm font-bold text-slate-700">แสดงข้อความนี้บนเว็บไซต์</span>
                    </label>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2.5 p-4 sm:p-6 border-t border-slate-100 shrink-0 bg-slate-50/70">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-slate-600 bg-slate-200/80 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 shadow-md flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {submitting && (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  )}
                  <span>บันทึกข้อมูล</span>
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}