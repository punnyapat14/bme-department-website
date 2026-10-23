import React, { useEffect, useRef, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { AuroraBackground, SectionBanner, CloudLoader } from '../../components/ThemeElements';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabaseClient';

// ==========================================
// 📌 1. UI Micro-Components
// ==========================================
const FadeInSection = ({ children, delay = "0s", className = "" }) => {
  const [isVisible, setVisible] = useState(false);
  const domRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setVisible(true); });
    }, { threshold: 0.15 });
    if (domRef.current) observer.observe(domRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={domRef} className={`transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'} ${className}`} style={{ transitionDelay: delay }}>
      {children}
    </div>
  );
};

const EditButton = ({ onClick, className = "" }) => (
  <button type="button" onClick={onClick} className={`absolute z-30 p-2 bg-[#3b82f6] text-white rounded-lg shadow-sm hover:bg-blue-600 transition-all active:scale-95 ${className}`} title="แก้ไขข้อมูล">
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
  </button>
);

const BannerEditButton = ({ onClick, className = "" }) => (
  <button type="button" onClick={onClick} className={`flex-shrink-0 z-30 p-2.5 bg-white border border-slate-200 text-slate-500 rounded-xl shadow-sm hover:bg-purple-50 hover:text-purple-600 transition-all active:scale-95 ${className}`} title="แก้ไขข้อความป้ายแบนเนอร์">
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
  </button>
);

const ActionButtons = ({ onEdit, onDelete, className = "" }) => (
  <div className={`absolute flex gap-1.5 z-20 ${className}`}>
    <button type="button" onClick={onEdit} className="p-1.5 bg-[#3b82f6] text-white rounded-lg shadow-sm hover:bg-blue-600 active:scale-95 transition-all" title="แก้ไข">
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
    </button>
    <button type="button" onClick={onDelete} className="p-1.5 bg-[#ff4757] text-white rounded-lg shadow-sm hover:bg-rose-600 active:scale-95 transition-all" title="ลบ">
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
    </button>
  </div>
);

