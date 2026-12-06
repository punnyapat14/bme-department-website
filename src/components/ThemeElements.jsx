import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ==========================================
// 🎨 1. ชุดสีปกติ (Solid Colors) - 12 สี
// ==========================================
export const SOLID_THEMES = [
  { value: 'purple-solid', label: 'สีม่วง (Purple)', bg: 'bg-[#7E57C2]', text: 'text-purple-600', lightBg: 'bg-purple-50', border: 'border-purple-200' },
  { value: 'black-solid', label: 'สีดำ (Black)', bg: 'bg-[#212121]', text: 'text-slate-900', lightBg: 'bg-slate-100', border: 'border-slate-300' },
  { value: 'slate-solid', label: 'สีเทา (Slate)', bg: 'bg-[#64748B]', text: 'text-slate-600', lightBg: 'bg-slate-50', border: 'border-slate-200' },
  { value: 'white-solid', label: 'สีขาว (White)', bg: 'bg-[#F8FAFC]', text: 'text-slate-800', lightBg: 'bg-slate-50', border: 'border-slate-200' },
  { value: 'brown-solid', label: 'สีน้ำตาล (Brown)', bg: 'bg-[#795548]', text: 'text-amber-800', lightBg: 'bg-amber-50', border: 'border-amber-200' },
  { value: 'orange-solid', label: 'สีส้ม (Orange)', bg: 'bg-[#F57C00]', text: 'text-orange-600', lightBg: 'bg-orange-50', border: 'border-orange-200' },
  { value: 'yellow-solid', label: 'สีเหลือง (Yellow)', bg: 'bg-[#FBC02D]', text: 'text-yellow-600', lightBg: 'bg-yellow-50', border: 'border-yellow-200' },
  { value: 'pink-solid', label: 'สีชมพู (Pink)', bg: 'bg-[#EC407A]', text: 'text-pink-600', lightBg: 'bg-pink-50', border: 'border-pink-200' },
  { value: 'red-solid', label: 'สีแดง (Red)', bg: 'bg-[#E53935]', text: 'text-red-600', lightBg: 'bg-red-50', border: 'border-red-200' },
  { value: 'emerald-solid', label: 'สีเขียว (Green)', bg: 'bg-[#10B981]', text: 'text-emerald-600', lightBg: 'bg-emerald-50', border: 'border-emerald-200' },
  { value: 'cyan-solid', label: 'สีฟ้า (Cyan)', bg: 'bg-[#06B6D4]', text: 'text-cyan-600', lightBg: 'bg-cyan-50', border: 'border-cyan-200' },
  { value: 'blue-solid', label: 'สีน้ำเงิน (Blue)', bg: 'bg-[#3B82F6]', text: 'text-blue-600', lightBg: 'bg-blue-50', border: 'border-blue-200' }
];

