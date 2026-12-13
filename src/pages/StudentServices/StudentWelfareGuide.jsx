import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { AuroraBackground, SectionBanner } from '../../components/ThemeElements';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabaseClient';

import StudentCardImg from '../../assets/StudentCard.png';
import BookBankImg from '../../assets/BookBank.png';

// ==========================================
// 📌 Component: ระบบ Fade-in เวลาเลื่อนจอ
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

// ==========================================
// 📌 ปุ่มแก้ไข / ลบ บนการ์ดย่อย (มาตรฐานเดียวกับหน้าอื่น)
// ==========================================
const ActionButtons = ({ onEdit, onDelete, positionClass = 'top-3.5 right-3.5' }) => (
  <div className={`absolute ${positionClass} flex items-center gap-1.5 z-30`}>
    {onEdit && (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onEdit();
        }}
        title="แก้ไขข้อมูล"
        className="w-8 h-8 flex items-center justify-center bg-slate-800/85 hover:bg-slate-900 backdrop-blur-md text-white rounded-xl shadow-md transition-all active:scale-95 ring-2 ring-white/90"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
        className="w-8 h-8 flex items-center justify-center bg-rose-500/90 hover:bg-rose-600 backdrop-blur-md text-white rounded-xl shadow-md transition-all active:scale-95 ring-2 ring-white/90"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

// ==========================================
// 📌 แถบเครื่องมือแอดมินประจำหมวดหมู่
// ==========================================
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

const formatImageUrl = (url) => {
  if (!url) return '';
  const trimmed = String(url).trim();
  const driveMatch =
    trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/) ||
    trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);

  if (driveMatch && driveMatch[1]) {
    return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1000`;
  }
  return trimmed;
};

// ==========================================
// 📌 ข้อมูลตั้งต้นทั้งหมด (จะบันทึกลงตาราง Supabase เมื่อแก้ไข)
// ==========================================
const DEFAULT_CONTENT = {
  title: 'สวัสดิการและคู่มือนักศึกษา',
  subtitle: 'สาขาวิชาวิศวกรรมชีวการแพทย์',
  description:
    'ภาควิชาฟิสิกส์อุตสาหกรรมและอุปกรณ์การแพทย์ คณะวิทยาศาสตร์ประยุกต์ มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ',
  manualPdfUrl: 'https://acdserv.kmutnb.ac.th/home',

  banners: {
    sec_cards: { title: 'บัตรนักศึกษาและบัญชีธนาคาร', subtitle: '' },
    sec_health: { title: 'สุขภาพและประกันภัย', subtitle: '' },
    sec_dorm: { title: 'ที่พักนักศึกษาและสวัสดิการหอพัก', subtitle: '' },
    sec_scholarship: { title: 'ทุนการศึกษาและกองทุนกู้ยืมเพื่อการศึกษา', subtitle: '' },
    sec_contacts: {
      title: 'ช่องทางการติดต่อภายใน มจพ.',
      subtitle: 'โทรศัพท์กลางมหาวิทยาลัย: 0 2555 2000 แล้วกดหมายเลขต่อภายในของแต่ละหน่วยงาน',
    },
    sec_grades: { title: 'การคิดค่าเฉลี่ยและความหมายสัญลักษณ์ผลการเรียน', subtitle: '' },
    sec_leave: { title: 'การขอลาและการกลับเข้าสู่การศึกษา', subtitle: '' },
    sec_rules: { title: 'ข้อควรรู้สำคัญและการจำแนกสภาพนักศึกษา', subtitle: '' },
    sec_honors: { title: 'หลักเกณฑ์การได้เกียรตินิยม และเกียรติและศักดิ์', subtitle: '' },
    sec_basegpa: { title: 'เกรดเฉลี่ยพื้นฐานและเงื่อนไขการพ้นสภาพ', subtitle: '' },
    sec_tuition: { title: 'ค่าบำรุงการศึกษาหลักสูตรปริญญาตรี', subtitle: '' },
    sec_docs: { title: 'ค่าธรรมเนียมและระยะเวลารอรับเอกสารการศึกษา', subtitle: '' },
    sec_dress: { title: 'ระเบียบการแต่งกายและเครื่องแบบนักศึกษา', subtitle: '' },
  },

  idCards: [
    {
      id: 'student-card',
      title: 'บัตรประจำตัวนักศึกษา มจพ. (KMUTNB Student ID Card)',
      description:
        'ใช้สำหรับยืนยันตัวตนเข้าห้องสอบ ยืม-คืนหนังสือสำนักหอสมุดกลาง เข้า-ออกอาคารปฏิบัติการ และเชื่อมโยงเป็นบัตรเดบิต/ATM ร่วมกับบัญชีธนาคารกรุงไทยของนักศึกษา',
      image_url: '',
      fallbackAsset: 'studentCard',
    },
    {
      id: 'book-bank',
      title: 'สมุดบัญชีเงินฝากธนาคารสำหรับนักศึกษา',
      description:
        'ใช้สำหรับรองรับการโอนเงินคืนค่าลงทะเบียนเรียน เงินทุนอุดหนุนการศึกษา เงินค่าครองชีพกองทุน กยศ./กรอ. และค่าตอบแทนผู้ช่วยสอนหรือผู้ช่วยวิจัย (TA/RA)',
      image_url: '',
      fallbackAsset: 'bookBank',
    },
  ],

  insuranceCard: {
    title: 'สวัสดิการประกันอุบัติเหตุกลุ่มสำหรับนักศึกษา มจพ.',
    description:
      'นักศึกษาที่ขึ้นทะเบียนและชำระค่าบำรุงการศึกษาจะได้รับความคุ้มครองประกันอุบัติเหตุตลอด 24 ชั่วโมง ทั่วโลก สามารถติดต่อยื่นเอกสารเบิกค่ารักษาพยาบาลได้ที่กลุ่มงานสวัสดิการนักศึกษา ชั้น 4 อาคาร 40 ปี มจพ.',
    note:
      'เอกสารที่ใช้เบิก: 1) ใบรับรองแพทย์ตัวจริง (ระบุสาเหตุการเกิดอุบัติเหตุ) 2) ใบเสร็จรับเงินต้นฉบับ 3) สำเนาบัตรประจำตัวนักศึกษาและบัตรประชาชน 4) สำเนาหน้าสมุดบัญชีธนาคารของนักศึกษา',
    image_url: '',
  },

  counselingCard: {
    title: 'สายด่วนใกล้ใจ & ให้คำปรึกษาเชิงจิตวิทยา มจพ.',
    description:
      'บริการปรึกษาปัญหาสุขภาพจิต ความเครียดจากการเรียน บุคลิกภาพ การวางแผนอาชีพ รวมถึงบริการห้องอ่านหนังสือ ห้องติวสอบ และยืมอุปกรณ์จัดกิจกรรม ณ อาคาร 40 ปี มจพ. ชั้น 1 และชั้น 8',
    hotlineLabel: 'สายด่วนใกล้ใจ มจพ.',
    hotlineNumber: '0 2555 2197',
    extLabel: 'ศูนย์บริการนักศึกษา',
    extNumber: '0 2555 2000 ต่อ 1314, 1131',
  },

  clinicCard: {
    title: 'คลินิก มจพ. (สถานพยาบาลมหาวิทยาลัย)',
    description:
      'ให้บริการตรวจรักษาโรคเบื้องต้น การปฐมพยาบาล จ่ายยาตามอาการ และให้คำแนะนำด้านสุขภาพแก่นักศึกษาและบุคลากร โดยไม่เสียค่าใช้จ่ายตามสิทธิสวัสดิการนักศึกษา ตั้งอยู่บริเวณอาคาร 40 ปี มจพ.',
    linkText: 'เข้าสู่เว็บไซต์สถานพยาบาล / คลินิก มจพ.',
    linkUrl: 'https://sa.op.kmutnb.ac.th/healthcenter/',
    image_url: '',
  },

  dormCard: {
    title: 'ศูนย์ที่พักเพื่อการเรียนรู้และสันทนาการ มจพ. (หอพักมหาวิทยาลัย)',
    description:
      'ให้บริการที่พักอาศัยสำหรับนักศึกษาภายในมหาวิทยาลัย บรรยากาศปลอดภัย สะดวกต่อการเดินทางไปเรียน พร้อมสิ่งอำนวยความสะดวก พื้นที่อ่านหนังสือ และพื้นที่สันทนาการครบครัน สามารถติดตามประกาศรับสมัครหอพัก ระเบียบการเข้าพัก และอัตราค่าธรรมเนียมได้ทางเว็บไซต์ของศูนย์ที่พักฯ',
    linkText: 'เข้าสู่เว็บไซต์ศูนย์ที่พักฯ (หอพัก มจพ.)',
    linkUrl: 'https://www.dorm.kmutnb.ac.th/index',
    image_url: '',
  },

  scholarships: [
    {
      id: 'sch-faculty',
      title: 'ทุนการศึกษาระดับคณะ',
      description: 'ประกาศทุนอุดหนุนการศึกษาและทุนเฉพาะของคณะวิทยาศาสตร์ประยุกต์ มจพ.',
      linkText: 'คลิกดูรายละเอียดทุนระดับคณะ',
      url: 'http://sci.kmutnb.ac.th/content/section/10/1/%E0%B8%97%E0%B8%B8%E0%B8%99%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%A8%E0%B8%B6%E0%B8%81%E0%B8%A9%E0%B8%B2',
      theme: 'amber',
    },
    {
      id: 'sch-univ',
      title: 'ทุนการศึกษาระดับมหาวิทยาลัย',
      description: 'ทุนอุดหนุนการศึกษา ทุนขาดแคลนทุนทรัพย์ และทุนจากหน่วยงานภายนอก (กองกิจการนักศึกษา)',
      linkText: 'คลิกดูรายละเอียดทุนระดับมหาวิทยาลัย',
      url: 'https://sa.op.kmutnb.ac.th/scholarship/',
      theme: 'purple',
    },
    {
      id: 'sch-loan',
      title: 'กองทุนเงินให้กู้ยืมเพื่อการศึกษา (กยศ./กรอ.)',
      description: 'ระบบนัดหมายส่งเอกสารยืนยันการกู้ยืมและติดตามข่าวสารกองทุน กยศ./กรอ. มจพ.',
      linkText: 'คลิกเข้าสู่เว็บไซต์ กยศ. มจพ.',
      url: 'https://sa.op.kmutnb.ac.th/studentloan/',
      theme: 'indigo',
    },
  ],

  contacts: [
    {
      id: 'ct-reg',
      name: 'กลุ่มงานทะเบียนและสถิตินักศึกษา',
      sub: 'กองบริการการศึกษา • ชั้น 2 อาคาร TGGS',
      phone: '0 2555 2000 ต่อ 1628–1635',
      hours: 'จ.-ศ. 08.00–18.00 น. | ส. 09.00–16.00 น. (พัก 12.00–13.00 น.)',
      detail: 'ขึ้นทะเบียนนักศึกษา ลงทะเบียน/เพิ่ม-ถอน ออก Transcript และหนังสือรับรอง (คณะวิทยาศาสตร์ประยุกต์ ต่อ 1628–1635)',
      theme: 'purple',
    },
    {
      id: 'ct-welfare',
      name: 'กลุ่มงานสวัสดิการนักศึกษา (ทุน & กยศ./กรอ.)',
      sub: 'กองกิจการนักศึกษา • ชั้น 4 อาคาร 40 ปี มจพ.',
      phone: '0 2555 2000 ต่อ 1150, 1161',
      hours: 'จ.-ศ. 08.30–16.30 น.',
      detail: 'ทุนอุดหนุนการศึกษา ทุนภายนอก กองทุน กยศ./กรอ. และยื่นเบิกสินไหมประกันอุบัติเหตุนักศึกษา',
      theme: 'pink',
    },
    {
      id: 'ct-guide',
      name: 'กลุ่มงานแนะแนวการศึกษาและอาชีพ & สายด่วนใกล้ใจ',
      sub: 'กองกิจการนักศึกษา • ชั้น 1 และ ชั้น 8 อาคาร 40 ปี มจพ.',
      phone: 'สายด่วนใกล้ใจ: 0 2555 2197 | ต่อ 1314, 1131, 1169',
      hours: 'จ.-ศ. 08.30–16.30 น.',
      detail: 'ให้คำปรึกษาเชิงจิตวิทยาและสุขภาพจิต ห้องติวสอบ/ห้องอ่านหนังสือ ข้อมูลสมัครงาน/ฝึกงาน และยืมอุปกรณ์กิจกรรม',
      theme: 'teal',
    },
    {
      id: 'ct-icit',
      name: 'สำนักคอมพิวเตอร์และเทคโนโลยีสารสนเทศ (ICIT)',
      sub: 'ชั้น 3, 4 และ 5 อาคารอเนกประสงค์',
      phone: '0 2555 2000 ต่อ 2205',
      hours: 'จ.-ศ. 08.30–16.30 น.',
      detail: 'จัดการบัญชี ICIT Account, Wi-Fi มหาวิทยาลัย, อีเมลนักศึกษา และซอฟต์แวร์ลิขสิทธิ์เพื่อการศึกษา',
      theme: 'blue',
    },
    {
      id: 'ct-lib',
      name: 'สำนักหอสมุดกลาง',
      sub: 'ชั้น 2–8 อาคารนวมินทรราชินี',
      phone: '0 2555 2000 ต่อ 2147',
      hours: 'เปิดบริการตามประกาศภาคการศึกษา',
      detail: 'ยืม-คืนหนังสือ จองห้องติวเตอร์ ฐานข้อมูลงานวิจัยออนไลน์ และบริการเอกสารฉบับเต็ม',
      theme: 'indigo',
    },
    {
      id: 'ct-fin',
      name: 'กลุ่มงานการเงิน กองคลัง & กองอาคารสถานที่ฯ',
      sub: 'ชั้น 1 อาคาร TGGS (การเงิน) / ด้านหลังหอพระ (อาคารสถานที่)',
      phone: 'การเงิน ต่อ 1601–1613 | อาคารสถานที่ ต่อ 1415, 2098–2099',
      hours: 'จ.-ศ. 08.30–16.30 น.',
      detail: 'ชำระค่าธรรมเนียม/ขอใบเสร็จรับเงิน และขออนุญาตนำรถยนต์/จักรยานยนต์เข้าจอดภายใน มจพ.',
      theme: 'amber',
    },
  ],

  gradeFormulaNote:
    'การคำนวณค่าระดับคะแนนเฉลี่ยประจำภาค (GPA) และค่าระดับคะแนนเฉลี่ยสะสม (GPAX) คิดจากผลรวมของ (หน่วยกิตแต่ละรายวิชา × แต้มระดับคะแนนที่ได้) หารด้วยผลรวมหน่วยกิตของทุกรายวิชาที่มีแต้มระดับคะแนน (แสดงผลทศนิยม 2 ตำแหน่งโดยไม่ปัดเศษ)',

  gradeSymbols: [
    { id: 'g-a', symbol: 'A', point: '4.0', meaning: 'ดีเลิศ (Excellent)', color: 'emerald' },
    { id: 'g-bp', symbol: 'B+', point: '3.5', meaning: 'ดีมาก (Very Good)', color: 'emerald' },
    { id: 'g-b', symbol: 'B', point: '3.0', meaning: 'ดี (Good)', color: 'sky' },
    { id: 'g-cp', symbol: 'C+', point: '2.5', meaning: 'ค่อนข้างดี (Above Average)', color: 'sky' },
    { id: 'g-c', symbol: 'C', point: '2.0', meaning: 'พอใช้ (Average)', color: 'indigo' },
    { id: 'g-dp', symbol: 'D+', point: '1.5', meaning: 'เกือบพอใช้ (Below Average)', color: 'amber' },
    { id: 'g-d', symbol: 'D', point: '1.0', meaning: 'อ่อน (Poor)', color: 'amber' },
    { id: 'g-f', symbol: 'F', point: '0', meaning: 'ตก (Failure)', color: 'rose' },
    { id: 'g-fa', symbol: 'Fa', point: '0', meaning: 'ตกเนื่องจากเวลาเรียนไม่พอ ไม่มีสิทธิ์สอบ (Failed, Insufficient Attendance)', color: 'rose' },
    { id: 'g-fe', symbol: 'Fe', point: '0', meaning: 'ตกเนื่องจากขาดสอบ (Failed, Absent from Examination)', color: 'rose' },
    { id: 'g-i', symbol: 'I', point: '-', meaning: 'ไม่สมบูรณ์ (Incomplete) — ต้องแก้ไขให้เสร็จภายใน 30 วัน มิฉะนั้นจะเปลี่ยนเป็น F หรือ U อัตโนมัติ', color: 'purple' },
    { id: 'g-ip', symbol: 'Ip', point: '-', meaning: 'การวัดผลโครงงานพิเศษ ปริญญานิพนธ์ หรือสหกิจศึกษายังไม่สิ้นสุด (In-progress)', color: 'purple' },
    { id: 'g-s', symbol: 'S', point: '-', meaning: 'พอใจ (Satisfactory) — นับหน่วยกิตเพื่อจบหลักสูตร แต่ไม่นำมาคิดเกรดเฉลี่ย', color: 'teal' },
    { id: 'g-u', symbol: 'U', point: '-', meaning: 'ไม่พอใจ (Unsatisfactory)', color: 'slate' },
    { id: 'g-w', symbol: 'W', point: '-', meaning: 'ขอถอนวิชาเรียนหลังกำหนด (Withdrawal)', color: 'slate' },
  ],

  leaveTypes: [
    {
      id: 'lv-1',
      title: '1. การลาป่วย',
      theme: 'rose',
      details:
        '• ยื่นใบลาต่ออาจารย์ผู้สอนหรือหัวหน้าภาควิชาภายใน 3 วันนับแต่วันที่กลับเข้าเรียน\n• กรณีลาป่วยติดต่อกันตั้งแต่ 3 วันขึ้นไป ต้องแนบใบรับรองแพทย์จากสถานพยาบาลที่เชื่อถือได้ประกอบการพิจารณา\n• หมายเหตุ: การลาป่วยยังคงนับรวมอยู่ในเกณฑ์เวลาเรียนขั้นต่ำ 80% ของรายวิชานั้น',
    },
    {
      id: 'lv-2',
      title: '2. การลากิจ',
      theme: 'amber',
      details:
        '• ต้องยื่นใบลาล่วงหน้าก่อนวันหยุดเรียนไม่น้อยกว่า 3 วัน พร้อมระบุเหตุผลความจำเป็นชัดเจน\n• ได้รับอนุญาตจากอาจารย์ผู้สอนหรือคณบดีจึงจะหยุดเรียนได้ (ยกเว้นเหตุสุดวิสัยให้ยื่นทันทีที่กลับเข้าเรียน)\n• กรณีเข้าร่วมกิจกรรมของมหาวิทยาลัย/คณะ ให้แนบหนังสือรับรองจากหน่วยงานผู้จัดกิจกรรม',
    },
    {
      id: 'lv-3',
      title: '3. การลาพักการศึกษา',
      theme: 'purple',
      details:
        '• ยื่นคำร้องขอลาพักการศึกษาได้กรณีเจ็บป่วยรุนแรง ถูกเกณฑ์ทหาร ประสบอุบัติเหตุ หรือมีเหตุจำเป็นส่วนตัวที่ได้รับความเห็นชอบจากผู้ปกครองและอาจารย์ที่ปรึกษา\n• ต้องยื่นคำร้องภายใน 30 วันนับจากวันเปิดภาคการศึกษา (ยกเว้นเหตุสุดวิสัย) และชำระค่าธรรมเนียมรักษาสถานภาพนักศึกษาทุกภาคการศึกษาที่ลาพัก\n• ลาพักการศึกษาได้คราวละไม่เกิน 2 ภาคการศึกษาปกติติดต่อกัน',
    },
    {
      id: 'lv-4',
      title: '4. การกลับเข้าสู่การศึกษา',
      theme: 'teal',
      details:
        '• นักศึกษาที่ครบกำหนดลาพักการศึกษา ต้องยื่นคำร้องขอกลับเข้าศึกษาต่อกลุ่มงานทะเบียนและสถิตินักศึกษาก่อนวันเปิดภาคการศึกษาไม่น้อยกว่า 15 วัน\n• ต้องผ่านความเห็นชอบจากอาจารย์ที่ปรึกษา หัวหน้าภาควิชา และคณบดี พร้อมชำระค่าธรรมเนียมตามระเบียบ\n• หากไม่ยื่นคำร้องขอกลับเข้าศึกษาและไม่ชำระค่ารักษาสถานภาพตามกำหนด จะถือว่าพ้นสภาพการเป็นนักศึกษา',
    },
  ],

  importantRulesTop: [
    {
      id: 'rt-1',
      title: '1) หน่วยกิตลงทะเบียนต่อเทอม',
      theme: 'indigo',
      description:
        'ภาคปกติลงได้ 9–22 หน่วยกิต ภาคฤดูร้อนไม่เกิน 9 หน่วยกิต หากติดวิทยาทัณฑ์ (GPAX < 2.00) ลงได้ไม่เกิน 3 ใน 4 ของหน่วยกิตรวม',
    },
    {
      id: 'rt-2',
      title: '2) กรอบเวลาเพิ่ม-ถอนรายวิชา',
      theme: 'purple',
      description:
        'เพิ่มหรือเปลี่ยนวิชาเรียนได้ภายใน 3 สัปดาห์แรก นับจากวันเปิดเทอม และขอถอนรายวิชา (ติด W) ได้ภายใน 12 สัปดาห์แรก',
    },
    {
      id: 'rt-3',
      title: '3) เวลาเรียนและการรักษาสถานภาพ',
      theme: 'pink',
      description:
        'ต้องมีเวลาเรียนไม่ต่ำกว่า 80% หากไม่มีรายวิชาลงเรียนต้องยื่นรักษาสถานภาพภายใน 15 วัน นับจากวันเปิดภาคเรียน',
    },
    {
      id: 'rt-4',
      title: '4) เกณฑ์พ้นสภาพการเป็นนักศึกษา',
      theme: 'rose',
      description:
        'จบเทอม 1 ปี 1 GPAX < 1.25, ตั้งแต่เทอม 2 < 1.50, ตั้งแต่เทอม 3 < 1.75 (2 เทอมติด) หรือ < 2.00 (4 เทอมติด)',
    },
  ],

  importantRulesBottom: [
    {
      id: 'rb-1',
      title: 'การจำแนกสภาพของนักศึกษา',
      theme: 'indigo',
      description:
        'สภาพปกติ: นักศึกษาที่มีค่าระดับคะแนนเฉลี่ยสะสม (GPAX) ตั้งแต่ 2.00 ขึ้นไป | สภาพวิทยาทัณฑ์ (ติดโปร): นักศึกษาที่มี GPAX ต่ำกว่า 2.00 แต่ยังไม่เข้าเกณฑ์พ้นสภาพ แบ่งเป็น วิทยาทัณฑ์ระดับสูง (1.75–1.99) และ วิทยาทัณฑ์ระดับต่ำ (ต่ำกว่า 1.75)',
    },
    {
      id: 'rb-2',
      title: 'การลงโทษนักศึกษาผู้กระทำผิดวินัย',
      theme: 'amber',
      description:
        'เรียงตามลำดับความร้ายแรง ได้แก่ 1) ว่ากล่าวตักเตือนเป็นลายลักษณ์อักษร 2) ตัดคะแนนความประพฤติ 3) ภาคทัณฑ์ 4) พักการเรียนตั้งแต่ 1 ภาคการศึกษาขึ้นไป 5) งดให้ปริญญาหรือยับยั้งการเสนอชื่อรับปริญญา 6) ให้ออกหรือไล่ออกจากมหาวิทยาลัย',
    },
    {
      id: 'rb-3',
      title: 'การพ้นสภาพการเป็นนักศึกษา',
      theme: 'rose',
      description:
        'เกิดขึ้นเมื่อ: 1) สำเร็จการศึกษา 2) ลาออก 3) ขาดคุณสมบัติการเข้าศึกษา 4) ไม่ลงทะเบียนเรียนและไม่รักษาสถานภาพภายในกำหนด 5) คะแนนเฉลี่ยสะสมต่ำกว่าเกณฑ์ (รีไทร์) 6) เรียนครบหน่วยกิตแต่ GPAX ต่ำกว่า 1.80 7) ใช้เวลาเรียนเกินระยะเวลาสูงสุดของหลักสูตร (เกิน 8 ปีสำหรับหลักสูตร 4 ปี) หรือ 8) ถูกลงโทษทางวินัยให้ออก',
    },
    {
      id: 'rb-4',
      title: 'การคืนสภาพการเป็นนักศึกษา',
      theme: 'teal',
      description:
        'เฉพาะนักศึกษาที่พ้นสภาพเนื่องจาก ไม่ลงทะเบียนเรียนหรือไม่ชำระค่ารักษาสถานภาพตามกำหนด เท่านั้น สามารถยื่นคำร้องขอคืนสภาพการเป็นนักศึกษาได้ภายใน 1 ปีการศึกษา นับจากภาคการศึกษาที่พ้นสภาพ โดยต้องได้รับความเห็นชอบจากคณบดีและชำระค่าธรรมเนียมคืนสภาพพร้อมค่ารักษาสถานภาพย้อนหลัง',
    },
  ],

  honorsCard: {
    title: 'เกณฑ์การได้รับปริญญาเกียรตินิยม',
    firstClassGpa: '≥ 3.60',
    secondClassGpa: '≥ 3.25',
    conditions:
      '• สำเร็จการศึกษาในภาคปกติ ใช้เวลาเรียนไม่เกินแผนการศึกษา 4 ปี\n• ไม่เคยสอบตก (F, Fe, Fa) หรือได้ผลการศึกษาไม่พอใจ (U) ในรายวิชาใด\n• ไม่เคยลงทะเบียนเรียนซ้ำรายวิชาใด (Regrade)',
    note:
      'นักศึกษาเทียบโอนหน่วยกิตไม่มีสิทธิ์ได้รับปริญญาเกียรตินิยม และต้องสำเร็จการศึกษาภายในระยะเวลาปกติตามแผนการศึกษา 4 ปี',
  },

  dignityCard: {
    title: 'การพิจารณาเกียรติและศักดิ์ของนักศึกษา (ข้อ 34–35)',
    summary:
      'ผู้ที่จะได้รับการเสนอชื่อให้ได้รับปริญญาบัตรต้องเป็นผู้มีเกียรติและศักดิ์ตามข้อบังคับ มจพ. ข้อ 34 มีความประพฤติเรียบร้อย รักษาชื่อเสียงเกียรติคุณของมหาวิทยาลัย ไม่มีหนี้สินผูกพันกับมหาวิทยาลัย และไม่อยู่ระหว่างถูกลงโทษทางวินัย',
    conditions: [
      'ไม่เป็นผู้ซึ่งมีจิตฟั่นเฟือนไม่สมประกอบโดยคำวินิจฉัยของแพทย์ หรือเป็นผู้ที่ศาลสั่งให้เป็นคนเสมือนไร้ความสามารถ หรือไร้ความสามารถ',
      'ไม่เป็นผู้เคยต้องโทษจำคุกโดยคำพิพากษา หรืออยู่ในระหว่างต้องหาคดีอาญา เว้นแต่ความผิดที่เป็นลหุโทษ หรือความผิดที่ได้กระทำโดยประมาท',
      'ไม่เป็นผู้ซึ่งประพฤติชั่ว บกพร่องในศีลธรรม เสพเครื่องดองของเมาจนไม่สามารถครองสติได้ มีหนี้สินรุงรัง หรือหมกมุ่นในการพนันซึ่งทำให้เสื่อมเสียชื่อเสียง',
      'ไม่เป็นผู้ซึ่งก่อให้เกิดการแตกแยกความสามัคี หรือก่อการวิวาทในระหว่างนักศึกษาด้วยกัน หรือกับนักศึกษาสถาบันอื่น/บุคคลอื่น',
      'ไม่เป็นผู้ซึ่งแสดงอาการกระด้างกระเดื่อง ลบหลู่ดูหมิ่นคณาจารย์และบุคลากรในมหาวิทยาลัย หรือก้าวก่ายอำนาจการบริหารงานของมหาวิทยาลัย',
      'ไม่เป็นผู้ซึ่งจงใจ หรือกระทำการอันก่อให้เกิดความเสียหายอย่างร้ายแรงแก่ทรัพย์สินของมหาวิทยาลัย และต้องไม่มีหนี้สินผูกพันกับมหาวิทยาลัย',
    ],
    penalty:
      'บทลงโทษหากขาดคุณสมบัติเกียรติและศักดิ์ (ข้อ 35): คณะกรรมการประจำคณะอาจพิจารณา ไม่เสนอชื่อให้ได้รับปริญญา หรือ ยับยั้งการเสนอชื่อรับปริญญาเป็นเวลา 1 ถึง 3 ปีการศึกษา (อุทธรณ์ต่ออธิการบดีได้ภายใน 15 วัน)',
  },

  baseGpaCard: {
    title: 'ตารางเกณฑ์เกรดเฉลี่ยพื้นฐานและการจำแนกสภาพรายภาคการศึกษา',
    description:
      'เกณฑ์การพิจารณาพ้นสภาพการศึกษา (รีไทร์) ตั้งแต่ปีที่ 1 ถึงปีที่ 8 จำแนกตามกรณี A–H รวมถึงเกณฑ์การติดโปรสูง (> 2.00) ติดโปรต่ำ (> 1.75) และสิทธิ์การลงทะเบียนหน่วยกิต (ไม่ติดโปรลงได้ 21+3 นก. / ติดโปรลงได้ 16+3 นก.)',
    image_url: '',
  },

  tuitionItems: [
    { id: 't-1', label: 'นักศึกษาโครงการปกติ', amount: '25,000 บาท / เทอม', sub: 'ภาคการศึกษาปกติ (1 และ 2)', theme: 'purple' },
    { id: 't-2', label: 'นักศึกษาโครงการสมทบพิเศษ', amount: '29,000 บาท / เทอม', sub: 'ภาคการศึกษาปกติ (1 และ 2)', theme: 'pink' },
    { id: 't-3', label: 'ค่าบำรุงการศึกษาภาคฤดูร้อน', amount: '3,000 บาท / เทอม', sub: 'กรณีลงทะเบียนเรียนภาคฤดูร้อน', theme: 'amber' },
    { id: 't-4', label: 'ค่าลงทะเบียนฝึกงานภาคฤดูร้อน', amount: '3,000 บาท / เทอม', sub: 'รายวิชาฝึกงานภาคฤดูร้อน', theme: 'teal' },
  ],
  tuitionNote:
    'อัตราค่าบำรุงการศึกษาแบบเหมาจ่ายรายภาคการศึกษา สำหรับนักศึกษาหลักสูตรวิศวกรรมศาสตรบัณฑิต (วศ.บ.) คณะวิทยาศาสตร์ประยุกต์ มจพ. (ชำระผ่านระบบลงทะเบียนออนไลน์ตามปฏิทินการศึกษา)',

  documentFees: [
    { id: 'd-1', name: 'Transcript กรณีศึกษาอยู่', fee: '40 บาท', time: '3–5 วันทำการ', photo: 'ไม่ต้องใช้รูปถ่าย', note: 'ออกถึงภาคเรียนที่อนุมัติผลสมบูรณ์แล้ว' },
    { id: 'd-2', name: 'Transcript กรณีสำเร็จการศึกษา', fee: '40 บาท', time: '3 วันทำการ', photo: 'รูปสวมครุย 1 นิ้ว (1 รูป/ฉบับ)', note: 'แนบรูปถ่ายสวมครุยวิทยฐานะ' },
    { id: 'd-3', name: 'หนังสือรับรองการเป็นนักศึกษา (ภาษาไทย)', fee: '40 บาท', time: '1 วันทำการ', photo: 'ไม่ต้องใช้รูปถ่าย', note: 'นักศึกษาปีสุดท้ายหลังสอบให้ขอใบรับรองรอผลสอบแทน' },
    { id: 'd-4', name: 'หนังสือรับรองการเป็นนักศึกษา (ภาษาอังกฤษ)', fee: '40 บาท', time: '5 วันทำการ', photo: 'ไม่ต้องใช้รูปถ่าย', note: 'สำหรับยื่นฝึกงานต่างประเทศหรือวีซ่า' },
    { id: 'd-5', name: 'หนังสือรับรองคะแนนเฉลี่ยเพื่อขอรับทุนการศึกษา', fee: '40 บาท', time: '5 วันทำการ', photo: 'ไม่ต้องใช้รูปถ่าย', note: 'ระบุภาคการศึกษาที่ต้องการ' },
    { id: 'd-6', name: 'หนังสือรับรองการจัดลำดับที่ (Class Rank) ระหว่างศึกษา', fee: '5 บาท', time: '1 วันทำการ', photo: 'ไม่ต้องใช้รูปถ่าย', note: 'ระบุภาคการศึกษาที่ต้องการ' },
    { id: 'd-7', name: 'Transcript เพื่อตรวจสอบเกรด (KMUT-48)', fee: '20 บาท', time: '3 วันทำการ', photo: 'ไม่ต้องใช้รูปถ่าย', note: 'ใช้ตรวจสอบโครงสร้างรายวิชาที่เรียนแล้ว' },
    { id: 'd-8', name: 'หนังสือรับรองรอผลสอบ', fee: '40 บาท', time: '1 วันทำการ', photo: 'ไม่ต้องใช้รูปถ่าย', note: 'เฉพาะนักศึกษาปีสุดท้ายที่สอบครบหลักสูตร' },
    { id: 'd-9', name: 'หนังสือรับรองสภาอนุมัติ (ภาษาไทย)', fee: '40 บาท', time: '7–10 วันทำการ', photo: 'รูปสวมครุย 1 นิ้ว (1 รูป)', note: 'ขอได้ 1 ฉบับ หลังสภามหาวิทยาลัยอนุมัติจบ' },
    { id: 'd-10', name: 'หนังสือรับรองคะแนนรายวิชา (เช่น ขอใบ ก.ว.)', fee: '40 บาท', time: '7–10 วันทำการ', photo: 'รูปนักศึกษา/สวมครุย 1 นิ้ว', note: 'ขอได้ 1 ฉบับ สำหรับยื่นขอใบอนุญาตประกอบวิชาชีพ' },
  ],

  dressCodeIntro: {
    title: 'ระเบียบการแต่งกายและเครื่องแบบนักศึกษา มจพ.',
    description:
      'การแต่งกายตามข้อบังคับมหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ ครอบคลุม 4 รูปแบบหลัก ได้แก่ 1) ชุดนักศึกษาปกติ 2) ชุดเรียนวิชาปฏิบัติการ 3) ชุดเข้าฝึกปฏิบัติงาน/สหกิจศึกษา และ 4) ชุดพิธีพระราชทานปริญญาบัตร (อนุญาตให้นักศึกษาแต่งกายตามเพศสภาพได้ตามประกาศแนวปฏิบัติของมหาวิทยาลัย)',
  },
  dressCodeGallery: [],
};

// ==========================================
// 📌 Theme Helpers สำหรับการ์ดสีสันอ่านง่าย
// ==========================================
const CARD_THEMES = {
  purple: {
    bar: 'from-purple-500 to-indigo-600',
    bg: 'from-purple-50/70 via-white to-indigo-50/40',
    border: 'border-purple-200/70',
    badge: 'bg-purple-100 text-purple-700',
    accent: 'text-purple-700',
    icon: 'fa-building-columns',
  },
  pink: {
    bar: 'from-pink-500 to-rose-600',
    bg: 'from-pink-50/70 via-white to-rose-50/40',
    border: 'border-pink-200/70',
    badge: 'bg-pink-100 text-pink-700',
    accent: 'text-pink-700',
    icon: 'fa-hand-holding-heart',
  },
  teal: {
    bar: 'from-teal-500 to-emerald-600',
    bg: 'from-teal-50/70 via-white to-emerald-50/40',
    border: 'border-teal-200/70',
    badge: 'bg-teal-100 text-teal-700',
    accent: 'text-teal-700',
    icon: 'fa-heart-pulse',
  },
  blue: {
    bar: 'from-sky-500 to-blue-600',
    bg: 'from-sky-50/70 via-white to-blue-50/40',
    border: 'border-sky-200/70',
    badge: 'bg-sky-100 text-sky-700',
    accent: 'text-sky-700',
    icon: 'fa-laptop-code',
  },
  indigo: {
    bar: 'from-indigo-500 to-violet-600',
    bg: 'from-indigo-50/70 via-white to-violet-50/40',
    border: 'border-indigo-200/70',
    badge: 'bg-indigo-100 text-indigo-700',
    accent: 'text-indigo-700',
    icon: 'fa-book-open',
  },
  amber: {
    bar: 'from-amber-500 to-orange-600',
    bg: 'from-amber-50/70 via-white to-orange-50/40',
    border: 'border-amber-200/70',
    badge: 'bg-amber-100 text-amber-700',
    accent: 'text-amber-700',
    icon: 'fa-coins',
  },
  rose: {
    bar: 'from-rose-500 to-red-600',
    bg: 'from-rose-50/70 via-white to-red-50/40',
    border: 'border-rose-200/70',
    badge: 'bg-rose-100 text-rose-700',
    accent: 'text-rose-700',
    icon: 'fa-shield-heart',
  },
};

const getTheme = (key) => CARD_THEMES[key] || CARD_THEMES.purple;

// ==========================================
// 📌 Component หลัก
// ==========================================
export default function StudentWelfareGuide() {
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

  const [activeTab, setActiveTab] = useState('welfare');
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [loading, setLoading] = useState(true);
  const [docQuery, setDocQuery] = useState('');
  const [lightboxImage, setLightboxImage] = useState(null);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('');
  const [isNewItem, setIsNewItem] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [bannerKey, setBannerKey] = useState('');
  const [formData, setFormData] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchSupabaseData();
  }, []);

  // ==========================================
  // 📌 ดึงข้อมูลทั้งหมดจาก Supabase
  // ==========================================
  const fetchSupabaseData = async () => {
    try {
      setLoading(true);
      const { data: pageRow } = await supabase
        .from('student_welfare_page')
        .select('*')
        .eq('id', 1)
        .single();

      if (pageRow) {
        setContent((prev) => ({
          ...prev,
          title: pageRow.title || prev.title,
          subtitle: pageRow.subtitle || prev.subtitle,
          description: pageRow.description || prev.description,
          manualPdfUrl: pageRow.manual_pdf_url || prev.manualPdfUrl,
          banners: { ...prev.banners, ...(pageRow.banners || {}) },
          ...(pageRow.content_data || {}),
        }));
      }
    } catch (err) {
      console.error('Supabase load error:', err);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 📌 บันทึกข้อมูลทั้งหมดลง Supabase
  // ==========================================
  const saveAllToSupabase = async (nextContent) => {
    const { title, subtitle, description, manualPdfUrl, banners, ...restData } = nextContent;

    const { error } = await supabase.from('student_welfare_page').upsert(
      {
        id: 1,
        title,
        subtitle,
        description,
        manual_pdf_url: manualPdfUrl,
        banners,
        content_data: restData,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

    if (error) throw error;
    setContent(nextContent);
  };

  // ==========================================
  // 📌 อัปโหลดรูปภาพขึ้น Supabase Storage (Bucket: student-welfare)
  // ==========================================
  const handleImageUpload = async (e, field = 'image_url') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    try {
      const { error: uploadErr } = await supabase.storage
        .from('student-welfare')
        .upload(filePath, file, { upsert: true });

      if (uploadErr) throw uploadErr;

      const { data } = supabase.storage.from('student-welfare').getPublicUrl(filePath);
      setFormData((prev) => ({ ...prev, [field]: data.publicUrl }));
    } catch (err) {
      console.error('Upload error:', err);
      alert('อัปโหลดรูปภาพไม่สำเร็จ: ' + (err.message || 'กรุณาตรวจสอบ Storage Bucket'));
    } finally {
      setIsUploading(false);
    }
  };

  // ==========================================
  // 📌 เปิด Modal เพิ่ม/แก้ไขเฉพาะการ์ดย่อย
  // ==========================================
  const openEditModal = (mode, payload = {}, index = null, creatingNew = false) => {
    setModalMode(mode);
    setEditingIndex(index);
    setIsNewItem(creatingNew);
    setFormData({ ...payload });
    setShowModal(true);
  };

  const openBannerEditor = (key) => {
    setModalMode('banner');
    setIsNewItem(false);
    setBannerKey(key);
    setFormData({
      title: content.banners?.[key]?.title || '',
      subtitle: content.banners?.[key]?.subtitle || '',
    });
    setShowModal(true);
  };

  // ==========================================
  // 📌 บันทึกข้อมูลจาก Modal ลง Supabase
  // ==========================================
  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!canManageContent) return;

    try {
      setSubmitting(true);
      const next = JSON.parse(JSON.stringify(content));

      switch (modalMode) {
        case 'header':
          next.title = formData.title;
          next.subtitle = formData.subtitle;
          next.description = formData.description;
          next.manualPdfUrl = formData.manualPdfUrl;
          break;

        case 'banner':
          next.banners[bannerKey] = {
            title: formData.title,
            subtitle: formData.subtitle,
          };
          break;

        case 'idCard':
          next.idCards[editingIndex] = { ...next.idCards[editingIndex], ...formData };
          break;

        case 'insurance':
          next.insuranceCard = { ...next.insuranceCard, ...formData };
          break;

        case 'counseling':
          next.counselingCard = { ...next.counselingCard, ...formData };
          break;

        case 'clinic':
          next.clinicCard = { ...next.clinicCard, ...formData };
          break;

        case 'dorm':
          next.dormCard = { ...next.dormCard, ...formData };
          break;

        case 'scholarship':
          if (editingIndex !== null) {
            next.scholarships[editingIndex] = { ...next.scholarships[editingIndex], ...formData };
          } else {
            next.scholarships.push({
              id: `sch-${Date.now()}`,
              theme: formData.theme || 'purple',
              title: formData.title || '',
              description: formData.description || '',
              linkText: formData.linkText || 'คลิกดูรายละเอียด',
              url: formData.url || '#',
            });
          }
          break;

        case 'contact':
          if (editingIndex !== null) {
            next.contacts[editingIndex] = { ...next.contacts[editingIndex], ...formData };
          } else {
            next.contacts.push({
              id: `ct-${Date.now()}`,
              theme: formData.theme || 'purple',
              name: formData.name || '',
              sub: formData.sub || '',
              phone: formData.phone || '',
              hours: formData.hours || '',
              detail: formData.detail || '',
            });
          }
          break;

        case 'leave':
          if (editingIndex !== null) {
            next.leaveTypes[editingIndex] = { ...next.leaveTypes[editingIndex], ...formData };
          } else {
            next.leaveTypes.push({
              id: `lv-${Date.now()}`,
              theme: formData.theme || 'purple',
              title: formData.title || '',
              details: formData.details || '',
            });
          }
          break;

        case 'ruleTop':
          next.importantRulesTop[editingIndex] = { ...next.importantRulesTop[editingIndex], ...formData };
          break;

        case 'ruleBottom':
          next.importantRulesBottom[editingIndex] = { ...next.importantRulesBottom[editingIndex], ...formData };
          break;

        case 'honors':
          next.honorsCard = { ...next.honorsCard, ...formData };
          break;

        case 'dignity':
          next.dignityCard = {
            ...next.dignityCard,
            title: formData.title,
            summary: formData.summary,
            penalty: formData.penalty,
            conditions: String(formData.conditionsText || '')
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean),
          };
          break;

        case 'baseGpa':
          next.baseGpaCard = { ...next.baseGpaCard, ...formData };
          break;

        case 'tuition':
          next.tuitionItems[editingIndex] = { ...next.tuitionItems[editingIndex], ...formData };
          break;

        case 'docFee':
          if (editingIndex !== null) {
            next.documentFees[editingIndex] = { ...next.documentFees[editingIndex], ...formData };
          } else {
            next.documentFees.push({
              id: `doc-${Date.now()}`,
              name: formData.name || '',
              fee: formData.fee || '',
              time: formData.time || '',
              photo: formData.photo || '',
              note: formData.note || '',
            });
          }
          break;

        case 'dressIntro':
          next.dressCodeIntro = { ...next.dressCodeIntro, ...formData };
          break;

        case 'dressPhoto':
          if (editingIndex !== null) {
            next.dressCodeGallery[editingIndex] = { ...next.dressCodeGallery[editingIndex], ...formData };
          } else {
            next.dressCodeGallery.push({
              id: `dress-${Date.now()}`,
              image_url: formData.image_url || '',
              caption: formData.caption || '',
            });
          }
          break;

        default:
          break;
      }

      await saveAllToSupabase(next);
      setShowModal(false);
    } catch (err) {
      console.error('Save error:', err);
      alert('บันทึกข้อมูลไม่สำเร็จ: ' + (err.message || 'กรุณาตรวจสอบสิทธิ์การใช้งาน'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteArrayItem = async (arrayKey, index, label) => {
    if (!canManageContent || !window.confirm(`ยืนยันการลบ "${label}"? ข้อมูลจะถูกลบถาวร`)) return;
    try {
      const next = JSON.parse(JSON.stringify(content));
      next[arrayKey].splice(index, 1);
      await saveAllToSupabase(next);
    } catch (err) {
      alert('ลบข้อมูลไม่สำเร็จ: ' + err.message);
    }
  };

  const sectionWrapperGlass =
    'rounded-[2rem] md:rounded-[3rem] bg-white/45 backdrop-blur-2xl border border-white/70 shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-5 sm:p-8 md:p-12';

  const getBadgeClass = (color) => {
    const map = {
      emerald: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      sky: 'bg-sky-100 text-sky-800 border-sky-200',
      indigo: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      amber: 'bg-amber-100 text-amber-800 border-amber-200',
      rose: 'bg-rose-100 text-rose-800 border-rose-200',
      purple: 'bg-purple-100 text-purple-800 border-purple-200',
      teal: 'bg-teal-100 text-teal-700 border-teal-200',
      slate: 'bg-slate-100 text-slate-700 border-slate-200',
    };
    return map[color] || map.slate;
  };

  const filteredDocs = (content.documentFees || []).filter(
    (d) =>
      d.name.toLowerCase().includes(docQuery.toLowerCase()) ||
      d.note.toLowerCase().includes(docQuery.toLowerCase())
  );

  return (
    <div className="relative font-sans text-slate-900 bg-[#fdfcff] min-h-screen pt-2 sm:pt-4 pb-24 md:pb-32 overflow-x-hidden">
      <AuroraBackground />

      <div className="relative z-10 w-full px-3 sm:px-4 md:px-6">
        <div className="max-w-[1250px] mx-auto flex flex-col gap-6 sm:gap-8 md:gap-10">
          {/* =====================================================================
              HEADER SECTION
             ===================================================================== */}
          <FadeInSection delay="0.1s">
            <div className="relative text-center max-w-4xl mx-auto pt-0 pb-1 px-2">
              {canManageContent && (
                <div className="flex justify-center mb-2">
                  <button
                    type="button"
                    onClick={() =>
                      openEditModal('header', {
                        title: content.title,
                        subtitle: content.subtitle,
                        description: content.description,
                        manualPdfUrl: content.manualPdfUrl,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white/90 hover:bg-purple-50 text-slate-700 hover:text-purple-700 border border-slate-200 rounded-full text-xs font-bold shadow-sm transition-all active:scale-95"
                  >
                    <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.2"
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                    แก้ไขส่วนหัวหน้าเว็บ
                  </button>
                </div>
              )}

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold mb-2.5 sm:mb-3 tracking-tight leading-[1.2] text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-purple-800 to-rose-600 drop-shadow-sm">
                {content.title}
              </h1>

              <p className="font-medium text-slate-600 text-base sm:text-lg md:text-xl leading-relaxed mx-auto max-w-3xl whitespace-pre-line">
                {content.subtitle}
                {'\n'}
                {content.description}
              </p>

              {/* แถบเมนูแคปซูลสลับ 2 แท็บหลัก */}
              <div className="mt-6 flex justify-center">
                <div className="inline-flex flex-wrap items-center justify-center gap-1.5 p-2 rounded-full bg-white/90 backdrop-blur-md shadow-md shadow-purple-100/80 border border-purple-100">
                  <button
                    type="button"
                    onClick={() => setActiveTab('welfare')}
                    className={`px-6 py-2.5 rounded-full text-sm sm:text-base font-bold transition-all ${
                      activeTab === 'welfare'
                        ? 'bg-gradient-to-r from-[#7e22ce] via-[#a21caf] to-[#db2777] text-white shadow-sm'
                        : 'text-slate-700 hover:bg-purple-50'
                    }`}
                  >
                    สวัสดิการและบริการนักศึกษา
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('handbook')}
                    className={`px-6 py-2.5 rounded-full text-sm sm:text-base font-bold transition-all ${
                      activeTab === 'handbook'
                        ? 'bg-gradient-to-r from-[#7e22ce] via-[#a21caf] to-[#db2777] text-white shadow-sm'
                        : 'text-slate-700 hover:bg-purple-50'
                    }`}
                  >
                    คู่มือนักศึกษา
                  </button>

                  <a
                    href={content.manualPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-purple-700 hover:bg-purple-50 transition inline-flex items-center gap-1.5"
                  >
                    <i className="fas fa-book-open" />
                    <span>ดาวน์โหลดคู่มือ 2569</span>
                  </a>
                </div>
              </div>
            </div>
          </FadeInSection>

          {loading ? (
            <div className="py-16 text-center text-slate-500 font-semibold animate-pulse">
              กำลังโหลดข้อมูล...
            </div>
          ) : (
            <>
              {/* =====================================================================
                  TAB 1: สวัสดิการและบริการนักศึกษา
                 ===================================================================== */}
              {activeTab === 'welfare' && (
                <div className="flex flex-col gap-6 sm:gap-8 md:gap-10">
                  {/* -----------------------------------------------------------------
                      หมวด 1: บัตรนักศึกษาและบัญชีธนาคาร
                     ----------------------------------------------------------------- */}
                  <FadeInSection delay="0.1s">
                    <div className={sectionWrapperGlass}>
                      {canManageContent && (
                        <SectionAdminToolbar onEditBanner={() => openBannerEditor('sec_cards')} />
                      )}

                      <div className="flex flex-col items-center mb-6 sm:mb-8">
                        <SectionBanner
                          text={content.banners.sec_cards?.title || 'บัตรนักศึกษาและบัญชีธนาคาร'}
                          variant="website"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {content.idCards.map((card, idx) => {
                          const imgSrc = card.image_url
                            ? formatImageUrl(card.image_url)
                            : card.fallbackAsset === 'studentCard'
                            ? StudentCardImg
                            : BookBankImg;
                          const isIndigo = idx === 0;

                          return (
                            <div
                              key={card.id}
                              className={`relative rounded-[1.75rem] bg-gradient-to-br ${
                                isIndigo
                                  ? 'from-indigo-50/80 via-white to-purple-50/60 border-indigo-200/70'
                                  : 'from-pink-50/80 via-white to-rose-50/60 border-pink-200/70'
                              } border shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_18px_38px_rgba(147,51,234,0.09)] transition-all duration-300 overflow-hidden flex flex-col justify-between`}
                            >
                              <div
                                className={`h-1.5 w-full bg-gradient-to-r ${
                                  isIndigo ? 'from-indigo-500 to-purple-600' : 'from-pink-500 to-rose-600'
                                }`}
                              />
                              {canManageContent && (
                                <ActionButtons
                                  onEdit={() => openEditModal('idCard', card, idx)}
                                  positionClass="top-4 right-4"
                                />
                              )}

                              <div className="p-6 flex-1 flex flex-col justify-between">
                                <div>
                                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mb-2 pr-10">
                                    {card.title}
                                  </h3>
                                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                                    {card.description}
                                  </p>
                                </div>

                                <div className="bg-white/90 rounded-2xl p-4 border border-slate-100 shadow-inner flex items-center justify-center">
                                  <img
                                    src={imgSrc}
                                    alt={card.title}
                                    onClick={() => setLightboxImage({ url: imgSrc, caption: card.title })}
                                    className="max-h-52 w-auto object-contain cursor-zoom-in hover:scale-[1.02] transition-transform"
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </FadeInSection>

                  {/* -----------------------------------------------------------------
                      หมวด 2: สุขภาพและประกันภัย
                     ----------------------------------------------------------------- */}
                  <FadeInSection delay="0.15s">
                    <div className={sectionWrapperGlass}>
                      {canManageContent && (
                        <SectionAdminToolbar onEditBanner={() => openBannerEditor('sec_health')} />
                      )}

                      <div className="flex flex-col items-center mb-6 sm:mb-8">
                        <SectionBanner
                          text={content.banners.sec_health?.title || 'สุขภาพและประกันภัย'}
                          variant="calendar"
                        />
                      </div>

                      <div className="space-y-6">
                        {/* การ์ดย่อย 2.1: ประกันอุบัติเหตุ */}
                        <div className="relative rounded-[1.75rem] bg-gradient-to-br from-rose-50/75 via-white to-pink-50/50 border border-rose-200/70 shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden">
                          <div className="h-1.5 w-full bg-gradient-to-r from-rose-500 to-pink-600" />
                          {canManageContent && (
                            <ActionButtons
                              onEdit={() => openEditModal('insurance', content.insuranceCard)}
                              positionClass="top-4 right-4"
                            />
                          )}

                          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                            <div className="lg:col-span-5">
                              <div className="w-full aspect-[4/5] rounded-2xl overflow-hidden border-2 border-dashed border-rose-200 bg-white/90 flex items-center justify-center shadow-inner">
                                {content.insuranceCard.image_url ? (
                                  <img
                                    src={formatImageUrl(content.insuranceCard.image_url)}
                                    alt={content.insuranceCard.title}
                                    onClick={() =>
                                      setLightboxImage({
                                        url: formatImageUrl(content.insuranceCard.image_url),
                                        caption: content.insuranceCard.title,
                                      })
                                    }
                                    className="w-full h-full object-cover cursor-zoom-in"
                                  />
                                ) : (
                                  <div className="text-center p-5">
                                    <div className="w-12 h-12 mx-auto mb-2.5 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 text-white flex items-center justify-center text-lg shadow">
                                      <i className="fas fa-file-medical" />
                                    </div>
                                    <p className="font-bold text-slate-800 text-sm">
                                      พื้นที่แสดงโปสเตอร์ประกันอุบัติเหตุ
                                    </p>
                                    <p className="text-xs text-slate-500 mt-1">แนะนำสัดส่วน 4:5 (1080 × 1350 px)</p>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="lg:col-span-7 space-y-4">
                              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 pr-10">
                                {content.insuranceCard.title}
                              </h3>
                              <p className="text-sm text-slate-600 leading-relaxed">
                                {content.insuranceCard.description}
                              </p>
                              <div className="p-4 rounded-2xl bg-white/90 border border-rose-200/80 text-xs sm:text-sm text-rose-900 leading-relaxed shadow-2xs">
                                <i className="fas fa-circle-info mr-1.5 text-rose-600" />
                                {content.insuranceCard.note}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* การ์ดย่อย 2.2: สายด่วนใกล้ใจ */}
                        <div className="relative rounded-[1.75rem] bg-gradient-to-br from-teal-50/75 via-white to-emerald-50/50 border border-teal-200/70 shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden">
                          <div className="h-1.5 w-full bg-gradient-to-r from-teal-500 to-emerald-600" />
                          {canManageContent && (
                            <ActionButtons
                              onEdit={() => openEditModal('counseling', content.counselingCard)}
                              positionClass="top-4 right-4"
                            />
                          )}

                          <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 pr-12">
                            <div className="space-y-2 max-w-2xl">
                              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                                {content.counselingCard.title}
                              </h3>
                              <p className="text-sm text-slate-600 leading-relaxed">
                                {content.counselingCard.description}
                              </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-2.5 shrink-0 min-w-[240px]">
                              <div className="px-4 py-3 rounded-2xl bg-white/90 border border-teal-200 text-xs sm:text-sm shadow-2xs">
                                <div className="font-bold text-teal-900">{content.counselingCard.hotlineLabel}</div>
                                <div className="text-teal-700 font-extrabold text-base whitespace-nowrap">
                                  {content.counselingCard.hotlineNumber}
                                </div>
                              </div>
                              <div className="px-4 py-3 rounded-2xl bg-white/90 border border-emerald-200 text-xs sm:text-sm shadow-2xs">
                                <div className="font-bold text-emerald-900">{content.counselingCard.extLabel}</div>
                                <div className="text-emerald-700 font-semibold whitespace-nowrap">
                                  {content.counselingCard.extNumber}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* การ์ดย่อย 2.3: คลินิก มจพ. */}
                        <div className="relative rounded-[1.75rem] bg-gradient-to-br from-indigo-50/75 via-white to-purple-50/50 border border-indigo-200/70 shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden">
                          <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 to-purple-600" />
                          {canManageContent && (
                            <ActionButtons
                              onEdit={() => openEditModal('clinic', content.clinicCard)}
                              positionClass="top-4 right-4"
                            />
                          )}

                          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                            <div className="lg:col-span-7 space-y-4 order-2 lg:order-1">
                              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 pr-10">
                                {content.clinicCard.title}
                              </h3>
                              <p className="text-sm text-slate-600 leading-relaxed">
                                {content.clinicCard.description}
                              </p>
                              <div className="pt-1">
                                <a
                                  href={content.clinicCard.linkUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs sm:text-sm font-semibold shadow-sm hover:opacity-95 transition"
                                >
                                  <i className="fas fa-arrow-up-right-from-square" />
                                  <span>{content.clinicCard.linkText}</span>
                                </a>
                              </div>
                            </div>

                            <div className="lg:col-span-5 order-1 lg:order-2">
                              <div className="w-full aspect-[4/5] rounded-2xl overflow-hidden border-2 border-dashed border-indigo-200 bg-white/90 flex items-center justify-center shadow-inner">
                                {content.clinicCard.image_url ? (
                                  <img
                                    src={formatImageUrl(content.clinicCard.image_url)}
                                    alt={content.clinicCard.title}
                                    onClick={() =>
                                      setLightboxImage({
                                        url: formatImageUrl(content.clinicCard.image_url),
                                        caption: content.clinicCard.title,
                                      })
                                    }
                                    className="w-full h-full object-cover cursor-zoom-in"
                                  />
                                ) : (
                                  <div className="text-center p-5">
                                    <div className="w-12 h-12 mx-auto mb-2.5 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center text-lg shadow">
                                      <i className="fas fa-stethoscope" />
                                    </div>
                                    <p className="font-bold text-slate-800 text-sm">
                                      พื้นที่แสดงโปสเตอร์คลินิก มจพ.
                                    </p>
                                    <p className="text-xs text-slate-500 mt-1">แนะนำสัดส่วน 4:5 (1080 × 1350 px)</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </FadeInSection>

                  {/* -----------------------------------------------------------------
                      หมวด 3: ศูนย์ที่พักเพื่อการเรียนรู้และสันทนาการ มจพ. (หอพักมหาวิทยาลัย)
                     ----------------------------------------------------------------- */}
                  <FadeInSection delay="0.18s">
                    <div className={sectionWrapperGlass}>
                      {canManageContent && (
                        <SectionAdminToolbar onEditBanner={() => openBannerEditor('sec_dorm')} />
                      )}

                      <div className="flex flex-col items-center mb-6 sm:mb-8">
                        <SectionBanner
                          text={content.banners.sec_dorm?.title || 'ที่พักนักศึกษาและสวัสดิการหอพัก'}
                          variant="website"
                        />
                      </div>

                      <div className="relative rounded-[1.75rem] bg-gradient-to-br from-sky-50/80 via-white to-indigo-50/50 border border-sky-200/70 shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden">
                        <div className="h-1.5 w-full bg-gradient-to-r from-sky-500 to-indigo-600" />
                        {canManageContent && (
                          <ActionButtons
                            onEdit={() => openEditModal('dorm', content.dormCard)}
                            positionClass="top-4 right-4"
                          />
                        )}

                        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                          <div className="lg:col-span-5">
                            <div className="w-full aspect-[4/5] rounded-2xl overflow-hidden border-2 border-dashed border-sky-200 bg-white/90 flex items-center justify-center shadow-inner">
                              {content.dormCard?.image_url ? (
                                <img
                                  src={formatImageUrl(content.dormCard.image_url)}
                                  alt={content.dormCard.title}
                                  onClick={() =>
                                    setLightboxImage({
                                      url: formatImageUrl(content.dormCard.image_url),
                                      caption: content.dormCard.title,
                                    })
                                  }
                                  className="w-full h-full object-cover cursor-zoom-in"
                                />
                              ) : (
                                <div className="text-center p-5">
                                  <div className="w-12 h-12 mx-auto mb-2.5 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center text-lg shadow">
                                    <i className="fas fa-building" />
                                  </div>
                                  <p className="font-bold text-slate-800 text-sm">
                                    พื้นที่แสดงโปสเตอร์หอพัก มจพ.
                                  </p>
                                  <p className="text-xs text-slate-500 mt-1">แนะนำสัดส่วน 4:5 (1080 × 1350 px)</p>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="lg:col-span-7 space-y-4">
                            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 pr-10">
                              {content.dormCard?.title}
                            </h3>
                            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                              {content.dormCard?.description}
                            </p>
                            <div className="pt-1">
                              <a
                                href={content.dormCard?.linkUrl || 'https://www.dorm.kmutnb.ac.th/index'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-sky-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold shadow-sm hover:opacity-95 transition"
                              >
                                <i className="fas fa-arrow-up-right-from-square" />
                                <span>{content.dormCard?.linkText || 'เข้าสู่เว็บไซต์ศูนย์ที่พักฯ (หอพัก มจพ.)'}</span>
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </FadeInSection>

                  {/* -----------------------------------------------------------------
                      หมวด 4: ทุนการศึกษา
                     ----------------------------------------------------------------- */}
                  <FadeInSection delay="0.2s">
                    <div className={sectionWrapperGlass}>
                      {canManageContent && (
                        <SectionAdminToolbar
                          onEditBanner={() => openBannerEditor('sec_scholarship')}
                          onAddItem={() =>
                            openEditModal(
                              'scholarship',
                              { title: '', description: '', linkText: 'คลิกดูรายละเอียด', url: '', theme: 'purple' },
                              null,
                              true
                            )
                          }
                          addLabel="เพิ่มการ์ดทุนการศึกษา"
                        />
                      )}

                      <div className="flex flex-col items-center mb-6 sm:mb-8">
                        <SectionBanner
                          text={content.banners.sec_scholarship?.title || 'ทุนการศึกษาและกองทุนกู้ยืมเพื่อการศึกษา'}
                          variant="website"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {content.scholarships.map((sch, idx) => {
                          const th = getTheme(sch.theme);
                          return (
                            <div
                              key={sch.id}
                              className={`relative rounded-[1.75rem] bg-gradient-to-br ${th.bg} border ${th.border} shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between`}
                            >
                              <div className={`h-1.5 w-full bg-gradient-to-r ${th.bar}`} />
                              {canManageContent && (
                                <ActionButtons
                                  onEdit={() => openEditModal('scholarship', sch, idx, false)}
                                  onDelete={() => handleDeleteArrayItem('scholarships', idx, sch.title)}
                                  positionClass="top-4 right-4"
                                />
                              )}

                              <div className="p-6 flex-1 flex flex-col justify-between">
                                <div>
                                  <div
                                    className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${th.bar} text-white flex items-center justify-center mb-4 shadow-sm`}
                                  >
                                    <i className="fas fa-graduation-cap text-base" />
                                  </div>
                                  <h3 className="font-extrabold text-slate-900 text-base mb-2 pr-16">
                                    {sch.title}
                                  </h3>
                                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">
                                    {sch.description}
                                  </p>
                                </div>

                                <a
                                  href={sch.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold ${th.accent} hover:opacity-80 transition`}
                                >
                                  <span>{sch.linkText}</span>
                                  <i className="fas fa-arrow-right" />
                                </a>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </FadeInSection>

                  {/* -----------------------------------------------------------------
                      หมวด 5: ช่องทางการติดต่อภายใน มจพ.
                     ----------------------------------------------------------------- */}
                  <FadeInSection delay="0.25s">
                    <div className={sectionWrapperGlass}>
                      {canManageContent && (
                        <SectionAdminToolbar
                          onEditBanner={() => openBannerEditor('sec_contacts')}
                          onAddItem={() =>
                            openEditModal(
                              'contact',
                              { name: '', sub: '', phone: '', hours: '', detail: '', theme: 'purple' },
                              null,
                              true
                            )
                          }
                          addLabel="เพิ่มหน่วยงานติดต่อ"
                        />
                      )}

                      <div className="flex flex-col items-center mb-6 sm:mb-8">
                        <SectionBanner
                          text={content.banners.sec_contacts?.title || 'ช่องทางการติดต่อภายใน มจพ.'}
                          variant="calendar"
                        />
                        {content.banners.sec_contacts?.subtitle && (
                          <p className="text-slate-500 font-medium text-xs sm:text-sm text-center -mt-4 md:-mt-8 mb-2 whitespace-pre-line">
                            {content.banners.sec_contacts.subtitle}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {content.contacts.map((c, idx) => {
                          const themesOrder = ['purple', 'pink', 'teal', 'blue', 'indigo', 'amber'];
                          const th = getTheme(c.theme || themesOrder[idx % themesOrder.length]);

                          return (
                            <div
                              key={c.id}
                              className={`relative rounded-[1.75rem] bg-gradient-to-br ${th.bg} border ${th.border} shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_18px_36px_rgba(147,51,234,0.09)] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between`}
                            >
                              <div className={`h-1.5 w-full bg-gradient-to-r ${th.bar}`} />

                              {canManageContent && (
                                <ActionButtons
                                  onEdit={() => openEditModal('contact', c, idx, false)}
                                  onDelete={() => handleDeleteArrayItem('contacts', idx, c.name)}
                                  positionClass="top-4 right-4"
                                />
                              )}

                              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-start gap-3 pr-16 mb-3">
                                    <div
                                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${th.bar} text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5`}
                                    >
                                      <i className={`fas ${th.icon} text-sm`} />
                                    </div>
                                    <div>
                                      <h3 className="font-extrabold text-slate-900 text-sm sm:text-base leading-snug">
                                        {c.name}
                                      </h3>
                                      <span
                                        className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${th.badge}`}
                                      >
                                        {c.sub}
                                      </span>
                                    </div>
                                  </div>

                                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                                    {c.detail}
                                  </p>
                                </div>

                                <div className="rounded-2xl bg-white/90 border border-slate-200/70 p-3 space-y-1.5 text-xs">
                                  <div className={`font-bold ${th.accent} flex items-start gap-2`}>
                                    <i className="fas fa-phone mt-0.5 shrink-0" />
                                    <span>{c.phone}</span>
                                  </div>
                                  <div className="text-slate-500 flex items-start gap-2">
                                    <i className="fas fa-clock mt-0.5 shrink-0" />
                                    <span>{c.hours}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </FadeInSection>
                </div>
              )}

              {/* =====================================================================
                  TAB 2: คู่มือนักศึกษา
                 ===================================================================== */}
              {activeTab === 'handbook' && (
                <div className="flex flex-col gap-6 sm:gap-8 md:gap-10">
                  {/* 1. การคิดค่าเฉลี่ยและสัญลักษณ์ */}
                  <FadeInSection delay="0.1s">
                    <div className={sectionWrapperGlass}>
                      {canManageContent && (
                        <SectionAdminToolbar onEditBanner={() => openBannerEditor('sec_grades')} />
                      )}

                      <div className="flex flex-col items-center mb-6 sm:mb-8">
                        <SectionBanner
                          text={content.banners.sec_grades?.title || 'การคิดค่าเฉลี่ยและความหมายสัญลักษณ์ผลการเรียน'}
                          variant="website"
                        />
                      </div>

                      <div className="rounded-[1.75rem] bg-white/90 backdrop-blur-xl border border-purple-100 shadow-sm p-6 sm:p-8">
                        <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-100 text-xs sm:text-sm text-slate-700 mb-6 leading-relaxed">
                          <i className="fas fa-calculator text-purple-600 mr-2" />
                          {content.gradeFormulaNote}
                        </div>

                        <div className="overflow-x-auto rounded-2xl border border-slate-200">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-gradient-to-r from-purple-100/80 via-indigo-50 to-pink-100/70 text-slate-800 text-xs sm:text-sm">
                                <th className="py-3.5 px-4 font-extrabold w-24 text-center">สัญลักษณ์</th>
                                <th className="py-3.5 px-4 font-extrabold w-24 text-center">แต้ม</th>
                                <th className="py-3.5 px-4 font-extrabold">ความหมายและเงื่อนไข</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm bg-white">
                              {content.gradeSymbols.map((g) => (
                                <tr key={g.id} className="hover:bg-purple-50/40 transition">
                                  <td className="py-3 px-4 text-center">
                                    <span
                                      className={`inline-block min-w-[46px] px-2.5 py-1 rounded-xl border font-extrabold ${getBadgeClass(
                                        g.color
                                      )}`}
                                    >
                                      {g.symbol}
                                    </span>
                                  </td>
                                  <td className="py-3 px-4 text-center font-extrabold text-slate-800">
                                    {g.point}
                                  </td>
                                  <td className="py-3 px-4 text-slate-700">{g.meaning}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </FadeInSection>

                  {/* 2. การขอลา */}
                  <FadeInSection delay="0.15s">
                    <div className={sectionWrapperGlass}>
                      {canManageContent && (
                        <SectionAdminToolbar
                          onEditBanner={() => openBannerEditor('sec_leave')}
                          onAddItem={() =>
                            openEditModal('leave', { title: '', details: '', theme: 'purple' }, null, true)
                          }
                          addLabel="เพิ่มประเภทการลา"
                        />
                      )}

                      <div className="flex flex-col items-center mb-6 sm:mb-8">
                        <SectionBanner
                          text={content.banners.sec_leave?.title || 'การขอลาและการกลับเข้าสู่การศึกษา'}
                          variant="calendar"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {content.leaveTypes.map((leave, idx) => {
                          const leaveThemes = ['rose', 'amber', 'purple', 'teal'];
                          const leaveIcons = ['fa-bed-pulse', 'fa-envelope-open-text', 'fa-pause-circle', 'fa-rotate-left'];
                          const th = getTheme(leave.theme || leaveThemes[idx % leaveThemes.length]);

                          return (
                            <div
                              key={leave.id}
                              className={`relative rounded-[1.75rem] bg-gradient-to-br ${th.bg} border ${th.border} shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden`}
                            >
                              <div className={`h-1.5 w-full bg-gradient-to-r ${th.bar}`} />
                              {canManageContent && (
                                <ActionButtons
                                  onEdit={() => openEditModal('leave', leave, idx, false)}
                                  onDelete={() => handleDeleteArrayItem('leaveTypes', idx, leave.title)}
                                  positionClass="top-4 right-4"
                                />
                              )}

                              <div className="p-6">
                                <div className="flex items-center gap-3 pr-16 mb-3.5">
                                  <div
                                    className={`w-10 h-10 rounded-xl bg-gradient-to-br ${th.bar} text-white flex items-center justify-center shrink-0 shadow-xs`}
                                  >
                                    <i className={`fas ${leaveIcons[idx % leaveIcons.length]} text-sm`} />
                                  </div>
                                  <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">
                                    {leave.title}
                                  </h3>
                                </div>

                                <div className="rounded-2xl bg-white/85 border border-white p-4 text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                                  {leave.details}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </FadeInSection>

                  {/* 3. ข้อควรรู้สำคัญและการจำแนกสภาพนักศึกษา */}
                  <FadeInSection delay="0.2s">
                    <div className={sectionWrapperGlass}>
                      {canManageContent && (
                        <SectionAdminToolbar onEditBanner={() => openBannerEditor('sec_rules')} />
                      )}

                      <div className="flex flex-col items-center mb-6 sm:mb-8">
                        <SectionBanner
                          text={content.banners.sec_rules?.title || 'ข้อควรรู้สำคัญและการจำแนกสภาพนักศึกษา'}
                          variant="website"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
                        {content.importantRulesTop.map((rule, idx) => {
                          const topThemes = ['indigo', 'purple', 'pink', 'rose'];
                          const th = getTheme(rule.theme || topThemes[idx % topThemes.length]);
                          return (
                            <div
                              key={rule.id}
                              className={`relative rounded-[1.5rem] bg-gradient-to-br ${th.bg} border ${th.border} shadow-xs overflow-hidden`}
                            >
                              <div className={`h-1.5 w-full bg-gradient-to-r ${th.bar}`} />
                              {canManageContent && (
                                <ActionButtons
                                  onEdit={() => openEditModal('ruleTop', rule, idx, false)}
                                  positionClass="top-3.5 right-3.5"
                                />
                              )}
                              <div className="p-5">
                                <div className={`${th.accent} font-extrabold text-sm mb-2 pr-9`}>
                                  {rule.title}
                                </div>
                                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                  {rule.description}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {content.importantRulesBottom.map((rule, idx) => {
                          const botThemes = ['indigo', 'amber', 'rose', 'teal'];
                          const botIcons = ['fa-user-tag', 'fa-gavel', 'fa-user-xmark', 'fa-user-check'];
                          const th = getTheme(rule.theme || botThemes[idx % botThemes.length]);
                          return (
                            <div
                              key={rule.id}
                              className={`relative rounded-[1.5rem] bg-gradient-to-br ${th.bg} border ${th.border} shadow-xs overflow-hidden`}
                            >
                              <div className={`h-1 w-full bg-gradient-to-r ${th.bar}`} />
                              {canManageContent && (
                                <ActionButtons
                                  onEdit={() => openEditModal('ruleBottom', rule, idx, false)}
                                  positionClass="top-3.5 right-3.5"
                                />
                              )}
                              <div className="p-5 sm:p-6">
                                <div className="flex items-center gap-2.5 pr-10 mb-2.5">
                                  <div
                                    className={`w-8 h-8 rounded-lg bg-gradient-to-br ${th.bar} text-white flex items-center justify-center shrink-0 text-xs`}
                                  >
                                    <i className={`fas ${botIcons[idx % botIcons.length]}`} />
                                  </div>
                                  <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
                                    {rule.title}
                                  </h3>
                                </div>
                                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                  {rule.description}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </FadeInSection>

                  {/* 4. เกียรตินิยม และเกียรติและศักดิ์ */}
                  <FadeInSection delay="0.25s">
                    <div className={sectionWrapperGlass}>
                      {canManageContent && (
                        <SectionAdminToolbar onEditBanner={() => openBannerEditor('sec_honors')} />
                      )}

                      <div className="flex flex-col items-center mb-6 sm:mb-8">
                        <SectionBanner
                          text={content.banners.sec_honors?.title || 'หลักเกณฑ์การได้เกียรตินิยม และเกียรติและศักดิ์'}
                          variant="calendar"
                        />
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-5 relative rounded-[1.75rem] bg-gradient-to-br from-amber-50/80 via-white to-orange-50/50 border border-amber-200/80 shadow-sm overflow-hidden flex flex-col justify-between">
                          <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 to-orange-600" />
                          {canManageContent && (
                            <ActionButtons
                              onEdit={() => openEditModal('honors', content.honorsCard)}
                              positionClass="top-4 right-4"
                            />
                          )}

                          <div className="p-6 flex-1 flex flex-col justify-between">
                            <div>
                              <h3 className="font-extrabold text-slate-900 text-base sm:text-lg mb-4 pr-10 flex items-center gap-2">
                                <i className="fas fa-award text-amber-500" />
                                <span>{content.honorsCard.title}</span>
                              </h3>

                              <div className="grid grid-cols-2 gap-3 mb-4">
                                <div className="bg-white rounded-2xl p-4 border border-amber-200 text-center shadow-2xs">
                                  <div className="text-xs font-bold text-amber-700 mb-1">เกียรตินิยมอันดับ 1</div>
                                  <div className="text-2xl font-extrabold text-slate-900 whitespace-nowrap">
                                    {content.honorsCard.firstClassGpa}
                                  </div>
                                </div>
                                <div className="bg-white rounded-2xl p-4 border border-orange-200 text-center shadow-2xs">
                                  <div className="text-xs font-bold text-orange-700 mb-1">เกียรตินิยมอันดับ 2</div>
                                  <div className="text-2xl font-extrabold text-slate-900 whitespace-nowrap">
                                    {content.honorsCard.secondClassGpa}
                                  </div>
                                </div>
                              </div>

                              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                                {content.honorsCard.conditions}
                              </p>
                            </div>

                            <div className="mt-4 p-3.5 rounded-xl bg-amber-100/60 border border-amber-200/70 text-xs text-amber-950 leading-relaxed">
                              <i className="fas fa-info-circle mr-1.5 text-amber-600" />
                              {content.honorsCard.note}
                            </div>
                          </div>
                        </div>

                        <div className="lg:col-span-7 relative rounded-[1.75rem] bg-gradient-to-br from-purple-50/70 via-white to-indigo-50/40 border border-purple-200/70 shadow-sm overflow-hidden">
                          <div className="h-1.5 w-full bg-gradient-to-r from-purple-600 to-indigo-600" />
                          {canManageContent && (
                            <ActionButtons
                              onEdit={() =>
                                openEditModal('dignity', {
                                  ...content.dignityCard,
                                  conditionsText: (content.dignityCard.conditions || []).join('\n'),
                                })
                              }
                              positionClass="top-4 right-4"
                            />
                          )}

                          <div className="p-6">
                            <h3 className="font-extrabold text-slate-900 text-base sm:text-lg mb-2 pr-10 flex items-center gap-2">
                              <i className="fas fa-scale-balanced text-purple-600" />
                              <span>{content.dignityCard.title}</span>
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                              {content.dignityCard.summary}
                            </p>

                            <div className="space-y-2 mb-4">
                              {(content.dignityCard.conditions || []).map((cond, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-start gap-3 bg-white/90 p-3 rounded-xl border border-purple-100 text-xs sm:text-sm text-slate-700"
                                >
                                  <span className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                                    {idx + 1}
                                  </span>
                                  <span className="leading-relaxed">{cond}</span>
                                </div>
                              ))}
                            </div>

                            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200/80 text-xs text-rose-900 leading-relaxed">
                              {content.dignityCard.penalty}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </FadeInSection>

                  {/* 5. เกรดเฉลี่ยพื้นฐาน */}
                  <FadeInSection delay="0.3s">
                    <div className={sectionWrapperGlass}>
                      {canManageContent && (
                        <SectionAdminToolbar onEditBanner={() => openBannerEditor('sec_basegpa')} />
                      )}

                      <div className="flex flex-col items-center mb-6 sm:mb-8">
                        <SectionBanner
                          text={content.banners.sec_basegpa?.title || 'เกรดเฉลี่ยพื้นฐานและเงื่อนไขการพ้นสภาพ'}
                          variant="website"
                        />
                      </div>

                      <div className="relative rounded-[1.75rem] bg-white/90 border border-indigo-100 shadow-sm p-6 sm:p-8">
                        {canManageContent && (
                          <ActionButtons onEdit={() => openEditModal('baseGpa', content.baseGpaCard)} />
                        )}

                        <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mb-2 pr-12">
                          {content.baseGpaCard.title}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed mb-6">
                          {content.baseGpaCard.description}
                        </p>

                        <div className="w-full rounded-2xl overflow-hidden border-2 border-dashed border-indigo-200 bg-indigo-50/30 flex items-center justify-center min-h-[260px]">
                          {content.baseGpaCard.image_url ? (
                            <img
                              src={formatImageUrl(content.baseGpaCard.image_url)}
                              alt={content.baseGpaCard.title}
                              onClick={() =>
                                setLightboxImage({
                                  url: formatImageUrl(content.baseGpaCard.image_url),
                                  caption: content.baseGpaCard.title,
                                })
                              }
                              className="w-full max-h-[560px] object-contain cursor-zoom-in"
                            />
                          ) : (
                            <div className="text-center p-8">
                              <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center text-xl shadow">
                                <i className="fas fa-table-cells" />
                              </div>
                              <p className="font-bold text-slate-800 text-sm">
                                พื้นที่แสดงภาพกราฟิกตาราง “เกรดเฉลี่ยพื้นฐาน”
                              </p>
                              <p className="text-xs text-slate-500 mt-1">
                                กดปุ่มแก้ไขมุมขวาบนของการ์ดนี้เพื่ออัปโหลดภาพขึ้น Supabase
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </FadeInSection>

                  {/* 6. ค่าบำรุงการศึกษา */}
                  <FadeInSection delay="0.35s">
                    <div className={sectionWrapperGlass}>
                      {canManageContent && (
                        <SectionAdminToolbar onEditBanner={() => openBannerEditor('sec_tuition')} />
                      )}

                      <div className="flex flex-col items-center mb-6 sm:mb-8">
                        <SectionBanner
                          text={content.banners.sec_tuition?.title || 'ค่าบำรุงการศึกษาหลักสูตรปริญญาตรี'}
                          variant="calendar"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
                        {content.tuitionItems.map((item, idx) => {
                          const tuitionThemes = ['purple', 'pink', 'amber', 'teal'];
                          const th = getTheme(item.theme || tuitionThemes[idx % tuitionThemes.length]);

                          return (
                            <div
                              key={item.id}
                              className={`relative rounded-[1.5rem] bg-gradient-to-br ${th.bg} border ${th.border} shadow-xs overflow-hidden flex flex-col justify-between`}
                            >
                              <div className={`h-1.5 w-full bg-gradient-to-r ${th.bar}`} />
                              {canManageContent && (
                                <ActionButtons
                                  onEdit={() => openEditModal('tuition', item, idx)}
                                  positionClass="top-3.5 right-3.5"
                                />
                              )}

                              <div className="p-5">
                                <div className={`text-xs font-extrabold ${th.accent} mb-2.5 pr-10 leading-snug`}>
                                  {item.label}
                                </div>
                                <div className="text-lg xl:text-xl font-extrabold text-slate-900 whitespace-nowrap">
                                  {item.amount}
                                </div>
                                <div className="text-xs text-slate-500 mt-1.5">{item.sub}</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="text-xs sm:text-sm text-slate-700 bg-white/90 p-4 rounded-2xl border border-purple-100 leading-relaxed shadow-2xs">
                        <i className="fas fa-circle-info mr-1.5 text-purple-600" />
                        {content.tuitionNote}
                      </div>
                    </div>
                  </FadeInSection>

                  {/* 7. ค่าธรรมเนียมเอกสารการศึกษา */}
                  <FadeInSection delay="0.4s">
                    <div className={sectionWrapperGlass}>
                      {canManageContent && (
                        <SectionAdminToolbar
                          onEditBanner={() => openBannerEditor('sec_docs')}
                          onAddItem={() =>
                            openEditModal(
                              'docFee',
                              { name: '', fee: '40 บาท', time: '1 วันทำการ', photo: 'ไม่ต้องใช้รูปถ่าย', note: '' },
                              null,
                              true
                            )
                          }
                          addLabel="เพิ่มรายการเอกสาร"
                        />
                      )}

                      <div className="flex flex-col items-center mb-6 sm:mb-8">
                        <SectionBanner
                          text={content.banners.sec_docs?.title || 'ค่าธรรมเนียมและระยะเวลารอรับเอกสารการศึกษา'}
                          variant="website"
                        />
                      </div>

                      <div className="rounded-[1.75rem] bg-white/90 border border-purple-100 shadow-sm p-6 sm:p-8">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
                          <p className="text-xs sm:text-sm text-slate-600">
                            เมื่อยื่นคำร้องแล้วต้องมารับเอกสารคืนภายใน <strong>90 วัน</strong> มิฉะนั้นกลุ่มงานทะเบียนฯ จะไม่เก็บรักษาไว้ให้
                          </p>
                          <input
                            type="text"
                            placeholder="ค้นหาเอกสาร เช่น Transcript..."
                            value={docQuery}
                            onChange={(e) => setDocQuery(e.target.value)}
                            className="w-full sm:w-64 px-4 py-2 rounded-full border border-purple-200 text-sm focus:border-purple-500 focus:outline-none"
                          />
                        </div>

                        <div className="overflow-x-auto rounded-2xl border border-slate-200">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-gradient-to-r from-purple-100/80 via-indigo-50 to-pink-100/70 text-slate-800 text-xs sm:text-sm">
                                <th className="py-3.5 px-4 font-extrabold">ประเภทเอกสาร</th>
                                <th className="py-3.5 px-4 font-extrabold text-center">ค่าธรรมเนียม</th>
                                <th className="py-3.5 px-4 font-extrabold">ระยะเวลา</th>
                                <th className="py-3.5 px-4 font-extrabold">รูปถ่าย</th>
                                <th className="py-3.5 px-4 font-extrabold">หมายเหตุ</th>
                                {canManageContent && <th className="py-3.5 px-4 font-extrabold text-center">จัดการ</th>}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm bg-white">
                              {filteredDocs.map((doc, i) => {
                                const realIdx = content.documentFees.findIndex((x) => x.id === doc.id);
                                return (
                                  <tr key={doc.id || i} className="hover:bg-purple-50/40 transition">
                                    <td className="py-3.5 px-4 font-semibold text-slate-800">{doc.name}</td>
                                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                      <span className="inline-block px-3 py-1 rounded-full bg-purple-100 text-purple-800 font-extrabold text-xs">
                                        {doc.fee}
                                      </span>
                                    </td>
                                    <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">{doc.time}</td>
                                    <td className="py-3.5 px-4 text-slate-700">{doc.photo}</td>
                                    <td className="py-3.5 px-4 text-slate-500">{doc.note}</td>
                                    {canManageContent && (
                                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                        <div className="inline-flex items-center gap-1.5">
                                          <button
                                            type="button"
                                            onClick={() => openEditModal('docFee', doc, realIdx, false)}
                                            title="แก้ไข"
                                            className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-900 text-white inline-flex items-center justify-center transition"
                                          >
                                            <i className="fas fa-pen-to-square text-xs" />
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleDeleteArrayItem('documentFees', realIdx, doc.name)}
                                            title="ลบ"
                                            className="w-8 h-8 rounded-xl bg-rose-500 hover:bg-rose-600 text-white inline-flex items-center justify-center transition"
                                          >
                                            <i className="fas fa-trash text-xs" />
                                          </button>
                                        </div>
                                      </td>
                                    )}
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </FadeInSection>

                  {/* 8. ระเบียบการแต่งกาย */}
                  <FadeInSection delay="0.45s">
                    <div className={sectionWrapperGlass}>
                      {canManageContent && (
                        <SectionAdminToolbar
                          onEditBanner={() => openBannerEditor('sec_dress')}
                          onAddItem={() =>
                            openEditModal('dressPhoto', { image_url: '', caption: '' }, null, true)
                          }
                          addLabel="เพิ่มรูปภาพการแต่งกาย"
                        />
                      )}

                      <div className="flex flex-col items-center mb-6 sm:mb-8">
                        <SectionBanner
                          text={content.banners.sec_dress?.title || 'ระเบียบการแต่งกายและเครื่องแบบนักศึกษา'}
                          variant="calendar"
                        />
                      </div>

                      <div className="relative rounded-[1.75rem] bg-white/90 border border-purple-100 shadow-sm p-6 sm:p-8 mb-6">
                        {canManageContent && (
                          <ActionButtons onEdit={() => openEditModal('dressIntro', content.dressCodeIntro)} />
                        )}
                        <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mb-2 pr-12">
                          {content.dressCodeIntro.title}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {content.dressCodeIntro.description}
                        </p>
                      </div>

                      {content.dressCodeGallery && content.dressCodeGallery.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                          {content.dressCodeGallery.map((item, idx) => (
                            <div
                              key={item.id}
                              onClick={() =>
                                setLightboxImage({
                                  url: formatImageUrl(item.image_url),
                                  caption: item.caption,
                                })
                              }
                              className="relative rounded-[1.75rem] bg-white border border-purple-100 shadow-sm overflow-hidden cursor-zoom-in flex flex-col group"
                            >
                              {canManageContent && (
                                <ActionButtons
                                  onEdit={() => openEditModal('dressPhoto', item, idx, false)}
                                  onDelete={() =>
                                    handleDeleteArrayItem('dressCodeGallery', idx, item.caption || 'รูปการแต่งกาย')
                                  }
                                />
                              )}
                              <div className="aspect-[3/4] bg-slate-100 overflow-hidden">
                                <img
                                  src={formatImageUrl(item.image_url)}
                                  alt={item.caption || 'ระเบียบการแต่งกาย'}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                              </div>
                              {item.caption && (
                                <div className="p-4 text-center font-bold text-slate-800 text-sm bg-white">
                                  {item.caption}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-2xl border-2 border-dashed border-purple-200 bg-white/70 p-8 text-center">
                          <p className="font-bold text-slate-800 text-sm mb-1">
                            ยังไม่มีรูปภาพตัวอย่างการแต่งกายในฐานข้อมูล
                          </p>
                          <p className="text-xs text-slate-500">
                            แอดมินสามารถกดปุ่ม “+ เพิ่มรูปภาพการแต่งกาย” ด้านบนเพื่ออัปโหลดภาพขึ้น Supabase ได้ทีละรูป
                          </p>
                        </div>
                      )}
                    </div>
                  </FadeInSection>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* =====================================================================
          LIGHTBOX MODAL
         ===================================================================== */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 z-[130] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-slate-900/70 text-white hover:bg-slate-900 flex items-center justify-center"
              >
                ✕
              </button>
              <img
                src={lightboxImage.url}
                alt={lightboxImage.caption || 'ภาพขยาย'}
                className="w-full max-h-[82vh] object-contain bg-slate-100"
              />
              {lightboxImage.caption && (
                <div className="p-4 text-center font-bold text-slate-800 text-sm bg-white">
                  {lightboxImage.caption}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          MODAL ฟอร์มเพิ่ม / แก้ไขข้อมูล (UI มาตรฐานเดียวกับหน้าอื่นในเว็บไซต์)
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
              className="relative z-10 bg-white w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-[1.75rem] sm:rounded-[2rem] p-5 sm:p-6 md:p-8 shadow-2xl border border-slate-100 space-y-4"
            >
              {/* หัวข้อ Modal แบบมาตรฐาน */}
              <div className="flex justify-between items-center border-b border-slate-100 pb-3 sm:pb-4 gap-2">
                <h3 className="text-base sm:text-xl font-extrabold text-slate-900">
                  {isNewItem ? '✨ เพิ่มข้อมูลใหม่' : '✏️ แก้ไขข้อมูล'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="text-slate-400 hover:text-slate-700 font-bold text-lg bg-slate-50 hover:bg-slate-100 w-8 h-8 rounded-full flex items-center justify-center transition-colors shrink-0"
                >
                  ✕
                </button>
              </div>

              {/* โหมด: แก้ไขส่วนหัวหน้าเว็บ */}
              {modalMode === 'header' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">หัวข้อหลัก *</label>
                    <input
                      type="text"
                      required
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">พาดหัวย่อย</label>
                    <input
                      type="text"
                      value={formData.subtitle || ''}
                      onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">รายละเอียด</label>
                    <textarea
                      rows="3"
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">ลิงก์ดาวน์โหลดคู่มือนักศึกษา</label>
                    <input
                      type="url"
                      value={formData.manualPdfUrl || ''}
                      onChange={(e) => setFormData({ ...formData, manualPdfUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              )}

              {/* โหมด: แก้ไขข้อความแบนเนอร์ */}
              {modalMode === 'banner' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">ชื่อแบนเนอร์ *</label>
                    <input
                      type="text"
                      required
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">คำอธิบายแบนเนอร์</label>
                    <textarea
                      rows="2"
                      value={formData.subtitle || ''}
                      onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              )}

              {/* โหมด: บัตรนักศึกษา / สมุดบัญชี */}
              {modalMode === 'idCard' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">หัวข้อ *</label>
                    <input
                      type="text"
                      required
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">รายละเอียด</label>
                    <textarea
                      rows="4"
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="รายละเอียดเนื้อหา..."
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <ImageUploadBox
                    label="อัปโหลดรูปภาพหน้าปก"
                    ratioHint="แนะนำสัดส่วน 16:10 (800 x 500 px)"
                    imageUrl={formData.image_url}
                    isUploading={isUploading}
                    onFileChange={(e) => handleImageUpload(e, 'image_url')}
                    onUrlChange={(val) => setFormData({ ...formData, image_url: val })}
                  />
                </div>
              )}

              {/* โหมด: ประกันอุบัติเหตุ / คลินิก / หอพัก / เกรดเฉลี่ยพื้นฐาน */}
              {(modalMode === 'insurance' ||
                modalMode === 'clinic' ||
                modalMode === 'dorm' ||
                modalMode === 'baseGpa') && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">หัวข้อ *</label>
                    <input
                      type="text"
                      required
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">รายละเอียดประชาสัมพันธ์</label>
                    <textarea
                      rows="4"
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="รายละเอียดเนื้อหา..."
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  {modalMode === 'insurance' && (
                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">เอกสารที่ใช้เบิก / หมายเหตุ</label>
                      <textarea
                        rows="3"
                        value={formData.note || ''}
                        onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                        className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  )}
                  {(modalMode === 'clinic' || modalMode === 'dorm') && (
                    <>
                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">ข้อความปุ่มลิงก์</label>
                        <input
                          type="text"
                          value={formData.linkText || ''}
                          onChange={(e) => setFormData({ ...formData, linkText: e.target.value })}
                          className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">ลิงก์เว็บไซต์ปลายทาง</label>
                        <input
                          type="url"
                          value={formData.linkUrl || ''}
                          onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
                          placeholder="https://..."
                          className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                        />
                      </div>
                    </>
                  )}
                  <ImageUploadBox
                    label="อัปโหลดรูปภาพกราฟิก"
                    ratioHint={modalMode === 'baseGpa' ? 'แนะนำแนวนอน 16:9 (1200 x 675 px)' : 'แนะนำสัดส่วน 4:5 (1080 x 1350 px)'}
                    imageUrl={formData.image_url}
                    isUploading={isUploading}
                    onFileChange={(e) => handleImageUpload(e, 'image_url')}
                    onUrlChange={(val) => setFormData({ ...formData, image_url: val })}
                  />
                </div>
              )}

              {/* โหมด: สายด่วนใกล้ใจ */}
              {modalMode === 'counseling' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">หัวข้อ *</label>
                    <input
                      type="text"
                      required
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">รายละเอียด</label>
                    <textarea
                      rows="3"
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">เบอร์สายด่วน</label>
                      <input
                        type="text"
                        value={formData.hotlineNumber || ''}
                        onChange={(e) => setFormData({ ...formData, hotlineNumber: e.target.value })}
                        className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">เบอร์ติดต่อภายใน</label>
                      <input
                        type="text"
                        value={formData.extNumber || ''}
                        onChange={(e) => setFormData({ ...formData, extNumber: e.target.value })}
                        className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* โหมด: ทุนการศึกษา */}
              {modalMode === 'scholarship' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">โทนสีการ์ด</label>
                    <select
                      value={formData.theme || 'purple'}
                      onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-purple-500"
                    >
                      <option value="amber">สีส้ม-อำพัน (Amber)</option>
                      <option value="purple">สีม่วง (Purple)</option>
                      <option value="indigo">สีน้ำเงิน-คราม (Indigo)</option>
                      <option value="pink">สีชมพู (Pink)</option>
                      <option value="teal">สีเขียวมรกต (Teal)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">หัวข้อทุนการศึกษา *</label>
                    <input
                      type="text"
                      required
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="เช่น ทุนการศึกษาระดับคณะ"
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">รายละเอียด</label>
                    <textarea
                      rows="3"
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="รายละเอียดเนื้อหา..."
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">ข้อความปุ่มลิงก์</label>
                    <input
                      type="text"
                      value={formData.linkText || ''}
                      onChange={(e) => setFormData({ ...formData, linkText: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">ลิงก์ปลายทาง (URL) *</label>
                    <input
                      type="url"
                      required
                      value={formData.url || ''}
                      onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                      placeholder="https://..."
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              )}

              {/* โหมด: ช่องทางการติดต่อ */}
              {modalMode === 'contact' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">ชื่อหน่วยงาน *</label>
                    <input
                      type="text"
                      required
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">สถานที่ตั้ง / ชั้นอาคาร</label>
                    <input
                      type="text"
                      value={formData.sub || ''}
                      onChange={(e) => setFormData({ ...formData, sub: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">รายละเอียดบริการ</label>
                    <textarea
                      rows="3"
                      value={formData.detail || ''}
                      onChange={(e) => setFormData({ ...formData, detail: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">หมายเลขโทรศัพท์</label>
                      <input
                        type="text"
                        value={formData.phone || ''}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">เวลาทำการ</label>
                      <input
                        type="text"
                        value={formData.hours || ''}
                        onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                        className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* โหมด: การขอลา */}
              {modalMode === 'leave' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">หัวข้อประเภทการลา *</label>
                    <input
                      type="text"
                      required
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">รายละเอียด</label>
                    <textarea
                      rows="5"
                      value={formData.details || ''}
                      onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                      placeholder="รายละเอียดเนื้อหา..."
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              )}

              {/* โหมด: ข้อควรรู้ / ระเบียบการแต่งกาย (คำอธิบาย) */}
              {(modalMode === 'ruleTop' || modalMode === 'ruleBottom' || modalMode === 'dressIntro') && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">หัวข้อ *</label>
                    <input
                      type="text"
                      required
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">รายละเอียด</label>
                    <textarea
                      rows="4"
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="รายละเอียดเนื้อหา..."
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              )}

              {/* โหมด: เกียรตินิยม */}
              {modalMode === 'honors' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">หัวข้อ *</label>
                    <input
                      type="text"
                      required
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">เกียรตินิยมอันดับ 1</label>
                      <input
                        type="text"
                        value={formData.firstClassGpa || ''}
                        onChange={(e) => setFormData({ ...formData, firstClassGpa: e.target.value })}
                        className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">เกียรตินิยมอันดับ 2</label>
                      <input
                        type="text"
                        value={formData.secondClassGpa || ''}
                        onChange={(e) => setFormData({ ...formData, secondClassGpa: e.target.value })}
                        className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">เงื่อนไข</label>
                    <textarea
                      rows="3"
                      value={formData.conditions || ''}
                      onChange={(e) => setFormData({ ...formData, conditions: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">หมายเหตุ</label>
                    <textarea
                      rows="2"
                      value={formData.note || ''}
                      onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              )}

              {/* โหมด: เกียรติและศักดิ์ */}
              {modalMode === 'dignity' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">หัวข้อ *</label>
                    <input
                      type="text"
                      required
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">คำอธิบายสรุป</label>
                    <textarea
                      rows="2"
                      value={formData.summary || ''}
                      onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                      เงื่อนไขรายข้อ (ขึ้นบรรทัดใหม่เพื่อแยกข้อ)
                    </label>
                    <textarea
                      rows="5"
                      value={formData.conditionsText || ''}
                      onChange={(e) => setFormData({ ...formData, conditionsText: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">บทลงโทษ</label>
                    <textarea
                      rows="2"
                      value={formData.penalty || ''}
                      onChange={(e) => setFormData({ ...formData, penalty: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              )}

              {/* โหมด: ค่าบำรุงการศึกษา */}
              {modalMode === 'tuition' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">ประเภทนักศึกษา / ภาคเรียน *</label>
                    <input
                      type="text"
                      required
                      value={formData.label || ''}
                      onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">อัตราค่าบำรุงการศึกษา *</label>
                    <input
                      type="text"
                      required
                      value={formData.amount || ''}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">รายละเอียดเพิ่มเติม</label>
                    <input
                      type="text"
                      value={formData.sub || ''}
                      onChange={(e) => setFormData({ ...formData, sub: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              )}

              {/* โหมด: ค่าธรรมเนียมเอกสาร */}
              {modalMode === 'docFee' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">ประเภทเอกสาร *</label>
                    <input
                      type="text"
                      required
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ค่าธรรมเนียม</label>
                      <input
                        type="text"
                        value={formData.fee || ''}
                        onChange={(e) => setFormData({ ...formData, fee: e.target.value })}
                        className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ระยะเวลาดำเนินการ</label>
                      <input
                        type="text"
                        value={formData.time || ''}
                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                        className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">ข้อกำหนดรูปถ่าย</label>
                    <input
                      type="text"
                      value={formData.photo || ''}
                      onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">หมายเหตุ</label>
                    <input
                      type="text"
                      value={formData.note || ''}
                      onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              )}

              {/* โหมด: เพิ่ม/แก้ไขรูปภาพการแต่งกาย */}
              {modalMode === 'dressPhoto' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                      คำบรรยายใต้ภาพ *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="เช่น ชุดนักศึกษาปกติชาย / ชุดปฏิบัติการ..."
                      value={formData.caption || ''}
                      onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <ImageUploadBox
                    label="อัปโหลดรูปภาพหน้าปก"
                    ratioHint="แนะนำสัดส่วนแนวตั้ง 3:4 (600 x 800 px)"
                    imageUrl={formData.image_url}
                    isUploading={isUploading}
                    onFileChange={(e) => handleImageUpload(e, 'image_url')}
                    onUrlChange={(val) => setFormData({ ...formData, image_url: val })}
                  />
                </div>
              )}

              {/* ปุ่มด้านล่าง Modal */}
              <div className="flex justify-end items-center gap-3 pt-4 border-t border-slate-100 mt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={submitting || isUploading}
                  className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting || isUploading}
                  className="px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-[#0f172a] hover:bg-purple-700 disabled:opacity-50 transition-colors flex items-center gap-2 shadow-md"
                >
                  {(submitting || isUploading) && (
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

// ==========================================
// 📌 Component กล่องอัปโหลดรูปภาพมาตรฐาน
// ==========================================
function ImageUploadBox({ label, ratioHint, imageUrl, isUploading, onFileChange, onUrlChange }) {
  return (
    <div className="border border-slate-200 p-4 rounded-2xl bg-slate-50/70 space-y-3">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <label className="block text-xs sm:text-sm font-bold text-slate-800">{label}</label>
        <span className="text-[11px] font-medium text-slate-500 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs">
          💡 {ratioHint}
        </span>
      </div>

      <input
        type="file"
        accept="image/*"
        onChange={onFileChange}
        disabled={isUploading}
        className="block w-full text-xs sm:text-sm text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs sm:file:text-sm file:font-bold file:bg-purple-100/80 file:text-purple-700 hover:file:bg-purple-200/80 cursor-pointer"
      />

      {isUploading && (
        <p className="text-xs sm:text-sm text-purple-600 font-medium animate-pulse">
          กำลังอัปโหลดรูปภาพ...
        </p>
      )}

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          หรือวางลิงก์รูปภาพ (URL)
        </label>
        <input
          type="url"
          value={imageUrl || ''}
          onChange={(e) => onUrlChange(e.target.value)}
          placeholder="https://..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-purple-500"
        />
      </div>

      {imageUrl && (
        <div className="pt-2 border-t border-slate-200/80">
          <p className="text-xs text-slate-400 mb-1.5">รูปภาพปัจจุบัน:</p>
          <img
            src={formatImageUrl(imageUrl)}
            alt="Preview"
            className="h-32 w-auto object-cover rounded-xl border border-slate-200 bg-white"
          />
        </div>
      )}
    </div>
  );
}