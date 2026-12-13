import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { ScrollToTopButton } from './components/ThemeElements';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import AdminPanel from './pages/AdminPanel';

// 📌 1. หมวดหมู่เกี่ยวกับสาขาวิชา (About)
import Department from './pages/About/Department';
import Personnel from './pages/About/Personnel';
import Symbols from './pages/About/Symbols';
import Songs from './pages/About/Songs';

// 📌 2. หมวดหมู่สมัครเรียน
import Admission from './pages/Admission';

// 📌 3. หมวดหมู่บริการนักศึกษา (Student Services)
import AcademicCalendar from './pages/StudentServices/AcademicCalendar';
import AcademicITServices from './pages/StudentServices/AcademicITServices';
import StudentWelfareGuide from './pages/StudentServices/StudentWelfareGuide';
import Transportation from './pages/StudentServices/Transportation';

// 📌 4. หมวดหมู่แผนการเรียน (Study)
import Curriculum from './pages/Study/Curriculum';
import BMEFlow from './pages/Study/BMEFlow';

// 📌 5. หมวดหมู่ศิษย์เก่า (Alumni)
import Directory from './pages/Alumni/Directory';
import AlumniRelations from './pages/Alumni/AlumniRelations';
import AlumniDashboard from './pages/Alumni/AlumniDashboard';

// 📌 6. หมวดหมู่อื่นๆ
import Shop from './pages/Shop';
import Events from './pages/Events';
import Contact from './pages/Contact';

// 📌 7. ระบบสมาชิก (Auth) และหน้า Profile
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';

// นำเข้าโลโก้สำหรับใช้ใน Footer
import bmeLogoBar from './assets/BME_WebBar.png';

