import React, { useEffect, useRef, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from "../../supabaseClient";
import { AuroraBackground, SectionBanner } from '../../components/ThemeElements';
import { useAuth } from "../../contexts/AuthContext";

// 📌 นำเข้ารูปภาพกราฟิก
import CalendarImg from '../../assets/Calendar.png';

// ==========================================
// 📌 โทนสีสว่างสำหรับการ์ดแจ้งเตือน DAYS LEFT
// ==========================================
const ALERT_DAYS_LEFT_THEMES = {
  'pink-purple': {
    label: 'ชมพู - ม่วง (ตามแบบตัวอย่าง)',
    outerBorder: 'border-[#ec1c79]',
    calHeader: 'bg-[#ec1c79]',
    calBody: 'bg-[#ec1c79]',
    calShadow: 'bg-[#7e22ce]',
    daysTag: 'bg-[#ec1c79] text-white',
    leftTag: 'bg-[#7e22ce] text-white',
    badge: 'bg-pink-50 text-[#ec1c79] border-pink-200',
    btn: 'bg-gradient-to-r from-[#ec1c79] to-[#7e22ce] text-white'
  },
  'purple-indigo': {
    label: 'ม่วง - ครามสว่าง',
    outerBorder: 'border-purple-600',
    calHeader: 'bg-purple-600',
    calBody: 'bg-purple-600',
    calShadow: 'bg-indigo-700',
    daysTag: 'bg-purple-600 text-white',
    leftTag: 'bg-indigo-700 text-white',
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
    btn: 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white'
  },
  'rose-amber': {
    label: 'แดงกุหลาบ - ส้มทอง',
    outerBorder: 'border-rose-500',
    calHeader: 'bg-rose-500',
    calBody: 'bg-rose-500',
    calShadow: 'bg-amber-600',
    daysTag: 'bg-rose-500 text-white',
    leftTag: 'bg-amber-500 text-white',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    btn: 'bg-gradient-to-r from-rose-500 to-amber-500 text-white'
  },
  'sky-blue': {
    label: 'ฟ้า - น้ำเงินสว่าง',
    outerBorder: 'border-sky-500',
    calHeader: 'bg-sky-500',
    calBody: 'bg-sky-500',
    calShadow: 'bg-blue-700',
    daysTag: 'bg-sky-500 text-white',
    leftTag: 'bg-blue-700 text-white',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    btn: 'bg-gradient-to-r from-sky-500 to-blue-600 text-white'
  },
  'emerald-teal': {
    label: 'เขียวมิ้นต์ - เขียวเข้ม',
    outerBorder: 'border-emerald-500',
    calHeader: 'bg-emerald-500',
    calBody: 'bg-emerald-500',
    calShadow: 'bg-teal-700',
    daysTag: 'bg-emerald-500 text-white',
    leftTag: 'bg-teal-700 text-white',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    btn: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white'
  }
};

// ==========================================
// 📌 รายการปุ่มลัดข้ามหมวดหมู่ (Quick Jump Navigation)
// ==========================================
const QUICK_NAV_SECTIONS = [
  { id: 'sec-overview', label: 'ภาพรวมวันนี้' },
  { id: 'sec-academic', label: 'ปฏิทินการศึกษา' },
  { id: 'sec-countdown', label: 'แจ้งเตือนวันสำคัญ' }
];

// ==========================================
// 📌 Helper: จัดการวันที่ การนับถอยหลัง และการส่งออกปฏิทินส่วนตัว
// ==========================================
const parseLocalDate = (dateStr) => {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const formatDateTH = (startStr, endStr) => {
  if (!startStr) return '';
  const start = parseLocalDate(startStr);
  if (!start) return startStr;

  const end = endStr && endStr !== startStr ? parseLocalDate(endStr) : null;
  if (!end || end < start) {
    return start.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && start.getMonth() === end.getMonth();

  if (sameMonth) {
    const startDay = start.toLocaleDateString('th-TH', { day: 'numeric' });
    const endFull = end.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });
    return `${startDay} – ${endFull}`;
  }

  if (sameYear) {
    const startPart = start.toLocaleDateString('th-TH', { month: 'short', day: 'numeric' });
    const endFull = end.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });
    return `${startPart} – ${endFull}`;
  }

  const startFull = start.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });
  const endFull = end.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });
  return `${startFull} – ${endFull}`;
};

const calculateDaysRemaining = (targetDateStr) => {
  if (!targetDateStr) return { days: 0, isExpired: true };
  const diff = new Date(targetDateStr).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, isExpired: true };
  }
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  return { days, isExpired: false };
};

const formatThaiDateFull = (isoString) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const toDatetimeLocalInput = (isoString) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const tzOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
};

const toCompactDateStr = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
};

