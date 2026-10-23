import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../supabaseClient';
import { 
  AuroraBackground, 
  SectionBanner, 
  CloudLoader, 
  ALL_THEMES, 
  AVAILABLE_ICONS, 
  getIconSvg, 
  ThemeSelector, 
  IconSelector 
} from "../components/ThemeElements";
import { useAuth } from '../contexts/AuthContext';

// ==========================================
// 📌 UI Micro-Components
// ==========================================
const FadeInSection = ({ children, delay = "0s", className = "" }) => {
  const [isVisible, setVisible] = useState(false);
  const domRef = useRef();
  useEffect(() => {
    const observer = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) setVisible(true); }); }, { threshold: 0.15 });
    if (domRef.current) observer.observe(domRef.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={domRef} className={`transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'} ${className}`} style={{ transitionDelay: delay }}>{children}</div>;
};

// 🔘 เปลี่ยนสีปุ่มแก้ไขทั้งหมดเป็นสีเทาตามดีไซน์หลัก
const EditButton = ({ onClick, className = "" }) => (
  <button type="button" onClick={onClick} className={`absolute z-30 p-2 bg-[#a2abb3] text-white rounded-lg shadow-sm hover:bg-slate-600 transition-all active:scale-95 ${className}`}>
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
  </button>
);

const BannerEditButton = ({ onClick, className = "" }) => (
  <button type="button" onClick={onClick} className={`flex-shrink-0 z-30 p-2.5 bg-white border border-slate-200 text-slate-500 rounded-xl shadow-sm hover:bg-slate-50 hover:text-purple-600 transition-all active:scale-95 ${className}`}>
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
  </button>
);

