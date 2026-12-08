import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuroraBackground, SectionBanner } from '../../components/ThemeElements';
import ThailandAlumniMap from '../../components/ThailandAlumniMap';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabaseClient';

// 📌 นำเข้าภาพตราสัญลักษณ์เริ่มต้น
import bmeAlumni1 from '../../assets/BME_Alumni.png';
import bmeAlumni2 from '../../assets/BME_Alumni2.png';

// 📌 รายชื่อจังหวัดทั้งหมดในประเทศไทย (77 จังหวัด + ต่างประเทศ)
const THAI_PROVINCES = [
  'กรุงเทพมหานคร', 'กระบี่', 'กาญจนบุรี', 'กาฬสินธุ์', 'กำแพงเพชร', 'ขอนแก่น',
  'จันทบุรี', 'ฉะเชิงเทรา', 'ชลบุรี', 'ชัยนาท', 'ชัยภูมิ', 'ชุมพร',
  'เชียงราย', 'เชียงใหม่', 'ตรัง', 'ตราด', 'ตาก', 'นครนายก',
  'นครปฐม', 'นครพนม', 'นครราชสีมา', 'นครศรีธรรมราช', 'นครสวรรค์', 'นนทบุรี',
  'นราธิวาส', 'น่าน', 'บึงกาฬ', 'บุรีรัมย์', 'ปทุมธานี', 'ประจวบคีรีขันธ์',
  'ปราจีนบุรี', 'ปัตตานี', 'พระนครศรีอยุธยา', 'พะเยา', 'พังงา', 'พัทลุง',
  'พิจิตร', 'พิษณุโลก', 'เพชรบุรี', 'เพชรบูรณ์', 'แพร่', 'ภูเก็ต',
  'มหาสารคาม', 'มุกดาหาร', 'แม่ฮ่องสอน', 'ยโสธร', 'ยะลา', 'ร้อยเอ็ด',
  'ระนอง', 'ระยอง', 'ราชบุรี', 'ลพบุรี', 'ลำปาง', 'ลำพูน',
  'เลย', 'ศรีสะเกษ', 'สกลนคร', 'สงขลา', 'สตูล', 'สมุทรปราการ',
  'สมุทรสงคราม', 'สมุทรสาคร', 'สระแก้ว', 'สระบุรี', 'สิงห์บุรี', 'สุโขทัย',
  'สุพรรณบุรี', 'สุราษฎร์ธานี', 'สุรินทร์', 'หนองคาย', 'หนองบัวลำภู', 'อ่างทอง',
  'อำนาจเจริญ', 'อุดรธานี', 'อุตรดิตถ์', 'อุทัยธานี', 'อุบลราชธานี',
  'ต่างประเทศ (International)'
];

// 📌 ตัวเลือกสถานะการทำงานปัจจุบันตาม Google Form
const EMPLOYMENT_STATUS_OPTIONS = [
  'ทำงานประจำในหน่วยงานเอกชน',
  'ทำงานประจำในหน่วยงานรัฐบาล / รัฐวิสาหกิจ',
  'โรงพยาบาล (รัฐ / เอกชน)',
  'ประกอบธุรกิจส่วนตัว / เจ้าของกิจการ',
  'ศึกษาต่อ (ปริญญาโท-เอก)',
  'ว่างงาน',
  'อื่นๆ'
];

// 📌 ตัวเลือกลักษณะงานตาม Google Form (เลือกได้มากกว่า 1 ข้อ)
const JOB_NATURE_OPTIONS = [
  'Sales & Marketing (งานขาย/การตลาดเครื่องมือแพทย์)',
  'Product Specialist (ผู้เชี่ยวชาญผลิตภัณฑ์/สาธิตเครื่องมือ)',
  'Service Engineer / Maintenance (งานซ่อมบำรุง/บริการเทคนิค)',
  'Research & Development (วิจัยและพัฒนาผลิตภัณฑ์)',
  'Hospital Biomedical Engineer (วิศวกรชีวการแพทย์ประจำโรงพยาบาล)',
  'IT Healthcare / Medical AI / Software (ระบบสารสนเทศทางการแพทย์)',
  'Regulatory Affairs (RA) / QA / QC (งานขึ้นทะเบียนและมาตรฐานเครื่องมือแพทย์)',
  'ศึกษาต่อ (ปริญญาโท-เอก)',
  'ว่างงาน',
  'อื่นๆ'
];

// 📌 ค่าเริ่มต้นการเปิด/ปิดแสดงผลรายช่องข้อมูล
const DEFAULT_VISIBLE_FIELDS = {
  name: true,
  nickname: true,
  age: true,
  generation: true,
  phone: false, // ซ่อนเป็นค่าเริ่มต้นเพื่อความเป็นส่วนตัว (แอดมินติ๊กเปิดได้)
  email: false, // ซ่อนเป็นค่าเริ่มต้นเพื่อความเป็นส่วนตัว (แอดมินติ๊กเปิดได้)
  other_contact: true,
  academic_works: true,
  employment_status: true,
  company: true,
  work_address: true,
  province: true,
  job_natures: true,
  position: true,
  description: true,
  image_url: true
};

// 📌 รายการปุ่มลัดข้ามหมวดหมู่ (Quick Jump Navigation)
const QUICK_NAV_SECTIONS = [
  { id: 'sec-about-alumni', label: 'ศิษย์เก่าสาขาวิชา' },
  { id: 'sec-career-chart', label: 'สัดส่วนสายอาชีพ' },
  { id: 'sec-alumni-map', label: 'แผนที่ศิษย์เก่า' },
  { id: 'sec-alumni-table', label: 'รายชื่อศิษย์เก่า' }
];

// 📌 ค่าเริ่มต้นสำรอง
const DEFAULT_SETTINGS = {
  page_title: 'BME Alumni Directory',
  page_subtitle: 'ทำเนียบเครือข่ายศิษย์เก่า สาขาวิชาวิศวกรรมชีวการแพทย์',
  about_description:
    "กว่าทศวรรษที่สาขาวิชาวิศวกรรมชีวการแพทย์ มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ ได้มุ่งมั่นหล่อหลอมและผลิตบัณฑิตคุณภาพออกสู่สังคม ศิษย์เก่าของเรากว่า 10 รุ่น ไม่เพียงแต่ก้าวเข้าไปเป็นฟันเฟืองชิ้นสำคัญในอุตสาหกรรมเครื่องมือแพทย์และสาธารณสุข แต่ยังเป็น 'บุคลากรระดับแนวหน้า' ที่ร่วมขับเคลื่อนและยกระดับคุณภาพชีวิตของผู้คนในประเทศ การรวมตัวของเครือข่ายศิษย์เก่าแห่งนี้ จึงเปรียบเสมือนสะพานที่เชื่อมโยงความผูกพัน ถ่ายทอดประสบการณ์อันล้ำค่าจากรุ่นพี่สู่รุ่นน้อง เพื่อสร้างแรงบันดาลใจและสานต่อเจตนารมณ์ในการสร้างสรรค์นวัตกรรมทางการแพทย์ที่ยั่งยืนต่อไป",
  logo_section_title: 'ตราสัญลักษณ์กลุ่มศิษย์เก่าสาขาวิชาวิศวกรรมชีวการแพทย์',
  logo_1_url: '',
  logo_2_url: '',
  survey_title: 'แบบสำรวจข้อมูลทำเนียบศิษย์เก่า BME KMUTNB',
  survey_description:
    'ขอเชิญพี่ๆ ศิษย์เก่าวิศวกรรมชีวการแพทย์ มจพ. ทุกรุ่น ร่วมกรอกข้อมูลอัปเดตประวัติการทำงานและสถานที่ปฏิบัติงาน เพื่อร่วมเป็นส่วนหนึ่งของเครือข่ายศิษย์เก่าและส่งต่อแรงบันดาลใจให้รุ่นน้อง',
  survey_image_url: '',
  survey_link: '',
  survey_button_text: 'ลงทะเบียนกรอกแบบสำรวจศิษย์เก่า',
  chart_title: 'สัดส่วนสายอาชีพศิษย์เก่า (Career Breakdown)',
  chart_subtitle: 'คลิกที่กราฟหรือรายการเพื่อกรองรายชื่อในตาราง',
  categories: [
    {
      key: 'Hospital Biomedical Engineer (วิศวกรชีวการแพทย์ประจำโรงพยาบาล)',
      shortLabel: 'วิศวกรชีวการแพทย์ รพ.',
      subLabel: 'Hospital Biomedical Engineer',
      color: 'hsl(217 91% 60%)',
      chip: 'bg-blue-50 text-blue-700 border-blue-200'
    },
    {
      key: 'Product Specialist (ผู้เชี่ยวชาญผลิตภัณฑ์/สาธิตเครื่องมือ)',
      shortLabel: 'ผู้เชี่ยวชาญผลิตภัณฑ์',
      subLabel: 'Product Specialist',
      color: 'hsl(340 82% 52%)',
      chip: 'bg-rose-50 text-rose-700 border-rose-200'
    },
    {
      key: 'Sales & Marketing (งานขาย/การตลาดเครื่องมือแพทย์)',
      shortLabel: 'งานขาย / การตลาด',
      subLabel: 'Sales & Marketing',
      color: 'hsl(38 92% 50%)',
      chip: 'bg-amber-50 text-amber-700 border-amber-200'
    },
    {
      key: 'Service Engineer / Maintenance (งานซ่อมบำรุง/บริการเทคนิค)',
      shortLabel: 'วิศวกรบริการเทคนิค',
      subLabel: 'Service Engineer / Maintenance',
      color: 'hsl(262 83% 58%)',
      chip: 'bg-purple-50 text-purple-700 border-purple-200'
    },
    {
      key: 'อื่นๆ / R&D / IT / RA / ศึกษาต่อ',
      shortLabel: 'อื่นๆ / R&D / IT / RA',
      subLabel: 'R&D / Medical AI / RA / Study',
      color: 'hsl(160 84% 39%)',
      chip: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    }
  ]
};

// ==========================================
// 📌 Component: ปุ่มแก้ไขระดับส่วน
// ==========================================
const SectionEditButton = ({ onClick, label = 'แก้ไขส่วนนี้', icon = 'edit', className = '' }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 hover:bg-purple-50/70 border border-slate-200/90 hover:border-purple-200 text-slate-800 text-xs sm:text-[13px] font-bold shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all active:scale-95 cursor-pointer ${className}`}
    title={label}
  >
    {icon === 'settings' ? (
      <svg className="w-4 h-4 text-purple-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.3"
          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
        />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.3" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ) : (
      <svg className="w-4 h-4 text-purple-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.3"
          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
        />
      </svg>
    )}
    <span>{label}</span>
  </button>
);

// ==========================================
// 📌 Component: ปุ่มจัดการรายการย่อย
// ==========================================
const ActionButtons = ({ onEdit, onDelete, className = 'justify-end' }) => (
  <div className={`flex items-center gap-2 ${className}`}>
    {onEdit && (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onEdit();
        }}
        className="w-9 h-9 flex items-center justify-center bg-slate-400 hover:bg-slate-500 text-white rounded-xl shadow-2xs active:scale-95 transition-all cursor-pointer"
        title="แก้ไข"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.3"
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
        </svg>
      </button>
    )}
    {onDelete && (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onDelete();
        }}
        className="w-9 h-9 flex items-center justify-center bg-rose-500 hover:bg-rose-600 text-white rounded-xl shadow-2xs active:scale-95 transition-all cursor-pointer"
        title="ลบ"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.3"
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
          />
        </svg>
      </button>
    )}
  </div>
);

// ==========================================
// 📌 Component: ช่องติ๊กเลือกแสดงผลสำหรับแต่ละฟิลด์
// ==========================================
const FieldVisibilityCheckbox = ({ checked, onChange }) => (
  <label
    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold select-none cursor-pointer transition-all shrink-0 ${
      checked
        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
        : 'bg-slate-100 border-slate-200 text-slate-500'
    }`}
    title="ติ๊กเพื่อแสดงข้อมูลช่องนี้ในหน้าทำเนียบศิษย์เก่า"
  >
    <input
      type="checkbox"
      checked={Boolean(checked)}
      onChange={(e) => onChange(e.target.checked)}
      className="w-3.5 h-3.5 accent-emerald-600 rounded cursor-pointer"
    />
    <span>{checked ? 'แสดงในหน้าข้อมูลศิษย์เก่า' : 'ซ่อนข้อมูลช่องนี้'}</span>
  </label>
);