// ==========================================
// 🌌 2. ชุดสีไล่ระดับ (Gradient Colors) - 12 สี
// ==========================================
export const GRADIENT_THEMES = [
  { 
    value: 'purple-gradient', 
    label: 'สีม่วงไล่ระดับ', 
    bg: 'bg-gradient-to-r from-purple-600 to-indigo-600', 
    text: 'text-purple-700', 
    lightBg: 'bg-purple-50', 
    border: 'border-purple-200' 
  },
  { 
    value: 'black-gradient', 
    label: 'สีดำไล่ระดับ', 
    bg: 'bg-[linear-gradient(to_right,#434343_0%,#000000_100%)]', 
    text: 'text-slate-900', 
    lightBg: 'bg-slate-100', 
    border: 'border-slate-300' 
  },
  { 
    value: 'slate-gradient', 
    label: 'สีเทาไล่ระดับ', 
    bg: 'bg-[linear-gradient(to_right,#8e9eab_0%,#eef2f3_100%)]', 
    text: 'text-slate-600', 
    lightBg: 'bg-slate-50', 
    border: 'border-slate-200' 
  },
  { 
    value: 'white-gradient', 
    label: 'สีขาวไล่ระดับ', 
    bg: 'bg-[linear-gradient(to_right,#ECE9E6_0%,#FFFFFF_51%,#ECE9E6_100%)] bg-[length:200%_auto] hover:bg-[position:right_center] transition-all duration-500', 
    text: 'text-slate-800', 
    lightBg: 'bg-slate-50', 
    border: 'border-slate-200' 
  },
  { 
    value: 'brown-gradient', 
    label: 'สีน้ำตาลไล่ระดับ', 
    bg: 'bg-[linear-gradient(to_right,#603813_0%,#b29f94_51%,#603813_100%)] bg-[length:200%_auto] hover:bg-[position:right_center] transition-all duration-500', 
    text: 'text-amber-800', 
    lightBg: 'bg-amber-50', 
    border: 'border-amber-200' 
  },
  { 
    value: 'orange-gradient', 
    label: 'สีส้มไล่ระดับ', 
    bg: 'bg-[linear-gradient(to_right,#f12711_0%,#f5af19_100%)]', 
    text: 'text-orange-600', 
    lightBg: 'bg-orange-50', 
    border: 'border-orange-200' 
  },
  { 
    value: 'yellow-gradient', 
    label: 'สีเหลืองไล่ระดับ', 
    bg: 'bg-[linear-gradient(to_right,#F09819_0%,#EDDE5D_51%,#F09819_100%)] bg-[length:200%_auto] hover:bg-[position:right_center] transition-all duration-500', 
    text: 'text-yellow-600', 
    lightBg: 'bg-yellow-50', 
    border: 'border-yellow-200' 
  },
  { 
    value: 'pink-gradient', 
    label: 'สีชมพูไล่ระดับ', 
    bg: 'bg-gradient-to-r from-rose-500 to-pink-600', 
    text: 'text-rose-700', 
    lightBg: 'bg-rose-50', 
    border: 'border-rose-200' 
  },
  { 
    value: 'red-gradient', 
    label: 'สีแดงไล่ระดับ', 
    bg: 'bg-[linear-gradient(to_right,#ED213A_0%,#93291E_100%)]', 
    text: 'text-red-600', 
    lightBg: 'bg-red-50', 
    border: 'border-red-200' 
  },
  { 
    value: 'emerald-gradient', 
    label: 'สีเขียวไล่ระดับ', 
    bg: 'bg-[linear-gradient(to_right,#11998e_0%,#38ef7d_100%)]', 
    text: 'text-emerald-600', 
    lightBg: 'bg-emerald-50', 
    border: 'border-emerald-200' 
  },
  { 
    value: 'cyan-gradient', 
    label: 'สีฟ้าไล่ระดับ', 
    bg: 'bg-[linear-gradient(to_right,#00B4DB_0%,#0083B0_100%)]', 
    text: 'text-cyan-600', 
    lightBg: 'bg-cyan-50', 
    border: 'border-cyan-200' 
  },
  { 
    value: 'blue-gradient', 
    label: 'สีน้ำเงินไล่ระดับ', 
    bg: 'bg-[linear-gradient(to_right,#4b6cb7_0%,#182848_51%,#4b6cb7_100%)] bg-[length:200%_auto] hover:bg-[position:right_center] transition-all duration-500', 
    text: 'text-blue-600', 
    lightBg: 'bg-blue-50', 
    border: 'border-blue-200' 
  }
];

// รวมสีทั้งหมดไว้ให้ Component ดึงไปใช้
export const ALL_THEMES = [...SOLID_THEMES, ...GRADIENT_THEMES];

