import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ==========================================
// 📌 Component: พื้นหลังแสงออโรร่า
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
    <motion.div 
      animate={{ x: ["0%", "2%", "-2%", "0%"], y: ["0%", "-2%", "2%", "0%"] }} 
      transition={{ duration: 15, repeat: Infinity, ease: "linear" }} 
      className="absolute -top-[10%] -left-[10%] w-[300px] h-[300px] md:w-[50vw] md:h-[50vw] rounded-full bg-purple-300/15 blur-[80px] md:blur-[100px]" 
    />
    <motion.div 
      animate={{ x: ["0%", "-2%", "2%", "0%"], y: ["0%", "2%", "-2%", "0%"] }} 
      transition={{ duration: 18, repeat: Infinity, ease: "linear" }} 
      className="absolute -bottom-[10%] -right-[10%] w-[300px] h-[300px] md:w-[50vw] md:h-[50vw] rounded-full bg-rose-200/15 blur-[80px] md:blur-[100px]" 
    />
  </div>
);

// ==========================================
// 📌 Component: ป้ายแบนเนอร์ (อัปเดตให้ขนาดพอดีกับข้อความ)
// ==========================================
export const SectionBanner = ({ text }) => {
  // 🎨 พื้นหลังสีม่วงอ่อน
  const bgColor = "bg-[#bba8ff]"; 

  // ☁️ คลาสสไตล์ก้อนเมฆนูน 
  const cloudStyle = `${bgColor} rounded-full absolute shadow-[inset_6px_6px_25px_rgba(255,255,255,0.6),_0px_5px_15px_rgba(0,0,0,0.05)] pointer-events-none`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      whileHover={{ scale: 1.015, y: -2 }}
      transition={{ duration: 0.4 }}
      // 📌 เปลี่ยน w-full เป็น w-fit และเพิ่ม px-10 md:px-16 เพื่อให้กว้างพอดีข้อความและตรงกลางเสมอ
      className={`relative w-fit max-w-full mx-auto mb-8 md:mb-12 min-h-[4.5rem] sm:min-h-[5rem] md:min-h-[6rem] py-3 px-10 md:px-16 rounded-[1.25rem] md:rounded-[2rem] overflow-hidden flex items-center justify-center cursor-default ${bgColor} shadow-[0_8px_30px_rgba(0,0,0,0.08),inset_0_1px_1px_rgba(255,255,255,0.8)] group`}
    >
      {/* 🌟 1. เลเยอร์ก้อนเมฆนูน (Puffy Blobs) */}
      <div className={`-bottom-10 -left-6 w-24 h-24 sm:w-28 sm:h-28 md:w-36 md:h-36 ${cloudStyle}`} />
      <div className={`-bottom-16 left-[12%] sm:left-[15%] w-40 h-40 sm:w-48 sm:h-48 md:w-64 md:h-64 ${cloudStyle}`} />
      <div className={`-bottom-20 right-[12%] sm:right-[15%] w-44 h-44 sm:w-56 sm:h-56 md:w-72 md:h-72 ${cloudStyle}`} />
      <div className={`-bottom-12 -right-8 w-28 h-28 sm:w-32 sm:h-32 md:w-40 md:h-40 ${cloudStyle}`} />
      <div className={`-top-12 left-[40%] sm:left-[45%] w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 ${cloudStyle} opacity-60`} />

      {/* ✨ 2. เลเยอร์โฮโลแกรม/เมทาลิก (Animated Holographic Overlay) */}
      <motion.div 
        animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
        transition={{ duration: 10, ease: "linear", repeat: Infinity }}
        className="absolute inset-0 mix-blend-overlay opacity-60 pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,107,254,0.4) 25%, rgba(0,249,248,0.3) 50%, rgba(255,255,255,0.8) 75%, rgba(255,255,255,0) 100%)",
          backgroundSize: "200% 200%"
        }}
      />
      
      {/* ✨ 3. เคลือบกระจกมันวาว (Glossy Reflection) */}
      <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-white/60 to-transparent rounded-t-[1.25rem] md:rounded-t-[2rem] pointer-events-none" />

      {/* 📝 4. ข้อความตรงกลาง */}
      <h2 className="relative z-10 text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#2d1b69] drop-shadow-[0_2px_4px_rgba(255,255,255,0.7)] text-center leading-snug break-words">
        {text}
      </h2>
      
      {/* 💫 5. แสงสะท้อนวิ่งผ่านตลอดเวลา */}
      <motion.div
        animate={{ left: ["-100%", "200%", "200%"] }}
        transition={{ duration: 3.5, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.5 }}
        className="absolute top-0 w-[40%] h-full bg-gradient-to-r from-transparent via-white/70 to-transparent skew-x-12 z-20 pointer-events-none"
      />
    </motion.div>
  );
};

// ==========================================
// 📌 Component: ปุ่มเลื่อนกลับไปด้านบนสุด (Scroll to Top)
// ==========================================
export const ScrollToTopButton = () => {
  const [isVisible, setIsVisible] = useState(false);

  // ตรวจจับระยะการเลื่อนหน้าจอ
  useEffect(() => {
    const toggleVisibility = () => {
      // ถ้าเลื่อนลงมาเกิน 300px ให้แสดงปุ่ม
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  // ฟังก์ชันเลื่อนกลับขึ้นบนสุด
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 20 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 md:bottom-10 md:right-10 z-[100] w-12 h-12 md:w-14 md:h-14 rounded-full bg-slate-900/90 hover:bg-purple-700 text-white shadow-xl shadow-purple-900/20 flex items-center justify-center backdrop-blur-md border border-white/20 transition-colors cursor-pointer group"
          aria-label="Scroll to top"
        >
          <svg 
            className="w-5 h-5 md:w-6 md:h-6 group-hover:-translate-y-1 transition-transform duration-300" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 15l7-7 7 7" />
          </svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
};