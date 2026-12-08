import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuroraBackground, SectionBanner, CloudLoader } from '../components/ThemeElements';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../supabaseClient';

// ==========================================
// 📌 ค่าคงที่สำหรับสไตล์
// ==========================================
const QUICK_NAV_SECTIONS = [
  { id: 'sec-shop-info', label: 'รายละเอียดร้านค้า' },
  { id: 'sec-shop-products', label: 'รายการสินค้า' },
  { id: 'sec-shop-contact', label: 'วิธีสั่งซื้อและติดต่อ' }
];

const PRODUCT_STATUS_META = {
  open: {
    optionLabel: 'เปิดการขาย',
    cardBadge: 'เปิดการขาย',
    adminBadge: 'เปิดขาย',
    badgeTone: 'bg-emerald-500/95 text-white',
    adminTone: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    disabledBtnText: 'ยังไม่มีลิงก์สั่งซื้อ'
  },
  upcoming: {
    optionLabel: 'เร็วๆ นี้ (เปิดขายตามกำหนด)',
    cardBadge: 'เร็วๆ นี้',
    adminBadge: 'เปิดขายตามกำหนด',
    badgeTone: 'bg-amber-500/95 text-white',
    adminTone: 'bg-amber-50 text-amber-700 border-amber-200',
    disabledBtnText: 'เปิดขายตามกำหนด (เร็วๆ นี้)'
  },
  closed: {
    optionLabel: 'ปิดการขาย',
    cardBadge: 'ปิดการขาย',
    adminBadge: 'ปิดการขาย',
    badgeTone: 'bg-slate-900/85 text-white',
    adminTone: 'bg-slate-100 text-slate-600 border-slate-200',
    disabledBtnText: 'ปิดการขายแล้ว'
  }
};

const CAT_STYLE = {
  'เสื้อ & แฟชั่น': {
    emoji: '👕',
    grad: 'from-purple-400 to-indigo-400',
    chip: 'bg-purple-50 text-purple-700 border-purple-200'
  },
  'แก้ว & ขวดน้ำ': {
    emoji: '🥤',
    grad: 'from-rose-400 to-orange-300',
    chip: 'bg-rose-50 text-rose-700 border-rose-200'
  },
  'เครื่องเขียน': {
    emoji: '✏️',
    grad: 'from-amber-300 to-yellow-300',
    chip: 'bg-amber-50 text-amber-700 border-amber-200'
  },
  'ของที่ระลึก': {
    emoji: '🎁',
    grad: 'from-teal-400 to-emerald-300',
    chip: 'bg-teal-50 text-teal-700 border-teal-200'
  },
  'อื่นๆ': {
    emoji: '✨',
    grad: 'from-sky-400 to-blue-300',
    chip: 'bg-sky-50 text-sky-700 border-sky-200'
  }
};

const SOCIAL_TONES = [
  { label: '📘 Facebook (สีน้ำเงิน)', value: 'bg-[#1877F2]' },
  { label: '📸 Instagram (สีรุ้ง)', value: 'bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-500' },
  { label: '💬 Line (สีเขียว)', value: 'bg-[#00B900]' },
  { label: '✖️ X / Twitter (สีดำ)', value: 'bg-black' },
  { label: '🌐 Website (สีเทา)', value: 'bg-slate-700' }
];

const BADGES = ['', 'ใหม่', 'ขายดี', 'พรีออเดอร์', 'จำนวนจำกัด'];

const EMPTY_PRODUCT_FORM = {
  id: '',
  name: '',
  price: '',
  category: '',
  sale_period: '',
  status: 'open',
  badge: '',
  description: '',
  image_url: '',
  buy_url: '',
  is_visible: true
};

// ==========================================
// 📌 Components ปุ่มจัดการ UI (แอดมิน)
// ==========================================

// ⚪🔴 ปุ่ม แก้ไข / ลบ บนตัวการ์ดต่างๆ
const ActionButtons = ({ onEdit, onDelete, positionClass = 'absolute top-3 right-3', hideDelete = false }) => (
  <div className={`${positionClass} flex items-center gap-1.5 z-30`}>
    {onEdit && (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onEdit();
        }}
        className="w-8 h-8 flex items-center justify-center bg-slate-800/85 backdrop-blur-md text-white rounded-xl shadow-xs hover:bg-purple-700 active:scale-95 transition-all border border-white/15 cursor-pointer"
        title="แก้ไข"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.4"
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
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
        className="w-8 h-8 flex items-center justify-center bg-rose-500/90 backdrop-blur-md text-white rounded-xl shadow-xs hover:bg-rose-600 active:scale-95 transition-all border border-white/15 cursor-pointer"
        title="ลบทิ้ง"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.4"
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
          />
        </svg>
      </button>
    )}
  </div>
);

// ⚪ ปุ่มแก้ไขระดับส่วน / แบนเนอร์
const BannerEditButton = ({ onClick, title = 'แก้ไข', label = '' }) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    className="h-9 px-3 bg-white/95 border border-slate-200 text-slate-600 hover:text-purple-700 hover:bg-purple-50 hover:border-purple-200 rounded-xl shadow-2xs transition-all active:scale-95 cursor-pointer inline-flex items-center justify-center gap-1.5 text-xs font-bold shrink-0"
  >
    <svg className="w-4 h-4 text-purple-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.4"
        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
      />
    </svg>
    {label && <span>{label}</span>}
  </button>
);

// ⚫ ปุ่มเพิ่มข้อมูล
const AddButton = ({ onClick, text }) => (
  <button
    type="button"
    onClick={onClick}
    className="px-3.5 sm:px-4 h-9 bg-slate-900 text-white rounded-xl text-xs font-bold shadow-2xs hover:bg-purple-800 active:scale-95 transition-all cursor-pointer inline-flex items-center gap-1.5 shrink-0"
  >
    <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.6" d="M12 4v16m8-8H4" />
    </svg>
    <span>{text}</span>
  </button>
);