// ==========================================
// 📌 3. ไอคอน (Icons) - อัปเดตเพิ่มไอคอนและจัดหมวดหมู่ใหม่
// ==========================================
export const ICON_CATEGORIES = [
  {
    category: 'ทั่วไป (General)',
    icons: [
      { value: 'house', label: 'บ้าน', iconClass: 'fa-solid fa-house' },
      { value: 'building', label: 'เมือง/ตึก', iconClass: 'fa-solid fa-city' },
      { value: 'folder-open', label: 'โฟลเดอร์', iconClass: 'fa-solid fa-folder-open' },
      { value: 'calendar', label: 'ปฏิทิน', iconClass: 'fa-solid fa-calendar' },
      { value: 'pen-to-square', label: 'แก้ไข', iconClass: 'fa-solid fa-pen-to-square' },
      { value: 'trash-can', label: 'ถังขยะ', iconClass: 'fa-solid fa-trash-can' },
      { value: 'image', label: 'รูปภาพ', iconClass: 'fa-solid fa-image' },
      { value: 'eye', label: 'ตา', iconClass: 'fa-solid fa-eye' },
      { value: 'eye-slash', label: 'ปิดตา', iconClass: 'fa-solid fa-eye-slash' },
      { value: 'check', label: 'ถูก', iconClass: 'fa-solid fa-check' },
      { value: 'xmark', label: 'ผิด', iconClass: 'fa-solid fa-xmark' },
      { value: 'square-check', label: 'ติ๊กถูก', iconClass: 'fa-solid fa-square-check' },
      { value: 'square-xmark', label: 'ติ๊กผิด', iconClass: 'fa-solid fa-square-xmark' },
      { value: 'thumbtack', label: 'หมุด', iconClass: 'fa-solid fa-thumbtack' },
      { value: 'fire', label: 'ไฟ', iconClass: 'fa-solid fa-fire' },
      { value: 'hourglass-start', label: 'นาฬิกาทราย', iconClass: 'fa-solid fa-hourglass-start' },
      { value: 'glasses', label: 'แว่นตา', iconClass: 'fa-solid fa-glasses' },
    ]
  },
  {
    category: 'ระบบและความปลอดภัย (System & Security)',
    icons: [
      { value: 'right-to-bracket', label: 'เข้า', iconClass: 'fa-solid fa-right-to-bracket' },
      { value: 'arrow-right-from-bracket', label: 'ออก', iconClass: 'fa-solid fa-arrow-right-from-bracket' },
      { value: 'lock', label: 'ล็อค', iconClass: 'fa-solid fa-lock' },
      { value: 'unlock', label: 'ปลดล็อค', iconClass: 'fa-solid fa-unlock' },
      { value: 'key', label: 'กุญแจ', iconClass: 'fa-solid fa-key' },
      { value: 'helmet-safety', label: 'หมวกนิรภัย', iconClass: 'fa-solid fa-helmet-safety' },
    ]
  },
  {
    category: 'เอกสารและข้อมูล (Document & Data)',
    icons: [
      { value: 'file', label: 'ไฟล์', iconClass: 'fa-solid fa-file' },
      { value: 'file-pdf', label: 'ไฟล์ PDF', iconClass: 'fa-solid fa-file-pdf' },
      { value: 'file-word', label: 'Word File', iconClass: 'fa-solid fa-file-word' },
      { value: 'file-excel', label: 'Excel File', iconClass: 'fa-solid fa-file-excel' },
      { value: 'clipboard', label: 'คลิปบอร์ด', iconClass: 'fa-solid fa-clipboard' },
      { value: 'paperclip', label: 'คลิปกระดาษ', iconClass: 'fa-solid fa-paperclip' },
      { value: 'print', label: 'ปริ้นเตอร์', iconClass: 'fa-solid fa-print' },
      { value: 'database', label: 'ฐานข้อมูล', iconClass: 'fa-solid fa-database' },
      { value: 'cloud', label: 'คลาวด์', iconClass: 'fa-solid fa-cloud' },
      { value: 'upload', label: 'อัพโหลด', iconClass: 'fa-solid fa-upload' },
      { value: 'download', label: 'ดาวน์โหลด', iconClass: 'fa-solid fa-download' },
    ]
  },
  {
    category: 'สถิติและกราฟ (Charts & Analytics)',
    icons: [
      { value: 'chart-bar', label: 'Chart Bar', iconClass: 'fa-solid fa-chart-bar' },
      { value: 'chart-column', label: 'Chart Column', iconClass: 'fa-solid fa-chart-column' },
      { value: 'chart-diagram', label: 'Chart Diagram', iconClass: 'fa-solid fa-chart-diagram' },
      { value: 'chart-gantt', label: 'Chart Gantt', iconClass: 'fa-solid fa-chart-gantt' },
      { value: 'chart-line', label: 'Chart Line', iconClass: 'fa-solid fa-chart-line' },
      { value: 'chart-pie', label: 'Chart Pie', iconClass: 'fa-solid fa-chart-pie' },
    ]
  },
  {
    category: 'ธุรกิจและการเงิน (Business & Finance)',
    icons: [
      { value: 'wallet', label: 'กระเป๋าตังค์', iconClass: 'fa-solid fa-wallet' },
      { value: 'money-bills', label: 'เงิน', iconClass: 'fa-solid fa-money-bills' },
      { value: 'receipt', label: 'ใบเสร็จ', iconClass: 'fa-solid fa-receipt' },
    ]
  },
  {
    category: 'เทคโนโลยีและสื่อ (Technology & Media)',
    icons: [
      { value: 'computer', label: 'คอมพิวเตอร์', iconClass: 'fa-solid fa-computer' },
      { value: 'keyboard', label: 'คีย์บอร์ด', iconClass: 'fa-solid fa-keyboard' },
      { value: 'headset', label: 'หูฟัง', iconClass: 'fa-solid fa-headset' },
      { value: 'video', label: 'วิดีโอ', iconClass: 'fa-solid fa-video' },
      { value: 'wifi', label: 'ไวไฟ', iconClass: 'fa-solid fa-wifi' },
      { value: 'qrcode', label: 'QR', iconClass: 'fa-solid fa-qrcode' },
      { value: 'robot', label: 'หุ่นยนต์', iconClass: 'fa-solid fa-robot' },
      { value: 'microchip', label: 'ไมโครชิพ', iconClass: 'fa-solid fa-microchip' },
      { value: 'gear', label: 'เฟือง', iconClass: 'fa-solid fa-gear' },
      { value: 'screwdriver-wrench', label: 'ซ่อมแซม', iconClass: 'fa-solid fa-screwdriver-wrench' },
      { value: 'code', label: 'โค้ด', iconClass: 'fa-solid fa-code' },
      { value: 'lightbulb', label: 'หลอดไฟ', iconClass: 'fa-solid fa-lightbulb' },
    ]
  },
  {
    category: 'ยานพาหนะและการเดินทาง (Vehicles & Travel)',
    icons: [
      { value: 'car-rear', label: 'รถยนต์', iconClass: 'fa-solid fa-car-rear' },
      { value: 'motorcycle', label: 'มอเตอร์ไซค์', iconClass: 'fa-solid fa-motorcycle' },
      { value: 'bicycle', label: 'จักรยาน', iconClass: 'fa-solid fa-bicycle' },
      { value: 'train', label: 'รถไฟ', iconClass: 'fa-solid fa-train' },
      { value: 'train-tram', label: 'รถไฟฟ้า', iconClass: 'fa-solid fa-train-tram' },
      { value: 'plane', label: 'เครื่องบิน', iconClass: 'fa-solid fa-plane' },
      { value: 'plane-departure', label: 'สนามบิน', iconClass: 'fa-solid fa-plane-departure' },
      { value: 'ferry', label: 'เรือ', iconClass: 'fa-solid fa-ferry' },
      { value: 'compass', label: 'เข็มทิศ', iconClass: 'fa-solid fa-compass' },
      { value: 'earth-americas', label: 'โลก (ทวีป)', iconClass: 'fa-solid fa-earth-americas' },
    ]
  },
  {
    category: 'การแพทย์และวิทย์ (Medical & Science)',
    icons: [
      { value: 'hospital', label: 'โรงพยาบาล', iconClass: 'fa-solid fa-hospital' },
      { value: 'heart', label: 'หัวใจ', iconClass: 'fa-solid fa-heart' },
      { value: 'heart-pulse', label: 'คลื่นหัวใจ', iconClass: 'fa-solid fa-heart-pulse' },
      { value: 'pills', label: 'ยา', iconClass: 'fa-solid fa-pills' },
      { value: 'dna', label: 'DNA', iconClass: 'fa-solid fa-dna' },
      { value: 'bacterium', label: 'แบคทีเรีย', iconClass: 'fa-solid fa-bacterium' },
      { value: 'virus-covid', label: 'ไวรัส', iconClass: 'fa-solid fa-virus-covid' },
      { value: 'flask', label: 'หลอดทดลอง', iconClass: 'fa-solid fa-flask' },
      { value: 'microscope', label: 'Microscope', iconClass: 'fa-solid fa-microscope' },
      { value: 'brain', label: 'สมอง', iconClass: 'fa-solid fa-brain' },
    ]
  },
  {
    category: 'การศึกษาและเครื่องมือ (Education & Tools)',
    icons: [
      { value: 'school-flag', label: 'โรงเรียน', iconClass: 'fa-solid fa-school-flag' },
      { value: 'book', label: 'หนังสือ', iconClass: 'fa-solid fa-book' },
      { value: 'pencil', label: 'ดินสอ', iconClass: 'fa-solid fa-pencil' },
      { value: 'marker', label: 'ปากกา', iconClass: 'fa-solid fa-marker' },
      { value: 'eraser', label: 'ยางลบ', iconClass: 'fa-solid fa-eraser' },
      { value: 'compass-drafting', label: 'วงเวียน', iconClass: 'fa-solid fa-compass-drafting' },
      { value: 'newspaper', label: 'ข่าวสาร', iconClass: 'fa-solid fa-newspaper' },
      { value: 'graduation-cap', label: 'ปริญญา', iconClass: 'fa-solid fa-graduation-cap' },
      { value: 'user-graduate', label: 'บัณฑิต', iconClass: 'fa-solid fa-user-graduate' },
      { value: 'award', label: 'ถ้วยรางวัล', iconClass: 'fa-solid fa-award' },
      { value: 'medal', label: 'เหรียญรางวัล', iconClass: 'fa-solid fa-medal' },
      { value: 'hands-clapping', label: 'ปรบมือ', iconClass: 'fa-solid fa-hands-clapping' },
    ]
  },
  {
    category: 'เกมและสันทนาการ (Gaming & Recreation)',
    icons: [
      { value: 'gamepad', label: 'เกม', iconClass: 'fa-solid fa-gamepad' },
      { value: 'dice', label: 'ลูกเต๋า', iconClass: 'fa-solid fa-dice' },
      { value: 'puzzle-piece', label: 'จิ๊กซอว์', iconClass: 'fa-solid fa-puzzle-piece' },
      { value: 'chess', label: 'หมากรุก', iconClass: 'fa-solid fa-chess' },
    ]
  },
  {
    category: 'บุคคลและการติดต่อ (People & Contact)',
    icons: [
      { value: 'users', label: 'ผู้ใช้', iconClass: 'fa-solid fa-users' },
      { value: 'handshake', label: 'จับมือ', iconClass: 'fa-solid fa-handshake' },
      { value: 'address-book', label: 'สมุดชื่อ', iconClass: 'fa-solid fa-address-book' },
      { value: 'address-card', label: 'นามบัตร', iconClass: 'fa-solid fa-address-card' },
      { value: 'phone', label: 'โทรศัพท์', iconClass: 'fa-solid fa-phone' },
      { value: 'comments', label: 'แชท', iconClass: 'fa-solid fa-comments' },
      { value: 'link', label: 'ลิงก์', iconClass: 'fa-solid fa-link' },
      { value: 'location-dot', label: 'โลเคชัน', iconClass: 'fa-solid fa-location-dot' },
      { value: 'globe', label: 'ลูกโลก', iconClass: 'fa-solid fa-globe' },
    ]
  }
];
export const AVAILABLE_ICONS = ICON_CATEGORIES.flatMap(cat => cat.icons);

