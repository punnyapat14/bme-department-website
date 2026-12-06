import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuroraBackground, SectionBanner, CloudLoader } from '../../components/ThemeElements';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from "../../supabaseClient";

import imgKmutnbSeal from '../../assets/Symbol/KMUTNB_Logo.png';
import imgAppliedScience from '../../assets/Symbol/AppliedScience_Logo.png';

const bentoGlass = 'rounded-[2rem] md:rounded-[2.5rem] bg-white/85 backdrop-blur-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-white/80 relative overflow-hidden';
const EMPTY_FORM = { id: '', category: 'university', sub_category: 'symbol', title: '', subtitle: '', detail1: '', detail2: '', detail3: '', detail4: '', sort_order: 1 };

const QUICK_JUMP_ITEMS = [
  { id: 'sec-university', label: 'ระดับมหาวิทยาลัย' },
  { id: 'sec-faculty', label: 'ระดับคณะ' },
  { id: 'sec-department', label: 'ระดับภาควิชา' },
  { id: 'sec-bme', label: 'ระดับสาขาวิชา' }
];

// 🛠️ Helper: ฟังก์ชันแปลงลิงก์รูป
const parseImageUrl = (url, fallback = null) => {
  if (!url || url.trim() === "") return fallback;
  let parsedUrl = url.trim();

  if (parsedUrl.includes('drive.google.com/file/d/')) {
    const match = parsedUrl.match(/\/d\/(.*?)\//);
    if (match && match[1]) {
      return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1000`;
    }
  }

  const isImageFile = /\.(png|jpe?g|gif|svg|webp)$/i.test(parsedUrl);

  if (!parsedUrl.startsWith('http') && isImageFile) {
    const { data } = supabase.storage.from('Symbols').getPublicUrl(parsedUrl);
    return data?.publicUrl || fallback;
  }

  return parsedUrl;
};

// ==========================================
// 📌 Component: ระบบ Fade-in เวลาเลื่อนจอ
// ==========================================
const FadeInSection = ({ children, delay = "0s", className = "" }) => {
  const [isVisible, setVisible] = useState(false);
  const domRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) setVisible(true);
      });
    }, { threshold: 0.08 });
    if (domRef.current) observer.observe(domRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={domRef}
      className={`transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'} ${className}`}
      style={{ transitionDelay: delay }}
    >
      {children}
    </div>
  );
};

// ==========================================
// 📌 ปุ่มแก้ไข / ลบ บนการ์ด (Responsive + ชัดเจนบนทุกพื้นหลัง)
// ==========================================
const ActionButtons = ({ onEdit, onDelete, positionClass = "top-3 right-3 sm:top-4 sm:right-4" }) => (
  <div className={`absolute ${positionClass} flex items-center gap-1.5 z-30`}>
    {onEdit && (
      <button 
        type="button" 
        onClick={(e) => { e.stopPropagation(); onEdit(); }} 
        title="แก้ไขข้อมูล"
        className="w-8 h-8 flex items-center justify-center bg-slate-800/80 hover:bg-slate-900 backdrop-blur-md text-white rounded-xl shadow-md transition-all active:scale-95 ring-2 ring-white/80"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
      </button>
    )}
    {onDelete && (
      <button 
        type="button" 
        onClick={(e) => { e.stopPropagation(); onDelete(); }} 
        title="ลบข้อมูล"
        className="w-8 h-8 flex items-center justify-center bg-rose-500/90 hover:bg-rose-600 backdrop-blur-md text-white rounded-xl shadow-md transition-all active:scale-95 ring-2 ring-white/80"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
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
        className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all active:scale-95"
      >
        <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
        แก้ไขชื่อส่วนนี้
      </button>
    )}
    {onAddItem && (
      <button 
        type="button" 
        onClick={onAddItem} 
        className="px-3.5 py-1.5 bg-slate-900 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1 transition-all active:scale-95"
      >
        <span>+</span> {addLabel}
      </button>
    )}
  </div>
);

// ==========================================
// 📌 Component: การ์ดสัญลักษณ์
// ==========================================
const SymbolCard = ({ item, canManage, onEdit, onDelete }) => {
  const tag = item.subtitle;
  const title = item.title;
  const desc = item.detail1;
  const accent = item.detail2 || '#7B2FA0';
  const img = parseImageUrl(item.detail3, imgKmutnbSeal);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = img;
    link.download = `${tag || 'Symbol'}_Logo`; 
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.25 }} className="rounded-[1.75rem] sm:rounded-[2rem] bg-white border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_15px_35px_rgba(147,51,234,0.08)] overflow-hidden flex flex-col relative h-full transition-shadow">
      <div className="h-1.5 w-full shrink-0" style={{ backgroundColor: accent }}></div>
      <div className="p-5 sm:p-6 flex flex-col items-center text-center flex-1 relative group/imgcontainer">
        <div className="relative w-full h-40 sm:h-44 rounded-2xl bg-slate-50 shadow-inner flex items-center justify-center p-4 sm:p-5 mb-4 sm:mb-5 overflow-hidden">
          <img src={img} alt={title} className="max-w-full max-h-full object-contain group-hover/imgcontainer:scale-105 transition-transform duration-500" />
          
          {/* Overlay ดาวน์โหลดบนคอมพิวเตอร์ */}
          <div className="hidden sm:flex absolute inset-0 bg-black/40 opacity-0 group-hover/imgcontainer:opacity-100 transition-opacity duration-300 items-center justify-center backdrop-blur-[2px]">
            <button type="button" onClick={handleDownload} className="flex items-center gap-2 bg-white text-slate-900 px-4 py-2.5 rounded-full font-bold text-xs shadow-lg hover:scale-105 active:scale-95 transition-all">
              <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
              ดาวน์โหลดรูปภาพ
            </button>
          </div>

          {/* ปุ่มดาวน์โหลดสำหรับอุปกรณ์หน้าจอสัมผัส (มือถือ/แท็บเล็ต) */}
          <button 
            type="button" 
            onClick={handleDownload} 
            title="ดาวน์โหลดรูปภาพ"
            className="sm:hidden absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 text-slate-800 shadow-md border border-slate-200 flex items-center justify-center active:scale-95"
          >
            <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.3" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
          </button>
        </div>

        {tag && <span className="px-3 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold mb-2.5 sm:mb-3 truncate max-w-full">{tag}</span>}
        <h3 className="text-base sm:text-lg font-black text-slate-800 mb-2 leading-snug">{title}</h3>
        <p className="text-xs sm:text-[13px] text-slate-500 font-medium leading-relaxed whitespace-pre-line">{desc}</p>

        {canManage && <ActionButtons onEdit={() => onEdit(item)} onDelete={() => onDelete(item)} positionClass="top-3 right-3 sm:top-4 sm:right-4" />}
      </div>
    </motion.div>
  );
};

