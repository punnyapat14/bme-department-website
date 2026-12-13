import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { AuroraBackground, SectionBanner } from '../../components/ThemeElements';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabaseClient';

// ==========================================
// 📌 Component: Fade-in เวลาเลื่อนจอ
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
      { threshold: 0.06 }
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
// 📌 Animated Circular Vehicle Badge Icon
// ==========================================
const AnimatedVehicleBadge = ({ type = 'train', bgClass = 'bg-purple-700', ringClass = 'bg-purple-400' }) => {
  const getMotionConfig = () => {
    switch (type) {
      case 'train':
        return {
          animate: { x: [-1.5, 1.5, -1.5] },
          transition: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
        };
      case 'bus':
      case 'songthaew':
        return {
          animate: { y: [0, -2, 0] },
          transition: { duration: 1.8, repeat: Infinity, ease: 'easeInOut' },
        };
      case 'boat':
        return {
          animate: { y: [0, -2.5, 0], rotate: [-3, 3, -3] },
          transition: { duration: 2.5, repeat: Infinity, ease: 'easeInOut' },
        };
      case 'car':
        return {
          animate: { x: [-1.5, 1.5, -1.5] },
          transition: { duration: 2.0, repeat: Infinity, ease: 'easeInOut' },
        };
      default:
        return {
          animate: { scale: [1, 1.05, 1] },
          transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
        };
    }
  };

  const motionCfg = getMotionConfig();

  return (
    <div className="relative w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center shrink-0">
      <motion.span
        animate={{ scale: [1, 1.24, 1], opacity: [0.38, 0, 0.38] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute inset-0 rounded-full ${ringClass} pointer-events-none`}
      />
      <motion.div
        whileHover={{ scale: 1.1, rotate: 4 }}
        className={`relative z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-full ${bgClass} text-white flex items-center justify-center shadow-md ring-2 ring-white`}
      >
        <motion.div animate={motionCfg.animate} transition={motionCfg.transition}>
          {type === 'train' && (
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2c-4 0-8 .5-8 4v9.5C4 17.43 5.57 19 7.5 19L6 20.5v.5h2l2-2h4l2 2h2v-.5L16.5 19c1.93 0 3.5-1.57 3.5-3.5V6c0-3.5-4-4-8-4zM7.5 17c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm3.5-6H6V6h5v5zm5.5 6c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6h-5V6h5v5z" />
            </svg>
          )}
          {type === 'bus' && (
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6H6V6h12v5z" />
            </svg>
          )}
          {type === 'songthaew' && (
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
            </svg>
          )}
          {type === 'boat' && (
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 21c-1.39 0-2.78-.47-4-1.32-2.44 1.71-5.56 1.71-8 0C6.78 20.53 5.39 21 4 21H2v2h2c1.38 0 2.74-.35 4-.99 2.52 1.29 5.48 1.29 8 0 1.26.65 2.62.99 4 .99h2v-2h-2zM3.95 19H4c1.6 0 3.02-.88 4-2 .98 1.12 2.4 2 4 2s3.02-.88 4-2c.98 1.12 2.4 2 4 2h.05l1.89-6.68c.08-.26.06-.54-.06-.78s-.34-.42-.6-.5L20 10.62V6c0-1.1-.9-2-2-2h-3V1H9v3H6c-1.1 0-2 .9-2 2v4.62l-1.29.42c-.26.08-.48.26-.6.5s-.15.52-.06.78L3.95 19zM6 6h12v3.97L12 8 6 9.97V6z" />
            </svg>
          )}
          {type === 'car' && (
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.85 7h10.29l1.08 3.11H5.77L6.85 7zM19 17H5v-5h14v5zM7.5 13c-.83 0-1.5.67-1.5 1.5S6.67 16 7.5 16s1.5-.67 1.5-1.5S8.33 13 7.5 13zm9 0c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5z" />
            </svg>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
};

// ==========================================
// 📌 Animated Route Arrow
// ==========================================
const AnimatedRouteArrow = ({ colorClass = 'text-purple-700' }) => (
  <motion.span
    animate={{ x: [0, 4, 0] }}
    transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
    className={`inline-flex items-center justify-center mx-1.5 font-extrabold ${colorClass}`}
  >
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8-8-8z" />
    </svg>
  </motion.span>
);

// ==========================================
// 📌 ปุ่มแก้ไข / ลบ บนการ์ดย่อย
// ==========================================
const ActionButtons = ({ onEdit, onDelete, positionClass = 'top-2 right-2' }) => (
  <div className={`absolute ${positionClass} flex items-center gap-1.5 z-30`}>
    {onEdit && (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onEdit();
        }}
        title="แก้ไขข้อมูล"
        className="w-7 h-7 flex items-center justify-center bg-slate-800/85 hover:bg-slate-900 backdrop-blur-md text-white rounded-lg shadow-md transition-all active:scale-95 ring-2 ring-white/90"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.2"
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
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
        className="w-7 h-7 flex items-center justify-center bg-rose-500/90 hover:bg-rose-600 backdrop-blur-md text-white rounded-lg shadow-md transition-all active:scale-95 ring-2 ring-white/90"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.2"
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
          />
        </svg>
      </button>
    )}
  </div>
);

const SectionAdminToolbar = ({ onEditBanner, onAddItem, addLabel }) => (
  <div className="flex flex-wrap items-center justify-end gap-2 mb-5 pb-3 border-b border-slate-200/60 relative z-30">
    <span className="text-[11px] font-bold text-slate-400 mr-auto hidden sm:inline-flex items-center gap-1.5">
      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
      โหมดผู้ดูแลระบบ
    </span>
    {onEditBanner && (
      <button
        type="button"
        onClick={onEditBanner}
        className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all active:scale-95"
      >
        <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.2"
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
        </svg>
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
// 📌 Theme Colors Mapping ตามแบบออกแบบ
// ==========================================
const COLOR_STYLES = {
  purple: {
    circleBg: 'bg-[#7e3af2]',
    ringBg: 'bg-purple-400',
    pillBg: 'bg-[#7e3af2] text-white',
    stationText: 'text-[#7e3af2]',
    subBannerBg: 'bg-[#d8b4fe]/75 text-slate-900',
    highlightText: 'text-[#7e3af2]',
    arrowText: 'text-[#7e3af2]',
  },
  blue: {
    circleBg: 'bg-[#1d4ed8]',
    ringBg: 'bg-blue-400',
    pillBg: 'bg-[#1d4ed8] text-white',
    stationText: 'text-[#1d4ed8]',
    subBannerBg: 'bg-[#bfdbfe] text-slate-900',
    highlightText: 'text-[#1d4ed8]',
    arrowText: 'text-[#1d4ed8]',
  },
  red: {
    circleBg: 'bg-[#e11d48]',
    ringBg: 'bg-rose-400',
    pillBg: 'bg-[#e11d48] text-white',
    stationText: 'text-[#e11d48]',
    subBannerBg: 'bg-[#fecdd3] text-slate-900',
    highlightText: 'text-[#e11d48]',
    arrowText: 'text-[#e11d48]',
  },
  orange: {
    circleBg: 'bg-[#f97316]',
    ringBg: 'bg-orange-400',
    pillBg: 'bg-[#f97316] text-white',
    stationText: 'text-[#ea580c]',
    subBannerBg: 'bg-[#fed7aa] text-slate-900',
    highlightText: 'text-[#ea580c]',
    arrowText: 'text-[#ea580c]',
  },
  amber: {
    circleBg: 'bg-[#f59e0b]',
    ringBg: 'bg-amber-400',
    pillBg: 'bg-[#f59e0b] text-white',
    stationText: 'text-[#d97706]',
    subBannerBg: 'bg-[#fde68a] text-slate-900',
    highlightText: 'text-[#d97706]',
    arrowText: 'text-[#d97706]',
  },
  green: {
    circleBg: 'bg-[#15803d]',
    ringBg: 'bg-green-400',
    pillBg: 'bg-[#15803d] text-white',
    stationText: 'text-[#15803d]',
    subBannerBg: 'bg-[#bbf7d0] text-slate-900',
    highlightText: 'text-[#15803d]',
    arrowText: 'text-[#15803d]',
  },
  cyan: {
    circleBg: 'bg-[#0891b2]',
    ringBg: 'bg-cyan-400',
    pillBg: 'bg-[#0891b2] text-white',
    stationText: 'text-[#0891b2]',
    subBannerBg: 'bg-[#a5f3fc] text-slate-900',
    highlightText: 'text-[#0891b2]',
    arrowText: 'text-[#0891b2]',
  },
  pink: {
    circleBg: 'bg-[#ec4899]',
    ringBg: 'bg-pink-400',
    pillBg: 'bg-[#ec4899] text-white',
    stationText: 'text-[#db2777]',
    subBannerBg: 'bg-[#fbcfe8] text-slate-900',
    highlightText: 'text-[#db2777]',
    arrowText: 'text-[#db2777]',
  },
  teal: {
    circleBg: 'bg-[#0d9488]',
    ringBg: 'bg-teal-400',
    pillBg: 'bg-[#0d9488] text-white',
    stationText: 'text-[#0f766e]',
    subBannerBg: 'bg-[#99f6e4] text-slate-900',
    highlightText: 'text-[#0f766e]',
    arrowText: 'text-[#0f766e]',
  },
};

const getColorStyle = (key) => COLOR_STYLES[key] || COLOR_STYLES.purple;

// ==========================================
// 📌 ข้อมูลตั้งต้นตรงตามแบบออกแบบ + ส่วนเพิ่มเติมใหม่
// ==========================================
const DEFAULT_TRANSPORT_DATA = {
  title: 'การเดินทางมายัง มจพ.',
  subtitle: 'คู่มือเส้นทางและวิธีเดินทางมายังมหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ วิทยาเขตกรุงเทพมหานคร',
  banners: {
    sec_trains: { title: 'เดินทางด้วยรถไฟฟ้า' },
    sec_bus: { title: 'เดินทางด้วยรถเมล์โดยสารประจำทาง' },
    sec_songthaew: { title: 'เดินทางด้วยรถสองแถวประจำทาง' },
    sec_boat: { title: 'เดินทางด้วยเรือโดยสาร' },
    sec_car: { title: 'คำแนะนำสำหรับผู้ที่ขับรถยนต์ส่วนตัวมา' },
    sec_location: { title: 'สถานที่ตั้งสาขาวิชา' },
  },

  // แอปพลิเคชันเช็กเส้นทางและตำแหน่งรถเมล์เรียลไทม์
  transitApps: [
    {
      id: 'app-tsb',
      name: 'TSB Go Plus',
      tagline: 'เช็กตำแหน่งรถเมล์ไฟฟ้า (สายปฏิรูป)',
      url: 'https://thaismilebus.com/tsb-go-plus/',
      theme: 'blue',
    },
    {
      id: 'app-viabus',
      name: 'ViaBus',
      tagline: 'ดูตำแหน่งรถเมล์ GPS แบบเรียลไทม์',
      url: 'https://www.viabus.co/',
      theme: 'amber',
    },
  ],

  // 1. เดินทางด้วยรถไฟฟ้า
  trainRoutes: [
    {
      id: 'mrt-purple',
      pillLabel: 'MRT สายสีม่วง',
      stationName: 'สถานีวงศ์สว่าง (PP14)',
      exitText: 'ออกทางออก 1 (ฝั่งบิ๊กซี วงศ์สว่าง / มุ่งหน้าสะพานพระราม 7)',
      theme: 'purple',
      methods: [
        {
          title: 'วิธีที่ 1',
          prefixText: 'ต่อวินมอเตอร์ไซค์โดยสาร บริเวณทางออกที่ 1 (ข้างสถานีรถไฟฟ้า) มายังมหาวิทยาลัย',
          originStop: '',
          destStop: '',
          suffixText: '',
        },
        {
          title: 'วิธีที่ 2',
          prefixText: 'ต่อรถเมล์โดยสาร',
          originStop: 'ต้นทางป้าย “บิ๊กซีวงศ์สว่าง”',
          destStop: 'ลงปลายทางป้าย “ตรงข้ามวัดน้อย”',
          suffixText:
            'รถเมล์สาย 18/2-3, 179/3-49, 50/2-7, 5, 543ก/1-34, 49/2-43, 110/2-35, 170/4-49, 2-17L, 97/2-15 จากนั้นเดินข้ามสะพานลอยเพื่อเข้ามายังซอยวงศ์สว่าง 11 (หลังมหาวิทยาลัย) และเดินหรือต่อวินมอเตอร์ไซค์โดยสารเพื่อมายังประตูหลังมหาวิทยาลัย',
        },
        {
          title: 'วิธีที่ 3',
          prefixText: 'ต่อรถเมล์โดยสาร',
          originStop: 'ต้นทางป้าย “บิ๊กซีวงศ์สว่าง”',
          destStop: 'ลงปลายทางป้าย “ตรงข้าม มจพ.”',
          suffixText:
            'รถเมล์สาย 543ก/1-34, 97/2-15 จากนั้นเดินข้ามสะพานลอยเพื่อเข้ามายังมหาวิทยาลัย',
        },
      ],
    },
    {
      id: 'mrt-blue',
      pillLabel: 'MRT สายสีน้ำเงิน',
      stationName: 'สถานีบางโพ (BL09)',
      exitText: 'ออกทางออก 1B (ฝั่งโรงพยาบาลบางโพ / ถนนประชาราษฎร์ สาย 1)',
      theme: 'blue',
      methods: [
        {
          title: 'วิธีที่ 1',
          prefixText: 'ต่อรถเมล์โดยสาร',
          originStop: 'ต้นทางป้าย “หลังแยกบางโพ”',
          destStop: 'ลงปลายทางป้าย “ตรงข้าม มจพ.”',
          suffixText:
            'รถเมล์สาย 32/2-5, 33/2-6, 90/1-27, 117/2-47 จากนั้นเดินข้ามสะพานลอยเพื่อเข้ามายังมหาวิทยาลัย',
        },
        {
          title: 'วิธีที่ 2',
          prefixText: 'ต่อรถเมล์โดยสาร',
          originStop: 'ต้นทางป้าย “หลังแยกบางโพ”',
          destStop: 'ลงปลายทางป้าย “ตรงข้ามวัดเสาหิน”',
          suffixText:
            'รถเมล์สาย 2-17R, 5 จากนั้นเดินย้อนกลับมาเพื่อเข้ามายังมหาวิทยาลัย',
        },
      ],
    },
    {
      id: 'srt-red',
      pillLabel: 'SRT สายสีแดง',
      stationName: 'สถานีบางซ่อน (RW02)',
      exitText: 'ออกทางออก 1 หรือ 2 (ฝั่งถนนกรุงเทพ-นนทบุรี)',
      theme: 'red',
      methods: [
        {
          title: 'วิธีที่ 1',
          prefixText: 'ต่อรถเมล์โดยสาร',
          originStop: 'ต้นทางป้าย “ตรงข้ามโรงเรียนอนุบาลพิริยะโยธิน”',
          destStop: 'ลงปลายทางป้าย “ตรงข้ามวัดน้อย”',
          suffixText:
            'รถเมล์สาย 50/2-7, 97/2-15 จากนั้นเดินข้ามสะพานลอยเพื่อเข้ามายังซอยวงศ์สว่าง 11 (หลังมหาวิทยาลัย) และเดินหรือต่อวินมอเตอร์ไซค์โดยสารเพื่อมายังประตูหลังมหาวิทยาลัย',
        },
        {
          title: 'วิธีที่ 2',
          prefixText: 'ต่อรถเมล์โดยสาร',
          originStop: 'ต้นทางป้าย “ตรงข้ามโรงเรียนอนุบาลพิริยะโยธิน”',
          destStop: 'ลงปลายทางป้าย “ตรงข้าม มจพ.”',
          suffixText:
            'รถเมล์สาย 97/2-15 จากนั้นเดินข้ามสะพานลอยเพื่อเข้ามายังมหาวิทยาลัย',
        },
        {
          title: 'วิธีที่ 3',
          prefixText: 'ต่อรถเมล์โดยสาร',
          originStop: 'ต้นทางป้าย “ตรงข้ามโรงเรียนอนุบาลพิริยะโยธิน”',
          destStop: 'ลงปลายทางป้าย “ตรงข้ามวัดเสาหิน”',
          suffixText:
            'รถเมล์สาย 97/2-15 จากนั้นเดินย้อนกลับมาเพื่อเข้ามายังมหาวิทยาลัย',
        },
      ],
    },
  ],

  // 2. เดินทางด้วยรถเมล์โดยสารประจำทาง
  busStops: [
    {
      id: 'stop-watnoi',
      pillLabel: 'ป้ายวัดน้อย',
      theme: 'red',
      description:
        'รถเมล์ที่ผ่าน 18/2-3, 179/3-49, 50/2-7, 5, 543ก/1-34, 49/2-43, 110/2-35, 170/4-49, 2-17R, 97/2-15 จากนั้นเดินเข้าซอยวงศ์สว่าง 11 (หลังมหาวิทยาลัย) และเดินหรือต่อวินมอเตอร์ไซค์โดยสารเพื่อมายังประตูหลังมหาวิทยาลัย',
    },
    {
      id: 'stop-opp-watnoi',
      pillLabel: 'ป้ายตรงข้ามวัดน้อย',
      theme: 'orange',
      description:
        'รถเมล์ที่ผ่าน 18/2-3, 179/3-49, 50/2-7, 5, 543ก/1-34, 49/2-43, 110/2-35, 170/4-49, 2-17L, 97/2-15 จากนั้นเดินข้ามสะพานลอยเพื่อเข้ามายังซอยวงศ์สว่าง 11 (หลังมหาวิทยาลัย) และเดินหรือต่อวินมอเตอร์ไซค์โดยสารเพื่อมายังประตูหลังมหาวิทยาลัย',
    },
    {
      id: 'stop-watsaohin',
      pillLabel: 'ป้ายวัดเสาหิน',
      theme: 'green',
      description:
        'รถเมล์ที่ผ่าน 543ก/1-34, 49/2-43, 110/2-35, 170/4-49, 2-17R, 97/2-15 จากนั้นเดินย้อนกลับมาเพื่อเข้ามายังมหาวิทยาลัย',
    },
    {
      id: 'stop-opp-watsaohin',
      pillLabel: 'ป้ายตรงข้ามวัดเสาหิน',
      theme: 'cyan',
      description:
        'รถเมล์ที่ผ่าน 18/2-3, 179/3-49, 50/2-7, 5, 543ก/1-34, 49/2-43, 110/2-35, 170/4-49, 2-17L, 97/2-15 จากนั้นเดินข้ามสะพานลอยแล้วเดินย้อนกลับมาเพื่อเข้ามายังมหาวิทยาลัย',
    },
    {
      id: 'stop-kmutnb',
      pillLabel: 'ป้าย มจพ.',
      theme: 'purple',
      description:
        'รถเมล์ที่ผ่าน 543ก/1-34, 90/1-27, 175/2-22, 97/2-15 จากนั้นเดินเข้ามายังมหาวิทยาลัย',
    },
    {
      id: 'stop-opp-kmutnb',
      pillLabel: 'ป้ายตรงข้าม มจพ.',
      theme: 'pink',
      description:
        'รถเมล์ที่ผ่าน 32/2-5, 5, 543ก/1-34, 90/1-27, 175/2-22, 97/2-15 จากนั้นเดินข้ามสะพานลอยเพื่อเข้ามายังมหาวิทยาลัย',
    },
  ],

  // 3. เดินทางด้วยรถสองแถวประจำทาง
  songthaewStops: [
    {
      id: 'st-kmutnb',
      pillLabel: 'ป้าย มจพ.',
      theme: 'amber',
      description: 'สองแถวที่ผ่าน 1010 จากนั้นเดินมายังมหาวิทยาลัย',
    },
    {
      id: 'st-opp-kmutnb',
      pillLabel: 'ป้ายตรงข้าม มจพ.',
      theme: 'teal',
      description: 'สองแถวที่ผ่าน 1010 จากนั้นเดินข้ามสะพานลอยเพื่อเข้ามายังมหาวิทยาลัย',
    },
  ],

  // 4. เดินทางด้วยเรือโดยสาร
  boatRoutes: [
    {
      id: 'boat-yellow',
      pillLabel: 'เรือธงเหลือง',
      pierName: 'ท่าเรือวัดสร้อยทอง',
      theme: 'amber',
      prefixText: 'ต่อรถเมล์โดยสาร',
      originStop: 'ต้นทางป้าย “วัดสร้อยทอง”',
      destStop: 'ลงปลายทางป้าย “ตรงข้าม มจพ.”',
      suffixText:
        'รถเมล์สาย 32/2-5, 33/2-6, 90/1-27, 117/2-47 จากนั้นเดินข้ามสะพานลอยเพื่อเข้ามายังมหาวิทยาลัย',
    },
    {
      id: 'boat-orange',
      pillLabel: 'เรือธงส้ม',
      pierName: 'ท่าเรือวัดสร้อยทอง',
      theme: 'orange',
      prefixText: 'ต่อรถเมล์โดยสาร',
      originStop: 'ต้นทางป้าย “วัดสร้อยทอง”',
      destStop: 'ลงปลายทางป้าย “ตรงข้าม มจพ.”',
      suffixText:
        'รถเมล์สาย 32/2-5, 33/2-6, 90/1-27, 117/2-47 จากนั้นเดินข้ามสะพานลอยเพื่อเข้ามายังมหาวิทยาลัย',
    },
  ],

  // 5. คำแนะนำสำหรับผู้ที่ขับรถยนต์ส่วนตัวมา
  privateCarInfo: {
    pillLabel: 'รถยนต์ส่วนตัว',
    headline: 'ทางเข้ามหาวิทยาลัยและข้อแนะนำเรื่องที่จอดรถ',
    description:
      'สำหรับผู้ที่ขับรถยนต์ส่วนตัวมา ให้เข้าหน้ามหาวิทยาลัยจากทางประตูใหญ่ถนนประชาราษฎร์ 1 ที่เดียวเท่านั้น และภายในมหาวิทยาลัยไม่มีสถานที่จอดรถให้ กรุณาวางแผนการจอดรถมาล่วงหน้า',
    noteHighlight: 'เข้าทางประตูใหญ่ถนนประชาราษฎร์ 1 เท่านั้น • ไม่มีที่จอดรถภายในมหาวิทยาลัย',
  },

  // 6. สถานที่ตั้งสาขาวิชา
  locationInfo: {
    badge: 'ที่ตั้งหน่วยงาน',
    departmentTitle: 'สาขาวิชาวิศวกรรมชีวการแพทย์',
    buildingLabel: 'อาคารภาควิชา',
    buildingDetail: 'ภาควิชาฟิสิกส์อุตสาหกรรมและอุปกรณ์การแพทย์ ชั้น 4 อาคาร 78 คณะวิทยาศาสตร์ประยุกต์',
    addressLabel: 'ที่อยู่',
    addressDetail:
      'คณะวิทยาศาสตร์ประยุกต์ มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ 1518 ถนนประชาราษฎร์ 1 แขวงวงศ์สว่าง เขตบางซื่อ กรุงเทพฯ 10800',
    hoursLabel: 'เวลาทำการ',
    hoursDetail: 'วันจันทร์ – วันศุกร์ เวลา 08:30 – 16:30 น. (ยกเว้นวันหยุดนักขัตฤกษ์)',
    buildingRouteUrl: 'https://sutiporn03082547-eng.github.io/kmutnb-3d-map/',
    buildingRouteButtonText: 'เส้นทางในตึก',
    mapEmbedUrl:
      'https://www.google.com/maps?q=มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ&output=embed',
  },
};

// ==========================================
// 📌 Component หลัก: Transportation
// ==========================================
export default function Transportation() {
  const { user } = useAuth();

  const canManageContent = Boolean(
    user &&
      (['admin', 'faculty', 'teacher', 'staff', 'instructor'].includes(
        String(user.role || user?.user_metadata?.role || '').toLowerCase()
      ) ||
        user.isAdmin === true ||
        String(user.email || '').endsWith('@sci.kmutnb.ac.th') ||
        String(user.email || '').endsWith('@email.kmutnb.ac.th') ||
        String(user.email || '').toLowerCase() === 'bme.kmutnb.th@gmail.com')
  );

  const [data, setData] = useState(DEFAULT_TRANSPORT_DATA);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [copiedAddress, setCopiedAddress] = useState(false);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState(''); // header | banner | apps | train | bus | songthaew | boat | car | location
  const [isNewItem, setIsNewItem] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [bannerKey, setBannerKey] = useState('');
  const [formData, setFormData] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchTransportationData();
  }, []);

  const fetchTransportationData = async () => {
    try {
      setLoading(true);
      const { data: row } = await supabase
        .from('student_transportation_page')
        .select('*')
        .eq('id', 1)
        .single();

      if (row) {
        const content = row.content_data || {};
        setData((prev) => ({
          ...prev,
          title: row.title || prev.title,
          subtitle: row.subtitle || prev.subtitle,
          banners: { ...prev.banners, ...(row.banners || {}) },
          transitApps:
            Array.isArray(content.transitApps) && content.transitApps.length > 0
              ? content.transitApps
              : prev.transitApps,
          trainRoutes:
            Array.isArray(content.trainRoutes) &&
            content.trainRoutes.length > 0 &&
            content.trainRoutes[0].methods
              ? content.trainRoutes
              : prev.trainRoutes,
          busStops:
            Array.isArray(content.busStops) &&
            content.busStops.length > 0 &&
            content.busStops[0].pillLabel
              ? content.busStops
              : prev.busStops,
          songthaewStops: Array.isArray(content.songthaewStops)
            ? content.songthaewStops
            : prev.songthaewStops,
          boatRoutes: Array.isArray(content.boatRoutes)
            ? content.boatRoutes
            : prev.boatRoutes,
          privateCarInfo: content.privateCarInfo
            ? { ...prev.privateCarInfo, ...content.privateCarInfo }
            : prev.privateCarInfo,
          locationInfo: content.locationInfo
            ? { ...prev.locationInfo, ...content.locationInfo }
            : prev.locationInfo,
        }));
      }
    } catch (err) {
      console.error('Fetch transportation error:', err);
    } finally {
      setLoading(false);
    }
  };

  const saveTransportationData = async (nextData) => {
    const { title, subtitle, banners, ...restContent } = nextData;

    const { error } = await supabase.from('student_transportation_page').upsert(
      {
        id: 1,
        title,
        subtitle,
        description: subtitle,
        map_embed_url: nextData.locationInfo?.mapEmbedUrl || '',
        google_maps_link: nextData.locationInfo?.buildingRouteUrl || '',
        banners,
        content_data: restContent,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

    if (error) throw error;
    setData(nextData);
  };

  const handleCopyAddress = async () => {
    const textToCopy = `${data.locationInfo.departmentTitle} ${data.locationInfo.addressDetail}`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = textToCopy;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2200);
    }
  };

  const openEditModal = (mode, payload = {}, index = null, creatingNew = false) => {
    setModalMode(mode);
    setEditingIndex(index);
    setIsNewItem(creatingNew);
    setFormData(JSON.parse(JSON.stringify(payload)));
    setShowModal(true);
  };

  const openBannerEditor = (key) => {
    setModalMode('banner');
    setIsNewItem(false);
    setBannerKey(key);
    setFormData({
      title: data.banners?.[key]?.title || '',
    });
    setShowModal(true);
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!canManageContent) return;

    try {
      setSubmitting(true);
      const next = JSON.parse(JSON.stringify(data));

      switch (modalMode) {
        case 'header':
          next.title = formData.title;
          next.subtitle = formData.subtitle;
          break;

        case 'banner':
          next.banners[bannerKey] = { title: formData.title };
          break;

        case 'apps':
          next.transitApps = formData.transitApps || [];
          break;

        case 'train': {
          const itemObj = {
            id: formData.id || `train-${Date.now()}`,
            pillLabel: formData.pillLabel || '',
            stationName: formData.stationName || '',
            exitText: formData.exitText || '',
            theme: formData.theme || 'purple',
            methods: formData.methods || [],
          };
          if (editingIndex !== null) next.trainRoutes[editingIndex] = itemObj;
          else next.trainRoutes.push(itemObj);
          break;
        }

        case 'bus': {
          const itemObj = {
            id: formData.id || `bus-${Date.now()}`,
            pillLabel: formData.pillLabel || '',
            theme: formData.theme || 'purple',
            description: formData.description || '',
          };
          if (editingIndex !== null) next.busStops[editingIndex] = itemObj;
          else next.busStops.push(itemObj);
          break;
        }

        case 'songthaew': {
          const itemObj = {
            id: formData.id || `st-${Date.now()}`,
            pillLabel: formData.pillLabel || '',
            theme: formData.theme || 'amber',
            description: formData.description || '',
          };
          if (editingIndex !== null) next.songthaewStops[editingIndex] = itemObj;
          else next.songthaewStops.push(itemObj);
          break;
        }

        case 'boat': {
          const itemObj = {
            id: formData.id || `boat-${Date.now()}`,
            pillLabel: formData.pillLabel || '',
            pierName: formData.pierName || '',
            theme: formData.theme || 'amber',
            prefixText: formData.prefixText || 'ต่อรถเมล์โดยสาร',
            originStop: formData.originStop || '',
            destStop: formData.destStop || '',
            suffixText: formData.suffixText || '',
          };
          if (editingIndex !== null) next.boatRoutes[editingIndex] = itemObj;
          else next.boatRoutes.push(itemObj);
          break;
        }

        case 'car':
          next.privateCarInfo = {
            ...next.privateCarInfo,
            ...formData,
          };
          break;

        case 'location':
          next.locationInfo = {
            ...next.locationInfo,
            ...formData,
          };
          break;

        default:
          break;
      }

      await saveTransportationData(next);
      setShowModal(false);
    } catch (err) {
      alert('บันทึกข้อมูลไม่สำเร็จ: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteItem = async (arrayKey, index, label) => {
    if (!canManageContent || !window.confirm(`ยืนยันการลบ "${label}"?`)) return;
    try {
      const next = JSON.parse(JSON.stringify(data));
      next[arrayKey].splice(index, 1);
      await saveTransportationData(next);
    } catch (err) {
      alert('ลบข้อมูลไม่สำเร็จ: ' + err.message);
    }
  };

  const sectionWrapperGlass =
    'rounded-[2rem] md:rounded-[2.75rem] bg-white/75 backdrop-blur-2xl border border-slate-200/80 shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-5 sm:p-8 md:p-11';

  const filterButtons = [
    { key: 'all', label: 'ทั้งหมด', icon: 'fa-compass' },
    { key: 'trains', label: 'รถไฟฟ้า', icon: 'fa-train-subway' },
    { key: 'bus', label: 'รถเมล์', icon: 'fa-bus' },
    { key: 'songthaew', label: 'รถสองแถว', icon: 'fa-van-shuttle' },
    { key: 'boat', label: 'เรือโดยสาร', icon: 'fa-ship' },
    { key: 'car', label: 'รถยนต์ส่วนตัว', icon: 'fa-car' },
    { key: 'location', label: 'สถานที่ตั้งสาขาวิชา', icon: 'fa-location-dot' },
  ];

  const showSection = (sec) => selectedFilter === 'all' || selectedFilter === sec;

  return (
    <div className="relative font-sans text-slate-900 bg-[#fdfcff] min-h-screen pt-0 pb-24 md:pb-32 overflow-x-hidden">
      <AuroraBackground />

      <div className="relative z-10 w-full px-3 sm:px-4 md:px-6">
        <div className="max-w-[1020px] mx-auto flex flex-col gap-6 sm:gap-8 md:gap-9">
          {/* =====================================================================
              HEADER SECTION + แอปฯ เช็กรถเมล์ TSB Go Plus & ViaBus
             ===================================================================== */}
          <FadeInSection delay="0.05s">
            <div className="relative text-center max-w-3xl mx-auto pt-1 pb-1 px-2">
              {canManageContent && (
                <div className="flex flex-wrap justify-center gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() =>
                      openEditModal('header', {
                        title: data.title,
                        subtitle: data.subtitle,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white/90 hover:bg-purple-50 text-slate-700 hover:text-purple-700 border border-slate-200 rounded-full text-xs font-bold shadow-sm transition-all active:scale-95"
                  >
                    <i className="fas fa-pen text-purple-600" />
                    <span>แก้ไขหัวข้อหลัก</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openEditModal('apps', {
                        transitApps: data.transitApps,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white/90 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 rounded-full text-xs font-bold shadow-sm transition-all active:scale-95"
                  >
                    <i className="fas fa-mobile-screen-button text-blue-600" />
                    <span>แก้ไขปุ่มแอปเช็กรถ</span>
                  </button>
                </div>
              )}

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-2 tracking-tight leading-[1.2] text-transparent bg-clip-text bg-gradient-to-r from-[#ff4b6e] via-[#c026d3] to-[#7c3aed] drop-shadow-2xs">
                {data.title}
              </h1>

              <p className="font-semibold text-slate-700 text-xs sm:text-sm md:text-base leading-relaxed max-w-xl mx-auto">
                {data.subtitle}
              </p>

              {/* ปุ่มลัดเช็กรถเมล์เรียลไทม์: TSB Go Plus & ViaBus */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                {(data.transitApps || []).map((app) => {
                  const isBlue = app.theme === 'blue';
                  return (
                    <motion.a
                      key={app.id}
                      href={app.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`group inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl border shadow-xs transition-all text-left ${
                        isBlue
                          ? 'bg-gradient-to-r from-blue-50 to-indigo-50/90 hover:from-blue-100 hover:to-indigo-100 border-blue-200 text-blue-900'
                          : 'bg-gradient-to-r from-amber-50 to-orange-50/90 hover:from-amber-100 hover:to-orange-100 border-amber-200 text-amber-950'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-xs shrink-0 ${
                          isBlue ? 'bg-[#1d4ed8]' : 'bg-[#f59e0b]'
                        }`}
                      >
                        <motion.i
                          animate={{ rotate: [0, -8, 8, 0] }}
                          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                          className={`fas ${isBlue ? 'fa-bus-simple' : 'fa-location-crosshairs'} text-xs`}
                        />
                      </span>
                      <div className="leading-tight">
                        <div className="text-xs sm:text-sm font-extrabold flex items-center gap-1">
                          <span>แอปฯ {app.name}</span>
                          <i className="fas fa-arrow-up-right-from-square text-[10px] opacity-70 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </div>
                        <div className="text-[11px] font-medium opacity-80">{app.tagline}</div>
                      </div>
                    </motion.a>
                  );
                })}
              </div>

              {/* Quick Jump Filter Bar */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {filterButtons.map((btn) => (
                  <button
                    key={btn.key}
                    type="button"
                    onClick={() => setSelectedFilter(btn.key)}
                    className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all inline-flex items-center gap-1.5 shadow-2xs ${
                      selectedFilter === btn.key
                        ? 'bg-gradient-to-r from-[#7e22ce] via-[#a21caf] to-[#db2777] text-white shadow-md scale-[1.02]'
                        : 'bg-white/95 hover:bg-purple-50 text-slate-700 border border-purple-100'
                    }`}
                  >
                    <i className={`fas ${btn.icon}`} />
                    <span>{btn.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </FadeInSection>

          {loading ? (
            <div className="py-16 text-center text-slate-500 font-semibold animate-pulse">
              กำลังโหลดข้อมูลเส้นทางการเดินทาง...
            </div>
          ) : (
            <div className="flex flex-col gap-6 sm:gap-8">
              {/* =====================================================================
                  1. เดินทางด้วยรถไฟฟ้า
                 ===================================================================== */}
              {showSection('trains') && (
                <FadeInSection delay="0.1s">
                  <div className={sectionWrapperGlass}>
                    {canManageContent && (
                      <SectionAdminToolbar
                        onEditBanner={() => openBannerEditor('sec_trains')}
                        onAddItem={() =>
                          openEditModal(
                            'train',
                            {
                              pillLabel: 'MRT สายสี...',
                              stationName: 'สถานี...',
                              exitText: 'ออกทางออก...',
                              theme: 'purple',
                              methods: [
                                {
                                  title: 'วิธีที่ 1',
                                  prefixText: 'ต่อรถเมล์โดยสาร',
                                  originStop: 'ต้นทางป้าย “...”',
                                  destStop: 'ลงปลายทางป้าย “...”',
                                  suffixText: 'รถเมล์สาย ...',
                                },
                              ],
                            },
                            null,
                            true
                          )
                        }
                        addLabel="เพิ่มสายรถไฟฟ้า"
                      />
                    )}

                    <div className="flex flex-col items-center mb-6 sm:mb-8">
                      <SectionBanner
                        text={data.banners.sec_trains?.title || 'เดินทางด้วยรถไฟฟ้า'}
                        variant="website"
                      />
                    </div>

                    <div className="space-y-8">
                      {data.trainRoutes.map((tr, idx) => {
                        const st = getColorStyle(tr.theme);
                        return (
                          <div
                            key={tr.id}
                            className="relative rounded-3xl bg-white/90 border border-slate-100 p-4 sm:p-6 shadow-2xs"
                          >
                            {canManageContent && (
                              <ActionButtons
                                onEdit={() => openEditModal('train', tr, idx, false)}
                                onDelete={() => handleDeleteItem('trainRoutes', idx, tr.pillLabel)}
                                positionClass="top-4 right-4"
                              />
                            )}

                            <div className="flex flex-wrap items-center gap-3 mb-2 pr-16">
                              <AnimatedVehicleBadge
                                type="train"
                                bgClass={st.circleBg}
                                ringClass={st.ringBg}
                              />
                              <span
                                className={`px-4 py-1.5 rounded-full text-sm sm:text-base font-extrabold tracking-wide shadow-2xs ${st.pillBg}`}
                              >
                                {tr.pillLabel}
                              </span>
                              <span className={`text-base sm:text-lg font-extrabold ${st.stationText}`}>
                                {tr.stationName}
                              </span>
                            </div>

                            <p className="text-xs sm:text-sm md:text-base font-semibold text-slate-800 mb-3.5 pl-1">
                              {tr.exitText}
                            </p>

                            <div
                              className={`w-full py-2 px-4 rounded-full text-center font-extrabold text-sm sm:text-base mb-4 ${st.subBannerBg}`}
                            >
                              การเดินทางต่อ
                            </div>

                            <div className="space-y-4 pl-1">
                              {(tr.methods || []).map((m, mIdx) => (
                                <div key={mIdx} className="text-xs sm:text-sm md:text-base text-slate-800 leading-relaxed">
                                  <div className="font-extrabold underline decoration-slate-400 underline-offset-4 text-slate-900 mb-1">
                                    {m.title}
                                  </div>
                                  <p>
                                    {m.prefixText && <span>{m.prefixText} </span>}
                                    {m.originStop && (
                                      <span className={`font-bold underline underline-offset-4 ${st.highlightText}`}>
                                        {m.originStop}
                                      </span>
                                    )}
                                    {m.originStop && m.destStop && (
                                      <AnimatedRouteArrow colorClass={st.arrowText} />
                                    )}
                                    {m.destStop && (
                                      <span className={`font-bold underline underline-offset-4 ${st.highlightText}`}>
                                        {m.destStop}
                                      </span>
                                    )}
                                    {(m.originStop || m.destStop) && m.suffixText && <span> </span>}
                                    {m.suffixText && <span>{m.suffixText}</span>}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </FadeInSection>
              )}

              {/* =====================================================================
                  2. เดินทางด้วยรถเมล์โดยสารประจำทาง
                 ===================================================================== */}
              {showSection('bus') && (
                <FadeInSection delay="0.15s">
                  <div className={sectionWrapperGlass}>
                    {canManageContent && (
                      <SectionAdminToolbar
                        onEditBanner={() => openBannerEditor('sec_bus')}
                        onAddItem={() =>
                          openEditModal(
                            'bus',
                            {
                              pillLabel: 'ป้าย...',
                              theme: 'purple',
                              description: 'รถเมล์ที่ผ่าน ... จากนั้นเดินเข้ามายังมหาวิทยาลัย',
                            },
                            null,
                            true
                          )
                        }
                        addLabel="เพิ่มป้ายรถเมล์"
                      />
                    )}

                    <div className="flex flex-col items-center mb-6 sm:mb-8">
                      <SectionBanner
                        text={data.banners.sec_bus?.title || 'เดินทางด้วยรถเมล์โดยสารประจำทาง'}
                        variant="website"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {data.busStops.map((bus, idx) => {
                        const st = getColorStyle(bus.theme);
                        return (
                          <div
                            key={bus.id}
                            className="relative rounded-3xl bg-white/95 border border-slate-100 p-4 sm:p-5 shadow-2xs hover:shadow-md transition-shadow"
                          >
                            {canManageContent && (
                              <ActionButtons
                                onEdit={() => openEditModal('bus', bus, idx, false)}
                                onDelete={() => handleDeleteItem('busStops', idx, bus.pillLabel)}
                                positionClass="top-3.5 right-3.5"
                              />
                            )}

                            <div className="flex items-center gap-3 mb-3 pr-14">
                              <AnimatedVehicleBadge
                                type="bus"
                                bgClass={st.circleBg}
                                ringClass={st.ringBg}
                              />
                              <span
                                className={`px-4 py-1.5 rounded-full text-sm sm:text-base font-extrabold shadow-2xs ${st.pillBg}`}
                              >
                                {bus.pillLabel}
                              </span>
                            </div>

                            <p className="text-xs sm:text-sm md:text-[15px] text-slate-800 leading-relaxed pl-1">
                              {bus.description}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </FadeInSection>
              )}

              {/* =====================================================================
                  3. เดินทางด้วยรถสองแถวประจำทาง
                 ===================================================================== */}
              {showSection('songthaew') && (
                <FadeInSection delay="0.2s">
                  <div className={sectionWrapperGlass}>
                    {canManageContent && (
                      <SectionAdminToolbar
                        onEditBanner={() => openBannerEditor('sec_songthaew')}
                        onAddItem={() =>
                          openEditModal(
                            'songthaew',
                            {
                              pillLabel: 'ป้าย...',
                              theme: 'amber',
                              description: 'สองแถวที่ผ่าน 1010 ...',
                            },
                            null,
                            true
                          )
                        }
                        addLabel="เพิ่มป้ายรถสองแถว"
                      />
                    )}

                    <div className="flex flex-col items-center mb-6 sm:mb-8">
                      <SectionBanner
                        text={data.banners.sec_songthaew?.title || 'เดินทางด้วยรถสองแถวประจำทาง'}
                        variant="website"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {data.songthaewStops.map((stItem, idx) => {
                        const st = getColorStyle(stItem.theme);
                        return (
                          <div
                            key={stItem.id}
                            className="relative rounded-3xl bg-white/95 border border-slate-100 p-4 sm:p-5 shadow-2xs hover:shadow-md transition-shadow"
                          >
                            {canManageContent && (
                              <ActionButtons
                                onEdit={() => openEditModal('songthaew', stItem, idx, false)}
                                onDelete={() => handleDeleteItem('songthaewStops', idx, stItem.pillLabel)}
                                positionClass="top-3.5 right-3.5"
                              />
                            )}

                            <div className="flex items-center gap-3 mb-3 pr-14">
                              <AnimatedVehicleBadge
                                type="songthaew"
                                bgClass={st.circleBg}
                                ringClass={st.ringBg}
                              />
                              <span
                                className={`px-4 py-1.5 rounded-full text-sm sm:text-base font-extrabold shadow-2xs ${st.pillBg}`}
                              >
                                {stItem.pillLabel}
                              </span>
                            </div>

                            <p className="text-xs sm:text-sm md:text-[15px] text-slate-800 leading-relaxed pl-1">
                              {stItem.description}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </FadeInSection>
              )}

              {/* =====================================================================
                  4. เดินทางด้วยเรือโดยสาร
                 ===================================================================== */}
              {showSection('boat') && (
                <FadeInSection delay="0.24s">
                  <div className={sectionWrapperGlass}>
                    {canManageContent && (
                      <SectionAdminToolbar
                        onEditBanner={() => openBannerEditor('sec_boat')}
                        onAddItem={() =>
                          openEditModal(
                            'boat',
                            {
                              pillLabel: 'เรือธง...',
                              pierName: 'ท่าเรือวัดสร้อยทอง',
                              theme: 'amber',
                              prefixText: 'ต่อรถเมล์โดยสาร',
                              originStop: 'ต้นทางป้าย “วัดสร้อยทอง”',
                              destStop: 'ลงปลายทางป้าย “ตรงข้าม มจพ.”',
                              suffixText:
                                'รถเมล์สาย 32/2-5, 33/2-6, 90/1-27, 117/2-47 จากนั้นเดินข้ามสะพานลอยเพื่อเข้ามายังมหาวิทยาลัย',
                            },
                            null,
                            true
                          )
                        }
                        addLabel="เพิ่มสายเรือโดยสาร"
                      />
                    )}

                    <div className="flex flex-col items-center mb-6 sm:mb-8">
                      <SectionBanner
                        text={data.banners.sec_boat?.title || 'เดินทางด้วยเรือโดยสาร'}
                        variant="website"
                      />
                    </div>

                    <div className="space-y-6">
                      {data.boatRoutes.map((bItem, idx) => {
                        const st = getColorStyle(bItem.theme);
                        return (
                          <div
                            key={bItem.id}
                            className="relative rounded-3xl bg-white/95 border border-slate-100 p-4 sm:p-6 shadow-2xs"
                          >
                            {canManageContent && (
                              <ActionButtons
                                onEdit={() => openEditModal('boat', bItem, idx, false)}
                                onDelete={() => handleDeleteItem('boatRoutes', idx, bItem.pillLabel)}
                                positionClass="top-4 right-4"
                              />
                            )}

                            <div className="flex flex-wrap items-center gap-3 mb-3.5 pr-16">
                              <AnimatedVehicleBadge
                                type="boat"
                                bgClass={st.circleBg}
                                ringClass={st.ringBg}
                              />
                              <span
                                className={`px-4 py-1.5 rounded-full text-sm sm:text-base font-extrabold shadow-2xs ${st.pillBg}`}
                              >
                                {bItem.pillLabel}
                              </span>
                              <span className={`text-base sm:text-lg font-extrabold ${st.stationText}`}>
                                {bItem.pierName}
                              </span>
                            </div>

                            <div
                              className={`w-full py-2 px-4 rounded-full text-center font-extrabold text-sm sm:text-base mb-3.5 ${st.subBannerBg}`}
                            >
                              การเดินทางต่อ
                            </div>

                            <p className="text-xs sm:text-sm md:text-base text-slate-800 leading-relaxed pl-1">
                              {bItem.prefixText && <span>{bItem.prefixText} </span>}
                              {bItem.originStop && (
                                <span className={`font-bold underline underline-offset-4 ${st.highlightText}`}>
                                  {bItem.originStop}
                                </span>
                              )}
                              {bItem.originStop && bItem.destStop && (
                                <AnimatedRouteArrow colorClass={st.arrowText} />
                              )}
                              {bItem.destStop && (
                                <span className={`font-bold underline underline-offset-4 ${st.highlightText}`}>
                                  {bItem.destStop}
                                </span>
                              )}
                              {(bItem.originStop || bItem.destStop) && bItem.suffixText && <span> </span>}
                              {bItem.suffixText && <span>{bItem.suffixText}</span>}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </FadeInSection>
              )}

              {/* =====================================================================
                  5. การ์ดคำแนะนำสำหรับผู้ที่ขับรถยนต์ส่วนตัวมา
                 ===================================================================== */}
              {showSection('car') && (
                <FadeInSection delay="0.26s">
                  <div className={sectionWrapperGlass}>
                    {canManageContent && (
                      <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
                        <button
                          type="button"
                          onClick={() => openBannerEditor('sec_car')}
                          className="px-3.5 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-full text-xs font-bold shadow-2xs flex items-center gap-1.5"
                        >
                          <i className="fas fa-pen text-purple-600" />
                          <span>แก้ไขหัวข้อส่วนนี้</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal('car', data.privateCarInfo)}
                          className="px-3.5 py-1.5 bg-white hover:bg-amber-50 text-amber-800 border border-amber-200 rounded-full text-xs font-bold shadow-2xs flex items-center gap-1.5"
                        >
                          <i className="fas fa-car text-amber-600" />
                          <span>แก้ไขคำแนะนำรถยนต์ส่วนตัว</span>
                        </button>
                      </div>
                    )}

                    <div className="flex flex-col items-center mb-6 sm:mb-8">
                      <SectionBanner
                        text={data.banners.sec_car?.title || 'คำแนะนำสำหรับผู้ที่ขับรถยนต์ส่วนตัวมา'}
                        variant="website"
                      />
                    </div>

                    <div className="relative rounded-3xl bg-gradient-to-br from-amber-50/90 via-white to-rose-50/70 border border-amber-200/80 p-5 sm:p-7 shadow-2xs">
                      <div className="flex flex-wrap items-center gap-3 mb-3.5">
                        <AnimatedVehicleBadge
                          type="car"
                          bgClass="bg-[#ea580c]"
                          ringClass="bg-orange-400"
                        />
                        <span className="px-4 py-1.5 rounded-full text-sm sm:text-base font-extrabold bg-[#ea580c] text-white shadow-2xs">
                          {data.privateCarInfo.pillLabel}
                        </span>
                        <span className="text-base sm:text-lg font-extrabold text-slate-900">
                          {data.privateCarInfo.headline}
                        </span>
                      </div>

                      {data.privateCarInfo.noteHighlight && (
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-rose-100/80 border border-rose-200 text-rose-800 text-xs sm:text-sm font-extrabold mb-3">
                          <i className="fas fa-triangle-exclamation text-rose-600" />
                          <span>{data.privateCarInfo.noteHighlight}</span>
                        </div>
                      )}

                      <p className="text-xs sm:text-sm md:text-base text-slate-800 leading-relaxed pl-1 font-medium">
                        {data.privateCarInfo.description}
                      </p>
                    </div>
                  </div>
                </FadeInSection>
              )}

              {/* =====================================================================
                  6. สถานที่ตั้งสาขาวิชา + ปุ่มเล็กๆ คัดลอกที่อยู่สำหรับ Grab / Bolt / LINE MAN
                 ===================================================================== */}
              {showSection('location') && (
                <FadeInSection delay="0.28s">
                  <div className={sectionWrapperGlass}>
                    {canManageContent && (
                      <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
                        <button
                          type="button"
                          onClick={() => openBannerEditor('sec_location')}
                          className="px-3.5 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-full text-xs font-bold shadow-2xs flex items-center gap-1.5"
                        >
                          <i className="fas fa-pen text-purple-600" />
                          <span>แก้ไขหัวข้อส่วนนี้</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal('location', data.locationInfo)}
                          className="px-3.5 py-1.5 bg-white hover:bg-purple-50 text-purple-700 border border-purple-200 rounded-full text-xs font-bold shadow-2xs flex items-center gap-1.5"
                        >
                          <i className="fas fa-location-dot text-purple-600" />
                          <span>แก้ไขสถานที่ตั้ง</span>
                        </button>
                      </div>
                    )}

                    <div className="flex flex-col items-center mb-6 sm:mb-8">
                      <SectionBanner
                        text={data.banners.sec_location?.title || 'สถานที่ตั้งสาขาวิชา'}
                        variant="website"
                      />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                      {/* ฝั่งซ้าย: การ์ดรายละเอียดสาขาวิชา */}
                      <div className="lg:col-span-5 rounded-[1.75rem] bg-white border border-slate-100 p-6 sm:p-7 shadow-[0_8px_28px_rgba(15,23,42,0.05)] flex flex-col justify-between">
                        <div>
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100/80 text-purple-700 text-xs font-extrabold mb-3">
                            <i className="fas fa-location-dot" />
                            <span>{data.locationInfo.badge}</span>
                          </span>

                          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-5 leading-snug">
                            {data.locationInfo.departmentTitle}
                          </h2>

                          <div className="space-y-4">
                            {/* อาคารภาควิชา */}
                            <div className="flex items-start gap-3.5">
                              <motion.div
                                whileHover={{ scale: 1.08 }}
                                className="w-10 h-10 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 mt-0.5"
                              >
                                <i className="fas fa-building text-sm" />
                              </motion.div>
                              <div>
                                <div className="font-extrabold text-slate-900 text-sm">
                                  {data.locationInfo.buildingLabel}
                                </div>
                                <div className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-0.5">
                                  {data.locationInfo.buildingDetail}
                                </div>
                              </div>
                            </div>

                            {/* ที่อยู่ + ปุ่มเล็กๆ คัดลอกที่อยู่ไปวางใน Grab / Bolt / LINE MAN */}
                            <div className="flex items-start gap-3.5">
                              <motion.div
                                whileHover={{ scale: 1.08 }}
                                className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 mt-0.5"
                              >
                                <i className="fas fa-map-pin text-sm" />
                              </motion.div>
                              <div className="flex-1">
                                <div className="flex flex-wrap items-center justify-between gap-1.5">
                                  <span className="font-extrabold text-slate-900 text-sm">
                                    {data.locationInfo.addressLabel}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={handleCopyAddress}
                                    title="คัดลอกที่อยู่สำหรับ Grab / Bolt / LINE MAN"
                                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition-all active:scale-95 ${
                                      copiedAddress
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        : 'bg-slate-50 hover:bg-purple-50 text-slate-600 hover:text-purple-700 border-slate-200'
                                    }`}
                                  >
                                    <i className={`fas ${copiedAddress ? 'fa-check' : 'fa-copy'}`} />
                                    <span>{copiedAddress ? 'คัดลอกแล้ว!' : 'คัดลอกที่อยู่'}</span>
                                  </button>
                                </div>
                                <div className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1">
                                  {data.locationInfo.addressDetail}
                                </div>
                              </div>
                            </div>

                            {/* เวลาทำการ */}
                            <div className="flex items-start gap-3.5">
                              <motion.div
                                whileHover={{ scale: 1.08 }}
                                className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 mt-0.5"
                              >
                                <i className="fas fa-clock text-sm" />
                              </motion.div>
                              <div>
                                <div className="font-extrabold text-slate-900 text-sm">
                                  {data.locationInfo.hoursLabel}
                                </div>
                                <div className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-0.5">
                                  {data.locationInfo.hoursDetail}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* ปุ่ม "เส้นทางในตึก" สีม่วงเต็มความกว้าง */}
                        <div className="mt-6 pt-2">
                          <a
                            href={data.locationInfo.buildingRouteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-[#6d28d9] to-[#7e22ce] hover:from-[#5b21b6] hover:to-[#6b21a8] text-white font-extrabold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
                          >
                            <i className="fas fa-building-circle-arrow-right" />
                            <span>{data.locationInfo.buildingRouteButtonText}</span>
                          </a>
                        </div>
                      </div>

                      {/* ฝั่งขวา: แผนที่ Google Maps */}
                      <div className="lg:col-span-7 rounded-[1.75rem] overflow-hidden border border-slate-200/90 shadow-sm min-h-[340px] sm:min-h-[400px] bg-slate-100">
                        <iframe
                          title="แผนที่มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ"
                          src={data.locationInfo.mapEmbedUrl}
                          className="w-full h-full min-h-[340px] sm:min-h-[400px] border-0"
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                        />
                      </div>
                    </div>
                  </div>
                </FadeInSection>
              )}
            </div>
          )}
        </div>
      </div>

      {/* =====================================================================
          MODAL ฟอร์มเพิ่ม / แก้ไขข้อมูลสำหรับแอดมิน
         ===================================================================== */}
      <AnimatePresence>
        {canManageContent && showModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setShowModal(false)}
            />

            <motion.form
              onSubmit={handleModalSubmit}
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative z-10 bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[1.75rem] sm:rounded-[2rem] p-5 sm:p-6 md:p-8 shadow-2xl border border-slate-100 space-y-4"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3 sm:pb-4 gap-2">
                <h3 className="text-base sm:text-xl font-extrabold text-slate-900">
                  {isNewItem ? '✨ เพิ่มข้อมูลใหม่' : '✏️ แก้ไขข้อมูล'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="text-slate-400 hover:text-slate-700 font-bold text-lg bg-slate-50 hover:bg-slate-100 w-8 h-8 rounded-full flex items-center justify-center"
                >
                  ✕
                </button>
              </div>

              {modalMode === 'header' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">หัวข้อหลัก *</label>
                    <input
                      type="text"
                      required
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">คำโปรยย่อย</label>
                    <textarea
                      rows="2"
                      value={formData.subtitle || ''}
                      onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                </div>
              )}

              {modalMode === 'banner' && (
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">ชื่อแบนเนอร์หมวด *</label>
                  <input
                    type="text"
                    required
                    value={formData.title || ''}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              )}

              {modalMode === 'apps' && (
                <div className="space-y-3">
                  {(formData.transitApps || []).map((app, idx) => (
                    <div key={app.id || idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อแอปพลิเคชัน</label>
                          <input
                            type="text"
                            value={app.name || ''}
                            onChange={(e) => {
                              const arr = [...formData.transitApps];
                              arr[idx].name = e.target.value;
                              setFormData({ ...formData, transitApps: arr });
                            }}
                            className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">คำอธิบายสั้นๆ</label>
                          <input
                            type="text"
                            value={app.tagline || ''}
                            onChange={(e) => {
                              const arr = [...formData.transitApps];
                              arr[idx].tagline = e.target.value;
                              setFormData({ ...formData, transitApps: arr });
                            }}
                            className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-white"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ลิงก์ปลายทาง (URL)</label>
                        <input
                          type="url"
                          value={app.url || ''}
                          onChange={(e) => {
                            const arr = [...formData.transitApps];
                            arr[idx].url = e.target.value;
                            setFormData({ ...formData, transitApps: arr });
                          }}
                          className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {modalMode === 'train' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">สีสายรถไฟฟ้า</label>
                      <select
                        value={formData.theme || 'purple'}
                        onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                        className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-white"
                      >
                        <option value="purple">สีม่วง</option>
                        <option value="blue">สีน้ำเงิน</option>
                        <option value="red">สีแดง</option>
                        <option value="green">สีเขียว</option>
                        <option value="amber">สีเหลือง</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ป้ายสายรถ *</label>
                      <input
                        type="text"
                        required
                        value={formData.pillLabel || ''}
                        onChange={(e) => setFormData({ ...formData, pillLabel: e.target.value })}
                        className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อสถานี *</label>
                      <input
                        type="text"
                        required
                        value={formData.stationName || ''}
                        onChange={(e) => setFormData({ ...formData, stationName: e.target.value })}
                        className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ทางออกสถานี</label>
                    <input
                      type="text"
                      value={formData.exitText || ''}
                      onChange={(e) => setFormData({ ...formData, exitText: e.target.value })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>

                  <div className="space-y-3 border-t border-slate-100 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-800">วิธีการเดินทางต่อ</span>
                      <button
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            methods: [
                              ...(formData.methods || []),
                              {
                                title: `วิธีที่ ${(formData.methods?.length || 0) + 1}`,
                                prefixText: 'ต่อรถเมล์โดยสาร',
                                originStop: '',
                                destStop: '',
                                suffixText: '',
                              },
                            ],
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-purple-100 text-purple-700 text-xs font-bold"
                      >
                        + เพิ่มวิธีต่อรถ
                      </button>
                    </div>

                    {(formData.methods || []).map((m, idx) => (
                      <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <div className="flex justify-between items-center">
                          <input
                            type="text"
                            value={m.title || ''}
                            onChange={(e) => {
                              const arr = [...formData.methods];
                              arr[idx].title = e.target.value;
                              setFormData({ ...formData, methods: arr });
                            }}
                            className="font-bold text-xs p-1.5 border border-slate-200 rounded-lg bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const arr = [...formData.methods];
                              arr.splice(idx, 1);
                              setFormData({ ...formData, methods: arr });
                            }}
                            className="text-xs text-rose-600 font-bold"
                          >
                            ลบวิธีนี้
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="ต้นทางป้าย “...”"
                            value={m.originStop || ''}
                            onChange={(e) => {
                              const arr = [...formData.methods];
                              arr[idx].originStop = e.target.value;
                              setFormData({ ...formData, methods: arr });
                            }}
                            className="p-2 border border-slate-200 rounded-lg text-xs bg-white"
                          />
                          <input
                            type="text"
                            placeholder="ลงปลายทางป้าย “...”"
                            value={m.destStop || ''}
                            onChange={(e) => {
                              const arr = [...formData.methods];
                              arr[idx].destStop = e.target.value;
                              setFormData({ ...formData, methods: arr });
                            }}
                            className="p-2 border border-slate-200 rounded-lg text-xs bg-white"
                          />
                        </div>
                        <input
                          type="text"
                          placeholder="ข้อความนำหน้า (เช่น ต่อรถเมล์โดยสาร)"
                          value={m.prefixText || ''}
                          onChange={(e) => {
                            const arr = [...formData.methods];
                            arr[idx].prefixText = e.target.value;
                            setFormData({ ...formData, methods: arr });
                          }}
                          className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-white"
                        />
                        <textarea
                          rows="2"
                          placeholder="รายละเอียดสายรถและวิธีเดินต่อ"
                          value={m.suffixText || ''}
                          onChange={(e) => {
                            const arr = [...formData.methods];
                            arr[idx].suffixText = e.target.value;
                            setFormData({ ...formData, methods: arr });
                          }}
                          className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(modalMode === 'bus' || modalMode === 'songthaew') && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">สีป้าย</label>
                      <select
                        value={formData.theme || 'purple'}
                        onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                        className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-white"
                      >
                        <option value="red">สีแดง</option>
                        <option value="orange">สีส้ม</option>
                        <option value="amber">สีเหลืองอำพัน</option>
                        <option value="green">สีเขียว</option>
                        <option value="cyan">สีฟ้าคราม</option>
                        <option value="teal">สีเขียวอมฟ้า</option>
                        <option value="purple">สีม่วง</option>
                        <option value="pink">สีชมพู</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อป้าย *</label>
                      <input
                        type="text"
                        required
                        value={formData.pillLabel || ''}
                        onChange={(e) => setFormData({ ...formData, pillLabel: e.target.value })}
                        className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">รายละเอียดสายรถและวิธีเดิน *</label>
                    <textarea
                      rows="4"
                      required
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                </div>
              )}

              {modalMode === 'boat' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">สีธงเรือ</label>
                      <select
                        value={formData.theme || 'amber'}
                        onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                        className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-white"
                      >
                        <option value="amber">ธงเหลือง</option>
                        <option value="orange">ธงส้ม</option>
                        <option value="green">ธงเขียว</option>
                        <option value="blue">ธงน้ำเงิน</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อประเภทเรือ *</label>
                      <input
                        type="text"
                        required
                        value={formData.pillLabel || ''}
                        onChange={(e) => setFormData({ ...formData, pillLabel: e.target.value })}
                        className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อท่าเรือ *</label>
                      <input
                        type="text"
                        required
                        value={formData.pierName || ''}
                        onChange={(e) => setFormData({ ...formData, pierName: e.target.value })}
                        className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ป้ายต้นทาง</label>
                      <input
                        type="text"
                        value={formData.originStop || ''}
                        onChange={(e) => setFormData({ ...formData, originStop: e.target.value })}
                        className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ป้ายปลายทาง</label>
                      <input
                        type="text"
                        value={formData.destStop || ''}
                        onChange={(e) => setFormData({ ...formData, destStop: e.target.value })}
                        className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">สายรถเมล์และการเดินต่อ</label>
                    <textarea
                      rows="3"
                      value={formData.suffixText || ''}
                      onChange={(e) => setFormData({ ...formData, suffixText: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                </div>
              )}

              {modalMode === 'car' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ป้ายกำกับ</label>
                    <input
                      type="text"
                      value={formData.pillLabel || ''}
                      onChange={(e) => setFormData({ ...formData, pillLabel: e.target.value })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">หัวข้อคำแนะนำ</label>
                    <input
                      type="text"
                      value={formData.headline || ''}
                      onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">แถบเน้นข้อความสำคัญ</label>
                    <input
                      type="text"
                      value={formData.noteHighlight || ''}
                      onChange={(e) => setFormData({ ...formData, noteHighlight: e.target.value })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">รายละเอียดคำแนะนำ *</label>
                    <textarea
                      rows="3"
                      required
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                </div>
              )}

              {modalMode === 'location' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อสาขาวิชา *</label>
                    <input
                      type="text"
                      required
                      value={formData.departmentTitle || ''}
                      onChange={(e) => setFormData({ ...formData, departmentTitle: e.target.value })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">อาคารภาควิชา</label>
                    <input
                      type="text"
                      value={formData.buildingDetail || ''}
                      onChange={(e) => setFormData({ ...formData, buildingDetail: e.target.value })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ที่อยู่</label>
                    <textarea
                      rows="2"
                      value={formData.addressDetail || ''}
                      onChange={(e) => setFormData({ ...formData, addressDetail: e.target.value })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">เวลาทำการ</label>
                    <input
                      type="text"
                      value={formData.hoursDetail || ''}
                      onChange={(e) => setFormData({ ...formData, hoursDetail: e.target.value })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ลิงก์ปุ่ม "เส้นทางในตึก"</label>
                    <input
                      type="url"
                      value={formData.buildingRouteUrl || ''}
                      onChange={(e) => setFormData({ ...formData, buildingRouteUrl: e.target.value })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Google Maps Embed URL</label>
                    <input
                      type="url"
                      value={formData.mapEmbedUrl || ''}
                      onChange={(e) => setFormData({ ...formData, mapEmbedUrl: e.target.value })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end items-center gap-3 pt-4 border-t border-slate-100 mt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-[#0f172a] hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2 shadow-md"
                >
                  {submitting && (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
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