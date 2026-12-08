import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from 'framer-motion';
import { supabase } from '../supabaseClient';
import { useAuth } from '../contexts/AuthContext';

import { AuroraBackground, SectionBanner, CloudLoader } from '../components/ThemeElements';
import ThailandAlumniMap from '../components/ThailandAlumniMap';

import bmeAlumniBar from '../assets/BME_WebBar.png';
import bmeLogo from '../assets/bme_Logo.png';
import bmeMascot from '../assets/bme_mascot.png';

const DEFAULT_LOCATION = {
  location_banner: 'สถานที่ตั้งสาขาวิชา',
  location_title: 'สาขาวิชาวิศวกรรมชีวการแพทย์ (BME KMUTNB)',
  location_building: 'ภาควิชาฟิสิกส์อุตสาหกรรมและอุปกรณ์การแพทย์ ชั้น 2–4 อาคาร 78 (อาคารปฏิบัติการวิทยาศาสตร์)',
  location_address:
    'คณะวิทยาศาสตร์ประยุกต์ มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ 1518 ถนนประชาราษฎร์ 1 แขวงวงศ์สว่าง เขตบางซื่อ กรุงเทพฯ 10800',
  location_hours: 'วันจันทร์ – วันศุกร์ เวลา 08.30 – 16.30 น. (ยกเว้นวันหยุดนักขัตฤกษ์)',
  location_embed_url:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3874.331165951839!2d100.5117128758962!3d13.819142195729805!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x30e29b877800c9af%3A0xd754c571fc7177b!2z4Lih4Lir4Liy4Lin4Li04LiX4Lii4Liy4Lil4Lix4Lii4LmA4LiX4LiE4LmC4LiZ4LmC4Lil4Lii4Li14Lie4Lij4Liw4LiI4Lit4Lih4LmA4LiB4Lil4LmJ4Liy4Lie4Lij4Liw4LiZ4LiE4Lij4LmA4Lir4LiZ4Li34Lit!5e0!3m2!1sth!2sth!4v1700000000000!5m2!1sth!2sth'
};

// ค่าเริ่มต้นสำหรับเคาท์ดาวน์ (เปิดเทอม 1 ปีการศึกษา 2570)
const DEFAULT_COUNTDOWN_ISO = '2027-07-05T08:30:00+07:00';

const formatDate = (dateString) => {
  if (!dateString) return '';
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return String(dateString);
  return d.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
};

// แปลง ISO String เป็นค่าสำหรับ <input type="datetime-local" /> ตามเวลาเครื่องผู้ใช้
const toDatetimeLocalValue = (isoStr) => {
  const d = new Date(isoStr || DEFAULT_COUNTDOWN_ISO);
  if (Number.isNaN(d.getTime())) return '2027-07-05T08:30';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// ==========================================
// 📌 Components เอฟเฟกต์พิเศษ (Slot Machine, Word Cycle, Countdown)
// ==========================================

// 🎰 เอฟเฟกต์ Slot Machine สำหรับตัวเลข (เช่น 13 ปี)
const SlotMachineNumber = ({ value = 13 }) => {
  const [inView, setInView] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setInView(true);
        }
      },
      { threshold: 0.3 }
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const digits = String(value).split('');

  return (
    <span ref={containerRef} className="inline-flex items-center justify-center mx-1 align-baseline">
      {digits.map((char, idx) => {
        const targetDigit = parseInt(char, 10);
        if (Number.isNaN(targetDigit)) {
          return <span key={idx}>{char}</span>;
        }

        // สร้างวงล้อตัวเลข 2 รอบ + เลขเป้าหมาย เพื่อให้หมุนแบบ Slot Machine
        const reel = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, targetDigit];
        const finalIndex = reel.length - 1;

        return (
          <span
            key={`${idx}-${targetDigit}`}
            className="relative inline-block h-[1.18em] w-[0.66em] overflow-hidden rounded-lg bg-gradient-to-b from-purple-50 via-white to-purple-100/80 border border-purple-200/80 shadow-inner mx-[1.5px] text-purple-800 align-bottom"
          >
            <motion.span
              initial={{ y: '0%' }}
              animate={inView ? { y: `-${(finalIndex * 100) / reel.length}%` } : { y: '0%' }}
              transition={{
                duration: 1.5 + idx * 0.35,
                ease: [0.16, 1, 0.3, 1],
                delay: 0.15
              }}
              className="flex flex-col items-center will-change-transform"
            >
              {reel.map((num, rIdx) => (
                <span
                  key={rIdx}
                  className="h-[1.18em] flex items-center justify-center leading-none font-black select-none"
                >
                  {num}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
};

// 🔄 เอฟเฟกต์ Word Cycle วนคำต่อท้าย (Clinic / Hospital / Innovation)
const WordCycleBadge = ({ words = ['Clinic', 'Hospital', 'Innovation'] }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!words || words.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, 2400);
    return () => clearInterval(timer);
  }, [words]);

  const currentWord = words[index] || 'Clinic';

  return (
    <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-indigo-50/90 border border-indigo-200/80 shadow-2xs my-1.5 z-10">
      <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shrink-0" />
      <div className="relative h-6 min-w-[110px] sm:min-w-[130px] overflow-hidden flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.span
            key={currentWord}
            initial={{ y: 18, opacity: 0, filter: 'blur(4px)' }}
            animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: -18, opacity: 0, filter: 'blur(4px)' }}
            transition={{ duration: 0.38, ease: 'easeOut' }}
            className="text-xs sm:text-sm md:text-base font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-indigo-700 via-purple-700 to-rose-600 whitespace-nowrap"
          >
            {currentWord}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
};

// ⏱️ การ์ดนาฬิกาเคาท์ดาวน์สไตล์ Flip Clock
// 🕰️ แผ่นป้ายตัวเลขแบบนาฬิกาพับจริง (3D Mechanical Flip Clock)
const FlipDigitCard = ({ value, en, th }) => {
  const [currentVal, setCurrentVal] = useState(value);
  const [prevVal, setPrevVal] = useState(value);
  const [flipKey, setFlipKey] = useState(0);

  useEffect(() => {
    if (value !== currentVal) {
      setPrevVal(currentVal);
      setCurrentVal(value);
      setFlipKey((k) => k + 1);
    }
  }, [value, currentVal]);

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative w-full aspect-square max-w-[118px] rounded-xl sm:rounded-2xl bg-[#1a1d26] border border-white/15 shadow-[0_12px_26px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,255,255,0.12)] select-none overflow-hidden"
        style={{ perspective: '600px' }}
      >
        {/* 1. ครึ่งบนพื้นหลัง (แสดงเลขใหม่รอไว้ด้านหลัง) */}
        <div className="absolute inset-x-0 top-0 h-1/2 overflow-hidden bg-gradient-to-b from-[#2f3545] to-[#242834] rounded-t-xl sm:rounded-t-2xl">
          <div className="w-full h-[200%] flex items-center justify-center">
            <span className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white tabular-nums">
              {currentVal}
            </span>
          </div>
        </div>

        {/* 2. ครึ่งล่างพื้นหลัง (แสดงเลขเก่าก่อนแผ่นใหม่จะพับลงมาทับ) */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden bg-gradient-to-b from-[#202430] to-[#171a22] rounded-b-xl sm:rounded-b-2xl">
          <div className="w-full h-[200%] -translate-y-1/2 flex items-center justify-center">
            <span className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white tabular-nums">
              {prevVal}
            </span>
          </div>
        </div>

        {/* 3. แผ่นพับครึ่งบน (เลขเก่าพับลง 0 -> -90 องศา) */}
        {flipKey > 0 && (
          <motion.div
            key={`top-${flipKey}`}
            initial={{ rotateX: 0 }}
            animate={{ rotateX: -90 }}
            transition={{ duration: 0.24, ease: 'easeIn' }}
            style={{ transformOrigin: 'bottom', backfaceVisibility: 'hidden' }}
            className="absolute inset-x-0 top-0 h-1/2 overflow-hidden bg-gradient-to-b from-[#2f3545] to-[#242834] rounded-t-xl sm:rounded-t-2xl z-10 shadow-md"
          >
            <div className="w-full h-[200%] flex items-center justify-center">
              <span className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white tabular-nums">
                {prevVal}
              </span>
            </div>
          </motion.div>
        )}

        {/* 4. แผ่นพับครึ่งล่าง (เลขใหม่พับกางลง 90 -> 0 องศา) */}
        <motion.div
          key={`bottom-${flipKey}`}
          initial={flipKey > 0 ? { rotateX: 90 } : { rotateX: 0 }}
          animate={{ rotateX: 0 }}
          transition={{ duration: 0.26, delay: flipKey > 0 ? 0.22 : 0, ease: 'easeOut' }}
          style={{ transformOrigin: 'top', backfaceVisibility: 'hidden' }}
          className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden bg-gradient-to-b from-[#202430] to-[#171a22] rounded-b-xl sm:rounded-b-2xl z-20 shadow-inner"
        >
          <div className="w-full h-[200%] -translate-y-1/2 flex items-center justify-center">
            <span className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white tabular-nums">
              {currentVal}
            </span>
          </div>
        </motion.div>

        {/* แกนบานพับตรงกลางและหมุดข้างซ้าย-ขวา */}
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] bg-black/75 z-30 pointer-events-none" />
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-2.5 bg-black/60 rounded-r-sm z-30 pointer-events-none" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-2.5 bg-black/60 rounded-l-sm z-30 pointer-events-none" />
      </div>

      <div className="mt-2 sm:mt-2.5 flex flex-col items-center">
        <span className="text-[11px] sm:text-sm font-bold text-slate-300 tracking-wide">— {en} —</span>
        <span className="text-[10px] sm:text-xs font-semibold text-purple-300/90 mt-0.5">{th}</span>
      </div>
    </div>
  );
};

// ⏱️ การ์ดนาฬิกาเคาท์ดาวน์สไตล์ Flip Clock
const CountdownClockSection = ({ content, isAdmin, onEdit }) => {
  const targetDateStr = content.countdown_target || DEFAULT_COUNTDOWN_ISO;
  const eventTitle = content.countdown_title || 'เปิดเทอม 1 ปีการศึกษา 2570';

  const calculateTimeLeft = () => {
    const targetTime = new Date(targetDateStr).getTime();
    const now = Date.now();
    const diff = targetTime - now;

    if (Number.isNaN(targetTime) || diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isFinished: true };
    }

    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / 1000 / 60) % 60),
      seconds: Math.floor((diff / 1000) % 60),
      isFinished: false
    };
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft);

  useEffect(() => {
    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetDateStr]);

  const pad2 = (num) => String(num).padStart(2, '0');

  // แปลงวันที่เป็นรูปแบบ "จุดหมาย วัน... ที่ ... เดือน ... ปี ... เวลา ... น."
  const formattedDestinationThai = useMemo(() => {
    const d = new Date(targetDateStr);
    if (Number.isNaN(d.getTime())) return '';

    const daysOfWeek = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
    const monthsThai = [
      'มกราคม',
      'กุมภาพันธ์',
      'มีนาคม',
      'เมษายน',
      'พฤษภาคม',
      'มิถุนายน',
      'กรกฎาคม',
      'สิงหาคม',
      'กันยายน',
      'ตุลาคม',
      'พฤศจิกายน',
      'ธันวาคม'
    ];

    const dayName = daysOfWeek[d.getDay()];
    const dateNum = d.getDate();
    const monthName = monthsThai[d.getMonth()];
    const buddhistYear = d.getFullYear() + 543;
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');

    return `จุดหมาย วัน${dayName} ที่ ${dateNum} ${monthName} ${buddhistYear} เวลา ${hours}:${minutes} น.`;
  }, [targetDateStr]);

  const units = [
    { value: pad2(timeLeft.days), en: 'Days', th: 'วัน' },
    { value: pad2(timeLeft.hours), en: 'Hours', th: 'ชั่วโมง' },
    { value: pad2(timeLeft.minutes), en: 'Minutes', th: 'นาที' },
    { value: pad2(timeLeft.seconds), en: 'Seconds', th: 'วินาที' }
  ];

  return (
    <div className="rounded-[1.75rem] sm:rounded-[2.5rem] bg-gradient-to-br from-[#161922] via-[#1e2230] to-[#261838] border border-slate-700/70 shadow-[0_18px_45px_rgba(15,23,42,0.22)] p-5 sm:p-8 md:p-10 text-white relative overflow-hidden">
      {/* แสงฟุ้งตกแต่งพื้นหลัง */}
      <div className="absolute -top-24 -left-24 w-64 h-64 rounded-full bg-purple-600/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-64 h-64 rounded-full bg-rose-600/20 blur-3xl pointer-events-none" />

      {isAdmin && (
        <button
          type="button"
          onClick={onEdit}
          className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 z-20 inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white border border-white/20 text-[11px] sm:text-xs font-bold transition-all cursor-pointer active:scale-95"
        >
          <svg className="w-3.5 h-3.5 text-amber-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.3"
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>ตั้งค่าเวลาเคาท์ดาวน์</span>
        </button>
      )}

      <div className="relative z-10 flex flex-col items-center text-center max-w-3xl mx-auto pt-3 sm:pt-1">
        <h2 className="text-xl sm:text-3xl md:text-[2.15rem] font-black tracking-tight text-white leading-snug mb-1.5">
          {eventTitle}
        </h2>

        {formattedDestinationThai && (
          <p className="text-xs sm:text-sm md:text-base text-purple-200/90 font-semibold mb-6 sm:mb-8">
            {formattedDestinationThai}
          </p>
        )}

        {/* กล่องตัวเลข Flip Clock 4 ช่อง */}
        <div className="grid grid-cols-4 gap-2.5 sm:gap-5 md:gap-6 w-full max-w-xl">
          {units.map((u) => (
            <FlipDigitCard key={u.en} value={u.value} en={u.en} th={u.th} />
          ))}
        </div>

        {/* แสดงเฉพาะเมื่อนับถอยหลังครบกำหนดเวลาแล้ว */}
        {timeLeft.isFinished && (
          <div className="mt-6 px-5 py-2 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-xs sm:text-sm text-emerald-300 font-bold">
            ถึงกำหนดเวลา {eventTitle} เรียบร้อยแล้ว! 🎉
          </div>
        )}
      </div>
    </div>
  );
};

