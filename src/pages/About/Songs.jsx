import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { AuroraBackground, SectionBanner, CloudLoader } from '../../components/ThemeElements';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabaseClient';

import imgKmutnbSeal from '../../assets/Symbol/KMUTNB_Logo.png';
import imgAppliedScience from '../../assets/Symbol/AppliedScience_Logo.png';
import imgImi from '../../assets/Symbol/IMI_Logo.png';

const getIconImage = (url, category) => {
  if (url === 'logo_uni') return imgKmutnbSeal;
  if (url === 'logo_fac') return imgAppliedScience;
  if (url === 'logo_dept') return imgImi;

  if (category === 'faculty') return imgAppliedScience;
  if (category === 'department') return imgImi;
  return imgKmutnbSeal;
};

const EMPTY_FORM = {
  id: null,
  category: 'university',
  title: '',
  lyrics: '',
  text_align: 'center',
  image_url: '',
  sort_order: 1
};

const QUICK_JUMP_ITEMS = [
  { id: 'sec-university', label: 'บทเพลงมหาวิทยาลัย' },
  { id: 'sec-faculty', label: 'บทเพลงประจำคณะ' },
  { id: 'sec-department', label: 'บทเพลงประจำภาควิชา' }
];

const ALIGN_OPTIONS = [
  {
    value: 'left',
    label: 'ชิดซ้าย',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M4 6h16M4 12h10M4 18h14" />
      </svg>
    )
  },
  {
    value: 'center',
    label: 'กึ่งกลาง',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M4 6h16M7 12h10M5 18h14" />
      </svg>
    )
  },
  {
    value: 'right',
    label: 'ชิดขวา',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M4 6h16M10 12h10M6 18h14" />
      </svg>
    )
  }
];

const getTextAlignClass = (align) => {
  if (align === 'left') return 'text-left';
  if (align === 'right') return 'text-right';
  return 'text-center';
};

// ==========================================
// 📌 Components ตกแต่ง
// ==========================================
const CardCloudDecoration = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 rounded-[1.75rem] sm:rounded-[2rem]">
    <div className="absolute inset-0 bg-gradient-to-b from-[#e0f2fe] via-[#f0f9ff] to-[#fdfcf6] opacity-90"></div>
    <div className="absolute -top-10 -left-10 w-44 sm:w-48 h-44 sm:h-48 bg-white/80 blur-[25px] rounded-full"></div>
    <div className="absolute top-12 -right-16 w-48 sm:w-56 h-48 sm:h-56 bg-white/70 blur-[35px] rounded-full"></div>
    <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-[120%] h-36 sm:h-40 bg-white/90 blur-[20px] rounded-t-[100%]"></div>
  </div>
);

const BirdFlock = () => (
  <svg
    className="absolute top-6 right-6 sm:top-8 sm:right-8 w-11 h-11 sm:w-14 sm:h-14 text-amber-700/40 opacity-80 z-10 pointer-events-none"
    viewBox="0 0 100 100"
    fill="currentColor"
  >
    <path d="M70.5,30.5 C68,28 65,27.5 62.5,29 C65,30.5 66.5,33 66.5,35.5 C66.5,33 68,30.5 70.5,30.5 Z" />
    <path d="M85.5,40.5 C83,38 80,37.5 77.5,39 C80,40.5 81.5,43 81.5,45.5 C81.5,43 83,40.5 85.5,40.5 Z" />
    <path d="M55.5,45.5 C53,43 50,42.5 47.5,44 C50,45.5 51.5,48 51.5,50.5 C51.5,48 53,45.5 55.5,45.5 Z" />
  </svg>
);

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
      { threshold: 0.08 }
    );
    if (domRef.current) observer.observe(domRef.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={domRef}
      className={`transition-all duration-1000 ease-out ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
      } ${className}`}
      style={{ transitionDelay: delay }}
    >
      {children}
    </div>
  );
};

