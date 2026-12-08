import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import bmeLogo from '../assets/BME_Web2.png';

export default function Navbar() {
  const { user, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { language, changeLanguage } = useLanguage();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openSubMenu, setOpenSubMenu] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);

  // ปิดเมนูอัตโนมัติเมื่อเปลี่ยนหน้า
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setOpenSubMenu(null);
  }, [location.pathname]);

  // ล็อกการเลื่อนหน้าจอหลักเมื่อเปิด Sidebar บนมือถือ
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleSubMenu = (menuName) => {
    setOpenSubMenu(openSubMenu === menuName ? null : menuName);
  };

  const handleLogout = async () => {
    setIsMobileMenuOpen(false);
    await logout();
    navigate('/');
  };

  // ตรวจสอบสถานะ Active ของแต่ละเมนู
  const isPathActive = (path) => {
    if (path === '/') return location.pathname === '/';
    if (path === '/study-plan') {
      return location.pathname === '/curriculum' || location.pathname === '/flow';
    }
    return location.pathname.startsWith(path);
  };

  // สไตล์แคปซูลเมนูหลักแถบล่างสำหรับจอคอม
  const getPillClass = (active) =>
    `relative flex items-center justify-center gap-1.5 px-4 xl:px-5 py-2 rounded-full text-[13px] xl:text-sm transition-all duration-200 whitespace-nowrap select-none ${
      active
        ? 'bg-gradient-to-r from-[#3b0764] via-[#581c87] to-[#7e22ce] text-white font-bold shadow-[0_4px_12px_rgba(88,28,135,0.28)]'
        : 'bg-white text-slate-900 font-bold border border-slate-200/90 hover:border-purple-300 hover:bg-purple-50/60 hover:text-purple-800'
    }`;

  // เส้นขีดสีแดงด้านล่างเมื่อเมนูกำลัง Active (จอคอม)
  const ActiveRedBar = () => (
    <span className="absolute -bottom-[6px] left-2.5 right-2.5 h-[3px] rounded-full bg-red-600 pointer-events-none" />
  );

  // ไอคอนสามเหลี่ยมโปร่งชี้ลง (▽)
  const DownTriangleIcon = ({ active }) => (
    <svg
      className={`w-2.5 h-2.5 transition-transform duration-300 group-hover:-rotate-180 ${
        active ? 'text-white/90' : 'text-slate-700 group-hover:text-purple-700'
      }`}
      viewBox="0 0 12 10"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M1.5 2L6 8.5L10.5 2H1.5Z" strokeLinejoin="round" />
    </svg>
  );

  const t = {
    th: {
      home: 'หน้าแรก',
      about: 'เกี่ยวกับสาขาวิชา',
      events: 'ข่าวสารและกิจกรรม',
      services: 'บริการนักศึกษา',
      alumni: 'ศิษย์เก่าสัมพันธ์',
      shop: 'ร้านค้าสาขาวิชา',
      contact: 'ติดต่อเรา',
      login: 'เข้าสู่ระบบ',
      register: 'ลงทะเบียนศิษย์เก่า',
      logout: 'ออกจากระบบ',
      profile: 'โปรไฟล์',
      studyPlan: 'แผนการเรียน',
      curriculumMap: 'แผนผังการเรียน',
      flowSimulator: 'จัดแผนการเรียน',
      aboutDept: 'สาขาวิชา',
      personnel: 'บุคลากร',
      symbols: 'สัญลักษณ์และแบรนด์',
      songs: 'บทเพลง',
      academicCalendar: 'ปฏิทินการศึกษา',
      webServices: 'เว็บไซต์และการบริการ',
      alumniSystem: 'ระบบข้อมูลศิษย์เก่า',
      alumniRelations: 'ศิษย์เก่าสัมพันธ์',
      admission: 'สมัครเรียน',
      adminPanel: 'จัดการระบบ',
      languageLabel: 'เลือกภาษา',
      menuTitle: 'เมนูหลัก'
    },
    en: {
      home: 'Home',
      about: 'About Us',
      events: 'News & Events',
      services: 'Student Services',
      alumni: 'Alumni Relations',
      shop: 'Shop',
      contact: 'Contact Us',
      login: 'Login',
      register: 'Register',
      logout: 'Logout',
      profile: 'Profile',
      studyPlan: 'Study Plan',
      curriculumMap: 'Curriculum Map',
      flowSimulator: 'Plan Simulator',
      aboutDept: 'Department',
      personnel: 'Personnel',
      symbols: 'Symbols & Branding',
      songs: 'Songs',
      academicCalendar: 'Academic Calendar',
      webServices: 'Websites & Services',
      alumniSystem: 'Alumni Database',
      alumniRelations: 'Alumni Relations',
      admission: 'Admission',
      adminPanel: 'Admin',
      languageLabel: 'Language',
      menuTitle: 'Navigation'
    },
    zh: {
      home: '首页',
      about: '关于部门',
      events: '新闻与活动',
      services: '学生服务',
      alumni: '校友关系',
      shop: '商店',
      contact: '联系我们',
      login: '登录',
      register: '注册',
      logout: '登出',
      profile: '个人资料',
      studyPlan: '学习计划',
      curriculumMap: '课程图',
      flowSimulator: '计划模拟器',
      aboutDept: '部门',
      personnel: '人员',
      symbols: '标志与品牌',
      songs: '歌曲',
      academicCalendar: '校历',
      webServices: '网站与服务',
      alumniSystem: '校友数据库',
      alumniRelations: '校友关系',
      admission: '入学申请',
      adminPanel: '管理系统',
      languageLabel: '语言',
      menuTitle: '导航菜单'
    }
  };

  // รายการเมนูสำหรับ Sidebar มือถือ/แท็บเล็ต
  const mobileMenus = [
    {
      type: 'link',
      path: '/',
      label: t[language].home,
      active: isPathActive('/'),
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      )
    },
    {
      type: 'dropdown',
      id: 'about',
      label: t[language].about,
      active: isPathActive('/about'),
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      links: [
        { path: '/about/department', label: t[language].aboutDept },
        { path: '/about/personnel', label: t[language].personnel },
        { path: '/about/symbols', label: t[language].symbols },
        { path: '/about/songs', label: t[language].songs }
      ]
    },
    {
      type: 'link',
      path: '/admission',
      label: t[language].admission,
      active: isPathActive('/admission'),
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
        </svg>
      )
    },
    {
      type: 'link',
      path: '/events',
      label: t[language].events,
      active: isPathActive('/events'),
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
        </svg>
      )
    },
    {
      type: 'dropdown',
      id: 'services',
      label: t[language].services,
      active: isPathActive('/student-services'),
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
        </svg>
      ),
      links: [
        { path: '/student-services/calendar', label: t[language].academicCalendar },
        { path: '/student-services/web', label: t[language].webServices }
      ]
    },
    {
      type: 'dropdown',
      id: 'studyPlan',
      label: t[language].studyPlan,
      active: isPathActive('/study-plan'),
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      ),
      links: [
        { path: '/curriculum', label: t[language].curriculumMap },
        { path: '/flow', label: t[language].flowSimulator }
      ]
    },
    {
      type: 'dropdown',
      id: 'alumni',
      label: t[language].alumni,
      active: isPathActive('/alumni'),
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      links: [
        { path: '/alumni/database', label: t[language].alumniSystem },
        { path: '/alumni/relations', label: t[language].alumniRelations }
      ]
    },
    {
      type: 'link',
      path: '/shop',
      label: t[language].shop,
      active: isPathActive('/shop'),
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      )
    },
    {
      type: 'link',
      path: '/contact',
      label: t[language].contact,
      active: isPathActive('/contact'),
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      )
    }
  ];

  return (
    <>
      <header
        className={`w-full flex flex-col fixed top-0 left-0 z-[100] font-sans transition-all duration-300 ${
          isScrolled ? 'shadow-md bg-white/95 backdrop-blur-md' : 'shadow-2xs bg-white'
        }`}
      >
        {/* ---------------- แถบบน: โลโก้, โซเชียล, ภาษา, ติดต่อเรา, โปรไฟล์/ล็อกอิน ---------------- */}
        <div className="relative z-50 border-b border-gray-100 lg:border-none">
          <div
            className={`max-w-[1320px] mx-auto px-3.5 sm:px-6 flex justify-between items-center gap-2 transition-all duration-300 ${
              isScrolled ? 'h-14' : 'h-16'
            }`}
          >
            {/* โลโก้สาขาวิชา */}
            <Link to="/" className="flex-shrink-0 hover:opacity-85 transition-opacity">
              <img
                src={bmeLogo}
                alt="BME Community Logo"
                className={`w-auto transition-all duration-300 ${isScrolled ? 'h-8 sm:h-9' : 'h-9 sm:h-11'}`}
              />
            </Link>

            {/* กลุ่มไอคอนและปุ่มฝั่งขวา */}
            <div className="flex items-center gap-2 sm:gap-3.5 md:gap-4">
              {/* ไอคอน Social Media (Desktop) */}
              <div className="hidden lg:flex items-center gap-3 text-purple-800">
                <a
                  href="mailto:bme.kmutnb.th@gmail.com"
                  className="hover:text-red-600 transition p-1 cursor-pointer"
                  title="ส่งอีเมล"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                </a>
                <a
                  href="https://www.facebook.com/search/top?q=bme.kmutnb"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-red-600 transition p-1 cursor-pointer"
                  title="Facebook"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                  </svg>
                </a>
                <a
                  href="https://www.instagram.com/bme.kmutnb/"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-red-600 transition p-1 cursor-pointer"
                  title="Instagram"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    viewBox="0 0 24 24"
                  >
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
              </div>

              <div className="hidden lg:block h-6 w-px bg-gray-300" />

              {/* ตัวเลือกภาษา (TH / EN / ZH) - ซ่อนบนจอมือถือแคบมาก (< sm) เพื่อไม่ให้เบียด และไปแสดงใน Sidebar แทน */}
              <div className="hidden sm:flex items-center gap-1 bg-white border border-gray-200 rounded-xl p-1 shadow-2xs">
                {['th', 'en', 'zh'].map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => changeLanguage(lang)}
                    className={`w-8 sm:w-9 h-7 sm:h-8 flex items-center justify-center rounded-lg cursor-pointer transition-colors ${
                      language === lang ? 'bg-gray-100 shadow-inner ring-1 ring-gray-200' : 'hover:bg-gray-50'
                    }`}
                  >
                    <img
                      src={`https://flagcdn.com/w40/${lang === 'en' ? 'us' : lang === 'zh' ? 'cn' : 'th'}.png`}
                      alt={lang.toUpperCase()}
                      className="w-5 sm:w-6 h-3.5 sm:h-4 object-cover rounded-[2px] shadow-2xs pointer-events-none"
                    />
                  </button>
                ))}
              </div>

              <div className="hidden lg:block h-6 w-px bg-gray-300" />

              {/* ปุ่มติดต่อเรา (Desktop) */}
              <Link
                to="/contact"
                className={`hidden lg:inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs md:text-sm font-bold border transition whitespace-nowrap ${
                  isPathActive('/contact')
                    ? 'border-purple-700 bg-purple-50 text-purple-900'
                    : 'border-gray-200 bg-white text-slate-900 hover:border-purple-300 hover:bg-purple-50/50'
                }`}
              >
                {t[language].contact}
              </Link>

              {/* ปุ่มสมาชิก / Admin (Desktop & Tablet) */}
              <div className="hidden sm:flex items-center gap-2">
                {user && role === 'admin' && (
                  <Link
                    to="/admin"
                    className="text-xs md:text-sm font-bold text-red-600 border border-red-200 bg-red-50/70 px-3 py-2 rounded-xl hover:bg-red-100 transition whitespace-nowrap"
                  >
                    ⚙️ {t[language].adminPanel}
                  </Link>
                )}

                {user ? (
                  <>
                    <Link
                      to="/profile"
                      className="text-xs md:text-sm font-bold text-purple-800 border border-purple-300 bg-white px-4 py-2 rounded-xl hover:bg-purple-50 transition whitespace-nowrap"
                    >
                      {t[language].profile}
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="text-xs md:text-sm font-bold bg-[#1e2430] text-white px-4 py-2 rounded-xl hover:bg-red-600 transition shadow-2xs whitespace-nowrap cursor-pointer"
                    >
                      {t[language].logout}
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="hidden md:inline-block text-xs md:text-sm font-bold text-purple-800 border border-purple-300 bg-white px-3.5 py-2 rounded-xl hover:bg-purple-50 transition whitespace-nowrap"
                    >
                      {t[language].register}
                    </Link>
                    <Link
                      to="/login"
                      className="text-xs md:text-sm font-bold bg-[#1e2430] text-white px-4 py-2 rounded-xl hover:bg-purple-800 transition shadow-2xs whitespace-nowrap"
                    >
                      {t[language].login}
                    </Link>
                  </>
                )}
              </div>

              {/* ปุ่มเปิด Sidebar สำหรับมือถือและแท็บเล็ต */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-50/80 border border-purple-200/80 text-purple-900 hover:bg-purple-100 active:scale-95 transition-all cursor-pointer"
                aria-label="เปิดเมนู"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" d="M4 6h16M4 12h16M7 18h13" />
                </svg>
                <span className="text-xs font-extrabold tracking-wide">เมนู</span>
              </button>
            </div>
          </div>
        </div>

        {/* ---------------- แถบล่าง: กรอบแคปซูลรวมเมนูหลักสำหรับหน้าจอคอม ---------------- */}
        <div className="hidden lg:block relative z-40 pb-2.5 pt-0.5 bg-transparent">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 flex justify-center">
            <nav
              aria-label="เมนูหลัก"
              className="inline-flex items-center gap-1.5 p-1.5 rounded-full bg-white/95 border border-slate-200/90 shadow-[0_3px_14px_rgba(15,23,42,0.04)]"
            >
              {/* 1. หน้าแรก */}
              <Link to="/" className={getPillClass(isPathActive('/'))}>
                <span>{t[language].home}</span>
                {isPathActive('/') && <ActiveRedBar />}
              </Link>

              {/* 2. เกี่ยวกับสาขาวิชา ▽ */}
              <div className="relative group flex items-center">
                <div className={`${getPillClass(isPathActive('/about'))} cursor-pointer`}>
                  <span>{t[language].about}</span>
                  <DownTriangleIcon active={isPathActive('/about')} />
                  {isPathActive('/about') && <ActiveRedBar />}
                </div>
                <div className="absolute top-full left-0 w-56 pt-2 opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200 z-[110]">
                  <div className="bg-[#1f1f1f] rounded-2xl shadow-xl border-t-[3px] border-red-600 overflow-hidden flex flex-col py-1.5">
                    <Link
                      to="/about/department"
                      className="block w-full px-5 py-2.5 text-gray-200 hover:bg-purple-900 hover:text-white text-sm font-medium transition-colors"
                    >
                      {t[language].aboutDept}
                    </Link>
                    <Link
                      to="/about/personnel"
                      className="block w-full px-5 py-2.5 text-gray-200 hover:bg-purple-900 hover:text-white text-sm font-medium transition-colors"
                    >
                      {t[language].personnel}
                    </Link>
                    <Link
                      to="/about/symbols"
                      className="block w-full px-5 py-2.5 text-gray-200 hover:bg-purple-900 hover:text-white text-sm font-medium transition-colors"
                    >
                      {t[language].symbols}
                    </Link>
                    <Link
                      to="/about/songs"
                      className="block w-full px-5 py-2.5 text-gray-200 hover:bg-purple-900 hover:text-white text-sm font-medium transition-colors"
                    >
                      {t[language].songs}
                    </Link>
                  </div>
                </div>
              </div>

              {/* 3. สมัครเรียน */}
              <Link to="/admission" className={getPillClass(isPathActive('/admission'))}>
                <span>{t[language].admission}</span>
                {isPathActive('/admission') && <ActiveRedBar />}
              </Link>

              {/* 4. ข่าวสารและกิจกรรม */}
              <Link to="/events" className={getPillClass(isPathActive('/events'))}>
                <span>{t[language].events}</span>
                {isPathActive('/events') && <ActiveRedBar />}
              </Link>

              {/* 5. บริการนักศึกษา ▽ */}
              <div className="relative group flex items-center">
                <div className={`${getPillClass(isPathActive('/student-services'))} cursor-pointer`}>
                  <span>{t[language].services}</span>
                  <DownTriangleIcon active={isPathActive('/student-services')} />
                  {isPathActive('/student-services') && <ActiveRedBar />}
                </div>
                <div className="absolute top-full left-0 w-60 pt-2 opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200 z-[110]">
                  <div className="bg-[#1f1f1f] rounded-2xl shadow-xl border-t-[3px] border-red-600 overflow-hidden flex flex-col py-1.5">
                    <Link
                      to="/student-services/calendar"
                      className="block w-full px-5 py-2.5 text-gray-200 hover:bg-purple-900 hover:text-white text-sm font-medium transition-colors"
                    >
                      {t[language].academicCalendar}
                    </Link>
                    <Link
                      to="/student-services/web"
                      className="block w-full px-5 py-2.5 text-gray-200 hover:bg-purple-900 hover:text-white text-sm font-medium transition-colors"
                    >
                      {t[language].webServices}
                    </Link>
                  </div>
                </div>
              </div>

              {/* 6. แผนการเรียน ▽ */}
              <div className="relative group flex items-center">
                <div className={`${getPillClass(isPathActive('/study-plan'))} cursor-pointer`}>
                  <span>{t[language].studyPlan}</span>
                  <DownTriangleIcon active={isPathActive('/study-plan')} />
                  {isPathActive('/study-plan') && <ActiveRedBar />}
                </div>
                <div className="absolute top-full left-0 w-56 pt-2 opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200 z-[110]">
                  <div className="bg-[#1f1f1f] rounded-2xl shadow-xl border-t-[3px] border-red-600 overflow-hidden flex flex-col py-1.5">
                    <Link
                      to="/curriculum"
                      className="block w-full px-5 py-2.5 text-gray-200 hover:bg-purple-900 hover:text-white text-sm font-medium transition-colors"
                    >
                      {t[language].curriculumMap}
                    </Link>
                    <Link
                      to="/flow"
                      className="block w-full px-5 py-2.5 text-gray-200 hover:bg-purple-900 hover:text-white text-sm font-medium transition-colors"
                    >
                      {t[language].flowSimulator}
                    </Link>
                  </div>
                </div>
              </div>

              {/* 7. ศิษย์เก่าสัมพันธ์ ▽ */}
              <div className="relative group flex items-center">
                <div className={`${getPillClass(isPathActive('/alumni'))} cursor-pointer`}>
                  <span>{t[language].alumni}</span>
                  <DownTriangleIcon active={isPathActive('/alumni')} />
                  {isPathActive('/alumni') && <ActiveRedBar />}
                </div>
                <div className="absolute top-full left-0 w-56 pt-2 opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200 z-[110]">
                  <div className="bg-[#1f1f1f] rounded-2xl shadow-xl border-t-[3px] border-red-600 overflow-hidden flex flex-col py-1.5">
                    <Link
                      to="/alumni/database"
                      className="block w-full px-5 py-2.5 text-gray-200 hover:bg-purple-900 hover:text-white text-sm font-medium transition-colors"
                    >
                      {t[language].alumniSystem}
                    </Link>
                    <Link
                      to="/alumni/relations"
                      className="block w-full px-5 py-2.5 text-gray-200 hover:bg-purple-900 hover:text-white text-sm font-medium transition-colors"
                    >
                      {t[language].alumniRelations}
                    </Link>
                  </div>
                </div>
              </div>

              {/* 8. ร้านค้าสาขาวิชา */}
              <Link to="/shop" className={getPillClass(isPathActive('/shop'))}>
                <span>{t[language].shop}</span>
                {isPathActive('/shop') && <ActiveRedBar />}
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* ================================================================= */}
      {/* ---------------- MOBILE & TABLET SLIDE-OVER SIDEBAR ------------- */}
      {/* ================================================================= */}
      <div
        className={`lg:hidden fixed inset-0 z-[200] transition-all duration-300 ${
          isMobileMenuOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
        aria-hidden={!isMobileMenuOpen}
      >
        {/* ฉากหลังมืดเบลอ (กดเพื่อปิด Sidebar) */}
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className={`fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300 ${
            isMobileMenuOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* ตัวแถบ Sidebar ด้านขวา */}
        <aside
          className={`fixed top-0 right-0 bottom-0 w-[295px] max-w-[85vw] bg-white shadow-[-12px_0_38px_rgba(15,23,42,0.22)] flex flex-col z-10 transition-transform duration-300 ease-out ${
            isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* 1. ส่วนหัว Sidebar (ไล่เฉดสีม่วงเข้ม-แดงอัตลักษณ์สาขา) */}
          <div className="relative px-4 py-4 bg-gradient-to-br from-[#2e064d] via-[#581c87] to-[#991b1b] text-white shrink-0 overflow-hidden">
            <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/10 blur-xl pointer-events-none" />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="bg-white p-1.5 rounded-xl shadow-sm">
                  <img src={bmeLogo} alt="BME Logo" className="h-7 w-auto object-contain" />
                </div>
                <div>
                  <p className="text-xs font-black tracking-wide uppercase text-white/95">BME KMUTNB</p>
                  <p className="text-[10px] font-medium text-purple-200">วิศวกรรมชีวการแพทย์</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="ปิดเมนู"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* แถบเปลี่ยนภาษาใน Sidebar (TH / EN / ZH) */}
            <div className="relative z-10 mt-3.5 pt-3 border-t border-white/15 flex items-center justify-between">
              <span className="text-[11px] font-bold text-purple-100">{t[language].languageLabel}</span>
              <div className="flex items-center gap-1 bg-black/25 p-1 rounded-lg">
                {[
                  { code: 'th', label: 'TH', flag: 'th' },
                  { code: 'en', label: 'EN', flag: 'us' },
                  { code: 'zh', label: 'ZH', flag: 'cn' }
                ].map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => changeLanguage(item.code)}
                    className={`px-2 py-1 rounded-md text-[11px] font-extrabold flex items-center gap-1 transition-all cursor-pointer ${
                      language === item.code
                        ? 'bg-white text-purple-950 shadow-2xs'
                        : 'text-white/80 hover:text-white'
                    }`}
                  >
                    <img
                      src={`https://flagcdn.com/w40/${item.flag}.png`}
                      alt={item.label}
                      className="w-4 h-2.5 object-cover rounded-[1px]"
                    />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 2. รายการเมนูหลักแบบเลื่อนได้ (Scrollable Navigation) */}
          <div className="flex-1 overflow-y-auto px-3 py-3.5 space-y-1">
            <p className="px-2.5 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              {t[language].menuTitle}
            </p>

            {mobileMenus.map((item) => {
              if (item.type === 'link') {
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-[13.5px] font-bold transition-all ${
                      item.active
                        ? 'bg-gradient-to-r from-[#4c1d95] to-[#7e22ce] text-white shadow-[0_4px_12px_rgba(107,33,168,0.24)]'
                        : 'text-slate-700 hover:bg-purple-50/80 hover:text-purple-900'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                          item.active ? 'bg-white/20 text-white' : 'bg-purple-50 text-purple-700'
                        }`}
                      >
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {item.active && <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />}
                  </Link>
                );
              }

              const isExpanded = openSubMenu === item.id;
              return (
                <div key={item.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleSubMenu(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13.5px] font-bold transition-all cursor-pointer ${
                      item.active
                        ? 'bg-purple-100/90 text-purple-950 border border-purple-200/80'
                        : 'text-slate-700 hover:bg-purple-50/80 hover:text-purple-900'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                          item.active ? 'bg-purple-700 text-white' : 'bg-purple-50 text-purple-700'
                        }`}
                      >
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    <svg
                      className={`w-4 h-4 transition-transform duration-200 ${
                        isExpanded ? 'rotate-180 text-purple-700' : 'text-slate-400'
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {isExpanded && (
                    <div className="ml-5 pl-3 pr-1 py-1 space-y-1 border-l-2 border-purple-300/80">
                      {item.links.map((sub) => {
                        const subActive = location.pathname === sub.path;
                        return (
                          <Link
                            key={sub.path}
                            to={sub.path}
                            className={`flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-colors ${
                              subActive
                                ? 'bg-purple-700 text-white font-bold shadow-2xs'
                                : 'text-slate-600 font-semibold hover:bg-purple-50 hover:text-purple-800'
                            }`}
                          >
                            <span>{sub.label}</span>
                            {subActive && <span className="w-1.5 h-1.5 rounded-full bg-red-300" />}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {/* ปุ่ม Admin Panel (ถ้าเป็น Admin) */}
            {user && role === 'admin' && (
              <Link
                to="/admin"
                className="mt-2 flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-extrabold text-red-700 bg-red-50 border border-red-200/80 hover:bg-red-100 transition-colors"
              >
                <span className="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center text-xs">
                  ⚙️
                </span>
                <span>{t[language].adminPanel}</span>
              </Link>
            )}
          </div>

          {/* 3. ส่วนท้าย Sidebar: ช่องทางโซเชียล + ปุ่มเข้าสู่ระบบ/โปรไฟล์ */}
          <div className="p-3.5 border-t border-slate-200/80 bg-slate-50/90 space-y-3 shrink-0">
            {/* ช่องทางโซเชียลขนาดกะทัดรัด */}
            <div className="flex items-center justify-center gap-3">
              <a
                href="mailto:bme.kmutnb.th@gmail.com"
                className="w-9 h-9 rounded-full bg-white border border-slate-200 text-purple-800 hover:bg-purple-700 hover:text-white flex items-center justify-center shadow-2xs transition-colors"
                title="อีเมล"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </a>
              <a
                href="https://www.facebook.com/search/top?q=bme.kmutnb"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white border border-slate-200 text-purple-800 hover:bg-purple-700 hover:text-white flex items-center justify-center shadow-2xs transition-colors"
                title="Facebook"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/bme.kmutnb/"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white border border-slate-200 text-purple-800 hover:bg-purple-700 hover:text-white flex items-center justify-center shadow-2xs transition-colors"
                title="Instagram"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  viewBox="0 0 24 24"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
            </div>

            {/* ปุ่มจัดการบัญชี */}
            <div className="grid grid-cols-2 gap-2">
              {user ? (
                <>
                  <Link
                    to="/profile"
                    className="text-center text-xs font-extrabold text-purple-900 bg-white border border-purple-300 py-2.5 rounded-xl hover:bg-purple-50 transition-colors"
                  >
                    {t[language].profile}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-center text-xs font-extrabold bg-[#1e2430] text-white py-2.5 rounded-xl hover:bg-red-600 transition-colors cursor-pointer"
                  >
                    {t[language].logout}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="text-center text-xs font-extrabold text-purple-900 bg-white border border-purple-300 py-2.5 rounded-xl hover:bg-purple-50 transition-colors"
                  >
                    {t[language].register}
                  </Link>
                  <Link
                    to="/login"
                    className="text-center text-xs font-extrabold bg-gradient-to-r from-purple-900 to-indigo-900 text-white py-2.5 rounded-xl hover:opacity-95 shadow-2xs transition-all"
                  >
                    {t[language].login}
                  </Link>
                </>
              )}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}