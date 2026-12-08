import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuroraBackground, SectionBanner } from '../../components/ThemeElements';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabaseClient';

// 📌 รายการปุ่มลัดข้ามหมวดหมู่ (Quick Jump Navigation)
const QUICK_NAV_SECTIONS = [
  { id: 'sec-profile', label: 'โปรไฟล์ศิษย์เก่า' },
  { id: 'sec-member-info', label: 'ข้อมูลสมาชิก' },
  { id: 'sec-member-card', label: 'บัตรสมาชิก BME' }
];

// 📌 ข้อมูลตัวอย่างเริ่มต้นสำหรับผู้เข้าชมทั่วไปที่ยังไม่ได้ล็อกอิน
const GUEST_DEMO_PROFILE = {
  generation: '12',
  specialization: '01',
  running_number: '0042',
  student_id: '6504062630042',
  prefix: 'นาย',
  first_name: 'ปุญญพัฒน์',
  last_name: 'หล่าบุตรศรี',
  nickname: 'ปุญ',
  dob: '2003-08-15',
  email: 'alumni.demo@bme-kmutnb.ac.th',
  phone: '089-123-4567',
  line_id: 'bme_kmutnb',
  facebook: 'BME KMUTNB Alumni',
  instagram: '@bme.kmutnb',
  linkedin: 'https://linkedin.com/in/bme-kmutnb',
  job_category: 'นักวิจัย/พัฒนา (R&D)',
  position: 'Biomedical Engineer & AI Researcher',
  company: 'ศูนย์นวัตกรรมเครื่องมือแพทย์',
  work_location: 'กรุงเทพมหานคร',
  expertise: 'Medical Instrumentation, Clinical Engineering, Computer Vision in Healthcare',
  motto: 'มุ่งมั่นพัฒนานวัตกรรมทางการแพทย์เพื่อยกระดับคุณภาพชีวิตผู้ป่วย',
  profile_image: '',
  cover_image: ''
};