// 📌 Helper: แปลงลิงก์ Google Drive
const formatImageUrl = (url) => {
  if (!url) return '';
  const trimmed = String(url).trim();
  const driveMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/) || trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1000`;
  return trimmed;
};

const EMPTY_MESSAGE_FORM = { id: '', name: '', role: '', message: '', image_url: '', is_visible: true };

// ==========================================
// 📌 2. Main Component
// ==========================================
export default function AlumniRelations() {
  const { user } = useAuth();
  
  // 🔒 เช็คสิทธิ์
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
      email.endsWith('@sci.kmutnb.ac.th') || email.endsWith('@email.kmutnb.ac.th') || email === 'bme.kmutnb.th@gmail.com'
    );
  }, [user]);

  const isAlumni = useMemo(() => {
    if (!user) return false;
    const role = String(user.role || '').toLowerCase();
    const metaRole = String(user.user_metadata?.role || '').toLowerCase();
    return role === 'alumni' || metaRole === 'alumni';
  }, [user]);

  // 📦 State ข้อมูล
  const [settings, setSettings] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  // ⚙️ State จัดการ Modal
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(''); 
  const [editingItem, setEditingItem] = useState(null);
  const [editBannerField, setEditBannerField] = useState(''); 
  const [editingIndex, setEditingIndex] = useState(-1);
  const [formData, setFormData] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // 📝 State ฟอร์มศิษย์เก่าฝากข้อความ
  const [inlineMsg, setInlineMsg] = useState('');
  const [inlineName, setInlineName] = useState(user?.user_metadata?.displayName || user?.user_metadata?.name || user?.email || '');
  const [inlineRole, setInlineRole] = useState('');
  const [inlineImage, setInlineImage] = useState('');
  const [isInlineSubmitting, setIsInlineSubmitting] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (user) fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: settingsData } = await supabase.from('alumni_relations_settings').select('*').eq('id', 1).single();
      const { data: msgData } = await supabase.from('alumni_messages').select('*').order('created_at', { ascending: false });
      
      if (settingsData) setSettings(settingsData);
      if (msgData) setMessages(msgData);
    } catch (err) {
      console.error('Fetch data error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#fdfcff] flex items-center justify-center p-6 relative">
        <AuroraBackground />
        <div className="relative z-10 text-center bg-white/80 backdrop-blur-md p-10 rounded-3xl shadow-xl border border-slate-100 max-w-md w-full">
          <div className="w-20 h-20 bg-rose-100 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
          </div>
          <h2 className="text-2xl font-black text-slate-800 mb-3">เฉพาะสมาชิกเท่านั้น</h2>
          <p className="text-slate-600 font-medium mb-8 leading-relaxed">กรุณาล็อกอินเข้าสู่ระบบ<br/>เพื่อเข้าถึงเครือข่ายศิษย์เก่า BME</p>
          <Link to="/login" className="block w-full py-3.5 rounded-full font-bold text-white bg-slate-900 hover:bg-purple-700 transition-colors shadow-md">ไปที่หน้าล็อกอิน</Link>
        </div>
      </div>
    );
  }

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
      setFormData({ page_title: settings.page_title, page_subtitle: settings.page_subtitle });
    } else if (type === 'event') {
      setFormData({
        event_title: settings.event_title,
        event_highlight_text: settings.event_highlight_text,
        event_badge: settings.event_badge,
        event_description: settings.event_description,
        event_date: settings.event_date,
        event_location: settings.event_location,
        event_image_url: settings.event_image_url,
        event_register_url: settings.event_register_url,
        event_gallery_url: settings.event_gallery_url,
      });
    } else if (type === 'message') {
      setFormData(item || EMPTY_MESSAGE_FORM);
    }
    setShowModal(true);
  };

  const openServiceModal = (srv = null, index = -1) => {
    setModalType('service');
    setEditingIndex(index);
    setFormData(srv || { title: '', desc: '', icon_type: 'purple', action_text: '', url: '' });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canManage) return;
    setSubmitting(true);

    try {
      if (modalType === 'banner') {
        await supabase.from('alumni_relations_settings').update({
          [`${editBannerField}_title`]: formData[`${editBannerField}_title`],
          [`${editBannerField}_subtitle`]: formData[`${editBannerField}_subtitle`]
        }).eq('id', 1);
      } 
      else if (['header', 'event'].includes(modalType)) {
        await supabase.from('alumni_relations_settings').update(formData).eq('id', 1);
      } 
      else if (modalType === 'service') {
        const newServices = [...(settings.services || [])];
        if (editingIndex >= 0) newServices[editingIndex] = formData;
        else newServices.push(formData);
        await supabase.from('alumni_relations_settings').update({ services: newServices }).eq('id', 1);
      } 
      else if (modalType === 'message') {
        if (editingItem && editingItem.id) {
          await supabase.from('alumni_messages').update(formData).eq('id', editingItem.id);
        } else {
          await supabase.from('alumni_messages').insert([formData]);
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

  const handleInlineSubmit = async (e) => {
    e.preventDefault();
    if (!inlineName || !inlineMsg) return alert('กรุณากรอกชื่อและข้อความ');
    setIsInlineSubmitting(true);
    try {
      await supabase.from('alumni_messages').insert([{ name: inlineName, role: inlineRole, message: inlineMsg, image_url: inlineImage, is_visible: true }]);
      setInlineMsg(''); setInlineRole(''); setInlineImage('');
      alert('ฝากข้อความสำเร็จ!');
      fetchData();
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการส่งข้อความ');
    } finally {
      setIsInlineSubmitting(false);
    }
  };

  const bentoGlass = "rounded-[2.5rem] bg-white/85 backdrop-blur-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-slate-50 relative overflow-hidden";
  const inputClass = 'w-full px-4 py-3 rounded-xl bg-white border border-slate-200 focus:outline-none focus:border-purple-400 focus:ring-2 font-medium text-slate-900 text-sm';
  const labelClass = 'text-xs font-semibold text-slate-500 mb-1 block';

  if (loading || !settings) return <div className="min-h-screen pt-32 text-center text-slate-500 font-bold">กำลังโหลดข้อมูล...</div>;
  const visibleMessages = messages.filter(m => canManage || m.is_visible);

  return (
    <div className="relative font-sans text-slate-900 bg-[#fdfcff] min-h-screen pt-16 pb-32">
      <AuroraBackground />

      <div className="relative z-10 max-w-[1250px] mx-auto px-4 md:px-6 pt-2">

        {/* ---------------- 📌 1. Header Section ---------------- */}
        <FadeInSection delay="0.1s">
          <div className="text-center max-w-4xl mx-auto pt-2 pb-10 relative">
            {canManage && <EditButton onClick={() => openModal('header')} className="top-2 right-2 md:-right-8" />}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight leading-[1.2] text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-purple-800 to-rose-600 drop-shadow-sm pr-10">
              {settings.page_title}
            </h1>
            <p className="font-medium text-slate-600 text-lg md:text-xl leading-relaxed mx-auto max-w-2xl whitespace-pre-line">
              {settings.page_subtitle}
            </p>
          </div>
        </FadeInSection>

        {/* ---------------- 📌 2. ไฮไลท์กิจกรรม (Highlight Event) ---------------- */}
        {settings.event_title && settings.event_title.trim() !== '' && (
          <FadeInSection delay="0.2s">
            <div className={`p-6 md:p-10 mb-12 relative ${bentoGlass}`}>
              
              {/* แบนเนอร์กิจกรรม (แยกปุ่มแก้ไขแบนเนอร์) */}
              <div className="relative w-full mb-8 flex justify-center items-center">
                <div>
                  <SectionBanner text={settings.banner_event_title || "กิจกรรมสานสัมพันธ์"} variant="social" />
                  {settings.banner_event_subtitle && <p className="text-slate-500 font-medium text-sm text-center -mt-4 mb-4">{settings.banner_event_subtitle}</p>}
                </div>
                {canManage && <BannerEditButton onClick={() => openBannerModal('banner_event')} className="absolute right-0" />}
              </div>

              {/* การ์ดรายละเอียดกิจกรรมไฮไลท์ */}
              <div className="flex flex-col lg:flex-row bg-slate-900 rounded-[2rem] overflow-hidden shadow-xl border border-slate-800 relative group">
                {canManage && <EditButton onClick={() => openModal('event')} className="top-4 right-4 z-40" />}
                
                <div className="w-full lg:w-1/2 h-64 lg:h-auto relative overflow-hidden bg-slate-800">
                  <img src={formatImageUrl(settings.event_image_url)} alt="Event" className="w-full h-full object-cover transition-transform duration-700 hover:scale-105 opacity-80" />
                  <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-slate-900 via-slate-900/60 to-transparent"></div>
                  {settings.event_badge && (
                    <div className="absolute top-6 left-6 bg-rose-500 text-white px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase shadow-md">
                      {settings.event_badge}
                    </div>
                  )}
                </div>

                <div className="w-full lg:w-1/2 p-8 md:p-12 flex flex-col justify-center relative z-10">
                  <h3 className="text-3xl md:text-4xl font-black text-white mb-2 leading-tight pr-10">
                    {settings.event_title}<br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-purple-400">{settings.event_highlight_text}</span>
                  </h3>
                  <p className="text-slate-300 font-medium mb-6 mt-4 leading-relaxed text-sm md:text-base whitespace-pre-line">
                    {settings.event_description}
                  </p>

                  <div className="space-y-3 mb-8">
                    {settings.event_date && (
                      <div className="flex items-center text-slate-200 text-sm font-medium">
                        <svg className="w-5 h-5 mr-3 text-rose-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                        {settings.event_date}
                      </div>
                    )}
                    {settings.event_location && (
                      <div className="flex items-center text-slate-200 text-sm font-medium">
                        <svg className="w-5 h-5 mr-3 text-purple-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                        {settings.event_location}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 mt-auto">
                    {settings.event_register_url && (
                      settings.event_register_url.startsWith('/') ? (
                        <Link to={settings.event_register_url} className="bg-gradient-to-r from-rose-500 to-purple-600 hover:from-rose-600 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all text-center text-sm flex-1 hover:-translate-y-0.5">ลงทะเบียน</Link>
                      ) : (
                        <a href={settings.event_register_url} target="_blank" rel="noreferrer" className="bg-gradient-to-r from-rose-500 to-purple-600 hover:from-rose-600 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all text-center text-sm flex-1 hover:-translate-y-0.5">ลงทะเบียน</a>
                      )
                    )}
                    {settings.event_gallery_url && (
                      <a href={settings.event_gallery_url} target="_blank" rel="noreferrer" className="bg-white/10 hover:bg-white/20 text-white font-bold py-3 px-6 rounded-xl transition-all text-center text-sm backdrop-blur-md flex-1">ดูภาพบรรยากาศ</a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </FadeInSection>
        )}

        {/* ---------------- 📌 3. บริการและเครือข่ายศิษย์เก่า (Services) ---------------- */}
        <FadeInSection delay="0.3s">
          <div className="mb-12 relative">
            
            {/* ปุ่มเพิ่มข้อมูลส่วนหัว */}
            <div className="relative w-full mb-8 flex justify-center items-center flex-col">
              {canManage && (
                <button onClick={() => openServiceModal()} className="px-6 py-3 bg-[#0f172a] text-white rounded-full text-sm font-bold shadow-md hover:bg-slate-800 flex items-center gap-2 mb-2 transition-all">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                  เพิ่มข้อมูล (การ์ดใหม่)
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(settings.services || []).map((srv, idx) => {
                const colors = { purple: 'bg-purple-100 text-purple-600', emerald: 'bg-emerald-100 text-emerald-600', amber: 'bg-amber-100 text-amber-600', sky: 'bg-sky-100 text-sky-600' };
                const textColors = { purple: 'text-purple-600', emerald: 'text-emerald-600', amber: 'text-amber-600', sky: 'text-sky-600' };
                const isInternalLink = srv.url && srv.url.startsWith('/');
                const CardContent = (
                  <>
                    {canManage && <ActionButtons onEdit={(e) => { e.preventDefault(); openServiceModal(srv, idx); }} onDelete={(e) => { e.preventDefault(); deleteService(idx); }} className="top-4 right-4 z-20" />}
                    
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform relative z-10 ${colors[srv.icon_type] || colors.purple}`}>
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fillOpacity="0.3"/><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                    </div>
                    <h3 className="text-xl font-extrabold text-slate-800 mb-2 relative z-10 pr-16">{srv.title}</h3>
                    <p className="text-sm text-slate-500 font-medium mb-6 relative z-10">{srv.desc}</p>
                    <div className={`${textColors[srv.icon_type] || textColors.purple} font-bold text-sm flex items-center gap-1 group-hover:gap-2 transition-all mt-auto relative z-10`}>
                      {srv.action_text} <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                    </div>
                  </>
                );

                return isInternalLink ? (
                  <Link key={idx} to={srv.url} className={`p-8 rounded-[2.5rem] bg-white/85 backdrop-blur-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-slate-50 hover:-translate-y-1 hover:shadow-lg transition-all flex flex-col justify-between block relative group overflow-hidden`}>{CardContent}</Link>
                ) : (
                  <a key={idx} href={srv.url} target="_blank" rel="noreferrer" className={`p-8 rounded-[2.5rem] bg-white/85 backdrop-blur-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-slate-50 hover:-translate-y-1 hover:shadow-lg transition-all flex flex-col justify-between block relative group overflow-hidden`}>{CardContent}</a>
                );
              })}
            </div>
          </div>
        </FadeInSection>

        {/* ---------------- 📌 4. จากพี่สู่น้อง (Messages to Juniors) ---------------- */}
        <FadeInSection delay="0.4s">
          <div className={`p-6 md:p-10 mb-12 ${bentoGlass} border border-slate-50 relative`}>
            
            <div className="relative w-full mb-8 flex justify-center items-center flex-col md:flex-row">
              <div className="flex-1 flex justify-center w-full relative">
                <div className="text-center">
                  <SectionBanner text={settings.banner_message_title || "ฝากข้อความถึงรุ่นน้อง"} variant="scholarship" />
                  {settings.banner_message_subtitle && <p className="text-slate-500 font-medium text-sm text-center -mt-4 mb-4">{settings.banner_message_subtitle}</p>}
                </div>
                {canManage && <BannerEditButton onClick={() => openBannerModal('banner_message')} className="absolute right-0" />}
              </div>
            </div>

            {canManage && (
              <div className="flex justify-center mb-10">
                <button onClick={() => { setEditingMsgId(null); setMsgForm(EMPTY_MESSAGE_FORM); openModal('message'); }} className="px-6 py-3 bg-[#0f172a] text-white rounded-full text-sm font-bold shadow-md hover:bg-slate-800 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                  เพิ่มข้อความใหม่
                </button>
              </div>
            )}

            {isAlumni && (
              <div className="mb-10 p-6 md:p-8 bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100 rounded-[2rem] shadow-sm">
                <h3 className="font-bold text-amber-800 text-lg mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                  พื้นที่สำหรับศิษย์เก่า: ฝากข้อความทักทาย หรือให้กำลังใจรุ่นน้อง
                </h3>
                <form onSubmit={handleInlineSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="text-xs font-bold text-amber-700 mb-1 block">ชื่อของคุณ / รุ่นพี่</label><input required value={inlineName} onChange={e => setInlineName(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm" /></div>
                    <div><label className="text-xs font-bold text-amber-700 mb-1 block">ตำแหน่งงาน</label><input value={inlineRole} onChange={e => setInlineRole(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm" /></div>
                  </div>
                  <div><label className="text-xs font-bold text-amber-700 mb-1 block">ข้อความ *</label><textarea required rows={3} value={inlineMsg} onChange={e => setInlineMsg(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm resize-none" /></div>
                  <div><label className="text-xs font-bold text-amber-700 mb-1 block">ลิงก์รูปโปรไฟล์</label><input value={inlineImage} onChange={e => setInlineImage(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm" /></div>
                  <div className="flex justify-end"><button type="submit" disabled={isInlineSubmitting} className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 px-8 rounded-full text-sm transition-all shadow-md">{isInlineSubmitting ? 'กำลังส่ง...' : 'ส่งข้อความ'}</button></div>
                </form>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {visibleMessages.length === 0 ? (
                <p className="col-span-3 text-center text-slate-400 py-10 font-medium">ยังไม่มีข้อความ</p>
              ) : visibleMessages.map((msg) => (
                <div key={msg.id} className={`bg-white rounded-3xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 flex flex-col relative group hover:-translate-y-1 transition-transform ${!msg.is_visible ? 'opacity-50' : ''}`}>
                  <svg className="absolute top-6 right-6 w-12 h-12 text-amber-100 opacity-60" fill="currentColor" viewBox="0 0 24 24"><path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" /></svg>
                  
                  {canManage && <ActionButtons onEdit={() => openModal('message', msg)} onDelete={() => deleteMessage(msg.id, msg.name)} className="top-4 right-4 z-20" />}

                  <p className="text-slate-600 font-medium leading-relaxed mb-8 mt-4 relative z-10 italic whitespace-pre-line">"{msg.message}"</p>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-auto border-t border-slate-100 pt-5 relative z-10">
                    <div className="flex items-center gap-3">
                      <img src={formatImageUrl(msg.image_url) || "https://placehold.co/100x100?text=BME"} alt={msg.name} className="w-11 h-11 rounded-full object-cover border-2 border-amber-100 bg-slate-50" />
                      <div>
                        <h4 className="font-extrabold text-slate-800 text-sm leading-tight pr-8">{msg.name}</h4>
                        <p className="text-[11px] text-slate-500 font-medium mt-0.5">{msg.role}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </FadeInSection>
      </div>

      {/* ========================================================= */}
      {/* 🔒 5. Unified Modal (สำหรับแก้ไขแยกส่วนตามที่กด) */}
      {/* ========================================================= */}
      <AnimatePresence>
        {canManage && showModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={() => setShowModal(false)} />
            
            <motion.form onSubmit={handleSave} initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="relative z-10 bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[2rem] p-6 md:p-8 shadow-2xl border border-slate-100 flex flex-col">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4 shrink-0">
                <h3 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg> 
                  {modalType === 'header' && 'ตั้งค่าข้อความส่วนหัว'}
                  {modalType === 'banner' && 'แก้ไขข้อความป้ายแบนเนอร์'}
                  {modalType === 'event' && 'ตั้งค่าแบนเนอร์กิจกรรม'}
                  {modalType === 'service' && (editingIndex >= 0 ? 'แก้ไขการ์ดข้อมูล' : 'เพิ่มการ์ดข้อมูลใหม่')}
                  {modalType === 'message' && (editingItem ? 'แก้ไขข้อความรุ่นพี่' : 'เพิ่มข้อความใหม่')}
                </h3>
                <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-xl bg-slate-50 hover:bg-slate-100 w-8 h-8 rounded-full flex items-center justify-center transition-colors">✕</button>
              </div>
              
              <div className="space-y-6 overflow-y-auto p-1 flex-1">
                
                {/* --- Form: Header --- */}
                {modalType === 'header' && (
                  <div className="space-y-4">
                    <div><label className={labelClass}>หัวข้อหลัก (H1)</label><input required value={formData.page_title || ''} onChange={e => setFormData({...formData, page_title: e.target.value})} className={inputClass} /></div>
                    <div><label className={labelClass}>คำอธิบายใต้หัวข้อ</label><textarea rows={3} value={formData.page_subtitle || ''} onChange={e => setFormData({...formData, page_subtitle: e.target.value})} className={inputClass} /></div>
                  </div>
                )}

                {/* --- Form: ป้ายแบนเนอร์ (Section Banner) --- */}
                {modalType === 'banner' && (
                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>หัวข้อบนแบนเนอร์</label>
                      <input required value={formData[`${editBannerField}_title`] || ''} onChange={e => setFormData({...formData, [`${editBannerField}_title`]: e.target.value})} className={inputClass} placeholder="เช่น กิจกรรมสานสัมพันธ์" />
                    </div>
                    <div>
                      <label className={labelClass}>คำอธิบายใต้แบนเนอร์ (ไม่บังคับ)</label>
                      <input value={formData[`${editBannerField}_subtitle`] || ''} onChange={e => setFormData({...formData, [`${editBannerField}_subtitle`]: e.target.value})} className={inputClass} placeholder="เว้นว่างไว้ได้หากไม่ต้องการแสดง" />
                    </div>
                  </div>
                )}

                {/* --- Form: แบนเนอร์กิจกรรม (Event Card) --- */}
                {modalType === 'event' && (
                  <div className="space-y-4">
                    <div><label className={labelClass}>ชื่อกิจกรรม</label><input value={formData.event_title || ''} onChange={e => setFormData({...formData, event_title: e.target.value})} className={inputClass} placeholder="เช่น 12th Anniversary" /></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className={labelClass}>ข้อความไฮไลท์สี</label><input value={formData.event_highlight_text || ''} onChange={e => setFormData({...formData, event_highlight_text: e.target.value})} className={inputClass} placeholder="เช่น BME Connext" /></div>
                      <div><label className={labelClass}>ป้ายกำกับมุมซ้ายบน</label><input value={formData.event_badge || ''} onChange={e => setFormData({...formData, event_badge: e.target.value})} className={inputClass} placeholder="เช่น Upcoming Event" /></div>
                    </div>
                    <div><label className={labelClass}>รายละเอียด</label><textarea rows={3} value={formData.event_description || ''} onChange={e => setFormData({...formData, event_description: e.target.value})} className={inputClass} /></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className={labelClass}>วัน-เวลา</label><input value={formData.event_date || ''} onChange={e => setFormData({...formData, event_date: e.target.value})} className={inputClass} /></div>
                      <div><label className={labelClass}>สถานที่</label><input value={formData.event_location || ''} onChange={e => setFormData({...formData, event_location: e.target.value})} className={inputClass} /></div>
                    </div>
                    <div><label className={labelClass}>ลิงก์รููปภาพ (Google Drive หรือ URL)</label><input value={formData.event_image_url || ''} onChange={e => setFormData({...formData, event_image_url: e.target.value})} className={inputClass} /></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className={labelClass}>ลิงก์ลงทะเบียน</label><input value={formData.event_register_url || ''} onChange={e => setFormData({...formData, event_register_url: e.target.value})} className={inputClass} /></div>
                      <div><label className={labelClass}>ลิงก์อัลบั้มภาพ</label><input value={formData.event_gallery_url || ''} onChange={e => setFormData({...formData, event_gallery_url: e.target.value})} className={inputClass} /></div>
                    </div>
                  </div>
                )}

                {/* --- Form: เพิ่ม/แก้ไขการ์ดบริการเดี่ยว --- */}
                {modalType === 'service' && (
                  <div className="space-y-4">
                    <div><label className={labelClass}>หัวข้อ</label><input required value={formData.title || ''} onChange={e => setFormData({...formData, title: e.target.value})} className={inputClass} placeholder="เช่น ทำเนียบศิษย์เก่า" /></div>
                    <div>
                      <label className={labelClass}>สีไอคอน</label>
                      <select value={formData.icon_type || 'purple'} onChange={e => setFormData({...formData, icon_type: e.target.value})} className={inputClass}>
                        <option value="purple">ม่วง (Purple)</option><option value="emerald">เขียว (Emerald)</option>
                        <option value="amber">ส้ม (Amber)</option><option value="sky">ฟ้า (Sky)</option>
                      </select>
                    </div>
                    <div><label className={labelClass}>คำอธิบาย</label><input required value={formData.desc || ''} onChange={e => setFormData({...formData, desc: e.target.value})} className={inputClass} /></div>
                    <div><label className={labelClass}>ข้อความบนปุ่ม</label><input required value={formData.action_text || ''} onChange={e => setFormData({...formData, action_text: e.target.value})} className={inputClass} /></div>
                    <div><label className={labelClass}>ลิงก์ปลายทาง (URL)</label><input required value={formData.url || ''} onChange={e => setFormData({...formData, url: e.target.value})} className={inputClass} /></div>
                  </div>
                )}

                {/* --- Form: Message --- */}
                {modalType === 'message' && (
                  <div className="space-y-4">
                    <div><label className={labelClass}>ชื่อ-นามสกุล / รุ่นพี่ (BME 00) *</label><input required value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className={inputClass} /></div>
                    <div><label className={labelClass}>ตำแหน่งงาน (Role)</label><input value={formData.role || ''} onChange={e => setFormData({...formData, role: e.target.value})} className={inputClass} /></div>
                    <div><label className={labelClass}>ข้อความถึงน้องๆ *</label><textarea required rows={4} value={formData.message || ''} onChange={e => setFormData({...formData, message: e.target.value})} className={inputClass} /></div>
                    <div><label className={labelClass}>ลิงก์รูปโปรไฟล์ (Google Drive หรือ URL)</label><input value={formData.image_url || ''} onChange={e => setFormData({...formData, image_url: e.target.value})} className={inputClass} /></div>
                    <label className="flex items-center gap-3"><input type="checkbox" checked={formData.is_visible !== false} onChange={e => setFormData({...formData, is_visible: e.target.checked})} className="w-5 h-5 accent-blue-500" /><span className="text-sm font-bold text-slate-700">แสดงข้อความนี้บนเว็บไซต์</span></label>
                  </div>
                )}
              </div>
              
              <div className="flex justify-end gap-2 pt-6 border-t border-slate-100 mt-6 shrink-0">
                <button type="button" onClick={() => setShowModal(false)} disabled={submitting} className="px-5 py-2.5 rounded-full text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors">ยกเลิก</button>
                <button type="submit" disabled={submitting} className="px-6 py-2.5 rounded-full text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-lg flex items-center gap-2 transition-colors">
                  {submitting && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>}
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