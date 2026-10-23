import React, { useEffect, useRef, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  AuroraBackground, 
  SectionBanner, 
  CloudLoader,
  ALL_THEMES,        
  AVAILABLE_ICONS, 
  getIconSvg,
  ThemeSelector,     
  IconSelector       
} from '../../components/ThemeElements';
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../supabaseClient";

import kmutnbLogo from "../../assets/Symbol/KMUTNB_Logo.png";
import appliedScienceLogo from "../../assets/Symbol/AppliedScience_Logo.png";
import imiLogo from "../../assets/Symbol/IMI_Logo.png";
import hospitalImg from "../../assets/Hospital.png"; 
import lectureImg from '../../assets/Lecture.png';
import labImg from '../../assets/Lab.png';
import workshopImg from '../../assets/Workshop.png';
import trainingImg from '../../assets/Training.png';
import projectImg from '../../assets/Project.png';

const FadeInSection = ({ children, delay = "0s", className = "" }) => {
  const [isVisible, setVisible] = useState(false);
  const domRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setVisible(true); });
    }, { threshold: 0.12 });
    if (domRef.current) observer.observe(domRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={domRef} className={`transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'} ${className}`} style={{ transitionDelay: delay }}>
      {children}
    </div>
  );
};

const LightHolographicBeams = () => (
  <div className="absolute inset-0 overflow-hidden rounded-[2.5rem] pointer-events-none opacity-80 z-0">
    <style>{`
      @keyframes holo-sweep { 0% { transform: translateX(-150%) skewX(-20deg); } 100% { transform: translateX(250%) skewX(-20deg); } }
      .holo-beam-base { position: absolute; top: -20%; bottom: -20%; filter: blur(20px); }
      .holo-beam-1 { width: 60%; background: linear-gradient(90deg, transparent 0%, rgba(200, 180, 255, 0.25) 30%, rgba(160, 210, 255, 0.2) 50%, rgba(255, 180, 210, 0.25) 70%, transparent 100%); animation: holo-sweep 8s infinite ease-in-out; }
      .holo-beam-2 { width: 40%; background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.6) 40%, rgba(255, 255, 255, 0.8) 50%, rgba(220, 230, 255, 0.3) 60%, transparent 100%); animation: holo-sweep 6s infinite linear; animation-delay: 2.5s; }
    `}</style>
    <div className="holo-beam-base holo-beam-1"></div>
    <div className="holo-beam-base holo-beam-2"></div>
    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjAuNSIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjYpIi8+PC9zdmc+')] opacity-40 mix-blend-overlay"></div>
  </div>
);

const ActionButtons = ({ onEdit, onDelete, positionClass = "top-3 right-3" }) => (
  <div className={`absolute ${positionClass} flex gap-2 z-30`}>
    {onEdit && (
      <button type="button" onClick={onEdit} className="p-1.5 bg-[#a2abb3] text-white rounded-lg shadow-md hover:bg-slate-600 transition-colors">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
      </button>
    )}
    {onDelete && (
      <button type="button" onClick={onDelete} className="p-1.5 bg-rose-500 text-white rounded-lg shadow-md hover:bg-rose-600 transition-colors">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
      </button>
    )}
  </div>
);

const BannerEditBtn = ({ onClick, className = "" }) => (
  <button type="button" onClick={onClick} className={`flex-shrink-0 z-30 p-2.5 bg-white border border-slate-200 text-slate-500 rounded-xl shadow-sm hover:bg-slate-50 hover:text-purple-600 transition-all active:scale-95 ${className}`}>
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
  </button>
);

const EMPTY_FORM = { id: '', category: 'lab', sub_category: '', title: '', subtitle: '', detail1: '', detail2: '', detail3: '', detail4: '', sort_order: 1, image_url: '', icon_name: 'clipboard', theme_color: 'purple-solid', tech_stack: [], showcase_title: '', showcase_link: '', careers: [] };