export default function AlumniDashboard() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [activeNav, setActiveNav] = useState('sec-profile');
  const [showCardModal, setShowCardModal] = useState(false);

  // 📌 ข้อความหัวข้อและแบนเนอร์ที่แอดมินปรับแต่งได้
  const [pageMeta, setPageMeta] = useState({
    title: 'ทำเนียบศิษย์เก่า BME',
    subtitle: 'จัดการโปรไฟล์ ข้อมูลการทำงาน และบัตรสมาชิกศิษย์เก่าวิศวกรรมชีวการแพทย์',
    sec_profile_banner: 'โปรไฟล์ศิษย์เก่า',
    sec_info_banner: 'ข้อมูลสมาชิก'
  });
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminForm, setAdminForm] = useState({});

  const coverImageInputRef = useRef(null);
  const profileImageInputRef = useRef(null);

  const [profileData, setProfileData] = useState(GUEST_DEMO_PROFILE);

  // 🔒 ตรวจสอบสิทธิ์ Admin / อาจารย์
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

  const bentoGlass =
    'rounded-3xl sm:rounded-[2.25rem] bg-white/90 backdrop-blur-2xl shadow-[0_8px_30px_rgba(15,23,42,0.04)] border border-slate-200/70 relative overflow-hidden';
  const inputClass =
    'w-full px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-white border border-slate-200 text-sm sm:text-[15px] focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-300/50 disabled:bg-slate-50/90 disabled:text-slate-600 disabled:border-slate-100 disabled:cursor-not-allowed transition-all font-medium text-slate-900';
  const subCard =
    'bg-slate-50/75 rounded-2xl sm:rounded-[1.75rem] border border-slate-200/70 shadow-2xs p-4 sm:p-6 md:p-7';
  const labelClass = 'text-xs sm:text-[13px] font-bold text-slate-600 block mb-1';

  const formattedMemberId = `BME ${String(profileData.generation || '00').padStart(2, '0')}-${profileData.specialization || '00'}-${String(profileData.running_number || '0000').padStart(4, '0')}`;

  const [barcodeBars] = useState(() =>
    [...Array(45)].map(() => ({ w: Math.random() * 3.5 + 1.2, h: Math.random() * 20 + 80 }))
  );

  const getSpecializationName = (code) => {
    switch (code) {
      case '01':
        return 'วิศวกรรมคลินิก';
      case '02':
        return 'วิศวกรรมโรงพยาบาล';
      case '03':
        return 'นวัตกรรมทางวิศวกรรมชีวการแพทย์';
      default:
        return 'ไม่ระบุสาขา';
    }
  };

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

  // 1. โหลดข้อมูลเมื่อเปิดหน้าเว็บ (รองรับทั้งผู้ที่ล็อกอินและผู้เข้าชมทั่วไป)
  useEffect(() => {
    window.scrollTo(0, 0);
    if (user) {
      fetchProfileData();
    } else {
      // ผู้เข้าชมทั่วไปที่ไม่ล็อกอิน แสดงข้อมูลตัวอย่างทันทีโดยไม่ค้างหน้าโหลด
      setProfileData(GUEST_DEMO_PROFILE);
      setIsLoading(false);
    }
  }, [user]);

  const fetchProfileData = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('alumni_profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      if (data) {
        setProfileData(data);
      } else {
        setProfileData({
          generation: '',
          specialization: '01',
          running_number: '',
          student_id: '',
          prefix: 'นาย',
          first_name: '',
          last_name: '',
          nickname: '',
          dob: '',
          email: user.email || '',
          phone: '',
          line_id: '',
          facebook: '',
          instagram: '',
          linkedin: '',
          job_category: '',
          position: '',
          company: '',
          work_location: '',
          expertise: '',
          motto: '',
          profile_image: '',
          cover_image: ''
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
  };

  // 2. อัปโหลดรูปภาพ (หากล็อกอินจะอัปโหลดขึ้น Supabase Storage, หากไม่ได้ล็อกอินจะพรีวิวบนเครื่องทันที)
  const handleImageUpload = async (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('ขนาดรูปภาพต้องไม่เกิน 2MB');
      return;
    }

    const fieldName = type === 'cover' ? 'cover_image' : 'profile_image';

    if (!user) {
      const localPreviewUrl = URL.createObjectURL(file);
      setProfileData((prev) => ({ ...prev, [fieldName]: localPreviewUrl }));
      return;
    }

    try {
      setIsSaving(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}_${type}_${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('alumni_images')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl }
      } = supabase.storage.from('alumni_images').getPublicUrl(fileName);

      setProfileData((prev) => ({ ...prev, [fieldName]: publicUrl }));
      alert('อัปโหลดรูปภาพสำเร็จ! อย่าลืมกดบันทึกเพื่อยืนยัน');
    } catch (error) {
      console.error('Upload error:', error);
      alert('เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ');
    } finally {
      setIsSaving(false);
    }
  };

  // 3. บันทึกข้อมูลลงฐานข้อมูล (หรือบันทึกโหมดทดลองสำหรับผู้ที่ยังไม่ได้ล็อกอิน)
  const handleSave = async () => {
    if (!user) {
      setIsEditing(false);
      alert('อัปเดตข้อมูลตัวอย่างบนหน้าจอเรียบร้อย (กรุณาเข้าสู่ระบบหากต้องการบันทึกลงฐานข้อมูลถาวร)');
      return;
    }

    try {
      setIsSaving(true);
      const { error } = await supabase.from('alumni_profiles').upsert({
        ...profileData,
        id: user.id,
        updated_at: new Date()
      });

      if (error) throw error;
      setIsEditing(false);
      alert('บันทึกข้อมูลเรียบร้อยแล้ว');
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenAdminModal = () => {
    setAdminForm({ ...pageMeta });
    setIsAdminModalOpen(true);
  };

  const handleSaveAdminMeta = (e) => {
    e.preventDefault();
    setPageMeta(adminForm);
    setIsAdminModalOpen(false);
  };

  const cameraIcon = (cls) => (
    <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );

  const WavePattern = () => (
    <svg
      className="absolute inset-0 w-full h-full opacity-30 mix-blend-overlay pointer-events-none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      viewBox="0 0 1440 320"
    >
      <path
        fill="none"
        stroke="#ffffff"
        strokeWidth="2"
        d="M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,181.3C960,181,1056,235,1152,234.7C1248,235,1344,181,1392,154.7L1440,128"
      />
    </svg>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fdfcff]">
        <div className="animate-spin rounded-full h-11 w-11 border-b-2 border-purple-700" />
      </div>
    );
  }

  return (
    <div className="relative font-sans text-slate-900 bg-[#fdfcff] min-h-screen pt-2 sm:pt-4 pb-24 sm:pb-32 overflow-x-clip">
      <AuroraBackground />

      <div className="relative z-10 max-w-[1250px] mx-auto px-3 sm:px-5 lg:px-6">
        {/* ---------------- 📌 Header + Quick Jump Navigation (กระชับพื้นที่ส่วนหัว) ---------------- */}
        <div className="text-center max-w-4xl mx-auto pt-1 sm:pt-2 pb-5 sm:pb-7 relative">
          {/* แถบเครื่องมือ Admin จัดวางให้พอดีทั้งมือถือและเดสก์ท็อป */}
          {canManage && (
            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 mb-2.5 sm:mb-1.5">
              <button
                type="button"
                onClick={handleOpenAdminModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/95 border border-slate-200 text-slate-700 hover:text-purple-700 hover:border-purple-300 rounded-xl text-xs font-bold shadow-2xs transition-all active:scale-95"
              >
                <svg className="w-3.5 h-3.5 text-purple-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.3"
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
                <span>แก้ไขหัวข้อและแบนเนอร์ (Admin)</span>
              </button>
            </div>
          )}

          <h1 className="text-[1.75rem] sm:text-4xl md:text-5xl font-extrabold mb-2 tracking-tight leading-[1.2] text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-purple-800 to-rose-600 px-1">
            {pageMeta.title}
          </h1>
          <p className="font-medium text-slate-600 text-sm sm:text-base md:text-lg leading-relaxed mx-auto max-w-2xl px-2">
            {pageMeta.subtitle}
          </p>

          {/* ⚡ แถบปุ่มลัดข้ามหมวดหมู่ (Quick Jump Navigation) */}
          <div className="mt-3.5 sm:mt-4 flex flex-wrap items-center justify-center gap-2">
            <nav
              aria-label="ทางลัดหมวดหมู่ทำเนียบศิษย์เก่า"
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
          </div>

          {/* แถบแจ้งสถานะสำหรับผู้เข้าชมทั่วไปที่ไม่ได้ล็อกอิน */}
          {!user && (
            <div className="mt-3.5 inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-2xl bg-purple-50/90 border border-purple-200/70 text-xs font-semibold text-purple-900">
              <span className="w-2 h-2 rounded-full bg-purple-600 animate-pulse shrink-0" />
              <span>กำลังแสดงข้อมูลตัวอย่างศิษย์เก่า (สามารถทดลองแก้ไขและดูบัตรสมาชิกได้ทันที)</span>
            </div>
          )}
        </div>

        {/* ---------- Section 1: โปรไฟล์ศิษย์เก่า ---------- */}
        <section id="sec-profile" className="scroll-mt-20">
          <div className={`p-4 sm:p-6 md:p-9 mb-7 sm:mb-10 ${bentoGlass}`}>
            <SectionBanner text={pageMeta.sec_profile_banner} variant="website" />

            {/* Cover Image */}
            <div className="h-[145px] sm:h-[190px] md:h-[230px] w-full relative group bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/70 shadow-sm mt-5 sm:mt-7 flex items-center justify-center">
              {profileData.cover_image ? (
                <img src={profileData.cover_image} alt="Cover" className="w-full h-full object-cover opacity-90" />
              ) : (
                <div className="text-center px-4">
                  <span className="text-white/60 text-xs sm:text-sm font-semibold tracking-wide">
                    BME KMUTNB Alumni Network
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-b from-purple-500/5 to-rose-900/30 pointer-events-none" />
              {isEditing && (
                <>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    ref={coverImageInputRef}
                    onChange={(e) => handleImageUpload(e, 'cover')}
                    disabled={isSaving}
                  />
                  <button
                    type="button"
                    onClick={() => coverImageInputRef.current?.click()}
                    className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-slate-900/65 backdrop-blur-md hover:bg-slate-900/85 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl flex items-center gap-1.5 text-xs sm:text-sm font-bold transition-all shadow-md border border-white/20"
                  >
                    {isSaving ? (
                      'กำลังอัปโหลด...'
                    ) : (
                      <>
                        {cameraIcon('w-3.5 h-3.5 sm:w-4 sm:h-4')}
                        <span>แก้ไขรูปปก</span>
                      </>
                    )}
                  </button>
                </>
              )}
            </div>

            {/* Profile Header (Responsive Mobile -> Desktop) */}
            <div className="flex flex-col md:flex-row items-center md:items-end gap-4 sm:gap-6 pb-5 sm:pb-6 border-b border-slate-100 px-1 sm:px-4 md:px-6">
              {/* Avatar */}
              <div className="relative group w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 rounded-full border-4 sm:border-[5px] border-white bg-slate-100 shadow-xl flex-shrink-0 -mt-12 sm:-mt-16 md:-mt-20 z-20 overflow-hidden">
                {profileData.profile_image ? (
                  <img src={profileData.profile_image} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-purple-100 via-indigo-50 to-rose-100 flex items-center justify-center text-purple-700 font-black text-2xl sm:text-3xl">
                    {(profileData.first_name || 'B')[0]}
                  </div>
                )}

                {isEditing && (
                  <>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      ref={profileImageInputRef}
                      onChange={(e) => handleImageUpload(e, 'profile')}
                      disabled={isSaving}
                    />
                    <button
                      type="button"
                      onClick={() => !isSaving && profileImageInputRef.current?.click()}
                      className="absolute inset-0 bg-black/55 flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                      title="เปลี่ยนรูปโปรไฟล์"
                    >
                      {cameraIcon('w-6 h-6 sm:w-8 sm:h-8 text-white')}
                    </button>
                  </>
                )}

                <div className="absolute bottom-0.5 right-0.5 sm:bottom-1 sm:right-1 w-7 h-7 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full border-2 sm:border-[3px] border-white bg-gradient-to-br from-purple-600 to-rose-500 flex items-center justify-center text-white shadow-md">
                  <span className="text-[11px] sm:text-xs md:text-sm font-black">
                    {String(profileData.generation || '00').padStart(2, '0')}
                  </span>
                </div>
              </div>

              {/* Name & Role */}
              <div className="flex-grow text-center md:text-left pt-1 md:pt-3 min-w-0">
                <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight mb-1 flex flex-wrap items-baseline justify-center md:justify-start gap-1.5 sm:gap-2">
                  <span>
                    {profileData.first_name || 'ชื่อ'} {profileData.last_name || 'นามสกุล'}
                  </span>
                  <span className="text-base sm:text-lg md:text-xl text-slate-500 font-semibold">
                    ({profileData.nickname || 'ชื่อเล่น'})
                  </span>
                </h2>
                <p className="text-purple-700 font-bold text-sm sm:text-base md:text-lg mb-0.5">
                  {getSpecializationName(profileData.specialization)}
                </p>
                <p className="text-slate-500 font-medium text-xs sm:text-sm md:text-base break-words">
                  {profileData.position || 'ตำแหน่งงาน'}{' '}
                  <span className="mx-1.5 sm:mx-2 text-slate-300">|</span>{' '}
                  {profileData.company || 'สถานที่ทำงาน'}
                </p>
              </div>

              {/* Action Buttons (จัดวางเต็มปุ่มบนมือถือ และชิดขวาบนเดสก์ท็อป) */}
              <div className="w-full md:w-auto flex-shrink-0 pt-2 md:pt-0">
                {isEditing ? (
                  <div className="grid grid-cols-2 md:flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        if (user) fetchProfileData();
                      }}
                      disabled={isSaving}
                      className="px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-all text-center"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="button"
                      onClick={handleSave}
                      disabled={isSaving}
                      className="px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-slate-900 hover:bg-purple-800 shadow-md transition-all flex items-center justify-center gap-1.5"
                    >
                      {isSaving ? (
                        'กำลังบันทึก...'
                      ) : (
                        <>
                          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                          </svg>
                          <span>บันทึก</span>
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="w-full md:w-auto px-5 sm:px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-slate-900 hover:bg-purple-800 shadow-md hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.3"
                        d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                      />
                    </svg>
                    <span>{user ? 'แก้ไขโปรไฟล์' : 'ทดลองแก้ไขโปรไฟล์'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Tabs */}
            <div className="flex justify-center pt-5">
              <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto bg-slate-100/90 p-1 rounded-2xl border border-slate-200/60">
                {[
                  { id: 'general', label: 'ข้อมูลส่วนตัว' },
                  { id: 'work', label: 'ประวัติการทำงาน' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'bg-white text-purple-700 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Section 2: ข้อมูลสมาชิก & บัตรสมาชิก BME ---------- */}
        <section id="sec-member-info" className="scroll-mt-20">
          <div className={`p-4 sm:p-6 md:p-9 mb-10 ${bentoGlass}`}>
            <SectionBanner text={pageMeta.sec_info_banner} variant="exam" />

            <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start mt-6 sm:mt-8">
              {/* ===== คอลัมน์ซ้าย: ฟอร์มข้อมูล ===== */}
              <div className="w-full lg:w-[63%]">
                {activeTab === 'general' && (
                  <div className="space-y-5 sm:space-y-6">
                    <div className={subCard}>
                      <h3 className="text-base sm:text-lg font-black text-slate-800 mb-5 flex items-center gap-2.5">
                        <span className="w-1.5 h-5 sm:h-6 bg-gradient-to-b from-purple-600 to-indigo-400 rounded-full shrink-0" />
                        <span>ข้อมูลส่วนบุคคล</span>
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-4 sm:gap-x-5 gap-y-4">
                        <div>
                          <label className={labelClass}>คำนำหน้า</label>
                          <select
                            name="prefix"
                            value={profileData.prefix}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className={inputClass}
                          >
                            <option value="นาย">นาย</option>
                            <option value="นาง">นาง</option>
                            <option value="นางสาว">นางสาว</option>
                          </select>
                        </div>
                        <div>
                          <label className={labelClass}>ชื่อจริง</label>
                          <input
                            type="text"
                            name="first_name"
                            value={profileData.first_name}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>นามสกุล</label>
                          <input
                            type="text"
                            name="last_name"
                            value={profileData.last_name}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>ชื่อเล่น</label>
                          <input
                            type="text"
                            name="nickname"
                            value={profileData.nickname}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>วัน/เดือน/ปีเกิด</label>
                          <input
                            type="date"
                            name="dob"
                            value={profileData.dob}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>รหัสนักศึกษา</label>
                          <input
                            type="text"
                            name="student_id"
                            value={profileData.student_id}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>BME รุ่นที่</label>
                          <input
                            type="number"
                            name="generation"
                            value={profileData.generation}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className={inputClass}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelClass}>กลุ่มสาขาวิชาเชี่ยวชาญ</label>
                          <select
                            name="specialization"
                            value={profileData.specialization}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className={inputClass}
                          >
                            <option value="01">01 - วิศวกรรมคลินิก</option>
                            <option value="02">02 - วิศวกรรมโรงพยาบาล</option>
                            <option value="03">03 - นวัตกรรมทางวิศวกรรมชีวการแพทย์</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className={subCard}>
                      <h3 className="text-base sm:text-lg font-black text-slate-800 mb-5 flex items-center gap-2.5">
                        <span className="w-1.5 h-5 sm:h-6 bg-rose-500 rounded-full shrink-0" />
                        <span>ช่องทางการติดต่อและโซเชียลมีเดีย</span>
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 sm:gap-x-5 gap-y-4">
                        <div>
                          <label className={labelClass}>อีเมลส่วนตัว</label>
                          <input
                            type="email"
                            name="email"
                            value={profileData.email}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>เบอร์โทรศัพท์</label>
                          <input
                            type="tel"
                            name="phone"
                            value={profileData.phone}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className={inputClass}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelClass}>Line ID</label>
                          <input
                            type="text"
                            name="line_id"
                            value={profileData.line_id}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Facebook</label>
                          <input
                            type="text"
                            name="facebook"
                            value={profileData.facebook}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className={inputClass}
                            placeholder="ชื่อเฟสบุ๊ค หรือ ลิงก์"
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Instagram</label>
                          <input
                            type="text"
                            name="instagram"
                            value={profileData.instagram}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className={inputClass}
                            placeholder="@username"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelClass}>LinkedIn URL</label>
                          <input
                            type="url"
                            name="linkedin"
                            value={profileData.linkedin}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className={inputClass}
                            placeholder="https://linkedin.com/in/..."
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'work' && (
                  <div className={subCard}>
                    <h3 className="text-base sm:text-lg font-black text-slate-800 mb-5 flex items-center gap-2.5">
                      <span className="w-1.5 h-5 sm:h-6 bg-gradient-to-b from-purple-600 to-indigo-400 rounded-full shrink-0" />
                      <span>ข้อมูลการทำงานและวิสัยทัศน์</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 sm:gap-x-5 gap-y-4">
                      <div>
                        <label className={labelClass}>หมวดที่ทำงาน</label>
                        <select
                          name="job_category"
                          value={profileData.job_category}
                          onChange={handleChange}
                          disabled={!isEditing}
                          className={inputClass}
                        >
                          <option value="">-- เลือกสายงาน --</option>
                          <option value="วิศวกรบริการ (Service Engineer)">วิศวกรบริการ (Service Engineer)</option>
                          <option value="ผู้เชี่ยวชาญผลิตภัณฑ์ (Product Specialist)">ผู้เชี่ยวชาญผลิตภัณฑ์ (Product Specialist)</option>
                          <option value="วิศวกรโรงพยาบาล (Hospital Engineer)">วิศวกรโรงพยาบาล (Hospital Engineer)</option>
                          <option value="นักวิจัย/พัฒนา (R&D)">นักวิจัย/พัฒนา (R&D)</option>
                          <option value="ฝ่ายขาย (Sale)">ฝ่ายขาย (Sale)</option>
                          <option value="ประกอบธุรกิจส่วนตัว">ประกอบธุรกิจส่วนตัว</option>
                          <option value="ศึกษาต่อ">ศึกษาต่อ</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelClass}>ตำแหน่งงาน (Position)</label>
                        <input
                          type="text"
                          name="position"
                          value={profileData.position}
                          onChange={handleChange}
                          disabled={!isEditing}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>บริษัท / องค์กร</label>
                        <input
                          type="text"
                          name="company"
                          value={profileData.company}
                          onChange={handleChange}
                          disabled={!isEditing}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>จังหวัดที่ทำงาน</label>
                        <input
                          type="text"
                          name="work_location"
                          value={profileData.work_location}
                          onChange={handleChange}
                          disabled={!isEditing}
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelClass}>ความเชี่ยวชาญ / ทักษะ</label>
                        <textarea
                          name="expertise"
                          value={profileData.expertise}
                          onChange={handleChange}
                          disabled={!isEditing}
                          rows="2"
                          className={`${inputClass} resize-none`}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelClass}>คติในการทำงาน / ข้อความแนะนำตัว (Motto)</label>
                        <textarea
                          name="motto"
                          value={profileData.motto}
                          onChange={handleChange}
                          disabled={!isEditing}
                          rows="3"
                          className={`${inputClass} resize-none`}
                          placeholder="สโลแกนนี้จะปรากฏใต้ชื่อคุณในทำเนียบศิษย์เก่า"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ===== คอลัมน์ขวา: บัตรสมาชิก BME (Responsive ทุกขนาดหน้าจอ) ===== */}
              <div id="sec-member-card" className="w-full lg:w-[37%] lg:sticky lg:top-20 scroll-mt-20">
                <div className={`${subCard} flex flex-col items-center`}>
                  <h3 className="text-base sm:text-lg font-black text-slate-800 w-full mb-4 border-l-4 border-purple-600 pl-3">
                    บัตรสมาชิก BME
                  </h3>

                  {/* ตัวบัตรสมาชิก (จำกัดความกว้างสูงสุดบนมือถือ/แท็บเล็ตเพื่อสัดส่วนสวยงาม) */}
                  <div className="w-full max-w-[400px] lg:max-w-none aspect-[1.586/1] rounded-2xl sm:rounded-[1.35rem] p-[3px] bg-gradient-to-br from-gray-300 via-white to-gray-400 shadow-2xl transform hover:scale-[1.02] hover:-translate-y-1 transition-all duration-500 relative">
                    <div className="w-full h-full rounded-[0.9rem] sm:rounded-[1.15rem] overflow-hidden relative bg-[#1c1c1c] text-white flex flex-col justify-between p-4 sm:p-5">
                      <WavePattern />
                      <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-400/20 blur-[30px] rounded-full z-0" />
                      <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-rose-500/20 blur-[30px] rounded-full z-0" />

                      <div className="flex justify-between items-start relative z-10 w-full">
                        <h2 className="text-xl sm:text-2xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 leading-none drop-shadow-sm uppercase">
                          BME <span className="font-light text-[11px] sm:text-xs opacity-75">Alumni</span>
                        </h2>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-gray-200">
                          GEN {String(profileData.generation || '00').padStart(2, '0')}
                        </span>
                      </div>

                      <div className="relative z-10 flex items-center justify-between gap-2 w-full my-1">
                        <div className="text-sm sm:text-base xl:text-lg font-bold tracking-wider font-mono text-gray-100 drop-shadow-md truncate">
                          {formattedMemberId}
                        </div>
                        <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border-[1.5px] border-gray-400/80 p-[2px] bg-gradient-to-br from-gray-600 to-gray-800 shadow-lg overflow-hidden flex-shrink-0">
                          {profileData.profile_image ? (
                            <img
                              src={profileData.profile_image}
                              alt="Profile"
                              className="w-full h-full object-cover rounded-full"
                            />
                          ) : (
                            <div className="w-full h-full rounded-full bg-purple-700 flex items-center justify-center text-xs font-black text-white">
                              {(profileData.first_name || 'B')[0]}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex justify-between items-end relative z-10 w-full gap-2">
                        <div className="min-w-0">
                          <div className="text-[8.5px] sm:text-[9px] text-gray-400 font-medium mb-0.5 uppercase tracking-widest font-mono">
                            Cardholder Name
                          </div>
                          <div className="font-bold text-xs sm:text-sm leading-tight text-gray-100 uppercase tracking-wide truncate">
                            {profileData.first_name || 'MEMBER'} {profileData.last_name}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-bold text-[9.5px] sm:text-[10px] leading-tight text-gray-300 uppercase tracking-widest">
                            ALUMNI
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowCardModal(true)}
                    className="mt-5 w-full max-w-[400px] lg:max-w-none py-3 bg-slate-900 hover:bg-purple-800 text-white font-bold text-xs sm:text-sm rounded-full shadow-md shadow-slate-900/15 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm14 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                      />
                    </svg>
                    <span>แสดงบัตรสแกน (บาร์โค้ด)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ---------------- Modal บัตรสแกนเต็มจอ ---------------- */}
      <AnimatePresence>
        {showCardModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/75 backdrop-blur-md"
              onClick={() => setShowCardModal(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="bg-white w-full max-w-[460px] rounded-3xl overflow-hidden relative z-10 shadow-2xl border border-slate-100"
            >
              <div className="flex justify-between items-center p-4 sm:p-5 border-b border-slate-100">
                <h3 className="font-black text-slate-900 text-base sm:text-lg">สแกนบัตรสมาชิก</h3>
                <button
                  type="button"
                  onClick={() => setShowCardModal(false)}
                  className="text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 p-2 rounded-full transition-colors"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="p-4 sm:p-6 bg-slate-50 flex flex-col items-center">
                <div className="w-full bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 flex flex-col items-center shadow-xs">
                  <div className="w-full h-14 sm:h-16 flex gap-[2px] justify-center items-end overflow-hidden mb-3 px-2 sm:px-6 opacity-85">
                    {barcodeBars.map((bar, i) => (
                      <div key={i} className="bg-black shrink-0" style={{ width: `${bar.w}px`, height: `${bar.h}%` }} />
                    ))}
                  </div>
                  <div className="text-xs sm:text-[15px] font-mono tracking-[0.18em] sm:tracking-[0.24em] text-slate-700 font-bold mb-2 text-center">
                    {formattedMemberId}
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-400 font-medium text-center">
                    แสดงบาร์โค้ดนี้เพื่อสแกนยืนยันตัวตน ณ จุดลงทะเบียน
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ---------------- Modal แก้ไขข้อความหัวข้อสำหรับ Admin ---------------- */}
      <AnimatePresence>
        {canManage && isAdminModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm">
            <motion.form
              onSubmit={handleSaveAdminMeta}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-extrabold text-slate-800 text-base sm:text-lg">แก้ไขหัวข้อและแบนเนอร์</h3>
                <button
                  type="button"
                  onClick={() => setIsAdminModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center font-bold"
                >
                  ✕
                </button>
              </div>
              <div className="p-5 space-y-4 overflow-y-auto bg-slate-50/40">
                <div>
                  <label className={labelClass}>หัวข้อหลัก</label>
                  <input
                    type="text"
                    value={adminForm.title || ''}
                    onChange={(e) => setAdminForm({ ...adminForm, title: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>คำอธิบายย่อย</label>
                  <textarea
                    rows="2"
                    value={adminForm.subtitle || ''}
                    onChange={(e) => setAdminForm({ ...adminForm, subtitle: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className={labelClass}>แบนเนอร์หมวดที่ 1</label>
                    <input
                      type="text"
                      value={adminForm.sec_profile_banner || ''}
                      onChange={(e) => setAdminForm({ ...adminForm, sec_profile_banner: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>แบนเนอร์หมวดที่ 2</label>
                    <input
                      type="text"
                      value={adminForm.sec_info_banner || ''}
                      onChange={(e) => setAdminForm({ ...adminForm, sec_info_banner: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
              <div className="px-5 py-4 border-t border-slate-100 flex justify-end gap-2 bg-slate-50">
                <button
                  type="button"
                  onClick={() => setIsAdminModalOpen(false)}
                  className="px-4 py-2 rounded-full text-xs sm:text-sm font-bold text-slate-600 bg-slate-200 hover:bg-slate-300"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 shadow-sm"
                >
                  บันทึก
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}