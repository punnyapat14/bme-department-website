import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../supabaseClient';
import { useAuth } from '../contexts/AuthContext';

// 📌 นำเข้า Component ธีมหลักของเว็บไซต์
import { AuroraBackground, SectionBanner, CloudLoader } from '../components/ThemeElements';

// ==========================================
// 📌 ค่าคงที่หมวดหมู่ Quick Jump Navigation
// ==========================================
const QUICK_NAV_SECTIONS = [
  { id: 'sec-contact-channels', label: 'ช่องทางติดต่อ' },
  { id: 'sec-contact-form', label: 'ส่งข้อความถึงเรา' },
  { id: 'sec-contact-location', label: 'สถานที่และเวลาทำการ' },
  { id: 'sec-contact-map', label: 'แผนที่และการเดินทาง' }
];

// ==========================================
// 📌 Component: ระบบ Fade-in เวลาเลื่อนจอ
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

// ==========================================
// 📌 Components ปุ่มจัดการ UI (แอดมิน) มาตรฐานเดียวกับทุกหน้า
// ==========================================
const ActionButtons = ({ onEdit, onDelete, positionClass = 'top-3 right-3', hideDelete = false }) => (
  <div className={`absolute ${positionClass} flex items-center gap-1.5 z-30`}>
    {onEdit && (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onEdit();
        }}
        className="w-8 h-8 flex items-center justify-center bg-slate-800/85 backdrop-blur-md text-white rounded-xl shadow-xs hover:bg-purple-700 active:scale-95 transition-all border border-white/15 cursor-pointer"
        title="แก้ไข"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.4"
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
        </svg>
      </button>
    )}
    {!hideDelete && onDelete && (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onDelete();
        }}
        className="w-8 h-8 flex items-center justify-center bg-rose-500/90 backdrop-blur-md text-white rounded-xl shadow-xs hover:bg-rose-600 active:scale-95 transition-all border border-white/15 cursor-pointer"
        title="ลบทิ้ง"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.4"
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
          />
        </svg>
      </button>
    )}
  </div>
);

const BannerEditButton = ({ onClick, title = 'แก้ไข', label = '' }) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    className="h-9 px-3 bg-white/95 border border-slate-200 text-slate-600 hover:text-purple-700 hover:bg-purple-50 hover:border-purple-200 rounded-xl shadow-2xs transition-all active:scale-95 cursor-pointer inline-flex items-center justify-center gap-1.5 text-xs font-bold shrink-0"
  >
    <svg className="w-4 h-4 text-purple-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

const AddButton = ({ onClick, text }) => (
  <button
    type="button"
    onClick={onClick}
    className="px-3.5 sm:px-4 h-9 bg-slate-900 text-white rounded-xl text-xs font-bold shadow-2xs hover:bg-purple-800 active:scale-95 transition-all cursor-pointer inline-flex items-center gap-1.5 shrink-0"
  >
    <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.6" d="M12 4v16m8-8H4" />
    </svg>
    <span>{text}</span>
  </button>
);

// 🛠️ Helper: จัดการไอคอนตามประเภทช่องทางติดต่อ
const getChannelIcon = (type) => {
  switch (type) {
    case 'phone':
      return (
        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
          />
        </svg>
      );
    case 'email':
      return (
        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      );
    case 'facebook':
      return (
        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
        </svg>
      );
    case 'line':
      return (
        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M22.5 10.3c0-4.4-4.5-8-10-8s-10 3.6-10 8c0 3.9 3.5 7.3 8.1 7.9.3.1.7.2.9.5.1.2.1.6 0 .9-.1.3-.4 1.5-.5 1.8-.1.4 0 .5.3.3l5-3.6c3.2-2.3 6.2-4.4 6.2-7.8zm-13 2.7c-.2 0-.3-.1-.3-.3V9.2c0-.2.1-.3.3-.3h3.5c.2 0 .3.1.3.3s-.1.3-.3.3h-3.1v1.3h3.1c.2 0 .3.1.3.3s-.1.3-.3.3h-3.1v1.4h3.1c.2 0 .3.1.3.3s-.1.3-.3.3H9.5zm5.7 0c-.2 0-.3-.1-.3-.3V9.2c0-.2.1-.3.3-.3s.3.1.3.3v3.5c0 .2-.1.3-.3.3zm2.5-3.8c.2 0 .3.1.3.3v2c0 .1.1.2.2.2.1 0 .2-.1.2-.2v-2c0-.2.1-.3.3-.3s.3.1.3.3v3.5c0 .2-.1.3-.3.3-.3 0-.6-.1-.8-.4l-1.9-2.6v2.6c0 .2-.1.3-.3.3s-.3-.1-.3-.3V9.2c0-.2.1-.3.3-.3.3 0 .5.1.7.4l1.9 2.6v-2.6c0-.2.2-.3.4-.3zM8 9.2c0-.2.1-.3.3-.3s.3.1.3.3v3.1h2.2c.2 0 .3.1.3.3s-.1.3-.3.3H8.3c-.2 0-.3-.1-.3-.3V9.2z" />
        </svg>
      );
    default:
      return (
        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
          />
        </svg>
      );
  }
};