// ==========================================
// 📌 Component: ช่องอัปโหลดไฟล์รูปภาพ + วางลิงก์ URL พร้อม Preview
// ==========================================
const ImageUploadField = ({
  label,
  value,
  onChange,
  onUploadFile,
  uploading = false,
  placeholder = 'วางลิงก์รูปภาพ หรือกดปุ่มอัปโหลดไฟล์ด้านบน',
  aspectClass = 'aspect-[4/5] max-w-[160px]',
  visibilityToggle = null
}) => {
  const previewSrc = formatImageUrl(value);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold text-slate-700">{label}</label>
        <div className="flex flex-wrap items-center gap-2">
          {visibilityToggle}
          <label
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              uploading
                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-wait'
                : 'bg-purple-600 hover:bg-purple-700 text-white border-purple-600 shadow-2xs active:scale-95'
            }`}
          >
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.3"
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
              />
            </svg>
            <span>{uploading ? 'กำลังอัปโหลด...' : 'เพิ่มไฟล์รูป'}</span>
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadFile(file);
                e.target.value = '';
              }}
              className="hidden"
            />
          </label>

          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
            >
              ล้างรูป
            </button>
          )}
        </div>
      </div>

      <input
        type="text"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-300/50 transition-all font-medium text-slate-900 text-xs sm:text-sm"
      />

      {previewSrc && (
        <div className="pt-1">
          <div className={`relative rounded-xl overflow-hidden border border-slate-200 bg-white shadow-2xs ${aspectClass}`}>
            <img src={previewSrc} alt="ตัวอย่างรูปภาพ" className="w-full h-full object-contain bg-slate-50" />
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================================
// 📌 Component: Interactive Donut Chart
// ==========================================
const DonutChart = ({
  data,
  size = 220,
  strokeWidth = 28,
  animationDuration = 1.0,
  animationDelayPerSegment = 0.05,
  hoveredLabel,
  selectedLabel,
  onSegmentHover,
  onSegmentClick,
  centerContent
}) => {
  const radius = (size - strokeWidth) / 2 - 6;
  const circumference = 2 * Math.PI * radius;
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let accumulatedValue = 0;

  return (
    <div
      className="relative flex items-center justify-center select-none mx-auto"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90 overflow-visible block">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="transparent" stroke="#f1f5f9" strokeWidth={strokeWidth} />
        {data.map((segment, index) => {
          if (segment.value <= 0 || total <= 0) return null;
          const percentage = segment.value / total;
          const dashLength = percentage * circumference;
          const gap = data.filter((d) => d.value > 0).length > 1 ? 3 : 0;
          const visibleStroke = Math.max(0, dashLength - gap);
          const strokeDashoffset = -((accumulatedValue / total) * circumference);
          accumulatedValue += segment.value;

          const isHovered = hoveredLabel === segment.label;
          const isSelected = selectedLabel === segment.key;
          const isDimmed = (hoveredLabel && !isHovered) || (!hoveredLabel && selectedLabel !== 'ALL' && !isSelected);

          return (
            <motion.circle
              key={segment.label}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke={segment.color}
              strokeLinecap="butt"
              initial={{ strokeDasharray: `0 ${circumference}`, strokeDashoffset }}
              animate={{
                strokeDasharray: `${visibleStroke} ${circumference}`,
                strokeDashoffset,
                strokeWidth: isHovered || isSelected ? strokeWidth + 6 : strokeWidth,
                opacity: isDimmed ? 0.45 : 1
              }}
              transition={{
                strokeDasharray: { duration: animationDuration, delay: index * animationDelayPerSegment, ease: 'easeOut' },
                strokeWidth: { duration: 0.2 },
                opacity: { duration: 0.2 }
              }}
              className="cursor-pointer"
              onMouseEnter={() => onSegmentHover && onSegmentHover(segment.label)}
              onMouseLeave={() => onSegmentHover && onSegmentHover(null)}
              onClick={() => onSegmentClick && onSegmentClick(segment.key)}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-7">{centerContent}</div>
    </div>
  );
};

// 📌 Helper: แปลงลิงก์ Google Drive เป็นรูป
const formatImageUrl = (url) => {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (trimmed.startsWith('data:image/')) return trimmed;
  const driveMatch =
    trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/) ||
    trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1000`;
  return trimmed;
};

// 📌 Helper: จัดรูปแบบรุ่นให้แสดงสวยงาม (เช่น 01 -> BME 01)
const formatGenerationBadge = (gen) => {
  if (!gen && gen !== 0) return 'BME -';
  const str = String(gen).trim();
  if (str.toUpperCase().startsWith('BME')) return str;
  return `BME ${str.padStart(2, '0')}`;
};

// 📌 ค่าตั้งต้นสำหรับฟอร์มศิษย์เก่า
const EMPTY_ALUMNI_FORM = {
  id: '',
  name: '',
  nickname: '',
  age: '',
  generation: '',
  phone: '',
  email: '',
  other_contact: '',
  academic_works: '',
  employment_status: '',
  employment_status_other: '',
  company: '',
  work_address: '',
  province: '',
  job_natures: [],
  job_nature_other: '',
  category: '',
  position: '',
  description: '',
  image_url: '',
  is_visible: true,
  visible_fields: { ...DEFAULT_VISIBLE_FIELDS }
};