// คอมโพเนนต์สำหรับป้องกันการเข้าถึงหน้า หากยังไม่ได้ล็อกอิน
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <Router>
          {/* ป้องกันหน้าเว็บเลื่อนซ้ายขวาในมือถือ */}
          <div className="min-h-screen bg-[#fdfcff] text-slate-800 font-sans flex flex-col relative overflow-x-hidden">
            
            {/* Navbar เป็น Fixed อยู่ด้านบน */}
            <Navbar />
            
            {/* 📌 ปรับ pt-20 บนมือถือ (ให้พอดีกับ Navbar 1 ชั้น) และ lg:pt-36 บนจอคอม (Navbar 2 ชั้น) */}
            <main className="flex-grow w-full pt-20 lg:pt-36 pb-16 overflow-x-clip">
              <Routes>
                <Route path="/" element={<Home />} />
                
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute>
                      <AdminPanel />
                    </ProtectedRoute>
                  }
                />
                
                {/* --- หมวดหมู่เกี่ยวกับสาขาวิชา --- */}
                <Route path="/about" element={<Navigate to="/about/department" replace />} />
                <Route path="/about/department" element={<Department />} />
                <Route path="/about/personnel" element={<Personnel />} />
                <Route path="/about/symbols" element={<Symbols />} />
                <Route path="/about/songs" element={<Songs />} />

                {/* --- หมวดหมู่สมัครเรียน --- */}
                <Route path="/admission" element={<Admission />} />

                {/* --- หมวดหมู่บริการนักศึกษา --- */}
                <Route path="/student-services" element={<Navigate to="/student-services/academic-it" replace />} />
                <Route path="/student-services/calendar" element={<AcademicCalendar />} />
                <Route path="/student-services/academic-it" element={<AcademicITServices />} />
                <Route path="/student-services/welfare" element={<StudentWelfareGuide />} />
                <Route path="/student-services/transportation" element={<Transportation />} />
                <Route path="/student-services/web" element={<Navigate to="/student-services/academic-it" replace />} />

                {/* --- หมวดหมู่แผนการเรียน --- */}
                <Route path="/curriculum" element={<Curriculum />} />
                <Route path="/flow" element={<BMEFlow />} />

                {/* --- หมวดหมู่ศิษย์เก่า (Alumni) --- */}
                <Route path="/alumni" element={<Navigate to="/alumni/relations" replace />} />
                <Route path="/alumni/database" element={<Directory />} />
                <Route path="/alumni/relations" element={<AlumniRelations />} />

                {/* --- หมวดหมู่อื่นๆ --- */}
                <Route path="/events" element={<Events />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/contact" element={<Contact />} />

                {/* --- หมวดหมู่ Auth และ Dashboard --- */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <AlumniDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* --- กรณีพิมพ์ URL ไม่ตรงกับหน้าใดๆ ให้กลับหน้าแรก --- */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            {/* ---------------- Footer Section ---------------- */}
            <footer className="bg-white border-t border-slate-200 pt-14 sm:pt-16 pb-8 relative z-10 mt-auto shadow-[0_-4px_20px_rgba(0,0,0,0.02)]">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-600 via-purple-700 to-slate-900"></div>

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 mb-12">

                  {/* คอลัมน์ 1: โลโก้ และ About */}
                  <div className="lg:col-span-4">
                    <img src={bmeLogoBar} alt="BME Alumni Logo" className="h-11 sm:h-12 w-auto mb-5" />
                    <h3 className="text-xl font-extrabold text-slate-900 mb-3">
                      BME KMUTNB
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-6 font-medium">
                      เว็บไซต์บริการข้อมูลข่าวสาร สาขาวิชาวิศวกรรมชีวการแพทย์ มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ
                    </p>

                    <div className="flex gap-3">
                      <a href="https://www.facebook.com/search/top?q=bme.kmutnb" target="_blank" rel="noreferrer" aria-label="Facebook" className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-[#1877F2] hover:text-white transition-all shadow-sm">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"></path></svg>
                      </a>
                      <a href="https://www.instagram.com/bme.kmutnb/" target="_blank" rel="noreferrer" aria-label="Instagram" className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-[#E4405F] hover:text-white transition-all shadow-sm">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                      </a>
                      <a href="mailto:bme.kmutnb.th@gmail.com" aria-label="Email" className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-800 hover:text-white transition-all shadow-sm">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                      </a>
                    </div>
                  </div>

                  {/* คอลัมน์ 2: ข้อมูลติดต่อ */}
                  <div className="lg:col-span-4">
                    <h3 className="text-lg font-extrabold text-slate-900 mb-6 border-l-4 border-rose-500 pl-3">
                      ติดต่อสาขาวิชา
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <svg className="w-5 h-5 text-rose-500 mt-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                        <span className="text-sm text-slate-600 font-medium leading-relaxed">
                          สาขาวิชาวิศวกรรมชีวการแพทย์ อาคาร 78 ชั้น 4<br />
                          คณะวิทยาศาสตร์ประยุกต์ มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ<br />
                          1518 ถนนประชาราษฎร์ 1 แขวงวงศ์สว่าง เขตบางซื่อ กรุงเทพฯ 10800
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <svg className="w-5 h-5 text-rose-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                        <span className="text-sm text-slate-600 font-medium">02-555-2000 ต่อ 4402</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <svg className="w-5 h-5 text-rose-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                        <span className="text-sm text-slate-600 font-medium">bme.kmutnb.th@gmail.com</span>
                      </div>
                    </div>
                  </div>

                  {/* คอลัมน์ 3: ผังเว็บไซต์ */}
                  <div className="lg:col-span-4">
                    <h3 className="text-lg font-extrabold text-slate-900 mb-6 border-l-4 border-rose-500 pl-3">
                      ผังเว็บไซต์
                    </h3>
                    <ul className="grid grid-cols-2 gap-x-4 gap-y-3">
                      <li><Link to="/" className="text-sm text-slate-600 font-medium hover:text-rose-600 transition-colors flex items-center gap-1.5"><span className="text-[10px]">▶</span> หน้าแรก</Link></li>
                      <li><Link to="/about/department" className="text-sm text-slate-600 font-medium hover:text-rose-600 transition-colors flex items-center gap-1.5"><span className="text-[10px]">▶</span> เกี่ยวกับสาขาวิชา</Link></li>
                      <li><Link to="/admission" className="text-sm text-slate-600 font-medium hover:text-rose-600 transition-colors flex items-center gap-1.5"><span className="text-[10px]">▶</span> สมัครเรียน</Link></li>
                      <li><Link to="/events" className="text-sm text-slate-600 font-medium hover:text-rose-600 transition-colors flex items-center gap-1.5"><span className="text-[10px]">▶</span> ข่าวสารและกิจกรรม</Link></li>
                      <li><Link to="/student-services/academic-it" className="text-sm text-slate-600 font-medium hover:text-rose-600 transition-colors flex items-center gap-1.5"><span className="text-[10px]">▶</span> บริการนักศึกษา</Link></li>
                      <li><Link to="/curriculum" className="text-sm text-slate-600 font-medium hover:text-rose-600 transition-colors flex items-center gap-1.5"><span className="text-[10px]">▶</span> แผนการเรียน</Link></li>
                      <li><Link to="/alumni/relations" className="text-sm text-slate-600 font-medium hover:text-rose-600 transition-colors flex items-center gap-1.5"><span className="text-[10px]">▶</span> ศิษย์เก่าสัมพันธ์</Link></li>
                      <li><Link to="/shop" className="text-sm text-slate-600 font-medium hover:text-rose-600 transition-colors flex items-center gap-1.5"><span className="text-[10px]">▶</span> ร้านค้าสาขาวิชา</Link></li>
                      <li><Link to="/contact" className="text-sm text-slate-600 font-medium hover:text-rose-600 transition-colors flex items-center gap-1.5"><span className="text-[10px]">▶</span> ติดต่อเรา</Link></li>
                    </ul>
                  </div>

                </div>

                {/* Bottom Copyright & Legal */}
                <div className="border-t border-slate-200 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
                  <p className="text-xs text-slate-500 font-medium text-center md:text-left">
                    © {new Date().getFullYear()} BME KMUTNB. สงวนลิขสิทธิ์.<br />
                    สาขาวิชาวิศวกรรมชีวการแพทย์ ภาควิชาฟิสิกส์อุตสาหกรรมและอุปกรณ์การแพทย์ คณะวิทยาศาสตร์ประยุกต์
                  </p>
                  <div className="flex gap-4">
                    <Link to="/contact" className="text-xs text-slate-500 hover:text-rose-600 font-medium transition-colors">นโยบายความเป็นส่วนตัว (PDPA)</Link>
                    <span className="text-slate-300">|</span>
                    <Link to="/contact" className="text-xs text-slate-500 hover:text-rose-600 font-medium transition-colors">ข้อกำหนดการใช้งาน</Link>
                  </div>
                </div>

              </div>
            </footer>

            <ScrollToTopButton />
          </div>
        </Router>
      </LanguageProvider>
    </AuthProvider>
  );
}