export default function Contact() {
  const { user } = useAuth();

  // ----------------------------------------------------
  // 📌 State สำหรับฟอร์มเว็บติดต่อ (ระบบ Web3Forms)
  // ----------------------------------------------------
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    subject: 'สอบถามข้อมูลทั่วไป',
    message: ''
  });
  const [status, setStatus] = useState('');
  const [activeNav, setActiveNav] = useState('sec-contact-channels');

  // ----------------------------------------------------
  // 📌 State จัดการข้อมูล Database (Admin)
  // ----------------------------------------------------
  const [pageSettings, setPageSettings] = useState({
    hero_title: 'ติดต่อเรา',
    hero_subtitle: '',
    location_title: '',
    location_address: '',
    location_map_url: '',
    hours_title: '',
    hours_weekday: '',
    hours_weekend: '',
    map_embed_url: '',
    form_banner: 'ส่งข้อความถึงเรา',
    form_subtitle: 'กรอกแบบฟอร์มด้านล่าง แล้วเราจะติดต่อกลับภายใน 1-2 วันทำการ'
  });
  const [channels, setChannels] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [settingsModalType, setSettingsModalType] = useState('hero');
  const [settingsForm, setSettingsForm] = useState({});

  const [isChannelModalOpen, setIsChannelModalOpen] = useState(false);
  const [channelForm, setChannelForm] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  // 🔒 ตรวจสอบสิทธิ์แบบครอบคลุมและปลอดภัย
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

  // 📌 ตรวจจับตำแหน่ง Scroll เพื่อไฮไลต์ปุ่ม Quick Jump Navigation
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
      window.scrollTo({ top: elementPosition - navOffset, behavior: 'smooth' });
    }
  };

  // 📌 โหลดข้อมูลจาก Supabase
  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchData = async () => {
      try {
        const { data: settingsData } = await supabase.from('contact_settings').select('*').eq('id', 1).maybeSingle();
        if (settingsData) setPageSettings(settingsData);

        const { data: channelsData } = await supabase
          .from('contact_channels')
          .select('*')
          .order('sort_order', { ascending: true });
        if (channelsData) setChannels(channelsData);
      } catch (error) {
        console.error('Error fetching contact data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // ----------------------------------------------------
  // 📌 ฟังก์ชันจัดการ Settings (ข้อความต่างๆ)
  // ----------------------------------------------------
  const handleOpenSettings = (type) => {
    setSettingsModalType(type);
    setSettingsForm(pageSettings);
    setIsSettingsModalOpen(true);
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await supabase.from('contact_settings').upsert({ id: 1, ...settingsForm });
      setPageSettings(settingsForm);
      setIsSettingsModalOpen(false);
    } catch (err) {
      alert('บันทึกการตั้งค่าไม่สำเร็จ');
    }
    setIsSaving(false);
  };

  // ----------------------------------------------------
  // 📌 ฟังก์ชันจัดการ ช่องทางการติดต่อ (การ์ดย่อย)
  // ----------------------------------------------------
  const handleOpenChannel = (item = null) => {
    if (item) {
      setChannelForm(item);
    } else {
      setChannelForm({ id: '', type: 'phone', label: '', value: '', url: '', sort_order: channels.length + 1 });
    }
    setIsChannelModalOpen(true);
  };

  const handleSaveChannel = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (channelForm.id) {
        const { data } = await supabase
          .from('contact_channels')
          .update(channelForm)
          .eq('id', channelForm.id)
          .select();
        setChannels(
          channels
            .map((c) => (c.id === channelForm.id ? data[0] : c))
            .sort((a, b) => a.sort_order - b.sort_order)
        );
      } else {
        const payload = { ...channelForm };
        delete payload.id;
        const { data } = await supabase.from('contact_channels').insert([payload]).select();
        setChannels([...channels, data[0]].sort((a, b) => a.sort_order - b.sort_order));
      }
      setIsChannelModalOpen(false);
    } catch (err) {
      alert('บันทึกข้อมูลไม่สำเร็จ');
    }
    setIsSaving(false);
  };

  const handleDeleteChannel = async (id) => {
    if (!window.confirm('ยืนยันการลบช่องทางการติดต่อนี้?')) return;
    try {
      await supabase.from('contact_channels').delete().eq('id', id);
      setChannels(channels.filter((c) => c.id !== id));
    } catch (err) {
      alert('ลบข้อมูลไม่สำเร็จ');
    }
  };

  // ----------------------------------------------------
  // 📌 ฟังก์ชันส่งฟอร์ม Web3Forms
  // ----------------------------------------------------
  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('submitting');

    const accessKey = '98a01654-3397-4dad-aaf8-1c6dd49152db';

    const data = {
      access_key: accessKey,
      subject: `ติดต่อจากเว็บไซต์ BME (หัวข้อ: ${formData.subject})`,
      from_name: formData.name,
      ...formData
    };

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await response.json();
      if (result.success) {
        setStatus('success');
        setFormData({ name: '', phone: '', email: '', subject: 'สอบถามข้อมูลทั่วไป', message: '' });
        setTimeout(() => setStatus(''), 5000);
      } else {
        setStatus('error');
      }
    } catch (error) {
      setStatus('error');
    }
  };

  const bentoGlass =
    'rounded-3xl sm:rounded-[2.25rem] bg-white/90 backdrop-blur-2xl border border-slate-200/70 shadow-[0_8px_30px_rgba(15,23,42,0.04)] hover:shadow-[0_20px_40px_rgba(147,51,234,0.07)] transition-all duration-500 relative overflow-hidden';
  const miniBentoGlass =
    'rounded-2xl sm:rounded-3xl bg-white/90 backdrop-blur-xl border border-slate-200/70 shadow-2xs hover:shadow-[0_12px_28px_rgba(147,51,234,0.08)] transition-all duration-300';
  const inputClass =
    'w-full px-3.5 sm:px-4 py-2.5 sm:py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-300/60 focus:border-purple-500 outline-none font-medium text-slate-800 transition-all text-sm';
  const labelClass = 'block text-xs font-bold text-slate-700 mb-1.5';

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fdfcff]">
        <CloudLoader />
      </div>
    );
  }

  return (
    <div className="relative font-sans text-slate-900 bg-[#fdfcff] min-h-screen pt-2 sm:pt-4 pb-24 sm:pb-32 overflow-x-clip">
      <AuroraBackground />

      <div className="relative z-10 max-w-[1250px] mx-auto px-3 sm:px-5 lg:px-6">
        {/* 📌 Hero Section (กระชับพื้นที่ส่วนหัว + Quick Jump Navigation) */}
        <FadeInSection delay="0.05s">
          <div className="text-center max-w-4xl mx-auto pt-1 sm:pt-2 pb-5 sm:pb-7 relative">
            {canManage && (
              <div className="flex justify-center sm:justify-end mb-2">
                <BannerEditButton
                  onClick={() => handleOpenSettings('hero')}
                  title="แก้ไขหัวข้อหน้าติดต่อ"
                  label="แก้ไขหัวข้อหน้า"
                />
              </div>
            )}

            <h1 className="text-[1.75rem] sm:text-4xl md:text-5xl font-extrabold mb-2 tracking-tight leading-[1.2] text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-purple-800 to-rose-600 px-1">
              {pageSettings.hero_title}
            </h1>
            {pageSettings.hero_subtitle && (
              <p className="font-medium text-slate-600 text-sm sm:text-base md:text-lg leading-relaxed mx-auto max-w-2xl whitespace-pre-line px-2">
                {pageSettings.hero_subtitle}
              </p>
            )}

            {/* ⚡ แถบปุ่มลัดข้ามหมวดหมู่ (Quick Jump Navigation) */}
            <div className="mt-3.5 sm:mt-4 flex flex-wrap items-center justify-center gap-2">
              <nav
                aria-label="ทางลัดหมวดหมู่ติดต่อเรา"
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

        {/* 📌 Section 1: ช่องทางติดต่อ (Top Info Cards) */}
        <section id="sec-contact-channels" className="scroll-mt-20">
          <FadeInSection delay="0.1s">
            {canManage && (
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5 px-1">
                <span className="text-xs font-bold text-slate-500">
                  จัดการช่องทางการติดต่อ ({channels.length} รายการ)
                </span>
                <AddButton onClick={() => handleOpenChannel()} text="เพิ่มช่องทางติดต่อ" />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 mb-8 sm:mb-10">
              {channels.map((ch) => (
                <div
                  key={ch.id}
                  className={`${miniBentoGlass} p-4 sm:p-5 flex items-center gap-3.5 sm:gap-4 group relative ${
                    canManage ? 'pr-20' : ''
                  }`}
                >
                  {canManage && (
                    <ActionButtons
                      onEdit={() => handleOpenChannel(ch)}
                      onDelete={() => handleDeleteChannel(ch.id)}
                      positionClass="top-1/2 -translate-y-1/2 right-3"
                    />
                  )}

                  <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center group-hover:bg-purple-600 group-hover:text-white transition-colors shadow-2xs">
                    {getChannelIcon(ch.type)}
                  </div>
                  <div className="overflow-hidden min-w-0">
                    <p className="text-[11px] font-bold text-slate-500 mb-0.5 truncate">{ch.label}</p>
                    <a
                      href={ch.url}
                      target={ch.url?.startsWith('http') ? '_blank' : '_self'}
                      rel="noreferrer"
                      className="font-extrabold text-xs sm:text-[14px] text-slate-800 hover:text-purple-600 transition-colors truncate block"
                    >
                      {ch.value}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </FadeInSection>
        </section>

        {/* 📌 Main Content Split: ฟอร์มติดต่อ + สถานที่และเวลาทำการ */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 mb-8 sm:mb-10">
          {/* Left: Contact Form */}
          <section id="sec-contact-form" className="lg:col-span-2 scroll-mt-20">
            <FadeInSection delay="0.15s">
              <div className={`p-5 sm:p-8 md:p-10 ${bentoGlass}`}>
                {/* หัวข้อแบนเนอร์ฟอร์ม + ปุ่มแก้ไขแอดมิน */}
                <div className="mb-6 sm:mb-8">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="w-full sm:flex-1">
                      <SectionBanner text={pageSettings.form_banner || 'ส่งข้อความถึงเรา'} />
                    </div>
                    {canManage && (
                      <div className="shrink-0">
                        <BannerEditButton
                          onClick={() => handleOpenSettings('form')}
                          title="แก้ไขข้อความส่วนฟอร์มติดต่อ"
                          label="แก้ไขหัวข้อฟอร์ม"
                        />
                      </div>
                    )}
                  </div>
                  <p className="text-slate-500 font-medium text-xs sm:text-sm text-center mt-2">
                    {pageSettings.form_subtitle || 'กรอกแบบฟอร์มด้านล่าง แล้วเราจะติดต่อกลับภายใน 1-2 วันทำการ'}
                  </p>
                </div>

                {status === 'success' && (
                  <div className="mb-6 p-3.5 sm:p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl flex items-center gap-3 font-bold text-xs sm:text-sm shadow-2xs">
                    <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                    <span>ส่งข้อความสำเร็จ! เราจะรีบติดต่อกลับโดยเร็วที่สุด</span>
                  </div>
                )}
                {status === 'error' && (
                  <div className="mb-6 p-3.5 sm:p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center gap-3 font-bold text-xs sm:text-sm shadow-2xs">
                    <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.5"
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span>เกิดข้อผิดพลาดในการส่งข้อความ โปรดลองใหม่อีกครั้ง</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                    <div>
                      <label className={labelClass}>
                        ชื่อ-นามสกุล <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleFormChange}
                        required
                        className={inputClass}
                        placeholder="กรอกชื่อ-นามสกุล"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>เบอร์โทรศัพท์</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleFormChange}
                        className={inputClass}
                        placeholder="08X-XXX-XXXX"
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      อีเมล <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleFormChange}
                      required
                      className={inputClass}
                      placeholder="you@example.com"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>หัวข้อ</label>
                    <select
                      name="subject"
                      value={formData.subject}
                      onChange={handleFormChange}
                      className={`${inputClass} cursor-pointer`}
                    >
                      <option value="สอบถามข้อมูลทั่วไป">สอบถามข้อมูลทั่วไป</option>
                      <option value="งานเครือข่ายศิษย์เก่า">งานเครือข่ายศิษย์เก่า</option>
                      <option value="เสนอความร่วมมือ / ฝึกงาน">เสนอความร่วมมือ / ฝึกงาน</option>
                      <option value="อื่นๆ">อื่นๆ</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      ข้อความ <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleFormChange}
                      required
                      rows="5"
                      className={`${inputClass} resize-none`}
                      placeholder="พิมพ์ข้อความของคุณที่นี่..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className={`group bg-slate-900 text-white font-bold py-3 sm:py-3.5 px-7 sm:px-8 rounded-xl transition-all duration-300 shadow-md hover:bg-purple-700 active:scale-[0.99] flex items-center justify-center gap-2 w-full sm:w-auto text-sm cursor-pointer ${
                      status === 'submitting' ? 'opacity-70 cursor-not-allowed' : ''
                    }`}
                  >
                    <span>{status === 'submitting' ? 'กำลังส่งข้อความ...' : 'ส่งข้อความ'}</span>
                    {status !== 'submitting' && (
                      <svg
                        className="w-4 h-4 sm:w-5 sm:h-5 transform transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        viewBox="0 0 24 24"
                      >
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                    )}
                  </button>
                </form>
              </div>
            </FadeInSection>
          </section>

          {/* Right: Location & Operating Hours Cards */}
          <section id="sec-contact-location" className="scroll-mt-20">
            <FadeInSection delay="0.2s" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-6">
              {/* 📌 Location Card */}
              <div className={`p-5 sm:p-7 ${miniBentoGlass} relative group flex flex-col justify-between`}>
                {canManage && (
                  <ActionButtons
                    onEdit={() => handleOpenSettings('location')}
                    positionClass="top-3.5 right-3.5"
                    hideDelete={true}
                  />
                )}
                <div>
                  <div className="w-10 h-10 bg-purple-50 text-purple-700 border border-purple-100 rounded-xl flex items-center justify-center mb-4 shadow-2xs">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.4"
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.4"
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  </div>
                  <h3
                    className={`font-extrabold text-slate-900 text-base sm:text-lg mb-2.5 ${
                      canManage ? 'pr-10' : ''
                    }`}
                  >
                    {pageSettings.location_title}
                  </h3>
                  <p className="text-slate-600 text-xs sm:text-[13px] leading-relaxed font-medium mb-5 whitespace-pre-line">
                    {pageSettings.location_address}
                  </p>
                </div>
                {pageSettings.location_map_url && (
                  <a
                    href={pageSettings.location_map_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-purple-700 hover:text-purple-900 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>ดูแผนที่</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.4"
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      />
                    </svg>
                  </a>
                )}
              </div>

              {/* 📌 Operating Hours Card */}
              <div
                className={`p-5 sm:p-7 ${miniBentoGlass} relative group bg-gradient-to-br from-purple-50/60 to-fuchsia-50/50 flex flex-col justify-between`}
              >
                {canManage && (
                  <ActionButtons
                    onEdit={() => handleOpenSettings('hours')}
                    positionClass="top-3.5 right-3.5"
                    hideDelete={true}
                  />
                )}
                <div>
                  <div className={`flex items-center gap-2.5 mb-5 ${canManage ? 'pr-10' : ''}`}>
                    <div className="w-10 h-10 bg-rose-50 text-rose-600 border border-rose-100 rounded-xl flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.4"
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">{pageSettings.hours_title}</h3>
                  </div>

                  <div className="space-y-3.5 text-xs sm:text-[13px] font-medium text-slate-700">
                    <div className="flex justify-between items-center gap-2 border-b border-slate-200/70 pb-3">
                      <span className="text-slate-500 font-bold">จันทร์ – ศุกร์</span>
                      <span className="font-extrabold text-slate-900 text-right">{pageSettings.hours_weekday}</span>
                    </div>
                    <div className="flex justify-between items-center gap-2 pt-0.5">
                      <span className="text-slate-500 font-bold">เสาร์ – อาทิตย์</span>
                      <span className="text-rose-600 font-extrabold text-right">{pageSettings.hours_weekend}</span>
                    </div>
                  </div>
                </div>
              </div>
            </FadeInSection>
          </section>
        </div>

        {/* 📌 Map Full Width Card */}
        <section id="sec-contact-map" className="scroll-mt-20">
          <FadeInSection delay="0.25s">
            <div className={`${bentoGlass} p-4 sm:p-6 relative group`}>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3.5 mb-4 sm:mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-50 text-purple-700 border border-purple-100 rounded-xl flex items-center justify-center shadow-2xs shrink-0">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.4"
                        d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">ค้นหาเส้นทาง</h3>
                    <p className="text-[11px] sm:text-xs text-slate-500 font-bold">
                      ภาควิชาฟิสิกส์อุตสาหกรรมและอุปกรณ์การแพทย์ (BME KMUTNB)
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
                  {canManage && (
                    <BannerEditButton
                      onClick={() => handleOpenSettings('map_embed')}
                      title="แก้ไขลิงก์ฝังแผนที่ Iframe"
                      label="แก้ไขแผนที่"
                    />
                  )}
                  {pageSettings.location_map_url && (
                    <a
                      href={pageSettings.location_map_url}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-purple-700 text-white px-4 sm:px-5 h-9 rounded-xl font-bold text-xs sm:text-sm hover:bg-purple-800 transition shadow-xs inline-flex items-center justify-center gap-1.5 flex-1 sm:flex-initial"
                    >
                      <span>เปิดใน Google Maps</span>
                      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.4"
                          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                        />
                      </svg>
                    </a>
                  )}
                </div>
              </div>

              <div className="w-full h-64 sm:h-80 lg:h-96 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 relative z-10">
                {pageSettings.map_embed_url ? (
                  <iframe
                    src={pageSettings.map_embed_url}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="KMUTNB Map"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold text-xs sm:text-sm">
                    ยังไม่มีลิงก์แผนที่ iframe
                  </div>
                )}
              </div>
            </div>
          </FadeInSection>
        </section>
      </div>

      {/* ========================================================= */}
      {/* 🔒 Admin Modal 1: ตั้งค่าข้อความหลัก */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isSettingsModalOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-md">
            <motion.form
              onSubmit={handleSaveSettings}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl sm:rounded-[2rem] w-full max-w-xl flex flex-col max-h-[90vh] overflow-hidden shadow-2xl"
            >
              <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-100 flex justify-between items-center shrink-0">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-800">แก้ไขข้อมูลหน้าติดต่อ</h2>
                <button
                  type="button"
                  onClick={() => setIsSettingsModalOpen(false)}
                  className="text-slate-400 hover:text-rose-600 font-bold text-base w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
                {settingsModalType === 'hero' && (
                  <>
                    <div>
                      <label className={labelClass}>หัวข้อหลัก</label>
                      <input
                        type="text"
                        value={settingsForm.hero_title || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, hero_title: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>คำอธิบาย</label>
                      <textarea
                        value={settingsForm.hero_subtitle || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, hero_subtitle: e.target.value })}
                        rows="4"
                        className={`${inputClass} whitespace-pre-line`}
                      />
                    </div>
                  </>
                )}
                {settingsModalType === 'form' && (
                  <>
                    <div>
                      <label className={labelClass}>แบนเนอร์ฟอร์มติดต่อ</label>
                      <input
                        type="text"
                        value={settingsForm.form_banner || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, form_banner: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>คำอธิบายใต้แบนเนอร์</label>
                      <input
                        type="text"
                        value={settingsForm.form_subtitle || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, form_subtitle: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </>
                )}
                {settingsModalType === 'location' && (
                  <>
                    <div>
                      <label className={labelClass}>หัวข้อสถานที่</label>
                      <input
                        type="text"
                        value={settingsForm.location_title || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, location_title: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>ที่อยู่</label>
                      <textarea
                        value={settingsForm.location_address || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, location_address: e.target.value })}
                        rows="4"
                        className={`${inputClass} whitespace-pre-line`}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>ลิงก์ Google Maps (สำหรับปุ่มกด)</label>
                      <input
                        type="url"
                        value={settingsForm.location_map_url || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, location_map_url: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </>
                )}
                {settingsModalType === 'hours' && (
                  <>
                    <div>
                      <label className={labelClass}>หัวข้อเวลาทำการ</label>
                      <input
                        type="text"
                        value={settingsForm.hours_title || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, hours_title: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>จันทร์ - ศุกร์</label>
                      <input
                        type="text"
                        value={settingsForm.hours_weekday || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, hours_weekday: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>เสาร์ - อาทิตย์</label>
                      <input
                        type="text"
                        value={settingsForm.hours_weekend || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, hours_weekend: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </>
                )}
                {settingsModalType === 'map_embed' && (
                  <div>
                    <label className={labelClass}>ลิงก์ Iframe (Src URL ของแผนที่)</label>
                    <p className="text-[11px] text-slate-500 mb-2">
                      นำเฉพาะ URL ที่อยู่ใน src="..." ของ Google Maps Embed Iframe มาวาง
                    </p>
                    <input
                      type="url"
                      value={settingsForm.map_embed_url || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, map_embed_url: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                )}
              </div>

              <div className="px-4 sm:px-6 py-4 border-t border-slate-100 flex justify-end gap-2.5 bg-slate-50 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsSettingsModalOpen(false)}
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-full text-slate-600 font-bold bg-slate-200 hover:bg-slate-300 transition-colors text-xs sm:text-sm cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-full bg-purple-700 text-white font-bold hover:bg-purple-800 shadow-md transition-colors text-xs sm:text-sm cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 🔒 Admin Modal 2: เพิ่ม/แก้ไข การ์ดช่องทางติดต่อ */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isChannelModalOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-md">
            <motion.form
              onSubmit={handleSaveChannel}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl sm:rounded-[2rem] w-full max-w-xl flex flex-col max-h-[90vh] overflow-hidden shadow-2xl"
            >
              <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-100 flex justify-between items-center shrink-0">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-800">
                  {channelForm.id ? 'แก้ไขช่องทางติดต่อ' : 'เพิ่มช่องทางติดต่อ'}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsChannelModalOpen(false)}
                  className="text-slate-400 hover:text-rose-600 font-bold text-base w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>ไอคอนโลโก้</label>
                    <select
                      value={channelForm.type || 'other'}
                      onChange={(e) => setChannelForm({ ...channelForm, type: e.target.value })}
                      className={`${inputClass} cursor-pointer`}
                    >
                      <option value="phone">📞 เบอร์โทรศัพท์</option>
                      <option value="email">✉️ อีเมล</option>
                      <option value="facebook">📘 Facebook</option>
                      <option value="instagram">📸 Instagram</option>
                      <option value="line">💬 Line</option>
                      <option value="website">🌐 เว็บไซต์ / อื่นๆ</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>ลำดับการแสดงผล</label>
                    <input
                      type="number"
                      required
                      value={channelForm.sort_order || 1}
                      onChange={(e) =>
                        setChannelForm({ ...channelForm, sort_order: parseInt(e.target.value, 10) || 1 })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>หัวข้อย่อย (เช่น โทรหาเรา, Facebook)</label>
                  <input
                    type="text"
                    required
                    value={channelForm.label || ''}
                    onChange={(e) => setChannelForm({ ...channelForm, label: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>ข้อความแสดงผล (เช่น 02-555-2000, BME KMUTNB)</label>
                  <input
                    type="text"
                    required
                    value={channelForm.value || ''}
                    onChange={(e) => setChannelForm({ ...channelForm, value: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>ลิงก์ URL (ใช้เมื่อคลิก)</label>
                  <p className="text-[11px] text-slate-500 mb-1.5">
                    เบอร์โทร: ใส่ tel:เบอร์ / อีเมล: ใส่ mailto:อีเมล / เว็บ: ใส่ https://...
                  </p>
                  <input
                    type="text"
                    required
                    value={channelForm.url || ''}
                    onChange={(e) => setChannelForm({ ...channelForm, url: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="px-4 sm:px-6 py-4 border-t border-slate-100 flex justify-end gap-2.5 bg-slate-50 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsChannelModalOpen(false)}
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-full text-slate-600 font-bold bg-slate-200 hover:bg-slate-300 transition-colors text-xs sm:text-sm cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-full bg-purple-700 text-white font-bold hover:bg-purple-800 shadow-md transition-colors text-xs sm:text-sm cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}