// 📌 ฟังก์ชันดึงไอคอน Social Media
const getSocialIcon = (label) => {
  const lower = String(label).toLowerCase();
  if (lower.includes('facebook') || lower.includes('fb')) {
    return (
      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    );
  }
  if (lower.includes('instagram') || lower.includes('ig')) {
    return (
      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
      </svg>
    );
  }
  if (lower.includes('line')) {
    return (
      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
        <path d="M24 10.304c0-5.369-5.383-9.738-12-9.738-6.616 0-12 4.369-12 9.738 0 4.814 3.961 8.875 9.539 9.596.903.155 1.25.466 1.439.816.146.269.213.623.111 1.233-.062.368-.293 1.764-.356 2.146-.089.544-.38 1.722 1.503.929 1.882-.793 10.155-5.968 11.233-9.614C23.765 13.882 24 12.181 24 10.304zm-14.887 3.39h-2.583a.47.47 0 01-.47-.47V7.126c0-.26.21-.47.47-.47h2.583c.26 0 .47.21.47.47v5.628c0 .26-.21.47-.47.47zm3.189 0h-1.077a.47.47 0 01-.47-.47V7.126c0-.26.21-.47.47-.47h1.077c.26 0 .47.21.47.47v5.628c0 .26-.21.47-.47.47zm5.556 0h-2.322a.47.47 0 01-.47-.47v-1.782h-1.638v1.782c0 .26-.21.47-.47.47h-1.076a.47.47 0 01-.47-.47V7.126c0-.26.21-.47.47-.47h1.076c.26 0 .47.21.47.47v1.783h1.638V7.126c0-.26.21-.47.47-.47h2.322c.26 0 .47.21.47.47v5.628c0 .26-.21.47-.47.47z" />
      </svg>
    );
  }
  return (
    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
      />
    </svg>
  );
};

// ==========================================
// 📌 Helper Functions
// ==========================================
const formatPrice = (n) => {
  if (n === '' || n === null || n === undefined) return '-';
  const num = Number(String(n).replace(/,/g, ''));
  return Number.isNaN(num) ? String(n) : `฿${num.toLocaleString('th-TH')}`;
};