// ==========================================
// 📌 ปุ่มแก้ไข / ลบ บนการ์ด (Responsive + ชัดเจนบนพื้นหลัง)
// ==========================================
const ActionButtons = ({ onEdit, onDelete, positionClass = 'top-3 right-3 sm:top-4 sm:right-4' }) => (
  <div className={`absolute ${positionClass} flex items-center gap-1.5 z-30`}>
    {onEdit && (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onEdit();
        }}
        title="แก้ไขข้อมูล"
        className="w-8 h-8 flex items-center justify-center bg-slate-800/80 hover:bg-slate-900 backdrop-blur-md text-white rounded-xl shadow-md transition-all active:scale-95 ring-2 ring-white/80 cursor-pointer"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.2"
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          ></path>
        </svg>
      </button>
    )}
    {onDelete && (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        title="ลบข้อมูล"
        className="w-8 h-8 flex items-center justify-center bg-rose-500/90 hover:bg-rose-600 backdrop-blur-md text-white rounded-xl shadow-md transition-all active:scale-95 ring-2 ring-white/80 cursor-pointer"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.2"
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
          ></path>
        </svg>
      </button>
    )}
  </div>
);

// ==========================================
// 📌 แถบเครื่องมือแอดมินประจำหมวดหมู่
// ==========================================
const SectionAdminToolbar = ({ onEditBanner, onAddItem, addLabel }) => (
  <div className="flex flex-wrap items-center justify-end gap-2 mb-5 pb-3 border-b border-slate-200/60 relative z-30">
    <span className="text-[11px] font-bold text-slate-400 mr-auto hidden sm:inline-flex items-center gap-1.5">
      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
      โหมดผู้ดูแลระบบ
    </span>
    {onEditBanner && (
      <button
        type="button"
        onClick={onEditBanner}
        className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
      >
        <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.2"
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          ></path>
        </svg>
        แก้ไขชื่อส่วนนี้
      </button>
    )}
    {onAddItem && (
      <button
        type="button"
        onClick={onAddItem}
        className="px-3.5 py-1.5 bg-slate-900 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
      >
        <span>+</span> {addLabel}
      </button>
    )}
  </div>
);