// ==========================================
// 📌 Component: ตัวอย่างสี
// ==========================================
const ColorSwatch = ({ item, canManage, onEdit, onDelete }) => {
  const [copied, setCopied] = useState(false);
  const label = item.title;
  const name = item.detail1;
  const hex = item.detail2 || '#000000';
  const rgb = item.detail3;
  const cmyk = item.detail4;

  const copyHex = async () => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { window.prompt('คัดลอกรหัสสี', hex); }
  };

  return (
    <div className="rounded-[1.75rem] sm:rounded-[2rem] bg-white border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_15px_35px_rgba(147,51,234,0.08)] overflow-hidden flex flex-col h-full relative transition-all duration-300">
      <div className="h-24 sm:h-28 flex items-end p-4 relative overflow-hidden shrink-0" style={{ backgroundColor: hex }}>
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
        <span className={`relative z-10 px-3 py-1 rounded-full bg-white/95 text-[11px] font-black text-slate-800 shadow-sm truncate ${canManage ? 'max-w-[calc(100%-4.5rem)]' : 'max-w-full'}`}>
          {label}
        </span>
      </div>
      <div className="p-5 flex flex-col flex-1 relative">
        <p className="text-sm sm:text-base font-black text-slate-800 mb-3">{name}</p>
        <dl className="space-y-1.5 text-xs font-medium text-slate-600 mb-4 flex-1">
          <div className="flex justify-between gap-2"><dt className="text-slate-400">HEX</dt><dd className="font-bold">{hex}</dd></div>
          {rgb && <div className="flex justify-between gap-2"><dt className="text-slate-400">RGB</dt><dd className="font-bold">{rgb}</dd></div>}
          {cmyk && <div className="flex justify-between gap-2"><dt className="text-slate-400">CMYK</dt><dd className="font-bold">{cmyk}</dd></div>}
        </dl>
        <button type="button" onClick={copyHex} className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-slate-800 shadow-sm hover:bg-purple-700 active:scale-[0.98] transition-all mt-auto">
          {copied ? 'คัดลอกสำเร็จแล้ว!' : 'คัดลอกรหัสสี HEX'}
        </button>
      </div>

      {canManage && <ActionButtons onEdit={() => onEdit(item)} onDelete={() => onDelete(item)} positionClass="top-3 right-3" />}
    </div>
  );
};

