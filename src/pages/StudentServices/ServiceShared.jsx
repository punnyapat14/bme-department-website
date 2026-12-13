import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../../supabaseClient';

export const checkIsAdmin = (user) =>
  Boolean(
    user && (
      ['admin', 'faculty', 'teacher', 'staff', 'instructor'].includes(
        String(user.role || user?.user_metadata?.role || '').toLowerCase()
      ) ||
      user.isAdmin === true ||
      String(user.email || '').endsWith('@sci.kmutnb.ac.th') ||
      String(user.email || '').endsWith('@email.kmutnb.ac.th') ||
      String(user.email || '').toLowerCase() === 'bme.kmutnb.th@gmail.com'
    )
  );

export const uploadServiceImage = async (file) => {
  if (!file) return null;
  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}_${Math.floor(Math.random() * 1000)}.${fileExt}`;
  const { error } = await supabase.storage
    .from('Event')
    .upload(`services/${fileName}`, file, { upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from('Event').getPublicUrl(`services/${fileName}`);
  return data.publicUrl;
};

export const THEME_COLORS = [
  { label: '🔵 สีฟ้า-น้ำเงิน (Blue/Cyan)', value: 'from-blue-500 to-cyan-500', baseColor: 'blue' },
  { label: '🟣 สีม่วง-ชมพู (Purple/Pink)', value: 'from-purple-500 to-pink-500', baseColor: 'purple' },
  { label: '🟠 สีส้ม-เหลือง (Orange/Yellow)', value: 'from-orange-500 to-amber-500', baseColor: 'amber' },
  { label: '🟢 สีเขียว-มิ้นต์ (Emerald/Teal)', value: 'from-emerald-500 to-teal-500', baseColor: 'emerald' },
  { label: '🔴 สีแดง-ส้ม (Rose/Orange)', value: 'from-rose-500 to-orange-500', baseColor: 'rose' },
  { label: '⚫️ สีเทา-ดำ (Slate)', value: 'from-slate-600 to-slate-800', baseColor: 'slate' }
];

export const bentoGlass =
  'rounded-3xl sm:rounded-[2.5rem] bg-white/85 backdrop-blur-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] transition-all duration-500 relative overflow-hidden';

export const FadeInSection = ({ children, delay = '0s', className = '' }) => {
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

export const ActionButtons = ({
  onEdit,
  onDelete,
  positionClass = 'top-3 right-3',
  hideDelete = false,
  size = 'md'
}) => {
  const btnSize = size === 'sm' ? 'w-7 h-7 rounded-lg' : 'w-8 h-8 rounded-xl';
  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  return (
    <div className={`absolute ${positionClass} flex items-center gap-1.5 z-30`}>
      {onEdit && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onEdit();
          }}
          className={`${btnSize} flex items-center justify-center bg-[#a2abb3] text-white shadow-sm hover:bg-slate-600 transition-all active:scale-95 ring-2 ring-white/80`}
          title="แก้ไข"
        >
          <svg className={iconSize} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.2"
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            ></path>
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
          className={`${btnSize} flex items-center justify-center bg-rose-500 text-white shadow-sm hover:bg-rose-600 transition-all active:scale-95 ring-2 ring-white/80`}
          title="ลบทิ้ง"
        >
          <svg className={iconSize} fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
};

export const SectionAdminToolbar = ({ onEditBanner, onAddItem, addLabel }) => (
  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 mb-4 pb-3 border-b border-slate-200/60 relative z-30">
    <span className="text-[11px] font-bold text-slate-400 mr-auto hidden sm:inline-flex items-center gap-1.5">
      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
      โหมดผู้ดูแลระบบ
    </span>
    {onEditBanner && (
      <button
        type="button"
        onClick={onEditBanner}
        className="px-3 py-1.5 bg-white hover:bg-purple-50 text-slate-700 hover:text-purple-700 border border-slate-200 hover:border-purple-200 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all active:scale-95"
      >
        <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.5"
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          ></path>
        </svg>
        แก้ไขแบนเนอร์
      </button>
    )}
    {onAddItem && (
      <button
        type="button"
        onClick={onAddItem}
        className="px-3.5 py-1.5 bg-slate-900 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all active:scale-95"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path>
        </svg>
        {addLabel}
      </button>
    )}
  </div>
);

const POSTER_THEMES = {
  blue: {
    cardBg: 'from-blue-50/80 via-white to-indigo-50/70 border-blue-100/90',
    infoBorder: 'border-blue-100',
    iconColor: 'text-blue-600',
    btnGradient: 'from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700',
    dashedBorder: 'border-blue-200/90',
    placeholderIconBg: 'bg-blue-50 text-blue-600',
    badgeBg: 'text-blue-600 bg-blue-50'
  },
  rose: {
    cardBg: 'from-rose-50/70 via-white to-amber-50/60 border-rose-100/90',
    infoBorder: 'border-rose-100',
    iconColor: 'text-rose-500',
    btnGradient: 'from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700',
    dashedBorder: 'border-rose-200/90',
    placeholderIconBg: 'bg-rose-50 text-rose-500',
    badgeBg: 'text-rose-600 bg-rose-50'
  },
  emerald: {
    cardBg: 'from-emerald-50/75 via-white to-teal-50/60 border-emerald-100/90',
    infoBorder: 'border-emerald-100',
    iconColor: 'text-emerald-600',
    btnGradient: 'from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700',
    dashedBorder: 'border-emerald-200/90',
    placeholderIconBg: 'bg-emerald-50 text-emerald-600',
    badgeBg: 'text-emerald-600 bg-emerald-50'
  },
  purple: {
    cardBg: 'from-purple-50/75 via-white to-amber-50/60 border-purple-100/90',
    infoBorder: 'border-purple-100',
    iconColor: 'text-purple-600',
    btnGradient: 'from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700',
    dashedBorder: 'border-purple-200/90',
    placeholderIconBg: 'bg-purple-50 text-purple-600',
    badgeBg: 'text-purple-600 bg-purple-50'
  }
};