const formatImageUrl = (url) => {
  if (!url) return '';
  const trimmed = String(url).trim();
  const driveMatch =
    trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/) ||
    trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) {
    return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1080`;
  }
  return trimmed;
};

// รองรับขนาด 1080 x 1350 px (อัตราส่วน 4:5)
const ProductVisual = ({ product, className = 'aspect-[4/5]' }) => {
  const style = CAT_STYLE[product.category] || CAT_STYLE['อื่นๆ'];
  const imgSrc = formatImageUrl(product.image_url);

  return imgSrc ? (
    <div className={`w-full ${className} bg-slate-50 overflow-hidden`}>
      <img
        src={imgSrc}
        alt={product.name}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
    </div>
  ) : (
    <div
      className={`w-full ${className} bg-gradient-to-br ${style.grad} flex items-center justify-center relative overflow-hidden`}
    >
      <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/25" />
      <div className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full bg-white/20" />
      <span className="text-5xl sm:text-6xl drop-shadow-md relative z-10">{style.emoji}</span>
    </div>
  );
};

export default function Shop() {
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState({
    page_title: 'BME Store & Merchandise',
    page_subtitle: 'สินค้าที่ระลึกและของใช้ประจำสาขาวิชาวิศวกรรมชีวการแพทย์ มจพ.',
    categories: ['เสื้อ & แฟชั่น', 'แก้ว & ขวดน้ำ', 'เครื่องเขียน', 'ของที่ระลึก', 'อื่นๆ'],
    order_steps: [],
    social_links: []
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState('ทั้งหมด');
  const [activeNav, setActiveNav] = useState('sec-shop-info');

  // ⚙️ States สำหรับ Admin
  const [showProductForm, setShowProductForm] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadPreviewUrl, setUploadPreviewUrl] = useState('');

  const [showSettingsForm, setShowSettingsForm] = useState(false);
  const [settingsModalType, setSettingsModalType] = useState('header');
  const [settingsForm, setSettingsForm] = useState({});

  const [jsonModalState, setJsonModalState] = useState({ isOpen: false, field: '', index: -1, data: {} });

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // สร้างและล้าง ObjectURL สำหรับพรีวิวรูปขนาด 1080x1350
  useEffect(() => {
    if (!uploadFile) {
      setUploadPreviewUrl('');
      return;
    }
    const objectUrl = URL.createObjectURL(uploadFile);
    setUploadPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [uploadFile]);

  // 🔒 ตรวจสอบสิทธิ์แบบครอบคลุม
  const canManageShop = useMemo(() => {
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

  // 📌 ตรวจจับตำแหน่ง Scroll เพื่อไฮไลต์ปุ่ม Quick Jump Navigation
  useEffect(() => {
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
  }, []);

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
    fetchShopData();
  }, []);

  const fetchShopData = async () => {
    setLoading(true);
    try {
      const { data: settingsData } = await supabase.from('shop_settings').select('*').eq('id', 1).single();
      if (settingsData) setSettings(settingsData);

      const { data: productsData } = await supabase
        .from('shop_products')
        .select('*')
        .order('created_at', { ascending: false });
      if (productsData) setProducts(productsData);
    } catch (err) {
      console.error('Fetch shop error:', err);
    } finally {
      setLoading(false);
    }
  };

  const visibleProducts = useMemo(() => {
    return products.filter((p) => {
      if (!canManageShop && !p.is_visible) return false;
      const matchCat = activeCat === 'ทั้งหมด' || p.category === activeCat;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.description || '').toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [products, canManageShop, activeCat, search]);

  const stats = useMemo(
    () => ({
      total: products.length,
      open: products.filter((p) => p.status === 'open').length,
      upcoming: products.filter((p) => p.status === 'upcoming').length,
      closed: products.filter((p) => p.status === 'closed').length
    }),
    [products]
  );

  // ==========================================
  // 📌 ฟังก์ชันจัดการสินค้า (แอดมิน)
  // ==========================================
  const openCreateProduct = () => {
    setUploadFile(null);
    setProductForm({ ...EMPTY_PRODUCT_FORM, category: settings.categories?.[0] || 'อื่นๆ' });
    setFormError('');
    setShowProductForm(true);
  };

  const openEditProduct = (p) => {
    setUploadFile(null);
    setProductForm({
      id: p.id,
      name: p.name || '',
      price: String(p.price ?? ''),
      category: p.category || settings.categories?.[0] || 'อื่นๆ',
      sale_period: p.sale_period || '',
      status: p.status || 'open',
      badge: p.badge || '',
      description: p.description || '',
      image_url: p.image_url || '',
      buy_url: p.buy_url || '',
      is_visible: Boolean(p.is_visible)
    });
    setFormError('');
    setShowProductForm(true);
  };

  const handleProductChange = (e) => {
    const { name, value } = e.target;
    setProductForm((prev) => ({ ...prev, [name]: value }));
  };

  const uploadImageToSupabase = async (file) => {
    if (!file) return null;
    const fileExt = file.name.split('.').pop();
    const fileName = `shop_${Date.now()}_${Math.floor(Math.random() * 1000)}.${fileExt}`;
    const { error } = await supabase.storage.from('images').upload(`shop/${fileName}`, file);
    if (error) throw error;
    const { data } = supabase.storage.from('images').getPublicUrl(`shop/${fileName}`);
    return data.publicUrl;
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    if (!canManageShop) return;
    if (!productForm.name.trim()) return setFormError('กรุณากรอกชื่อสินค้า');
    if (productForm.price === '' || Number(productForm.price) < 0) return setFormError('กรุณากรอกราคาให้ถูกต้อง');

    setSubmitting(true);
    try {
      let finalImgUrl = productForm.image_url;
      if (uploadFile) {
        const uploadedUrl = await uploadImageToSupabase(uploadFile);
        if (uploadedUrl) finalImgUrl = uploadedUrl;
      }

      const payload = {
        name: productForm.name.trim(),
        price: Number(productForm.price),
        category: productForm.category,
        sale_period: productForm.sale_period.trim(),
        status: productForm.status,
        badge: productForm.badge,
        description: productForm.description.trim(),
        image_url: finalImgUrl.trim(),
        buy_url: productForm.buy_url.trim(),
        is_visible: productForm.is_visible
      };

      if (productForm.id) {
        await supabase.from('shop_products').update(payload).eq('id', productForm.id);
      } else {
        await supabase.from('shop_products').insert([payload]);
      }
      setShowProductForm(false);
      fetchShopData();
    } catch (err) {
      setFormError('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteProduct = async (id, name) => {
    if (!canManageShop) return;
    if (!window.confirm(`ยืนยันการลบทิ้งสินค้า: "${name}" ?\nข้อมูลจะหายไปจากระบบถาวร`)) return;
    try {
      await supabase.from('shop_products').delete().eq('id', id);
      fetchShopData();
    } catch (err) {
      alert('ไม่สามารถลบสินค้าได้');
    }
  };

  // ==========================================
  // 📌 ฟังก์ชันจัดการตั้งค่าหน้าเว็บ (แอดมิน)
  // ==========================================
  const openSettings = (type) => {
    setSettingsModalType(type);
    setSettingsForm({
      page_title: settings.page_title,
      page_subtitle: settings.page_subtitle,
      categoriesText: (settings.categories || []).join(', '),
      orderStepsText: (settings.order_steps || []).join('\n')
    });
    setFormError('');
    setShowSettingsForm(true);
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    if (!canManageShop) return;
    setSubmitting(true);
    try {
      const catsArray = settingsForm.categoriesText
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
      const stepsArray = settingsForm.orderStepsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        page_title: settingsForm.page_title,
        page_subtitle: settingsForm.page_subtitle,
        categories: catsArray,
        order_steps: stepsArray
      };

      await supabase.from('shop_settings').update(payload).eq('id', 1);
      setShowSettingsForm(false);
      fetchShopData();
    } catch (err) {
      setFormError('เกิดข้อผิดพลาดในการบันทึกการตั้งค่า');
    } finally {
      setSubmitting(false);
    }
  };

  // จัดการ JSON (โซเชียลมีเดีย)
  const openJsonModal = (index = -1) => {
    let initialData = { label: '', value: '', href: '', tone: 'bg-[#1877F2]' };
    if (index >= 0 && settings.social_links?.[index]) {
      initialData = { ...settings.social_links[index] };
    }
    setJsonModalState({ isOpen: true, field: 'social_links', index, data: initialData });
  };

  const saveJsonItem = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { index, data } = jsonModalState;
      const newArray = [...(settings.social_links || [])];
      if (index >= 0) newArray[index] = data;
      else newArray.push(data);

      await supabase.from('shop_settings').update({ social_links: newArray }).eq('id', 1);
      setSettings({ ...settings, social_links: newArray });
      setJsonModalState({ isOpen: false, field: '', index: -1, data: {} });
    } catch (err) {
      alert('บันทึกไม่สำเร็จ');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteJsonItem = async (index) => {
    if (!window.confirm('ยืนยันการลบทิ้งช่องทางติดต่อนี้?')) return;
    try {
      const newArray = [...(settings.social_links || [])];
      newArray.splice(index, 1);
      await supabase.from('shop_settings').update({ social_links: newArray }).eq('id', 1);
      setSettings({ ...settings, social_links: newArray });
    } catch (err) {
      alert('ลบไม่สำเร็จ');
    }
  };

  const bentoGlass =
    'rounded-3xl sm:rounded-[2.25rem] bg-white/90 backdrop-blur-2xl shadow-[0_8px_30px_rgba(15,23,42,0.04)] border border-slate-200/70 relative overflow-hidden';
  const inputClass =
    'w-full px-3.5 sm:px-4 py-2.5 sm:py-3 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-300/50 transition-all font-medium text-slate-900';
  const labelClass = 'block text-xs font-bold text-slate-700 mb-1';

  const activePreviewUrl = uploadPreviewUrl || formatImageUrl(productForm.image_url);

  return (
    <div className="relative font-sans text-slate-900 bg-[#fdfcff] min-h-screen pt-2 sm:pt-4 pb-24 sm:pb-32 overflow-x-clip">
      <AuroraBackground />

      <div className="relative z-10 max-w-[1250px] mx-auto px-3 sm:px-5 lg:px-6">
        {/* ---------------- 📌 Header (กระชับพื้นที่ส่วนหัว + Quick Jump Navigation) ---------------- */}
        <div className="text-center max-w-4xl mx-auto pt-1 sm:pt-2 pb-5 sm:pb-7 relative">
          {canManageShop && (
            <div className="flex justify-center sm:justify-end mb-2">
              <BannerEditButton
                onClick={() => openSettings('header')}
                title="แก้ไขหัวข้อหน้าร้านค้า"
                label="แก้ไขหัวข้อหน้า"
              />
            </div>
          )}

          <h1 className="text-[1.75rem] sm:text-4xl md:text-5xl font-extrabold mb-2 tracking-tight leading-[1.2] text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-purple-800 to-rose-600 px-1">
            {settings.page_title}
          </h1>
          <p className="font-medium text-slate-600 text-sm sm:text-base md:text-lg leading-relaxed mx-auto max-w-2xl whitespace-pre-line px-2">
            {settings.page_subtitle}
          </p>

          {/* ⚡ แถบปุ่มลัดข้ามหมวดหมู่ (Quick Jump Navigation) */}
          <div className="mt-3.5 sm:mt-4 flex flex-wrap items-center justify-center gap-2">
            <nav
              aria-label="ทางลัดหมวดหมู่ร้านค้า"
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

        {/* ---------------- แผงสรุปข้อมูลสำหรับแอดมิน ---------------- */}
        {canManageShop && (
          <div className={`p-4 sm:p-6 md:p-8 mb-8 sm:mb-10 ${bentoGlass} border-purple-200/80`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
                  <span className="w-1.5 h-5 sm:h-6 bg-gradient-to-b from-purple-500 to-indigo-400 rounded-full shrink-0" />
                  <span>ระบบจัดการร้านค้า (แอดมิน)</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                  ข้อมูลทั้งหมดเชื่อมต่อกับระบบฐานข้อมูลเรียลไทม์
                </p>
              </div>
              <AddButton onClick={openCreateProduct} text="เพิ่มสินค้าใหม่" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-4 sm:mt-5">
              {[
                { label: 'สินค้าทั้งหมด', value: stats.total, tone: 'bg-purple-50 text-purple-700 border-purple-100' },
                { label: 'กำลังเปิดขาย', value: stats.open, tone: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
                { label: 'เปิดขายตามกำหนด', value: stats.upcoming, tone: 'bg-amber-50 text-amber-700 border-amber-100' },
                { label: 'ปิดการขายแล้ว', value: stats.closed, tone: 'bg-rose-50 text-rose-700 border-rose-100' }
              ].map((s) => (
                <div
                  key={s.label}
                  className={`rounded-2xl border p-3.5 sm:p-4 flex flex-col items-center justify-center text-center ${s.tone}`}
                >
                  <p className="text-2xl sm:text-3xl font-black">{s.value}</p>
                  <p className="text-xs font-bold mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ---------------- Section 1: รายละเอียดร้านค้า ---------------- */}
        <section id="sec-shop-info" className="scroll-mt-20">
          <div className={`p-4 sm:p-6 md:p-9 mb-8 sm:mb-10 ${bentoGlass}`}>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-6 sm:mb-8 relative">
              <div className="w-full sm:flex-1 text-center sm:text-left">
                <SectionBanner text="รายละเอียดร้านค้า" variant="website" />
              </div>
              {canManageShop && (
                <div className="flex items-center justify-center sm:justify-end gap-2 shrink-0 w-full sm:w-auto">
                  <BannerEditButton
                    onClick={() => alert('ส่วนนี้จำลอง UI การแก้ไขรายละเอียดร้านค้า')}
                    title="แก้ไขรายละเอียด"
                    label="แก้ไข"
                  />
                  <AddButton onClick={() => alert('ส่วนนี้จำลอง UI การเพิ่มรายละเอียด')} text="เพิ่มข้อมูล" />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {[
                {
                  icon: '📝',
                  title: 'สั่งซื้อผ่านฟอร์มออนไลน์',
                  desc: 'คลิกปุ่มสั่งซื้อที่รายการสินค้าเพื่อเข้าสู่หน้าสั่งซื้อ',
                  tone: 'from-purple-50 to-indigo-50 border-purple-100'
                },
                {
                  icon: '📦',
                  title: 'รับสินค้าที่ภาควิชา / จัดส่ง',
                  desc: 'เลือกรับสินค้าที่สาขา หรือเลือกบริการจัดส่ง',
                  tone: 'from-rose-50 to-orange-50 border-rose-100'
                },
                {
                  icon: '🎓',
                  title: 'สนับสนุนกิจกรรมสาขา',
                  desc: 'รายได้นำไปใช้จัดกิจกรรมนักศึกษาและเครือข่ายศิษย์เก่า',
                  tone: 'from-teal-50 to-emerald-50 border-teal-100'
                }
              ].map((item) => (
                <div
                  key={item.title}
                  className={`relative rounded-2xl sm:rounded-[1.75rem] border bg-gradient-to-br ${item.tone} p-5 sm:p-6 shadow-2xs`}
                >
                  {canManageShop && (
                    <ActionButtons
                      positionClass="absolute top-3.5 right-3.5"
                      onEdit={() => alert('แก้ไขข้อมูล')}
                      onDelete={() => alert('ลบข้อมูลนี้')}
                    />
                  )}

                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white shadow-2xs flex items-center justify-center text-xl sm:text-2xl mb-3.5 sm:mb-4">
                    {item.icon}
                  </div>
                  <h3
                    className={`text-base sm:text-lg font-black text-slate-800 mb-1.5 ${
                      canManageShop ? 'pr-16' : ''
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Section 2: รายการสินค้า ---------------- */}
        <section id="sec-shop-products" className="scroll-mt-20">
          <div className={`p-4 sm:p-6 md:p-9 mb-8 sm:mb-10 ${bentoGlass}`}>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-6 sm:mb-8 relative">
              <div className="w-full sm:flex-1 text-center sm:text-left">
                <SectionBanner text="รายการสินค้า" variant="exam" />
              </div>
              {canManageShop && (
                <div className="flex items-center justify-center sm:justify-end gap-2 shrink-0 w-full sm:w-auto">
                  <BannerEditButton
                    onClick={() => openSettings('categories')}
                    title="ตั้งค่าหมวดหมู่"
                    label="หมวดหมู่"
                  />
                  <AddButton onClick={openCreateProduct} text="เพิ่มสินค้า" />
                </div>
              )}
            </div>

            {/* ช่องค้นหา */}
            <div className="max-w-xl mx-auto relative mb-5 sm:mb-6">
              <div className="absolute inset-y-0 left-0 pl-4 sm:pl-5 flex items-center pointer-events-none">
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <input
                type="text"
                placeholder="ค้นหาสินค้า..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-11 sm:pl-12 pr-4 py-3 sm:py-3.5 bg-slate-50/90 focus:bg-white shadow-2xs rounded-full text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-400 text-sm sm:text-base font-medium transition-all border border-slate-200/80"
              />
            </div>

            {/* แท็บหมวดหมู่ */}
            <div className="flex items-center sm:justify-center gap-2 mb-7 sm:mb-9 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {['ทั้งหมด', ...(settings.categories || [])].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCat(cat)}
                  className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    activeCat === cat
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100/80 text-slate-600 hover:bg-purple-50 hover:text-purple-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {loading ? (
              <CloudLoader />
            ) : visibleProducts.length === 0 ? (
              <div className="text-center py-14 sm:py-16 bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
                <p className="text-4xl sm:text-5xl mb-3">🛍️</p>
                <p className="text-base sm:text-lg font-black text-slate-800">ไม่มีรายการสินค้า</p>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">ลองเปลี่ยนคำค้นหาหรือเลือกหมวดหมู่อื่น</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {visibleProducts.map((p) => {
                  const style = CAT_STYLE[p.category] || CAT_STYLE['อื่นๆ'];
                  const statusInfo = PRODUCT_STATUS_META[p.status] || PRODUCT_STATUS_META.open;
                  const isOpen = p.status === 'open';

                  return (
                    <motion.div
                      key={p.id}
                      layout
                      whileHover={{ y: -5 }}
                      className={`relative rounded-2xl sm:rounded-[2rem] bg-white border border-slate-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden flex flex-col ${
                        !p.is_visible ? 'opacity-60 grayscale-[30%]' : ''
                      }`}
                    >
                      {canManageShop && (
                        <ActionButtons
                          onEdit={() => openEditProduct(p)}
                          onDelete={() => deleteProduct(p.id, p.name)}
                          positionClass="absolute top-3 right-3"
                        />
                      )}

                      <div className="relative">
                        <ProductVisual product={p} />
                        {p.badge && (
                          <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[11px] font-black text-rose-600 shadow-xs">
                            {p.badge}
                          </span>
                        )}
                        {!canManageShop && (
                          <span
                            className={`absolute top-3 right-3 px-3 py-1 rounded-full text-[11px] font-extrabold shadow-xs ${statusInfo.badgeTone}`}
                          >
                            {statusInfo.cardBadge}
                          </span>
                        )}
                      </div>

                      <div className="p-4 sm:p-5 flex flex-col flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
                          <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${style.chip}`}>
                            {p.category}
                          </span>
                          <div className="flex items-center gap-1">
                            {canManageShop && (
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusInfo.adminTone}`}
                              >
                                {statusInfo.adminBadge}
                              </span>
                            )}
                            {!p.is_visible && (
                              <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                                ซ่อนจากเว็บ
                              </span>
                            )}
                          </div>
                        </div>

                        <h3 className="text-base sm:text-lg font-black text-slate-800 leading-snug mb-1.5">{p.name}</h3>
                        <p className="text-xs text-slate-500 font-medium leading-relaxed line-clamp-3 mb-3">
                          {p.description}
                        </p>

                        {p.sale_period && (
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl mb-4 border border-slate-100">
                            <span className="truncate">🗓️ {p.sale_period}</span>
                          </div>
                        )}

                        <div className="mt-auto">
                          <div className="flex items-end justify-between mb-3">
                            <p className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-rose-500">
                              {formatPrice(p.price)}
                            </p>
                          </div>

                          {isOpen && p.buy_url ? (
                            <a
                              href={p.buy_url}
                              target="_blank"
                              rel="noreferrer"
                              className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-purple-600 to-rose-500 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center justify-center"
                            >
                              ไปที่หน้าสั่งซื้อสินค้า
                            </a>
                          ) : (
                            <button
                              type="button"
                              disabled
                              className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-not-allowed ${
                                p.status === 'upcoming'
                                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                  : 'bg-slate-300 text-white'
                              }`}
                            >
                              {statusInfo.disabledBtnText}
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ---------------- Section 3: วิธีสั่งซื้อและติดต่อ ---------------- */}
        <section id="sec-shop-contact" className="scroll-mt-20">
          <div className={`p-4 sm:p-6 md:p-9 mb-10 ${bentoGlass}`}>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-6 sm:mb-8 relative">
              <div className="w-full sm:flex-1 text-center sm:text-left">
                <SectionBanner text="วิธีสั่งซื้อและติดต่อ" variant="social" />
              </div>
              {canManageShop && (
                <div className="flex items-center justify-center sm:justify-end gap-2 shrink-0 w-full sm:w-auto">
                  <BannerEditButton onClick={() => openSettings('steps')} title="ตั้งค่าขั้นตอน" label="ขั้นตอน" />
                  <AddButton onClick={() => openJsonModal()} text="เพิ่มช่องทาง" />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
              {/* ขั้นตอนการสั่งซื้อ */}
              <div className="rounded-2xl sm:rounded-[2rem] bg-slate-50/75 border border-slate-200/70 shadow-2xs p-5 sm:p-7 relative">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                  <h3 className="text-base sm:text-lg font-black text-slate-800 flex items-center gap-2.5">
                    <span className="w-1.5 h-5 sm:h-6 bg-gradient-to-b from-purple-500 to-indigo-400 rounded-full shrink-0" />
                    <span>ขั้นตอนการสั่งซื้อ</span>
                  </h3>
                  {canManageShop && (
                    <div className="flex items-center gap-1.5">
                      <BannerEditButton
                        onClick={() => openSettings('steps')}
                        title="แก้ไขขั้นตอนทั้งหมด"
                        label="แก้ไข"
                      />
                    </div>
                  )}
                </div>

                <ul className="space-y-3">
                  {(settings.order_steps || []).length === 0 ? (
                    <li className="text-center py-6 text-xs sm:text-sm text-slate-400 font-medium bg-white rounded-2xl border border-dashed border-slate-200">
                      ยังไม่มีข้อมูลขั้นตอนการสั่งซื้อ
                    </li>
                  ) : (
                    (settings.order_steps || []).map((step, i) => (
                      <li
                        key={i}
                        className={`flex items-center gap-3.5 p-3.5 bg-white rounded-2xl shadow-2xs border border-slate-200/70 relative ${
                          canManageShop ? 'pr-20' : ''
                        }`}
                      >
                        <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-purple-600 to-rose-500 text-white text-xs sm:text-[13px] font-black flex items-center justify-center shrink-0">
                          {i + 1}
                        </span>
                        <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed flex-1">{step}</p>

                        {canManageShop && (
                          <ActionButtons
                            positionClass="absolute top-1/2 -translate-y-1/2 right-3"
                            onEdit={() => openSettings('steps')}
                            hideDelete={true}
                          />
                        )}
                      </li>
                    ))
                  )}
                </ul>
              </div>

              {/* ช่องทางการติดต่อ */}
              <div className="rounded-2xl sm:rounded-[2rem] bg-slate-50/75 border border-slate-200/70 shadow-2xs p-5 sm:p-7 relative">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                  <h3 className="text-base sm:text-lg font-black text-slate-800 flex items-center gap-2.5">
                    <span className="w-1.5 h-5 sm:h-6 bg-rose-500 rounded-full shrink-0" />
                    <span>ช่องทางติดต่อ</span>
                  </h3>
                  {canManageShop && <AddButton onClick={() => openJsonModal()} text="เพิ่มช่องทาง" />}
                </div>

                <div className="space-y-3">
                  {(settings.social_links || []).length === 0 ? (
                    <div className="text-center py-6 text-xs sm:text-sm text-slate-400 font-medium bg-white rounded-2xl border border-dashed border-slate-200">
                      ยังไม่มีช่องทางการติดต่อ
                    </div>
                  ) : (
                    (settings.social_links || []).map((c, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center gap-3.5 p-3.5 bg-white rounded-2xl shadow-2xs border border-slate-200/70 relative ${
                          canManageShop ? 'pr-20' : ''
                        }`}
                      >
                        <a
                          href={c.href}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-3 flex-1 min-w-0 hover:opacity-80 transition-opacity"
                        >
                          <span
                            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full ${c.tone} text-white flex items-center justify-center shrink-0`}
                          >
                            {getSocialIcon(c.label)}
                          </span>

                          <div className="min-w-0">
                            <span className="block text-xs sm:text-sm font-black text-slate-800 leading-tight mb-0.5 truncate">
                              {c.label}
                            </span>
                            <span className="block text-[11px] font-medium text-slate-500 leading-tight truncate">
                              {c.value}
                            </span>
                          </div>
                        </a>

                        {canManageShop && (
                          <ActionButtons
                            positionClass="absolute top-1/2 -translate-y-1/2 right-3"
                            onEdit={() => openJsonModal(idx)}
                            onDelete={() => deleteJsonItem(idx)}
                          />
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ========================================================= */}
      {/* 🔒 Modal 1: ฟอร์มจัดการสินค้า (สำหรับแอดมิน) */}
      {/* ========================================================= */}
      <AnimatePresence>
        {canManageShop && showProductForm && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/70 backdrop-blur-md"
              onClick={() => setShowProductForm(false)}
            />
            <motion.form
              onSubmit={saveProduct}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-2xl flex flex-col max-h-[90vh] overflow-hidden shadow-2xl z-10"
            >
              <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-100 flex justify-between items-center shrink-0">
                <h3 className="text-base sm:text-lg font-black text-slate-900">
                  {productForm.id ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าใหม่'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="text-slate-400 hover:text-rose-600 bg-slate-100 w-8 h-8 rounded-full cursor-pointer flex justify-center items-center font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 sm:p-6 overflow-y-auto flex-1 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
                <div className="sm:col-span-2">
                  <label className={labelClass}>ชื่อสินค้า *</label>
                  <input
                    name="name"
                    required
                    value={productForm.name}
                    onChange={handleProductChange}
                    className={inputClass}
                    placeholder="เช่น เสื้อช็อป BME"
                  />
                </div>
                <div>
                  <label className={labelClass}>ราคา (บาท) *</label>
                  <input
                    type="number"
                    required
                    name="price"
                    value={productForm.price}
                    onChange={handleProductChange}
                    className={inputClass}
                    placeholder="เช่น 250"
                  />
                </div>
                <div>
                  <label className={labelClass}>สถานะการขาย</label>
                  <select
                    name="status"
                    value={productForm.status}
                    onChange={handleProductChange}
                    className={`${inputClass} cursor-pointer`}
                  >
                    <option value="open">{PRODUCT_STATUS_META.open.optionLabel}</option>
                    <option value="upcoming">{PRODUCT_STATUS_META.upcoming.optionLabel}</option>
                    <option value="closed">{PRODUCT_STATUS_META.closed.optionLabel}</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>หมวดหมู่</label>
                  <select
                    name="category"
                    value={productForm.category}
                    onChange={handleProductChange}
                    className={`${inputClass} cursor-pointer`}
                  >
                    {(settings.categories || []).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>ป้ายกำกับพิเศษ (สีแดงมุมการ์ด)</label>
                  <select
                    name="badge"
                    value={productForm.badge}
                    onChange={handleProductChange}
                    className={`${inputClass} cursor-pointer`}
                  >
                    {BADGES.map((b) => (
                      <option key={b} value={b}>
                        {b || '-- ไม่มีป้าย --'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2 border border-slate-200 p-4 rounded-xl bg-slate-50">
                  <label className={labelClass}>อัปโหลดรูปภาพสินค้า (ขนาด 1080 × 1350 px / อัตราส่วน 4:5)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setUploadFile(e.target.files[0])}
                    className="block w-full text-xs sm:text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-purple-50 file:text-purple-700 cursor-pointer"
                  />
                  <div className="mt-3">
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      หรือวางลิงก์รูปภาพ (Google Drive URL)
                    </label>
                    <input
                      name="image_url"
                      value={productForm.image_url}
                      onChange={handleProductChange}
                      placeholder="https://..."
                      className={inputClass}
                    />
                  </div>

                  {activePreviewUrl && (
                    <div className="mt-3 flex flex-col items-center">
                      <span className="text-[11px] font-bold text-slate-500 mb-1.5">
                        ตัวอย่างการแสดงผล (1080 × 1350 px)
                      </span>
                      <div className="w-36 aspect-[4/5] rounded-xl overflow-hidden border border-slate-200 bg-white shadow-xs">
                        <img
                          src={activePreviewUrl}
                          alt="ตัวอย่างรูปสินค้า"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>ระยะเวลาการขาย (แสดงให้ลูกค้าเห็น)</label>
                  <input
                    name="sale_period"
                    value={productForm.sale_period}
                    onChange={handleProductChange}
                    placeholder="เช่น 1 - 31 ส.ค. 69"
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>ลิงก์สำหรับสั่งซื้อ (Google Form, Line Shop ฯลฯ)</label>
                  <input
                    name="buy_url"
                    type="url"
                    value={productForm.buy_url}
                    onChange={handleProductChange}
                    placeholder="วางลิงก์หน้าสั่งซื้อ"
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>รายละเอียดสินค้าเพิ่มเติม</label>
                  <textarea
                    name="description"
                    rows="3"
                    value={productForm.description}
                    onChange={handleProductChange}
                    className={inputClass}
                    placeholder="ไซส์ สี หรือรายละเอียดจัดส่ง..."
                  />
                </div>

                <div className="sm:col-span-2 p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center">
                  <label className="flex items-center gap-3 cursor-pointer w-full">
                    <input
                      type="checkbox"
                      checked={productForm.is_visible}
                      onChange={(e) => setProductForm((p) => ({ ...p, is_visible: e.target.checked }))}
                      className="w-5 h-5 rounded accent-purple-600 cursor-pointer shrink-0"
                    />
                    <span className="text-xs sm:text-sm font-bold text-slate-700">
                      แสดงสินค้านี้บนเว็บ{' '}
                      <span className="text-[11px] text-slate-400 font-normal block sm:inline">
                        (ถ้าเอาติ๊กออก ลูกค้าจะไม่เห็นสินค้านี้)
                      </span>
                    </span>
                  </label>
                </div>
                {formError && (
                  <p className="sm:col-span-2 text-rose-600 font-bold text-xs sm:text-sm bg-rose-50 p-2.5 rounded-xl text-center border border-rose-200">
                    {formError}
                  </p>
                )}
              </div>

              <div className="px-4 sm:px-6 py-4 border-t border-slate-100 flex justify-end gap-2.5 bg-slate-50 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="px-5 py-2.5 rounded-full text-slate-600 font-bold bg-slate-200 hover:bg-slate-300 text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-full bg-purple-700 text-white font-bold hover:bg-purple-800 shadow-md text-xs sm:text-sm transition-colors cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 🔒 Modal 2: ฟอร์มตั้งค่าหน้าเว็บแบบแยกส่วน (Text Settings) */}
      {/* ========================================================= */}
      <AnimatePresence>
        {canManageShop && showSettingsForm && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/70 backdrop-blur-md"
              onClick={() => setShowSettingsForm(false)}
            />
            <motion.form
              onSubmit={saveSettings}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 bg-white w-full max-w-xl flex flex-col max-h-[90vh] overflow-hidden rounded-2xl sm:rounded-[2rem] shadow-2xl border border-slate-100"
            >
              <div className="flex justify-between items-center p-4 sm:p-5 border-b border-slate-100 shrink-0">
                <h3 className="text-base sm:text-lg font-black text-slate-900">
                  {settingsModalType === 'header'
                    ? 'แก้ไขข้อความส่วนหัว'
                    : settingsModalType === 'categories'
                    ? 'ตั้งค่าหมวดหมู่สินค้า'
                    : settingsModalType === 'steps'
                    ? 'แก้ไขขั้นตอนสั่งซื้อ'
                    : 'ตั้งค่า'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowSettingsForm(false)}
                  className="text-slate-400 hover:text-rose-600 bg-slate-100 w-8 h-8 rounded-full flex justify-center items-center cursor-pointer font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
                {settingsModalType === 'header' && (
                  <>
                    <div>
                      <label className={labelClass}>หัวข้อหลักบนสุด (H1)</label>
                      <input
                        value={settingsForm.page_title}
                        onChange={(e) => setSettingsForm((s) => ({ ...s, page_title: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>คำอธิบายใต้หัวข้อหลัก</label>
                      <textarea
                        rows="3"
                        value={settingsForm.page_subtitle}
                        onChange={(e) => setSettingsForm((s) => ({ ...s, page_subtitle: e.target.value }))}
                        className={`${inputClass} whitespace-pre-line`}
                      />
                    </div>
                  </>
                )}

                {settingsModalType === 'categories' && (
                  <div>
                    <label className={labelClass}>พิมพ์หมวดหมู่สินค้า (คั่นแต่ละชื่อด้วยลูกน้ำ ",")</label>
                    <textarea
                      rows="4"
                      value={settingsForm.categoriesText}
                      onChange={(e) => setSettingsForm((s) => ({ ...s, categoriesText: e.target.value }))}
                      className={inputClass}
                      placeholder="เสื้อ & แฟชั่น, แก้ว & ขวดน้ำ, เครื่องเขียน, ของที่ระลึก, อื่นๆ"
                    />
                    <p className="text-[11px] text-slate-500 mt-2 font-medium">
                      หมายเหตุ: ชื่อหมวดหมู่แนะนำสำหรับไอคอนและสีอัตโนมัติ: เสื้อ & แฟชั่น, แก้ว & ขวดน้ำ, เครื่องเขียน, ของที่ระลึก, อื่นๆ
                    </p>
                  </div>
                )}

                {settingsModalType === 'steps' && (
                  <div>
                    <label className={labelClass}>ขั้นตอนการสั่งซื้อ (ขึ้นบรรทัดใหม่ = ขั้นตอนใหม่)</label>
                    <textarea
                      rows="6"
                      value={settingsForm.orderStepsText}
                      onChange={(e) => setSettingsForm((s) => ({ ...s, orderStepsText: e.target.value }))}
                      className={`${inputClass} whitespace-pre-line`}
                      placeholder={'ขั้นตอนที่ 1...\nขั้นตอนที่ 2...'}
                    />
                  </div>
                )}
              </div>

              <div className="px-4 sm:px-6 py-4 border-t border-slate-100 flex justify-end gap-2.5 bg-slate-50 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowSettingsForm(false)}
                  className="px-5 py-2.5 rounded-full text-slate-600 font-bold bg-slate-200 hover:bg-slate-300 text-xs sm:text-sm cursor-pointer transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-full bg-purple-700 text-white font-bold hover:bg-purple-800 shadow-md text-xs sm:text-sm cursor-pointer transition-colors disabled:opacity-50"
                >
                  {submitting ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่า'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 🔒 Modal 3: ฟอร์มจัดการช่องทางโซเชียล */}
      {/* ========================================================= */}
      <AnimatePresence>
        {canManageShop && jsonModalState.isOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setJsonModalState({ isOpen: false, field: '', index: -1, data: {} })}
            />
            <motion.form
              onSubmit={saveJsonItem}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl sm:rounded-[2rem] w-full max-w-md flex flex-col shadow-2xl relative z-10 overflow-hidden"
            >
              <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-100 flex justify-between items-center shrink-0">
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                  {jsonModalState.index >= 0 ? 'แก้ไขช่องทางติดต่อ' : 'เพิ่มช่องทางติดต่อ'}
                </h3>
                <button
                  type="button"
                  onClick={() => setJsonModalState({ isOpen: false, field: '', index: -1, data: {} })}
                  className="text-slate-400 hover:text-rose-600 bg-slate-100 w-8 h-8 rounded-full flex justify-center items-center cursor-pointer font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 sm:p-6 space-y-4">
                <div>
                  <label className={labelClass}>ชื่อช่องทาง (เช่น Facebook)</label>
                  <input
                    required
                    className={inputClass}
                    value={jsonModalState.data.label || ''}
                    onChange={(e) =>
                      setJsonModalState((prev) => ({ ...prev, data: { ...prev.data, label: e.target.value } }))
                    }
                    placeholder="ชื่อแพลตฟอร์ม"
                  />
                </div>
                <div>
                  <label className={labelClass}>ชื่อเพจ / ชื่อผู้ใช้ (เช่น @bme.kmutnb)</label>
                  <input
                    required
                    className={inputClass}
                    value={jsonModalState.data.value || ''}
                    onChange={(e) =>
                      setJsonModalState((prev) => ({ ...prev, data: { ...prev.data, value: e.target.value } }))
                    }
                    placeholder="ไอดีหรือชื่อเพจ"
                  />
                </div>
                <div>
                  <label className={labelClass}>ลิงก์ URL ปลายทาง</label>
                  <input
                    required
                    type="url"
                    className={inputClass}
                    value={jsonModalState.data.href || ''}
                    onChange={(e) =>
                      setJsonModalState((prev) => ({ ...prev, data: { ...prev.data, href: e.target.value } }))
                    }
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className={labelClass}>สีโลโก้และพื้นหลัง</label>
                  <select
                    className={`${inputClass} cursor-pointer`}
                    value={jsonModalState.data.tone || 'bg-slate-700'}
                    onChange={(e) =>
                      setJsonModalState((prev) => ({ ...prev, data: { ...prev.data, tone: e.target.value } }))
                    }
                  >
                    {SOCIAL_TONES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="px-4 sm:px-6 py-4 border-t border-slate-100 flex justify-end gap-2.5 bg-slate-50 shrink-0">
                <button
                  type="button"
                  onClick={() => setJsonModalState({ isOpen: false, field: '', index: -1, data: {} })}
                  className="px-5 py-2.5 rounded-full text-slate-600 font-bold bg-slate-200 hover:bg-slate-300 text-xs sm:text-sm cursor-pointer transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-full bg-purple-700 text-white font-bold hover:bg-purple-800 shadow-md text-xs sm:text-sm cursor-pointer transition-colors disabled:opacity-50"
                >
                  {submitting ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}