// ==========================================
// 📌 Component: กล่องข้อมูลสั้น (FactCard)
// ==========================================
const FactCard = ({ item, canManage, onEdit, onDelete }) => {
  const label = item.title;
  const value = item.subtitle;
  
  let rawIcon = item.detail1 || '📌';
  const icon = parseImageUrl(rawIcon, rawIcon);
  const bgImage = parseImageUrl(item.detail2); 
  const tone = item.detail3 || 'from-slate-50 to-white';

  const isImageIcon = typeof icon === 'string' && 
                      (icon.startsWith('http') || 
                       icon.includes('googleusercontent.com') ||
                       /\.(png|jpe?g|gif|svg|webp)$/i.test(icon)
                      );

  return (
    <motion.div whileHover={{ y: -4 }} className={`relative overflow-hidden rounded-[1.75rem] sm:rounded-[2rem] border border-slate-100 p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] bg-gradient-to-br ${tone} flex flex-col h-full group`}>
      {bgImage && (
        <>
          <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110" style={{ backgroundImage: `url(${bgImage})` }}></div>
          <div className="absolute inset-0 bg-black/45 backdrop-blur-[1px] group-hover:bg-black/55 transition-colors duration-300"></div>
        </>
      )}

      {!bgImage && !isImageIcon && (
        <div className="absolute -right-4 -bottom-6 text-7xl sm:text-8xl opacity-10 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-500 pointer-events-none">
          {icon}
        </div>
      )}
      
      <div className={`relative z-10 flex flex-col h-full ${canManage ? 'pr-12' : ''}`}>
        <div className={`${isImageIcon ? 'w-16 h-16 sm:w-20 sm:h-20 rounded-full' : 'w-12 h-12 sm:w-14 sm:h-14 rounded-2xl'} shrink-0 bg-white/95 backdrop-blur-sm shadow-md flex items-center justify-center text-2xl sm:text-3xl mb-4 sm:mb-5 group-hover:-translate-y-1 transition-transform duration-300 overflow-hidden border border-white/60`}>
          {isImageIcon ? <img src={icon} alt={label} className="w-full h-full object-cover" /> : icon}
        </div>
        <div className="flex-1 flex flex-col justify-end">
          <p className={`text-[11px] sm:text-[12px] font-bold mb-1 uppercase tracking-wide ${bgImage ? 'text-white/85' : 'text-slate-500'}`}>{label}</p>
          <p className={`text-lg sm:text-xl lg:text-2xl font-black tracking-tight leading-snug drop-shadow-sm whitespace-pre-line ${bgImage ? 'text-white' : 'text-slate-800'}`}>{value}</p>
        </div>
      </div>

      {canManage && <ActionButtons onEdit={() => onEdit(item)} onDelete={() => onDelete(item)} positionClass="top-3 right-3 sm:top-4 sm:right-4" />}
    </motion.div>
  );
};