export const getIconSvg = (iconName, className = "") => {
  const foundIcon = AVAILABLE_ICONS.find(i => i.value === iconName) || AVAILABLE_ICONS.find(i => i.value === 'clipboard');
  let finalClass = className;
  
  // ลบคลาสที่กำหนดขนาดออก เพื่อให้เราคุมขนาด font-size ได้เอง
  const cleanSizeClass = className.replace(/\b(w-\S+|h-\S+)\b/g, "").trim();

  if (className.includes("w-8") || className.includes("w-7")) {
    finalClass = `${cleanSizeClass} text-3xl`;
  } else if (className.includes("w-5") || className.includes("w-4")) {
    finalClass = `${cleanSizeClass} text-lg`;
  } else {
    finalClass = `${cleanSizeClass} text-xl`; 
  }

  return (
    <span className={`flex items-center justify-center ${finalClass}`}>
      <i className={`${foundIcon.iconClass} fa-fw`}></i>
    </span>
  );
};

// ==========================================
// 📌 4. Component: ตัวเลือกสี (ThemeSelector)
// ==========================================
export const ThemeSelector = ({ selectedTheme, onSelect }) => {
  return (
    <div className="space-y-6">
      {/* สีปกติ */}
      <div>
        <h3 className="text-xs font-semibold text-slate-500 mb-2">สีพื้น (Solid Colors)</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {SOLID_THEMES.map((theme) => (
            <button
              key={theme.value}
              type="button"
              onClick={() => onSelect(theme.value)}
              className={`flex items-center gap-2 p-2 rounded-lg border transition-all ${
                selectedTheme === theme.value 
                  ? 'border-blue-500 bg-blue-50 shadow-sm ring-1 ring-blue-500' 
                  : 'border-slate-200 hover:bg-slate-50 bg-white'
              }`}
            >
              <div className={`w-5 h-5 rounded-full shadow-sm border border-black/10 ${theme.bg}`} />
              <span className="text-[11px] font-medium text-slate-700 truncate">{theme.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* สีไล่ระดับ */}
      <div>
        <h3 className="text-xs font-semibold text-slate-500 mb-2">สีไล่ระดับ (Gradients)</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {GRADIENT_THEMES.map((theme) => (
            <button
              key={theme.value}
              type="button"
              onClick={() => onSelect(theme.value)}
              className={`flex items-center gap-2 p-2 rounded-lg border transition-all ${
                selectedTheme === theme.value 
                  ? 'border-blue-500 bg-blue-50 shadow-sm ring-1 ring-blue-500' 
                  : 'border-slate-200 hover:bg-slate-50 bg-white'
              }`}
            >
              <div className={`w-5 h-5 rounded-full shadow-sm border border-black/10 ${theme.bg}`} />
              <span className="text-[11px] font-medium text-slate-700 truncate">{theme.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 📌 5. Component: ตัวเลือกไอคอน (IconSelector) - อัปเดตให้รองรับหมวดหมู่
// ==========================================
export const IconSelector = ({ selectedIcon, onSelect }) => {
  return (
    <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-inner max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300">
      <div className="space-y-6">
        {ICON_CATEGORIES.map((categoryGroup, index) => (
          <div key={index}>
            {/* หัวข้อหมวดหมู่ */}
            <h3 className="text-xs font-semibold text-slate-500 mb-3 px-1 border-b border-slate-100 pb-1">
              {categoryGroup.category}
            </h3>
            
            {/* รายการไอคอนในหมวดหมู่นั้น */}
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {categoryGroup.icons.map((icon) => (
                <button
                  key={icon.value}
                  type="button"
                  onClick={() => onSelect(icon.value)}
                  className={`flex flex-col items-center justify-center p-2 gap-1 rounded-lg border transition-all ${
                    selectedIcon === icon.value 
                      ? 'border-blue-500 bg-blue-50 text-blue-600 shadow-sm ring-1 ring-blue-500' 
                      : 'border-slate-100 bg-white text-slate-500 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700'
                  }`}
                >
                  <i className={`${icon.iconClass} text-lg mb-1`}></i>
                  <span className="text-[9px] font-medium text-center leading-tight">
                    {icon.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};


// ==========================================
// 📌 Components เดิมที่เหลือ (Background, Banner, Loader, Scroll)
// ==========================================
export const AuroraBackground = () => (
  <div className="fixed inset-0 z-0 bg-[#fdfcff] overflow-hidden pointer-events-none">
    <style>{`
      .aurora-effect {
        --aurora-white: #ffffff;
        --aurora-transparent: rgba(255,255,255,0);
        --aurora-c1: #c084fc; 
        --aurora-c2: #fb7185; 
        --aurora-c3: #818cf8; 
        --aurora-c4: #f472b6; 
        --aurora-c5: #a78bfa; 
        --light-gradient: repeating-linear-gradient(100deg, var(--aurora-white) 0%, var(--aurora-white) 7%, var(--aurora-transparent) 10%, var(--aurora-transparent) 12%, var(--aurora-white) 16%);
        --aurora-bg: repeating-linear-gradient(100deg, var(--aurora-c1) 10%, var(--aurora-c2) 15%, var(--aurora-c3) 20%, var(--aurora-c4) 25%, var(--aurora-c5) 30%);
        background-image: var(--light-gradient), var(--aurora-bg);
        background-size: 300% 200%;
        background-position: 50% 50%, 50% 50%;
        filter: blur(14px); 
      }
    `}</style>
    <motion.div animate={{ x: ["0%", "2%", "-2%", "0%"], y: ["0%", "-2%", "2%", "0%"] }} transition={{ duration: 15, repeat: Infinity, ease: "linear" }} className="absolute -top-[10%] -left-[10%] w-[300px] h-[300px] md:w-[50vw] md:h-[50vw] rounded-full bg-purple-300/15 blur-[80px] md:blur-[100px]" />
    <motion.div animate={{ x: ["0%", "-2%", "2%", "0%"], y: ["0%", "2%", "-2%", "0%"] }} transition={{ duration: 18, repeat: Infinity, ease: "linear" }} className="absolute -bottom-[10%] -right-[10%] w-[300px] h-[300px] md:w-[50vw] md:h-[50vw] rounded-full bg-rose-200/15 blur-[80px] md:blur-[100px]" />
  </div>
);

export const SectionBanner = ({ text }) => {
  const bgColor = "bg-[#bba8ff]"; 
  const cloudStyle = `${bgColor} rounded-full absolute shadow-[inset_6px_6px_25px_rgba(255,255,255,0.6),_0px_5px_15px_rgba(0,0,0,0.05)] pointer-events-none`;
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} whileHover={{ scale: 1.015, y: -2 }} transition={{ duration: 0.4 }}
      className={`relative w-fit max-w-full mx-auto mb-8 md:mb-12 min-h-[4.5rem] sm:min-h-[5rem] md:min-h-[6rem] py-3 px-10 md:px-16 rounded-[1.25rem] md:rounded-[2rem] overflow-hidden flex items-center justify-center cursor-default ${bgColor} shadow-[0_8px_30px_rgba(0,0,0,0.08),inset_0_1px_1px_rgba(255,255,255,0.8)] group`}
    >
      <div className={`-bottom-10 -left-6 w-24 h-24 sm:w-28 sm:h-28 md:w-36 md:h-36 ${cloudStyle}`} />
      <div className={`-bottom-16 left-[12%] sm:left-[15%] w-40 h-40 sm:w-48 sm:h-48 md:w-64 md:h-64 ${cloudStyle}`} />
      <div className={`-bottom-20 right-[12%] sm:right-[15%] w-44 h-44 sm:w-56 sm:h-56 md:w-72 md:h-72 ${cloudStyle}`} />
      <div className={`-bottom-12 -right-8 w-28 h-28 sm:w-32 sm:h-32 md:w-40 md:h-40 ${cloudStyle}`} />
      <div className={`-top-12 left-[40%] sm:left-[45%] w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 ${cloudStyle} opacity-60`} />
      <motion.div animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }} transition={{ duration: 10, ease: "linear", repeat: Infinity }} className="absolute inset-0 mix-blend-overlay opacity-60 pointer-events-none" style={{ backgroundImage: "linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,107,254,0.4) 25%, rgba(0,249,248,0.3) 50%, rgba(255,255,255,0.8) 75%, rgba(255,255,255,0) 100%)", backgroundSize: "200% 200%" }} />
      <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-white/60 to-transparent rounded-t-[1.25rem] md:rounded-t-[2rem] pointer-events-none" />
      <h2 className="relative z-10 text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#2d1b69] drop-shadow-[0_2px_4px_rgba(255,255,255,0.7)] text-center leading-snug break-words">{text}</h2>
      <motion.div animate={{ left: ["-100%", "200%", "200%"] }} transition={{ duration: 3.5, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.5 }} className="absolute top-0 w-[40%] h-full bg-gradient-to-r from-transparent via-white/70 to-transparent skew-x-12 z-20 pointer-events-none" />
    </motion.div>
  );
};

export const ScrollToTopButton = () => {
  const [isVisible, setIsVisible] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const toggleVisibility = () => setIsVisible(window.scrollY > 300);
    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);
  const scrollToTop = () => { if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" }); };
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button initial={{ opacity: 0, scale: 0.5, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.5, y: 20 }} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={scrollToTop} className="fixed bottom-6 right-6 md:bottom-10 md:right-10 z-[100] w-12 h-12 md:w-14 md:h-14 rounded-full bg-slate-900/90 hover:bg-purple-700 text-white shadow-xl flex items-center justify-center backdrop-blur-md border border-white/20 transition-colors cursor-pointer group" aria-label="Scroll to top">
          <svg className="w-5 h-5 md:w-6 md:h-6 group-hover:-translate-y-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 15l7-7 7 7" /></svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
};

export const CloudLoader = () => {
  return (
    <div className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-[#fdfcff]/90 backdrop-blur-sm">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-500"></div>
      <p className="mt-6 text-sm font-bold text-purple-600 tracking-wide animate-pulse">กำลังโหลดข้อมูล...</p>
    </div>
  );
};