const LAB_THEMES = [
  { label: '🟣 สีม่วง (Purple)', gradient: 'from-purple-600 to-indigo-600', badge: 'bg-purple-50 text-purple-700 border-purple-200' },
  { label: '🔴 สีแดงกุหลาบ (Rose)', gradient: 'from-rose-500 to-pink-600', badge: 'bg-rose-50 text-rose-700 border-rose-200' },
  { label: '🟠 สีส้ม (Amber)', gradient: 'from-amber-500 to-orange-600', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  { label: '🟢 สีเขียว (Teal)', gradient: 'from-teal-500 to-emerald-600', badge: 'bg-teal-50 text-teal-700 border-teal-200' },
  { label: '🔵 สีฟ้า (Blue)', gradient: 'from-blue-600 to-cyan-600', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
  { label: '⚪️ สีเทา (Slate)', gradient: 'from-slate-400 to-slate-500', badge: 'bg-slate-50 text-slate-700 border-slate-200' }
];

export default function Department() {
  const { user } = useAuth();
  
  const [pageInfo, setPageInfo] = useState({});
  const [items, setItems] = useState([]);
  const [galleryItems, setGalleryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [currentLabIdx, setCurrentLabIdx] = useState(0);
  const nextLab = () => setCurrentLabIdx((prev) => (prev + 1) % (galleryItems.length || 1));
  const prevLab = () => setCurrentLabIdx((prev) => (prev - 1 + (galleryItems.length || 1)) % (galleryItems.length || 1));

  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [editBannerField, setEditBannerField] = useState(''); 
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const canManage = Boolean(
    user && (
      ['admin', 'faculty', 'teacher', 'staff', 'instructor'].includes(String(user.role || user?.user_metadata?.role || '').toLowerCase()) ||
      user.isAdmin === true ||
      String(user.email || '').endsWith('@sci.kmutnb.ac.th') ||
      String(user.email || '').endsWith('@email.kmutnb.ac.th') ||
      String(user.email || '').toLowerCase() === 'bme.kmutnb.th@gmail.com'
    )
  );

const handleListChange = (field, index, key, value) => {
    const newList = [...(formData[field] || [])];
    newList[index][key] = value;
    setFormData({ ...formData, [field]: newList });
  };

  const addListItem = (field) => {
    const newList = [...(formData[field] || [])];
    const nextOrder = newList.length > 0 ? Math.max(...newList.map(i => Number(i.order) || 0)) + 1 : 1;
    newList.push({ order: nextOrder, name: '' });
    setFormData({ ...formData, [field]: newList });
  };

  const removeListItem = (field, index) => {
    const newList = (formData[field] || []).filter((_, i) => i !== index);
    setFormData({ ...formData, [field]: newList });
  };

  // 📌 ตัวช่วยจัดรูปแบบข้อมูลเก่าให้เป็น Object Array อัตโนมัติ
  const parseList = (data) => {
    if (Array.isArray(data) && data.length > 0 && typeof data[0] === 'object') return data;
    if (Array.isArray(data)) return data.map((item, i) => ({ order: i + 1, name: item })); 
    if (typeof data === 'string') return data.split('\n').filter(s=>s.trim()).map((item, i) => ({ order: i + 1, name: item.replace(/^\d+\.\s*/, '').trim() }));
    return [{ order: 1, name: '' }];
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [infoRes, contentRes, galleryRes] = await Promise.all([
        supabase.from('department_page_info').select('*').eq('id', 1).single(),
        supabase.from('department_content').select('*').order('sort_order', { ascending: true }),
        supabase.from('department_gallery').select('*').order('sort_order', { ascending: true })
      ]);
      
      if (infoRes.data) setPageInfo(infoRes.data);
      if (contentRes.data) setItems(contentRes.data);
      if (galleryRes.data) setGalleryItems(galleryRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const { objectiveData, groupData, bangkokLabs, rayongLabs, timelineData, careersData, partnershipData, studentLifeData } = useMemo(() => {
    return {
      objectiveData: items.filter(i => i.category === 'objective'),
      groupData: items.filter(i => i.category === 'group'),
      bangkokLabs: items.filter(i => i.category === 'lab' && i.sub_category === 'bangkok'),
      rayongLabs: items.filter(i => i.category === 'lab' && i.sub_category === 'rayong'),
      timelineData: items.filter(i => i.category === 'timeline'),
      careersData: items.filter(i => i.category === 'career'),
      partnershipData: items.filter(i => i.category === 'partnership'),
      studentLifeData: items.filter(i => i.category === 'student_life'),
    };
  }, [items]);

  const affilUni = items.find(i => i.category === 'affiliation' && i.sub_category === 'uni') || { category: 'affiliation', sub_category: 'uni', title: 'มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ', subtitle: 'มหาวิทยาลัย' };
  const affilFac = items.find(i => i.category === 'affiliation' && i.sub_category === 'fac') || { category: 'affiliation', sub_category: 'fac', title: 'คณะวิทยาศาสตร์ประยุกต์', subtitle: 'คณะ' };
  const affilDept = items.find(i => i.category === 'affiliation' && i.sub_category === 'dept') || { category: 'affiliation', sub_category: 'dept', title: 'ภาควิชาฟิสิกส์อุตสาหกรรมและอุปกรณ์การแพทย์', subtitle: 'ภาควิชา' };

  const [modalType, setModalType] = useState('main');

  const openModal = (category, item = null, type = 'main') => {
    const pageInfoCategories = ['pageHeader', 'courseDetails', 'philosophy'];
    setModalType(type);

    if (pageInfoCategories.includes(category)) {
      setEditingItem(null);
      setFormData({ ...pageInfo, category: category });
    } else if (item) {
      setEditingItem(item);
      setFormData({ 
        ...item, 
        category,
        // แปลงข้อมูลให้อยู่ในรูป Object Array
        showcase_title: parseList(item.showcase_title),
        careers: parseList(item.careers)
      }); 
    } else {
      setEditingItem(null);
      setFormData({ 
        ...EMPTY_FORM, 
        category,
        showcase_title: [{ order: 1, name: '' }],
        careers: [{ order: 1, name: '' }]
      });
    }
    setShowModal(true);
  };

  const openBannerModal = (field) => {
    setEditingItem(null);
    setEditBannerField(field);
    setFormData({
      category: 'banner',
      title: pageInfo[`${field}_title`] || '',
      subtitle: pageInfo[`${field}_subtitle`] || ''
    });
    setShowModal(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsUploading(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `department-images/${fileName}`; 

    try {
      const { error: uploadError } = await supabase.storage.from('images').upload(filePath, file);
      if (uploadError) throw uploadError;
      
      const { data } = supabase.storage.from('images').getPublicUrl(filePath);
      setFormData({ ...formData, image_url: data.publicUrl });
      
    } catch (error) {
      alert('อัปโหลดรูปภาพไม่สำเร็จ: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canManage) return;
    
    try {
      setSubmitting(true);
      
      const pageInfoCategories = ['pageHeader', 'courseDetails', 'philosophy'];

      if (pageInfoCategories.includes(formData.category)) {
        const payload = {
          id: 1,
          header_title: formData.header_title || '',
          header_subtitle: formData.header_subtitle || '',
          course_year: formData.course_year || '',
          total_credits: formData.total_credits || '',
          course_name_th: formData.course_name_th || '',
          course_name_en: formData.course_name_en || '',
          degree_full_th: formData.degree_full_th || '',
          degree_short_th: formData.degree_short_th || '',
          degree_full_en: formData.degree_full_en || '',
          degree_short_en: formData.degree_short_en || '',
          course_format: formData.course_format || '',
          course_format_desc: formData.course_format_desc || '',
          philosophy: formData.philosophy || ''
        };
        const { data, error } = await supabase.from('department_page_info').upsert(payload, { onConflict: 'id' }).select();
        if (error) throw error;
        if (data && data.length > 0) setPageInfo(data[0]);

      } else if (formData.category === 'banner') {
        const payload = {
          [`${editBannerField}_title`]: formData.title,
          [`${editBannerField}_subtitle`]: formData.subtitle
        };
        const { data, error } = await supabase.from('department_page_info').update(payload).eq('id', 1).select();
        if (error) throw error;
        if (data && data.length > 0) setPageInfo(data[0]);

      } else if (formData.category === 'gallery') {
        const payload = { image_url: formData.image_url, sort_order: Number(formData.sort_order || 1) };
        if (editingItem && editingItem.id) {
          const { error } = await supabase.from('department_gallery').update(payload).eq('id', editingItem.id);
          if (error) throw error;
        } else {
          const { error } = await supabase.from('department_gallery').insert([payload]);
          if (error) throw error;
        }

      } else {
        const payload = {
          category: formData.category,
          sub_category: formData.sub_category || '',
          title: formData.title || '',
          subtitle: formData.subtitle || '',
          detail1: formData.detail1 || '',
          detail2: formData.detail2 || '',
          detail3: formData.detail3 || '',
          detail4: formData.detail4 || '',
          sort_order: Number(formData.sort_order || 1),
          icon_name: formData.icon_name || 'clipboard',
          theme_color: formData.theme_color || 'purple-solid',
          showcase_link: formData.showcase_link || '',
          image_url: formData.image_url || '',
          
          tech_stack: typeof formData.tech_stack === 'string' 
            ? formData.tech_stack.split(',').map(s => s.trim()).filter(s => s !== "") 
            : (formData.tech_stack || []),
            
          // จัดการเรียงลำดับและลบช่องว่างก่อนบันทึกลง DB
          showcase_title: (formData.showcase_title || [])
            .filter(item => item.name.trim() !== '')
            .map(item => ({ order: Number(item.order) || 99, name: item.name.trim() }))
            .sort((a, b) => a.order - b.order),
            
          careers: (formData.careers || [])
            .filter(item => item.name.trim() !== '')
            .map(item => ({ order: Number(item.order) || 99, name: item.name.trim() }))
            .sort((a, b) => a.order - b.order)
        };

        if (editingItem && editingItem.id) {
          const { error } = await supabase.from('department_content').update(payload).eq('id', editingItem.id);
          if (error) throw error;
        } else {
          const { error } = await supabase.from('department_content').insert([payload]);
          if (error) throw error;
        }
      }
      
      setShowModal(false);
      await fetchData(); 
    } catch (error) {
      alert('บันทึกข้อมูลไม่สำเร็จ: ' + (error.message || 'กรุณาตรวจสอบสิทธิ์ในฐานข้อมูล'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item, table = 'department_content') => {
    if (!canManage || !window.confirm(`ยืนยันการลบข้อมูลนี้? (ข้อมูลจะถูกลบถาวร)`)) return;
    try {
      const { error } = await supabase.from(table).delete().eq('id', item.id);
      if (error) throw error;
      
      await fetchData();
      if (table === 'department_gallery' && currentLabIdx >= galleryItems.length - 1) {
        setCurrentLabIdx(0);
      }
    } catch (error) {
      alert('ลบข้อมูลไม่สำเร็จ: ' + error.message);
    }
  };

  const bentoGlass = "rounded-[2.5rem] bg-white/85 backdrop-blur-2xl border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgba(147,51,234,0.08)] hover:-translate-y-1 transition-all duration-500 relative overflow-hidden";
  const sectionWrapperGlass = "rounded-[2.5rem] md:rounded-[3rem] bg-white/50 backdrop-blur-2xl border border-white/70 shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-6 sm:p-8 md:p-12 relative overflow-hidden";

  return (
    <div className="relative font-sans text-slate-900 bg-[#fdfcff] min-h-screen pt-16 pb-32">
      <AuroraBackground />
      <div className="relative z-10 w-full px-4 md:px-6">
        <div className="max-w-[1250px] mx-auto flex flex-col gap-10 md:gap-14 pt-2">

          {/* 🌟 หัวเว็บ */}
          <FadeInSection delay="0.1s">
            <div className="relative group text-center max-w-4xl mx-auto pt-2 pb-2">
              {canManage && <ActionButtons onEdit={() => openModal('pageHeader')} positionClass="-top-4 right-0 md:-right-8" />}
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-4 tracking-tight leading-[1.2] text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-purple-800 to-rose-600 drop-shadow-sm">
                {pageInfo.header_title || 'เกี่ยวกับสาขาวิชา'}
              </h1>
              <p className="font-medium text-slate-600 text-lg md:text-xl leading-relaxed mx-auto max-w-2xl whitespace-pre-line">
                {pageInfo.header_subtitle || 'สาขาวิชาวิศวกรรมชีวการแพทย์\nภาควิชาฟิสิกส์อุตสาหกรรมและอุปกรณ์การแพทย์ คณะวิทยาศาสตร์ประยุกต์\nมหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ'}
              </p>
            </div>
          </FadeInSection>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            {/* 🌟 1. รายละเอียดหลักสูตร */}
            <FadeInSection delay="0.2s" className="h-full">
              <div className={`p-8 sm:p-10 md:p-12 flex flex-col h-full ${bentoGlass} group`}>
                <LightHolographicBeams />
                <div className="absolute left-0 top-20 bottom-20 w-1.5 bg-gradient-to-b from-rose-400 to-purple-500 rounded-r-lg z-10"></div>
                
                {canManage && <ActionButtons onEdit={() => openModal('courseDetails')} positionClass="top-4 right-4" />}

                <div className="flex items-center gap-4 mb-8 pl-2 z-10 relative">
                  <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-800 shadow-inner border border-slate-200">
                    <svg className="w-7 h-7 animate-float" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">รายละเอียดหลักสูตร</h2>
                </div>

                <div className="flex flex-col gap-5 flex-1 z-10 relative pl-2">
                  <div className="bg-white/70 backdrop-blur-md rounded-[1.5rem] p-6 border border-slate-200/60 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">ชื่อหลักสูตร</p>
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-[11px] font-extrabold">ก่อตั้งเมื่อ พ.ศ. {pageInfo.course_year || '2567'}</span>
                    </div>
                    <p className="text-lg font-extrabold text-slate-900 mb-1">{pageInfo.course_name_th || 'กำลังโหลดข้อมูล...'}</p>
                    <p className="text-[14px] text-slate-600 font-medium">{pageInfo.course_name_en}</p>
                  </div>

                  <div className="bg-white/70 backdrop-blur-md rounded-[1.5rem] p-6 border border-slate-200/60 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">ชื่อปริญญา</p>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className="text-base sm:text-lg font-extrabold text-slate-900">{pageInfo.degree_full_th}</p>
                      <span className="text-slate-800 font-bold bg-slate-100 px-3 py-0.5 rounded-lg text-xs border border-slate-200 shrink-0">{pageInfo.degree_short_th}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[13px] sm:text-[14px] text-slate-600 font-medium">{pageInfo.degree_full_en}</p>
                      <span className="text-slate-800 font-bold text-[14px] shrink-0">{pageInfo.degree_short_en}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                    <div className="sm:col-span-6 bg-white/70 backdrop-blur-md rounded-[1.5rem] p-5 border border-slate-200/60 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-center group relative">
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">รูปแบบหลักสูตร</p>
                      <p className="text-[15px] font-extrabold text-slate-900 mb-1">{pageInfo.course_format || 'ปริญญาตรี 4 ปี'}</p>
                      <p className="text-[12px] text-slate-600 leading-relaxed font-medium">{pageInfo.course_format_desc || 'เสริมทักษะภาษาอังกฤษไม่น้อยกว่าร้อยละ 20 ของหน่วยกิตรวม'}</p>
                    </div>
                    <div className="sm:col-span-3 bg-gradient-to-br from-purple-700 to-rose-600 rounded-[1.5rem] p-5 flex flex-col justify-center items-center text-center shadow-lg border border-purple-500/40 relative overflow-hidden group">
                      <p className="text-[10px] font-bold text-purple-100 uppercase tracking-widest mb-1 relative z-10">ก่อตั้งปี พ.ศ.</p>
                      <p className="text-3xl font-black text-white leading-none tracking-tight relative z-10">{pageInfo.course_year || '-'}</p>
                    </div>
                    <div className="sm:col-span-3 bg-gradient-to-br from-slate-800 via-indigo-900 to-slate-900 rounded-[1.5rem] p-5 flex flex-col justify-center items-center text-center shadow-lg border border-indigo-700/50 relative overflow-hidden group">
                      <p className="text-[10px] font-bold text-indigo-200 uppercase tracking-widest mb-1 relative z-10">หน่วยกิตรวม</p>
                      <p className="text-3xl font-black text-white leading-none tracking-tight relative z-10">{pageInfo.total_credits || '-'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </FadeInSection>

            {/* 🌟 2. แนวทางสาขาวิชา */}
            <FadeInSection delay="0.3s" className="h-full">
              <div className={`p-8 sm:p-10 md:p-12 flex flex-col h-full ${bentoGlass} group`}>
                <LightHolographicBeams />
                <div className="absolute left-0 top-20 bottom-20 w-1.5 bg-gradient-to-b from-rose-400 to-purple-500 rounded-r-lg z-10"></div>
                
                {canManage && <ActionButtons onEdit={() => openModal('philosophy')} positionClass="top-4 right-4" />}

                <div className="flex items-center justify-between mb-8 pl-2 z-10 relative">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-800 shadow-inner border border-slate-200">
                      <svg className="w-7 h-7 animate-pulse-slow" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path></svg>
                    </div>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">แนวทางสาขาวิชา</h2>
                  </div>
                </div>

                <div className="flex flex-col flex-1 pl-2 z-10 relative">
                  <div className="mb-6 bg-white/70 backdrop-blur-md rounded-[1.5rem] p-6 border border-slate-200/60 shadow-[0_2px_10px_rgba(0,0,0,0.02)] relative group">
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-3">ปรัชญาสาขาวิชา</p>
                    <p className="text-[17px] sm:text-[18px] font-extrabold text-slate-900 leading-relaxed italic whitespace-pre-line">
                      "{pageInfo.philosophy || '-'}"
                    </p>
                  </div>

                  <div className="bg-white/70 backdrop-blur-md rounded-[1.5rem] p-6 sm:p-8 border border-slate-200/60 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex-1 relative">
                    <div className="flex justify-between items-center mb-5">
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">วัตถุประสงค์หลัก</p>
                      {canManage && <button onClick={() => openModal('objective')} className="text-[10px] bg-slate-900 text-white px-2 py-1 rounded-md hover:bg-slate-700">+ เพิ่มข้อ</button>}
                    </div>
                    {loading ? <p className="text-slate-400 text-sm">กำลังโหลด...</p> : (
                      <ul className="space-y-5">
                        {objectiveData.map((obj, idx) => (
                          <li key={obj.id} className="flex items-start gap-4 relative group pr-12 rounded-xl hover:bg-slate-50 p-2 transition-colors -mx-2">
                            <div className="w-6 h-6 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-[12px] shrink-0 mt-0.5 shadow-sm">{idx + 1}</div>
                            <p className="text-[14px] sm:text-[15px] text-slate-700 font-medium leading-relaxed whitespace-pre-line">{obj.detail1}</p>
                            {canManage && <ActionButtons onEdit={() => openModal('objective', obj)} onDelete={() => handleDelete(obj)} />}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            </FadeInSection>
          </div>

          {/* 🌟 3. หน่วยงานต้นสังกัด */}
          <section>
            <FadeInSection delay="0.2s">
              <div className={sectionWrapperGlass}>
                <div className="mb-10 flex items-start gap-3 w-full justify-center">
                  <div className="flex flex-col items-center">
                    <SectionBanner text={pageInfo.banner_affiliation_title || "หน่วยงานต้นสังกัด"} variant="website" />
                    {pageInfo.banner_affiliation_subtitle && <p className="text-slate-500 font-medium text-sm text-center -mt-6 md:-mt-10 mb-6 whitespace-pre-line">{pageInfo.banner_affiliation_subtitle}</p>}
                  </div>
                  {canManage && <BannerEditBtn onClick={() => openBannerModal('banner_affiliation')} className="mt-2 md:mt-4" />}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className={`p-8 md:p-10 flex flex-col items-center text-center h-full ${bentoGlass} group`}>
                    <LightHolographicBeams />
                    {canManage && <ActionButtons onEdit={() => openModal('affiliation', affilUni)} positionClass="top-4 right-4" />}
                    <img src={kmutnbLogo} alt="KMUTNB Logo" className="w-24 h-24 object-contain mb-6 drop-shadow-sm z-10" />
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2 z-10">{affilUni.subtitle}</p>
                    <p className="text-[17px] font-extrabold text-slate-900 leading-snug mb-2 z-10 whitespace-pre-line">{affilUni.title}</p>
                  </div>
                  <div className={`p-8 md:p-10 flex flex-col items-center text-center h-full ${bentoGlass} group`}>
                    <LightHolographicBeams />
                    {canManage && <ActionButtons onEdit={() => openModal('affiliation', affilFac)} positionClass="top-4 right-4" />}
                    <img src={appliedScienceLogo} alt="Applied Science Logo" className="w-24 h-24 object-contain mb-6 drop-shadow-sm z-10" />
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2 z-10">{affilFac.subtitle}</p>
                    <p className="text-[17px] font-extrabold text-slate-900 leading-snug mb-2 z-10 whitespace-pre-line">{affilFac.title}</p>
                  </div>
                  <div className={`p-8 md:p-10 flex flex-col items-center text-center h-full ${bentoGlass} group`}>
                    <LightHolographicBeams />
                    {canManage && <ActionButtons onEdit={() => openModal('affiliation', affilDept)} positionClass="top-4 right-4" />}
                    <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center p-1.5 mb-6 shadow-sm border border-slate-100 z-10"><img src={imiLogo} alt="IMI Logo" className="w-full h-full object-contain rounded-full" /></div>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2 z-10">{affilDept.subtitle}</p>
                    <p className="text-[17px] font-extrabold text-slate-900 leading-snug mb-2 z-10 whitespace-pre-line">{affilDept.title}</p>
                  </div>
                </div>
              </div>
            </FadeInSection>
          </section>

          {/* 🌟 4. ภาพรวมการเรียนการสอน (อัปเดต UI ดีไซน์ใหม่) */}
          <section className="mb-20">
            <FadeInSection delay="0.2s">
              <div className={sectionWrapperGlass}>
                
                {/* --- Main Banner: ภาพรวมการเรียนการสอน --- */}
                {/* ปรับ mb-10 เป็น mb-2 เพื่อลดช่องว่างด้านล่างแบนเนอร์ */}
                <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-2 max-w-4xl mx-auto relative z-30">
                  <div className="flex-1 w-full flex justify-center items-start gap-3">
                    <div className="flex flex-col items-center">
                      <SectionBanner text={pageInfo.banner_overview_title || "ภาพรวมการเรียนการสอน"} variant="book" />
                    </div>
                    {canManage && <BannerEditBtn onClick={() => openBannerModal('banner_overview')} className="mt-2" />}
                  </div>
                  {canManage && (
                    <button onClick={() => openModal('timeline')} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-purple-700 shrink-0 md:absolute right-0 top-2 shadow-md">
                      + เพิ่มชั้นปี
                    </button>
                  )}
                </div>

                {/* --- 4.1 รูปแบบการเรียน (Learning Styles) --- */}
                <div className="mb-32">
                  {/* ปรับ pt-10 ออก หรือลดเหลือ pt-2 เพื่อดึงข้อความขึ้น */}
                  <div className="text-center mb-16 relative z-10 pt-2">
                    <div className="flex justify-center items-center gap-3 mb-2 relative inline-flex">
                      
                      <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                        {pageInfo.banner_learning_style_title || "รูปแบบการเรียน"}
                      </h3>
                      
                      {canManage && (
                        <button onClick={() => openBannerModal('banner_learning_style')} className="absolute -right-10 w-7 h-7 bg-[#a2abb3] text-white rounded-full shadow-md flex items-center justify-center hover:bg-slate-600 transition-all ring-[2px] ring-white">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                        </button>
                      )}
                    </div>
                    
                    <p className="text-sm text-slate-500 font-medium whitespace-pre-line">
                      {pageInfo.banner_learning_style_subtitle || "การแบ่งการเรียนการสอนที่หลากหลายและครอบคลุม"}
                    </p>
                  </div>

                  {/* 🔹 กราฟิกจัดเรียงซิกแซก (Zigzag Layout) พร้อมแอนิเมชัน */}
                  <div className="relative w-full max-w-6xl mx-auto py-10 md:py-20 px-2 md:px-6">
                    
                    {/* Style สำหรับแอนิเมชันเส้นประไหลและภาพลอย */}
                    <style>
                      {`
                        @keyframes dashFlow {
                          to { stroke-dashoffset: -32; }
                        }
                        @keyframes floatUpDown {
                          0%, 100% { transform: translateY(0px); }
                          50% { transform: translateY(-12px); }
                        }
                        .animate-float-0 { animation: floatUpDown 5s ease-in-out infinite; }
                        .animate-float-1 { animation: floatUpDown 5.5s ease-in-out infinite 1s; }
                        .animate-float-2 { animation: floatUpDown 4.8s ease-in-out infinite 0.5s; }
                        .animate-float-3 { animation: floatUpDown 5.2s ease-in-out infinite 1.5s; }
                        .animate-float-4 { animation: floatUpDown 6s ease-in-out infinite 0.2s; }
                      `}
                    </style>

                    {/* 🔹 เส้นประซิกแซกพื้นหลัง */}
                    <div className="hidden md:block absolute inset-0 z-0 pointer-events-none overflow-visible">
                      <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                        <path d="M 10 75 L 30 25 L 50 75 L 70 25 L 90 75" fill="none" stroke="#e2e8f0" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
                        <path 
                          d="M 10 75 L 30 25 L 50 75 L 70 25 L 90 75" 
                          fill="none" 
                          stroke="#4f46e5" 
                          strokeWidth="3" 
                          strokeDasharray="8 12" 
                          vectorEffect="non-scaling-stroke" 
                          className="opacity-70" 
                          style={{ animation: 'dashFlow 1.5s linear infinite' }} 
                        />
                      </svg>
                    </div>
                    
                    {/* 🔹 กล่องใส่รูปภาพและข้อความ */}
                    <div className="flex flex-col md:flex-row justify-between items-center w-full relative z-10 gap-16 md:gap-0">
                      {[
                        { id: 1, title: 'การเรียนรู้ภาคทฤษฎี', subtitle: 'LECTURE', img: lectureImg, yOffset: 'md:translate-y-[55%]' },
                        { id: 2, title: 'ปฏิบัติการเชิงลึก', subtitle: 'LABORATORY', img: labImg, yOffset: 'md:-translate-y-[45%]' },
                        { id: 3, title: 'เสริมสร้างทักษะ', subtitle: 'WORKSHOP', img: workshopImg, yOffset: 'md:translate-y-[55%]' },
                        { id: 4, title: 'ประสบการณ์วิชาชีพ', subtitle: 'TRAINING', img: trainingImg, yOffset: 'md:-translate-y-[45%]' },
                        { id: 5, title: 'โครงงานนวัตกรรม', subtitle: 'SPECIAL PROJECT', img: projectImg, yOffset: 'md:translate-y-[55%]' },
                      ].map((style, idx) => (
                        
                        <motion.div 
                          key={idx}
                          initial={{ opacity: 0, y: 30 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, margin: "-50px" }}
                          transition={{ duration: 0.6, delay: idx * 0.15 }}
                          className={`flex flex-col items-center relative ${style.yOffset} w-full md:w-1/5`}
                        >
                          <div className={`animate-float-${idx} flex flex-col items-center w-full group cursor-pointer`}>
                            
                            <div className="w-48 h-48 md:w-52 md:h-52 lg:w-60 lg:h-60 mb-6 drop-shadow-[0_20px_35px_rgba(0,0,0,0.15)] group-hover:scale-110 transition-transform duration-500 ease-out flex items-center justify-center">
                              <img src={style.img} alt={style.title} className="w-full h-full object-contain" />
                            </div>
                            
                            <div className="bg-white/95 backdrop-blur-md shadow-[0_8px_30px_rgba(0,0,0,0.06)] rounded-full px-6 py-3.5 text-center border border-slate-100 relative min-w-[170px] group-hover:-translate-y-2 transition-transform duration-300">
                              
                              {canManage && (
                                <button className="absolute -top-3 -right-3 w-7 h-7 bg-[#a2abb3] text-white rounded-full shadow-md flex items-center justify-center hover:bg-slate-600 transition-all ring-[2px] ring-white">
                                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                                </button>
                              )}

                              <h4 className="text-[14px] md:text-[15px] font-black text-slate-800 leading-tight mb-1">{style.title}</h4>
                              <p className="text-[10px] md:text-[11px] font-bold text-slate-500 uppercase tracking-widest">{style.subtitle}</p>
                            </div>

                          </div>
                        </motion.div>

                      ))}
                    </div>
                  </div>
                </div>

                {/* --- 4.2 การเรียนการสอนแต่ละชั้นปี (Timeline Cards) --- */}
                <div>
                  <div className="text-center mb-10 relative z-10">
                    <div className="flex justify-center items-center gap-3 mb-2 relative inline-flex">
                      <h3 className="text-2xl font-extrabold text-slate-900 bg-white/80 px-4 rounded-full backdrop-blur-sm">
                        {pageInfo.banner_timeline_title || "การเรียนการสอนแต่ละชั้นปี"}
                      </h3>
                      {canManage && (
                        <button onClick={() => openBannerModal('banner_timeline')} className="absolute -right-8 sm:-right-12 w-7 h-7 bg-[#a2abb3] text-white rounded-full shadow-lg flex items-center justify-center hover:bg-slate-600 transition-all ring-2 ring-white">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-slate-500 font-medium whitespace-pre-line">
                      {pageInfo.banner_timeline_subtitle || "การแบ่งการเรียนการสอนประจำชั้นปี และภาคเรียนการศึกษา"}
                    </p>
                  </div>

                  <div className="relative max-w-6xl mx-auto">
                    {/* เส้นแนวนอนเชื่อมการ์ดด้านหลัง */}
                    <div className="absolute top-[80px] left-[5%] right-[5%] h-[3px] bg-gradient-to-r from-blue-200 via-purple-300 to-rose-200 hidden lg:block z-0"></div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 relative z-10">
                      {loading ? <p className="col-span-4 text-center text-slate-400">กำลังโหลด...</p> : timelineData.map((item, idx) => (
                        <div key={item.id} className="relative bg-white rounded-[2.5rem] p-6 pb-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-slate-100 hover:shadow-[0_15px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col items-center text-center mt-4">
                          
                          {/* ✏️ 🗑️ ปุ่ม Edit สีเทา & ปุ่ม Delete สีแดง ลอยอยู่มุมขวาบน */}
                          {canManage && (
                            <div className="absolute -top-4 right-0 flex gap-1.5 z-30">
                              {/* เปลี่ยนสีปุ่มนี้เป็นสีเทา bg-[#a2abb3] และ hover เป็น bg-slate-600 */}
                              <button onClick={() => openModal('timeline', item)} className="w-8 h-8 bg-[#a2abb3] text-white rounded-xl shadow-md flex items-center justify-center hover:bg-slate-600 transition-transform hover:scale-110 ring-[3px] ring-white">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                              </button>
                              
                              {/* ปุ่มลบปล่อยให้เป็นสีแดงเหมือนเดิม */}
                              <button onClick={() => handleDelete(item, 'department_content')} className="w-8 h-8 bg-rose-500 text-white rounded-xl shadow-md flex items-center justify-center hover:bg-rose-600 transition-transform hover:scale-110 ring-[3px] ring-white">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                              </button>
                            </div>
                          )}

                          {/* วงกลมตัวเลขชั้นปี พร้อมจุดสีเขียว (Green Dot) */}
                          <div className="relative w-16 h-16 flex items-center justify-center bg-slate-50 rounded-full mb-6 ring-[6px] ring-white shadow-sm mt-[-20px] md:mt-0">
                            <span className="text-2xl font-black text-slate-800">{item.sub_category}</span>
                            <div className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-[2px] border-white bg-[#00c48c]"></div>
                          </div>

                          <h4 className="text-[17px] font-extrabold text-slate-900 mb-3">{item.title}</h4>
                          <p className="text-[14px] text-slate-600 font-medium leading-relaxed mb-6 flex-1 whitespace-pre-line">{item.detail1}</p>
                          
                          {/* แถบด้านล่าง (Footer Badge) */}
                          {item.detail3 === 'TRUE' ? (
                            <div className="w-full py-3 bg-[#1e293b] text-white rounded-xl text-[13px] font-bold mt-auto flex items-center justify-center gap-2 shadow-sm">
                              🎓 {item.detail2 || 'สำเร็จการศึกษา'}
                            </div>
                          ) : (
                            <div className="w-full py-3 bg-slate-50 text-slate-500 rounded-xl text-[12px] font-bold mt-auto border border-slate-100">
                              {item.detail2 || `ฤดูร้อน: -`}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            </FadeInSection>
          </section>

          {/* 🌟 5. การแบ่งกลุ่มสาขาวิชา */}
          <section>
            <FadeInSection delay="0.2s">
              <div className={sectionWrapperGlass}>
                
                {/* 📌 ส่วนหัวแบนเนอร์ */}
                <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-2 max-w-5xl mx-auto relative z-30">
                  <div className="flex-1 w-full flex justify-center items-start gap-3">
                    <div className="flex flex-col items-center">
                      {/* ห่อ SectionBanner ด้วย div ที่มี margin ลบ เพื่อลดช่องว่างด้านล่างที่ติดมากับ Component */}
                      <div className="-mb-6 md:-mb-8">
                        <SectionBanner text={pageInfo.banner_group_title || "การแบ่งกลุ่มสาขาวิชา"} variant="calendar" />
                      </div>
                      {pageInfo.banner_group_subtitle && <p className="text-slate-500 font-medium text-sm text-center mb-0 whitespace-pre-line">{pageInfo.banner_group_subtitle}</p>}
                    </div>
                    {canManage && <BannerEditBtn onClick={() => openBannerModal('banner_group')} className="mt-2" />}
                  </div>
                  {canManage && <button onClick={() => openModal('group')} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-purple-700 shrink-0 md:absolute right-0 top-2 shadow-md">+ เพิ่มกลุ่มสาขา</button>}
                </div>
                
                {loading ? (
                  <p className="text-center text-slate-400 animate-pulse mt-10">กำลังโหลดข้อมูล...</p>
                ) : groupData.length > 0 && (
                  <div className="max-w-6xl mx-auto">

                    {/* 📌 ส่วนที่ 1: กราฟิกโรงพยาบาลตรงกลาง พร้อมเส้นประวงกลมและแอนิเมชัน */}
                    <div className="relative w-full max-w-5xl mx-auto flex justify-center items-center mb-16 sm:mb-24 z-20 mt-8 md:mt-12">
                      
                      {/* 🎯 กล่องศูนย์กลาง (Central Wrapper) */}
                      <div className="relative w-[240px] h-[240px] sm:w-[320px] sm:h-[320px] md:w-[420px] md:h-[420px] flex items-center justify-center">

                        {/* 🔹 เส้นประวงกลมพื้นหลัง (หมุนวนช้าๆ อย่างต่อเนื่อง) */}
                        <div 
                          className="absolute inset-0 border-[3px] border-dashed border-slate-300/70 rounded-full z-0 pointer-events-none animate-spin"
                          style={{ animationDuration: '30s', animationTimingFunction: 'linear' }}
                        ></div>

                        {/* 🔹 รูปภาพหลักตรงกลาง */}
                        <div className="relative z-10 w-[85%] h-[85%] md:w-[80%] md:h-[80%] flex items-center justify-center">
                          <img 
                            src={hospitalImg} 
                            alt="Hospital Layout" 
                            className="w-full h-full object-contain drop-shadow-[0_15px_30px_rgba(0,0,0,0.15)] hover:scale-105 transition-transform duration-500" 
                          />
                        </div>

                        {/* 🔹 ป้ายชื่อกลุ่มสาขา (กะพริบแบบสมูท) */}
                        {groupData.map((group, idx) => {
                          let positionClasses = "";
                          if (idx === 0) positionClasses = "absolute top-1/2 -translate-y-1/2 right-[90%] sm:right-[92%] md:right-[95%]"; 
                          else if (idx === 1) positionClasses = "absolute top-1/2 -translate-y-1/2 left-[90%] sm:left-[92%] md:left-[95%]"; 
                          else positionClasses = "absolute left-1/2 -translate-x-1/2 top-[90%] sm:top-[92%] md:top-[95%]"; 

                          const theme = ALL_THEMES.find(t => t.value === group.theme_color) || ALL_THEMES[0];

                          return (
                            <div 
                              key={`floating-${group.id}`} 
                              className={`${positionClasses} flex flex-col items-center z-20 group/label animate-pulse`}
                              style={{ animationDuration: '4s', animationTimingFunction: 'ease-in-out' }}
                            >
                              <div className="bg-white shadow-[0_8px_25px_rgba(0,0,0,0.06)] rounded-full px-5 py-3 sm:px-7 sm:py-3.5 md:px-8 md:py-4 text-center border border-slate-100 relative min-w-[150px] sm:min-w-[200px] md:min-w-[240px] transition-transform hover:-translate-y-1 duration-300">
                                
                                {canManage && (
                                  <button onClick={() => openModal('group', group)} className="absolute -top-3 -right-3 sm:-top-4 sm:-right-4 w-7 h-7 sm:w-8 sm:h-8 bg-[#a2abb3] text-white rounded-full shadow-md flex items-center justify-center hover:bg-slate-600 hover:scale-110 transition-all z-30 ring-[2px] ring-white">
                                    <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                                  </button>
                                )}

                                <h4 className="text-[13px] sm:text-[14px] md:text-[16px] font-extrabold text-slate-800 leading-tight whitespace-nowrap mb-0.5 sm:mb-1">{group.title}</h4>
                                <p className={`text-[10px] sm:text-[11px] md:text-[12px] font-bold uppercase tracking-wider whitespace-nowrap ${theme.text}`}>{group.subtitle}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* 📌 ส่วนที่ 2: ระบบเลือกแท็บสาขา */}
                    <div className="text-center mb-8 relative z-10 pt-12 sm:pt-8">
                      <div className="flex justify-center items-center gap-3 mb-2 relative inline-flex">
                        <h3 className="text-2xl font-extrabold text-slate-900 bg-white/80 px-4 rounded-full backdrop-blur-sm">
                          {pageInfo.banner_group_tab_title || "ค้นหาเส้นทางที่ใช่สำหรับคุณ"}
                        </h3>
                        
                        {/* ✏️ ปุ่มแก้ไข */}
                        {canManage && (
                          <button 
                            onClick={() => openBannerModal('banner_group_tab')} 
                            className="absolute -right-8 sm:-right-12 w-7 h-7 bg-[#a2abb3] text-white rounded-full shadow-lg flex items-center justify-center hover:bg-slate-600 hover:scale-110 transition-all ring-2 ring-white"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                          </button>
                        )}
                      </div>
                      
                      <p className="text-sm text-slate-500 font-medium mb-6 whitespace-pre-line">
                        {pageInfo.banner_group_tab_subtitle || "คลิกเลือกกลุ่มสาขาด้านล่าง เพื่อดูเจาะลึกเทคโนโลยีและโปรเจกต์ไฮไลต์"}
                      </p>
                      
                      <div className="flex justify-center relative max-w-4xl mx-auto">
                        <div className="flex flex-wrap justify-center gap-3 pr-8 md:pr-0">
                          {groupData.map((group, idx) => {
                            const isActive = currentLabIdx === idx;
                            const theme = ALL_THEMES.find(t => t.value === group.theme_color) || ALL_THEMES[0];
                            const lightThemes = ['white-solid', 'white-gradient', 'slate-gradient'];
                            const isLight = lightThemes.includes(theme.value);
                            const activeTextColor = isLight ? 'text-slate-900' : 'text-white';
                            
                            return (
                              <button
                                key={`tab-${group.id}`}
                                onClick={() => setCurrentLabIdx(idx)}
                                className={`px-6 py-2.5 rounded-full text-sm font-extrabold border transition-all duration-300 flex items-center gap-2 ${
                                  isActive 
                                    ? `${theme.bg} ${activeTextColor} border-transparent shadow-md scale-105` 
                                    : `bg-white text-slate-600 border-slate-200 hover:${theme.border}`
                                }`}
                              >
                                {group.title}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* 📌 ส่วนที่ 3: ข้อมูลเจาะลึก (Grid Layout ใหม่) */}
                    <div className="min-h-[400px]">
                      <AnimatePresence mode="wait">
                        {groupData.map((group, idx) => {
                          if (currentLabIdx !== idx) return null;
                          const theme = ALL_THEMES.find(t => t.value === group.theme_color) || ALL_THEMES[0];
                          const lightThemes = ['white-solid', 'white-gradient', 'slate-gradient']; 
                          const isLight = lightThemes.includes(theme.value);
                          const textColor = isLight ? 'text-slate-900' : 'text-white';
                          const subTextColor = isLight ? 'text-slate-700' : 'text-white/90';
                          const iconWrapperBg = isLight ? 'bg-slate-900/10' : 'bg-white/20'; 
                          const iconColor = isLight ? 'text-slate-800' : 'text-white';
                          const shineColor = isLight ? 'via-slate-900/10' : 'via-white/30';
                          
                          const gradientBg = theme.bg.includes('gradient') ? theme.bg : `bg-gradient-to-br from-slate-900 to-slate-800`; 
                          const editBtnClass = "absolute top-4 right-4 z-30 w-8 h-8 bg-white/30 backdrop-blur-md text-white rounded-full shadow-md flex items-center justify-center hover:bg-white/40 hover:scale-110 transition-all border border-white/30";
                          const editBtnLightClass = "absolute top-4 right-4 z-30 w-8 h-8 bg-[#a2abb3] text-white rounded-full shadow-md flex items-center justify-center hover:bg-slate-600 hover:scale-110 transition-all ring-[2px] ring-white";

                          return (
                            <motion.div
                              key={`content-${group.id}`}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              transition={{ duration: 0.3 }}
                              className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative"
                            >
                              
                              {/* 🟥 คอลัมน์ซ้าย: การ์ดหลัก + สายงานเป้าหมาย (ใช้พื้นที่ 2 ใน 3) */}
                              <div className="lg:col-span-2 flex flex-col gap-6">
                                
                                {/* --- บล็อก 1: การ์ดหลัก (Main Info) --- */}
                                <div className={`${gradientBg} rounded-[2rem] p-6 sm:p-8 shadow-lg relative group overflow-hidden transition-all duration-500`}>
                                  <div className={`absolute inset-0 -translate-x-[150%] bg-gradient-to-r from-transparent ${shineColor} to-transparent skew-x-[25deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out pointer-events-none z-10`}></div>

                                  {canManage && (
                                    <button onClick={() => openModal('group', group, 'main')} className={isLight ? editBtnLightClass : editBtnClass}>
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                                    </button>
                                  )}

                                  <div className="flex items-center gap-4 mb-5 relative z-20">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${iconWrapperBg} backdrop-blur-sm shadow-inner`}>
                                      {getIconSvg(group.icon_name, `w-7 h-7 ${iconColor}`)}
                                    </div>
                                    <div>
                                      <h3 className={`text-xl sm:text-2xl font-extrabold tracking-tight ${textColor}`}>{group.title}</h3>
                                      <p className={`text-sm font-medium tracking-wide ${subTextColor}`}>{group.subtitle}</p>
                                    </div>
                                  </div>
                                  
                                  <p className={`text-[14px] sm:text-[15px] leading-relaxed font-medium whitespace-pre-line relative z-20 ${subTextColor}`}>
                                    {group.detail1}
                                  </p>
                                </div>

                                {/* --- บล็อก 2: Careers (สายงานเป้าหมาย) --- */}
                                <div className={`flex-1 rounded-[2rem] p-6 border bg-white shadow-sm relative group overflow-hidden ${theme.border}`}>
                                  <div className="absolute inset-0 -translate-x-[150%] bg-gradient-to-r from-transparent via-slate-900/5 to-transparent skew-x-[25deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out pointer-events-none z-10"></div>

                                  {canManage && (
                                    <button onClick={() => openModal('group', group, 'careers')} className={editBtnLightClass}>
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                                    </button>
                                  )}
                                  
                                  <div className={`mb-4 pr-10 pb-2 border-b-2 border-dashed relative z-20 ${theme.border}`}>
                                    <p className={`text-[14px] font-extrabold ${theme.text}`}>สายงานเป้าหมาย</p>
                                  </div>
                                  
                                  <ul className="space-y-2 relative z-20">
                                    {(Array.isArray(group.careers) ? group.careers : []).length > 0 ? (
                                      group.careers.map((career, i) => (
                                        <li key={i} className={`flex gap-3 text-[14px] font-medium leading-snug ${theme.text}`}>
                                          <span>{career.order}.</span>
                                          <span>{career.name}</span>
                                        </li>
                                      ))
                                    ) : (
                                      <li className="text-[14px] font-medium text-slate-400">ยังไม่มีข้อมูลสายงาน</li>
                                    )}
                                  </ul>
                                </div>
                              </div>

                              {/* 🟥 คอลัมน์ขวา: ตัวอย่างผลงาน (ใช้พื้นที่ 1 ใน 3 สูงเต็มแนวตั้ง) */}
                              <div className="lg:col-span-1 flex flex-col h-full">
                                {/* --- บล็อก 3: Showcase --- */}
                                <div className="bg-[#1e1e1e] flex-1 rounded-[2rem] p-6 shadow-xl border border-slate-700 text-white relative group flex flex-col min-h-[250px] overflow-hidden">
                                  <div className="absolute inset-0 -translate-x-[150%] bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[25deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out pointer-events-none z-10"></div>

                                  {canManage && (
                                    <button onClick={() => openModal('group', group, 'showcase')} className={editBtnClass}>
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                                    </button>
                                  )}
                                  
                                  <div className="mb-4 pr-10 pb-2 border-b-2 border-dashed border-slate-500 relative z-20">
                                    <p className="text-[14px] font-extrabold text-white">ตัวอย่างผลงาน</p>
                                  </div>
                                  
                                  <div className="flex-1 relative z-20">
                                    <ul className="space-y-2">
                                      {(Array.isArray(group.showcase_title) ? group.showcase_title : []).length > 0 ? (
                                        group.showcase_title.map((showcase, i) => (
                                          <li key={i} className="flex gap-3 text-[14px] font-medium text-white leading-snug">
                                            <span>{showcase.order}.</span>
                                            <span>{showcase.name}</span>
                                          </li>
                                        ))
                                      ) : (
                                        <li className="text-[14px] font-medium text-slate-400">ยังไม่มีข้อมูลผลงาน</li>
                                      )}
                                    </ul>
                                  </div>
                                </div>
                              </div>

                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>

                  </div>
                )}
              </div>
            </FadeInSection>
          </section>

          {/* 🌟 6. ห้องปฏิบัติการบริการ */}
          <section>
            <FadeInSection delay="0.2s">
              <div className={sectionWrapperGlass}>
                <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-10 max-w-4xl mx-auto relative">
                  <div className="flex-1 w-full flex justify-center items-start gap-3">
                    <div className="flex flex-col items-center">
                      <SectionBanner text={pageInfo.banner_lab_title || "ห้องปฏิบัติการบริการ"} variant="exam" />
                      {pageInfo.banner_lab_subtitle && <p className="text-slate-500 font-medium text-sm text-center -mt-6 md:-mt-10 mb-6 whitespace-pre-line">{pageInfo.banner_lab_subtitle}</p>}
                    </div>
                    {canManage && <BannerEditBtn onClick={() => openBannerModal('banner_lab')} className="mt-2 md:mt-4" />}
                  </div>
                  {canManage && <button onClick={() => openModal('gallery')} className="px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold shadow hover:bg-purple-700 shrink-0 md:absolute right-0 top-4">+ จัดการรูปสไลด์</button>}
                </div>

                <div className="relative w-full h-[260px] sm:h-[360px] md:h-[460px] rounded-[2rem] overflow-hidden bg-slate-900 mb-10 shadow-md group">
                  {galleryItems.length > 0 ? (
                    <>
                      <AnimatePresence mode="wait">
                        <motion.img key={currentLabIdx} src={galleryItems[currentLabIdx]?.image_url} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.5 }} className="absolute inset-0 w-full h-full object-cover" alt={`Lab ${currentLabIdx + 1}`} />
                      </AnimatePresence>
                      {canManage && <ActionButtons onEdit={() => openModal('gallery', galleryItems[currentLabIdx])} onDelete={() => handleDelete(galleryItems[currentLabIdx], 'department_gallery')} positionClass="top-4 right-4" />}
                      <button onClick={prevLab} className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/50 transition-colors z-10 border border-white/20"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7"></path></svg></button>
                      <button onClick={nextLab} className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/50 transition-colors z-10 border border-white/20"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7"></path></svg></button>
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10 bg-black/40 px-3 py-2 rounded-full backdrop-blur-sm">
                        {galleryItems.map((_, idx) => (
                          <button key={idx} onClick={() => setCurrentLabIdx(idx)} className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${currentLabIdx === idx ? 'bg-white scale-125' : 'bg-white/40 hover:bg-white/70'}`} />
                        ))}
                      </div>
                    </>
                  ) : <div className="w-full h-full flex items-center justify-center text-white">ไม่มีรูปภาพสไลด์โชว์</div>}
                </div>

                <div className="space-y-8">
                  {/* กรุงเทพฯ */}
                  <div className="bg-white/90 rounded-[2rem] border border-slate-100 p-6 md:p-8 shadow-sm relative">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 mb-6 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <span className="w-1.5 h-7 bg-gradient-to-b from-purple-600 to-indigo-600 rounded-full"></span>
                        <div><h3 className="text-xl md:text-2xl font-extrabold text-slate-900">วิทยาเขตกรุงเทพฯ (มจพ. พระนครเหนือ)</h3><p className="text-xs sm:text-sm text-slate-500 font-medium">ห้องปฏิบัติการเฉพาะทางภายในพื้นที่มหาวิทยาลัย</p></div>
                      </div>
                      <span className="self-start sm:self-center px-3.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-xs font-extrabold shrink-0">{bangkokLabs.length} ห้องปฏิบัติการ</span>
                    </div>
                    {canManage && <button onClick={() => openModal('lab', { category: 'lab', sub_category: 'bangkok', detail3: 'from-purple-600 to-indigo-600', detail4: 'bg-purple-50 text-purple-700 border-purple-200' })} className="absolute top-6 right-6 text-[10px] bg-slate-900 text-white px-3 py-1.5 rounded-lg font-bold shadow hover:bg-slate-700">+ เพิ่ม</button>}
                    {loading ? <p className="text-slate-400">กำลังโหลด...</p> : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {bangkokLabs.map((lab, idx) => (
                          <div key={lab.id} className="p-5 rounded-2xl bg-slate-50/70 hover:bg-white border border-slate-100 hover:border-purple-200 transition-all duration-300 shadow-sm flex items-start gap-4 relative group">
                            <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${lab.detail3 || 'from-slate-400 to-slate-500'} text-white font-black text-sm flex items-center justify-center shrink-0 shadow-sm`}>{idx + 1}</div>
                            <div className="min-w-0 flex-1 pr-10">
                              <div className="flex flex-wrap items-center gap-2 mb-1.5"><span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${lab.detail4 || 'bg-slate-50 text-slate-700 border-slate-200'}`}>{lab.subtitle}</span></div>
                              <h4 className="text-base font-extrabold text-slate-900 leading-snug mb-1">{lab.title}</h4>
                              <p className="text-xs sm:text-sm text-slate-600 font-medium flex items-center gap-1.5"><svg className="w-4 h-4 text-rose-500 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg><span>{lab.detail2}</span></p>
                            </div>
                            {canManage && <ActionButtons onEdit={() => openModal('lab', lab)} onDelete={() => handleDelete(lab)} />}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* ระยอง */}
                  <div className="bg-white/90 rounded-[2rem] border border-slate-100 p-6 md:p-8 shadow-sm relative">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 mb-6 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <span className="w-1.5 h-7 bg-gradient-to-b from-rose-500 to-purple-600 rounded-full"></span>
                        <div><h3 className="text-xl md:text-2xl font-extrabold text-slate-900">วิทยาเขตระยอง (มจพ. ระยอง)</h3><p className="text-xs sm:text-sm text-slate-500 font-medium">ศูนย์ความร่วมมือและวิจัยด้านปัญญาประดิษฐ์ทางการแพทย์</p></div>
                      </div>
                      <span className="self-start sm:self-center px-3.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-extrabold shrink-0">{rayongLabs.length} ศูนย์ปฏิบัติการ</span>
                    </div>
                    {canManage && <button onClick={() => openModal('lab', { category: 'lab', sub_category: 'rayong', detail3: 'from-purple-600 to-indigo-600', detail4: 'bg-purple-50 text-purple-700 border-purple-200' })} className="absolute top-6 right-6 text-[10px] bg-slate-900 text-white px-3 py-1.5 rounded-lg font-bold shadow hover:bg-slate-700">+ เพิ่ม</button>}
                    {loading ? <p className="text-slate-400">กำลังโหลด...</p> : (
                      <div className="grid grid-cols-1 gap-4">
                        {rayongLabs.map((lab, idx) => (
                          <div key={lab.id} className="p-5 rounded-2xl bg-slate-50/70 hover:bg-white border border-slate-100 hover:border-purple-200 transition-all duration-300 shadow-sm flex items-start gap-4 relative group">
                            <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${lab.detail3 || 'from-slate-400 to-slate-500'} text-white font-black text-sm flex items-center justify-center shrink-0 shadow-sm`}>{idx + 1}</div>
                            <div className="min-w-0 flex-1 pr-10">
                              <div className="flex flex-wrap items-center gap-2 mb-1.5"><span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${lab.detail4 || 'bg-slate-50 text-slate-700 border-slate-200'}`}>{lab.subtitle}</span></div>
                              <h4 className="text-base font-extrabold text-slate-900 leading-snug mb-1">{lab.title}</h4>
                              <p className="text-xs sm:text-sm text-slate-600 font-medium flex items-center gap-1.5"><svg className="w-4 h-4 text-rose-500 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg><span>{lab.detail2}</span></p>
                            </div>
                            {canManage && <ActionButtons onEdit={() => openModal('lab', lab)} onDelete={() => handleDelete(lab)} />}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </FadeInSection>
          </section>

          {/* 🌟 7. ความร่วมมือและการสนับสนุน (Partnerships) */}
          <section>
            <FadeInSection delay="0.2s">
              <div className={sectionWrapperGlass}>
                <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-10 max-w-4xl mx-auto relative">
                  <div className="flex-1 w-full flex justify-center items-start gap-3">
                    <div className="flex flex-col items-center">
                      <SectionBanner text={pageInfo.banner_partnership_title || "ความร่วมมือและการสนับสนุน"} variant="handshake" />
                      {pageInfo.banner_partnership_subtitle && <p className="text-slate-500 font-medium text-sm text-center -mt-6 md:-mt-10 mb-6 whitespace-pre-line">{pageInfo.banner_partnership_subtitle}</p>}
                    </div>
                    {canManage && <BannerEditBtn onClick={() => openBannerModal('banner_partnership')} className="mt-2 md:mt-4" />}
                  </div>
                  {canManage && <button onClick={() => openModal('partnership')} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-purple-700 shrink-0 md:absolute right-0 top-4 shadow-md">+ เพิ่มความร่วมมือ</button>}
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {loading ? <p className="col-span-3 text-center text-slate-400">กำลังโหลด...</p> : partnershipData.map((item, idx) => {
                    const theme = ALL_THEMES.find(t => t.value === item.theme_color) || ALL_THEMES[0];
                    return (
                      <div key={item.id} className="relative bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-[0_8px_30px_rgba(0,0,0,0.03)] hover:shadow-[0_15px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-500 group flex flex-col h-full overflow-hidden">
                        {canManage && <ActionButtons onEdit={() => openModal('partnership', item)} onDelete={() => handleDelete(item)} />}
                        
                        {/* 🖼️ ส่วนแสดงรูปภาพหรือกล่องสี (แทนที่ไอคอนเดิม) */}
                        <div className={`w-full h-40 sm:h-48 rounded-2xl mb-6 shadow-sm overflow-hidden flex items-center justify-center shrink-0 ${!item.image_url ? theme.bg : 'bg-slate-100'}`}>
                          {item.image_url ? (
                            <img src={item.image_url} alt={item.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                          ) : (
                            <span className="text-white/60 font-bold tracking-widest uppercase text-sm">No Image</span>
                          )}
                        </div>
                        
                        <div className="flex flex-col flex-1">
                          <p className={`text-[11px] font-bold uppercase tracking-widest mb-1.5 ${theme.text}`}>{item.subtitle || 'เครือข่ายพันธมิตร'}</p>
                          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mb-3 leading-snug">{item.title}</h3>
                          <p className="text-[14px] text-slate-600 leading-relaxed font-medium whitespace-pre-line flex-1">
                            {item.detail1}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </FadeInSection>
          </section>

          {/* 🌟 8. ชีวิตนักศึกษา (Student Life) */}
          <section className="mb-20">
            <FadeInSection delay="0.2s">
              <div className={sectionWrapperGlass}>
                <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-10 max-w-4xl mx-auto relative">
                  <div className="flex-1 w-full flex justify-center items-start gap-3">
                    <div className="flex flex-col items-center">
                      <SectionBanner text={pageInfo.banner_student_life_title || "ชีวิตนักศึกษา BME"} variant="users" />
                      {pageInfo.banner_student_life_subtitle && <p className="text-slate-500 font-medium text-sm text-center -mt-6 md:-mt-10 mb-6 whitespace-pre-line">{pageInfo.banner_student_life_subtitle}</p>}
                    </div>
                    {canManage && <BannerEditBtn onClick={() => openBannerModal('banner_student_life')} className="mt-2 md:mt-4" />}
                  </div>
                  {canManage && <button onClick={() => openModal('student_life')} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-purple-700 shrink-0 md:absolute right-0 top-4 shadow-md">+ เพิ่มกิจกรรม</button>}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {loading ? <p className="col-span-3 text-center text-slate-400">กำลังโหลด...</p> : studentLifeData.map((item, idx) => {
                    const theme = ALL_THEMES.find(t => t.value === item.theme_color) || ALL_THEMES[0];
                    return (
                      <div key={item.id} className="relative bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-[0_8px_30px_rgba(0,0,0,0.03)] hover:shadow-[0_15px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-500 group flex flex-col h-full overflow-hidden">
                        {canManage && <ActionButtons onEdit={() => openModal('student_life', item)} onDelete={() => handleDelete(item)} />}
                        
                        {/* 🖼️ ส่วนแสดงรูปภาพหรือกล่องสี (แทนที่ไอคอน) */}
                        <div className={`w-full h-40 sm:h-48 rounded-2xl mb-6 shadow-sm overflow-hidden flex items-center justify-center ${!item.image_url ? theme.bg : 'bg-slate-100'}`}>
                          {item.image_url ? (
                            <img src={item.image_url} alt={item.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                          ) : (
                            <span className="text-white/60 font-bold tracking-widest uppercase text-sm">No Image</span>
                          )}
                        </div>
                        
                        <h3 className="text-xl font-extrabold text-slate-900 mb-3 leading-snug">{item.title}</h3>
                        
                        <p className="text-[14px] text-slate-600 leading-relaxed font-medium whitespace-pre-line flex-1">
                          {item.detail1}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </FadeInSection>
          </section>

        </div>
      </div>

      {/* ---------------- 🔒 Modal Form ---------------- */}
      <AnimatePresence>
        {canManage && showModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
            <motion.form onSubmit={handleSave} initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="relative z-10 bg-white w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-[2rem] p-6 shadow-2xl border border-slate-100">
              
              <h3 className="text-lg font-extrabold text-slate-900 mb-4 pb-3 border-b flex justify-between items-center">
                <span>
                  {formData.category === 'pageHeader' ? '✏️ แก้ไขข้อมูลส่วนหัวเว็บ' : 
                   formData.category === 'banner' ? '✏️ แก้ไขแบรนด์เนอร์' :
                   formData.category === 'courseDetails' ? '✏️ แก้ไขข้อมูลรายละเอียดหลักสูตร' :
                   formData.category === 'philosophy' ? '✏️ แก้ไขข้อมูลปรัชญาสาขาวิชา' :
                   formData.category === 'affiliation' ? '✏️ แก้ไขข้อมูลหน่วยงานต้นสังกัด' :
                   (editingItem ? `แก้ไขข้อมูล (${formData.category})` : `เพิ่มข้อมูลใหม่ (${formData.category})`)}
                </span>
                <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:bg-slate-100 w-8 h-8 rounded-full font-bold transition-colors">✕</button>
              </h3>
              
              <div className="space-y-4">
                
                {formData.category === 'pageHeader' && (
                  <>
                    <div><label className="text-[11px] font-bold">ชื่อหัวเว็บ</label><input required className="w-full mt-1 p-3 border rounded-xl text-sm" value={formData.header_title || ''} onChange={e => setFormData({...formData, header_title: e.target.value})} /></div>
                    <div><label className="text-[11px] font-bold">คำอธิบายหน้าเว็บ</label><textarea rows="4" className="w-full mt-1 p-3 border rounded-xl text-sm whitespace-pre-line" value={formData.header_subtitle || ''} onChange={e => setFormData({...formData, header_subtitle: e.target.value})} /></div>
                  </>
                )}

                {formData.category === 'banner' && (
                  <>
                    <div><label className="text-[11px] font-bold">ชื่อแบรนด์เนอร์</label><input required className="w-full mt-1 p-3 border rounded-xl text-sm" value={formData.title || ''} onChange={e => setFormData({...formData, title: e.target.value})} /></div>
                    <div><label className="text-[11px] font-bold">คำอธิบายแบรนด์เนอร์</label><textarea rows="3" className="w-full mt-1 p-3 border rounded-xl text-sm whitespace-pre-line" value={formData.subtitle || ''} onChange={e => setFormData({...formData, subtitle: e.target.value})} /></div>
                  </>
                )}

                {formData.category === 'courseDetails' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="text-[11px] font-bold">รูปแบบหลักสูตร</label><input className="w-full mt-1 p-2 border rounded-xl text-sm" value={formData.course_format || ''} onChange={e => setFormData({...formData, course_format: e.target.value})} /></div>
                      <div><label className="text-[11px] font-bold">รายละเอียดรูปแบบ</label><textarea rows="2" className="w-full mt-1 p-2 border rounded-xl text-sm" value={formData.course_format_desc || ''} onChange={e => setFormData({...formData, course_format_desc: e.target.value})} /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mt-2">
                      <div><label className="text-[11px] font-bold">ปี พ.ศ. ก่อตั้ง</label><input required className="w-full mt-1 p-2 border rounded-xl text-sm" value={formData.course_year || ''} onChange={e => setFormData({...formData, course_year: e.target.value})} /></div>
                      <div><label className="text-[11px] font-bold">หน่วยกิตรวม</label><input required className="w-full mt-1 p-2 border rounded-xl text-sm" value={formData.total_credits || ''} onChange={e => setFormData({...formData, total_credits: e.target.value})} /></div>
                    </div>
                    <div><label className="text-[11px] font-bold">ชื่อหลักสูตร (TH)</label><input required className="w-full mt-1 p-2 border rounded-xl text-sm" value={formData.course_name_th || ''} onChange={e => setFormData({...formData, course_name_th: e.target.value})} /></div>
                    <div><label className="text-[11px] font-bold">ชื่อหลักสูตร (EN)</label><input required className="w-full mt-1 p-2 border rounded-xl text-sm" value={formData.course_name_en || ''} onChange={e => setFormData({...formData, course_name_en: e.target.value})} /></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="text-[11px] font-bold">ชื่อปริญญาเต็ม (TH)</label><input required className="w-full mt-1 p-2 border rounded-xl text-sm" value={formData.degree_full_th || ''} onChange={e => setFormData({...formData, degree_full_th: e.target.value})} /></div>
                      <div><label className="text-[11px] font-bold">ตัวย่อ (TH)</label><input required className="w-full mt-1 p-2 border rounded-xl text-sm" value={formData.degree_short_th || ''} onChange={e => setFormData({...formData, degree_short_th: e.target.value})} /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="text-[11px] font-bold">ชื่อปริญญาเต็ม (EN)</label><input required className="w-full mt-1 p-2 border rounded-xl text-sm" value={formData.degree_full_en || ''} onChange={e => setFormData({...formData, degree_full_en: e.target.value})} /></div>
                      <div><label className="text-[11px] font-bold">ตัวย่อ (EN)</label><input required className="w-full mt-1 p-2 border rounded-xl text-sm" value={formData.degree_short_en || ''} onChange={e => setFormData({...formData, degree_short_en: e.target.value})} /></div>
                    </div>
                  </>
                )}

                {formData.category === 'philosophy' && (
                  <>
                    <div><label className="text-[11px] font-bold">ปรัชญาสาขาวิชา</label><textarea rows="5" required className="w-full mt-1 p-3 border rounded-xl text-sm whitespace-pre-line" value={formData.philosophy || ''} onChange={e => setFormData({...formData, philosophy: e.target.value})} /></div>
                  </>
                )}
                
                {formData.category === 'affiliation' && (
                  <>
                    <div><label className="text-[11px] font-bold">ป้ายกำกับ (เช่น มหาวิทยาลัย, คณะ, ภาควิชา)</label><input required className="w-full mt-1 p-3 border rounded-xl text-sm" value={formData.subtitle || ''} onChange={e => setFormData({...formData, subtitle: e.target.value})} /></div>
                    <div><label className="text-[11px] font-bold">ชื่อหน่วยงานต้นสังกัด</label><textarea rows="3" required className="w-full mt-1 p-3 border rounded-xl text-sm whitespace-pre-line" value={formData.title || ''} onChange={e => setFormData({...formData, title: e.target.value})} /></div>
                  </>
                )}

                {formData.category === 'gallery' ? (
                  <div className="border border-slate-200 p-4 rounded-xl bg-slate-50">
                    <div><label className="text-[11px] font-bold">ลำดับภาพ</label><input required type="number" className="w-full mt-1 p-3 border rounded-xl text-sm mb-3" value={formData.sort_order} onChange={e => setFormData({...formData, sort_order: e.target.value})} /></div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-2">อัปโหลดภาพลงสไลด์โชว์ห้อง Lab</label>
                    <input type="file" accept="image/*" onChange={handleImageUpload} disabled={isUploading} className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100" />
                    {isUploading && <p className="text-sm text-purple-600 mt-2 animate-pulse">กำลังอัปโหลดรูปภาพ...</p>}
                    <div className="mt-3">
                      <label className="text-[11px] font-bold text-slate-600">หรือวางลิงก์รูปภาพ (URL)</label>
                      <input type="url" value={formData.image_url} onChange={(e) => setFormData({ ...formData, image_url: e.target.value })} placeholder="https://..." className="w-full mt-1 p-3 border rounded-xl text-sm" />
                    </div>
                    {formData.image_url && (
                      <div className="mt-3 pt-3 border-t border-slate-200">
                        <p className="text-[11px] text-slate-400 mb-1">รูปภาพปัจจุบัน:</p>
                        <img src={formData.image_url} alt="Preview" className="h-32 w-auto object-cover rounded-lg border border-slate-200" />
                      </div>
                    )}
                  </div>
                ) : (
                  !['pageHeader', 'courseDetails', 'philosophy', 'affiliation', 'banner'].includes(formData.category) && (
                  <>
                    <div><label className="text-[11px] font-bold">ลำดับการเรียง (ตัวเลข)</label><input required type="number" className="w-full mt-1 p-3 border rounded-xl text-sm" value={formData.sort_order} onChange={e => setFormData({...formData, sort_order: e.target.value})} /></div>
                    
                    {formData.category === 'objective' && (
                      <>
                        <div><label className="text-[11px] font-bold">ข้อที่ (ตัวเลข)</label><input required className="w-full mt-1 p-3 border rounded-xl text-sm" value={formData.sub_category} onChange={e => setFormData({...formData, sub_category: e.target.value})} /></div>
                        <div><label className="text-[11px] font-bold">ข้อความวัตถุประสงค์</label><textarea rows="4" className="w-full mt-1 p-3 border rounded-xl text-sm whitespace-pre-line" value={formData.detail1} onChange={e => setFormData({...formData, detail1: e.target.value})} /></div>
                      </>
                    )}

                    

                    {formData.category === 'group' && (
                      <>
                        {modalType === 'main' && (
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                            <div className="sm:col-span-3">
                              <label className="text-[11px] font-bold">ลำดับ</label>
                              <input required type="number" className="w-full mt-1 p-2.5 border rounded-xl text-sm" value={formData.sort_order || 1} onChange={e => setFormData({...formData, sort_order: e.target.value})} />
                            </div>
                            
                            <div className="sm:col-span-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                              <label className="block text-[11px] font-bold text-slate-700 mb-3">ไอคอนแสดงผล (คลิกเพื่อเลือก)</label>
                              <IconSelector 
                                selectedIcon={formData.icon_name || 'clipboard'} 
                                onSelect={(icon) => setFormData({...formData, icon_name: icon})} 
                              />
                            </div>

                            <div className="sm:col-span-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                              <label className="block text-[11px] font-bold text-slate-700 mb-3">ธีมสีของการ์ด (คลิกเพื่อเลือก)</label>
                              <ThemeSelector 
                                selectedTheme={formData.theme_color || 'purple-solid'} 
                                onSelect={(theme) => setFormData({...formData, theme_color: theme})} 
                              />
                            </div>

                            <div className="sm:col-span-3"><label className="text-[11px] font-bold">ชื่อกลุ่มสาขา (ภาษาไทย)</label><input required className="w-full mt-1 p-2.5 border rounded-xl text-sm" value={formData.title || ''} onChange={e => setFormData({...formData, title: e.target.value})} /></div>
                            <div className="sm:col-span-3"><label className="text-[11px] font-bold">ชื่อกลุ่มสาขา (ภาษาอังกฤษ)</label><input className="w-full mt-1 p-2.5 border rounded-xl text-sm" value={formData.subtitle || ''} onChange={e => setFormData({...formData, subtitle: e.target.value})} /></div>
                            <div className="sm:col-span-3"><label className="text-[11px] font-bold">คำอธิบายเพิ่มเติม</label><textarea rows="3" className="w-full mt-1 p-2.5 border rounded-xl text-sm whitespace-pre-line" value={formData.detail1 || ''} onChange={e => setFormData({...formData, detail1: e.target.value})} /></div>
                          </div>
                        )}

                        {modalType === 'showcase' && (
                          <div className="flex flex-col gap-4">
                            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
                              <h4 className="text-sm font-extrabold text-slate-800 mb-4 pb-2 border-b border-slate-200">แก้ไขตัวอย่างผลงาน</h4>
                              <div className="flex items-center gap-3 mb-2 px-1">
                                <span className="w-16 text-[11px] font-bold text-slate-500 text-center">ลำดับ</span>
                                <span className="flex-1 text-[11px] font-bold text-slate-500">ชื่อผลงาน</span>
                                <span className="w-8"></span>
                              </div>
                              
                              <div className="space-y-3 mb-4">
                                {(formData.showcase_title || []).map((item, idx) => (
                                  <div key={idx} className="flex gap-3 items-start">
                                    <input 
                                      type="number" 
                                      className="w-16 p-2.5 border border-slate-300 rounded-xl text-sm text-center shadow-sm"
                                      value={item.order} 
                                      onChange={(e) => handleListChange('showcase_title', idx, 'order', e.target.value)} 
                                    />
                                    <input 
                                      type="text" 
                                      className="flex-1 p-2.5 border border-slate-300 rounded-xl text-sm shadow-sm"
                                      placeholder="เช่น ระบบตรวจจับเม็ดเลือดแดง"
                                      value={item.name} 
                                      onChange={(e) => handleListChange('showcase_title', idx, 'name', e.target.value)} 
                                    />
                                    <button type="button" onClick={() => removeListItem('showcase_title', idx)} className="w-9 h-10 flex items-center justify-center text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">
                                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                    </button>
                                  </div>
                                ))}
                              </div>
                              
                              <button type="button" onClick={() => addListItem('showcase_title')} className="w-full py-2.5 border-2 border-dashed border-slate-300 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 hover:border-slate-400 transition-all">
                                + เพิ่มผลงาน
                              </button>
                            </div>
                            
                            <div>
                              <label className="text-[11px] font-bold">ลิงก์ดูผลงานฉบับเต็ม (ถ้ามี)</label>
                              <input type="url" className="w-full mt-1 p-2.5 border rounded-xl text-sm" placeholder="https://..." value={formData.showcase_link || ''} onChange={e => setFormData({...formData, showcase_link: e.target.value})} />
                            </div>
                          </div>
                        )}

                        {/* 💼 แบบฟอร์ม 3: แก้ไขเป้าหมายสายงาน (Careers) */}
                        {modalType === 'careers' && (
                          <div className="flex flex-col gap-4">
                            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
                              <h4 className="text-sm font-extrabold text-slate-800 mb-4 pb-2 border-b border-slate-200">แก้ไขเป้าหมายสายงาน</h4>
                              <div className="flex items-center gap-3 mb-2 px-1">
                                <span className="w-16 text-[11px] font-bold text-slate-500 text-center">ลำดับ</span>
                                <span className="flex-1 text-[11px] font-bold text-slate-500">ชื่อสายงาน</span>
                                <span className="w-8"></span>
                              </div>
                              
                              <div className="space-y-3 mb-4">
                                {(formData.careers || []).map((item, idx) => (
                                  <div key={idx} className="flex gap-3 items-start">
                                    <input 
                                      type="number" 
                                      className="w-16 p-2.5 border border-slate-300 rounded-xl text-sm text-center shadow-sm"
                                      value={item.order} 
                                      onChange={(e) => handleListChange('careers', idx, 'order', e.target.value)} 
                                    />
                                    <input 
                                      type="text" 
                                      className="flex-1 p-2.5 border border-slate-300 rounded-xl text-sm shadow-sm"
                                      placeholder="เช่น วิศวกรคลินิก"
                                      value={item.name} 
                                      onChange={(e) => handleListChange('careers', idx, 'name', e.target.value)} 
                                    />
                                    <button type="button" onClick={() => removeListItem('careers', idx)} className="w-9 h-10 flex items-center justify-center text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">
                                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                    </button>
                                  </div>
                                ))}
                              </div>
                              
                              <button type="button" onClick={() => addListItem('careers')} className="w-full py-2.5 border-2 border-dashed border-slate-300 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 hover:border-slate-400 transition-all">
                                + เพิ่มสายงาน
                              </button>
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {formData.category === 'lab' && (
                      <>
                        <div><label className="text-[11px] font-bold">วิทยาเขต</label><select required className="w-full mt-1 p-3 border rounded-xl text-sm" value={formData.sub_category} onChange={e => setFormData({...formData, sub_category: e.target.value})}><option value="bangkok">กรุงเทพฯ</option><option value="rayong">ระยอง</option></select></div>
                        <div><label className="text-[11px] font-bold">ชื่อห้องปฏิบัติการ</label><input required className="w-full mt-1 p-3 border rounded-xl text-sm" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} /></div>
                        <div><label className="text-[11px] font-bold">ป้าย (ชั้น... อาคาร...)</label><input className="w-full mt-1 p-3 border rounded-xl text-sm" value={formData.subtitle} onChange={e => setFormData({...formData, subtitle: e.target.value})} /></div>
                        <div><label className="text-[11px] font-bold">สถานที่เต็มใต้ชื่อ</label><input className="w-full mt-1 p-3 border rounded-xl text-sm" value={formData.detail2} onChange={e => setFormData({...formData, detail2: e.target.value})} /></div>
                        
                        <div>
                          <label className="text-[11px] font-bold">ธีมสีของการ์ด (Color Theme)</label>
                          <select 
                            required 
                            className="w-full mt-1 p-3 border rounded-xl text-sm bg-white" 
                            value={formData.detail3 || 'from-purple-600 to-indigo-600'} 
                            onChange={e => {
                              const selectedTheme = LAB_THEMES.find(t => t.gradient === e.target.value) || LAB_THEMES[0];
                              setFormData({
                                ...formData, 
                                detail3: selectedTheme.gradient, 
                                detail4: selectedTheme.badge
                              });
                            }}
                          >
                            <option value="" disabled>-- เลือกธีมสี --</option>
                            {LAB_THEMES.map(theme => (
                              <option key={theme.gradient} value={theme.gradient}>{theme.label}</option>
                            ))}
                          </select>
                        </div>
                      </>
                    )}

                    {formData.category === 'timeline' && (
                      <>
                        <div><label className="text-[11px] font-bold">ชั้นปี (ตัวเลข)</label><input required type="number" className="w-full mt-1 p-3 border rounded-xl text-sm" value={formData.sub_category} onChange={e => setFormData({...formData, sub_category: e.target.value})} /></div>
                        <div><label className="text-[11px] font-bold">หัวข้อ (เช่น ปูพื้นฐาน)</label><input required className="w-full mt-1 p-3 border rounded-xl text-sm" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} /></div>
                        <div><label className="text-[11px] font-bold">รายละเอียด</label><textarea rows="3" className="w-full mt-1 p-3 border rounded-xl text-sm whitespace-pre-line" value={formData.detail1} onChange={e => setFormData({...formData, detail1: e.target.value})} /></div>
                        <div><label className="text-[11px] font-bold">กิจกรรมฤดูร้อน (ถ้ามี)</label><input className="w-full mt-1 p-3 border rounded-xl text-sm" value={formData.detail2} onChange={e => setFormData({...formData, detail2: e.target.value})} /></div>
                        <div><label className="text-[11px] font-bold">สำเร็จการศึกษา (TRUE/FALSE)</label><select className="w-full mt-1 p-3 border rounded-xl text-sm" value={formData.detail3} onChange={e => setFormData({...formData, detail3: e.target.value})}><option value="FALSE">ไม่ใช่ (FALSE)</option><option value="TRUE">ใช่ (TRUE)</option></select></div>
                      </>
                    )}

                    {formData.category === 'career' && (
                      <>
                        <div>
                          <label className="text-[11px] font-bold">ป้ายลำดับที่ (เช่น 1, 2, 3...)</label>
                          <input required type="number" className="w-full mt-1 p-3 border rounded-xl text-sm" value={formData.sub_category || ''} onChange={e => setFormData({...formData, sub_category: e.target.value})} />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold">ชื่ออาชีพ (ภาษาไทย)</label>
                          <textarea rows="2" required className="w-full mt-1 p-3 border rounded-xl text-sm whitespace-pre-line" value={formData.title || ''} onChange={e => setFormData({...formData, title: e.target.value})} />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold">ชื่ออาชีพ (ภาษาอังกฤษ)</label>
                          <textarea rows="2" className="w-full mt-1 p-3 border rounded-xl text-sm whitespace-pre-line" value={formData.subtitle || ''} onChange={e => setFormData({...formData, subtitle: e.target.value})} />
                        </div>
                      </>
                    )}
                  </>
                ))}
              </div>
              
              {/* 🤝 แบบฟอร์ม 8-9: ความร่วมมือ และ ชีวิตนักศึกษา (อัปเดต UI รูปที่ 4) */}
                    {(formData.category === 'partnership' || formData.category === 'student_life') && (
                      <div className="flex flex-col gap-5">
                        
                        <div>
                          <label className="text-[13px] font-bold text-slate-800">
                            {formData.category === 'partnership' ? 'ความร่วมมือกับ' : 'กิจกรรม'}
                          </label>
                          <input required className="w-full mt-1 p-3 border border-slate-300 rounded-xl text-sm shadow-sm" value={formData.title || ''} onChange={e => setFormData({...formData, title: e.target.value})} />
                        </div>

                        <div>
                          <label className="text-[13px] font-bold text-slate-800">คำอธิบาย</label>
                          <textarea rows="4" className="w-full mt-1 p-3 border border-slate-300 rounded-xl text-sm whitespace-pre-line shadow-sm" value={formData.detail1 || ''} onChange={e => setFormData({...formData, detail1: e.target.value})} />
                        </div>

                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm">
                          <label className="block text-[13px] font-bold text-slate-800 mb-3">ธีมสี</label>
                          <ThemeSelector 
                            selectedTheme={formData.theme_color || 'purple-solid'} 
                            onSelect={(theme) => setFormData({...formData, theme_color: theme})} 
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="text-[13px] font-bold text-slate-800 block mb-2">
                              อัพโหลดไฟล์รูป <span className="text-[10px] text-slate-400 ml-2 font-normal">(แนะนำ: 800x600px หรืออัตราส่วน 4:3)</span>
                            </label>
                            <input 
                              type="file" 
                              accept="image/*" 
                              onChange={handleImageUpload} 
                              disabled={isUploading} 
                              className="block w-full text-sm text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-slate-200 file:text-slate-700 hover:file:bg-slate-300 transition-all border border-slate-300 rounded-xl p-1" 
                            />
                            {isUploading && <p className="text-xs text-blue-600 mt-2 animate-pulse font-bold">กำลังอัพโหลดรูปภาพ...</p>}
                          </div>
                          <div>
                            <label className="text-[13px] font-bold text-slate-800 block mb-2">ลิงก์ไฟล์รูป</label>
                            <input type="url" className="w-full p-2.5 border border-slate-300 rounded-xl text-sm shadow-sm" placeholder="https://..." value={formData.image_url || ''} onChange={e => setFormData({...formData, image_url: e.target.value})} />
                          </div>
                        </div>

                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm min-h-[150px] flex flex-col">
                          <label className="text-[13px] font-bold text-slate-800 mb-3">ตัวอย่างรูปที่แสดง</label>
                          {formData.image_url ? (
                            <div className="flex justify-center bg-white border border-slate-300 rounded-xl p-2 shadow-inner">
                               <img src={formData.image_url} alt="Preview" className="max-h-[160px] w-auto object-contain rounded-lg" />
                            </div>
                          ) : (
                            <div className="flex-1 flex items-center justify-center text-slate-400 text-sm border-2 border-dashed border-slate-300 rounded-xl bg-white">
                              ยังไม่มีรูปภาพ
                            </div>
                          )}
                        </div>

                      </div>
                    )}

              <div className="flex justify-end gap-2 mt-5 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} disabled={isUploading || submitting} className="px-6 py-2.5 rounded-full text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200">ยกเลิก</button>
                <button type="submit" disabled={isUploading || submitting} className="px-8 py-2.5 rounded-full text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 shadow-md">
                  {submitting || isUploading ? 'กำลังดำเนินการ...' : 'บันทึกข้อมูล'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}