// ==========================================
// 📌 Main Component
// ==========================================
export default function Symbols() {
  const { user } = useAuth();
  
  const [items, setItems] = useState([]);
  const [pageInfo, setPageInfo] = useState({}); 
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('sec-university');

  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('card');
  const [editBannerField, setEditBannerField] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [bgUploadFile, setBgUploadFile] = useState(null);

  const canManage = Boolean(
    user && (
      ['admin', 'faculty', 'teacher', 'staff', 'instructor'].includes(String(user.role || user?.user_metadata?.role || '').toLowerCase()) ||
      user.isAdmin === true ||
      String(user.email || '').endsWith('@sci.kmutnb.ac.th') ||
      String(user.email || '').endsWith('@email.kmutnb.ac.th') ||
      String(user.email || '').toLowerCase() === 'bme.kmutnb.th@gmail.com'
    )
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
      const [contentRes, infoRes] = await Promise.all([
        supabase.from('symbols_content').select('*').order('sort_order', { ascending: true }),
        supabase.from('symbols_page_info').select('*').eq('id', 1).single()
      ]);
        
      if (contentRes.error) throw contentRes.error;
      if (contentRes.data) setItems(contentRes.data);
      if (infoRes.data) setPageInfo(infoRes.data);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (categoryOrItem) => {
    setModalType('card');
    setUploadFile(null);
    setBgUploadFile(null);

    if (categoryOrItem === 'pageHeader') {
      setModalType('pageHeader');
      setEditingItem(null);
      setFormData({ ...pageInfo, category: 'pageHeader' });
    } else if (categoryOrItem && typeof categoryOrItem === 'object') {
      setEditingItem(categoryOrItem);
      setFormData(categoryOrItem);
    } else {
      setEditingItem(null);
      setFormData({ ...EMPTY_FORM, category: categoryOrItem });
    }
    setShowModal(true);
  };

  const openBannerModal = (field) => {
    setModalType('banner');
    setEditBannerField(field);
    setFormData({
      title: pageInfo[`${field}_title`] || '',
      subtitle: pageInfo[`${field}_subtitle`] || ''
    });
    setShowModal(true);
  };

  const uploadImageToSupabase = async (file) => {
    if (!file) return null;
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.floor(Math.random() * 1000)}.${fileExt}`;
    const { error: uploadError } = await supabase.storage.from('Symbols').upload(fileName, file);
    if (uploadError) throw uploadError;
    return fileName; 
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canManage) return;

    try {
      setSubmitting(true);
      
      if (modalType === 'pageHeader') {
        const payload = {
          id: 1,
          header_title: formData.header_title || pageInfo.header_title,
          header_subtitle: formData.header_subtitle || pageInfo.header_subtitle,
        };
        const { data, error } = await supabase.from('symbols_page_info').upsert(payload, { onConflict: 'id' }).select();
        if (error) throw error;
        if (data && data.length > 0) setPageInfo(data[0]);
      } 
      else if (modalType === 'banner') {
        const payload = {
          id: 1,
          [`${editBannerField}_title`]: formData.title,
          [`${editBannerField}_subtitle`]: formData.subtitle
        };
        const { data, error } = await supabase.from('symbols_page_info').upsert(payload, { onConflict: 'id' }).select();
        if (error) throw error;
        if (data && data.length > 0) setPageInfo(data[0]);
      } 
      else {
        let finalDetail1 = formData.detail1; 
        let finalDetail2 = formData.detail2; 
        let finalDetail3 = formData.detail3; 

        if (formData.sub_category === 'symbol') {
          if (uploadFile) {
            const uploadedName = await uploadImageToSupabase(uploadFile);
            if (uploadedName) finalDetail3 = uploadedName; 
          }
        } else if (formData.sub_category === 'fact') {
          if (uploadFile) {
            const uploadedName = await uploadImageToSupabase(uploadFile);
            if (uploadedName) finalDetail1 = uploadedName; 
          }
          if (bgUploadFile) {
            const uploadedName = await uploadImageToSupabase(bgUploadFile);
            if (uploadedName) finalDetail2 = uploadedName; 
          }
        }

        const payload = {
          category: formData.category,
          sub_category: formData.sub_category,
          title: formData.title,
          subtitle: formData.subtitle,
          detail1: finalDetail1,
          detail2: finalDetail2,
          detail3: finalDetail3,
          detail4: formData.detail4,
          sort_order: Number(formData.sort_order)
        };

        if (editingItem && editingItem.id) {
          const { error } = await supabase.from('symbols_content').update(payload).eq('id', editingItem.id);
          if (error) throw error;
        } else {
          const { error } = await supabase.from('symbols_content').insert([payload]);
          if (error) throw error;
        }
      }

      setShowModal(false);
      await fetchData();
      
    } catch (err) {
      console.error(err);
      alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล: ' + (err.message || 'กรุณาตรวจสอบสิทธิ์ RLS'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item) => {
    if (!canManage || !window.confirm(`ยืนยันการลบ: ${item.title}?`)) return;
    try {
      const { error } = await supabase.from('symbols_content').delete().eq('id', item.id);
      if (error) throw error;
      await fetchData();
    } catch (err) {
      alert('ไม่สามารถลบได้: ' + err.message);
    }
  };

  const getSectionData = (category) => ({
    symbols: items.filter(i => String(i.category || '').trim().toLowerCase() === category && String(i.sub_category || '').trim().toLowerCase() === 'symbol'),
    colors: items.filter(i => String(i.category || '').trim().toLowerCase() === category && String(i.sub_category || '').trim().toLowerCase() === 'color'),
    facts: items.filter(i => String(i.category || '').trim().toLowerCase() === category && String(i.sub_category || '').trim().toLowerCase() === 'fact'),
  });

  const sections = [
    { key: 'university', sectionId: 'sec-university', field: 'sec_uni', title: pageInfo.sec_uni_title || 'สัญลักษณ์ระดับมหาวิทยาลัย', subtitle: pageInfo.sec_uni_subtitle, banner: 'website' },
    { key: 'faculty', sectionId: 'sec-faculty', field: 'sec_fac', title: pageInfo.sec_fac_title || 'สัญลักษณ์ระดับคณะ', subtitle: pageInfo.sec_fac_subtitle, banner: 'calendar' },
    { key: 'department', sectionId: 'sec-department', field: 'sec_dept', title: pageInfo.sec_dept_title || 'สัญลักษณ์ระดับภาควิชา', subtitle: pageInfo.sec_dept_subtitle, banner: 'exam' },
    { key: 'bme', sectionId: 'sec-bme', field: 'sec_bme', title: pageInfo.sec_bme_title || 'สัญลักษณ์ระดับสาขาวิชา', subtitle: pageInfo.sec_bme_subtitle, banner: 'scholarship' }
  ];

  return (
    <div className="relative font-sans text-slate-900 bg-[#fdfcff] min-h-screen pt-2 sm:pt-4 pb-24 md:pb-32 overflow-x-hidden">
      <AuroraBackground />
      <div className="relative z-10 w-full px-3 sm:px-4 md:px-6">
        <div className="max-w-[1250px] mx-auto flex flex-col gap-6 sm:gap-8 md:gap-10">

          {/* 🌟 หัวเว็บ (กระชับพื้นที่ว่างด้านบน + Quick Jump Navigation) */}
          <FadeInSection delay="0.1s">
            <div className="relative text-center max-w-4xl mx-auto pt-0 pb-1 px-2">
              {canManage && (
                <div className="flex justify-center mb-2">
                  <button 
                    type="button"
                    onClick={() => openModal('pageHeader')} 
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white/90 hover:bg-purple-50 text-slate-700 hover:text-purple-700 border border-slate-200 rounded-full text-xs font-bold shadow-sm transition-all active:scale-95"
                  >
                    <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                    แก้ไขส่วนหัวหน้าเว็บ
                  </button>
                </div>
              )}
              
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold mb-2.5 sm:mb-3 tracking-tight leading-[1.2] text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-purple-800 to-rose-600 drop-shadow-sm">
                {pageInfo.header_title || 'สัญลักษณ์และแบรนด์'}
              </h1>
              <p className="font-medium text-slate-600 text-base sm:text-lg md:text-xl leading-relaxed mx-auto max-w-2xl whitespace-pre-line">
                {pageInfo.header_subtitle || 'ตรา สี และสัญลักษณ์ประจำมหาวิทยาลัย คณะ ภาควิชา และสาขาวิชาวิศวกรรมชีวการแพทย์'}
              </p>

              {/* ⚡ แถบปุ่มลัดข้ามหมวดหมู่ (Quick Jump Navigation) */}
              <div className="mt-4 sm:mt-5 flex justify-center">
                <style>{`
                  .no-scrollbar::-webkit-scrollbar { display: none; }
                  .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
                `}</style>
                <nav 
                  aria-label="ทางลัดข้ามหมวดหมู่"
                  className="inline-flex items-center gap-1.5 sm:gap-2 p-1.5 sm:p-2 bg-white/90 backdrop-blur-xl border border-slate-100/90 rounded-full shadow-[0_8px_30px_rgba(147,51,234,0.06)] max-w-full overflow-x-auto no-scrollbar"
                >
                  {QUICK_JUMP_ITEMS.map((nav) => {
                    const isActive = activeSection === nav.id;
                    return (
                      <button
                        key={nav.id}
                        type="button"
                        onClick={() => handleQuickJump(nav.id)}
                        className={`px-4 py-2 sm:px-5 sm:py-2 rounded-full text-xs sm:text-[13px] font-extrabold whitespace-nowrap transition-all duration-300 shrink-0 ${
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

          {/* 🌟 ส่วนแสดงผลหมวดหมู่ */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="rounded-[1.75rem] bg-white/75 border border-slate-100 p-6 h-80 animate-pulse flex flex-col">
                  <div className="w-full h-40 bg-slate-200 rounded-2xl mb-4"></div>
                  <div className="h-4 bg-slate-200 rounded w-1/3 mx-auto mb-3"></div>
                  <div className="h-5 bg-slate-200 rounded w-3/4 mx-auto mb-2"></div>
                  <div className="h-4 bg-slate-200 rounded w-2/3 mx-auto"></div>
                </div>
              ))}
            </div>
          ) : (
            sections.map((sec, sIdx) => {
              const data = getSectionData(sec.key);
              const gridCols = sec.key === 'bme'
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

              return (
                <section key={sec.key} id={sec.sectionId} className="scroll-mt-24">
                  <FadeInSection delay={`${Math.min(sIdx * 0.1, 0.3)}s`}>
                    <div className={`p-5 sm:p-8 md:p-10 ${bentoGlass}`}>
                      
                      {canManage && (
                        <SectionAdminToolbar 
                          onEditBanner={() => openBannerModal(sec.field)} 
                          onAddItem={() => openModal(sec.key)} 
                          addLabel="เพิ่มข้อมูลการ์ด" 
                        />
                      )}

                      {/* ส่วนหัวแต่ละ Section */}
                      <div className="flex flex-col items-center mb-6 sm:mb-8">
                        <SectionBanner text={sec.title} variant={sec.banner} />
                        {sec.subtitle && (
                          <p className="text-slate-500 font-medium text-xs sm:text-sm text-center -mt-4 md:-mt-8 mb-2 whitespace-pre-line">
                            {sec.subtitle}
                          </p>
                        )}
                      </div>

                      <div className={`grid ${gridCols} gap-5 sm:gap-6 items-stretch`}>
                        {data.symbols.map(item => <SymbolCard key={item.id} item={item} canManage={canManage} onEdit={openModal} onDelete={handleDelete} />)}
                        {data.colors.map(item => <ColorSwatch key={item.id} item={item} canManage={canManage} onEdit={openModal} onDelete={handleDelete} />)}
                        {data.facts.map(item => <FactCard key={item.id} item={item} canManage={canManage} onEdit={openModal} onDelete={handleDelete} />)}
                      </div>
                      
                      {data.symbols.length === 0 && data.colors.length === 0 && data.facts.length === 0 && (
                        <p className="text-center text-slate-400 py-10 text-sm font-medium">ยังไม่มีข้อมูลในการ์ดหมวดหมู่นี้</p>
                      )}
                    </div>
                  </FadeInSection>
                </section>
              );
            })
          )}
        </div>
      </div>

      {/* 🔒 Modal Form สำหรับจัดการข้อมูล */}
      <AnimatePresence>
        {canManage && showModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
            
            <motion.form onSubmit={handleSave} initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="relative z-10 bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[1.75rem] sm:rounded-[2rem] p-5 sm:p-6 md:p-8 shadow-2xl border border-slate-100">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3 sm:pb-4 mb-4 gap-2">
                <h3 className="text-base sm:text-xl font-extrabold text-slate-900">
                  {modalType === 'pageHeader' ? '✏️ แก้ไขข้อมูลส่วนหัวเว็บ' : 
                   modalType === 'banner' ? '✏️ แก้ไขแบนเนอร์' :
                   (editingItem ? '✏️ แก้ไขข้อมูลการ์ด' : '✨ เพิ่มข้อมูลการ์ดใหม่')}
                </h3>
                <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg bg-slate-50 hover:bg-slate-100 w-8 h-8 rounded-full flex items-center justify-center transition-colors shrink-0">✕</button>
              </div>

              <div className="space-y-4">
                
                {/* ฟอร์มสำหรับ หัวเว็บ */}
                {modalType === 'pageHeader' ? (
                  <>
                    <div>
                      <label className="text-xs font-bold text-slate-600">หัวข้อหน้าเว็บ</label>
                      <input className="w-full mt-1 p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500" value={formData.header_title || ''} onChange={e => setFormData({...formData, header_title: e.target.value})} />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600">คำอธิบายใต้หัวข้อ</label>
                      <textarea rows="3" className="w-full mt-1 p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm whitespace-pre-line focus:outline-none focus:border-purple-500" value={formData.header_subtitle || ''} onChange={e => setFormData({...formData, header_subtitle: e.target.value})} />
                    </div>
                  </>
                ) : 
                /* ฟอร์มสำหรับ แก้ไขแบนเนอร์ */
                modalType === 'banner' ? (
                  <>
                    <div>
                      <label className="text-xs font-bold text-slate-600 mb-1 block">ชื่อแบนเนอร์</label>
                      <input type="text" value={formData.title || ''} onChange={(e) => setFormData({...formData, title: e.target.value})} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600 mb-1 block">คำอธิบายแบนเนอร์</label>
                      <textarea rows="3" value={formData.subtitle || ''} onChange={(e) => setFormData({...formData, subtitle: e.target.value})} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm whitespace-pre-line"></textarea>
                    </div>
                  </>
                ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-600">ลำดับการแสดงผล</label>
                      <input type="number" required className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl bg-slate-50 text-sm focus:outline-none focus:border-purple-500" value={formData.sort_order} onChange={e => setFormData({...formData, sort_order: e.target.value})} />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600">หมวดหมู่ระดับ</label>
                      <select className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl bg-slate-50 text-sm focus:outline-none focus:border-purple-500" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                        <option value="university">มหาวิทยาลัย</option>
                        <option value="faculty">คณะ</option>
                        <option value="department">ภาควิชา</option>
                        <option value="bme">สาขาวิชา (BME)</option>
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-xs font-bold text-slate-600">ประเภทของการ์ด</label>
                    <select className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl bg-slate-50 text-sm focus:outline-none focus:border-purple-500" value={formData.sub_category} onChange={e => setFormData({...formData, sub_category: e.target.value})}>
                      <option value="symbol">ตราสัญลักษณ์ (Symbol)</option>
                      <option value="color">สีประจำหน่วยงาน (Color)</option>
                      <option value="fact">ข้อมูลสั้น/ตัวเลขสำคัญ (Fact)</option>
                    </select>
                  </div>

                  {formData.sub_category === 'symbol' && (
                    <>
                      <div><label className="text-xs font-bold text-slate-600">ชื่อตรา (Title)</label><input required className="w-full mt-1 p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} /></div>
                      <div><label className="text-xs font-bold text-slate-600">ป้ายกำกับสั้นๆ (Tag)</label><input className="w-full mt-1 p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={formData.subtitle} onChange={e => setFormData({...formData, subtitle: e.target.value})} /></div>
                      <div><label className="text-xs font-bold text-slate-600">คำอธิบาย (Description)</label><textarea rows="3" className="w-full mt-1 p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm whitespace-pre-line" value={formData.detail1} onChange={e => setFormData({...formData, detail1: e.target.value})} /></div>
                      <div><label className="text-xs font-bold text-slate-600">รหัสสีของแถบ (HEX) เช่น #AC3520</label><input className="w-full mt-1 p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={formData.detail2} onChange={e => setFormData({...formData, detail2: e.target.value})} /></div>
                      
                      <div className="p-3.5 sm:p-4 bg-purple-50 rounded-xl border border-purple-100">
                        <div className="flex flex-wrap justify-between items-center gap-1.5 mb-2">
                          <label className="text-xs font-bold text-purple-900">อัปโหลดรูปภาพโลโก้ใหม่</label>
                          <span className="bg-white px-2 py-0.5 rounded shadow-sm border font-medium text-[10px] text-slate-600">แนะนำ 1:1 โปร่งใส (400x400 px)</span>
                        </div>
                        <input type="file" accept="image/*" className="w-full text-xs cursor-pointer file:mr-3 file:py-2 file:px-3.5 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700" onChange={e => setUploadFile(e.target.files[0])} />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-600">หรือระบุชื่อไฟล์ (เช่น bme_Logo.png) / URL โดยตรง</label>
                        <input className="w-full mt-1 p-2.5 sm:p-3 border border-slate-200 rounded-xl text-xs" value={formData.detail3} onChange={e => setFormData({...formData, detail3: e.target.value})} placeholder="bme_Logo.png หรือ https://..." />
                      </div>
                    </>
                  )}

                  {formData.sub_category === 'color' && (
                    <>
                      <div><label className="text-xs font-bold text-slate-600">หัวข้อ (เช่น สีประจำมหาวิทยาลัย)</label><input required className="w-full mt-1 p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} /></div>
                      <div><label className="text-xs font-bold text-slate-600">ชื่อสี (เช่น สีแดงหมากสุก)</label><input required className="w-full mt-1 p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={formData.detail1} onChange={e => setFormData({...formData, detail1: e.target.value})} /></div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div><label className="text-xs font-bold text-slate-600">HEX Code (เช่น #AC3520)</label><input required className="w-full mt-1 p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={formData.detail2} onChange={e => setFormData({...formData, detail2: e.target.value})} /></div>
                        <div><label className="text-xs font-bold text-slate-600">RGB (เช่น 172, 53, 32)</label><input className="w-full mt-1 p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={formData.detail3} onChange={e => setFormData({...formData, detail3: e.target.value})} /></div>
                      </div>
                      <div><label className="text-xs font-bold text-slate-600">CMYK (ถ้ามี)</label><input className="w-full mt-1 p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={formData.detail4 || ''} onChange={e => setFormData({...formData, detail4: e.target.value})} /></div>
                    </>
                  )}

                  {formData.sub_category === 'fact' && (
                    <>
                      <div><label className="text-xs font-bold text-slate-600">หัวข้อ (เช่น วันสถาปนา)</label><input required className="w-full mt-1 p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} /></div>
                      <div><label className="text-xs font-bold text-slate-600">ข้อความ/วันที่ (เช่น 19 กุมภาพันธ์...)</label><input required className="w-full mt-1 p-2.5 sm:p-3 border border-slate-200 rounded-xl text-sm" value={formData.subtitle} onChange={e => setFormData({...formData, subtitle: e.target.value})} /></div>
                      <div className="p-3.5 sm:p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                        <div>
                          <div className="flex flex-wrap justify-between items-center gap-1.5 mb-2">
                            <label className="text-xs font-bold text-slate-700">อัปโหลดรูปไอคอน</label>
                            <span className="bg-white px-2 py-0.5 rounded shadow-sm border font-medium text-[10px] text-slate-600">แนะนำ 1:1 โปร่งใส</span>
                          </div>
                          <input type="file" accept="image/*" className="w-full text-xs" onChange={e => setUploadFile(e.target.files[0])} />
                        </div>
                        <div><label className="text-xs font-bold text-slate-600">หรือ ชื่อไฟล์ไอคอน/สัญลักษณ์</label><input className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl bg-white text-sm" value={formData.detail1} onChange={e => setFormData({...formData, detail1: e.target.value})} /></div>
                      </div>
                      <div className="p-3.5 sm:p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                        <div>
                          <div className="flex flex-wrap justify-between items-center gap-1.5 mb-2">
                            <label className="text-xs font-bold text-slate-700">อัปโหลดรูปพื้นหลัง</label>
                            <span className="bg-white px-2 py-0.5 rounded shadow-sm border font-medium text-[10px] text-slate-600">แนะนำ 16:9 (800x450 px)</span>
                          </div>
                          <input type="file" accept="image/*" className="w-full text-xs" onChange={e => setBgUploadFile(e.target.files[0])} />
                        </div>
                        <div><label className="text-xs font-bold text-slate-600">หรือ ชื่อไฟล์พื้นหลัง/URL</label><input className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl bg-white text-xs" value={formData.detail2} onChange={e => setFormData({...formData, detail2: e.target.value})} /></div>
                      </div>
                    </>
                  )}
                </>
                )}

              </div>

              <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors">ยกเลิก</button>
                <button type="submit" disabled={submitting} className="px-5 sm:px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-slate-900 hover:bg-purple-700 disabled:opacity-50 transition-colors shadow-md">
                  {submitting ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}