const ActionButtons = ({ onEdit, onDelete, className = "" }) => (
  <div className={`absolute flex gap-1.5 z-20 ${className}`}>
    <button type="button" onClick={onEdit} className="p-1.5 bg-[#a2abb3] text-white rounded-lg shadow-sm hover:bg-slate-600 active:scale-95 transition-all">
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
    </button>
    <button type="button" onClick={onDelete} className="p-1.5 bg-rose-500 text-white rounded-lg shadow-sm hover:bg-rose-600 active:scale-95 transition-all">
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
    </button>
  </div>
);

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
  const [stats, setStats] = useState([]); 
  const [isLoading, setIsLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(''); 
  const [editingItem, setEditingItem] = useState(null);
  const [editBannerField, setEditBannerField] = useState(''); 
  const [formData, setFormData] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [expandedProjects, setExpandedProjects] = useState({});
  const toggleProjectExpand = (id) => setExpandedProjects(prev => ({ ...prev, [id]: !prev[id] }));

  const fetchAllData = async () => {
    try {
      setIsLoading(true);
      const [
        { data: pageRes }, { data: qualRes }, { data: tcasRes }, { data: stepsRes }, 
        { data: linksRes }, { data: bmeCardsRes }, { data: quotasRes }, { data: statsRes }
      ] = await Promise.all([
        supabase.from('page_admission').select('*').eq('id', 1).maybeSingle(),
        supabase.from('admission_qualifications').select('*').order('order_num', { ascending: true }),
        supabase.from('admission_tcas_rounds').select('*').order('order_num', { ascending: true }),
        supabase.from('admission_steps').select('*').order('step_number', { ascending: true }),
        supabase.from('admission_links').select('*').order('order_num', { ascending: true }),
        supabase.from('admission_bme_cards').select('*').order('order_num', { ascending: true }),
        supabase.from('admission_quotas').select('*').order('round_name', { ascending: true }).order('order_num', { ascending: true }),
        supabase.from('admission_stats').select('*').order('round_name', { ascending: true }).order('order_num', { ascending: true })
      ]);

      if (pageRes) setPageData(pageRes);
      if (qualRes) setQualifications(qualRes);
      if (tcasRes) setTcasRounds(tcasRes);
      if (stepsRes) setSteps(stepsRes);
      if (linksRes) setLinks(linksRes);
      if (bmeCardsRes) setBmeCards(bmeCardsRes);
      if (quotasRes) setQuotas(quotasRes);
      if (statsRes) setStats(statsRes);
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
      let parsedItems = [{ project_name: '', project_seats: '', project_details: '' }];
      if (item) {
         try {
            const parsed = JSON.parse(item.details);
            if (Array.isArray(parsed) && parsed.length > 0) {
                parsedItems = parsed;
            } else {
                parsedItems = [{ project_name: item.project_name, project_seats: '', project_details: item.details }];
            }
         } catch (e) {
            parsedItems = [{ project_name: item.project_name, project_seats: '', project_details: item.details }];
         }
      }
      setFormData(item ? { ...item, items: parsedItems } : { 
          order_num: quotas.length + 1, 
          round_name: 'รอบที่ 1 Portfolio', 
          items: parsedItems,
          color_theme: 'purple-solid', 
          icon_name: 'clipboard' 
      });
    } else if (type === 'stat') {
      let parsedItems = [{ project_order: '', project_name: '', project_details: '', target_seats: '', applicants_count: '', accepted_count: '' }];
      if (item) {
         try {
            const parsed = JSON.parse(item.details);
            if (Array.isArray(parsed) && parsed.length > 0) {
                parsedItems = parsed;
            } else {
                parsedItems = [{ project_order: '', project_name: item.project_name, project_details: '', target_seats: '', applicants_count: item.applicants_count, accepted_count: item.accepted_count }];
            }
         } catch (e) {
            parsedItems = [{ project_order: '', project_name: item.project_name, project_details: '', target_seats: '', applicants_count: item.applicants_count, accepted_count: item.accepted_count }];
         }
      }
      setFormData(item ? { ...item, items: parsedItems } : { 
          order_num: stats.length + 1, 
          round_name: 'รอบที่ 1 Portfolio', 
          items: parsedItems,
          color_theme: 'blue-solid', 
          icon_name: 'users' 
      });
    }
    setShowModal(true);
  };

  const handleImageUpload = async (e) => {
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
      setFormData({ ...formData, graphic_img_url: data.publicUrl });
    } catch (error) {
      alert('อัปโหลดรูปภาพไม่สำเร็จ');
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
        if (modalType === 'stat') table = 'admission_stats';

        let payload = { ...formData };
        if (modalType === 'step') {
          payload.sub_list = payload.sub_list_text ? payload.sub_list_text.split('\n').map(s => s.trim()).filter(Boolean) : null;
          delete payload.sub_list_text;
        }
        if (modalType === 'step') {
          payload.sub_list = payload.sub_list_text ? payload.sub_list_text.split('\n').map(s => s.trim()).filter(Boolean) : null;
          delete payload.sub_list_text;
        }
        if (modalType === 'quota' || modalType === 'stat') {
          payload.project_name = payload.items[0]?.project_name || 'รายละเอียด'; 
          if (modalType === 'stat') {
             // สำรองตัวเลขไว้ที่คอลัมน์หลักกันเหนียว
             payload.applicants_count = payload.items.reduce((sum, item) => sum + (parseInt(item.applicants_count) || 0), 0);
             payload.accepted_count = payload.items.reduce((sum, item) => sum + (parseInt(item.accepted_count) || 0), 0);
          }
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
      if (type === 'stat') table = 'admission_stats';

      await supabase.from(table).delete().eq('id', item.id);
      await fetchAllData();
    } catch (err) {
      alert('ลบข้อมูลไม่สำเร็จ');
    }
  };

  const bentoGlass = "rounded-[2.5rem] bg-white/85 backdrop-blur-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-slate-50 relative overflow-hidden";

  // ฟังก์ชันหา Theme และ Icon 
  const resolveTheme = (themeValue) => ALL_THEMES.find(t => t.value === themeValue) || ALL_THEMES[0];

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-[#fdfcff]"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div></div>;
  if (!pageData) return <div className="min-h-screen flex items-center justify-center bg-[#fdfcff]"><div className="text-rose-500 font-bold">ไม่มีข้อมูล โปรดเพิ่มข้อมูลตั้งต้นใน Supabase</div></div>;

  return (
    <div className="relative font-sans text-slate-900 bg-[#fdfcff] min-h-screen pt-16 pb-32">
      <AuroraBackground />

      <div className="relative z-10 max-w-[1250px] mx-auto px-4 md:px-6 pt-2">
        
        {/* ---------------- Header Section ---------------- */}
        <div className="text-center max-w-4xl mx-auto pt-8 pb-12 relative rounded-3xl">
          {canManage && <EditButton onClick={() => openModal('header')} className="absolute top-2 right-2 md:-right-8" />}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight leading-[1.2] text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-purple-800 to-rose-600">
              {pageData.header_title}
            </h1>
            <p className="font-medium text-slate-600 text-lg md:text-xl leading-relaxed mx-auto max-w-2xl px-4 whitespace-pre-line">
              {pageData.header_subtitle}
            </p>
          </motion.div>
        </div>

        {/* ---------------- 1. ภาพกราฟิกการรับสมัคร ---------------- */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`p-6 md:p-10 mb-16 ${bentoGlass} relative`}>
          <div className="flex flex-col items-center relative z-10">
            <div className="mb-6 flex items-center gap-3 w-full justify-center">
              <div>
                <SectionBanner text={pageData.banner_graphic_title || "ประกาศการรับสมัครนักศึกษาใหม่"} variant="exam" />
                {pageData.banner_graphic_subtitle && <p className="text-slate-500 font-medium text-sm text-center -mt-6 md:-mt-10 mb-6">{pageData.banner_graphic_subtitle}</p>}
              </div>
              {canManage && <BannerEditButton onClick={() => openBannerModal('banner_graphic')} className="-mt-12" />}
            </div>

            <div className="relative w-full max-w-3xl rounded-3xl overflow-hidden shadow-[0_15px_40px_rgba(0,0,0,0.12)] border-8 border-white group/img transition-shadow duration-500">
               {canManage && <EditButton onClick={() => openModal('poster')} className="top-4 right-4 z-40" />}
               <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px] z-20 pointer-events-none">
                   <a href={pageData.graphic_img_url} download="KMUTNB_Admission.jpg" target="_blank" rel="noreferrer" className="flex items-center gap-2 bg-white text-slate-900 px-6 py-3 rounded-full font-bold text-sm shadow-[0_4px_15px_rgba(0,0,0,0.2)] hover:bg-slate-100 hover:scale-105 transition-all pointer-events-auto">
                       <svg className="w-5 h-5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                       ดาวน์โหลดประกาศ
                   </a>
               </div>
              <img src={pageData.graphic_img_url} alt="กราฟิกการรับสมัคร" className="w-full h-auto object-cover group-hover/img:scale-105 transition-transform duration-700" onError={(e)=>{e.target.src="https://via.placeholder.com/1200x675?text=No+Poster"}} />
            </div>
            
            <div className="mt-10 text-center">
              <a href={pageData.graphic_btn_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-rose-600 text-white px-8 py-3.5 rounded-full font-bold shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all">
                {pageData.graphic_btn_text || 'เข้าสู่เว็บไซต์รับสมัครนักศึกษา (ส่วนกลาง)'}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
              </a>
            </div>
          </div>
        </motion.div>
        
        {/* ---------------- 1.5 ข้อมูลรับสมัครเฉพาะสาขาวิชา BME ---------------- */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`p-6 sm:p-8 md:p-12 mb-16 ${bentoGlass}`}>
          <div className="relative mb-8 w-full">
            <div className="flex justify-center items-center gap-3">
              <div className="flex-1 w-full max-w-4xl">
                <SectionBanner text={pageData.banner_bme_title || "ข้อมูลรับสมัครสาขาวิชาวิศวกรรมชีวการแพทย์"} variant="scholarship" />
                {pageData.banner_bme_subtitle && <p className="text-slate-500 font-medium text-sm text-center -mt-6 md:-mt-10 mb-6">{pageData.banner_bme_subtitle}</p>}
              </div>
              {canManage && <BannerEditButton onClick={() => openBannerModal('banner_bme')} className="-mt-12" />}
            </div>
            
            {canManage && (
              <div className="mt-4 flex justify-center">
                <button onClick={() => openModal('bme_card')} className="px-5 py-2.5 bg-slate-900 text-white rounded-full text-sm font-bold shadow-md hover:bg-purple-700 transition flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path></svg>
                  เพิ่มข้อมูล (การ์ดใหม่)
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6 relative">
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50/30 rounded-3xl p-5 lg:p-6 shadow-sm border border-blue-100 flex flex-col hover:-translate-y-1 transition-transform relative">
              {canManage && <EditButton onClick={() => openModal('qual_list')} className="top-3 right-3 scale-90" />}
              <div className="w-12 h-12 rounded-full bg-blue-500 text-white flex items-center justify-center mb-4 shadow-md shrink-0"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg></div>
              <h3 className="text-[17px] font-extrabold text-slate-800 mb-3 pr-10">คุณสมบัติผู้สมัคร</h3>
              <ul className="space-y-3 text-[13px] xl:text-[14px] text-slate-600 font-medium flex-1">
                {qualifications.map((q, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-blue-500 mt-1 shrink-0">▪</span>
                    <span className="leading-snug break-words flex-1">{q.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-fuchsia-50/30 rounded-3xl p-5 lg:p-6 shadow-sm border border-purple-100 flex flex-col hover:-translate-y-1 transition-transform relative">
              {canManage && <EditButton onClick={() => openModal('tcas_list')} className="top-3 right-3 scale-90" />}
              <div className="w-12 h-12 rounded-full bg-purple-500 text-white flex items-center justify-center mb-4 shadow-md shrink-0"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg></div>
              <h3 className="text-[17px] font-extrabold text-slate-800 mb-3 pr-10">รอบที่เปิดรับ (TCAS)</h3>
              <ul className="space-y-3 text-[13px] xl:text-[14px] text-slate-600 font-medium flex-1">
                {tcasRounds.map((tcas, idx) => (
                  <li key={idx} className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-2 leading-snug border-b border-purple-100 pb-2 last:border-0">
                    <span className="font-extrabold text-purple-700 shrink-0">{tcas.round_name}</span>
                    <span className="break-words flex-1">{tcas.description}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-gradient-to-br from-emerald-50 to-teal-50/30 rounded-3xl p-5 lg:p-6 shadow-sm border border-emerald-100 flex flex-col hover:-translate-y-1 transition-transform relative">
              {canManage && <EditButton onClick={() => openModal('fee')} className="top-3 right-3 scale-90" />}
              <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center mb-4 shadow-md shrink-0"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg></div>
              <h3 className="text-[17px] font-extrabold text-slate-800 mb-3 pr-10">ค่าธรรมเนียมการศึกษา</h3>
              <div className="flex-1 flex flex-col justify-center">
                <p className="text-3xl lg:text-4xl font-black text-emerald-600 tracking-tight flex items-baseline gap-1">
                  {pageData.tuition_fee?.toLocaleString()} <span className="text-sm font-extrabold text-slate-500">บาท</span>
                </p>
                <p className="text-[13px] text-slate-500 mt-2 font-medium break-words">{pageData.tuition_period}</p>
              </div>
            </div>

            {bmeCards.map((card) => {
              const theme = resolveTheme(card.color_theme);
              return (
                <div key={card.id} className={`bg-gradient-to-br from-white to-slate-50 rounded-3xl p-5 lg:p-6 shadow-sm border border-slate-100 flex flex-col hover:-translate-y-1 transition-transform relative group/bcard`}>
                  {canManage && <ActionButtons onEdit={() => openModal('bme_card', card)} onDelete={() => handleDelete('bme_card', card)} className="-top-3 -right-2 scale-90" />}
                  
                  <div className={`w-12 h-12 rounded-full ${theme.bg} text-white flex items-center justify-center mb-4 shadow-md shrink-0`}>
                    {getIconSvg(card.icon_path, "w-6 h-6 text-white")}
                  </div>
                  <h3 className="text-[17px] font-extrabold text-slate-800 mb-3 pr-10">{card.title}</h3>
                  <p className="text-[13px] xl:text-[14px] text-slate-600 font-medium whitespace-pre-line flex-1 mb-4">
                    {card.description}
                  </p>
                  
                  {card.link_url && (
                    <div className="mt-auto pt-4 border-t border-slate-100">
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

        {/* ---------------- 1.6 รายละเอียดการรับสมัคร (โครงการ/โควตา) ---------------- */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`p-6 sm:p-8 md:p-12 mb-16 ${bentoGlass} w-full block`}>
          <div className="relative mb-8 w-full flex flex-col md:flex-row items-center justify-center md:justify-between gap-4">
            <div className="flex-1 flex justify-center w-full">
              <div className="flex items-center gap-3">
                <div>
                  <SectionBanner text={pageData.banner_quota_title || "รายละเอียดโครงการและโควตา"} variant="calendar" />
                  {pageData.banner_quota_subtitle && <p className="text-slate-500 font-medium text-sm text-center -mt-6 md:-mt-10 mb-6">{pageData.banner_quota_subtitle}</p>}
                </div>
                {canManage && <BannerEditButton onClick={() => openBannerModal('banner_quota')} className="-mt-12" />}
              </div>
            </div>
            {canManage && (
              <button onClick={() => openModal('quota')} className="px-5 py-2.5 bg-[#0f172a] text-white rounded-full text-sm font-bold shadow-md hover:bg-slate-800 whitespace-nowrap md:absolute md:right-0 md:top-4">
                + เพิ่มโครงการ
              </button>
            )}
          </div>

          {quotas.length > 0 ? (
            <div className="flex flex-col space-y-12 w-full">
              
              {/* 📊 คำนวณและแสดงยอดรวมที่นั่งทั้งหมด (Grand Total) ทุกรอบ */}
              {(() => {
                const grandTotalSeats = quotas.reduce((grandSum, quota) => {
                  try {
                    const items = JSON.parse(quota.details);
                    const quotaSum = items.reduce((s, item) => s + (parseInt(item.project_seats) || 0), 0);
                    return grandSum + quotaSum;
                  } catch (e) {
                    return grandSum;
                  }
                }, 0);

                return (
                  <>
                    {grandTotalSeats > 0 && (
                      <div className="flex justify-center mb-8 mt-2">
                        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 px-6 sm:px-8 py-3 sm:py-4 rounded-full shadow-sm flex items-center gap-3">
                          <svg className="w-6 h-6 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                          <span className="text-base sm:text-lg font-black text-slate-800">ยอดเปิดรับสมัครรวมทั้งหมด</span>
                          <span className="text-xl sm:text-2xl font-black text-emerald-700 bg-white px-4 py-1 rounded-full shadow-inner border border-emerald-100">{grandTotalSeats} <span className="text-sm sm:text-base text-emerald-600">ที่นั่ง</span></span>
                        </div>
                      </div>
                    )}

                    {/* 📌 แบ่งกลุ่มการแสดงผลตาม "รอบ (Round)" */}
                    {Array.from(new Set(quotas.map(q => q.round_name))).map(roundName => {
                      
                      const roundQuotas = quotas.filter(q => q.round_name === roundName);
                      const totalSeats = roundQuotas.reduce((sum, quota) => {
                        try {
                          const items = JSON.parse(quota.details);
                          const quotaSum = items.reduce((s, item) => s + (parseInt(item.project_seats) || 0), 0);
                          return sum + quotaSum;
                        } catch (e) {
                          return sum;
                        }
                      }, 0);

                      const roundTheme = roundQuotas.length > 0 ? resolveTheme(roundQuotas[0].color_theme) : resolveTheme('blue-solid');

                      return (
                        <div key={roundName} className="flex flex-col space-y-6 w-full">
                          
                          <div className="flex items-center gap-4 w-full">
                            <div className="relative flex items-center">
                              <h3 className="text-xl sm:text-2xl font-black text-slate-800 bg-slate-100 px-6 py-2.5 rounded-full border border-slate-200 shadow-sm whitespace-nowrap flex items-center gap-3">
                                {roundName}
                                {totalSeats > 0 && (
                                  <span className={`text-sm font-bold px-3 py-0.5 rounded-full shadow-inner border ${roundTheme.lightBg} ${roundTheme.text} ${roundTheme.border}`}>
                                    รวม {totalSeats} ที่นั่ง
                                  </span>
                                )}
                              </h3>
                              {canManage && (
                                <button onClick={async () => {
                                    const newName = window.prompt(`แก้ไขชื่อโซน "${roundName}":`, roundName);
                                    if (newName && newName.trim() !== '' && newName !== roundName) {
                                      try { await supabase.from('admission_quotas').update({ round_name: newName.trim() }).eq('round_name', roundName); fetchAllData(); } catch(e) { alert('แก้ไขชื่อรอบไม่สำเร็จ'); }
                                    }
                                  }} className="absolute -top-2 -right-3 w-8 h-8 bg-[#a2abb3] text-white rounded-full shadow-md flex items-center justify-center hover:bg-slate-600 transition-colors border-[2px] border-white z-10">
                                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                                </button>
                              )}
                            </div>
                            <div className="flex-1 h-px bg-slate-200 w-full"></div>
                          </div>

                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
                            {roundQuotas.map((quota) => {
                              const theme = resolveTheme(quota.color_theme);
                              let projectItems = [];
                              try {
                                  projectItems = JSON.parse(quota.details);
                                  if (!Array.isArray(projectItems)) projectItems = [];
                              } catch(e) {
                                  projectItems = [{ project_name: quota.project_name, project_seats: '', project_details: quota.details }];
                              }

                              return (
                                <div key={quota.id} className="relative w-full bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all group flex flex-col h-full min-w-0">
                                  {canManage && <ActionButtons onEdit={() => openModal('quota', quota)} onDelete={() => handleDelete('quota', quota)} className="-top-3 -right-2 scale-90" />}
                                  
                                  <div className="mb-5 border-b border-slate-100 pb-4 flex items-center">
                                    <span className={`inline-block px-4 py-1.5 rounded-full text-[13px] font-bold border ${theme.lightBg} ${theme.text} ${theme.border} truncate max-w-full`}>
                                      {quota.project_name}
                                    </span>
                                  </div>

                                  <div className="flex-1 flex flex-col gap-4 w-full">
                                     {projectItems.map((item, idx) => {
                                       const detailsText = item.project_details || '';
                                       const isLongText = detailsText.length > 80;
                                       const expandKey = `quota-${quota.id}-${idx}`;
                                       const isExpanded = expandedProjects[expandKey];

                                       return (
                                         <div key={idx} className="bg-slate-50 w-full rounded-xl p-4 md:p-5 border border-slate-100 hover:border-slate-300 transition-colors flex flex-col">
                                            <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-3 mb-2">
                                                <h4 className="text-[14px] md:text-[15px] font-bold text-slate-800 flex-1 leading-snug break-words">
                                                   {item.project_order && <span className={`${theme.text} shrink-0 mr-1.5`}>{item.project_order}.</span>}
                                                   {item.project_name}
                                                </h4>
                                                {item.project_seats && (
                                                    <span className={`text-[12px] font-bold px-2.5 py-1 rounded-lg shrink-0 whitespace-nowrap ${theme.lightBg} ${theme.text}`}>
                                                        รับ {item.project_seats}
                                                    </span>
                                                )}
                                            </div>
                                            
                                            {detailsText && (
                                              <div className="relative mt-1">
                                                <p className={`text-[13px] text-slate-600 font-medium whitespace-pre-line leading-relaxed break-words ${isLongText && !isExpanded ? 'line-clamp-2' : ''}`}>
                                                   {detailsText}
                                                </p>
                                                {isLongText && (
                                                    <button 
                                                      onClick={() => toggleProjectExpand(expandKey)}
                                                      className={`mt-2 text-[12px] font-bold ${theme.text} hover:underline flex items-center gap-1 active:scale-95 transition-transform`}
                                                    >
                                                      {isExpanded ? 'ซ่อนรายละเอียด' : 'อ่านเพิ่มเติม'}
                                                      <svg className={`w-3.5 h-3.5 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7"></path></svg>
                                                    </button>
                                                )}
                                              </div>
                                            )}
                                         </div>
                                       );
                                     })}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </>
                );
              })()}
            </div>
          ) : <p className="text-center text-slate-400 py-6 w-full">ยังไม่มีข้อมูลโครงการ/โควตา</p>}
        </motion.div>

        {/* ---------------- 1.7 สถิติการรับสมัคร ---------------- */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`p-6 sm:p-8 md:p-12 mb-16 ${bentoGlass} w-full block`}>
          <div className="relative mb-8 w-full flex flex-col md:flex-row items-center justify-center md:justify-between gap-4">
            <div className="flex-1 flex justify-center w-full">
              <div className="flex items-center gap-3">
                <div>
                  <SectionBanner text={pageData.banner_stat_title || "สถิติการรับสมัครปีล่าสุด"} variant="users" />
                  {pageData.banner_stat_subtitle && <p className="text-slate-500 font-medium text-sm text-center -mt-6 md:-mt-10 mb-6">{pageData.banner_stat_subtitle}</p>}
                </div>
                {canManage && <BannerEditButton onClick={() => openBannerModal('banner_stat')} className="-mt-12" />}
              </div>
            </div>
            {canManage && (
              <button onClick={() => openModal('stat')} className="px-5 py-2.5 bg-[#0f172a] text-white rounded-full text-sm font-bold shadow-md hover:bg-slate-800 whitespace-nowrap md:absolute md:right-0 md:top-4">
                + เพิ่มสถิติ
              </button>
            )}
          </div>

          {stats.length > 0 ? (
            <div className="flex flex-col space-y-12 w-full">
              
              {/* 📊 สรุปยอดผู้สมัครทั้งหมด (Grand Total) */}
              {(() => {
                const grandStats = stats.reduce((acc, stat) => {
                  try {
                    const items = JSON.parse(stat.details);
                    const appSum = items.reduce((s, i) => s + (parseInt(i.applicants_count) || 0), 0);
                    const accSum = items.reduce((s, i) => s + (parseInt(i.accepted_count) || 0), 0);
                    return { applicants: acc.applicants + appSum, accepted: acc.accepted + accSum };
                  } catch (e) {
                    return { applicants: acc.applicants + (stat.applicants_count||0), accepted: acc.accepted + (stat.accepted_count||0) };
                  }
                }, { applicants: 0, accepted: 0 });

                return (
                  <>
                    {(grandStats.applicants > 0 || grandStats.accepted > 0) && (
                      <div className="flex justify-center mb-8 mt-2">
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 px-6 sm:px-8 py-3 sm:py-4 rounded-full shadow-sm flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                          <div className="flex items-center gap-3">
                             <svg className="w-6 h-6 text-blue-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                             <span className="text-base sm:text-lg font-black text-slate-800">ยอดรวมผู้สมัครทั้งหมด</span>
                          </div>
                          <div className="flex items-center gap-3">
                             <span className="text-xl sm:text-2xl font-black text-blue-700 bg-white px-4 py-1 rounded-full shadow-inner border border-blue-100">{grandStats.applicants} <span className="text-sm sm:text-base text-blue-500">คน</span></span>
                             <span className="text-slate-400 font-bold">/</span>
                             <span className="text-sm font-bold text-slate-600">รับเข้าศึกษา {grandStats.accepted} คน</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 📌 แบ่งกลุ่มการแสดงผลตาม "รอบ (Round)" */}
                    {Array.from(new Set(stats.map(s => s.round_name))).map(roundName => {
                      const roundStats = stats.filter(s => s.round_name === roundName);
                      
                      const roundTotals = roundStats.reduce((acc, stat) => {
                        try {
                          const items = JSON.parse(stat.details);
                          const appSum = items.reduce((s, i) => s + (parseInt(i.applicants_count) || 0), 0);
                          const accSum = items.reduce((s, i) => s + (parseInt(i.accepted_count) || 0), 0);
                          return { applicants: acc.applicants + appSum, accepted: acc.accepted + accSum };
                        } catch (e) {
                          return acc;
                        }
                      }, { applicants: 0, accepted: 0 });

                      const roundTheme = roundStats.length > 0 ? resolveTheme(roundStats[0].color_theme) : resolveTheme('blue-solid');

                      return (
                        <div key={roundName} className="flex flex-col space-y-6 w-full">
                          
                          <div className="flex items-center gap-4 w-full">
                            <div className="relative flex items-center">
                              <h3 className="text-xl sm:text-2xl font-black text-slate-800 bg-slate-100 px-6 py-2.5 rounded-full border border-slate-200 shadow-sm whitespace-nowrap flex items-center gap-3">
                                {roundName}
                                {roundTotals.applicants > 0 && (
                                  <span className={`text-sm font-bold px-3 py-0.5 rounded-full shadow-inner border ${roundTheme.lightBg} ${roundTheme.text} ${roundTheme.border}`}>
                                    ผู้สมัครรวม {roundTotals.applicants} คน
                                  </span>
                                )}
                              </h3>
                              {canManage && (
                                <button onClick={async () => {
                                    const newName = window.prompt(`แก้ไขชื่อโซน "${roundName}":`, roundName);
                                    if (newName && newName.trim() !== '' && newName !== roundName) {
                                      try { await supabase.from('admission_stats').update({ round_name: newName.trim() }).eq('round_name', roundName); fetchAllData(); } catch(e) { alert('แก้ไขชื่อรอบไม่สำเร็จ'); }
                                    }
                                  }} className="absolute -top-2 -right-3 w-8 h-8 bg-[#a2abb3] text-white rounded-full shadow-md flex items-center justify-center hover:bg-slate-600 transition-colors border-[2px] border-white z-10">
                                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                                </button>
                              )}
                            </div>
                            <div className="flex-1 h-px bg-slate-200 w-full"></div>
                          </div>

                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
                            {roundStats.map((stat) => {
                              const theme = resolveTheme(stat.color_theme);
                              let statItems = [];
                              try {
                                  statItems = JSON.parse(stat.details);
                                  if (!Array.isArray(statItems)) statItems = [];
                              } catch(e) {
                                  statItems = [{ project_name: stat.project_name, applicants_count: stat.applicants_count, accepted_count: stat.accepted_count }];
                              }

                              return (
                                <div key={stat.id} className="relative w-full bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all group flex flex-col h-full min-w-0">
                                  {canManage && <ActionButtons onEdit={() => openModal('stat', stat)} onDelete={() => handleDelete('stat', stat)} className="-top-3 -right-2 scale-90" />}
                                  
                                  <div className="mb-5 border-b border-slate-100 pb-4 flex items-center">
                                    <span className={`inline-block px-4 py-1.5 rounded-full text-[13px] font-bold border ${theme.lightBg} ${theme.text} ${theme.border} truncate max-w-full`}>
                                      {stat.project_name || stat.round_name}
                                    </span>
                                  </div>

                                  <div className="flex-1 flex flex-col gap-4 w-full">
                                     {statItems.map((item, idx) => {
                                        const target = parseInt(item.target_seats) || 0;
                                        const applicants = parseInt(item.applicants_count) || 0;
                                        const accepted = parseInt(item.accepted_count) || 0;
                                        
                                        const rate = applicants > 0 ? Math.min((accepted / applicants) * 100, 100) : 0;
                                        const dashArray = `${rate} 100`;

                                        const detailsText = item.project_details || '';
                                        const isLongText = detailsText.length > 50;
                                        const expandKey = `stat-${stat.id}-${idx}`;
                                        const isExpanded = expandedProjects[expandKey];

                                        return (
                                           <div key={idx} className="bg-slate-50 w-full rounded-xl p-4 md:p-5 border border-slate-100 hover:border-slate-300 transition-colors flex flex-col sm:flex-row gap-5 items-center">
                                              
                                              <div className="flex-1 w-full min-w-0">
                                                  <h4 className="text-[14px] md:text-[15px] font-bold text-slate-800 mb-2 leading-snug break-words">
                                                     {item.project_order && <span className={`${theme.text} shrink-0 mr-1.5`}>{item.project_order}.</span>}
                                                     {item.project_name}
                                                  </h4>
                                                  
                                                  {detailsText && (
                                                    <div className="relative mb-3">
                                                      <p className={`text-[12px] text-slate-500 whitespace-pre-line leading-relaxed break-words ${isLongText && !isExpanded ? 'line-clamp-1' : ''}`}>
                                                         {detailsText}
                                                      </p>
                                                      {isLongText && (
                                                          <button 
                                                            onClick={() => toggleProjectExpand(expandKey)}
                                                            className={`mt-1 text-[11px] font-bold ${theme.text} hover:underline flex items-center gap-1 active:scale-95 transition-transform`}
                                                          >
                                                            {isExpanded ? 'ซ่อนรายละเอียด' : 'อ่านเพิ่มเติม'}
                                                            <svg className={`w-3 h-3 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7"></path></svg>
                                                          </button>
                                                      )}
                                                    </div>
                                                  )}

                                                  <div className="grid grid-cols-3 gap-2 text-center mt-2">
                                                     <div className="bg-white p-2 rounded-lg border border-slate-100 shadow-sm flex flex-col justify-center">
                                                        <p className="text-[10px] text-slate-400 font-bold uppercase mb-0.5 truncate">เปิดรับ</p>
                                                        <p className="text-sm font-black text-slate-700 truncate">{target > 0 ? target : '-'}</p>
                                                     </div>
                                                     <div className="bg-white p-2 rounded-lg border border-slate-100 shadow-sm flex flex-col justify-center">
                                                        <p className="text-[10px] text-slate-400 font-bold uppercase mb-0.5 truncate">ผู้สมัคร</p>
                                                        <p className="text-sm font-black text-slate-700 truncate">{applicants}</p>
                                                     </div>
                                                     <div className={`bg-white p-2 rounded-lg border shadow-sm flex flex-col justify-center ${theme.lightBg} ${theme.border}`}>
                                                        <p className={`text-[10px] font-bold uppercase mb-0.5 truncate ${theme.text}`}>ผ่านคัดเลือก</p>
                                                        <p className={`text-sm font-black truncate ${theme.text}`}>{accepted}</p>
                                                     </div>
                                                  </div>
                                              </div>

                                              <div className="w-24 h-24 shrink-0 relative flex items-center justify-center">
                                                 <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90 drop-shadow-sm">
                                                    <path className="text-slate-200" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                                    <path className={theme.text} strokeDasharray={dashArray} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
                                                 </svg>
                                                 <div className="absolute inset-0 flex flex-col items-center justify-center">
                                                    <span className={`text-[14px] font-black tracking-tight ${theme.text}`}>{accepted}/{applicants}</span>
                                                    <span className="text-[9px] font-bold text-slate-400 mt-0.5 leading-none text-center">ผ่าน/สมัคร</span>
                                                 </div>
                                              </div>

                                           </div>
                                        );
                                     })}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </>
                );
              })()}
            </div>
          ) : <p className="text-center text-slate-400 py-6 w-full">ยังไม่มีข้อมูลสถิติ</p>}
        </motion.div>

        {/* ---------------- 2. สรุปขั้นตอนการสมัคร ---------------- */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`p-8 md:p-12 mb-16 ${bentoGlass}`}>
          <div className="relative w-full mb-10 flex flex-col md:flex-row items-center justify-center md:justify-between gap-4">
            <div className="flex-1 flex justify-center w-full">
              <div className="flex items-center gap-3">
                <div>
                  <SectionBanner text={pageData.banner_step_title || "สรุปขั้นตอนการสมัครเข้าศึกษา"} variant="calendar" />
                  {pageData.banner_step_subtitle && <p className="text-slate-500 font-medium text-sm text-center -mt-6 md:-mt-10 mb-6">{pageData.banner_step_subtitle}</p>}
                </div>
                {canManage && <BannerEditButton onClick={() => openBannerModal('banner_step')} className="-mt-12" />}
              </div>
            </div>
            {canManage && (
              <button onClick={() => openModal('step')} className="px-5 py-2.5 bg-[#0f172a] text-white rounded-full text-sm font-bold shadow-md hover:bg-slate-800 whitespace-nowrap md:absolute md:right-0 md:top-4">
                + เพิ่มข้อมูล (ขั้นตอน)
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {steps.map((step) => {
              const theme = resolveTheme(step.color_theme);
              return (
                <div key={step.id} className={`bg-gradient-to-br ${theme.lightBg} rounded-2xl p-6 border-t-4 ${theme.border} shadow-sm relative group/item hover:shadow-md transition-shadow`}>
                  {canManage && <ActionButtons onEdit={() => openModal('step', step)} onDelete={() => handleDelete('step', step)} className="-top-3 -right-2 scale-90" />}
                  
                  <div className={`w-10 h-10 rounded-full ${theme.bg} text-white flex items-center justify-center font-black text-lg mb-4 shadow-sm shrink-0`}>
                    {step.step_number}
                  </div>
                  <h3 className="font-bold text-slate-800 mb-2 pr-16">{step.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-2">{step.description}</p>
                  
                  {step.sub_list && Array.isArray(step.sub_list) && step.sub_list.length > 0 && (
                    <ul className="text-[13px] text-slate-500 list-disc pl-4 space-y-1 mt-2">
                      {step.sub_list.map((item, idx) => <li key={idx}>{item}</li>)}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>

          {pageData.footer_note && (
            <div className="mt-8 bg-blue-50 border border-blue-100 rounded-xl p-5 text-center shadow-sm relative hover:shadow-md transition-shadow">
              {canManage && <EditButton onClick={() => openModal('footer')} className="top-2 right-2 scale-90" />}
              <p className="text-sm font-bold text-blue-800 pr-10" dangerouslySetInnerHTML={{ __html: pageData.footer_note }} />
            </div>
          )}
        </motion.div>

        {/* ---------------- 3. ระบบและข้อมูลที่เกี่ยวข้อง ---------------- */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`p-8 md:p-12 mb-8 ${bentoGlass}`}>
          <div className="relative w-full mb-10 flex flex-col md:flex-row items-center justify-center md:justify-between gap-4">
            <div className="flex-1 flex justify-center w-full">
              <div className="flex items-center gap-3">
                <div>
                  <SectionBanner text={pageData.banner_link_title || "ระบบและข้อมูลที่เกี่ยวข้อง"} variant="website" />
                  {pageData.banner_link_subtitle && <p className="text-slate-500 font-medium text-sm text-center -mt-6 md:-mt-10 mb-6">{pageData.banner_link_subtitle}</p>}
                </div>
                {canManage && <BannerEditButton onClick={() => openBannerModal('banner_link')} className="-mt-12" />}
              </div>
            </div>
            {canManage && (
              <button onClick={() => openModal('link')} className="px-5 py-2.5 bg-[#0f172a] text-white rounded-full text-sm font-bold shadow-md hover:bg-slate-800 whitespace-nowrap md:absolute md:right-0 md:top-4">
                + เพิ่มข้อมูล (ลิงก์)
              </button>
            )}
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            {links.map((link) => {
              const theme = resolveTheme(link.color_classes);
              return (
                <div key={link.id} className="relative block h-full">
                  {canManage && <ActionButtons onEdit={() => openModal('link', link)} onDelete={() => handleDelete('link', link)} className="-top-2 -right-2 scale-90" />}
                  <a 
                    href={link.url} 
                    target="_blank" 
                    rel="noreferrer"
                    className="group/link relative overflow-hidden bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all hover:-translate-y-1 flex items-center gap-4 h-full"
                  >
                    <div className={`w-12 h-12 rounded-xl ${theme.bg} text-white flex items-center justify-center shrink-0 shadow-inner group-hover/link:scale-110 transition-transform`}>
                      {getIconSvg(link.icon_path, "w-6 h-6 text-white")}
                    </div>
                    <div className="flex-1">
                      <h3 className={`font-bold text-slate-800 text-[13px] leading-snug transition-colors pr-6 group-hover/link:${theme.text}`}>{link.title}</h3>
                    </div>
                  </a>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* ---------------- 4. ข้อมูลติดต่อ ---------------- */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`p-8 md:p-12 mb-8 ${bentoGlass}`}>
          <div className="mb-10 w-full flex justify-center">
            <div className="inline-flex items-center gap-3">
              <div>
                <SectionBanner text={pageData.banner_contact_title || "ติดต่อสอบถามข้อมูล"} variant="website" />
                {pageData.banner_contact_subtitle && <p className="text-slate-500 font-medium text-sm text-center -mt-6 md:-mt-10 mb-6">{pageData.banner_contact_subtitle}</p>}
              </div>
              {canManage && <BannerEditButton onClick={() => openBannerModal('banner_contact')} className="-mt-12" />}
            </div>
          </div>

          <div className="relative rounded-3xl p-2 md:p-4">
            {canManage && <EditButton onClick={() => openModal('contact')} className="top-0 right-0 md:top-2 md:right-2" />}
            
            <div className="flex flex-col md:flex-row gap-8 items-center md:items-start justify-between relative z-10 pt-4 pr-4">
              <div className="flex-1 text-center md:text-left">
                <h3 className="text-[17px] font-extrabold text-[#1e293b] mb-5">{pageData.contact_office}</h3>
                <div className="space-y-4 text-slate-600 text-sm font-medium">
                  <div className="flex items-start gap-3 justify-center md:justify-start">
                    <svg className="w-5 h-5 text-[#ff4757] shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                    <p className="max-w-sm whitespace-pre-line">{pageData.contact_address}</p>
                  </div>
                  <div className="flex items-center gap-3 justify-center md:justify-start">
                    <svg className="w-5 h-5 text-[#ff4757] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                    <p>{pageData.contact_phone}</p>
                  </div>
                  <div className="flex items-center gap-3 justify-center md:justify-start">
                    <svg className="w-5 h-5 text-[#ff4757] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
                    <p>{pageData.contact_fax}</p>
                  </div>
                </div>
              </div>

              <div className="flex-shrink-0">
                <a href={pageData.contact_fb_url} target="_blank" rel="noreferrer" className="flex flex-col items-center justify-center gap-2 bg-[#eef4ff] border border-blue-100 hover:shadow-md px-10 py-6 rounded-2xl transition-all text-center w-64 h-full">
                  <svg className="w-[3.5rem] h-[3.5rem] text-[#1877F2] mb-1" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                  <p className="font-black text-slate-800 text-[15px]">{pageData.contact_fb_name}</p>
                  <p className="text-[12px] text-slate-500 font-medium">{pageData.contact_fb_subtitle || 'กลุ่มงานรับเข้าศึกษา มจพ.'}</p>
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
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
            
            <motion.form onSubmit={handleSave} initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="relative z-10 bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[2rem] p-6 md:p-8 shadow-2xl border border-slate-100 flex flex-col">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4 shrink-0">
                <h3 className="text-xl font-extrabold text-slate-900">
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
                  {modalType === 'stat' && (editingItem ? '✏️ แก้ไขสถิติ' : '✨ เพิ่มสถิติใหม่')}
                </h3>
                <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-xl bg-slate-50 hover:bg-slate-100 w-8 h-8 rounded-full flex items-center justify-center transition-colors">✕</button>
              </div>

              <div className="space-y-4 overflow-y-auto p-1 flex-1">
                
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
                      <div className="flex justify-between items-end mb-2">
                        <label className="block text-[11px] font-bold text-slate-700">อัปโหลดโปสเตอร์รับสมัคร</label>
                        <span className="text-[10px] font-medium text-slate-500 bg-white px-2 py-1 rounded-md border border-slate-200 shadow-sm flex items-center gap-1">
                          <span className="text-amber-500 text-[12px] leading-none">💡</span> แนะนำสัดส่วน 16:9
                        </span>
                      </div>
                      <input type="file" accept="image/*" onChange={handleImageUpload} disabled={isUploading} className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-colors mt-2" />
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

                {modalType === 'contact' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2"><label className="text-xs font-bold text-slate-600">ชื่อหน่วยงานติดต่อ</label><input value={formData.contact_office || ''} onChange={e=>setFormData({...formData, contact_office: e.target.value})} className="w-full mt-1 p-3 border rounded-xl" /></div>
                    <div className="md:col-span-2"><label className="text-xs font-bold text-slate-600">ที่อยู่</label><textarea rows="2" value={formData.contact_address || ''} onChange={e=>setFormData({...formData, contact_address: e.target.value})} className="w-full mt-1 p-3 border rounded-xl whitespace-pre-line" /></div>
                    <div><label className="text-xs font-bold text-slate-600">เบอร์โทร</label><input value={formData.contact_phone || ''} onChange={e=>setFormData({...formData, contact_phone: e.target.value})} className="w-full mt-1 p-3 border rounded-xl" /></div>
                    <div><label className="text-xs font-bold text-slate-600">โทรสาร (แฟกซ์)</label><input value={formData.contact_fax || ''} onChange={e=>setFormData({...formData, contact_fax: e.target.value})} className="w-full mt-1 p-3 border rounded-xl" /></div>
                    <div className="md:col-span-2"><label className="text-xs font-bold text-slate-600">Facebook URL</label><input value={formData.contact_fb_url || ''} onChange={e=>setFormData({...formData, contact_fb_url: e.target.value})} className="w-full mt-1 p-3 border rounded-xl" /></div>
                    <div><label className="text-xs font-bold text-slate-600">ชื่อเพจ Facebook</label><input value={formData.contact_fb_name || ''} onChange={e=>setFormData({...formData, contact_fb_name: e.target.value})} className="w-full mt-1 p-3 border rounded-xl" /></div>
                    <div><label className="text-xs font-bold text-slate-600">คำอธิบายเพจ Facebook</label><input value={formData.contact_fb_subtitle || ''} onChange={e=>setFormData({...formData, contact_fb_subtitle: e.target.value})} className="w-full mt-1 p-3 border rounded-xl" placeholder="เช่น กลุ่มงานรับเข้าศึกษา มจพ." /></div>
                  </div>
                )}

                {modalType === 'qual_list' && (
                  <div className="space-y-3">
                    <p className="text-[11px] text-slate-500 mb-2">เพิ่ม/แก้ไข/ลบ รายการคุณสมบัติ</p>
                    {formData.items?.map((item, index) => (
                      <div key={index} className="flex gap-2 items-start">
                        <span className="mt-3 font-bold text-slate-400 w-5 text-sm">{index + 1}.</span>
                        <input className="flex-1 p-3 bg-white border border-slate-200 rounded-xl text-sm" value={item.text || ''} onChange={(e) => handleListItemChange(index, 'text', e.target.value)} placeholder="กรอกข้อความคุณสมบัติ..." />
                        <button type="button" onClick={() => removeListItem(index)} className="p-3 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-colors">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                      </div>
                    ))}
                    <button type="button" onClick={() => addListItem({ text: '' })} className="mt-4 text-sm font-bold text-blue-600 bg-blue-50 px-4 py-3 rounded-xl w-full hover:bg-blue-100 transition-colors">
                      + เพิ่มคุณสมบัติใหม่
                    </button>
                  </div>
                )}

                {modalType === 'tcas_list' && (
                  <div className="space-y-4">
                    <p className="text-[11px] text-slate-500 mb-2">เพิ่ม/แก้ไข/ลบ รอบการรับสมัคร</p>
                    {formData.items?.map((item, index) => (
                      <div key={index} className="flex flex-col gap-2 p-4 bg-slate-50 rounded-xl border border-slate-200 relative group">
                        <button type="button" onClick={() => removeListItem(index)} className="absolute top-4 right-4 text-rose-400 hover:text-rose-600 bg-white p-1 rounded-md shadow-sm">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                        <div className="flex items-center gap-2 w-full pr-8">
                          <span className="font-bold text-slate-400 text-sm">{index + 1}.</span>
                          <input className="flex-1 p-3 bg-white border border-slate-200 rounded-lg text-sm font-bold" value={item.round_name || ''} onChange={(e) => handleListItemChange(index, 'round_name', e.target.value)} placeholder="ชื่อรอบ (เช่น รอบ 1:)" />
                        </div>
                        <div className="pl-6 w-full">
                          <input className="w-full p-3 bg-white border border-slate-200 rounded-lg text-sm" value={item.description || ''} onChange={(e) => handleListItemChange(index, 'description', e.target.value)} placeholder="คำอธิบาย (เช่น Portfolio)" />
                        </div>
                      </div>
                    ))}
                    <button type="button" onClick={() => addListItem({ round_name: '', description: '' })} className="mt-4 text-sm font-bold text-purple-600 bg-purple-50 px-4 py-3 rounded-xl w-full hover:bg-purple-100 transition-colors">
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
                    <div className="grid grid-cols-2 gap-4">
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
                               <button type="button" onClick={() => removeListItem(index)} className="absolute -top-1 right-0 text-rose-400 hover:text-rose-600 bg-slate-50 p-1.5 rounded-lg transition-colors z-10">
                                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                               </button>
                             )}
                             
                             <div className="grid grid-cols-2 gap-3">
                                <div>
                                   <label className="block text-[13px] font-bold text-slate-700 mb-1">โครงการ</label>
                                   <input className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" value={item.project_name || ''} onChange={(e) => handleListItemChange(index, 'project_name', e.target.value)} />
                                </div>
                                <div>
                                   <label className="block text-[13px] font-bold text-slate-700 mb-1">จำนวนรับสมัคร</label>
                                   <input className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" value={item.project_seats || ''} onChange={(e) => handleListItemChange(index, 'project_seats', e.target.value)} />
                                </div>
                             </div>
                             <div>
                                <label className="block text-[13px] font-bold text-slate-700 mb-1">รายละเอียดโครงการ</label>
                                <textarea rows="4" className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm whitespace-pre-line" value={item.project_details || ''} onChange={(e) => handleListItemChange(index, 'project_details', e.target.value)} />
                             </div>
                          </div>
                       ))}
                       
                       <button type="button" onClick={() => addListItem({ project_name: '', project_seats: '', project_details: '' })} className="text-sm font-bold text-slate-700 bg-white border-2 border-slate-200 px-4 py-3 rounded-xl w-full hover:bg-slate-50 transition-colors flex justify-center items-center gap-2">
                          + โครงการและจำนวนที่เปิดรับ
                       </button>
                    </div>

                    <div className="flex flex-col gap-4 mt-4">
                      <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm">
                        <label className="block text-[13px] font-bold text-slate-800 mb-3">สีธีม</label>
                        <ThemeSelector selectedTheme={formData.color_theme || 'purple-solid'} onSelect={(theme) => setFormData({...formData, color_theme: theme})} />
                      </div>
                      <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm">
                        <label className="block text-[13px] font-bold text-slate-800 mb-3">ไอคอน</label>
                        <IconSelector selectedIcon={formData.icon_name || 'clipboard'} onSelect={(icon) => setFormData({...formData, icon_name: icon})} />
                      </div>
                    </div>
                  </div>
                )}

                {modalType === 'stat' && (
                  <div className="space-y-4 pt-2">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[13px] font-bold text-slate-700 mb-1">ลำดับ</label>
                        <input type="number" required value={formData.order_num || 1} onChange={e=>setFormData({...formData, order_num: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" />
                      </div>
                      <div>
                        <label className="block text-[13px] font-bold text-slate-700 mb-1">รอบ</label>
                        <input required value={formData.round_name || ''} onChange={e=>setFormData({...formData, round_name: e.target.value})} className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" placeholder="เช่น รอบที่ 1 Portfolio" />
                      </div>
                    </div>

                    <div className="space-y-4 mt-2">
                       {formData.items?.map((item, index) => (
                          <div key={index} className="relative flex flex-col gap-3 pb-4 border-b border-slate-200 last:border-0 last:pb-0 pt-2">
                             {formData.items.length > 1 && (
                               <button type="button" onClick={() => removeListItem(index)} className="absolute -top-1 right-0 text-rose-400 hover:text-rose-600 bg-slate-50 p-1.5 rounded-lg transition-colors z-10">
                                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                               </button>
                             )}
                             
                             <div className="grid grid-cols-2 gap-3 pr-8">
                                <div>
                                   <label className="block text-[13px] font-bold text-slate-700 mb-1">ลำดับโครงการ</label>
                                   <input className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" value={item.project_order || ''} onChange={(e) => handleListItemChange(index, 'project_order', e.target.value)} />
                                </div>
                                <div>
                                   <label className="block text-[13px] font-bold text-slate-700 mb-1">โครงการ</label>
                                   <input className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" value={item.project_name || ''} onChange={(e) => handleListItemChange(index, 'project_name', e.target.value)} />
                                </div>
                             </div>
                             <div>
                                <label className="block text-[13px] font-bold text-slate-700 mb-1">รายละเอียดโครงการ (ถ้ามี)</label>
                                <textarea rows="2" className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm whitespace-pre-line" value={item.project_details || ''} onChange={(e) => handleListItemChange(index, 'project_details', e.target.value)} />
                             </div>
                             <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                <div>
                                   <label className="block text-[11px] font-bold text-slate-700 mb-1">จำนวนที่เปิดรับ</label>
                                   <input type="number" className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" value={item.target_seats || ''} onChange={(e) => handleListItemChange(index, 'target_seats', e.target.value)} />
                                </div>
                                <div>
                                   <label className="block text-[11px] font-bold text-slate-700 mb-1">จำนวนผู้สมัคร</label>
                                   <input type="number" className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" value={item.applicants_count || ''} onChange={(e) => handleListItemChange(index, 'applicants_count', e.target.value)} />
                                </div>
                                <div className="col-span-2 sm:col-span-1">
                                   <label className="block text-[11px] font-bold text-slate-700 mb-1">จำนวนผ่านคัดเลือก</label>
                                   <input type="number" className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" value={item.accepted_count || ''} onChange={(e) => handleListItemChange(index, 'accepted_count', e.target.value)} />
                                </div>
                             </div>
                          </div>
                       ))}
                       
                       <button type="button" onClick={() => addListItem({ project_order: '', project_name: '', project_details: '', target_seats: '', applicants_count: '', accepted_count: '' })} className="text-sm font-bold text-slate-700 bg-white border-2 border-slate-200 px-4 py-3 rounded-xl w-full hover:bg-slate-50 transition-colors flex justify-center items-center gap-2">
                          + โครงการและจำนวนที่เปิดรับ
                       </button>
                    </div>

                    <div className="flex flex-col gap-4 mt-4">
                      <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm">
                        <label className="block text-[13px] font-bold text-slate-800 mb-3">สีธีมการ์ดสถิติ (คลิกเพื่อเลือก)</label>
                        <ThemeSelector selectedTheme={formData.color_theme || 'blue-solid'} onSelect={(theme) => setFormData({...formData, color_theme: theme})} />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-6 border-t border-slate-100 mt-6 shrink-0">
                <button type="button" onClick={() => setShowModal(false)} disabled={submitting || isUploading} className="px-5 py-2.5 rounded-full text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors">ยกเลิก</button>
                <button type="submit" disabled={submitting || isUploading} className="px-6 py-2.5 rounded-full text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 flex items-center gap-2 transition-colors shadow-md">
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