const buildGoogleCalendarUrl = (item) => {
  const start = parseLocalDate(item.date);
  if (!start) return 'https://calendar.google.com/calendar/render?action=TEMPLATE';

  const rawEnd = parseLocalDate(item.end_date) || start;
  const exclusiveEnd = new Date(rawEnd.getFullYear(), rawEnd.getMonth(), rawEnd.getDate() + 1);

  const dates = `${toCompactDateStr(start)}/${toCompactDateStr(exclusiveEnd)}`;
  const details = `กำหนดการภาควิชาวิศวกรรมชีวการแพทย์ มจพ. (ภาคเรียนที่ ${item.semester || '-'})`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: item.title || 'กำหนดการ BME KMUTNB',
    dates,
    details,
    location: 'มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ (มจพ.)'
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

const downloadICSFile = (item) => {
  const start = parseLocalDate(item.date);
  if (!start) return;

  const rawEnd = parseLocalDate(item.end_date) || start;
  const exclusiveEnd = new Date(rawEnd.getFullYear(), rawEnd.getMonth(), rawEnd.getDate() + 1);

  const dtStart = toCompactDateStr(start);
  const dtEnd = toCompactDateStr(exclusiveEnd);
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const escapeICS = (str) => String(str || '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');

  const description = `กำหนดการภาควิชาวิศวกรรมชีวการแพทย์ มจพ. (ภาคเรียนที่ ${item.semester || '-'})`;

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//BME KMUTNB//Academic Calendar//TH',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:bme-kmutnb-${item.id || Date.now()}@kmutnb.ac.th`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    `SUMMARY:${escapeICS(item.title)}`,
    `DESCRIPTION:${escapeICS(description)}`,
    'LOCATION:มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${(item.title || 'event').slice(0, 30).replace(/[/\\?%*:|"<>]/g, '-')}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// ==========================================
// 📌 Component: ไอคอนสภาพอากาศ Dynamic ตาม WMO Code
// ==========================================
const getWeatherInfo = (code) => {
  if (code === 0 || code === 1) return { type: 'sunny', label: 'ท้องฟ้าแจ่มใส' };
  if (code === 2) return { type: 'partly-cloudy', label: 'มีเมฆบางส่วน' };
  if (code === 3 || code === 45 || code === 48) return { type: 'cloudy', label: 'มีเมฆมาก' };
  if (code >= 95) return { type: 'storm', label: 'ฝนฟ้าคะนอง' };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return { type: 'rain', label: 'มีฝนตก' };
  return { type: 'partly-cloudy', label: 'สภาพอากาศทั่วไป' };
};

const DynamicWeatherIcon = ({ code }) => {
  const { type } = getWeatherInfo(code);

  if (type === 'sunny') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className="w-full h-full drop-shadow-lg">
        <circle cx="32" cy="32" r="14" fill="#FDE047" />
        <g stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round">
          <path d="M32 8V13" /><path d="M32 51V56" />
          <path d="M8 32H13" /><path d="M51 32H56" />
          <path d="M15.03 15.03L18.56 18.56" /><path d="M45.44 45.44L48.97 48.97" />
          <path d="M48.97 15.03L45.44 18.56" /><path d="M18.56 45.44L15.03 48.97" />
        </g>
      </svg>
    );
  }

  if (type === 'cloudy') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className="w-full h-full drop-shadow-lg">
        <path d="M45 26C45 20.4772 40.5228 16 35 16C30.4332 16 26.5835 18.993 25.354 23.0961C24.7892 23.0326 24.2046 23 23.6 23C18.2981 23 14 27.2981 14 32.6C14 37.9019 18.2981 42.2 23.6 42.2H47.4C51.5974 42.2 55 38.7974 55 34.6C55 30.5284 51.7977 27.1953 47.7844 27.0135C47.122 26.3414 46.1444 26 45 26Z" fill="#CBD5E1"/>
        <path d="M40 32C40 26.4772 35.5228 22 30 22C25.4332 22 21.5835 24.993 20.354 29.0961C19.7892 29.0326 19.2046 29 18.6 29C13.2981 29 9 33.2981 9 38.6C9 43.9019 13.2981 48.2 18.6 48.2H42.4C46.5974 48.2 50 44.7974 50 40.6C50 36.5284 46.7977 33.1953 42.7844 33.0135C42.122 32.3414 41.1444 32 40 32Z" fill="#F8FAFC"/>
      </svg>
    );
  }

  if (type === 'rain') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className="w-full h-full drop-shadow-lg">
        <path d="M42 28C42 22.4772 37.5228 18 32 18C27.4332 18 23.5835 20.993 22.354 25.0961C21.7892 25.0326 21.2046 25 20.6 25C15.2981 25 11 29.2981 11 34.6C11 39.9019 15.2981 44.2 20.6 44.2H44.4C48.5974 44.2 52 40.7974 52 36.6C52 32.5284 48.7977 29.1953 44.7844 29.0135C44.122 28.3414 43.1444 28 42 28Z" fill="#E0F2FE"/>
        <path d="M22 48L19.5 55M29 48L26.5 55M36 48L33.5 55M43 48L40.5 55" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round"/>
      </svg>
    );
  }

  if (type === 'storm') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className="w-full h-full drop-shadow-lg">
        <path d="M42 26C42 20.4772 37.5228 16 32 16C27.4332 16 23.5835 18.993 22.354 23.0961C21.7892 23.0326 21.2046 23 20.6 23C15.2981 23 11 27.2981 11 32.6C11 37.9019 15.2981 42.2 20.6 42.2H44.4C48.5974 42.2 52 38.7974 52 34.6C52 30.5284 48.7977 27.1953 44.7844 27.0135C44.122 26.3414 43.1444 26 42 26Z" fill="#CBD5E1"/>
        <path d="M33 38L27 48H33L30 57L40 45H34L33 38Z" fill="#FACC15" stroke="#FEF08A" strokeWidth="1" strokeLinejoin="round"/>
        <path d="M21 46L19 52M44 46L42 52" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
    );
  }

  // partly-cloudy (default)
  return (
    <svg viewBox="0 0 64 64" fill="none" className="w-full h-full drop-shadow-lg">
      <circle cx="26" cy="24" r="11" fill="#FDE047" />
      <path d="M42 32C42 26.4772 37.5228 22 32 22C27.4332 22 23.5835 24.993 22.354 29.0961C21.7892 29.0326 21.2046 29 20.6 29C15.2981 29 11 33.2981 11 38.6C11 43.9019 15.2981 48.2 20.6 48.2H44.4C48.5974 48.2 52 44.7974 52 40.6C52 36.5284 48.7977 33.1953 44.7844 33.0135C44.122 32.3414 43.1444 32 42 32Z" fill="#F8FAFC"/>
    </svg>
  );
};

// ==========================================
// 📌 Component: ปุ่มเพิ่มลงปฏิทินส่วนตัว (Google Calendar / .ics)
// ==========================================
const AddToCalendarButton = ({ item }) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  if (!parseLocalDate(item.date)) return null;

  return (
    <div ref={menuRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        title="เพิ่มลงปฏิทินส่วนตัว"
        aria-label="เพิ่มลงปฏิทินส่วนตัว"
        className="w-7 h-7 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-600 border border-purple-200/70 inline-flex items-center justify-center transition-all active:scale-95 shrink-0 cursor-pointer"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" d="M12 12v4m-2-2h4" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 4 }}
            transition={{ duration: 0.15 }}
            onClick={(e) => e.stopPropagation()}
            className="absolute right-0 bottom-full mb-1.5 w-48 bg-white rounded-xl shadow-xl border border-slate-200/90 py-1.5 z-50 text-left"
          >
            <div className="px-3 py-1 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider border-b border-slate-100">
              บันทึกลงปฏิทิน
            </div>
            <a
              href={buildGoogleCalendarUrl(item)}
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-purple-50 hover:text-purple-700 transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0"></span>
              Google Calendar
            </a>
            <button
              type="button"
              onClick={() => {
                downloadICSFile(item);
                setOpen(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-purple-50 hover:text-purple-700 transition-colors text-left cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0"></span>
              Apple / มือถือ (.ics)
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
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
          className={`${btnSize} flex items-center justify-center bg-[#a2abb3] text-white shadow-sm hover:bg-slate-600 transition-all active:scale-95 ring-2 ring-white/80 cursor-pointer`}
          title="แก้ไข"
        >
          <svg className={iconSize} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
        </button>
      )}
      {!hideDelete && onDelete && (
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(); }}
          className={`${btnSize} flex items-center justify-center bg-rose-500 text-white shadow-sm hover:bg-rose-600 transition-all active:scale-95 ring-2 ring-white/80 cursor-pointer`}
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
        className="px-3 py-1.5 bg-white hover:bg-purple-50 text-slate-700 hover:text-purple-700 border border-slate-200 hover:border-purple-200 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
      >
        <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
        แก้ไขแบนเนอร์
      </button>
    )}
    {onAddItem && (
      <button
        type="button"
        onClick={onAddItem}
        className="px-3.5 py-1.5 bg-slate-900 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path></svg>
        {addLabel}
      </button>
    )}
  </div>
);

const EMPTY_FORM = {
  id: '',
  category: 'academic',
  semester: '1/2569',
  date: '',
  end_date: '',
  title: ''
};