export default function Directory() {
  const { user } = useAuth();

  // 📦 State ข้อมูลจาก Supabase
  const [alumniData, setAlumniData] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [activeNav, setActiveNav] = useState('sec-about-alumni');

  // 📦 State การแสดงผลและกรองข้อมูล
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [hoveredSegment, setHoveredSegment] = useState(null);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('ALL');
  const [selectedProvinceFilter, setSelectedProvinceFilter] = useState('ALL');

  // ⚙️ State จัดการแอดมิน (ฟอร์มเพิ่ม/แก้ไขศิษย์เก่า)
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [profileForm, setProfileForm] = useState(EMPTY_ALUMNI_FORM);
  const [editingId, setEditingId] = useState(null);

  // ⚙️ State จัดการแอดมิน (ฟอร์มตั้งค่าแต่ละส่วน)
  const [activeSettingsSection, setActiveSettingsSection] = useState(null);
  const [settingsForm, setSettingsForm] = useState({});
  const [formCategories, setFormCategories] = useState([]);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploadingField, setUploadingField] = useState('');

  // 🔒 ตรวจสอบสิทธิ์ Admin
  const canManageDirectory = Boolean(
    user &&
      (['admin', 'faculty', 'teacher', 'staff', 'instructor'].includes(String(user.role || '').toLowerCase()) ||
        ['admin', 'faculty', 'teacher', 'staff', 'instructor'].includes(
          String(user.user_metadata?.role || '').toLowerCase()
        ) ||
        user.isAdmin === true ||
        String(user.email || '').endsWith('@sci.kmutnb.ac.th') ||
        String(user.email || '').endsWith('@email.kmutnb.ac.th') ||
        String(user.email || '').toLowerCase() === 'bme.kmutnb.th@gmail.com')
  );

  // 📤 ฟังก์ชันอัปโหลดไฟล์รูปภาพขึ้น Supabase Storage
  const handleImageUpload = async (file, targetField, onSuccess) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('กรุณาเลือกไฟล์รูปภาพเท่านั้น (PNG, JPG, WebP)');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setFormError('ขนาดไฟล์รูปภาพต้องไม่เกิน 10 MB');
      return;
    }

    setUploadingField(targetField);
    setFormError('');

    try {
      const fileExt = file.name.split('.').pop()?.toLowerCase() || 'png';
      const filePath = `${targetField}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage.from('alumni-assets').upload(filePath, file, {
        cacheControl: '3600',
        upsert: true
      });

      if (uploadError) {
        console.error('Supabase Storage upload error:', uploadError);
        const compressedDataUrl = await new Promise((resolve, reject) => {
          const img = new Image();
          const reader = new FileReader();
          reader.onload = (e) => {
            img.src = e.target.result;
          };
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const maxW = 1080;
            const scale = img.width > maxW ? maxW / img.width : 1;
            canvas.width = img.width * scale;
            canvas.height = img.height * scale;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.85));
          };
          img.onerror = reject;
          reader.readAsDataURL(file);
        });
        onSuccess(compressedDataUrl);
        return;
      }

      const { data: publicUrlData } = supabase.storage.from('alumni-assets').getPublicUrl(filePath);
      if (publicUrlData?.publicUrl) {
        onSuccess(publicUrlData.publicUrl);
      }
    } catch (err) {
      console.error('Upload image error:', err);
      setFormError(`อัปโหลดรูปไม่สำเร็จ: ${err.message || 'กรุณาลองใหม่อีกครั้ง'}`);
    } finally {
      setUploadingField('');
    }
  };

  useEffect(() => {
    if (selectedAlumni) return;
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
  }, [selectedAlumni]);

  const handleQuickJump = (sectionId) => {
    setActiveNav(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      const navOffset = 80;
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: elementPosition - navOffset, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchDirectoryData();
  }, [selectedAlumni]);

  // 📌 1. ดึงข้อมูลจาก Supabase
  const fetchDirectoryData = async () => {
    setLoading(true);
    try {
      const { data: settingsData, error: settingsError } = await supabase
        .from('alumni_settings')
        .select('*')
        .eq('id', 1)
        .single();
      if (!settingsError && settingsData) {
        setSettings({
          page_title: settingsData.page_title || DEFAULT_SETTINGS.page_title,
          page_subtitle: settingsData.page_subtitle || DEFAULT_SETTINGS.page_subtitle,
          about_description: settingsData.about_description || DEFAULT_SETTINGS.about_description,
          logo_section_title: settingsData.logo_section_title || DEFAULT_SETTINGS.logo_section_title,
          logo_1_url: settingsData.logo_1_url || '',
          logo_2_url: settingsData.logo_2_url || '',
          survey_title: settingsData.survey_title || DEFAULT_SETTINGS.survey_title,
          survey_description: settingsData.survey_description || DEFAULT_SETTINGS.survey_description,
          survey_image_url: settingsData.survey_image_url || '',
          survey_link: settingsData.survey_link || '',
          survey_button_text: settingsData.survey_button_text || DEFAULT_SETTINGS.survey_button_text,
          chart_title: settingsData.chart_title || DEFAULT_SETTINGS.chart_title,
          chart_subtitle: settingsData.chart_subtitle || DEFAULT_SETTINGS.chart_subtitle,
          categories:
            Array.isArray(settingsData.categories) && settingsData.categories.length > 0
              ? settingsData.categories
              : DEFAULT_SETTINGS.categories
        });
        setFormCategories(settingsData.categories || DEFAULT_SETTINGS.categories);
      }

      const { data: profilesData, error: profilesError } = await supabase
        .from('alumni_profiles')
        .select('*')
        .order('generation', { ascending: true });
      if (!profilesError && profilesData) {
        const normalized = profilesData.map((item) => {
          const parsedJobNatures = Array.isArray(item.job_natures)
            ? item.job_natures
            : item.category
            ? [item.category]
            : [];
          return {
            ...item,
            name:
              item.name ||
              `${item.prefix || ''}${item.first_name || ''} ${item.last_name || ''}`.trim() ||
              'ศิษย์เก่า BME',
            nickname: item.nickname || '',
            age: item.age || '',
            phone: item.phone || '',
            email: item.email || '',
            other_contact: item.other_contact || '',
            academic_works: item.academic_works || '',
            employment_status: item.employment_status || '',
            employment_status_other: item.employment_status_other || '',
            company: item.company || '',
            work_address: item.work_address || '',
            province: item.province || item.work_location || '',
            job_natures: parsedJobNatures,
            job_nature_other: item.job_nature_other || '',
            category: item.category || parsedJobNatures[0] || 'อื่นๆ / R&D / IT / RA / ศึกษาต่อ',
            position: item.position || '',
            description: item.description || item.quote || '',
            image_url: item.image_url || item.profile_image || '',
            is_visible: item.is_visible !== false,
            visible_fields: {
              ...DEFAULT_VISIBLE_FIELDS,
              ...(item.visible_fields || {})
            }
          };
        });
        setAlumniData(normalized);
      }
    } catch (err) {
      console.error('Fetch directory error:', err);
    } finally {
      setLoading(false);
    }
  };

  // 📌 Helper: เช็กว่าฟิลด์นั้นๆ ได้รับอนุญาตให้แสดงหรือไม่
  const isFieldShown = (alumni, fieldKey) => {
    if (!alumni) return false;
    const vf = alumni.visible_fields || DEFAULT_VISIBLE_FIELDS;
    return vf[fieldKey] !== false;
  };

  // 📌 2. การคำนวณและกรองข้อมูล
  const visibleAlumni = useMemo(() => {
    return alumniData.filter((a) => canManageDirectory || a.is_visible === true);
  }, [alumniData, canManageDirectory]);

  const chartData = useMemo(() => {
    const categories = settings.categories || [];
    const knownKeys = categories.map((c) => c.key);

    return categories.map((cat) => {
      let value = 0;
      if (cat.key.startsWith('อื่นๆ')) {
        value = visibleAlumni.filter((a) => {
          const natures = Array.isArray(a.job_natures) && a.job_natures.length > 0 ? a.job_natures : [a.category];
          return natures.some((n) => n === cat.key || !knownKeys.includes(n));
        }).length;
      } else {
        value = visibleAlumni.filter((a) => {
          const natures = Array.isArray(a.job_natures) && a.job_natures.length > 0 ? a.job_natures : [a.category];
          return natures.includes(cat.key) || a.category === cat.key;
        }).length;
      }
      return { ...cat, label: cat.shortLabel, value };
    });
  }, [settings.categories, visibleAlumni]);

  const provinceCounts = useMemo(() => {
    return visibleAlumni.reduce((acc, alumni) => {
      if (!isFieldShown(alumni, 'province')) return acc;
      const prov = (alumni.province || '').trim();
      if (prov) acc[prov] = (acc[prov] || 0) + 1;
      return acc;
    }, {});
  }, [visibleAlumni]);

  const totalAlumniCount = useMemo(() => visibleAlumni.length, [visibleAlumni]);

  const activeSegment = useMemo(() => {
    if (hoveredSegment) return chartData.find((s) => s.label === hoveredSegment) || null;
    if (selectedCategoryFilter !== 'ALL') return chartData.find((s) => s.key === selectedCategoryFilter) || null;
    return null;
  }, [hoveredSegment, selectedCategoryFilter, chartData]);

  const displayValue = activeSegment ? activeSegment.value : totalAlumniCount;
  const displayLabel = activeSegment ? activeSegment.label : 'ศิษย์เก่าทั้งหมด';
  const displayPercentage =
    activeSegment && totalAlumniCount > 0 ? (activeSegment.value / totalAlumniCount) * 100 : 100;

  const filteredAlumni = useMemo(() => {
    return visibleAlumni.filter((alumni) => {
      const q = searchTerm.toLowerCase();
      const naturesStr = (alumni.job_natures || []).join(' ').toLowerCase();
      const matchSearch =
        (alumni.name || '').toLowerCase().includes(q) ||
        (alumni.nickname || '').toLowerCase().includes(q) ||
        (alumni.category || '').toLowerCase().includes(q) ||
        naturesStr.includes(q) ||
        (alumni.position || '').toLowerCase().includes(q) ||
        (alumni.company || '').toLowerCase().includes(q) ||
        (alumni.province || '').toLowerCase().includes(q) ||
        (alumni.work_address || '').toLowerCase().includes(q) ||
        (alumni.description || '').toLowerCase().includes(q) ||
        String(alumni.generation || '').toLowerCase().includes(q);

      const natures =
        Array.isArray(alumni.job_natures) && alumni.job_natures.length > 0 ? alumni.job_natures : [alumni.category];
      const matchCat =
        selectedCategoryFilter === 'ALL' ||
        natures.includes(selectedCategoryFilter) ||
        alumni.category === selectedCategoryFilter;
      const matchProv = selectedProvinceFilter === 'ALL' || alumni.province === selectedProvinceFilter;
      return matchSearch && matchCat && matchProv;
    });
  }, [searchTerm, selectedCategoryFilter, selectedProvinceFilter, visibleAlumni]);

  const getCategoryStyle = (categoryKey) => {
    const found = (settings.categories || []).find((c) => c.key === categoryKey);
    return found ? found.chip : 'bg-purple-50 text-purple-700 border-purple-200';
  };

  // ==========================================
  // 📌 ฟังก์ชันจัดการศิษย์เก่า (แอดมิน)
  // ==========================================
  const openCreateProfile = () => {
    setEditingId(null);
    setProfileForm({
      ...EMPTY_ALUMNI_FORM,
      is_visible: true,
      visible_fields: { ...DEFAULT_VISIBLE_FIELDS }
    });
    setFormError('');
    setShowProfileForm(true);
  };

  const openEditProfile = (p) => {
    setEditingId(p.id);
    setProfileForm({
      ...EMPTY_ALUMNI_FORM,
      ...p,
      job_natures: Array.isArray(p.job_natures) ? p.job_natures : p.category ? [p.category] : [],
      is_visible: p.is_visible !== false,
      visible_fields: {
        ...DEFAULT_VISIBLE_FIELDS,
        ...(p.visible_fields || {})
      }
    });
    setFormError('');
    setShowProfileForm(true);
  };

  const toggleFieldVisibility = (fieldKey, checked) => {
    setProfileForm((prev) => ({
      ...prev,
      visible_fields: {
        ...(prev.visible_fields || DEFAULT_VISIBLE_FIELDS),
        [fieldKey]: checked
      }
    }));
  };

  const setAllFieldsVisibility = (checked) => {
    const updated = {};
    Object.keys(DEFAULT_VISIBLE_FIELDS).forEach((k) => {
      updated[k] = checked;
    });
    setProfileForm((prev) => ({
      ...prev,
      visible_fields: updated
    }));
  };

  const toggleJobNatureOption = (option) => {
    setProfileForm((prev) => {
      const current = Array.isArray(prev.job_natures) ? prev.job_natures : [];
      const exists = current.includes(option);
      const next = exists ? current.filter((item) => item !== option) : [...current, option];
      return {
        ...prev,
        job_natures: next
      };
    });
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    if (!canManageDirectory) return;

    if (!profileForm.name.trim()) return setFormError('กรุณากรอก ชื่อ-นามสกุล');
    if (!profileForm.nickname.trim()) return setFormError('กรุณากรอก ชื่อเล่น');
    if (!String(profileForm.age).trim()) return setFormError('กรุณากรอก อายุ');
    if (!String(profileForm.generation).trim()) return setFormError('กรุณากรอก รุ่นสาขาวิชาที่เข้าศึกษา');
    if (!profileForm.phone.trim()) return setFormError('กรุณากรอก เบอร์โทรศัพท์ที่ติดต่อได้');
    if (!profileForm.email.trim()) return setFormError('กรุณากรอก อีเมลที่ติดต่อได้');
    if (!profileForm.employment_status) return setFormError('กรุณาเลือก สถานะการทำงานปัจจุบัน');
    if (!profileForm.company.trim()) return setFormError('กรุณากรอก ชื่อองค์กร / บริษัทที่ทำงานอยู่ปัจจุบัน');
    if (!profileForm.work_address.trim() && !profileForm.province)
      return setFormError('กรุณากรอก สถานที่ทำงาน และเลือกจังหวัด');
    if (!Array.isArray(profileForm.job_natures) || profileForm.job_natures.length === 0)
      return setFormError('กรุณาเลือก ลักษณะงาน อย่างน้อย 1 ข้อ');
    if (!profileForm.position.trim()) return setFormError('กรุณากรอก ตำแหน่งงานปัจจุบัน');

    setSubmitting(true);
    setFormError('');

    const primaryCategory = profileForm.job_natures[0] || 'อื่นๆ / R&D / IT / RA / ศึกษาต่อ';

    const payload = {
      name: profileForm.name.trim(),
      nickname: profileForm.nickname.trim(),
      age: String(profileForm.age).trim(),
      generation: String(profileForm.generation).trim(),
      phone: profileForm.phone.trim(),
      email: profileForm.email.trim(),
      other_contact: profileForm.other_contact?.trim() || '',
      academic_works: profileForm.academic_works?.trim() || '',
      employment_status: profileForm.employment_status,
      employment_status_other:
        profileForm.employment_status === 'อื่นๆ' ? profileForm.employment_status_other?.trim() || '' : '',
      company: profileForm.company.trim(),
      work_address: profileForm.work_address?.trim() || '',
      province: profileForm.province || '',
      job_natures: profileForm.job_natures,
      job_nature_other: profileForm.job_natures.includes('อื่นๆ') ? profileForm.job_nature_other?.trim() || '' : '',
      category: primaryCategory,
      position: profileForm.position.trim(),
      description: profileForm.description?.trim() || '',
      image_url: profileForm.image_url?.trim() || '',
      is_visible: Boolean(profileForm.is_visible),
      visible_fields: profileForm.visible_fields || DEFAULT_VISIBLE_FIELDS
    };

    try {
      if (editingId) {
        const { error } = await supabase.from('alumni_profiles').update(payload).eq('id', editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('alumni_profiles').insert([payload]);
        if (error) throw error;
      }
      setShowProfileForm(false);
      await fetchDirectoryData();
      if (selectedAlumni && selectedAlumni.id === editingId) {
        setSelectedAlumni({ ...selectedAlumni, ...payload });
      }
    } catch (err) {
      console.error('Save profile error:', err);
      setFormError(`เกิดข้อผิดพลาดในการบันทึกข้อมูล: ${err.message || 'กรุณาตรวจสอบคอลัมน์ในฐานข้อมูล'}`);
    } finally {
      setSubmitting(false);
    }
  };

  const deleteProfile = async (id, name) => {
    if (!canManageDirectory) return;
    if (!window.confirm(`ยืนยันการลบโปรไฟล์ของ "${name}" ?\nข้อมูลจะถูกลบออกจากฐานข้อมูลถาวร`)) return;
    try {
      await supabase.from('alumni_profiles').delete().eq('id', id);
      fetchDirectoryData();
      if (selectedAlumni?.id === id) setSelectedAlumni(null);
    } catch (err) {
      alert('ไม่สามารถลบข้อมูลได้');
    }
  };

  // ⚙️ ฟังก์ชันเปิด Modal แก้ไขเฉพาะส่วน
  const openSectionEditor = (sectionKey) => {
    setSettingsForm({ ...settings });
    setFormCategories([...(settings.categories || [])]);
    setFormError('');
    setActiveSettingsSection(sectionKey);
  };

  const handleCategoryChange = (index, field, value) => {
    const newCats = [...formCategories];
    newCats[index][field] = value;
    setFormCategories(newCats);
  };

  const addCategory = () => {
    setFormCategories([
      ...formCategories,
      {
        key: 'หมวดหมู่ใหม่',
        shortLabel: 'ใหม่',
        subLabel: 'New Category',
        color: 'hsl(260 60% 55%)',
        chip: 'bg-slate-100 text-slate-700 border-slate-200'
      }
    ]);
  };

  const removeCategory = (index) => {
    const newCats = [...formCategories];
    newCats.splice(index, 1);
    setFormCategories(newCats);
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    if (!canManageDirectory) return;
    setSubmitting(true);
    setFormError('');

    try {
      let payload = { id: 1 };
      if (activeSettingsSection === 'header') {
        payload = { id: 1, page_title: settingsForm.page_title, page_subtitle: settingsForm.page_subtitle };
      } else if (activeSettingsSection === 'about') {
        payload = {
          id: 1,
          about_description: settingsForm.about_description,
          logo_section_title: settingsForm.logo_section_title,
          logo_1_url: settingsForm.logo_1_url || '',
          logo_2_url: settingsForm.logo_2_url || '',
          survey_title: settingsForm.survey_title || '',
          survey_description: settingsForm.survey_description || '',
          survey_image_url: settingsForm.survey_image_url || '',
          survey_link: settingsForm.survey_link || '',
          survey_button_text: settingsForm.survey_button_text || ''
        };
      } else if (activeSettingsSection === 'chart') {
        payload = { id: 1, chart_title: settingsForm.chart_title, chart_subtitle: settingsForm.chart_subtitle };
      } else if (activeSettingsSection === 'categories') {
        payload = { id: 1, categories: formCategories };
      }

      const { data: savedRow, error } = await supabase
        .from('alumni_settings')
        .upsert(payload, { onConflict: 'id' })
        .select()
        .single();

      if (error) throw error;

      if (savedRow) {
        setSettings((prev) => ({ ...prev, ...savedRow }));
      }
      setActiveSettingsSection(null);
    } catch (err) {
      console.error('Save settings error:', err);
      setFormError(`บันทึกไม่สำเร็จ: ${err.message || 'กรุณาตรวจสอบสิทธิ์การเข้าถึงฐานข้อมูล'}`);
    } finally {
      setSubmitting(false);
    }
  };

  // ---------------------------------------------------------------------------
  // ตัวแปร CSS
  // ---------------------------------------------------------------------------
  const bentoGlass =
    'rounded-3xl sm:rounded-[2.25rem] bg-white/90 backdrop-blur-2xl shadow-[0_8px_30px_rgba(15,23,42,0.04)] border border-slate-200/70 relative overflow-hidden';
  const subCard = 'bg-slate-50/75 rounded-2xl sm:rounded-[1.75rem] border border-slate-200/70 shadow-2xs relative group';
  const inputClass =
    'w-full px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-white border border-slate-200 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-300/50 transition-all font-medium text-slate-900 text-sm';
  const labelClass = 'text-xs sm:text-[13px] font-bold text-slate-700';

  const resolvedLogo1 = formatImageUrl(settings.logo_1_url) || bmeAlumni1;
  const resolvedLogo2 = formatImageUrl(settings.logo_2_url) || bmeAlumni2;
  const resolvedSurveyImage = formatImageUrl(settings.survey_image_url);

  if (!selectedAlumni) {
    return (
      <div className="relative font-sans text-slate-900 bg-[#fdfcff] min-h-screen pt-2 sm:pt-4 pb-24 sm:pb-32 overflow-x-clip">
        <AuroraBackground />
        <div className="relative z-10 max-w-[1250px] mx-auto px-3 sm:px-5 lg:px-6">
          {/* ---------------- 📌 Header + Quick Jump Navigation ---------------- */}
          <div className="text-center max-w-4xl mx-auto pt-1 sm:pt-2 pb-5 sm:pb-7 relative">
            {canManageDirectory && (
              <div className="flex justify-center sm:justify-end mb-2">
                <SectionEditButton onClick={() => openSectionEditor('header')} label="แก้ไขหัวข้อหน้า" />
              </div>
            )}

            <h1 className="text-[1.75rem] sm:text-4xl md:text-5xl font-extrabold mb-2 tracking-tight leading-[1.2] text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-purple-800 to-rose-600 px-1">
              {settings.page_title}
            </h1>
            <p className="font-medium text-slate-600 text-sm sm:text-base md:text-lg leading-relaxed mx-auto max-w-2xl whitespace-pre-line px-2">
              {settings.page_subtitle}
            </p>

            {/* ⚡ แถบปุ่มลัดข้ามหมวดหมู่ */}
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
                      className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-bold whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer ${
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
          </div>

          {/* ---------------- 📌 Section 1: การ์ดศิษย์เก่าสาขาวิชา ---------------- */}
          <section id="sec-about-alumni" className="scroll-mt-20">
            <div className={`p-4 sm:p-7 md:p-10 mb-8 sm:mb-10 ${bentoGlass} flex flex-col items-center text-center`}>
              {canManageDirectory && (
                <div className="w-full flex justify-end mb-2 sm:mb-0 sm:absolute sm:top-5 sm:right-6 z-10">
                  <SectionEditButton
                    onClick={() => openSectionEditor('about')}
                    label="แก้ไขข้อมูล โลโก้ & แบบสำรวจ"
                  />
                </div>
              )}

              <SectionBanner text="ศิษย์เก่าสาขาวิชา" variant="website" />
              <p className="text-slate-600 font-medium leading-relaxed max-w-4xl mx-auto mt-4 sm:mt-6 mb-7 sm:mb-9 text-xs sm:text-sm md:text-[15px] whitespace-pre-line">
                {settings.about_description}
              </p>

              <h3 className="text-purple-900 font-black text-base sm:text-lg md:text-xl mb-5 tracking-tight">
                {settings.logo_section_title}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 w-full max-w-4xl">
                <div className="bg-white border border-purple-100 rounded-2xl sm:rounded-[1.75rem] p-6 sm:p-8 flex flex-col items-center justify-between gap-4 relative group shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                  <div className="flex-1 flex items-center justify-center py-2">
                    <img
                      src={resolvedLogo1}
                      alt="BME Alumni Logo 1"
                      className="w-36 sm:w-44 md:w-52 h-auto object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <a
                    href={resolvedLogo1}
                    download="BME_Alumni.png"
                    className="px-4 py-2 bg-purple-50/80 sm:bg-white border border-purple-200 text-purple-700 font-bold text-xs rounded-xl shadow-2xs hover:bg-purple-600 hover:text-white transition-all inline-flex items-center gap-1.5"
                  >
                    <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.4"
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                      />
                    </svg>
                    <span>ดาวน์โหลดโลโก้</span>
                  </a>
                </div>

                <div className="bg-white border border-purple-100 rounded-2xl sm:rounded-[1.75rem] p-6 sm:p-8 flex flex-col items-center justify-between gap-4 relative group shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                  <div className="flex-1 flex items-center justify-center py-2">
                    <img
                      src={resolvedLogo2}
                      alt="BME Alumni Logo 2"
                      className="w-44 sm:w-56 md:w-64 h-auto object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <a
                    href={resolvedLogo2}
                    download="BME_Alumni2.png"
                    className="px-4 py-2 bg-purple-50/80 sm:bg-white border border-purple-200 text-purple-700 font-bold text-xs rounded-xl shadow-2xs hover:bg-purple-600 hover:text-white transition-all inline-flex items-center gap-1.5"
                  >
                    <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.4"
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                      />
                    </svg>
                    <span>ดาวน์โหลดโลโก้</span>
                  </a>
                </div>
              </div>

              {/* ---------------- 📋 ส่วนท้ายการ์ด: แบบสำรวจข้อมูลศิษย์เก่า ---------------- */}
              <div className="w-full max-w-4xl mt-8 sm:mt-10 pt-7 sm:pt-9 border-t border-purple-100/80">
                <div className="bg-gradient-to-br from-purple-50/75 via-white to-rose-50/60 border border-purple-100 rounded-2xl sm:rounded-[1.75rem] p-4 sm:p-6 md:p-7 shadow-[0_4px_20px_rgba(126,34,206,0.04)] text-left">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-7 items-center">
                    <div className="md:col-span-5 flex justify-center">
                      {resolvedSurveyImage ? (
                        <div className="w-full max-w-[270px] aspect-[4/5] rounded-2xl overflow-hidden border border-purple-200/70 bg-white shadow-sm">
                          <img
                            src={resolvedSurveyImage}
                            alt={settings.survey_title || 'กราฟิกแบบสำรวจศิษย์เก่า'}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-full max-w-[270px] aspect-[4/5] rounded-2xl border-2 border-dashed border-purple-200 bg-white/85 flex flex-col items-center justify-center p-5 text-center">
                          <div className="w-11 h-11 rounded-2xl bg-purple-100/80 text-purple-600 flex items-center justify-center mb-3">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                          </div>
                          <p className="text-xs sm:text-sm font-extrabold text-purple-900">
                            พื้นที่รูปกราฟิกประชาสัมพันธ์
                          </p>
                          <p className="text-[11px] font-bold text-purple-600 mt-1 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200/60">
                            ขนาดแนะนำ 1080 × 1350 px (4:5)
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium mt-1.5">
                            อัปโหลดไฟล์หรือแนบลิงก์ได้ที่ปุ่มแก้ไขด้านบน
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-7 flex flex-col justify-center text-center md:text-left">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100/80 text-purple-800 text-[11px] font-extrabold w-fit mx-auto md:mx-0 mb-3">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
                        <span>ALUMNI SURVEY</span>
                      </div>

                      <h4 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 leading-snug mb-2.5">
                        {settings.survey_title}
                      </h4>

                      <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed mb-5 whitespace-pre-line">
                        {settings.survey_description}
                      </p>

                      <div className="flex flex-col sm:flex-row items-center gap-3 justify-center md:justify-start">
                        {settings.survey_link ? (
                          <a
                            href={settings.survey_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-700 via-indigo-600 to-rose-600 hover:opacity-95 text-white text-xs sm:text-sm font-extrabold shadow-[0_6px_20px_rgba(126,34,206,0.22)] active:scale-95 transition-all"
                          >
                            <span>{settings.survey_button_text || 'ลงทะเบียนกรอกแบบสำรวจศิษย์เก่า'}</span>
                            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2.4"
                                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                              />
                            </svg>
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => canManageDirectory && openSectionEditor('about')}
                            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-2xl border text-xs sm:text-sm font-bold transition-all ${
                              canManageDirectory
                                ? 'bg-white border-purple-200 text-purple-700 hover:bg-purple-50 cursor-pointer'
                                : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            <span>
                              {canManageDirectory
                                ? 'คลิกเพื่อเพิ่มลิงก์แบบสำรวจศิษย์เก่า'
                                : 'ยังไม่ได้เปิดลิงก์แบบสำรวจในขณะนี้'}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------- 📌 Section 2: สถิติ แผนที่ และตารางทำเนียบศิษย์เก่า ---------------- */}
          <div className={`p-4 sm:p-6 md:p-9 mb-10 ${bentoGlass}`}>
            <SectionBanner text="ทำเนียบศิษย์เก่า" variant="website" />

            {/* 🍩 Donut Chart */}
            <section id="sec-career-chart" className="scroll-mt-20">
              <div className="my-6 sm:my-8 bg-white/95 border border-slate-200/70 shadow-sm rounded-2xl sm:rounded-[2rem] p-4 sm:p-6 md:p-8 max-w-4xl mx-auto relative">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-6">
                  <div className="text-center sm:text-left">
                    <h2 className="text-lg sm:text-xl md:text-2xl font-extrabold tracking-tight text-slate-900">
                      {settings.chart_title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">{settings.chart_subtitle}</p>
                  </div>

                  {canManageDirectory && (
                    <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 shrink-0">
                      <SectionEditButton onClick={() => openSectionEditor('chart')} label="แก้ไขหัวข้อกราฟ" />
                      <SectionEditButton
                        onClick={() => openSectionEditor('categories')}
                        label="แก้ไขหมวดหมู่"
                        icon="settings"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
                  <div className="md:col-span-5 flex items-center justify-center py-2">
                    <DonutChart
                      data={chartData}
                      size={220}
                      strokeWidth={28}
                      hoveredLabel={hoveredSegment}
                      selectedLabel={selectedCategoryFilter}
                      onSegmentHover={setHoveredSegment}
                      onSegmentClick={(key) => setSelectedCategoryFilter((prev) => (prev === key ? 'ALL' : key))}
                      centerContent={
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={displayLabel}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="flex flex-col items-center justify-center text-center"
                          >
                            <p className="text-slate-500 text-[11px] sm:text-xs font-bold truncate max-w-[125px]">
                              {displayLabel}
                            </p>
                            <p className="text-3xl sm:text-4xl font-black text-slate-900 my-0.5">{displayValue}</p>
                            {activeSegment ? (
                              <p className="text-xs sm:text-sm font-extrabold" style={{ color: activeSegment.color }}>
                                [{displayPercentage.toFixed(0)}%]
                              </p>
                            ) : (
                              <p className="text-[11px] font-bold text-slate-400">คนในระบบ</p>
                            )}
                          </motion.div>
                        </AnimatePresence>
                      }
                    />
                  </div>

                  <div className="md:col-span-7 flex flex-col space-y-1.5 sm:space-y-2 w-full pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-slate-100 md:pl-7">
                    {chartData.map((segment) => {
                      const pct = totalAlumniCount > 0 ? ((segment.value / totalAlumniCount) * 100).toFixed(0) : 0;
                      const isHovered = hoveredSegment === segment.label;
                      const isSelected = selectedCategoryFilter === segment.key;
                      return (
                        <motion.div
                          key={segment.label}
                          onMouseEnter={() => setHoveredSegment(segment.label)}
                          onMouseLeave={() => setHoveredSegment(null)}
                          onClick={() => setSelectedCategoryFilter((prev) => (prev === segment.key ? 'ALL' : segment.key))}
                          className={`flex items-center justify-between p-2 sm:p-2.5 rounded-xl transition-all duration-200 cursor-pointer border ${
                            isSelected
                              ? 'bg-purple-50/90 border-purple-300'
                              : isHovered
                              ? 'bg-slate-100/80 border-slate-200'
                              : 'bg-transparent border-transparent hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5 min-w-0">
                            <span
                              className="h-3 w-3 sm:h-3.5 sm:w-3.5 rounded-full shrink-0 shadow-2xs"
                              style={{ backgroundColor: segment.color }}
                            />
                            <div className="truncate">
                              <span className="text-xs sm:text-sm font-bold text-slate-800 block truncate">
                                {segment.label}
                              </span>
                              <span className="text-[10px] sm:text-[11px] font-medium text-slate-400 block truncate">
                                {segment.subLabel}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 ml-2">
                            <span className="text-[11px] sm:text-xs font-bold text-slate-400">({pct}%)</span>
                            <span className="text-xs sm:text-sm font-extrabold text-slate-900 bg-slate-100 px-2 sm:px-2.5 py-0.5 rounded-full min-w-[42px] text-center">
                              {segment.value} คน
                            </span>
                          </div>
                        </motion.div>
                      );
                    })}
                    {selectedCategoryFilter !== 'ALL' && (
                      <div className="pt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setSelectedCategoryFilter('ALL')}
                          className="text-xs font-bold text-rose-600 hover:text-rose-700 underline cursor-pointer"
                        >
                          แสดงทุกสายอาชีพทั้งหมด
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* 🗺️ แผนที่ศิษย์เก่า */}
            <section id="sec-alumni-map" className="scroll-mt-20 my-8 sm:my-10">
              <ThailandAlumniMap
                provinceData={provinceCounts}
                onSelectProvince={(p) => setSelectedProvinceFilter(p ? p.nameTH : 'ALL')}
              />
            </section>

            {/* 📋 ตารางรายชื่อศิษย์เก่า */}
            <section id="sec-alumni-table" className="scroll-mt-20">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 px-1">
                <h2 className="text-base sm:text-lg font-black text-slate-800 flex items-center gap-2.5">
                  <span className="w-1.5 h-5 sm:h-6 bg-gradient-to-b from-purple-600 to-indigo-400 rounded-full shrink-0" />
                  <span>รายชื่อศิษย์เก่า</span>
                  <span className="px-3 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200/60 text-xs font-bold">
                    {filteredAlumni.length} คน
                  </span>
                </h2>

                <div className="flex flex-wrap items-center gap-2">
                  {(selectedCategoryFilter !== 'ALL' || selectedProvinceFilter !== 'ALL' || searchTerm) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategoryFilter('ALL');
                        setSelectedProvinceFilter('ALL');
                        setSearchTerm('');
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold hover:bg-rose-100 transition-colors cursor-pointer"
                    >
                      ล้างตัวกรอง
                    </button>
                  )}

                  {canManageDirectory && (
                    <button
                      type="button"
                      onClick={openCreateProfile}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white hover:bg-purple-50/70 border border-slate-200/90 hover:border-purple-200 text-slate-800 text-xs sm:text-[13px] font-bold transition-all shadow-[0_2px_10px_rgba(15,23,42,0.04)] active:scale-95 cursor-pointer"
                    >
                      <svg className="w-4 h-4 text-purple-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                      </svg>
                      <span>เพิ่มศิษย์เก่า</span>
                    </button>
                  )}
                </div>
              </div>

              {/* ช่องค้นหา + ตัวกรองจังหวัด */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 mb-4">
                <div className="sm:col-span-8 relative">
                  <svg
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2.2"
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="ค้นหาชื่อ, ชื่อเล่น, รุ่น BME, ตำแหน่งงาน, บริษัท, ลักษณะงาน หรือจังหวัด..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-purple-400 focus:ring-2 focus:ring-purple-200/60 transition-all"
                  />
                </div>
                <div className="sm:col-span-4">
                  <select
                    value={selectedProvinceFilter}
                    onChange={(e) => setSelectedProvinceFilter(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 text-xs sm:text-sm font-bold text-slate-700 focus:outline-none focus:bg-white focus:border-purple-400 focus:ring-2 focus:ring-purple-200/60 transition-all cursor-pointer"
                  >
                    <option value="ALL">📍 ทุกจังหวัดทั้งหมด</option>
                    {THAI_PROVINCES.map((prov) => (
                      <option key={prov} value={prov}>
                        {prov}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="bg-white rounded-2xl sm:rounded-[1.75rem] overflow-hidden border border-slate-200/70 shadow-xs relative">
                {loading ? (
                  <div className="py-12 text-center text-slate-400 text-sm font-semibold">กำลังโหลดรายชื่อศิษย์เก่า...</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full">
                      <thead className="bg-gradient-to-r from-slate-900 via-purple-900 to-rose-700 text-white">
                        <tr>
                          <th className="px-4 sm:px-6 py-3.5 text-left text-xs font-bold whitespace-nowrap">รุ่น (Class)</th>
                          <th className="px-4 sm:px-6 py-3.5 text-left text-xs font-bold whitespace-nowrap">ชื่อ-นามสกุล</th>
                          <th className="px-4 sm:px-6 py-3.5 text-left text-xs font-bold whitespace-nowrap">จังหวัด</th>
                          <th className="px-4 sm:px-6 py-3.5 text-left text-xs font-bold whitespace-nowrap">ลักษณะงาน</th>
                          <th className="px-4 sm:px-6 py-3.5 text-left text-xs font-bold whitespace-nowrap">ตำแหน่ง / องค์กร</th>
                          {canManageDirectory && (
                            <th className="px-4 sm:px-6 py-3.5 text-right text-xs font-bold whitespace-nowrap">จัดการ</th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredAlumni.length === 0 ? (
                          <tr>
                            <td colSpan={canManageDirectory ? 6 : 5} className="px-6 py-10 text-center text-slate-500 text-sm">
                              ไม่พบข้อมูลศิษย์เก่าที่ตรงกับเงื่อนไข
                            </td>
                          </tr>
                        ) : (
                          filteredAlumni.map((alumni) => {
                            const showName = isFieldShown(alumni, 'name');
                            const showNickname = isFieldShown(alumni, 'nickname') && alumni.nickname;
                            const showAge = isFieldShown(alumni, 'age') && alumni.age;
                            const showGen = isFieldShown(alumni, 'generation');
                            const showProv = isFieldShown(alumni, 'province');
                            const showJobNatures = isFieldShown(alumni, 'job_natures');
                            const showPosition = isFieldShown(alumni, 'position');
                            const showCompany = isFieldShown(alumni, 'company');
                            const showImage = isFieldShown(alumni, 'image_url') && alumni.image_url;
                            const naturesList =
                              Array.isArray(alumni.job_natures) && alumni.job_natures.length > 0
                                ? alumni.job_natures
                                : alumni.category
                                ? [alumni.category]
                                : [];

                            return (
                              <tr
                                key={alumni.id}
                                onClick={() => setSelectedAlumni(alumni)}
                                className={`hover:bg-purple-50/40 transition-colors cursor-pointer ${
                                  !alumni.is_visible ? 'opacity-65 bg-slate-50/80' : ''
                                }`}
                              >
                                <td className="px-4 sm:px-6 py-3.5 whitespace-nowrap">
                                  <span className="px-2.5 sm:px-3 py-1 rounded-full bg-gradient-to-r from-purple-600 to-rose-500 text-white text-[11px] sm:text-xs font-bold shadow-2xs">
                                    {showGen ? formatGenerationBadge(alumni.generation) : 'BME'}
                                  </span>
                                </td>
                                <td className="px-4 sm:px-6 py-3.5 whitespace-nowrap">
                                  <div className="flex items-center gap-3">
                                    {showImage ? (
                                      <img
                                        src={formatImageUrl(alumni.image_url)}
                                        alt={showName ? alumni.name : 'BME Alumni'}
                                        className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0 bg-slate-100"
                                      />
                                    ) : (
                                      <div className="w-9 h-9 rounded-full bg-purple-100 text-purple-700 font-black text-xs flex items-center justify-center shrink-0">
                                        {(showName ? alumni.name : 'B').charAt(0)}
                                      </div>
                                    )}
                                    <div>
                                      <span className="text-slate-900 hover:text-purple-700 font-bold transition-colors text-xs sm:text-sm flex items-center gap-1.5">
                                        <span>{showName ? alumni.name : 'ศิษย์เก่า BME (ไม่แสดงชื่อ)'}</span>
                                        {showNickname && (
                                          <span className="text-[11px] text-purple-600 font-bold">
                                            ({alumni.nickname})
                                          </span>
                                        )}
                                        {showAge && (
                                          <span className="text-[11px] text-slate-400 font-medium">
                                            • {alumni.age} ปี
                                          </span>
                                        )}
                                        {!alumni.is_visible && (
                                          <span className="text-[10px] bg-amber-100 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded font-bold">
                                            ซ่อนทั้งโปรไฟล์
                                          </span>
                                        )}
                                      </span>
                                      <span className="text-[11px] text-purple-600 font-semibold block">
                                        คลิกเพื่อดูข้อมูลฉบับเต็ม →
                                      </span>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-4 sm:px-6 py-3.5 whitespace-nowrap">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] sm:text-xs font-bold">
                                    📍 {showProv && alumni.province ? alumni.province : '-'}
                                  </span>
                                </td>
                                <td className="px-4 sm:px-6 py-3.5 max-w-[240px]">
                                  {showJobNatures && naturesList.length > 0 ? (
                                    <div className="flex flex-wrap gap-1">
                                      {naturesList.slice(0, 2).map((nat, idx) => (
                                        <span
                                          key={idx}
                                          className={`px-2 py-0.5 rounded-full border text-[10px] font-bold truncate max-w-[210px] ${getCategoryStyle(
                                            nat
                                          )}`}
                                        >
                                          {nat.split(' (')[0]}
                                        </span>
                                      ))}
                                      {naturesList.length > 2 && (
                                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                                          +{naturesList.length - 2}
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-xs text-slate-400">-</span>
                                  )}
                                </td>
                                <td className="px-4 sm:px-6 py-3.5 text-xs sm:text-sm min-w-[200px]">
                                  <span className="font-bold text-slate-800 block">
                                    {showPosition && alumni.position ? alumni.position : '-'}
                                  </span>
                                  <span className="text-slate-500 text-[11px] sm:text-xs mt-0.5 block font-medium">
                                    {showCompany && alumni.company ? alumni.company : '-'}
                                  </span>
                                </td>
                                {canManageDirectory && (
                                  <td
                                    className="px-4 sm:px-6 py-3.5 whitespace-nowrap text-right"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <ActionButtons
                                      onEdit={() => openEditProfile(alumni)}
                                      onDelete={() => deleteProfile(alumni.id, alumni.name)}
                                    />
                                  </td>
                                )}
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
        {renderModals()}
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // ส่วนที่ 2: หน้าโปรไฟล์ส่วนตัว (แสดงข้อมูลทั้งหมดตามช่องที่แอดมินติ๊กอนุญาต)
  // ---------------------------------------------------------------------------
  const showName = isFieldShown(selectedAlumni, 'name');
  const showNickname = isFieldShown(selectedAlumni, 'nickname') && selectedAlumni.nickname;
  const showAge = isFieldShown(selectedAlumni, 'age') && selectedAlumni.age;
  const showGen = isFieldShown(selectedAlumni, 'generation');
  const showPhone = isFieldShown(selectedAlumni, 'phone') && selectedAlumni.phone;
  const showEmail = isFieldShown(selectedAlumni, 'email') && selectedAlumni.email;
  const showOtherContact = isFieldShown(selectedAlumni, 'other_contact') && selectedAlumni.other_contact;
  const showAcademicWorks = isFieldShown(selectedAlumni, 'academic_works') && selectedAlumni.academic_works;
  const showEmploymentStatus = isFieldShown(selectedAlumni, 'employment_status') && selectedAlumni.employment_status;
  const showCompany = isFieldShown(selectedAlumni, 'company') && selectedAlumni.company;
  const showWorkAddress = isFieldShown(selectedAlumni, 'work_address') && selectedAlumni.work_address;
  const showProvince = isFieldShown(selectedAlumni, 'province') && selectedAlumni.province;
  const showJobNatures = isFieldShown(selectedAlumni, 'job_natures');
  const showPosition = isFieldShown(selectedAlumni, 'position') && selectedAlumni.position;
  const showDescription = isFieldShown(selectedAlumni, 'description') && selectedAlumni.description;
  const showImage = isFieldShown(selectedAlumni, 'image_url');

  const profileJobNatures =
    Array.isArray(selectedAlumni.job_natures) && selectedAlumni.job_natures.length > 0
      ? selectedAlumni.job_natures
      : selectedAlumni.category
      ? [selectedAlumni.category]
      : [];

  return (
    <div className="relative font-sans text-slate-900 bg-[#fdfcff] min-h-screen pt-3 sm:pt-5 pb-24 sm:pb-32 overflow-x-clip">
      <AuroraBackground />
      <div className="relative z-10 max-w-[1250px] mx-auto px-3 sm:px-5 lg:px-6">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4 sm:mb-6">
          <button
            type="button"
            onClick={() => setSelectedAlumni(null)}
            className="inline-flex items-center text-slate-700 hover:text-white hover:bg-slate-900 text-xs sm:text-sm font-bold transition-all bg-white/90 backdrop-blur-md border border-slate-200 rounded-full px-4 sm:px-5 py-2 shadow-2xs cursor-pointer"
          >
            <svg className="w-4 h-4 mr-1.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>ย้อนกลับ</span>
          </button>

          {canManageDirectory && (
            <ActionButtons
              onEdit={() => openEditProfile(selectedAlumni)}
              onDelete={() => deleteProfile(selectedAlumni.id, selectedAlumni.name)}
            />
          )}
        </div>

        <div className={`p-4 sm:p-6 md:p-10 mb-10 ${bentoGlass}`}>
          <div className="text-center mb-7 sm:mb-10 mt-2 sm:mt-4 relative">
            {!selectedAlumni.is_visible && (
              <div className="mb-3 inline-block bg-amber-100 text-amber-800 text-xs font-bold px-3.5 py-1 rounded-full border border-amber-200">
                ซ่อนทั้งโปรไฟล์จากผู้เข้าชมทั่วไป (เห็นเฉพาะแอดมิน)
              </div>
            )}

            {showEmploymentStatus && (
              <div>
                <span className="inline-block px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full border bg-purple-50 text-purple-700 border-purple-200 text-[11px] sm:text-xs font-black mb-3">
                  {selectedAlumni.employment_status === 'อื่นๆ' && selectedAlumni.employment_status_other
                    ? `อื่นๆ: ${selectedAlumni.employment_status_other}`
                    : selectedAlumni.employment_status}
                </span>
              </div>
            )}

            <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-purple-800 to-rose-600 mb-2">
              {showName ? selectedAlumni.name : 'ศิษย์เก่าวิศวกรรมชีวการแพทย์'}
              {showNickname ? ` (${selectedAlumni.nickname})` : ''}
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-slate-600 font-medium">
              {showPosition ? selectedAlumni.position : 'ศิษย์เก่า BME KMUTNB'}
              {showCompany ? ` • ${selectedAlumni.company}` : ''}
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 sm:gap-8 items-start">
            {/* คอลัมน์ซ้าย: รูปโปรไฟล์ + ข้อมูลพื้นฐาน & ช่องทางติดต่อ */}
            <div className="w-full lg:w-80 flex-shrink-0 space-y-5 sm:space-y-6">
              <div className="bg-white p-2 shadow-md rounded-2xl sm:rounded-[2rem] border border-slate-100 max-w-sm mx-auto lg:max-w-none">
                <img
                  src={
                    (showImage && formatImageUrl(selectedAlumni.image_url)) ||
                    'https://placehold.co/400x500?text=BME+Alumni'
                  }
                  alt={showName ? selectedAlumni.name : 'BME Alumni'}
                  className="w-full h-72 sm:h-80 object-cover rounded-xl sm:rounded-[1.6rem] bg-slate-100"
                />
              </div>

              <div className={`${subCard} p-5 sm:p-6`}>
                <h3 className="text-sm font-black text-slate-800 mb-4 flex items-center gap-2.5">
                  <span className="w-1.5 h-5 bg-gradient-to-b from-purple-600 to-indigo-400 rounded-full shrink-0" />
                  <span>ข้อมูลส่วนตัวและติดต่อ</span>
                </h3>
                <div className="space-y-3.5">
                  <div className="flex justify-between items-end border-b border-slate-200 pb-3 gap-2">
                    <div className="text-xs text-slate-500 font-medium">
                      ชื่อเล่น:
                      <br />
                      <span className="text-sm font-bold text-slate-800">
                        {showNickname ? selectedAlumni.nickname : '-'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 text-right font-medium shrink-0">
                      รุ่นที่เข้าศึกษา:
                      <br />
                      <span className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-rose-500">
                        {showGen ? formatGenerationBadge(selectedAlumni.generation) : 'BME'}
                      </span>
                    </div>
                  </div>

                  {showAge && (
                    <div className="border-b border-slate-200 pb-3">
                      <p className="text-xs text-slate-500 mb-0.5 font-medium">อายุ:</p>
                      <p className="text-sm font-bold text-slate-800">{selectedAlumni.age} ปี</p>
                    </div>
                  )}

                  {showProvince && (
                    <div className="border-b border-slate-200 pb-3">
                      <p className="text-xs text-slate-500 mb-0.5 font-medium">จังหวัดที่ปฏิบัติงาน:</p>
                      <p className="text-sm font-bold text-slate-800">📍 {selectedAlumni.province}</p>
                    </div>
                  )}

                  {showPhone && (
                    <div className="border-b border-slate-200 pb-3">
                      <p className="text-xs text-slate-500 mb-0.5 font-medium">เบอร์โทรศัพท์ที่ติดต่อได้:</p>
                      <a
                        href={`tel:${selectedAlumni.phone}`}
                        className="text-sm font-bold text-purple-700 hover:underline"
                      >
                        📞 {selectedAlumni.phone}
                      </a>
                    </div>
                  )}

                  {showEmail && (
                    <div className="border-b border-slate-200 pb-3">
                      <p className="text-xs text-slate-500 mb-0.5 font-medium">อีเมลที่ติดต่อได้:</p>
                      <a
                        href={`mailto:${selectedAlumni.email}`}
                        className="text-sm font-bold text-purple-700 hover:underline break-all"
                      >
                        ✉️ {selectedAlumni.email}
                      </a>
                    </div>
                  )}

                  {showOtherContact && (
                    <div>
                      <p className="text-xs text-slate-500 mb-0.5 font-medium">ช่องทางการติดต่ออื่นๆ:</p>
                      <p className="text-sm font-bold text-slate-800 break-words whitespace-pre-line">
                        🔗 {selectedAlumni.other_contact}
                      </p>
                    </div>
                  )}

                  {!showAge && !showProvince && !showPhone && !showEmail && !showOtherContact && (
                    <p className="text-xs text-slate-400">ไม่มีข้อมูลติดต่อเพิ่มเติมที่เปิดเผย</p>
                  )}
                </div>
              </div>
            </div>

            {/* คอลัมน์ขวา: รายละเอียดการทำงาน ลักษณะงาน ผลงานวิชาการ และคติการทำงาน */}
            <div className={`${subCard} flex-grow p-5 sm:p-8 md:p-10 w-full space-y-6`}>
              <div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {showGen && (
                    <span className="px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-xs font-bold text-purple-800">
                      รุ่น {formatGenerationBadge(selectedAlumni.generation)}
                    </span>
                  )}
                  {showAge && (
                    <span className="px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-600">
                      อายุ {selectedAlumni.age} ปี
                    </span>
                  )}
                  {showProvince && (
                    <span className="px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-600">
                      📍 {selectedAlumni.province}
                    </span>
                  )}
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1.5">
                  {showName ? selectedAlumni.name : 'ศิษย์เก่า BME KMUTNB'}
                  {showNickname ? ` (${selectedAlumni.nickname})` : ''}
                </h2>
                {showPosition && (
                  <p className="text-purple-700 font-bold text-base sm:text-lg">{selectedAlumni.position}</p>
                )}
              </div>

              {/* ข้อมูลองค์กรและสถานที่ทำงาน */}
              {(showEmploymentStatus || showCompany || showWorkAddress || showProvince) && (
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 space-y-3">
                  <h3 className="text-xs font-black uppercase tracking-wider text-purple-700">
                    ข้อมูลการทำงานปัจจุบัน
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
                    {showEmploymentStatus && (
                      <div>
                        <span className="text-xs text-slate-400 font-bold block">สถานะการทำงานปัจจุบัน</span>
                        <span className="font-bold text-slate-800">
                          {selectedAlumni.employment_status === 'อื่นๆ' && selectedAlumni.employment_status_other
                            ? `อื่นๆ: ${selectedAlumni.employment_status_other}`
                            : selectedAlumni.employment_status}
                        </span>
                      </div>
                    )}
                    {showCompany && (
                      <div>
                        <span className="text-xs text-slate-400 font-bold block">ชื่อองค์กร / บริษัทที่ทำงานอยู่ปัจจุบัน</span>
                        <span className="font-bold text-slate-800">{selectedAlumni.company}</span>
                      </div>
                    )}
                    {(showWorkAddress || showProvince) && (
                      <div className="sm:col-span-2">
                        <span className="text-xs text-slate-400 font-bold block">สถานที่ทำงาน</span>
                        <span className="font-bold text-slate-800">
                          {[showWorkAddress ? selectedAlumni.work_address : '', showProvince ? selectedAlumni.province : '']
                            .filter(Boolean)
                            .join(' ')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ลักษณะงาน */}
              {showJobNatures && profileJobNatures.length > 0 && (
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2.5">ลักษณะงาน</h3>
                  <div className="flex flex-wrap gap-2">
                    {profileJobNatures.map((nature, idx) => (
                      <span
                        key={idx}
                        className="px-3.5 py-1.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-800 text-xs sm:text-sm font-bold"
                      >
                        {nature === 'อื่นๆ' && selectedAlumni.job_nature_other
                          ? `อื่นๆ: ${selectedAlumni.job_nature_other}`
                          : nature}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* ช่องทางผลงานวิชาการ */}
              {showAcademicWorks && (
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-1.5">
                    ช่องทางผลงานวิชาการ
                  </h3>
                  <p className="text-sm font-semibold text-slate-800 whitespace-pre-line break-words">
                    {selectedAlumni.academic_works}
                  </p>
                </div>
              )}

              {/* คำอธิบายบุคคล หรือคติการทำงาน */}
              {showDescription && (
                <div className="border-l-4 border-rose-400 pl-4 sm:pl-6 py-3.5 sm:py-4 bg-gradient-to-r from-rose-50 to-purple-50/60 rounded-r-2xl">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-rose-500 mb-1">
                    คำอธิบายบุคคล / คติการทำงาน
                  </p>
                  <p className="text-slate-800 font-semibold text-sm sm:text-base whitespace-pre-line leading-relaxed">
                    {selectedAlumni.description}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
        {renderModals()}
      </div>
    </div>
  );

  // ---------------------------------------------------------------------------
  // ฟังก์ชันวาด Modals ฟอร์มทั้งหมด
  // ---------------------------------------------------------------------------
  function renderModals() {
    const modalTitles = {
      header: 'แก้ไขหัวข้อส่วนบน (Header)',
      about: 'แก้ไขข้อมูลศิษย์เก่าสาขาวิชา โลโก้ & แบบสำรวจ',
      chart: 'แก้ไขหัวข้อกราฟสัดส่วนสายอาชีพ',
      categories: 'ตั้งค่าหมวดหมู่สายอาชีพ (กราฟ Donut)'
    };

    const vf = profileForm.visible_fields || DEFAULT_VISIBLE_FIELDS;

    return (
      <AnimatePresence>
        {/* 1. Modal เพิ่ม/แก้ไข โปรไฟล์ศิษย์เก่า (ครบทุกช่องตาม Google Form + ติ๊กแสดง/ซ่อนทุกช่อง) */}
        {canManageDirectory && showProfileForm && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-2.5 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/70 backdrop-blur-md"
              onClick={() => setShowProfileForm(false)}
            />
            <motion.form
              onSubmit={saveProfile}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 bg-white w-full max-w-3xl max-h-[92vh] overflow-hidden rounded-2xl sm:rounded-[2rem] shadow-2xl flex flex-col"
            >
              <div className="p-4 sm:p-6 border-b bg-white z-10 flex justify-between items-center shrink-0">
                <div>
                  <h3 className="font-black text-base sm:text-xl text-slate-900">
                    {editingId ? 'แก้ไขข้อมูลศิษย์เก่า' : 'เพิ่มข้อมูลศิษย์เก่าใหม่'}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-500 font-medium mt-0.5">
                    สามารถติ๊กเลือกเปิด/ปิดการแสดงผลได้อิสระในแต่ละช่องข้อมูล
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowProfileForm(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer text-slate-500 font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 sm:p-6 space-y-4 flex-1 overflow-y-auto bg-slate-50/50">
                {/* ✅ แถบควบคุมหลัก: แสดงโปรไฟล์นี้ + ปุ่มลัดติ๊กทุกช่อง */}
                <div
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all space-y-3 ${
                    profileForm.is_visible
                      ? 'bg-emerald-50/80 border-emerald-200'
                      : 'bg-slate-100 border-slate-300'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="flex items-center gap-3 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={Boolean(profileForm.is_visible)}
                        onChange={(e) => setProfileForm((p) => ({ ...p, is_visible: e.target.checked }))}
                        className="w-5 h-5 accent-purple-600 rounded cursor-pointer shrink-0"
                      />
                      <div>
                        <span className="text-xs sm:text-sm font-black text-slate-900 block">
                          แสดงข้อมูลศิษย์เก่าคนนี้ในหน้าทำเนียบศิษย์เก่า
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium">
                          หากปิดไว้ รายชื่อนี้จะถูกซ่อนทั้งหมดจากผู้เข้าชมทั่วไป
                        </span>
                      </div>
                    </label>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setAllFieldsVisibility(true)}
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold cursor-pointer"
                      >
                        ✓ ติ๊กแสดงทุกช่อง
                      </button>
                      <button
                        type="button"
                        onClick={() => setAllFieldsVisibility(false)}
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-bold cursor-pointer"
                      >
                        ✕ ซ่อนทุกช่อง
                      </button>
                    </div>
                  </div>
                </div>

                {/* 1. ชื่อ-นามสกุล * */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200/90 space-y-2 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <label className={labelClass}>
                        ชื่อ-นามสกุล <span className="text-rose-600">*</span>
                      </label>
                      <p className="text-[11px] text-slate-400 font-medium">*กรุณาใส่คำนำหน้า แล้วตามด้วยชื่อ</p>
                    </div>
                    <FieldVisibilityCheckbox
                      checked={vf.name}
                      onChange={(val) => toggleFieldVisibility('name', val)}
                    />
                  </div>
                  <input
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                    className={inputClass}
                    placeholder="เช่น นายสมชาย ใจดี"
                  />
                </div>

                {/* 2. ชื่อเล่น * */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200/90 space-y-2 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className={labelClass}>
                      ชื่อเล่น <span className="text-rose-600">*</span>
                    </label>
                    <FieldVisibilityCheckbox
                      checked={vf.nickname}
                      onChange={(val) => toggleFieldVisibility('nickname', val)}
                    />
                  </div>
                  <input
                    required
                    value={profileForm.nickname}
                    onChange={(e) => setProfileForm((p) => ({ ...p, nickname: e.target.value }))}
                    className={inputClass}
                    placeholder="เช่น ชาย"
                  />
                </div>

                {/* 3. อายุ * และ 4. รุ่นสาขาวิชาที่เข้าศึกษา * */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white p-4 rounded-2xl border border-slate-200/90 space-y-2 shadow-2xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className={labelClass}>
                        อายุ <span className="text-rose-600">*</span>
                      </label>
                      <FieldVisibilityCheckbox
                        checked={vf.age}
                        onChange={(val) => toggleFieldVisibility('age', val)}
                      />
                    </div>
                    <input
                      type="number"
                      required
                      value={profileForm.age}
                      onChange={(e) => setProfileForm((p) => ({ ...p, age: e.target.value }))}
                      className={inputClass}
                      placeholder="เช่น 25"
                    />
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-slate-200/90 space-y-2 shadow-2xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <label className={labelClass}>
                          รุ่นสาขาวิชาที่เข้าศึกษา <span className="text-rose-600">*</span>
                        </label>
                        <p className="text-[11px] text-slate-400 font-medium">เช่น BME 01</p>
                      </div>
                      <FieldVisibilityCheckbox
                        checked={vf.generation}
                        onChange={(val) => toggleFieldVisibility('generation', val)}
                      />
                    </div>
                    <input
                      required
                      value={profileForm.generation}
                      onChange={(e) => setProfileForm((p) => ({ ...p, generation: e.target.value }))}
                      className={inputClass}
                      placeholder="เช่น BME 01"
                    />
                  </div>
                </div>

                {/* 5. เบอร์โทรศัพท์ที่ติดต่อได้ * และ 6. อีเมลที่ติดต่อได้ * */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white p-4 rounded-2xl border border-slate-200/90 space-y-2 shadow-2xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className={labelClass}>
                        เบอร์โทรศัพท์ที่ติดต่อได้ <span className="text-rose-600">*</span>
                      </label>
                      <FieldVisibilityCheckbox
                        checked={vf.phone}
                        onChange={(val) => toggleFieldVisibility('phone', val)}
                      />
                    </div>
                    <input
                      type="tel"
                      required
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                      className={inputClass}
                      placeholder="เช่น 081-234-5678"
                    />
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-slate-200/90 space-y-2 shadow-2xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className={labelClass}>
                        อีเมลที่ติดต่อได้ <span className="text-rose-600">*</span>
                      </label>
                      <FieldVisibilityCheckbox
                        checked={vf.email}
                        onChange={(val) => toggleFieldVisibility('email', val)}
                      />
                    </div>
                    <input
                      type="email"
                      required
                      value={profileForm.email}
                      onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                      className={inputClass}
                      placeholder="เช่น name@example.com"
                    />
                  </div>
                </div>

                {/* 7. ช่องทางการติดต่ออื่นๆ (ถ้ามี) */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200/90 space-y-2 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <label className={labelClass}>ช่องทางการติดต่ออื่น ๆ (ถ้ามี)</label>
                      <p className="text-[11px] text-slate-400 font-medium">เช่น Line ID, LinkedIn URL</p>
                    </div>
                    <FieldVisibilityCheckbox
                      checked={vf.other_contact}
                      onChange={(val) => toggleFieldVisibility('other_contact', val)}
                    />
                  </div>
                  <input
                    value={profileForm.other_contact}
                    onChange={(e) => setProfileForm((p) => ({ ...p, other_contact: e.target.value }))}
                    className={inputClass}
                    placeholder="เช่น Line ID: somchai_bme, LinkedIn: ..."
                  />
                </div>

                {/* 8. ช่องทางผลงานวิชาการ (ถ้ามี) */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200/90 space-y-2 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className={labelClass}>ช่องทางผลงานวิชาการ (ถ้ามี)</label>
                    <FieldVisibilityCheckbox
                      checked={vf.academic_works}
                      onChange={(val) => toggleFieldVisibility('academic_works', val)}
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={profileForm.academic_works}
                    onChange={(e) => setProfileForm((p) => ({ ...p, academic_works: e.target.value }))}
                    className={inputClass}
                    placeholder="ลิงก์ Google Scholar, ResearchGate, ORCID หรือรายละเอียดผลงานวิชาการ..."
                  />
                </div>

                {/* 9. สถานะการทำงานปัจจุบัน * */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200/90 space-y-2.5 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className={labelClass}>
                      สถานะการทำงานปัจจุบัน <span className="text-rose-600">*</span>
                    </label>
                    <FieldVisibilityCheckbox
                      checked={vf.employment_status}
                      onChange={(val) => toggleFieldVisibility('employment_status', val)}
                    />
                  </div>
                  <div className="space-y-2 pt-1">
                    {EMPLOYMENT_STATUS_OPTIONS.map((statusOption) => (
                      <label key={statusOption} className="flex items-center gap-2.5 cursor-pointer text-xs sm:text-sm text-slate-700 font-medium">
                        <input
                          type="radio"
                          name="employment_status"
                          value={statusOption}
                          checked={profileForm.employment_status === statusOption}
                          onChange={(e) =>
                            setProfileForm((p) => ({ ...p, employment_status: e.target.value }))
                          }
                          className="w-4 h-4 accent-purple-600 cursor-pointer shrink-0"
                        />
                        <span>{statusOption}</span>
                        {statusOption === 'อื่นๆ' && (
                          <input
                            type="text"
                            value={profileForm.employment_status_other || ''}
                            onChange={(e) =>
                              setProfileForm((p) => ({
                                ...p,
                                employment_status: 'อื่นๆ',
                                employment_status_other: e.target.value
                              }))
                            }
                            placeholder="โปรดระบุ..."
                            className="flex-1 ml-2 px-3 py-1.5 rounded-lg border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-purple-500"
                          />
                        )}
                      </label>
                    ))}
                  </div>
                </div>

                {/* 10. ชื่อองค์กร / บริษัทที่ทำงานอยู่ปัจจุบัน * */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200/90 space-y-2 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <label className={labelClass}>
                        ชื่อองค์กร / บริษัทที่ทำงานอยู่ปัจจุบัน <span className="text-rose-600">*</span>
                      </label>
                      <p className="text-[11px] text-slate-400 font-medium">หากว่างงาน ให้ใส่ "ว่างงาน"</p>
                    </div>
                    <FieldVisibilityCheckbox
                      checked={vf.company}
                      onChange={(val) => toggleFieldVisibility('company', val)}
                    />
                  </div>
                  <input
                    required
                    value={profileForm.company}
                    onChange={(e) => setProfileForm((p) => ({ ...p, company: e.target.value }))}
                    className={inputClass}
                    placeholder="เช่น โรงพยาบาล... หรือ บริษัท..."
                  />
                </div>

                {/* 11. สถานที่ทำงาน * (ตำบล/แขวง, อำเภอ/เขต + Dropdown จังหวัด) */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200/90 space-y-3 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <label className={labelClass}>
                        สถานที่ทำงาน <span className="text-rose-600">*</span>
                      </label>
                      <p className="text-[11px] text-slate-400 font-medium">
                        โปรดระบุเป็น ตำบล/แขวง, อำเภอ/เขต และเลือกจังหวัด เพื่อเก็บสถิติข้อมูลและแสดงบนแผนที่
                      </p>
                    </div>
                    <FieldVisibilityCheckbox
                      checked={vf.work_address}
                      onChange={(val) => toggleFieldVisibility('work_address', val)}
                    />
                  </div>
                  <input
                    required
                    value={profileForm.work_address}
                    onChange={(e) => setProfileForm((p) => ({ ...p, work_address: e.target.value }))}
                    className={inputClass}
                    placeholder="เช่น แขวงวงศ์สว่าง เขตบางซื่อ"
                  />

                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className={labelClass}>
                        จังหวัด (สำหรับแสดงจุดบนแผนที่) <span className="text-rose-600">*</span>
                      </label>
                      <FieldVisibilityCheckbox
                        checked={vf.province}
                        onChange={(val) => toggleFieldVisibility('province', val)}
                      />
                    </div>
                    <select
                      required
                      value={profileForm.province || ''}
                      onChange={(e) => setProfileForm((p) => ({ ...p, province: e.target.value }))}
                      className={`${inputClass} cursor-pointer`}
                    >
                      <option value="">-- เลือกจังหวัด --</option>
                      {THAI_PROVINCES.map((prov) => (
                        <option key={prov} value={prov}>
                          {prov}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 12. ลักษณะงาน * (สามารถเลือกได้มากกว่า 1 ข้อ) */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200/90 space-y-2.5 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <label className={labelClass}>
                        ลักษณะงาน <span className="text-rose-600">*</span>
                      </label>
                      <p className="text-[11px] text-slate-400 font-medium">สามารถเลือกได้มากกว่า 1 ข้อ</p>
                    </div>
                    <FieldVisibilityCheckbox
                      checked={vf.job_natures}
                      onChange={(val) => toggleFieldVisibility('job_natures', val)}
                    />
                  </div>
                  <div className="space-y-2 pt-1">
                    {JOB_NATURE_OPTIONS.map((natureOption) => {
                      const isChecked = (profileForm.job_natures || []).includes(natureOption);
                      return (
                        <label
                          key={natureOption}
                          className="flex items-center gap-2.5 cursor-pointer text-xs sm:text-sm text-slate-700 font-medium"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleJobNatureOption(natureOption)}
                            className="w-4 h-4 accent-purple-600 rounded cursor-pointer shrink-0"
                          />
                          <span>{natureOption}</span>
                          {natureOption === 'อื่นๆ' && (
                            <input
                              type="text"
                              value={profileForm.job_nature_other || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setProfileForm((p) => {
                                  const current = p.job_natures || [];
                                  const next = current.includes('อื่นๆ') ? current : [...current, 'อื่นๆ'];
                                  return { ...p, job_natures: next, job_nature_other: val };
                                });
                              }}
                              placeholder="โปรดระบุ..."
                              className="flex-1 ml-2 px-3 py-1.5 rounded-lg border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-purple-500"
                            />
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* 13. ตำแหน่งงานปัจจุบัน * */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200/90 space-y-2 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <label className={labelClass}>
                        ตำแหน่งงานปัจจุบัน <span className="text-rose-600">*</span>
                      </label>
                      <p className="text-[11px] text-slate-400 font-medium">
                        เช่น Engineer, Specialist, Product Manager หรือ หากว่างงาน ให้ใส่ ว่างงาน
                      </p>
                    </div>
                    <FieldVisibilityCheckbox
                      checked={vf.position}
                      onChange={(val) => toggleFieldVisibility('position', val)}
                    />
                  </div>
                  <input
                    required
                    value={profileForm.position}
                    onChange={(e) => setProfileForm((p) => ({ ...p, position: e.target.value }))}
                    className={inputClass}
                    placeholder="เช่น Clinical Engineer"
                  />
                </div>

                {/* 14. คำอธิบายบุคคล หรือคติการทำงาน (ถ้ามี) */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200/90 space-y-2 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className={labelClass}>คำอธิบายบุคคล หรือคติการทำงาน (ถ้ามี)</label>
                    <FieldVisibilityCheckbox
                      checked={vf.description}
                      onChange={(val) => toggleFieldVisibility('description', val)}
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={profileForm.description}
                    onChange={(e) => setProfileForm((p) => ({ ...p, description: e.target.value }))}
                    className={inputClass}
                    placeholder="พิมพ์คำอธิบายบุคคล ประสบการณ์ หรือคติการทำงาน..."
                  />
                </div>

                {/* 15. รูปบุคคล (ถ้ามี) */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs">
                  <ImageUploadField
                    label="รูปบุคคล (ถ้ามี) — รูปโปรไฟล์เพื่อแสดงในส่วนของข้อมูลศิษย์เก่า"
                    value={profileForm.image_url}
                    onChange={(val) => setProfileForm((p) => ({ ...p, image_url: val }))}
                    onUploadFile={(file) =>
                      handleImageUpload(file, 'profiles', (url) => setProfileForm((p) => ({ ...p, image_url: url })))
                    }
                    uploading={uploadingField === 'profiles'}
                    aspectClass="w-28 h-32"
                    visibilityToggle={
                      <FieldVisibilityCheckbox
                        checked={vf.image_url}
                        onChange={(val) => toggleFieldVisibility('image_url', val)}
                      />
                    }
                  />
                </div>

                {formError && (
                  <p className="text-rose-600 font-bold text-xs sm:text-sm bg-rose-50 p-3 rounded-xl border border-rose-200">
                    {formError}
                  </p>
                )}
              </div>

              <div className="p-4 sm:p-6 border-t bg-white flex justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowProfileForm(false)}
                  className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-slate-600 bg-slate-200/80 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting || Boolean(uploadingField)}
                  className="px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 shadow-md flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'กำลังบันทึก...' : editingId ? 'บันทึกการแก้ไข' : 'เพิ่มข้อมูล'}
                </button>
              </div>
            </motion.form>
          </div>
        )}

        {/* 2. Modal แก้ไขเฉพาะส่วน (Header / About / Chart / Categories) */}
        {canManageDirectory && activeSettingsSection && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/70 backdrop-blur-md"
              onClick={() => setActiveSettingsSection(null)}
            />
            <motion.form
              onSubmit={saveSettings}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 bg-white w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-2xl sm:rounded-[2rem] shadow-2xl flex flex-col"
            >
              <div className="p-4 sm:p-6 border-b bg-white z-10 flex justify-between items-center shrink-0">
                <h3 className="font-black text-base sm:text-xl text-slate-900">
                  {modalTitles[activeSettingsSection]}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveSettingsSection(null)}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer text-slate-500 font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 sm:p-6 space-y-5 flex-1 overflow-y-auto">
                {activeSettingsSection === 'header' && (
                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>หัวข้อหลัก (H1)</label>
                      <input
                        value={settingsForm.page_title || ''}
                        onChange={(e) => setSettingsForm((s) => ({ ...s, page_title: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>คำอธิบายย่อย</label>
                      <textarea
                        rows={2}
                        value={settingsForm.page_subtitle || ''}
                        onChange={(e) => setSettingsForm((s) => ({ ...s, page_subtitle: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}

                {activeSettingsSection === 'about' && (
                  <div className="space-y-5">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-4">
                      <h4 className="text-xs sm:text-sm font-black text-slate-800">1. ข้อมูลแนะนำและตราสัญลักษณ์</h4>
                      <div>
                        <label className={labelClass}>ข้อความบรรยายความเป็นมาศิษย์เก่าสาขาวิชา</label>
                        <textarea
                          rows={4}
                          value={settingsForm.about_description || ''}
                          onChange={(e) => setSettingsForm((s) => ({ ...s, about_description: e.target.value }))}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>หัวข้อส่วนตราสัญลักษณ์</label>
                        <input
                          value={settingsForm.logo_section_title || ''}
                          onChange={(e) => setSettingsForm((s) => ({ ...s, logo_section_title: e.target.value }))}
                          className={inputClass}
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <ImageUploadField
                          label="รูปโลโก้ที่ 1 (เว้นว่างใช้ค่าเริ่มต้น)"
                          value={settingsForm.logo_1_url || ''}
                          onChange={(val) => setSettingsForm((s) => ({ ...s, logo_1_url: val }))}
                          onUploadFile={(file) =>
                            handleImageUpload(file, 'logo1', (url) =>
                              setSettingsForm((s) => ({ ...s, logo_1_url: url }))
                            )
                          }
                          uploading={uploadingField === 'logo1'}
                          placeholder="URL หรืออัปโหลดไฟล์โลโก้ที่ 1"
                          aspectClass="w-32 h-24"
                        />
                        <ImageUploadField
                          label="รูปโลโก้ที่ 2 (เว้นว่างใช้ค่าเริ่มต้น)"
                          value={settingsForm.logo_2_url || ''}
                          onChange={(val) => setSettingsForm((s) => ({ ...s, logo_2_url: val }))}
                          onUploadFile={(file) =>
                            handleImageUpload(file, 'logo2', (url) =>
                              setSettingsForm((s) => ({ ...s, logo_2_url: url }))
                            )
                          }
                          uploading={uploadingField === 'logo2'}
                          placeholder="URL หรืออัปโหลดไฟล์โลโก้ที่ 2"
                          aspectClass="w-32 h-24"
                        />
                      </div>
                    </div>

                    <div className="bg-purple-50/50 p-4 rounded-2xl border border-purple-200/70 space-y-4">
                      <h4 className="text-xs sm:text-sm font-black text-purple-900">
                        2. ส่วนแบบสำรวจข้อมูลศิษย์เก่า (ท้ายการ์ด)
                      </h4>
                      <div>
                        <label className={labelClass}>หัวข้อแบบสำรวจ</label>
                        <input
                          value={settingsForm.survey_title || ''}
                          onChange={(e) => setSettingsForm((s) => ({ ...s, survey_title: e.target.value }))}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>คำเชิญชวน / รายละเอียดแบบสำรวจ</label>
                        <textarea
                          rows={3}
                          value={settingsForm.survey_description || ''}
                          onChange={(e) => setSettingsForm((s) => ({ ...s, survey_description: e.target.value }))}
                          className={inputClass}
                        />
                      </div>

                      <ImageUploadField
                        label="รูปกราฟิกประชาสัมพันธ์ (แนะนำขนาด 1080 × 1350 px สัดส่วน 4:5)"
                        value={settingsForm.survey_image_url || ''}
                        onChange={(val) => setSettingsForm((s) => ({ ...s, survey_image_url: val }))}
                        onUploadFile={(file) =>
                          handleImageUpload(file, 'survey', (url) =>
                            setSettingsForm((s) => ({ ...s, survey_image_url: url }))
                          )
                        }
                        uploading={uploadingField === 'survey'}
                        placeholder="อัปโหลดไฟล์จากเครื่อง หรือวางลิงก์รูปภาพ / Google Drive"
                        aspectClass="aspect-[4/5] w-36"
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className={labelClass}>ลิงก์แบบสำรวจ (Google Form / URL)</label>
                          <input
                            type="url"
                            value={settingsForm.survey_link || ''}
                            onChange={(e) => setSettingsForm((s) => ({ ...s, survey_link: e.target.value }))}
                            className={inputClass}
                            placeholder="https://forms.gle/..."
                          />
                        </div>
                        <div>
                          <label className={labelClass}>ข้อความบนปุ่มกด</label>
                          <input
                            value={settingsForm.survey_button_text || ''}
                            onChange={(e) => setSettingsForm((s) => ({ ...s, survey_button_text: e.target.value }))}
                            className={inputClass}
                            placeholder="เช่น ลงทะเบียนกรอกแบบสำรวจศิษย์เก่า"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeSettingsSection === 'chart' && (
                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>หัวข้อกราฟสัดส่วนสายอาชีพ</label>
                      <input
                        value={settingsForm.chart_title || ''}
                        onChange={(e) => setSettingsForm((s) => ({ ...s, chart_title: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>คำอธิบายใต้หัวข้อกราฟ</label>
                      <input
                        value={settingsForm.chart_subtitle || ''}
                        onChange={(e) => setSettingsForm((s) => ({ ...s, chart_subtitle: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}

                {activeSettingsSection === 'categories' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-500">
                        รายการหมวดหมู่ทั้งหมด ({formCategories.length} หมวดหมู่)
                      </span>
                      <button
                        type="button"
                        onClick={addCategory}
                        className="text-xs font-bold bg-slate-900 hover:bg-purple-800 text-white px-3 py-1.5 rounded-xl shadow-2xs transition-colors cursor-pointer"
                      >
                        + เพิ่มหมวดหมู่
                      </button>
                    </div>

                    <div className="space-y-3.5">
                      {formCategories.map((cat, idx) => (
                        <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 shadow-2xs relative">
                          <div className="flex justify-end mb-2">
                            <button
                              type="button"
                              onClick={() => removeCategory(idx)}
                              className="inline-flex items-center gap-1 text-xs font-bold text-rose-500 hover:text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                            >
                              <span>ลบ</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                              <label className="text-[11px] font-bold text-slate-500 mb-1 block">
                                ชื่อเต็ม (ใช้จับคู่ข้อมูล)
                              </label>
                              <input
                                value={cat.key}
                                onChange={(e) => handleCategoryChange(idx, 'key', e.target.value)}
                                className="w-full text-xs sm:text-sm px-3 py-2 border rounded-xl bg-white border-slate-200"
                              />
                            </div>
                            <div className="flex gap-2.5">
                              <div className="flex-1">
                                <label className="text-[11px] font-bold text-slate-500 mb-1 block">
                                  ป้ายในกราฟ (สั้น)
                                </label>
                                <input
                                  value={cat.shortLabel}
                                  onChange={(e) => handleCategoryChange(idx, 'shortLabel', e.target.value)}
                                  className="w-full text-xs sm:text-sm px-3 py-2 border rounded-xl bg-white border-slate-200"
                                />
                              </div>
                              <div className="w-24">
                                <label className="text-[11px] font-bold text-slate-500 mb-1 block">สี HSL</label>
                                <input
                                  value={cat.color}
                                  onChange={(e) => handleCategoryChange(idx, 'color', e.target.value)}
                                  className="w-full text-xs px-2 py-2 border rounded-xl bg-white border-slate-200 text-center"
                                  placeholder="hsl(0 0% 0%)"
                                />
                              </div>
                            </div>
                            <div className="sm:col-span-2">
                              <label className="text-[11px] font-bold text-slate-500 mb-1 block">คำอธิบายย่อย (EN)</label>
                              <input
                                value={cat.subLabel}
                                onChange={(e) => handleCategoryChange(idx, 'subLabel', e.target.value)}
                                className="w-full text-xs sm:text-sm px-3 py-2 border rounded-xl bg-white border-slate-200"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="text-[11px] font-bold text-slate-500 mb-1 block">
                                คลาส CSS ป้ายกำกับ (Tailwind)
                              </label>
                              <input
                                value={cat.chip}
                                onChange={(e) => handleCategoryChange(idx, 'chip', e.target.value)}
                                className="w-full text-xs px-3 py-2 border rounded-xl bg-white border-slate-200 font-mono"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {formError && <p className="text-rose-600 font-bold text-xs sm:text-sm text-center">{formError}</p>}
              </div>

              <div className="p-4 sm:p-6 border-t bg-slate-50/70 flex justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveSettingsSection(null)}
                  className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-slate-600 bg-slate-200/80 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting || Boolean(uploadingField)}
                  className="px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 transition-all cursor-pointer flex items-center gap-2 shadow-md disabled:opacity-50"
                >
                  {submitting ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    );
  }
}