export const PosterPromoCard = ({
  theme = 'blue',
  title,
  desc,
  posterUrl,
  linkUrl,
  linkLabel = 'ดูรายละเอียดเพิ่มเติม',
  adminHint,
  placeholderTitle = 'ช่องแสดงรูปกราฟิกประชาสัมพันธ์',
  iconPath = 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z',
  isAdmin,
  onEdit,
  onPreview
}) => {
  const t = POSTER_THEMES[theme] || POSTER_THEMES.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6 }}
      className={`relative overflow-hidden rounded-2xl sm:rounded-[2rem] bg-gradient-to-br ${t.cardBg} border p-5 sm:p-8 shadow-sm`}
    >
      {isAdmin && onEdit && (
        <ActionButtons onEdit={onEdit} positionClass="top-3.5 right-3.5" hideDelete={true} size="sm" />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        <div className={`lg:col-span-7 space-y-4 ${isAdmin ? 'pr-10 lg:pr-4' : ''}`}>
          <h3 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">{title}</h3>

          <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed whitespace-pre-line">
            {desc}
          </p>

          <div className={`p-4 rounded-2xl bg-white/90 border ${t.infoBorder} text-xs text-slate-600 space-y-1.5 shadow-2xs`}>
            <p className="font-bold text-slate-800 flex items-center gap-1.5">
              <svg className={`w-4 h-4 ${t.iconColor} shrink-0`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d={iconPath} />
              </svg>
              <span>สัดส่วนกราฟิกประชาสัมพันธ์ที่รองรับ: 1080 × 1350 px (แนวตั้ง 4:5)</span>
            </p>
            <p className="text-[11px] text-slate-500">
              {isAdmin
                ? adminHint || 'กดปุ่มแก้ไขด้านขวาบนเพื่ออัปโหลดภาพโปสเตอร์ขนาด 1080×1350 px หรือแก้ไขรายละเอียด'
                : 'สามารถคลิกที่ภาพโปสเตอร์ด้านข้างเพื่อขยายดูรายละเอียดได้'}
            </p>
          </div>

          {linkUrl && (
            <div className="pt-1">
              <a
                href={linkUrl}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r ${t.btnGradient} text-white font-bold text-xs shadow-md transition-all transform hover:-translate-y-0.5`}
              >
                <span>{linkLabel}</span>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  ></path>
                </svg>
              </a>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 flex flex-col items-center">
          <motion.div
            whileHover={{ y: -5, scale: 1.015 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            onClick={() => {
              if (posterUrl && onPreview) {
                onPreview({
                  title,
                  subtitle: 'กราฟิกประชาสัมพันธ์ขนาด 1080 × 1350 px',
                  src: posterUrl,
                  ratioClass: 'max-h-[82vh] w-auto object-contain'
                });
              }
            }}
            className={`relative w-full max-w-[340px] aspect-[1080/1350] rounded-2xl sm:rounded-3xl bg-white border-2 border-dashed ${t.dashedBorder} shadow-md overflow-hidden flex items-center justify-center ${
              posterUrl ? 'cursor-pointer group' : ''
            }`}
          >
            {posterUrl ? (
              <>
                <img
                  src={posterUrl}
                  alt={title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-slate-950/75 via-slate-900/35 to-transparent flex items-center justify-between text-white text-[11px] font-bold">
                  <span>1080 × 1350 px</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-xs">ขยายดูภาพ</span>
                </div>
              </>
            ) : (
              <div className="p-6 text-center space-y-2.5">
                <div className={`w-12 h-12 mx-auto rounded-2xl ${t.placeholderIconBg} flex items-center justify-center shadow-inner`}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={iconPath} />
                  </svg>
                </div>
                <p className="text-xs font-black text-slate-700">{placeholderTitle}</p>
                <p className={`text-[11px] font-bold ${t.badgeBg} px-2.5 py-1 rounded-full inline-block`}>
                  ขนาด 1080 × 1350 px (4:5)
                </p>
                <p className="text-[10px] text-slate-400">
                  {isAdmin ? 'อัปโหลดรูปภาพได้ในปุ่มแก้ไขด้านขวาบน' : 'รอการอัปเดตภาพโปสเตอร์ประชาสัมพันธ์'}
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export const ImageLightboxModal = ({ previewLightbox, onClose }) => (
  <AnimatePresence>
    {previewLightbox && (
      <div
        onClick={onClose}
        className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.92 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl p-4 sm:p-6"
        >
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-800">{previewLightbox.title}</h3>
              {previewLightbox.subtitle && (
                <p className="text-xs text-slate-500 mt-0.5">{previewLightbox.subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold flex items-center justify-center shrink-0"
            >
              ✕
            </button>
          </div>
          <div className="flex items-center justify-center bg-slate-50 rounded-2xl p-3 border border-slate-100">
            <img
              src={previewLightbox.src}
              alt={previewLightbox.title}
              className={previewLightbox.ratioClass || 'max-h-[75vh] w-auto object-contain rounded-xl'}
            />
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);