// ==========================================
// 📌 Main Component
// ==========================================
export default function Songs() {
  const { user } = useAuth();

  const [pageContent, setPageContent] = useState({ title: '', subtitle: '', description: '' });
  const [songsList, setSongsList] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeSection, setActiveSection] = useState('sec-university');

  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('song');
  const [editingItem, setEditingItem] = useState(null);
  const [editBannerField, setEditBannerField] = useState('');
  const [formData, setFormData] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const canManageSongs = Boolean(
    user &&
      (['admin', 'faculty', 'teacher', 'staff', 'instructor'].includes(
        String(user.role || user?.user_metadata?.role || '').toLowerCase()
      ) ||
        user.isAdmin === true ||
        String(user.email || '').endsWith('@sci.kmutnb.ac.th') ||
        String(user.email || '').endsWith('@email.kmutnb.ac.th') ||
        String(user.email || '').toLowerCase() === 'bme.kmutnb.th@gmail.com')
  );

  // ตรวจจับตำแหน่ง Scroll เพื่อไฮไลต์ปุ่มในแถบ Quick Jump อัตโนมัติ
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 180;
      for (let i = QUICK_JUMP_ITEMS.length - 1; i >= 0; i--) {
        const el = document.getElementById(QUICK_JUMP_ITEMS[i].id);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(QUICK_JUMP_ITEMS[i].id);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleQuickJump = (sectionId) => {
    setActiveSection(sectionId);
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

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      const { data: contentData } = await supabase.from('songs_page_content').select('*').eq('id', 1).maybeSingle();
      if (contentData) {
        setPageContent(contentData);
      } else {
        setPageContent({
          title: 'บทเพลงประจำสถาบัน',
          subtitle: 'ศูนย์รวมเนื้อเพลง',
          description: 'มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ และคณะวิทยาศาสตร์ประยุกต์'
        });
      }

      const { data: songsData, error: songsError } = await supabase
        .from('songs')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });
      if (songsError) throw songsError;
      if (songsData) setSongsList(songsData);
    } catch (err) {
      console.error('Fetch error:', err);
      setError('ไม่สามารถโหลดข้อมูลได้ในขณะนี้');
    } finally {
      setLoading(false);
    }
  };

  const openModal = (item = null, type = 'song') => {
    setModalType(type);

    if (type === 'content') {
      setFormData(pageContent);
    } else {
      if (item && typeof item === 'object') {
        setEditingItem(item);
        setFormData({
          ...item,
          text_align: item.text_align || 'center'
        });
      } else {
        setEditingItem(null);
        setFormData({
          ...EMPTY_FORM,
          category: typeof item === 'string' ? item : 'university',
          text_align: 'center'
        });
      }
    }
    setShowModal(true);
  };

  const openBannerModal = (field) => {
    setModalType('banner');
    setEditBannerField(field);
    setFormData({
      title: pageContent[`${field}_title`] || '',
      subtitle: pageContent[`${field}_subtitle`] || ''
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canManageSongs) return;

    try {
      setSubmitting(true);

      if (modalType === 'content') {
        const payload = {
          id: 1,
          title: formData.title || pageContent.title || '',
          subtitle: formData.subtitle || pageContent.subtitle || '',
          description: formData.description || pageContent.description || ''
        };
        const { data, error } = await supabase
          .from('songs_page_content')
          .upsert(payload, { onConflict: 'id' })
          .select();
        if (error) throw error;
        if (data && data.length > 0) setPageContent(data[0]);
      } else if (modalType === 'banner') {
        const payload = {
          id: 1,
          [`${editBannerField}_title`]: formData.title,
          [`${editBannerField}_subtitle`]: formData.subtitle
        };
        const { data, error } = await supabase
          .from('songs_page_content')
          .upsert(payload, { onConflict: 'id' })
          .select();
        if (error) throw error;
        if (data && data.length > 0) setPageContent(data[0]);
      } else {
        if (!formData.title.trim()) {
          alert('กรุณากรอกชื่อเพลง');
          setSubmitting(false);
          return;
        }

        const payload = {
          category: formData.category,
          title: formData.title,
          lyrics: formData.lyrics || '',
          text_align: formData.text_align || 'center',
          image_url: formData.image_url || '',
          sort_order: Number(formData.sort_order || 1)
        };

        if (editingItem && editingItem.id) {
          const { error } = await supabase.from('songs').update(payload).eq('id', editingItem.id);
          if (error) throw error;
        } else {
          const { error } = await supabase.from('songs').insert([payload]);
          if (error) throw error;
        }
      }

      setShowModal(false);
      await fetchData();
    } catch (err) {
      console.error('Submit error:', err);
      alert('บันทึกข้อมูลไม่สำเร็จ: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSong = async (item) => {
    if (!canManageSongs || !window.confirm(`ยืนยันการลบเพลง: ${item.title}? ข้อมูลจะถูกลบถาวร`)) return;
    try {
      const { error } = await supabase.from('songs').delete().eq('id', item.id);
      if (error) throw error;
      await fetchData();
    } catch (err) {
      alert('ลบข้อมูลไม่สำเร็จ: ' + err.message);
    }
  };

  const { universitySongs, facultySongs, departmentSongs } = useMemo(() => {
    return {
      universitySongs: songsList.filter((s) => String(s.category || '').trim().toLowerCase() === 'university'),
      facultySongs: songsList.filter((s) => String(s.category || '').trim().toLowerCase() === 'faculty'),
      departmentSongs: songsList.filter((s) => String(s.category || '').trim().toLowerCase() === 'department')
    };
  }, [songsList]);

  const sectionWrapperGlass =
    'rounded-[2rem] md:rounded-[3rem] bg-white/45 backdrop-blur-2xl border border-white/70 shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-5 sm:p-8 md:p-10';

  const renderSongCard = (item) => {
    const iconImg = getIconImage(item.image_url, item.category);
    const lyrics = item.lyrics || '';
    const alignClass = getTextAlignClass(item.text_align);

    return (
      <motion.div
        key={item.id}
        whileHover={{ y: -5 }}
        transition={{ duration: 0.25 }}
        className="rounded-[1.75rem] sm:rounded-[2rem] bg-white border border-white/80 shadow-[0_10px_30px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_40px_rgba(14,165,233,0.14)] relative overflow-hidden group/card"
      >
        <CardCloudDecoration />
        <BirdFlock />

        {canManageSongs && (
          <ActionButtons onEdit={() => openModal(item, 'song')} onDelete={() => handleDeleteSong(item)} />
        )}

        <div className="p-5 sm:p-7 md:p-8 relative z-20 mt-2 sm:mt-3">
          <div className="flex flex-col items-center pb-5 sm:pb-6 mb-5 sm:mb-6 relative">
            <div className="absolute bottom-0 w-28 sm:w-32 h-[1px] bg-gradient-to-r from-transparent via-sky-300 to-transparent"></div>
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white shadow-md border border-slate-100 p-1.5 mb-3.5 sm:mb-4 flex items-center justify-center transform group-hover/card:scale-110 transition-transform duration-500">
              <img src={iconImg} alt="Logo" className="w-full h-full object-contain" />
            </div>
            <div className="flex items-center gap-2.5 sm:gap-3 w-full justify-center px-2">
              <div className="h-1 w-3.5 sm:w-4 bg-slate-800 rounded-full opacity-60 shrink-0"></div>
              <h3 className="text-lg sm:text-xl md:text-2xl font-black text-slate-800 text-center tracking-tight drop-shadow-sm leading-snug">
                {item.title}
              </h3>
              <div className="h-1 w-3.5 sm:w-4 bg-slate-800 rounded-full opacity-60 shrink-0"></div>
            </div>
          </div>

          <div className={`space-y-1.5 sm:space-y-2 px-1 sm:px-3 ${alignClass}`}>
            {lyrics.split('\n').map((line, idx) => {
              const isHighlight =
                line.trim().startsWith('(') || line.trim().startsWith('*') || line.trim().startsWith('-');
              return (
                <p
                  key={idx}
                  className={`text-sm sm:text-[15px] leading-relaxed transition-colors ${
                    line.trim() === '' ? 'h-3 sm:h-4' : ''
                  } ${isHighlight ? 'text-blue-800 font-bold italic' : 'text-slate-700 font-medium'}`}
                >
                  {line}
                </p>
              );
            })}
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="relative font-sans text-slate-900 bg-[#fdfcff] min-h-screen pt-2 sm:pt-4 pb-24 md:pb-32 overflow-x-hidden">
      <AuroraBackground />
      <div className="relative z-10 w-full px-3 sm:px-4 md:px-6">
        <div className="max-w-[1250px] mx-auto flex flex-col gap-6 sm:gap-8 md:gap-10">
          {/* ---------------- Header Section ---------------- */}
          <FadeInSection delay="0.1s">
            <div className="relative text-center max-w-4xl mx-auto pt-0 pb-1 px-2">
              {canManageSongs && (
                <div className="flex justify-center mb-2">
                  <button
                    type="button"
                    onClick={() => openModal(null, 'content')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white/90 hover:bg-purple-50 text-slate-700 hover:text-purple-700 border border-slate-200 rounded-full text-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.2"
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      ></path>
                    </svg>
                    แก้ไขส่วนหัวหน้าเว็บ
                  </button>
                </div>
              )}

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold mb-2.5 sm:mb-3 tracking-tight leading-[1.2] text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-purple-800 to-rose-600 drop-shadow-sm">
                {pageContent.title || 'บทเพลงประจำสถาบัน'}
              </h1>
              <p className="font-medium text-slate-600 text-base sm:text-lg md:text-xl leading-relaxed mx-auto max-w-2xl whitespace-pre-line">
                {pageContent.subtitle ? pageContent.subtitle + '\n' : ''}
                {pageContent.description}
              </p>

              {/* ⚡ แถบปุ่มลัดข้ามหมวดหมู่ (Quick Jump Navigation) */}
              <div className="mt-4 sm:mt-5 flex justify-center">
                <style>{`
                  .no-scrollbar::-webkit-scrollbar { display: none; }
                  .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
                `}</style>
                <nav
                  aria-label="ทางลัดข้ามหมวดหมู่บทเพลง"
                  className="inline-flex items-center gap-1.5 sm:gap-2 p-1.5 sm:p-2 bg-white/90 backdrop-blur-xl border border-slate-100/90 rounded-full shadow-[0_8px_30px_rgba(147,51,234,0.06)] max-w-full overflow-x-auto no-scrollbar"
                >
                  {QUICK_JUMP_ITEMS.map((nav) => {
                    const isActive = activeSection === nav.id;
                    return (
                      <button
                        key={nav.id}
                        type="button"
                        onClick={() => handleQuickJump(nav.id)}
                        className={`px-4 py-2 sm:px-5 sm:py-2 rounded-full text-xs sm:text-[13px] font-extrabold whitespace-nowrap transition-all duration-300 shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-r from-[#8b18f3] to-[#f40b52] text-white shadow-[0_4px_14px_rgba(225,29,72,0.28)]'
                            : 'text-slate-700 hover:text-purple-700 hover:bg-purple-50/70'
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

          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="rounded-[1.75rem] bg-white/75 border border-slate-100 p-6 sm:p-8 h-96 animate-pulse flex flex-col items-center"
                >
                  <div className="w-16 h-16 bg-slate-200 rounded-full mb-4"></div>
                  <div className="h-6 bg-slate-200 rounded w-1/2 mb-6"></div>
                  <div className="space-y-2.5 w-full">
                    <div className="h-4 bg-slate-200 rounded w-3/4 mx-auto"></div>
                    <div className="h-4 bg-slate-200 rounded w-2/3 mx-auto"></div>
                    <div className="h-4 bg-slate-200 rounded w-3/5 mx-auto"></div>
                    <div className="h-4 bg-slate-200 rounded w-2/3 mx-auto"></div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <div className="max-w-2xl mx-auto p-6 rounded-3xl bg-amber-50 border border-amber-200 text-center text-amber-800 font-bold">
              {error}
            </div>
          )}

          {!loading && !error && (
            <>
              {/* ---------------- บทเพลงมหาวิทยาลัย ---------------- */}
              <section id="sec-university" className="scroll-mt-24">
                <div className={sectionWrapperGlass}>
                  <FadeInSection delay="0.15s">
                    {canManageSongs && (
                      <SectionAdminToolbar
                        onEditBanner={() => openBannerModal('sec_uni')}
                        onAddItem={() => openModal('university', 'song')}
                        addLabel="เพิ่มเพลงมหาวิทยาลัย"
                      />
                    )}

                    <div className="flex flex-col items-center mb-6 sm:mb-8">
                      <SectionBanner text={pageContent.sec_uni_title || 'บทเพลงมหาวิทยาลัย'} variant="website" />
                      {pageContent.sec_uni_subtitle && (
                        <p className="text-slate-500 font-medium text-xs sm:text-sm text-center -mt-4 md:-mt-8 mb-2 whitespace-pre-line">
                          {pageContent.sec_uni_subtitle}
                        </p>
                      )}
                    </div>

                    {universitySongs.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 md:gap-8 max-w-6xl mx-auto items-start">
                        {universitySongs.map(renderSongCard)}
                      </div>
                    ) : (
                      <p className="text-center text-slate-500 py-10 font-medium text-sm">
                        ยังไม่มีข้อมูลเพลงในหมวดหมู่นี้
                      </p>
                    )}
                  </FadeInSection>
                </div>
              </section>

              {/* ---------------- บทเพลงคณะ ---------------- */}
              <section id="sec-faculty" className="scroll-mt-24">
                <div className={sectionWrapperGlass}>
                  <FadeInSection delay="0.2s">
                    {canManageSongs && (
                      <SectionAdminToolbar
                        onEditBanner={() => openBannerModal('sec_fac')}
                        onAddItem={() => openModal('faculty', 'song')}
                        addLabel="เพิ่มเพลงคณะ"
                      />
                    )}

                    <div className="flex flex-col items-center mb-6 sm:mb-8">
                      <SectionBanner text={pageContent.sec_fac_title || 'บทเพลงประจำคณะ'} variant="calendar" />
                      {pageContent.sec_fac_subtitle && (
                        <p className="text-slate-500 font-medium text-xs sm:text-sm text-center -mt-4 md:-mt-8 mb-2 whitespace-pre-line">
                          {pageContent.sec_fac_subtitle}
                        </p>
                      )}
                    </div>

                    {facultySongs.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 md:gap-8 max-w-6xl mx-auto items-start">
                        {facultySongs.map(renderSongCard)}
                      </div>
                    ) : (
                      <p className="text-center text-slate-500 py-10 font-medium text-sm">
                        ยังไม่มีข้อมูลเพลงในหมวดหมู่นี้
                      </p>
                    )}
                  </FadeInSection>
                </div>
              </section>

              {/* ---------------- บทเพลงภาควิชา ---------------- */}
              <section id="sec-department" className="scroll-mt-24">
                <div className={sectionWrapperGlass}>
                  <FadeInSection delay="0.25s">
                    {canManageSongs && (
                      <SectionAdminToolbar
                        onEditBanner={() => openBannerModal('sec_dept')}
                        onAddItem={() => openModal('department', 'song')}
                        addLabel="เพิ่มเพลงภาควิชา"
                      />
                    )}

                    <div className="flex flex-col items-center mb-6 sm:mb-8">
                      <SectionBanner text={pageContent.sec_dept_title || 'บทเพลงประจำภาควิชา'} variant="website" />
                      {pageContent.sec_dept_subtitle && (
                        <p className="text-slate-500 font-medium text-xs sm:text-sm text-center -mt-4 md:-mt-8 mb-2 whitespace-pre-line">
                          {pageContent.sec_dept_subtitle}
                        </p>
                      )}
                    </div>

                    {departmentSongs.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 md:gap-8 max-w-6xl mx-auto items-start">
                        {departmentSongs.map(renderSongCard)}
                      </div>
                    ) : (
                      <p className="text-center text-slate-500 py-10 font-medium text-sm">
                        ยังไม่มีข้อมูลเพลงในหมวดหมู่นี้
                      </p>
                    )}
                  </FadeInSection>
                </div>
              </section>
            </>
          )}
        </div>
      </div>

      {/* ---------------- Modal ฟอร์มเพิ่ม/แก้ไข ---------------- */}
      <AnimatePresence>
        {canManageSongs && showModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setShowModal(false)}
            />

            <motion.form
              onSubmit={handleSave}
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative z-10 bg-white w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-[1.75rem] sm:rounded-[2rem] p-5 sm:p-6 md:p-8 shadow-2xl border border-slate-100 space-y-4"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3 sm:pb-4 gap-2">
                <h3 className="text-base sm:text-xl font-extrabold text-slate-900">
                  {modalType === 'content'
                    ? '✏️ แก้ไขข้อความส่วนหัว'
                    : modalType === 'banner'
                    ? '✏️ แก้ไขข้อความแบนเนอร์'
                    : editingItem
                    ? '✏️ แก้ไขข้อมูลบทเพลง'
                    : '✨ เพิ่มบทเพลงใหม่'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="text-slate-400 hover:text-slate-700 font-bold text-lg bg-slate-50 hover:bg-slate-100 w-8 h-8 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* โหมด: แก้ไขข้อความส่วนหัว */}
              {modalType === 'content' ? (
                <div className="space-y-4 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">หัวข้อหน้าเว็บ</label>
                    <input
                      type="text"
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      คำอธิบายใต้หัวข้อ (บรรทัดที่ 1)
                    </label>
                    <input
                      type="text"
                      value={formData.subtitle || ''}
                      onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                      className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">คำอธิบาย (บรรทัดที่ 2)</label>
                    <textarea
                      rows="3"
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl resize-none focus:outline-none focus:border-purple-500 text-sm"
                    ></textarea>
                  </div>
                </div>
              ) : modalType === 'banner' ? (
                /* โหมด: แก้ไขข้อความแบนเนอร์ */
                <div className="grid grid-cols-1 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">ชื่อแบนเนอร์</label>
                    <input
                      type="text"
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      คำอธิบายแบนเนอร์ (กด Enter ขึ้นบรรทัดใหม่ได้ - เว้นว่างได้)
                    </label>
                    <textarea
                      rows="3"
                      value={formData.subtitle || ''}
                      onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                      className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm whitespace-pre-line"
                    ></textarea>
                  </div>
                </div>
              ) : (
                /* โหมด: จัดการการ์ดเพลง */
                <div className="space-y-4 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-600">หมวดหมู่</label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full mt-1 p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500 bg-white"
                      >
                        <option value="university">บทเพลงมหาวิทยาลัย</option>
                        <option value="faculty">บทเพลงประจำคณะ</option>
                        <option value="department">บทเพลงประจำภาควิชา</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600">ลำดับการแสดงผล</label>
                      <input
                        type="number"
                        required
                        value={formData.sort_order || 1}
                        onChange={(e) => setFormData({ ...formData, sort_order: e.target.value })}
                        className="w-full mt-1 p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-600">ชื่อเพลง *</label>
                    <input
                      type="text"
                      required
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="เช่น เพลงลูกพระจอม"
                      className="w-full mt-1 p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  {/* ช่องพิมพ์เนื้อเพลง + แถบปุ่มเลือกการจัดวางตัวหนังสือ */}
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <label className="text-xs font-bold text-slate-600">
                        เนื้อเพลง (กด Enter เพื่อขึ้นบรรทัดใหม่)
                      </label>

                      {/* แถบปุ่มเลือกการจัดวาง: ชิดซ้าย / กึ่งกลาง / ชิดขวา */}
                      <div
                        role="group"
                        aria-label="การจัดวางเนื้อเพลง"
                        className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/80 gap-1"
                      >
                        {ALIGN_OPTIONS.map((opt) => {
                          const isSelected = (formData.text_align || 'center') === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => setFormData({ ...formData, text_align: opt.value })}
                              title={opt.label}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-purple-700 text-white shadow-xs'
                                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                              }`}
                            >
                              {opt.icon}
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <textarea
                      required
                      rows="8"
                      value={formData.lyrics || ''}
                      onChange={(e) => setFormData({ ...formData, lyrics: e.target.value })}
                      placeholder="วางเนื้อเพลงที่นี่..."
                      className={`w-full p-3 border border-slate-200 rounded-xl text-sm leading-relaxed focus:outline-none focus:border-purple-500 transition-all ${getTextAlignClass(
                        formData.text_align
                      )}`}
                    />
                  </div>

                  <div className="border border-slate-200 p-3.5 sm:p-4 rounded-xl bg-slate-50">
                    <label className="block text-xs font-bold text-slate-700 mb-2">โลโก้ที่แสดงบนการ์ดเพลง</label>
                    <select
                      value={formData.image_url || ''}
                      onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                      className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500 bg-white"
                    >
                      <option value="">-- เลือกโลโก้ (ค่าเริ่มต้นจะอิงตามหมวดหมู่) --</option>
                      <option value="logo_uni">โลโก้ มหาวิทยาลัย (มจพ.)</option>
                      <option value="logo_fac">โลโก้ คณะวิทยาศาสตร์ประยุกต์</option>
                      <option value="logo_dept">โลโก้ ภาควิชา (IMI)</option>
                    </select>

                    <div className="mt-3.5 pt-3.5 border-t border-slate-200 flex justify-center">
                      <img
                        src={getIconImage(formData.image_url, formData.category)}
                        alt="Preview"
                        className="h-14 w-14 sm:h-16 sm:w-16 object-contain rounded-full shadow-sm bg-white p-1.5"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 mt-4 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={submitting}
                  className="px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 sm:px-8 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-slate-900 hover:bg-purple-700 disabled:opacity-50 transition-colors flex items-center gap-2 shadow-md cursor-pointer"
                >
                  {submitting && (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  )}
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