// ==========================================
// 📌 Components ย่อยเดิม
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
      className={`transition-all duration-700 ease-out ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
      style={{ transitionDelay: delay }}
    >
      {children}
    </div>
  );
};

const LightHolographicBeams = () => (
  <div className="absolute inset-0 overflow-hidden rounded-[1.75rem] sm:rounded-[2.25rem] pointer-events-none opacity-80 z-0">
    <style>{`
      @keyframes holo-sweep {
        0% { transform: translateX(-150%) skewX(-20deg); }
        100% { transform: translateX(250%) skewX(-20deg); }
      }
      .holo-beam-base { position: absolute; top: -20%; bottom: -20%; filter: blur(20px); }
      .holo-beam-1 { width: 60%; background: linear-gradient(90deg, transparent 0%, rgba(200, 180, 255, 0.25) 30%, rgba(160, 210, 255, 0.2) 50%, rgba(255, 180, 210, 0.25) 70%, transparent 100%); animation: holo-sweep 8s infinite ease-in-out; }
      .holo-beam-2 { width: 40%; background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.6) 40%, rgba(255, 255, 255, 0.8) 50%, rgba(220, 230, 255, 0.3) 60%, transparent 100%); animation: holo-sweep 6s infinite linear; animation-delay: 2.5s; }
    `}</style>
    <div className="holo-beam-base holo-beam-1" />
    <div className="holo-beam-base holo-beam-2" />
    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjAuNSIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjYpIi8+PC9zdmc+')] opacity-40 mix-blend-overlay" />
  </div>
);

const CornerMascotGreeting = ({ isMobile = false }) => {
  if (isMobile) {
    return (
      <div className="mt-4 flex items-center justify-center gap-2.5 select-none pointer-events-auto group">
        <div className="relative bg-white text-purple-700 text-xs font-black px-3.5 py-1.5 rounded-2xl shadow-[0_6px_16px_rgba(147,51,234,0.16)] border border-purple-100 whitespace-nowrap">
          <span>น้องไออุ่นขอต้อนรับ 👋</span>
          <div className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-2.5 bg-white border-t border-r border-purple-100 transform rotate-45" />
        </div>
        <img
          src={bmeMascot}
          alt="น้องไออุ่น มาสคอต BME KMUTNB"
          className="w-16 h-auto object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.16)]"
        />
      </div>
    );
  }

  return (
    <div className="lg:absolute lg:-bottom-6 lg:-right-8 xl:-right-12 z-30 flex flex-col items-center select-none pointer-events-auto group cursor-pointer">
      <style>{`
        @keyframes bubble-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes pop-in {
          0% { opacity: 0; transform: scale(0.7) translateY(8px); }
          70% { transform: scale(1.04) translateY(-2px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-bubble-in {
          animation: pop-in 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.2) forwards, 
                     bubble-float 3.5s ease-in-out 0.6s infinite;
        }
      `}</style>

      <div className="relative bg-white/95 backdrop-blur-md text-purple-700 text-[13px] md:text-sm font-black px-3.5 py-1.5 rounded-2xl shadow-[0_8px_22px_rgba(147,51,234,0.18)] border border-purple-100 animate-bubble-in whitespace-nowrap mb-1 lg:mr-6">
        <span>น้องไออุ่นขอต้อนรับ 👋</span>
        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-white border-b border-r border-purple-100 transform rotate-45" />
      </div>

      <img
        src={bmeMascot}
        alt="น้องไออุ่น มาสคอต BME KMUTNB"
        className="w-32 lg:w-36 xl:w-40 h-auto object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.2)] group-hover:-translate-y-1.5 transition-transform duration-300"
      />
    </div>
  );
};

const WelcomeMask = ({ textScale, textOpacity, overlayOpacity, overlayPointer, onEnterSite }) => (
  <motion.div
    style={{ opacity: overlayOpacity, pointerEvents: overlayPointer }}
    className="fixed inset-0 z-50 flex items-center justify-center bg-white overflow-hidden"
  >
    <style>{`
      .aurora-mask-bg {
        --aurora-white: #ffffff; --aurora-transparent: rgba(255,255,255,0);
        --aurora-c1: #c084fc; --aurora-c2: #fb7185; --aurora-c3: #818cf8; --aurora-c4: #f472b6; --aurora-c5: #a78bfa; 
        --light-gradient: repeating-linear-gradient(100deg, var(--aurora-white) 0%, var(--aurora-white) 7%, var(--aurora-transparent) 10%, var(--aurora-transparent) 12%, var(--aurora-white) 16%);
        --aurora-bg: repeating-linear-gradient(100deg, var(--aurora-c1) 10%, var(--aurora-c2) 15%, var(--aurora-c3) 20%, var(--aurora-c4) 25%, var(--aurora-c5) 30%);
        background-image: var(--light-gradient), var(--aurora-bg); background-size: 300% 200%; background-position: 50% 50%, 50% 50%;
        filter: blur(14px); mask-image: radial-gradient(ellipse at 100% 0%, black 10%, transparent 70%); -webkit-mask-image: radial-gradient(ellipse at 100% 0%, black 10%, transparent 70%);
      }
      .aurora-mask-bg::after { content: ""; position: absolute; inset: 0; background-image: var(--light-gradient), var(--aurora-bg); background-size: 200% 100%; background-attachment: fixed; mix-blend-mode: normal; opacity: 0.5; animation: aurora-animation 60s linear infinite; }
      @keyframes aurora-animation { 0% { background-position: 50% 50%, 50% 50%; } 100% { background-position: 350% 50%, 350% 50%; } }
    `}</style>
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute -inset-[10px] opacity-70 will-change-transform aurora-mask-bg" />
    </div>

    <motion.div
      style={{ scale: textScale, opacity: textOpacity }}
      className="relative w-full max-w-6xl mx-auto h-full flex flex-col items-center justify-center will-change-transform transform-gpu z-10 px-6"
    >
      <div className="mb-3 md:mb-4 z-20">
        <img
          src={bmeAlumniBar}
          alt="BME Alumni Logo"
          className="h-6 md:h-8 lg:h-10 w-auto object-contain drop-shadow-sm opacity-85"
        />
      </div>
      <div className="text-[22vw] sm:text-[18vw] lg:text-[15vw] font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-slate-900 via-purple-700 to-rose-600 relative leading-none text-center drop-shadow-lg z-20 select-none">
        BME
      </div>
      <div className="mt-5 sm:mt-7 text-center flex flex-col items-center gap-1.5 z-20">
        <p className="text-sm sm:text-base md:text-lg font-bold text-slate-900 tracking-wide mb-0.5">
          วิศวกรรมชีวการแพทย์ <span className="mx-1.5 sm:mx-2 text-slate-300">|</span> Biomedical Engineering
        </p>
        <h2 className="text-base sm:text-lg md:text-xl font-extrabold text-slate-900">
          มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ
        </h2>
        <p className="text-xs md:text-sm text-slate-600 font-semibold tracking-wide">
          King Mongkut's University of Technology North Bangkok
        </p>

        <div className="mt-6 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={onEnterSite}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-slate-900 via-purple-800 to-indigo-800 text-white font-extrabold text-sm sm:text-base shadow-[0_12px_28px_rgba(88,28,135,0.3)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <span>เข้าสู่เว็บไซต์</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
          <span className="text-slate-400 font-bold uppercase tracking-widest text-[11px] sm:text-xs animate-bounce">
            หรือเลื่อนหน้าจอลง ↓
          </span>
        </div>
      </div>
    </motion.div>
  </motion.div>
);

const EditButton = ({ onClick, className = '', label = '' }) => (
  <button
    type="button"
    onClick={(e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick();
    }}
    className={`z-30 h-7 sm:h-9 px-2 sm:px-3 bg-slate-800/85 backdrop-blur-md text-white rounded-xl shadow-xs hover:bg-purple-700 transition-all active:scale-95 border border-white/15 cursor-pointer inline-flex items-center justify-center gap-1.5 text-[11px] sm:text-xs font-bold ${className}`}
    title="แก้ไขข้อมูล"
  >
    <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.4"
        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
      />
    </svg>
    {label && <span className="hidden sm:inline">{label}</span>}
  </button>
);

const BannerEditPill = ({ onClick, label = 'แก้ไขชื่อส่วนนี้' }) => (
  <button
    type="button"
    onClick={(e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick();
    }}
    className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full bg-white text-slate-800 border border-slate-200/90 shadow-[0_4px_14px_rgba(15,23,42,0.06)] hover:border-purple-300 hover:text-purple-700 hover:shadow-[0_6px_18px_rgba(147,51,234,0.12)] active:scale-95 transition-all text-[11px] sm:text-[13px] font-extrabold cursor-pointer whitespace-nowrap"
  >
    <svg className="w-3.5 h-3.5 text-purple-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.3"
        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
      />
    </svg>
    <span>{label}</span>
  </button>
);

const DestinationCard = ({ feature, isAdmin, onEdit }) => {
  const [expanded, setExpanded] = useState(false);
  const themeColor = feature.theme_color || '265 75% 45%';

  return (
    <div
      onClick={() => setExpanded((prev) => !prev)}
      className="relative w-full h-[270px] sm:h-[360px] lg:h-[420px] overflow-hidden rounded-2xl sm:rounded-3xl group cursor-pointer shadow-[0_8px_28px_rgba(0,0,0,0.06)] hover:shadow-[0_15px_36px_rgba(0,0,0,0.14)] transition-all duration-500"
      style={{ '--theme-color': themeColor }}
    >
      {isAdmin && (
        <EditButton onClick={() => onEdit(feature, 'feature')} className="absolute top-3 right-3 sm:top-3.5 sm:right-3.5" />
      )}

      <img
        src={feature.image_url || 'https://via.placeholder.com/800x600'}
        alt={feature.title}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: `linear-gradient(to top, hsl(var(--theme-color) / 0.92) 0%, hsl(var(--theme-color) / 0.42) 55%, transparent 100%)`
        }}
      />
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          expanded ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
        style={{
          background: `linear-gradient(to top, hsl(var(--theme-color) / 0.96) 0%, hsl(var(--theme-color) / 0.82) 100%)`
        }}
      />

      <div className="absolute inset-0 p-4 sm:p-6 lg:p-7 flex flex-col justify-end">
        <div
          className={`transform transition-transform duration-500 ${
            expanded ? '-translate-y-1.5' : 'group-hover:-translate-y-2'
          }`}
        >
          <h3 className="text-lg sm:text-2xl xl:text-[1.7rem] font-black text-white mb-0.5 sm:mb-1 tracking-tight drop-shadow-md leading-tight">
            {feature.title}
          </h3>
          <p className="text-white/85 font-bold text-xs sm:text-base drop-shadow-md mb-1">{feature.subtitle}</p>
          <div
            className={`transition-all duration-500 overflow-hidden ${
              expanded
                ? 'max-h-44 opacity-100 mt-2.5'
                : 'max-h-0 opacity-0 group-hover:max-h-44 group-hover:opacity-100 group-hover:mt-3'
            }`}
          >
            <p className="text-white/95 text-xs sm:text-sm font-medium leading-relaxed">{feature.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 📌 Component หลัก (Main Content)
// ==========================================
const MainContent = () => {
  const { user } = useAuth();
  const [content, setContent] = useState({});
  const [features, setFeatures] = useState([]);
  const [events, setEvents] = useState([]);
  const [alumniStats, setAlumniStats] = useState({});
  const [totalAlumniCount, setTotalAlumniCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // 📌 Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('hero');
  const [formData, setFormData] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const isAdmin = useMemo(() => {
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

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [homeRes, featureRes, eventRes, alumniRes] = await Promise.all([
          supabase.from('home_content').select('*').eq('id', 1).maybeSingle(),
          supabase.from('home_features').select('*').order('sort_order', { ascending: true }),
          supabase.from('events').select('*').order('created_at', { ascending: false }).limit(4),
          supabase.from('alumni').select('*')
        ]);

        if (homeRes.data) setContent(homeRes.data);
        if (featureRes.data) setFeatures(featureRes.data);
        if (eventRes.data) setEvents(eventRes.data);

        if (alumniRes.data) {
          setTotalAlumniCount(alumniRes.data.length);
          const provinceCount = alumniRes.data.reduce((acc, curr) => {
            const rawProv = String(
              curr.work_province || curr.province || curr.workplace_province || curr.location || ''
            ).trim();
            if (rawProv && rawProv !== '-' && rawProv !== 'ไม่ระบุ') {
              const cleanProv = rawProv.replace(/^จังหวัด/, '').trim();
              acc[cleanProv] = (acc[cleanProv] || 0) + 1;
            }
            return acc;
          }, {});
          setAlumniStats(provinceCount);
        }
      } catch (err) {
        console.error('Error fetching home data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleOpenModal = (data, type) => {
    setModalType(type);
    if (type === 'countdown') {
      setFormData({
        ...data,
        countdown_badge: data?.countdown_badge || 'COUNTDOWN TO EVENT',
        countdown_title: data?.countdown_title || 'เปิดเทอม 1 ปีการศึกษา 2570',
        countdown_local_input: toDatetimeLocalValue(data?.countdown_target || DEFAULT_COUNTDOWN_ISO)
      });
    } else {
      setFormData(data || {});
    }
    setIsModalOpen(true);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsUploading(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `features/${fileName}`;

    try {
      const { error } = await supabase.storage.from('images').upload(filePath, file);
      if (error) throw error;
      const { data } = supabase.storage.from('images').getPublicUrl(filePath);
      setFormData({ ...formData, image_url: data.publicUrl });
    } catch (error) {
      alert('อัปโหลดรูปภาพไม่สำเร็จ');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (modalType === 'feature') {
        const { error } = await supabase.from('home_features').update(formData).eq('id', formData.id);
        if (error) throw error;
        setFeatures(features.map((f) => (f.id === formData.id ? formData : f)));
      } else {
        const payload = { ...content, ...formData };
        if (modalType === 'countdown') {
          const parsedDate = new Date(formData.countdown_local_input);
          if (!Number.isNaN(parsedDate.getTime())) {
            payload.countdown_target = parsedDate.toISOString();
          }
          delete payload.countdown_local_input;
        }
        const { error } = await supabase.from('home_content').upsert({ id: 1, ...payload });
        if (error) throw error;
        setContent(payload);
      }
      setIsModalOpen(false);
    } catch (error) {
      alert('เกิดข้อผิดพลาดในการบันทึก: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  // แยกตัวเลขออกจากข้อความ "มากกว่า 13 ปี" สำหรับทำ Slot Machine
  const stats1Raw = content.stats1_title || 'มากกว่า 13 ปี';
  const stats1Match = stats1Raw.match(/^(.*?)(\d+)(.*)$/);

  // แยกรายการคำศัพท์สำหรับ Word Cycle ในการ์ด "3 สาขาเชี่ยวชาญ"
  const cycleWords = useMemo(() => {
    const raw = content.stats2_words || 'Clinic, Hospital, Innovation';
    const arr = raw
      .split(',')
      .map((w) => w.trim())
      .filter(Boolean);
    return arr.length > 0 ? arr : ['Clinic', 'Hospital', 'Innovation'];
  }, [content.stats2_words]);

  const bentoGlass =
    'rounded-[1.75rem] sm:rounded-[2.25rem] bg-white/90 backdrop-blur-2xl border border-slate-200/70 shadow-[0_8px_30px_rgba(15,23,42,0.04)] hover:shadow-[0_20px_40px_rgba(147,51,234,0.08)] hover:-translate-y-0.5 transition-all duration-500 relative overflow-hidden group/bento';
  const sectionWrapperGlass =
    'rounded-[1.75rem] sm:rounded-[2.5rem] bg-white/75 backdrop-blur-2xl border border-slate-200/70 shadow-[0_8px_30px_rgba(15,23,42,0.04)] p-4 sm:p-7 md:p-10 relative overflow-hidden';
  const inputClass =
    'w-full px-3.5 sm:px-4 py-2.5 sm:py-3 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-300/50 transition-all font-medium text-slate-900';
  const labelClass = 'block text-xs font-bold text-slate-700 mb-1.5';

  const programSpecs = [
    {
      label: 'วุฒิหลักสูตรที่ได้รับ',
      value: content.prog_degree || 'วิศวกรรมศาสตรบัณฑิต',
      sub: content.prog_major || 'สาขาวิศวกรรมชีวการแพทย์ (วศ.บ.)',
      badgeColor: 'bg-purple-50 text-purple-700 border-purple-100',
      iconBg: 'from-purple-600 to-indigo-600',
      icon: (
        <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5z" />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
          />
        </svg>
      )
    },
    {
      label: 'ระยะเวลาการศึกษา',
      value: content.prog_duration || '4 ปี',
      sub: 'หลักสูตรระดับปริญญาตรี (ภาคปกติ)',
      badgeColor: 'bg-rose-50 text-rose-700 border-rose-100',
      iconBg: 'from-rose-500 to-pink-600',
      icon: (
        <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      )
    },
    {
      label: 'จำนวนหน่วยกิตรวม',
      value: content.prog_credits || '146 หน่วยกิต',
      sub: 'ครอบคลุมทฤษฎี ปฏิบัติการ และสหกิจศึกษา',
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-100',
      iconBg: 'from-indigo-500 to-blue-600',
      icon: (
        <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
          />
        </svg>
      )
    },
    {
      label: 'ปีที่ก่อตั้งหลักสูตร',
      value: content.prog_founded || 'พ.ศ. 2557 (2014)',
      sub: 'ประสบการณ์ผลิตบัณฑิตกว่า 10 ปี',
      badgeColor: 'bg-amber-50 text-amber-800 border-amber-200/70',
      iconBg: 'from-amber-500 to-orange-500',
      icon: (
        <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
          />
        </svg>
      )
    }
  ];

  const locData = {
    location_banner: content.location_banner || DEFAULT_LOCATION.location_banner,
    location_title: content.location_title || DEFAULT_LOCATION.location_title,
    location_building: content.location_building || DEFAULT_LOCATION.location_building,
    location_address: content.location_address || DEFAULT_LOCATION.location_address,
    location_hours: content.location_hours || DEFAULT_LOCATION.location_hours,
    location_embed_url: content.location_embed_url || DEFAULT_LOCATION.location_embed_url
  };

  return (
    <div className="relative z-10 w-full pb-16 sm:pb-24 px-3 sm:px-5 lg:px-6 overflow-x-clip">
      <div className="max-w-[1250px] mx-auto flex flex-col gap-5 sm:gap-9 md:gap-12 pt-1.5 sm:pt-4">
        {/* ================= 1. HERO CARD + PROGRAM AT-A-GLANCE + น้องไออุ่น ================= */}
        <FadeInSection delay="0.05s">
          <div className="relative -mt-4 sm:mt-0">
            <div className="rounded-[1.85rem] sm:rounded-[2.5rem] bg-white/95 backdrop-blur-2xl border border-slate-200/75 shadow-[0_12px_38px_rgba(15,23,42,0.05)] px-4 pt-5 pb-6 sm:px-8 sm:py-10 md:px-12 md:py-12 flex flex-col items-center text-center relative overflow-hidden">
              <LightHolographicBeams />

              <div className="mb-3 sm:mb-5 z-10">
                <img
                  src={bmeLogo}
                  alt="BME KMUTNB Logo"
                  className="h-22 sm:h-28 md:h-32 w-auto object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.08)]"
                />
              </div>

              <h1 className="text-[1.4rem] sm:text-3xl md:text-[2.65rem] font-black tracking-tight leading-[1.22] text-slate-900 mb-1 z-10 max-w-4xl">
                {content.hero_title || 'สาขาวิชาวิศวกรรมชีวการแพทย์'}
              </h1>
              <p className="text-[14.5px] sm:text-2xl md:text-[1.85rem] font-black tracking-wide uppercase text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-rose-500 to-purple-600 mb-2.5 sm:mb-4 z-10">
                {content.hero_highlight?.includes('MAJOR OF')
                  ? content.hero_highlight
                  : `MAJOR OF ${content.hero_highlight || 'BIOMEDICAL ENGINEERING'}`}
              </p>

              <p className="text-slate-600 font-semibold max-w-2xl text-[12px] sm:text-sm md:text-[15px] mb-5 sm:mb-8 leading-relaxed z-10 whitespace-pre-line">
                {content.hero_desc ||
                  'การเรียนรู้อัจฉริยะที่เชื่อมต่อการเรียนรู้เชิงทฤษฎี และเชิงปฏิบัติการ\nเพื่อผลิตบุคลากรขับเคลื่อนการซ่อมบำรุง และการผลิตนวัตกรรม\nวงการเครื่องมือแพทย์'}
              </p>

              <div
                id="sec-home-program"
                className="w-full max-w-5xl bg-slate-50/75 backdrop-blur-md rounded-2xl sm:rounded-[2rem] border border-slate-200/80 p-3.5 sm:p-6 md:p-7 text-left z-10 shadow-2xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 mb-4 sm:mb-5">
                  <div>
                    <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-purple-100/80 text-purple-800 text-[10px] font-extrabold tracking-wider mb-1">
                      PROGRAM AT-A-GLANCE
                    </span>
                    <h2 className="text-[17px] sm:text-xl md:text-2xl font-black text-slate-900 tracking-tight leading-snug">
                      ข้อมูลสรุปหลักสูตรวิศวกรรมชีวการแพทย์
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
                    {isAdmin && (
                      <BannerEditPill
                        onClick={() => handleOpenModal(content, 'program_specs')}
                        label="แก้ไขข้อมูลหลักสูตร"
                      />
                    )}
                    <Link
                      to="/curriculum"
                      className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#0f172a] text-white text-[11px] sm:text-[13px] font-bold hover:bg-purple-700 transition-colors shadow-2xs whitespace-nowrap"
                    >
                      <span>ดูโครงสร้างหลักสูตร</span>
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  {programSpecs.map((item, index) => (
                    <div
                      key={index}
                      className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-[0_4px_14px_rgba(15,23,42,0.03)] hover:shadow-[0_10px_24px_rgba(147,51,234,0.08)] hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-extrabold ${item.badgeColor}`}
                        >
                          {item.label}
                        </span>
                        <div
                          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br ${item.iconBg} flex items-center justify-center shadow-2xs shrink-0`}
                        >
                          {item.icon}
                        </div>
                      </div>

                      <div>
                        <p className="text-[17px] sm:text-lg font-black text-slate-900 leading-snug">{item.value}</p>
                        <p className="text-xs sm:text-[11px] font-semibold text-slate-500 mt-0.5 leading-relaxed">
                          {item.sub}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:hidden">
                <CornerMascotGreeting isMobile />
              </div>
            </div>

            <div className="hidden lg:block">
              <CornerMascotGreeting />
            </div>
          </div>
        </FadeInSection>

        {/* ================= 2. MOTTO ================= */}
        <section>
          <FadeInSection delay="0.08s">
            <div className="w-full rounded-[1.75rem] sm:rounded-[2.25rem] bg-gradient-to-br from-slate-50 to-[#f3f4f6] px-4 py-6 sm:p-9 md:p-11 flex flex-col items-center justify-center text-center relative overflow-hidden shadow-[0_10px_35px_rgba(0,0,0,0.04)] border border-slate-200/70 group/motto">
              {isAdmin && (
                <EditButton
                  onClick={() => handleOpenModal(content, 'motto')}
                  className="absolute top-3 right-3 sm:top-3.5 sm:right-3.5"
                />
              )}
              <LightHolographicBeams />
              <div className="relative z-20 flex flex-col items-center gap-1 max-w-4xl">
                <h2 className="text-base sm:text-2xl md:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-800 drop-shadow-2xs leading-snug text-balance">
                  {content.motto_th || '" นวัตกรรมทางการแพทย์ เพื่ออนาคตชีวิตที่ดีกว่า "'}
                </h2>
                <h3 className="text-[11px] sm:text-sm md:text-base lg:text-lg font-bold text-slate-500 tracking-wide mt-0.5 text-balance">
                  {content.motto_en || '" ENGINEERING HEALTH, INNOVATING FUTURES "'}
                </h3>
              </div>
            </div>
          </FadeInSection>
        </section>

        {/* ================= 3. STATS CARDS (Slot Machine + Word Cycle) ================= */}
        <section id="sec-home-highlights" className="scroll-mt-20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
            {/* การ์ด 1: มากกว่า 13 ปี (Slot Machine Effect) */}
            <FadeInSection delay="0.1s" className="h-full">
              <div className={`p-5 sm:p-9 md:p-11 flex flex-col justify-center items-center text-center h-full ${bentoGlass}`}>
                {isAdmin && (
                  <EditButton
                    onClick={() => handleOpenModal(content, 'stats1')}
                    className="absolute top-3 right-3 sm:top-3.5 sm:right-3.5"
                  />
                )}
                <LightHolographicBeams />
                <div className="w-11 h-11 sm:w-14 sm:h-14 bg-purple-100/80 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-3.5 sm:mb-5 shadow-inner z-10 border border-purple-200/50">
                  <svg
                    className="w-5 h-5 sm:w-7 sm:h-7 text-purple-600"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z"
                    />
                  </svg>
                </div>

                <h2 className="text-xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight mb-2 sm:mb-3 z-10 flex flex-wrap items-center justify-center">
                  {stats1Match ? (
                    <>
                      <span>{stats1Match[1]}</span>
                      <SlotMachineNumber value={parseInt(stats1Match[2], 10)} />
                      <span>{stats1Match[3]}</span>
                    </>
                  ) : (
                    stats1Raw
                  )}
                </h2>

                <p className="text-xs sm:text-base md:text-lg text-slate-600 font-medium leading-relaxed max-w-md mx-auto z-10">
                  {content.stats1_desc ||
                    'ที่มุ่งมั่นพัฒนาหลักสูตร ที่สร้างสรรค์องค์ความรู้และนวัตกรรม เพื่อสร้างเสริมสังคมสู่การพัฒนาอย่างยั่งยืน'}
                </p>
              </div>
            </FadeInSection>

            {/* การ์ด 2: 3 สาขาเชี่ยวชาญ + Word Cycle (Clinic / Hospital / Innovation) */}
            <FadeInSection delay="0.15s" className="h-full">
              <div className={`p-5 sm:p-9 md:p-11 flex flex-col justify-center items-center text-center h-full ${bentoGlass}`}>
                {isAdmin && (
                  <EditButton
                    onClick={() => handleOpenModal(content, 'stats2')}
                    className="absolute top-3 right-3 sm:top-3.5 sm:right-3.5"
                  />
                )}
                <LightHolographicBeams />
                <div className="w-11 h-11 sm:w-14 sm:h-14 bg-indigo-100/80 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-3.5 sm:mb-5 shadow-inner z-10 border border-indigo-200/50">
                  <svg
                    className="w-5 h-5 sm:w-7 sm:h-7 text-indigo-600"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5"
                    />
                  </svg>
                </div>

                <h2 className="text-xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight z-10">
                  {content.stats2_title || '3 สาขาเชี่ยวชาญ'}
                </h2>

                {/* แถบคำต่อท้ายหมุนวน (Clinic -> Hospital -> Innovation) */}
                <WordCycleBadge words={cycleWords} />

                <p className="text-xs sm:text-base md:text-lg text-slate-600 font-medium leading-relaxed max-w-md mx-auto mt-1.5 z-10">
                  {content.stats2_desc ||
                    '3 กลุ่มสาขาวิชาที่พัฒนาขึ้น เพื่อการเสริมสร้างทักษะเฉพาะทางในระดับสากลให้กับนักศึกษา'}
                </p>
              </div>
            </FadeInSection>
          </div>
        </section>

        {/* ================= 4. ทางลัดบริการด่วน (4 การ์ดสีสัน) ================= */}
        <section id="sec-home-services" className="scroll-mt-20">
          <FadeInSection delay="0.1s">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 md:gap-6">
              {/* 1. สมัครเรียน */}
              <Link
                to="/admission"
                className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-rose-50/90 via-white to-pink-50/80 border border-rose-200/70 p-4 sm:p-6 shadow-[0_10px_28px_rgba(244,63,94,0.08)] hover:shadow-[0_18px_36px_rgba(244,63,94,0.18)] hover:-translate-y-1.5 transition-all duration-300 group flex flex-col justify-between"
              >
                <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-rose-500 to-pink-500" />
                <div className="flex items-start justify-between gap-3 mb-3 sm:mb-4">
                  <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 text-white flex items-center justify-center shadow-[0_8px_20px_rgba(244,63,94,0.3)] group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-5 h-5 sm:w-7 sm:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                      />
                    </svg>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-black text-slate-900 text-base sm:text-lg group-hover:text-rose-700 transition-colors">
                      สมัครเรียน
                    </h3>
                    <span className="w-7 h-7 rounded-full bg-rose-100/70 text-rose-600 flex items-center justify-center group-hover:bg-rose-600 group-hover:text-white transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium mt-1">เกณฑ์รับสมัคร TCAS และรอบรับตรง</p>
                </div>
              </Link>

              {/* 2. ปฏิทินการศึกษา */}
              <Link
                to="/student-services/calendar"
                className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-sky-50/90 via-white to-indigo-50/80 border border-sky-200/70 p-4 sm:p-6 shadow-[0_10px_28px_rgba(14,165,233,0.08)] hover:shadow-[0_18px_36px_rgba(14,165,233,0.18)] hover:-translate-y-1.5 transition-all duration-300 group flex flex-col justify-between"
              >
                <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-sky-500 to-indigo-500" />
                <div className="flex items-start justify-between gap-3 mb-3 sm:mb-4">
                  <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center shadow-[0_8px_20px_rgba(14,165,233,0.3)] group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-5 h-5 sm:w-7 sm:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-black text-slate-900 text-base sm:text-lg group-hover:text-sky-700 transition-colors">
                      ปฏิทินการศึกษา
                    </h3>
                    <span className="w-7 h-7 rounded-full bg-sky-100/70 text-sky-600 flex items-center justify-center group-hover:bg-sky-600 group-hover:text-white transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium mt-1">กำหนดการลงทะเบียน สอบ และกิจกรรม</p>
                </div>
              </Link>

              {/* 3. เว็บไซต์บริการ */}
              <Link
                to="/student-services"
                className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-purple-50/90 via-white to-violet-50/80 border border-purple-200/70 p-4 sm:p-6 shadow-[0_10px_28px_rgba(147,51,234,0.08)] hover:shadow-[0_18px_36px_rgba(147,51,234,0.18)] hover:-translate-y-1.5 transition-all duration-300 group flex flex-col justify-between"
              >
                <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-purple-600 to-violet-500" />
                <div className="flex items-start justify-between gap-3 mb-3 sm:mb-4">
                  <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-violet-600 text-white flex items-center justify-center shadow-[0_8px_20px_rgba(147,51,234,0.3)] group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-5 h-5 sm:w-7 sm:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                      />
                    </svg>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-black text-slate-900 text-base sm:text-lg group-hover:text-purple-700 transition-colors">
                      เว็บไซต์บริการ
                    </h3>
                    <span className="w-7 h-7 rounded-full bg-purple-100/70 text-purple-600 flex items-center justify-center group-hover:bg-purple-600 group-hover:text-white transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium mt-1">ระบบบริการนักศึกษา ซอฟต์แวร์ และสวัสดิการ</p>
                </div>
              </Link>

              {/* 4. ร้านค้าสาขาวิชา */}
              <Link
                to="/shop"
                className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-amber-50/90 via-white to-orange-50/80 border border-amber-200/80 p-4 sm:p-6 shadow-[0_10px_28px_rgba(245,158,11,0.08)] hover:shadow-[0_18px_36px_rgba(245,158,11,0.18)] hover:-translate-y-1.5 transition-all duration-300 group flex flex-col justify-between"
              >
                <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-amber-500 to-orange-500" />
                <div className="flex items-start justify-between gap-3 mb-3 sm:mb-4">
                  <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-[0_8px_20px_rgba(245,158,11,0.3)] group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-5 h-5 sm:w-7 sm:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                      />
                    </svg>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-black text-slate-900 text-base sm:text-lg group-hover:text-amber-700 transition-colors">
                      ร้านค้าสาขาวิชา
                    </h3>
                    <span className="w-7 h-7 rounded-full bg-amber-100/80 text-amber-700 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-white transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium mt-1">เสื้อช็อป ของที่ระลึก และสินค้าสโมสร</p>
                </div>
              </Link>
            </div>
          </FadeInSection>
        </section>

        {/* ================= 5. ทำไมต้อง BME KMUTNB ================= */}
        <section id="sec-home-why" className="scroll-mt-20">
          <FadeInSection>
            <div className={sectionWrapperGlass}>
              <div className="max-w-4xl mx-auto flex flex-col items-center">
                <SectionBanner text={content.why_banner || 'ทำไมต้อง BME KMUTNB'} variant="website" />
                {isAdmin && (
                  <div className="mt-2.5">
                    <BannerEditPill onClick={() => handleOpenModal(content, 'why_banner')} />
                  </div>
                )}
              </div>

              <div className="text-center max-w-2xl mx-auto mb-5 sm:mb-10 mt-3.5 sm:mt-5 px-1">
                <p className="text-slate-600 text-xs sm:text-base md:text-lg font-medium leading-relaxed">
                  {content.why_desc ||
                    'ความแตกต่างที่ทำให้บัณฑิตของเราพร้อมตอบโจทย์ภาคอุตสาหกรรมและการแพทย์ทั่วประเทศ'}
                </p>
              </div>

              {loading ? (
                <CloudLoader />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
                  {features.map((feature, idx) => (
                    <FadeInSection key={feature.id} delay={`${idx * 0.08}s`} className="h-full">
                      <DestinationCard feature={feature} isAdmin={isAdmin} onEdit={handleOpenModal} />
                    </FadeInSection>
                  ))}
                </div>
              )}
            </div>
          </FadeInSection>
        </section>

        {/* ================= 6. นาฬิกาเคาท์ดาวน์ (ก่อนถึงการ์ดอัปเดตข้อมูลล่าสุด) ================= */}
        <section id="sec-home-countdown" className="scroll-mt-20">
          <FadeInSection>
            <CountdownClockSection
              content={content}
              isAdmin={isAdmin}
              onEdit={() => handleOpenModal(content, 'countdown')}
            />
          </FadeInSection>
        </section>

        {/* ================= 7. อัปเดตข้อมูลล่าสุด ================= */}
        <section id="sec-home-news" className="scroll-mt-20">
          <FadeInSection>
            <div className={sectionWrapperGlass}>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-5 sm:mb-9 gap-3">
                <div>
                  <h2 className="text-xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
                    อัปเดตข้อมูลล่าสุด
                  </h2>
                  <p className="text-slate-500 text-xs sm:text-sm md:text-base font-medium mt-0.5 sm:mt-1">
                    ติดตามความเคลื่อนไหวจากเครือข่าย BME
                  </p>
                </div>
                <Link
                  to="/events"
                  className="px-4 sm:px-5 py-2 sm:py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-700 hover:bg-purple-50 hover:border-purple-200 hover:text-purple-700 transition-colors inline-flex items-center gap-2 shadow-2xs shrink-0"
                >
                  <span>ดูทั้งหมด</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>

              {loading ? (
                <CloudLoader />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  {events.length > 0 ? (
                    events.map((event) => {
                      const imgUrl =
                        event.image || event.image_url || 'https://via.placeholder.com/800x600?text=BME+KMUTNB';
                      const dateVal = event.date || event.event_date || event.created_at;

                      return (
                        <Link
                          to="/events"
                          key={event.id}
                          className="bg-white/95 backdrop-blur-sm rounded-2xl sm:rounded-[2rem] p-3.5 sm:p-5 border border-slate-200/70 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_30px_rgba(147,51,234,0.09)] hover:-translate-y-1 transition-all duration-300 group flex flex-col h-full"
                        >
                          <div className="h-44 sm:h-52 md:h-56 bg-slate-100 rounded-xl sm:rounded-[1.5rem] overflow-hidden mb-3.5 sm:mb-4 relative shrink-0">
                            <img
                              src={imgUrl}
                              alt={event.title}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              onError={(e) => {
                                e.currentTarget.src = 'https://via.placeholder.com/800x600?text=BME+KMUTNB';
                              }}
                            />
                            <span className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 bg-white/95 backdrop-blur-md px-2.5 sm:px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider text-slate-800 shadow-2xs">
                              {event.category || 'ข่าวสาร'}
                            </span>
                          </div>

                          <div className="flex flex-col flex-1 px-0.5 sm:px-1">
                            <p className="text-[11px] sm:text-xs font-bold text-purple-600 mb-1">
                              {formatDate(dateVal)}
                            </p>
                            <h3 className="text-[15px] sm:text-[17px] font-extrabold text-slate-900 leading-snug mb-1.5 sm:mb-2 group-hover:text-purple-700 transition-colors line-clamp-2">
                              {event.title}
                            </h3>
                            <p className="text-xs sm:text-[13.5px] text-slate-500 leading-relaxed line-clamp-2 mt-auto">
                              {event.description}
                            </p>
                          </div>
                        </Link>
                      );
                    })
                  ) : (
                    <div className="col-span-1 md:col-span-2 text-center py-10 sm:py-16 bg-white/60 rounded-2xl sm:rounded-3xl border border-dashed border-slate-200">
                      <p className="text-slate-500 font-medium text-xs sm:text-sm">ยังไม่มีข่าวสารหรือกิจกรรมในขณะนี้</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </FadeInSection>
        </section>

        {/* ================= 8. แผนที่เครือข่ายศิษย์เก่า ================= */}
        <section id="sec-home-alumni" className="scroll-mt-20">
          <FadeInSection>
            <div className={sectionWrapperGlass}>
              <div className="flex flex-col lg:flex-row gap-6 sm:gap-10 lg:gap-14 items-center">
                <div className="w-full lg:w-5/12 flex flex-col items-center lg:items-start text-center lg:text-left">
                  <div className="w-full flex flex-col items-center lg:items-start">
                    <SectionBanner text={content.alumni_banner || 'เครือข่ายศิษย์เก่าทั่วประเทศ'} variant="website" />
                    {isAdmin && (
                      <div className="mt-2.5">
                        <BannerEditPill onClick={() => handleOpenModal(content, 'alumni_banner')} />
                      </div>
                    )}
                  </div>

                  <h2 className="text-xl sm:text-3xl md:text-4xl font-black text-slate-900 mt-4 sm:mt-5 mb-2.5 sm:mb-3 leading-[1.2] tracking-tight">
                    {content.alumni_title || 'BME KMUTNB'}
                    <span className="block text-purple-800">{content.alumni_highlight || 'ครอบคลุมทุกภูมิภาค'}</span>
                  </h2>
                  <p className="text-slate-600 text-xs sm:text-base md:text-lg font-medium mb-4 sm:mb-5 leading-relaxed">
                    {content.alumni_desc ||
                      'ศิษย์เก่าของเรากระจายตัวทำงานเป็นกำลังสำคัญในโรงพยาบาลและบริษัทเครื่องมือแพทย์ชั้นนำทั่วประเทศไทย มาร่วมเป็นส่วนหนึ่งของเครือข่ายที่แข็งแกร่งกับเรา'}
                  </p>

                  {totalAlumniCount > 0 && (
                    <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-2xl bg-purple-50 border border-purple-100 text-purple-800 text-xs sm:text-sm font-bold mb-5 sm:mb-6">
                      <span>ข้อมูลศิษย์เก่าในระบบ:</span>
                      <span className="font-black text-sm sm:text-base">{totalAlumniCount.toLocaleString('th-TH')}</span>
                      <span>คน ({Object.keys(alumniStats).length} จังหวัด)</span>
                    </div>
                  )}

                  <Link
                    to="/alumni/database"
                    className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 bg-[#0f172a] text-white rounded-xl sm:rounded-2xl font-bold text-xs sm:text-base hover:bg-purple-700 transition-all duration-300 shadow-[0_8px_20px_rgba(15,23,42,0.18)] hover:-translate-y-0.5 w-full sm:w-auto"
                  >
                    <span>ดูทำเนียบศิษย์เก่า</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </Link>
                </div>

                <div className="w-full lg:w-7/12 flex justify-center bg-white/80 rounded-2xl sm:rounded-[2rem] p-3 sm:p-6 md:p-8 border border-slate-200/70 shadow-2xs overflow-hidden">
                  <div className="w-full max-w-md relative">
                    <ThailandAlumniMap provinceData={alumniStats} onSelectProvince={() => {}} />
                  </div>
                </div>
              </div>
            </div>
          </FadeInSection>
        </section>

        {/* ================= 9. สถานที่ตั้งและการเดินทาง (เหลือเฉพาะปุ่มช่องทางติดต่อ) ================= */}
        <section id="sec-home-location" className="scroll-mt-20">
          <FadeInSection>
            <div className={sectionWrapperGlass}>
              <div className="max-w-4xl mx-auto flex flex-col items-center mb-5 sm:mb-9">
                <SectionBanner text={locData.location_banner} variant="website" />
                {isAdmin && (
                  <div className="mt-2.5">
                    <BannerEditPill
                      onClick={() => handleOpenModal(locData, 'location')}
                      label="แก้ไขข้อมูลสถานที่ตั้ง"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 items-stretch">
                {/* ข้อมูลที่อยู่และเวลาทำการ */}
                <div className="lg:col-span-5 bg-white/95 rounded-2xl sm:rounded-[2rem] p-4 sm:p-7 border border-slate-200/80 shadow-[0_8px_24px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-4 sm:gap-5">
                  <div className="space-y-3.5 sm:space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-100 text-[11px] sm:text-xs font-extrabold">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.2"
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.2"
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      <span>ที่ตั้งหน่วยงาน</span>
                    </div>

                    <h2 className="text-lg sm:text-2xl font-black text-slate-900 leading-snug">
                      {locData.location_title}
                    </h2>

                    <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      <div className="flex items-start gap-2.5 sm:gap-3">
                        <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 mt-0.5">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                            />
                          </svg>
                        </div>
                        <div>
                          <p className="font-extrabold text-slate-900 mb-0.5">อาคารและภาควิชา</p>
                          <p className="font-medium">{locData.location_building}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5 sm:gap-3">
                        <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center shrink-0 mt-0.5">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                          </svg>
                        </div>
                        <div>
                          <p className="font-extrabold text-slate-900 mb-0.5">ที่อยู่</p>
                          <p className="font-medium">{locData.location_address}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5 sm:gap-3">
                        <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                        </div>
                        <div>
                          <p className="font-extrabold text-slate-900 mb-0.5">เวลาทำการ</p>
                          <p className="font-medium">{locData.location_hours}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ปุ่มช่องทางติดต่อ (ปุ่มเดียวแบบเต็มความกว้าง) */}
                  <div className="pt-1">
                    <Link
                      to="/contact"
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-600 text-white text-xs sm:text-sm font-bold shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.2"
                          d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                        />
                      </svg>
                      <span>ช่องทางติดต่อ</span>
                    </Link>
                  </div>
                </div>

                {/* แผนที่ Google Maps แบบฝัง */}
                <div className="lg:col-span-7 bg-white rounded-2xl sm:rounded-[2rem] p-2 sm:p-2.5 border border-slate-200/80 shadow-[0_8px_24px_rgba(15,23,42,0.03)] overflow-hidden min-h-[240px] sm:min-h-[340px] lg:min-h-[380px] flex">
                  <iframe
                    title="แผนที่สาขาวิชาวิศวกรรมชีวการแพทย์ มจพ."
                    src={locData.location_embed_url}
                    className="w-full h-full min-h-[230px] sm:min-h-[325px] rounded-xl sm:rounded-[1.5rem] border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>
          </FadeInSection>
        </section>
      </div>

      {/* ================= Admin Edit Modal ================= */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/70 backdrop-blur-md"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative bg-white rounded-2xl sm:rounded-3xl w-full max-w-xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden z-10"
            >
              <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-100 flex justify-between items-center shrink-0">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  {modalType === 'hero'
                    ? 'แก้ไขข้อมูลส่วนหัว (Hero)'
                    : modalType === 'program_specs'
                    ? 'แก้ไขข้อมูลสรุปหลักสูตรแบบย่อ'
                    : modalType === 'stats1'
                    ? 'แก้ไขข้อมูลสถิติ 1 (ตัวเลข Slot Machine)'
                    : modalType === 'stats2'
                    ? 'แก้ไขข้อมูลสถิติ 2 (Word Cycle)'
                    : modalType === 'countdown'
                    ? 'ตั้งค่านาฬิกาเคาท์ดาวน์ (Countdown)'
                    : modalType === 'motto'
                    ? 'แก้ไขคติพจน์ (Motto)'
                    : modalType === 'why_banner'
                    ? 'แก้ไขส่วนแบนเนอร์ "ทำไมต้อง BME"'
                    : modalType === 'alumni_banner'
                    ? 'แก้ไขส่วนแบนเนอร์ "เครือข่ายศิษย์เก่า"'
                    : modalType === 'location'
                    ? 'แก้ไขข้อมูลสถานที่ตั้งและแผนที่'
                    : 'แก้ไขการ์ดจุดเด่น'}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="text-slate-400 hover:text-rose-600 bg-slate-100 w-8 h-8 rounded-full flex items-center justify-center font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
                {modalType === 'hero' && (
                  <>
                    <div>
                      <label className={labelClass}>หัวข้อหลัก</label>
                      <input
                        type="text"
                        name="hero_title"
                        value={formData.hero_title || ''}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>ข้อความเน้น (Highlight)</label>
                      <input
                        type="text"
                        name="hero_highlight"
                        value={formData.hero_highlight || ''}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>คำอธิบาย</label>
                      <textarea
                        name="hero_desc"
                        value={formData.hero_desc || ''}
                        onChange={handleChange}
                        rows="3"
                        className={`${inputClass} resize-none`}
                      />
                    </div>
                  </>
                )}

                {modalType === 'program_specs' && (
                  <>
                    <div>
                      <label className={labelClass}>ชื่อปริญญา / วุฒิหลักสูตร</label>
                      <input
                        type="text"
                        name="prog_degree"
                        value={formData.prog_degree ?? 'วิศวกรรมศาสตรบัณฑิต'}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>ชื่อสาขาวิชา</label>
                      <input
                        type="text"
                        name="prog_major"
                        value={formData.prog_major ?? 'สาขาวิศวกรรมชีวการแพทย์ (วศ.บ.)'}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className={labelClass}>ระยะเวลาเรียน</label>
                        <input
                          type="text"
                          name="prog_duration"
                          value={formData.prog_duration ?? '4 ปี'}
                          onChange={handleChange}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>หน่วยกิตรวม</label>
                        <input
                          type="text"
                          name="prog_credits"
                          value={formData.prog_credits ?? '146 หน่วยกิต'}
                          onChange={handleChange}
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>ปีที่ก่อตั้งหลักสูตร</label>
                      <input
                        type="text"
                        name="prog_founded"
                        value={formData.prog_founded ?? 'พ.ศ. 2557 (2014)'}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                  </>
                )}

                {modalType === 'stats1' && (
                  <>
                    <div>
                      <label className={labelClass}>หัวข้อสถิติ 1 (ตัวเลขในข้อความจะหมุนแบบ Slot Machine อัตโนมัติ)</label>
                      <input
                        type="text"
                        name="stats1_title"
                        value={formData.stats1_title ?? 'มากกว่า 13 ปี'}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>คำอธิบายสถิติ 1</label>
                      <textarea
                        name="stats1_desc"
                        value={formData.stats1_desc || ''}
                        onChange={handleChange}
                        rows="3"
                        className={`${inputClass} resize-none`}
                      />
                    </div>
                  </>
                )}

                {modalType === 'stats2' && (
                  <>
                    <div>
                      <label className={labelClass}>หัวข้อสถิติ 2</label>
                      <input
                        type="text"
                        name="stats2_title"
                        value={formData.stats2_title ?? '3 สาขาเชี่ยวชาญ'}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>คำศัพท์หมุนวนต่อท้าย (คั่นด้วยเครื่องหมายจุลภาค ,)</label>
                      <input
                        type="text"
                        name="stats2_words"
                        value={formData.stats2_words ?? 'Clinic, Hospital, Innovation'}
                        onChange={handleChange}
                        placeholder="Clinic, Hospital, Innovation"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>คำอธิบายสถิติ 2</label>
                      <textarea
                        name="stats2_desc"
                        value={formData.stats2_desc || ''}
                        onChange={handleChange}
                        rows="3"
                        className={`${inputClass} resize-none`}
                      />
                    </div>
                  </>
                )}

                {modalType === 'countdown' && (
                  <>
                    <div>
                      <label className={labelClass}>ป้ายกำกับด้านบน (Badge)</label>
                      <input
                        type="text"
                        name="countdown_badge"
                        value={formData.countdown_badge || ''}
                        onChange={handleChange}
                        placeholder="COUNTDOWN TO EVENT"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>หัวข้อกิจกรรมที่กำลังนับถอยหลัง</label>
                      <input
                        type="text"
                        name="countdown_title"
                        value={formData.countdown_title || ''}
                        onChange={handleChange}
                        placeholder="เช่น เปิดเทอม 1 ปีการศึกษา 2570"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>เลือกวันที่และเวลาเป้าหมาย (ปฏิทินและนาฬิกา)</label>
                      <input
                        type="datetime-local"
                        name="countdown_local_input"
                        value={formData.countdown_local_input || ''}
                        onChange={handleChange}
                        className={`${inputClass} font-bold text-purple-900`}
                      />
                      <p className="text-[11px] text-slate-500 mt-1.5">
                        กดที่ช่องด้านบนเพื่อเลือกวัน เดือน ปี จากปฏิทิน และกำหนดชั่วโมง/นาทีที่ต้องการนับถอยหลังถึง
                      </p>
                    </div>
                  </>
                )}

                {modalType === 'motto' && (
                  <>
                    <div>
                      <label className={labelClass}>Motto (ภาษาไทย)</label>
                      <input
                        type="text"
                        name="motto_th"
                        value={formData.motto_th || ''}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Motto (English)</label>
                      <input
                        type="text"
                        name="motto_en"
                        value={formData.motto_en || ''}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                  </>
                )}

                {modalType === 'why_banner' && (
                  <>
                    <div>
                      <label className={labelClass}>ข้อความบนแบนเนอร์</label>
                      <input
                        type="text"
                        name="why_banner"
                        value={formData.why_banner ?? 'ทำไมต้อง BME KMUTNB'}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>คำอธิบายใต้แบนเนอร์</label>
                      <textarea
                        name="why_desc"
                        value={
                          formData.why_desc ??
                          'ความแตกต่างที่ทำให้บัณฑิตของเราพร้อมตอบโจทย์ภาคอุตสาหกรรมและการแพทย์ทั่วประเทศ'
                        }
                        onChange={handleChange}
                        rows="3"
                        className={`${inputClass} resize-none`}
                      />
                    </div>
                  </>
                )}

                {modalType === 'alumni_banner' && (
                  <>
                    <div>
                      <label className={labelClass}>ข้อความบนแบนเนอร์</label>
                      <input
                        type="text"
                        name="alumni_banner"
                        value={formData.alumni_banner ?? 'เครือข่ายศิษย์เก่าทั่วประเทศ'}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>หัวข้อหลัก</label>
                      <input
                        type="text"
                        name="alumni_title"
                        value={formData.alumni_title ?? 'BME KMUTNB'}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>หัวข้อเน้นสีม่วง</label>
                      <input
                        type="text"
                        name="alumni_highlight"
                        value={formData.alumni_highlight ?? 'ครอบคลุมทุกภูมิภาค'}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>คำอธิบาย</label>
                      <textarea
                        name="alumni_desc"
                        value={
                          formData.alumni_desc ??
                          'ศิษย์เก่าของเรากระจายตัวทำงานเป็นกำลังสำคัญในโรงพยาบาลและบริษัทเครื่องมือแพทย์ชั้นนำทั่วประเทศไทย มาร่วมเป็นส่วนหนึ่งของเครือข่ายที่แข็งแกร่งกับเรา'
                        }
                        onChange={handleChange}
                        rows="3"
                        className={`${inputClass} resize-none`}
                      />
                    </div>
                  </>
                )}

                {modalType === 'location' && (
                  <>
                    <div>
                      <label className={labelClass}>ข้อความบนแบนเนอร์</label>
                      <input
                        type="text"
                        name="location_banner"
                        value={formData.location_banner || ''}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>ชื่อหน่วยงาน / สาขาวิชา</label>
                      <input
                        type="text"
                        name="location_title"
                        value={formData.location_title || ''}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>อาคารและภาควิชา</label>
                      <input
                        type="text"
                        name="location_building"
                        value={formData.location_building || ''}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>ที่อยู่</label>
                      <textarea
                        name="location_address"
                        value={formData.location_address || ''}
                        onChange={handleChange}
                        rows="2"
                        className={`${inputClass} resize-none`}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>เวลาทำการ</label>
                      <input
                        type="text"
                        name="location_hours"
                        value={formData.location_hours || ''}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>ลิงก์ฝังแผนที่ (Google Maps Embed URL)</label>
                      <input
                        type="url"
                        name="location_embed_url"
                        value={formData.location_embed_url || ''}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                  </>
                )}

                {modalType === 'feature' && (
                  <>
                    <div>
                      <label className={labelClass}>พาดหัวใหญ่ (Title)</label>
                      <input
                        type="text"
                        name="title"
                        value={formData.title || ''}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>พาดหัวย่อย (Subtitle)</label>
                      <input
                        type="text"
                        name="subtitle"
                        value={formData.subtitle || ''}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>รายละเอียด (Description)</label>
                      <textarea
                        name="description"
                        value={formData.description || ''}
                        onChange={handleChange}
                        rows="4"
                        className={`${inputClass} resize-none`}
                      />
                    </div>

                    <div className="border border-slate-200 p-4 rounded-xl bg-slate-50">
                      <label className={labelClass}>เปลี่ยนรูปภาพพื้นหลัง</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={isUploading}
                        className="block w-full text-xs sm:text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-purple-100 file:text-purple-700 cursor-pointer"
                      />
                      {isUploading && <p className="text-xs text-purple-600 mt-2 font-bold">กำลังอัปโหลด...</p>}
                      {formData.image_url && (
                        <img
                          src={formData.image_url}
                          alt="Preview"
                          className="mt-3 h-32 w-full object-cover rounded-xl border border-slate-200"
                        />
                      )}
                    </div>
                  </>
                )}
              </div>

              <div className="px-4 sm:px-6 py-4 border-t border-slate-100 flex justify-end gap-2.5 bg-slate-50 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-slate-600 font-bold bg-slate-200 hover:bg-slate-300 transition-colors text-xs sm:text-sm cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving || isUploading}
                  className="px-6 py-2.5 rounded-full bg-purple-700 text-white font-bold hover:bg-purple-800 shadow-md transition-colors flex items-center gap-2 text-xs sm:text-sm cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ==========================================
// 📌 Component ตัวแม่ (Home)
// ==========================================
export default function Home() {
  const [isFirstVisit, setIsFirstVisit] = useState(true);

  useEffect(() => {
    if (sessionStorage.getItem('bme_visited')) setIsFirstVisit(false);
  }, []);

  const { scrollY } = useScroll();
  const smoothY = useSpring(scrollY, { stiffness: 100, damping: 30, mass: 0.1 });

  useEffect(() => {
    return scrollY.on('change', (val) => {
      if (val > 400 && isFirstVisit) sessionStorage.setItem('bme_visited', 'true');
    });
  }, [scrollY, isFirstVisit]);

  const handleEnterSite = () => {
    sessionStorage.setItem('bme_visited', 'true');
    setIsFirstVisit(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const textScale = useTransform(smoothY, [0, 400], [1, 15]);
  const textOpacity = useTransform(smoothY, [50, 250], [1, 0]);
  const overlayOpacity = useTransform(smoothY, [200, 500], [1, 0]);
  const overlayPointer = useTransform(scrollY, (y) => (y > 300 ? 'none' : 'auto'));

  if (!isFirstVisit) {
    return (
      <div className="relative font-sans text-slate-900 w-full">
        <AuroraBackground />
        <MainContent />
      </div>
    );
  }

  return (
    <div className="relative font-sans text-slate-900 w-full">
      <AuroraBackground />
      <div className="h-[85vh] sm:h-[90vh] w-full" />
      <MainContent />
      <WelcomeMask
        textScale={textScale}
        textOpacity={textOpacity}
        overlayOpacity={overlayOpacity}
        overlayPointer={overlayPointer}
        onEnterSite={handleEnterSite}
      />
    </div>
  );
}