// ==========================================
// 📌 Main Component
// ==========================================
export default function AcademicCalendar() {
  const { user } = useAuth();

  const [items, setItems] = useState([]);
  const [countdowns, setCountdowns] = useState([]);
  const [settings, setSettings] = useState({
    header_title: 'ปฏิทินการศึกษา',
    header_subtitle: 'กำหนดการสำคัญ และตารางการลงทะเบียนเรียน',
    sec_countdown_title: 'แจ้งเตือนกำหนดการสำคัญในปฏิทินการศึกษา',
    sec_countdown_subtitle: 'ติดตามกำหนดการสำคัญที่กำลังจะมาถึงหรือใกล้หมดเขต และจำนวนวันที่เหลือ',
    warning_title: 'พบปัญหาการลงทะเบียนเรียน?',
    warning_subtitle: 'ลืมรหัสผ่าน / ระบบขัดข้อง / ลงทะเบียนไม่ได้ / ชำระเงินไม่ผ่าน',
    warning_text: 'นักศึกษาต้องลงทะเบียนผ่านระบบ REG ด้วยตนเอง และชำระเงินตามช่วงวัน-เวลาที่กำหนด หากพ้นกำหนดจะต้องเสียค่าปรับลงทะเบียนล่าช้าตามระเบียบมหาวิทยาลัย'
  });

  const [loading, setLoading] = useState(true);
  const [activeSemester, setActiveSemester] = useState('1/2569');
  const [activeNav, setActiveNav] = useState('sec-overview');

  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  // Modal สำหรับเพิ่ม/แก้ไข การ์ดแจ้งเตือน DAYS LEFT (เพิ่มได้มากกว่า 1 อัน)
  const [showCountdownModal, setShowCountdownModal] = useState(false);
  const [editingCountdown, setEditingCountdown] = useState(null);
  const [countdownForm, setCountdownForm] = useState({});

  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [settingsModalType, setSettingsModalType] = useState('header'); 
  const [editBannerField, setEditBannerField] = useState('');
  const [settingsForm, setSettingsForm] = useState({});

  // 📌 State สำหรับ วันที่ สภาพอากาศ และกำหนดการวันนี้
  const [weather, setWeather] = useState({ temp: '-', code: 0 });
  const [todayEvents, setTodayEvents] = useState([]);

  // อัปเดตตัวนับทุกนาทีเพื่อให้ตัวเลข DAYS LEFT เป็นปัจจุบัน
  const [, setClockTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setClockTick(prev => (prev + 1) % 10000);
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const canManageCalendar = Boolean(
    user && (
      ['admin', 'faculty', 'teacher', 'staff', 'instructor'].includes(String(user.role || user?.user_metadata?.role || '').toLowerCase()) ||
      user.isAdmin === true ||
      String(user.email || '').endsWith('@sci.kmutnb.ac.th') ||
      String(user.email || '').endsWith('@email.kmutnb.ac.th') ||
      String(user.email || '').toLowerCase() === 'bme.kmutnb.th@gmail.com'
    )
  );

  // 📌 จัดการข้อมูลวันที่ปัจจุบัน
  const todayDate = new Date();
  const thDay = todayDate.toLocaleDateString('th-TH', { weekday: 'long' });
  const thDateNum = todayDate.getDate();
  const thMonthYear = todayDate.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' });
  const todayStr = `${todayDate.getFullYear()}-${String(todayDate.getMonth()+1).padStart(2,'0')}-${String(todayDate.getDate()).padStart(2,'0')}`;

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchData();
    fetchWeather();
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

  // 📌 คัดกรองกำหนดการวันนี้ (เฉพาะกำหนดการวิชาการและลงทะเบียนเรียน)
  useEffect(() => {
    const academicAndReg = items.filter(i => i.category === 'academic' || i.category === 'registration');
    if (academicAndReg.length > 0) {
      const filtered = academicAndReg.filter(item => {
        const start = item.date;
        const end = item.end_date || item.date;
        return todayStr >= start && todayStr <= end;
      });
      setTodayEvents(filtered);
    } else {
      setTodayEvents([]);
    }
  }, [items, todayStr]);

  // 📌 ดึงข้อมูลสภาพอากาศ (กทม.)
  const fetchWeather = async () => {
    try {
      const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=13.82&longitude=100.51&current_weather=true');
      const data = await res.json();
      if (data && data.current_weather) {
        setWeather({
          temp: Math.round(data.current_weather.temperature),
          code: data.current_weather.weathercode
        });
      }
    } catch (e) { console.error("Weather API Error:", e); }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [
        { data: eventsData, error: eventsError },
        { data: settingsData, error: settingsError },
        { data: countdownData }
      ] = await Promise.all([
        supabase
          .from('calendar_events')
          .select('*')
          .in('category', ['academic', 'registration'])
          .order('date', { ascending: true })
          .order('created_at', { ascending: true }),
        supabase
          .from('page_settings')
          .select('*')
          .eq('id', 1)
          .single(),
        supabase
          .from('calendar_countdowns')
          .select('*')
          .order('order_num', { ascending: true })
          .order('target_date', { ascending: true })
      ]);

      if (eventsError) throw eventsError;
      if (settingsError && settingsError.code !== 'PGRST116') throw settingsError;

      setItems(eventsData || []);
      if (settingsData) setSettings(prev => ({ ...prev, ...settingsData }));
      if (countdownData) setCountdowns(countdownData);

      const semestersInDb = [...new Set((eventsData || []).map(r => r.semester).filter(Boolean).filter(s => s !== '-'))];
      if (semestersInDb.length > 0 && !semestersInDb.includes(activeSemester)) {
        setActiveSemester(semestersInDb[0]);
      }
    } catch (err) {
      console.error('Fetch data error:', err);
    } finally {
      setLoading(false);
    }
  };

  const semesters = useMemo(() => {
    const fromData = [...new Set(items.filter(i => i.semester && i.semester !== '-').map(i => i.semester))];
    return fromData.length > 0 ? fromData : ['1/2569', '2/2569'];
  }, [items]);

  const academicList = useMemo(() => items.filter(i => i.category === 'academic' && i.semester === activeSemester), [items, activeSemester]);
  const registrationList = useMemo(() => items.filter(i => i.category === 'registration' && i.semester === activeSemester), [items, activeSemester]);

  const visibleCountdowns = canManageCalendar
    ? countdowns
    : countdowns.filter(c => c.is_active !== false);

  const openSettingsModal = (type) => {
    setSettingsModalType(type);
    setSettingsForm(settings);
    setShowSettingsModal(true);
  };

  const openBannerModal = (field) => {
    setSettingsModalType('banner');
    setEditBannerField(field); 
    setSettingsForm({
      title: settings[`${field}_title`] || '',
      subtitle: settings[`${field}_subtitle`] || ''
    });
    setShowSettingsModal(true);
  };

  const handleOpenEditEvent = (item) => {
    setEditingItem(item);
    setFormData({
      id: item.id,
      category: item.category,
      semester: item.semester || activeSemester,
      date: item.date || '',
      end_date: item.end_date || '',
      title: item.title || ''
    });
    setShowModal(true);
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    if (!canManageCalendar) return;

    if (formData.end_date && formData.end_date < formData.date) {
      alert('วันสิ้นสุดต้องไม่น้อยกว่าวันเริ่มต้น');
      return;
    }

    setSubmitting(true);
    try {
      const normalizedEndDate =
        formData.end_date && formData.end_date !== formData.date ? formData.end_date : null;

      const payload = {
        category: formData.category,
        semester: formData.semester,
        date: formData.date,
        end_date: normalizedEndDate,
        title: formData.title
      };

      if (editingItem) {
        const { error } = await supabase.from('calendar_events').update(payload).eq('id', editingItem.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('calendar_events').insert([payload]);
        if (error) throw error;
      }

      setShowModal(false);
      fetchData();
    } catch (error) {
      console.error(error);
      alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('ยืนยันการลบรายการนี้?')) return;
    try {
      await supabase.from('calendar_events').delete().eq('id', id);
      fetchData();
    } catch (error) {
      alert('ลบข้อมูลไม่สำเร็จ');
    }
  };

  // ==========================================
  // 📌 Handlers: การ์ดแจ้งเตือนกำหนดการสำคัญ (DAYS LEFT)
  // ==========================================
  const handleOpenCountdownModal = (item = null) => {
    setEditingCountdown(item);
    setCountdownForm(item ? {
      ...item,
      target_date_local: toDatetimeLocalInput(item.target_date)
    } : {
      order_num: countdowns.length + 1,
      semester_badge: `ภาคเรียนที่ ${activeSemester}`,
      title: '',
      subtitle: '',
      target_date_local: '',
      date_range_text: '',
      color_theme: 'pink-purple',
      btn_text: '',
      btn_url: '',
      is_active: true
    });
    setShowCountdownModal(true);
  };

  const handleSaveCountdown = async (e) => {
    e.preventDefault();
    if (!canManageCalendar) return;

    const parsedDate = new Date(countdownForm.target_date_local);
    if (Number.isNaN(parsedDate.getTime())) {
      alert('กรุณาระบุวันและเวลาสิ้นสุดกำหนดการให้ถูกต้อง');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        order_num: Number(countdownForm.order_num || 1),
        semester_badge: countdownForm.semester_badge || '',
        title: countdownForm.title,
        subtitle: countdownForm.subtitle || '',
        target_date: parsedDate.toISOString(),
        date_range_text: countdownForm.date_range_text || '',
        color_theme: countdownForm.color_theme || 'pink-purple',
        btn_text: countdownForm.btn_text || '',
        btn_url: countdownForm.btn_url || '',
        is_active: countdownForm.is_active !== false
      };

      if (editingCountdown && editingCountdown.id) {
        const { error } = await supabase.from('calendar_countdowns').update(payload).eq('id', editingCountdown.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('calendar_countdowns').insert([payload]);
        if (error) throw error;
      }

      setShowCountdownModal(false);
      fetchData();
    } catch (error) {
      console.error(error);
      alert('บันทึกการ์ดแจ้งเตือนไม่สำเร็จ: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCountdown = async (id) => {
    if (!canManageCalendar || !window.confirm('ยืนยันการลบการ์ดแจ้งเตือนนี้?')) return;
    try {
      await supabase.from('calendar_countdowns').delete().eq('id', id);
      fetchData();
    } catch (error) {
      alert('ลบการ์ดแจ้งเตือนไม่สำเร็จ');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    if (!canManageCalendar) return;
    setSubmitting(true);
    try {
      let payload = { id: 1 };
      
      if (settingsModalType === 'banner') {
        payload[`${editBannerField}_title`] = settingsForm.title;
        payload[`${editBannerField}_subtitle`] = settingsForm.subtitle;
      } else {
        payload = { ...settingsForm };
      }

      const { data, error } = await supabase.from('page_settings').upsert(payload, { onConflict: 'id' }).select();
      if (error) throw error;
      if (data && data.length > 0) setSettings(prev => ({ ...prev, ...data[0] }));
      
      setShowSettingsModal(false);
    } catch (error) {
      alert('บันทึกข้อความหน้าเว็บไม่สำเร็จ');
    } finally {
      setSubmitting(false);
    }
  };

  const bentoGlass = "rounded-3xl sm:rounded-[2.5rem] bg-white/85 backdrop-blur-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-slate-100/80 relative overflow-hidden";
  const weatherMeta = getWeatherInfo(weather.code);

  return (
    <div className="relative font-sans text-slate-900 bg-[#fdfcff] min-h-screen pt-2 sm:pt-4 pb-24 sm:pb-32 overflow-x-clip">
      <AuroraBackground />

      <div className="relative z-10 max-w-[1150px] mx-auto px-4 sm:px-6">

        {/* ---------------- Header Section (กระชับพื้นที่ว่าง + Quick Jump Navigation) ---------------- */}
        <FadeInSection delay="0.1s">
          
          <div className="relative text-center max-w-4xl mx-auto pt-1 sm:pt-2 pb-3 sm:pb-4 transition-colors duration-300">
            {canManageCalendar && (
              <div className="flex justify-center sm:justify-end mb-2 sm:mb-1">
                <button
                  type="button"
                  onClick={() => openSettingsModal('header')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/95 border border-slate-200 text-slate-700 hover:text-purple-700 hover:border-purple-200 rounded-xl text-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                  <span>แก้ไขส่วนหัวหน้าเว็บ</span>
                </button>
              </div>
            )}

            <h1 className="text-[1.85rem] sm:text-4xl md:text-5xl lg:text-[3.35rem] font-extrabold mb-2 tracking-tight leading-[1.2] text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-purple-800 to-rose-600 drop-shadow-sm px-1">
              {settings.header_title}
            </h1>
            {settings.header_subtitle && (
              <p className="font-medium text-slate-600 text-sm sm:text-base md:text-lg leading-relaxed mx-auto max-w-2xl px-2 whitespace-pre-line">
                {settings.header_subtitle}
              </p>
            )}

            {/* ⚡ แถบปุ่มลัดข้ามหมวดหมู่ (Quick Jump Navigation) */}
            <div className="mt-4 sm:mt-5 flex justify-center">
              <nav
                aria-label="ทางลัดหมวดหมู่ปฏิทิน"
                className="inline-flex items-center gap-1 p-1 rounded-full bg-white/90 backdrop-blur-xl border border-slate-200/80 shadow-[0_4px_18px_rgba(0,0,0,0.04)] max-w-full overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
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

          {/* 📌 Widget Section: Date, Weather, Today's Events & Graphic */}
          <div id="sec-overview" className="scroll-mt-24 w-full max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-6 sm:gap-8 lg:gap-14 mt-4 sm:mt-6 mb-10 sm:mb-14">
            
            {/* กล่องซ้าย: ข้อมูลวันที่และแจ้งเตือน */}
            <div className="w-full md:w-[54%] lg:w-[52%] flex flex-col gap-3.5 sm:gap-4 relative z-10">
              
              {/* 🎨 การ์ดวันที่และอุณหภูมิ */}
              <div className="flex bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-500 rounded-[1.75rem] sm:rounded-[2rem] p-2 sm:p-2.5 shadow-[0_15px_40px_-10px_rgba(147,51,234,0.35)] relative overflow-hidden border border-white/20">
                
                <div className="absolute -top-12 -left-12 w-32 h-32 bg-white/20 rounded-full blur-2xl"></div>
                <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-pink-500/40 rounded-full blur-2xl"></div>

                {/* อุณหภูมิ + ไอคอนสภาพอากาศ Dynamic */}
                <div className="w-5/12 flex flex-col items-center justify-center text-white py-3.5 sm:py-5 px-1 relative z-10">
                  <div className="relative w-12 h-12 sm:w-16 sm:h-16 mb-1 sm:mb-1.5 drop-shadow-xl hover:scale-110 transition-transform duration-500">
                    <DynamicWeatherIcon code={weather.code} />
                  </div>
                  <div className="flex items-start drop-shadow-md">
                    <span className="text-[2.4rem] sm:text-[3.35rem] leading-none font-black tracking-tighter">{weather.temp}</span>
                    <span className="text-base sm:text-xl font-bold mt-1 sm:mt-1.5 opacity-90">°C</span>
                  </div>
                  <span className="mt-1 text-[10px] sm:text-[11px] font-bold text-white/90 bg-white/15 px-2.5 py-0.5 rounded-full backdrop-blur-sm">
                    {weatherMeta.label}
                  </span>
                </div>

                {/* วันที่ */}
                <div className="w-7/12 bg-white/95 backdrop-blur-xl rounded-[1.35rem] sm:rounded-[1.5rem] flex flex-col items-center justify-center py-4 sm:py-6 px-2 shadow-[0_8px_30px_rgba(0,0,0,0.1)] text-slate-800 relative z-10 border border-white text-center">
                  <span className="text-xs sm:text-[14px] font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600 uppercase tracking-widest">{thDay}</span>
                  <span className="text-[3.25rem] sm:text-[4.5rem] font-black leading-none my-1 tracking-tighter text-slate-800 drop-shadow-sm">{thDateNum}</span>
                  <span className="text-xs sm:text-[15px] font-extrabold text-slate-600">{thMonthYear}</span>
                </div>
              </div>

              {/* 🎨 การ์ดกำหนดการวันนี้ */}
              <div className="bg-white/85 backdrop-blur-lg rounded-[1.75rem] sm:rounded-[2rem] p-5 sm:p-6 shadow-lg shadow-slate-200/50 border border-white flex flex-col w-full min-h-[140px] max-h-[175px] relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-100 rounded-full blur-3xl -z-10 opacity-50 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-2.5 sm:pb-3 mb-2.5 sm:mb-3 shrink-0">
                  <div className="relative flex h-2.5 w-2.5 sm:h-3 sm:w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 sm:h-3 sm:w-3 bg-rose-500"></span>
                  </div>
                  <h4 className="text-xs sm:text-[14px] font-black text-slate-800 uppercase tracking-wide">กำหนดการวันนี้</h4>
                </div>
                
                <div className="flex flex-col gap-2.5 overflow-y-auto pr-1 flex-1">
                  {todayEvents.length > 0 ? (
                    todayEvents.map(ev => (
                      <div key={ev.id} className="flex items-start gap-2.5 group/item">
                        <span className="text-purple-500 mt-0.5 group-hover/item:translate-x-1 transition-transform shrink-0">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7"></path></svg>
                        </span>
                        <span className="text-xs sm:text-[14px] font-bold text-slate-600 leading-snug line-clamp-2 group-hover/item:text-purple-700 transition-colors">{ev.title}</span>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full py-2 opacity-60">
                      <svg className="w-7 h-7 sm:w-8 sm:h-8 text-slate-300 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                      <p className="text-xs sm:text-[13px] text-slate-500 font-semibold text-center">ไม่มีกำหนดการในวันนี้</p>
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* กล่องขวา: ภาพกราฟิก Calendar */}
            <div className="w-full md:w-[46%] lg:w-[48%] flex justify-center items-center relative">
              <motion.img 
                src={CalendarImg} 
                alt="Calendar Graphic" 
                className="w-full max-w-[230px] sm:max-w-[300px] md:max-w-[340px] lg:max-w-[390px] drop-shadow-2xl z-10 object-contain"
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />
            </div>
          </div>

        </FadeInSection>


        {/* ---------------- 📌 1. ปฏิทินการศึกษา (วิชาการ & ลงทะเบียน) ---------------- */}
        <section id="sec-academic" className="scroll-mt-24">
          <FadeInSection delay="0.2s">
            <div className={`p-5 sm:p-8 md:p-10 lg:p-12 mb-10 sm:mb-14 ${bentoGlass}`}>

              {canManageCalendar && (
                <SectionAdminToolbar
                  onEditBanner={() => openBannerModal('sec_calendar')}
                  onAddItem={() => { setEditingItem(null); setFormData({ ...EMPTY_FORM, category: 'academic', semester: activeSemester }); setShowModal(true); }}
                  addLabel="เพิ่มกำหนดการ/ลงทะเบียน"
                />
              )}

              <div className="mb-6 sm:mb-8 flex flex-col items-center">
                <SectionBanner text={settings.sec_calendar_title || 'กำหนดการและวันลงทะเบียน'} variant="calendar" />
                {settings.sec_calendar_subtitle && (
                  <p className="text-slate-500 font-medium text-xs sm:text-sm text-center -mt-4 md:-mt-8 mb-2 whitespace-pre-line">
                    {settings.sec_calendar_subtitle}
                  </p>
                )}
              </div>

              {/* ปุ่มสลับเทอม (Tab Switcher) */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6 mb-7 sm:mb-10 border-b border-slate-200/60 pb-5 sm:pb-6">
                <div>
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                    ภาคการศึกษาที่ {activeSemester}
                  </h2>
                  <p className="text-slate-500 text-xs sm:text-sm md:text-base font-medium mt-1">ระดับปริญญาตรี และบัณฑิตศึกษา (มจพ. กรุงเทพฯ)</p>
                </div>
                <div className="flex flex-wrap bg-slate-100/80 p-1.5 rounded-2xl shadow-sm self-start md:self-auto">
                  {semesters.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setActiveSemester(term)}
                      className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 cursor-pointer ${activeSemester === term ? 'bg-white text-purple-700 shadow-[0_2px_10px_rgba(0,0,0,0.05)]' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      ภาคเรียนที่ {term}
                    </button>
                  ))}
                </div>
              </div>

              {/* ตารางข้อมูล */}
              {loading ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                  {[1, 2].map((n) => (
                    <div key={n} className="h-72 rounded-[1.5rem] bg-slate-100 animate-pulse" />
                  ))}
                </div>
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSemester}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-10"
                  >
                    {/* ตารางที่ 1: กำหนดการทางวิชาการ */}
                    <div>
                      <div className="flex items-center gap-3 mb-4 sm:mb-5">
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                          <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                        </div>
                        <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900">กำหนดการทางวิชาการ</h3>
                      </div>

                      <div className="bg-slate-50/70 rounded-2xl sm:rounded-[1.5rem] shadow-[0_4px_15px_rgba(0,0,0,0.02)] border border-slate-100 relative">
                        <div className="overflow-x-auto w-full rounded-2xl sm:rounded-[1.5rem]">
                          <table className="w-full min-w-[330px] text-left text-xs sm:text-sm md:text-[15px]">
                            <thead className="bg-slate-100/80 border-b border-slate-200/80 text-slate-700">
                              <tr>
                                <th className="py-3.5 px-4 sm:py-4 sm:px-5 font-bold w-[38%] sm:w-[40%]">วัน/เดือน/ปี</th>
                                <th className="py-3.5 px-4 sm:py-4 sm:px-5 font-bold">กิจกรรม</th>
                                <th className="py-3.5 px-3 font-bold text-right w-16">บันทึก</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100/80">
                              {academicList.length === 0 ? (
                                <tr>
                                  <td colSpan={3} className="py-8 text-center text-slate-400 font-medium">ยังไม่มีกำหนดการในภาคเรียนนี้</td>
                                </tr>
                              ) : (
                                academicList.map((item) => (
                                  <tr key={item.id} className="hover:bg-white transition-colors duration-200">
                                    <td className="py-3 px-4 sm:py-3.5 sm:px-5 font-semibold text-slate-800 leading-snug align-top">
                                      {formatDateTH(item.date, item.end_date)}
                                    </td>
                                    <td className="py-3 px-4 sm:py-3.5 sm:px-5 text-slate-600 font-medium leading-relaxed align-top">
                                      {item.title}
                                    </td>
                                    <td className="py-3 px-3 sm:py-3.5 text-right whitespace-nowrap align-top">
                                      <div className="inline-flex items-center gap-1">
                                        <AddToCalendarButton item={item} />
                                        {canManageCalendar && (
                                          <>
                                            <button
                                              type="button"
                                              onClick={() => handleOpenEditEvent(item)}
                                              className="w-7 h-7 rounded-lg bg-[#a2abb3] text-white hover:bg-slate-600 inline-flex items-center justify-center transition-colors cursor-pointer"
                                              title="แก้ไข"
                                            >
                                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleDeleteEvent(item.id)}
                                              className="w-7 h-7 rounded-lg bg-rose-500 text-white hover:bg-rose-600 inline-flex items-center justify-center transition-colors cursor-pointer"
                                              title="ลบ"
                                            >
                                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                            </button>
                                          </>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>

                    {/* ตารางที่ 2: กำหนดการลงทะเบียน */}
                    <div className="flex flex-col">
                      <div className="flex items-center gap-3 mb-4 sm:mb-5">
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                          <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                        </div>
                        <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900">กำหนดการลงทะเบียนเรียน</h3>
                      </div>

                      <div className="bg-slate-50/70 rounded-2xl sm:rounded-[1.5rem] shadow-[0_4px_15px_rgba(0,0,0,0.02)] border border-slate-100 relative mb-5 sm:mb-6">
                        <div className="overflow-x-auto w-full rounded-2xl sm:rounded-[1.5rem]">
                          <table className="w-full min-w-[330px] text-left text-xs sm:text-sm md:text-[15px]">
                            <thead className="bg-slate-100/80 border-b border-slate-200/80 text-slate-700">
                              <tr>
                                <th className="py-3.5 px-4 sm:py-4 sm:px-5 font-bold w-[38%] sm:w-[40%]">วัน/เดือน/ปี</th>
                                <th className="py-3.5 px-4 sm:py-4 sm:px-5 font-bold">กลุ่มนักศึกษา</th>
                                <th className="py-3.5 px-3 font-bold text-right w-16">บันทึก</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100/80">
                              {registrationList.length === 0 ? (
                                <tr>
                                  <td colSpan={3} className="py-8 text-center text-slate-400 font-medium">ยังไม่มีกำหนดการในภาคเรียนนี้</td>
                                </tr>
                              ) : (
                                registrationList.map((item) => (
                                  <tr key={item.id} className="hover:bg-white transition-colors duration-200">
                                    <td className="py-3 px-4 sm:py-3.5 sm:px-5 font-bold text-indigo-600 leading-snug align-top">
                                      {formatDateTH(item.date, item.end_date)}
                                    </td>
                                    <td className="py-3 px-4 sm:py-3.5 sm:px-5 text-slate-700 font-medium leading-relaxed align-top">
                                      {item.title}
                                    </td>
                                    <td className="py-3 px-3 sm:py-3.5 text-right whitespace-nowrap align-top">
                                      <div className="inline-flex items-center gap-1">
                                        <AddToCalendarButton item={item} />
                                        {canManageCalendar && (
                                          <>
                                            <button
                                              type="button"
                                              onClick={() => handleOpenEditEvent(item)}
                                              className="w-7 h-7 rounded-lg bg-[#a2abb3] text-white hover:bg-slate-600 inline-flex items-center justify-center transition-colors cursor-pointer"
                                              title="แก้ไข"
                                            >
                                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleDeleteEvent(item.id)}
                                              className="w-7 h-7 rounded-lg bg-rose-500 text-white hover:bg-rose-600 inline-flex items-center justify-center transition-colors cursor-pointer"
                                              title="ลบ"
                                            >
                                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                            </button>
                                          </>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 mt-auto mb-2">
                        <a href="https://acdserv.kmutnb.ac.th/academic-calendar" target="_blank" rel="noreferrer" className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white text-slate-700 border border-slate-200 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-sm">
                          <svg className="w-4 h-4 sm:w-5 sm:h-5 text-slate-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                          ดาวน์โหลดปฏิทิน PDF
                        </a>
                        <a href="https://reg2.kmutnb.ac.th/registrar/" target="_blank" rel="noreferrer" className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 sm:px-7 py-3 rounded-xl font-bold text-xs sm:text-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all">
                          เข้าระบบลงทะเบียน (REG)
                          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                        </a>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              )}

              {/* ข้อมูลติดต่อเพิ่มเติมสำหรับปัญหาลงทะเบียน */}
              <div className="mt-6 sm:mt-8 bg-slate-50 border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6 shadow-sm relative">
                {canManageCalendar && <ActionButtons onEdit={() => openSettingsModal('warning')} positionClass="top-3.5 right-3.5" hideDelete={true} />}
                <div className={`flex items-start sm:items-center gap-3.5 sm:gap-4 ${canManageCalendar ? 'pr-10' : ''}`}>
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0 shadow-inner border border-blue-200/50 mt-0.5 sm:mt-0">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-[16px] font-extrabold text-slate-800 mb-1">{settings.warning_title}</h3>
                    <p className="text-xs sm:text-[13px] text-slate-500 font-medium whitespace-pre-line leading-relaxed">{settings.warning_subtitle}</p>
                  </div>
                </div>
                <div className={`flex flex-col sm:flex-row gap-2.5 sm:gap-3 w-full lg:w-auto shrink-0 ${canManageCalendar ? 'lg:pr-10' : ''}`}>
                  <a href="https://acdserv.kmutnb.ac.th/" target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-slate-100 transition-colors shadow-sm">
                    กองบริการการศึกษา
                  </a>
                  <a href="https://it-clinic.icit.kmutnb.ac.th/" target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-slate-100 transition-colors shadow-sm">
                    แจ้งซ่อม ICIT (รหัสผ่าน)
                  </a>
                </div>
              </div>
            </div>
          </FadeInSection>
        </section>

        {/* ---------------- 📌 2. การ์ดแจ้งเตือนวันสำคัญในปฏิทินการศึกษา (DAYS LEFT - แอดเพิ่มได้มากกว่า 1 อัน) ---------------- */}
        {(visibleCountdowns.length > 0 || canManageCalendar) && (
          <section id="sec-countdown" className="scroll-mt-24">
            <FadeInSection delay="0.25s">
              <div className={`p-5 sm:p-8 md:p-10 lg:p-12 mb-10 sm:mb-14 ${bentoGlass}`}>

                {canManageCalendar && (
                  <SectionAdminToolbar
                    onEditBanner={() => openBannerModal('sec_countdown')}
                    onAddItem={() => handleOpenCountdownModal()}
                    addLabel="เพิ่มการ์ดแจ้งเตือน (DAYS LEFT)"
                  />
                )}

                <div className="mb-6 sm:mb-8 flex flex-col items-center">
                  <SectionBanner text={settings.sec_countdown_title || 'แจ้งเตือนกำหนดการสำคัญในปฏิทินการศึกษา'} variant="calendar" />
                  {settings.sec_countdown_subtitle && (
                    <p className="text-slate-500 font-medium text-xs sm:text-sm text-center -mt-4 md:-mt-8 mb-2 whitespace-pre-line">
                      {settings.sec_countdown_subtitle}
                    </p>
                  )}
                </div>

                {visibleCountdowns.length > 0 ? (
                  <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6">
                    {visibleCountdowns.map((item) => {
                      const { days, isExpired } = calculateDaysRemaining(item.target_date);
                      const theme = ALERT_DAYS_LEFT_THEMES[item.color_theme] || ALERT_DAYS_LEFT_THEMES['pink-purple'];

                      return (
                        <div
                          key={item.id}
                          className={`relative pt-4 sm:pt-3 pl-2 sm:pl-10 ${item.is_active === false ? 'opacity-65' : ''}`}
                        >
                          {canManageCalendar && (
                            <ActionButtons
                              onEdit={() => handleOpenCountdownModal(item)}
                              onDelete={() => handleDeleteCountdown(item.id)}
                              positionClass="top-6 right-3 sm:top-5 sm:right-4"
                            />
                          )}

                          <div className="flex flex-col sm:flex-row items-center">
                            {/* ไอคอนปฏิทินแบบ 2 ชั้นพร้อมป้าย DAYS / LEFT */}
                            <div className="relative z-20 flex items-center shrink-0 -mb-6 sm:mb-0 sm:-mr-12 select-none">
                              <div className="relative">
                                <div className={`absolute top-1.5 left-1.5 w-24 h-24 sm:w-28 sm:h-28 rounded-[1.35rem] ${theme.calShadow} -rotate-3`} />
                                <div className="relative z-10 flex justify-around px-4 -mb-2.5">
                                  <span className={`w-3 h-5 rounded-full ${theme.calHeader} border-2 border-white shadow-xs`} />
                                  <span className={`w-3 h-5 rounded-full ${theme.calHeader} border-2 border-white shadow-xs`} />
                                </div>
                                <div className={`relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-[1.35rem] bg-white p-1.5 border-[3px] ${theme.outerBorder} shadow-md flex flex-col -rotate-3`}>
                                  <div className={`h-4 sm:h-5 rounded-t-xl ${theme.calHeader}`} />
                                  <div className={`flex-1 mt-1 rounded-b-xl ${theme.calBody} flex items-center justify-center`}>
                                    <span className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-none tabular-nums">
                                      {isExpired ? '0' : days}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="relative z-10 flex flex-col gap-1 -ml-2">
                                <span className={`px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-r-xl rounded-tl-md font-black text-sm sm:text-base tracking-wider shadow-sm -rotate-2 ${theme.daysTag}`}>
                                  {isExpired ? 'ENDED' : 'DAYS'}
                                </span>
                                <span className={`px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-r-xl rounded-bl-md font-black text-sm sm:text-base tracking-wider shadow-sm rotate-1 ${theme.leftTag}`}>
                                  {isExpired ? 'TIME' : 'LEFT'}
                                </span>
                              </div>
                            </div>

                            {/* กล่องรายละเอียดวันสำคัญ */}
                            <div className={`w-full rounded-[2rem] bg-white border-[3.5px] sm:border-[4px] ${theme.outerBorder} shadow-[0_10px_28px_rgba(236,28,121,0.08)] pt-8 pb-5 px-5 sm:py-6 sm:pl-16 sm:pr-7 ${canManageCalendar ? 'sm:pr-24' : ''} flex flex-col items-center justify-center text-center`}>
                              {(item.semester_badge || item.is_active === false) && (
                                <div className="flex flex-wrap items-center justify-center gap-1.5 mb-1.5">
                                  {item.semester_badge && (
                                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${theme.badge}`}>
                                      {item.semester_badge}
                                    </span>
                                  )}
                                  {item.is_active === false && canManageCalendar && (
                                    <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold">
                                      ซ่อนจากหน้าเว็บ
                                    </span>
                                  )}
                                </div>
                              )}

                              <h3 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 leading-snug whitespace-pre-line">
                                {item.title}
                              </h3>

                              <p className="text-xs sm:text-sm md:text-[15px] font-bold text-slate-700 mt-1.5">
                                {item.date_range_text || `กำหนดการถึงวันที่ ${formatThaiDateFull(item.target_date)}`}
                              </p>

                              {item.subtitle && (
                                <p className="text-xs text-slate-500 font-medium mt-1 max-w-xl whitespace-pre-line">
                                  {item.subtitle}
                                </p>
                              )}

                              {item.btn_url && (
                                <div className="mt-3">
                                  <a
                                    href={item.btn_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold shadow-xs hover:opacity-95 transition-all ${theme.btn}`}
                                  >
                                    <span>{item.btn_text || 'ดำเนินการ / ดูรายละเอียด'}</span>
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                                  </a>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="max-w-3xl mx-auto text-center py-8 px-4 rounded-3xl bg-pink-50/40 border-2 border-dashed border-pink-200">
                    <p className="text-xs sm:text-sm font-bold text-slate-600">
                      ยังไม่มีการ์ดแจ้งเตือนกำหนดการสำคัญในปฏิทินการศึกษา
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      กดปุ่ม "+ เพิ่มการ์ดแจ้งเตือน (DAYS LEFT)" ด้านบนเพื่อเพิ่มการ์ดแจ้งเตือนวันสำคัญได้มากกว่า 1 รายการ
                    </p>
                  </div>
                )}

              </div>
            </FadeInSection>
          </section>
        )}

      </div>

      {/* ================= MODALS ================= */}
      
      {/* 1. Modal จัดการข้อความหน้าเว็บ (Page Settings) */}
      <AnimatePresence>
        {canManageCalendar && showSettingsModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowSettingsModal(false)} />
            <motion.form onSubmit={handleSaveSettings} initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="relative z-10 bg-white w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-[1.5rem] sm:rounded-[2rem] p-5 sm:p-8 shadow-2xl border border-slate-100 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3 sm:pb-4 gap-2">
                <h3 className="text-base sm:text-xl font-extrabold text-slate-900">
                  {settingsModalType === 'header' ? '✏️ แก้ไขข้อความส่วนหัวเว็บ' : 
                   settingsModalType === 'banner' ? '✏️ แก้ไขแบนเนอร์' : 
                   '✏️ แก้ไขช่องทางการติดต่อ'}
                </h3>
                <button type="button" onClick={() => setShowSettingsModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center transition-colors shrink-0 cursor-pointer">✕</button>
              </div>
              
              {settingsModalType === 'header' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">หัวข้อหลัก</label>
                    <input type="text" value={settingsForm.header_title} onChange={e => setSettingsForm({...settingsForm, header_title: e.target.value})} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">คำบรรยายหัวข้อ (กด Enter ขึ้นบรรทัดใหม่ได้)</label>
                    <textarea rows="3" value={settingsForm.header_subtitle} onChange={e => setSettingsForm({...settingsForm, header_subtitle: e.target.value})} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm whitespace-pre-line" />
                  </div>
                </>
              )}

              {settingsModalType === 'banner' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">ชื่อแบนเนอร์</label>
                    <input type="text" value={settingsForm.title || ''} onChange={(e) => setSettingsForm({...settingsForm, title: e.target.value})} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">คำอธิบายแบนเนอร์ (เว้นว่างได้)</label>
                    <textarea rows="3" value={settingsForm.subtitle || ''} onChange={(e) => setSettingsForm({...settingsForm, subtitle: e.target.value})} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm whitespace-pre-line"></textarea>
                  </div>
                </>
              )}

              {settingsModalType === 'warning' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">หัวข้อติดต่อเมื่อมีปัญหา</label>
                    <input type="text" value={settingsForm.warning_title} onChange={e => setSettingsForm({...settingsForm, warning_title: e.target.value})} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">รายละเอียดช่องทางติดต่อ</label>
                    <input type="text" value={settingsForm.warning_subtitle} onChange={e => setSettingsForm({...settingsForm, warning_subtitle: e.target.value})} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">ข้อความแจ้งเตือน (ข้อควรระวัง)</label>
                    <textarea value={settingsForm.warning_text} onChange={e => setSettingsForm({...settingsForm, warning_text: e.target.value})} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm whitespace-pre-line" rows={3}></textarea>
                  </div>
                </>
              )}

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowSettingsModal(false)} className="px-4 sm:px-5 py-2.5 rounded-full text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer">ยกเลิก</button>
                <button type="submit" disabled={submitting} className="px-5 sm:px-6 py-2.5 rounded-full text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 shadow-md transition-colors cursor-pointer">{submitting ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}</button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Modal จัดการ Event ปฏิทินการศึกษา (วิชาการ / ลงทะเบียน) */}
      <AnimatePresence>
        {canManageCalendar && showModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
            <motion.form onSubmit={handleSaveEvent} initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="relative z-10 bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[1.5rem] sm:rounded-[2rem] p-5 sm:p-8 shadow-2xl border border-slate-100 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3 sm:pb-4 gap-2">
                <h3 className="text-base sm:text-xl font-extrabold text-slate-900">{editingItem ? '✏️ แก้ไขกำหนดการ' : '✨ เพิ่มกำหนดการใหม่'}</h3>
                <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center transition-colors shrink-0 cursor-pointer">✕</button>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ประเภทข้อมูล</label>
                <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 bg-white text-sm">
                  <option value="academic">กำหนดการทางวิชาการ</option>
                  <option value="registration">กำหนดการลงทะเบียนเรียน</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ภาคการศึกษา (เช่น 1/2569) <span className="text-rose-500">*</span></label>
                <input type="text" value={formData.semester} onChange={e => setFormData({...formData, semester: e.target.value})} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm" required />
              </div>
              
              {/* ช่วงวันที่ Start Date - End Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">วันเริ่มต้น <span className="text-rose-500">*</span></label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={e => {
                      const nextStart = e.target.value;
                      setFormData(prev => ({
                        ...prev,
                        date: nextStart,
                        end_date: prev.end_date && prev.end_date < nextStart ? '' : prev.end_date
                      }));
                    }}
                    className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 bg-white text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">วันสิ้นสุด <span className="text-slate-400 font-normal">(ถ้ามี)</span></label>
                  <input
                    type="date"
                    value={formData.end_date || ''}
                    min={formData.date || undefined}
                    onChange={e => setFormData({...formData, end_date: e.target.value})}
                    className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 bg-white text-sm"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">รายละเอียด / ชื่อกำหนดการ <span className="text-rose-500">*</span></label>
                <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 text-sm" required />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 mt-4">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 sm:px-5 py-2.5 rounded-full text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer">ยกเลิก</button>
                <button type="submit" disabled={submitting} className="px-5 sm:px-6 py-2.5 rounded-full text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 shadow-md transition-colors cursor-pointer">{submitting ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}</button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Modal จัดการการ์ดแจ้งเตือนกำหนดการสำคัญ (DAYS LEFT - เพิ่มได้มากกว่า 1 อัน) */}
      <AnimatePresence>
        {canManageCalendar && showCountdownModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowCountdownModal(false)} />
            <motion.form onSubmit={handleSaveCountdown} initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="relative z-10 bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[1.5rem] sm:rounded-[2rem] p-5 sm:p-8 shadow-2xl border border-slate-100 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3 sm:pb-4 gap-2">
                <h3 className="text-base sm:text-xl font-extrabold text-slate-900">
                  {editingCountdown ? '✏️ แก้ไขการ์ดแจ้งเตือนวันสำคัญ (DAYS LEFT)' : '🔔 เพิ่มการ์ดแจ้งเตือนวันสำคัญในปฏิทิน'}
                </h3>
                <button type="button" onClick={() => setShowCountdownModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center transition-colors shrink-0 cursor-pointer">✕</button>
              </div>

              <div className="flex items-center justify-between gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-800">แสดงการ์ดแจ้งเตือนนี้บนหน้าเว็บ</p>
                  <p className="text-[11px] text-slate-500">ระบบจะคำนวณจำนวนวันที่เหลือ (DAYS LEFT) ให้อัตโนมัติจากวันที่กำหนด</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={countdownForm.is_active ?? true}
                    onChange={e => setCountdownForm({ ...countdownForm, is_active: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">ป้ายภาคการศึกษา / หมวดหมู่ (ไม่บังคับ)</label>
                  <input
                    value={countdownForm.semester_badge || ''}
                    onChange={e => setCountdownForm({ ...countdownForm, semester_badge: e.target.value })}
                    placeholder="เช่น ภาคเรียนที่ 1/2569 • ลงทะเบียนเรียน"
                    className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ลำดับแสดงผล</label>
                  <input
                    type="number"
                    value={countdownForm.order_num || 1}
                    onChange={e => setCountdownForm({ ...countdownForm, order_num: e.target.value })}
                    className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">หัวข้อวันสำคัญที่ใกล้มาถึง / ใกล้หมดเวลา <span className="text-rose-500">*</span></label>
                <textarea
                  required
                  rows="2"
                  value={countdownForm.title || ''}
                  onChange={e => setCountdownForm({ ...countdownForm, title: e.target.value })}
                  placeholder="เช่น วันสุดท้ายของการลงทะเบียนเรียน&#10;และชำระเงินค่าธรรมเนียมการศึกษา"
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold whitespace-pre-line"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">วันและเวลาสิ้นสุดกำหนดการ (คำนวณ DAYS LEFT) <span className="text-rose-500">*</span></label>
                  <input
                    required
                    type="datetime-local"
                    value={countdownForm.target_date_local || ''}
                    onChange={e => setCountdownForm({ ...countdownForm, target_date_local: e.target.value })}
                    className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ข้อความช่วงวันที่แสดงในการ์ด <span className="text-rose-500">*</span></label>
                  <input
                    required
                    value={countdownForm.date_range_text || ''}
                    onChange={e => setCountdownForm({ ...countdownForm, date_range_text: e.target.value })}
                    placeholder="เช่น 15 - 25 มิถุนายน 2569"
                    className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">รายละเอียดเพิ่มเติม (ไม่บังคับ)</label>
                <input
                  value={countdownForm.subtitle || ''}
                  onChange={e => setCountdownForm({ ...countdownForm, subtitle: e.target.value })}
                  placeholder="เช่น ดำเนินการผ่านระบบ REG มจพ. ก่อนเวลา 23.59 น."
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">เลือกโทนสีการ์ดแจ้งเตือน</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.entries(ALERT_DAYS_LEFT_THEMES).map(([key, th]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCountdownForm({ ...countdownForm, color_theme: key })}
                      className={`p-2.5 rounded-xl text-xs font-bold border text-left flex items-center gap-2 transition-all cursor-pointer ${
                        (countdownForm.color_theme || 'pink-purple') === key
                          ? 'border-purple-600 bg-purple-50 text-purple-900 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${th.calHeader}`} />
                      <span className="truncate">{th.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border border-slate-200 p-4 rounded-2xl bg-slate-50">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">ข้อความปุ่มลัด (ไม่บังคับ)</label>
                  <input
                    value={countdownForm.btn_text || ''}
                    onChange={e => setCountdownForm({ ...countdownForm, btn_text: e.target.value })}
                    placeholder="เช่น เข้าระบบ REG"
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">ลิงก์ปลายทาง (เว้นว่างได้)</label>
                  <input
                    type="url"
                    value={countdownForm.btn_url || ''}
                    onChange={e => setCountdownForm({ ...countdownForm, btn_url: e.target.value })}
                    placeholder="https://reg2.kmutnb.ac.th/registrar/"
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowCountdownModal(false)} className="px-4 sm:px-5 py-2.5 rounded-full text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer">ยกเลิก</button>
                <button type="submit" disabled={submitting} className="px-5 sm:px-6 py-2.5 rounded-full text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 shadow-md transition-colors cursor-pointer">{submitting ? 'กำลังบันทึก...' : 'บันทึกการ์ดแจ้งเตือน'}</button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}