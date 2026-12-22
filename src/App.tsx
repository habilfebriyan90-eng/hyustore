import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Heart,
  Home,
  Lock,
  MessageCircle,
  Search,
  ShieldCheck,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  PAYMENT_METHODS,
  STORE_INFO,
  STORE_RULES,
  formatRupiah,
} from './data.js';
import { ProductCard } from './components/ProductCard';
import { CartDrawer } from './components/CartDrawer';
import { TestimonialsSection } from './components/TestimonialsSection';
import { LoyaltyCardSection } from './components/LoyaltyCardSection';
import { AdminPanel, useLiveProducts } from './components/AdminPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  BlueStarSvg,
  BowSvg,
  HeartSvg,
  InstagramIcon,
  XLogoIcon,
} from './components/PastelDecor';
import type { ActiveTab, AppItem, CartItem } from './types';

const CART_STORAGE_KEY = 'piwwa_hyustore_cart_v1';

const MARQUEE_ITEMS = [
  'Garansi sesuai paket',
  'Admin ramah & fast respon',
  'Tanya stock dulu ya',
  'Trusted est.2021',
  'Loyalty card by Piwwa',
];

const HERO_LETTER_COLORS = [
  '#FDE68A', // pastel lemon
  '#FBCFE8', // pastel pink
  '#BAE6FD', // pastel sky
  '#DDD6FE', // pastel lavender
  '#BBF7D0', // pastel mint
  '#FED7AA', // pastel peach
];

function Storefront() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [cartOpen, setCartOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const { allMergedApps, visibleApps, firestoreProductsCount } = useLiveProducts();

  const rulesTrackRef = useRef<HTMLOListElement | null>(null);
  const pricelistTrackRef = useRef<HTMLDivElement | null>(null);

  const scrollTrack = (
    ref: { current: HTMLElement | null },
    direction: 'prev' | 'next',
    stepPx: number,
  ) => {
    if (!ref.current) return;
    ref.current.scrollBy({
      left: direction === 'next' ? stepPx : -stepPx,
      behavior: 'smooth',
    });
  };

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  useEffect(() => {
    if (pricelistTrackRef.current) {
      pricelistTrackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  }, [searchQuery, selectedCategory]);

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart],
  );

  const totalPriceK = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart],
  );

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleApps.filter((app) => {
      const matchesCategory =
        selectedCategory === 'Semua' || app.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      const inName = app.name.toLowerCase().includes(q);
      const inCat = app.category.toLowerCase().includes(q);
      const inSub = app.subtitle.toLowerCase().includes(q);
      const inPlans = app.plans.some((p) => p.name.toLowerCase().includes(q));
      return inName || inCat || inSub || inPlans;
    });
  }, [visibleApps, searchQuery, selectedCategory]);

  const handleAddToCart = (payload: {
    appId: string;
    appName: string;
    planName: string;
    durationLabel: string;
    price: number;
    requiresEmail?: boolean;
  }) => {
    const key = `${payload.appId}|${payload.planName}|${payload.durationLabel}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: item.qty + 1 } : item,
        );
      }
      return [...prev, { key, ...payload, qty: 1 }];
    });
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, qty: item.qty + delta } : item,
        )
        .filter((item) => item.qty > 0),
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearCart = () => setCart([]);

  const scrollToSection = (id: string, tab: ActiveTab) => {
    setActiveTab(tab);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const quickWaUrl = `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(
    `Halo kak ${STORE_INFO.name}! Mau tanya stok aplikasi premium dong.`,
  )}`;

  const brandChars = STORE_INFO.name.split('');

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Pink Pastel Unicorn Background (gently drifting behind translucent pastel veil) */}
      <div
        className="fixed inset-0 -z-20 bg-cover bg-center bg-no-repeat animate-bg-drift"
        style={{ backgroundImage: `url('${STORE_INFO.bgImage}')` }}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 -z-10 bg-gradient-to-b from-[#FFF0F7]/72 via-[#EFF8FF]/58 to-[#FFE9F4]/76"
        aria-hidden="true"
      />

      {/* Lively Floating Pastel Ornaments (visible on both mobile & desktop) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <BowSvg className="w-9 h-6 sm:w-12 sm:h-8 absolute top-24 left-2 sm:left-[3%] opacity-85 animate-bow-wiggle" />
        <BlueStarSvg className="w-5 h-5 sm:w-7 sm:h-7 absolute top-44 right-3 sm:right-[4%] opacity-90 animate-star-twinkle" />
        <HeartSvg className="w-4 h-4 sm:w-6 sm:h-6 absolute top-[46%] left-1.5 sm:left-[2.5%] opacity-85 animate-soft-float-delayed" />
        <BlueStarSvg className="w-4 h-4 sm:w-6 sm:h-6 absolute bottom-40 right-2.5 sm:right-[3.5%] opacity-85 animate-soft-float" />
        <HeartSvg className="w-4 h-4 sm:w-5 sm:h-5 absolute bottom-28 left-3 sm:left-[4%] opacity-85 animate-star-twinkle" />
        <BowSvg className="hidden sm:block w-11 h-7 absolute bottom-52 right-[3%] opacity-85 animate-bow-wiggle" />
      </div>

      {/* 1. Header — Rounded Floating Top Bar matching reference */}
      <header className="sticky top-0 z-30 px-3 sm:px-6 pt-2.5">
        <div className="max-w-6xl mx-auto h-14 rounded-full pastel-card px-2.5 sm:px-4 flex items-center justify-between gap-3">
          {/* Brand with anime avatar logo */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('home', 'home');
            }}
            className="flex items-center gap-2.5 min-w-0 shrink-0"
          >
            <img
              src={STORE_INFO.logoImage}
              alt="Logo Piwwa•Hyustore"
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-full object-cover object-top ring-2 ring-[#F9A8D4] bg-pink-100 shrink-0"
            />
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#B5266A] whitespace-nowrap shrink-0">
              {STORE_INFO.name}
            </span>
          </a>

          {/* Desktop single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#5C3A62]">
            <button
              type="button"
              onClick={() => scrollToSection('home', 'home')}
              className="hover:text-[#B5266A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('ketentuan', 'home')}
              className="hover:text-[#B5266A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ketentuan
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('pricelist', 'pricelist')}
              className="hover:text-[#B5266A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Pricelist
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('loyalty', 'home')}
              className="hover:text-[#B5266A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Loyalty Card
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('testimoni', 'testi')}
              className="hover:text-[#B5266A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Testi
            </button>
          </nav>

          {/* Right action buttons: X, Instagram, WhatsApp + Cart */}
          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={STORE_INFO.twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X / Twitter Hyustore"
              className="h-9 w-9 rounded-full bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1E3A8A] flex items-center justify-center transition-colors shrink-0"
            >
              <XLogoIcon className="w-3.5 h-3.5" />
            </a>
            <a
              href={STORE_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram Hyustore"
              className="h-9 w-9 rounded-full bg-[#FDF2F8] hover:bg-[#FCE7F3] text-[#BE185D] flex items-center justify-center transition-colors shrink-0"
            >
              <InstagramIcon className="w-4 h-4" />
            </a>
            <a
              href={quickWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat WhatsApp Hyustore"
              className="hidden sm:flex h-9 w-9 rounded-full bg-[#DCFCE7] hover:bg-[#BBF7D0] text-[#15803D] items-center justify-center transition-colors shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => {
                setActiveTab('cart');
                setCartOpen(true);
              }}
              aria-label={`Buka keranjang (${totalItems} item)`}
              className="h-9 px-3 rounded-full bg-[#D63C85] hover:bg-[#B5266A] text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{totalItems}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 pt-3 pb-28 md:pb-16 space-y-6 sm:space-y-8">
        {/* Pastel Marquee Strip (matching reference yellow ticker) */}
        <div
          className="overflow-hidden rounded-full bg-gradient-to-r from-[#FCE7F3] via-[#E0F2FE] to-[#FCE7F3] border border-[#F5C6DF] shadow-xs py-2"
          aria-label="Info singkat toko"
        >
          <div className="animate-marquee text-[11px] sm:text-xs font-bold tracking-wide text-[#4A2545]">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-5 pr-5 whitespace-nowrap">
                {MARQUEE_ITEMS.map((text) => (
                  <span key={`${dup}-${text}`} className="inline-flex items-center gap-3">
                    <span>{text}</span>
                    <HeartSvg className="w-3.5 h-3.5 shrink-0" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Hero Section: Browser-Window Showcase + Welcome Profile Card */}
        <section id="home" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Browser-Window Hero Card (mirrors Melliora Store's exact centerpiece) */}
          <div className="relative pastel-card rounded-[28px] p-4 sm:p-6 lg:col-span-7 flex flex-col justify-between">
            <BowSvg className="w-12 h-8 absolute -top-4 left-1/2 -translate-x-1/2 drop-shadow-xs pointer-events-none animate-bow-wiggle" />

            <div>
              {/* Window chrome bar */}
              <div className="flex items-center justify-between gap-2 pb-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-3 w-3 rounded-full bg-[#F472B6] animate-star-twinkle" />
                  <span className="h-3 w-3 rounded-full bg-[#7DD3FC] animate-star-twinkle" />
                  <span className="h-3 w-3 rounded-full bg-[#FDE68A] animate-star-twinkle" />
                </div>
                <span className="text-xs font-semibold text-[#634C6B]">
                  Order langsung via WhatsApp
                </span>
              </div>

              {/* Dreamy night-berry inner screen for crisp pastel contrast */}
              <div
                className="rounded-2xl px-4 py-8 sm:px-8 sm:py-10 text-center shadow-inner relative overflow-hidden"
                style={{
                  background:
                    'linear-gradient(135deg, #3C1E4D 0%, #342A5E 52%, #1E3A5F 100%)',
                }}
              >
                <BlueStarSvg className="w-5 h-5 absolute top-3.5 left-4 opacity-85 animate-star-twinkle" />
                <HeartSvg className="w-4 h-4 absolute top-4 right-5 opacity-90 animate-soft-float" />
                <BlueStarSvg className="w-4 h-4 absolute bottom-3.5 right-6 opacity-80 animate-soft-float-delayed" />

                <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-balance">
                  {brandChars.map((ch, idx) => (
                    <span
                      key={`${ch}-${idx}`}
                      className="hero-wave-letter"
                      style={{
                        color: HERO_LETTER_COLORS[idx % HERO_LETTER_COLORS.length],
                      }}
                    >
                      {ch}
                    </span>
                  ))}
                </h1>

                <div
                  className="mx-auto mt-2.5 h-1 w-36 sm:w-48 rounded-full bg-gradient-to-r from-[#F9A8D4] via-[#FDE68A] to-[#7DD3FC]"
                  aria-hidden="true"
                />

                <p className="mt-4 text-sm sm:text-base text-[#FCEAF5] leading-relaxed max-w-lg mx-auto">
                  🙌 Helloww~ Hyustore menyediakan berbagai macam aplikasi premium streaming, editing, music, AI needs dan lainnya. Bisa pilih paket, masukkan keranjang, lalu otomatis checkout ke WhatsApp yaa ♡♡💌🎀
                </p>
              </div>
            </div>

            <div className="mt-5 text-center space-y-4">
              <p className="text-sm font-medium text-[#4A2545]">
                Pilih aplikasi, masukin keranjang, tinggal checkout via WA.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('pricelist', 'pricelist')}
                  className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#D63C85] hover:bg-[#B5266A] text-white text-sm font-bold shadow-md shadow-pink-300/60 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Lihat Pricelist</span>
                  <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href={quickWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#38BDF8] hover:bg-[#0284C7] text-[#082F49] hover:text-white text-sm font-bold shadow-md shadow-sky-200/70 flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Chat WhatsApp</span>
                </a>
              </div>

              <p className="text-xs font-medium text-[#634C6B]">
                {visibleApps.length} Aplikasi Premium <span aria-hidden="true">·</span> 4 Kategori Lengkap <span aria-hidden="true">·</span> Testimoni Asli
              </p>
            </div>
          </div>

          {/* Welcome Mascot Card (mirrors the Polaroid card below the hero in reference) */}
          <div className="relative pastel-card rounded-[28px] p-4 sm:p-5 lg:col-span-5 flex flex-col justify-between">
            {/* Soft pastel tape accent at top center */}
            <div
              className="w-20 h-4 rounded-sm bg-gradient-to-r from-[#FBCFE8]/90 via-[#FEF08A]/85 to-[#BAE6FD]/90 absolute -top-2 left-1/2 -translate-x-1/2 shadow-xs"
              aria-hidden="true"
            />

            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#FCE7F3] via-[#FFF7ED] to-[#E0F2FE] border border-[#F6CEE2] aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:flex-1 lg:min-h-[210px]">
              <img
                src={STORE_INFO.logoImage}
                alt="Maskot Anime Piwwa•Hyustore"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2E1A35]/80 via-[#2E1A35]/35 to-transparent p-3.5 sm:p-4 text-white">
                <p className="font-display text-lg sm:text-xl font-bold leading-tight">
                  Welcome to Piwwa•Hyustore!
                </p>
                <p className="text-xs text-pink-100 mt-0.5">
                  Amanah, ramah, dan full garansi sesuai S&amp;K
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <img
                src={STORE_INFO.logoImage}
                alt="Avatar Piwwa•Hyustore"
                referrerPolicy="no-referrer"
                className="h-11 w-11 rounded-2xl object-cover object-top ring-2 ring-[#BAE6FD] shrink-0"
              />
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-base font-bold text-[#2E1A35] truncate">
                  {STORE_INFO.name}
                </h2>
                <p className="text-xs text-[#634C6B] truncate">
                  WA {STORE_INFO.whatsappDisplay} <span aria-hidden="true">·</span> {STORE_INFO.twitterHandle}
                </p>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-3 gap-2">
              <a
                href={STORE_INFO.twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] rounded-2xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1E3A8A] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <XLogoIcon className="w-3.5 h-3.5" />
                <span>X</span>
              </a>
              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] rounded-2xl bg-[#FDF2F8] hover:bg-[#FCE7F3] border border-[#FBCFE8] text-[#9D174D] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <InstagramIcon className="w-3.5 h-3.5" />
                <span>IG</span>
              </a>
              <a
                href={quickWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] rounded-2xl bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] text-[#047857] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WA</span>
              </a>
            </div>
          </div>
        </section>

        {/* 2. Ketentuan Sebelum Membeli — Horizontal Landscape Cards */}
        <section id="ketentuan" className="scroll-mt-24 pastel-card rounded-3xl p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0 animate-float-badge">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2E1A35]">
                  Ketentuan Sebelum Membeli
                </h2>
                <p className="text-xs text-[#634C6B]">
                  Payment: {PAYMENT_METHODS.join(' · ')}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B5266A]">
                <span>Geser ke samping</span>
                <ArrowRight className="w-3.5 h-3.5 animate-swipe-nudge" aria-hidden="true" />
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollTrack(rulesTrackRef, 'prev', 290)}
                  aria-label="Geser ketentuan ke kiri"
                  className="h-9 w-9 rounded-full bg-[#FDF2F8] hover:bg-[#FCE7F3] border border-[#FBCFE8] text-[#9D174D] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTrack(rulesTrackRef, 'next', 290)}
                  aria-label="Geser ketentuan ke kanan"
                  className="h-9 w-9 rounded-full bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1E40AF] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <ol
            ref={rulesTrackRef}
            className="flex items-stretch gap-3 overflow-x-auto snap-x snap-mandatory pb-2.5 pastel-scrollbar"
          >
            {STORE_RULES.map((rule, idx) => {
              const isFineRule = rule.includes('500k');
              return (
                <li
                  key={rule}
                  className={`w-[255px] sm:w-[290px] shrink-0 snap-start rounded-2xl p-4 flex items-center gap-3.5 transition-transform duration-200 hover:-translate-y-0.5 ${
                    isFineRule
                      ? 'bg-[#FFF1F2] border border-[#FECDD3] text-[#881337]'
                      : 'bg-gradient-to-br from-[#FFF8FC] to-[#F0F9FF] border border-[#F5CEE3] text-[#4A2545]'
                  }`}
                >
                  <span
                    className={`h-9 w-9 rounded-2xl text-sm font-display font-bold flex items-center justify-center shrink-0 tabular-nums shadow-xs ${
                      isFineRule
                        ? 'bg-[#E11D48] text-white'
                        : 'bg-gradient-to-br from-[#F472B6] to-[#38BDF8] text-white'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[10.5px] font-bold uppercase tracking-wide opacity-70 mb-0.5">
                      Aturan {idx + 1} / {STORE_RULES.length}
                    </div>
                    <p className={`text-xs sm:text-[13px] leading-snug ${isFineRule ? 'font-bold' : 'font-medium'}`}>
                      {rule}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* 3. Pricelist Section */}
        <section id="pricelist" className="scroll-mt-24 space-y-4">
          <div className="pastel-card rounded-3xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#D63C85] tracking-wide">
                  Katalog Lengkap
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2E1A35] mt-0.5">
                  Pricelist Aplikasi Premium
                </h2>
                <p className="text-xs sm:text-sm text-[#634C6B] mt-0.5">
                  Pilih paket &amp; durasi favoritmu, lalu klik Tambah ke Keranjang.
                </p>
              </div>
              <div className="text-xs font-semibold text-[#634C6B] tabular-nums">
                Menampilkan {filteredApps.length} dari {visibleApps.length} aplikasi
              </div>
            </div>

            {/* Search bar */}
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#9D78A6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari aplikasi... contoh: Netflix, Canva, ChatGPT, Claude"
                aria-label="Cari aplikasi premium"
                className="w-full min-h-[46px] pl-10 pr-10 rounded-2xl bg-white border border-[#EFC7DD] text-sm text-[#2E1A35] placeholder:text-[#9F82A8] focus:outline-none focus:ring-2 focus:ring-[#F472B6]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Hapus pencarian"
                  className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center text-[#9D78A6] hover:text-[#2E1A35] absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Category filter tabs */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#2E1A35] text-white shadow-sm'
                        : 'bg-[#FDF2F8] text-[#6B214A] border border-[#FBCFE8] hover:bg-[#FCE7F3]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Horizontal Landscape Carousel */}
          {filteredApps.length === 0 ? (
            <div className="pastel-card rounded-3xl p-10 text-center space-y-2">
              <p className="font-display text-lg font-bold text-[#2E1A35]">
                Aplikasi tidak ditemukan
              </p>
              <p className="text-xs text-[#634C6B]">
                Coba kata kunci lain atau pilih kategori Semua.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('Semua');
                }}
                className="mt-2 px-4 py-2 rounded-2xl bg-[#D63C85] text-white text-xs font-bold hover:bg-[#B5266A] cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B5266A] bg-white/80 rounded-full px-3 py-1 border border-[#F6CEE2]">
                  <span>Geser ke samping untuk lihat semua</span>
                  <ArrowRight className="w-3.5 h-3.5 animate-swipe-nudge" aria-hidden="true" />
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => scrollTrack(pricelistTrackRef, 'prev', 360)}
                    aria-label="Geser pricelist ke kiri"
                    className="h-9 w-9 rounded-full bg-white hover:bg-[#FCE7F3] border border-[#F6CEE2] text-[#9D174D] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollTrack(pricelistTrackRef, 'next', 360)}
                    aria-label="Geser pricelist ke kanan"
                    className="h-9 w-9 rounded-full bg-white hover:bg-[#E0F2FE] border border-[#BAE6FD] text-[#1E40AF] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div
                ref={pricelistTrackRef}
                className="flex items-stretch gap-4 overflow-x-auto snap-x snap-mandatory pb-3.5 px-0.5 pastel-scrollbar"
              >
                {filteredApps.map((app) => (
                  <div
                    key={app.id}
                    className="w-[85vw] max-w-[360px] sm:w-[350px] shrink-0 snap-start"
                  >
                    <ProductCard
                      app={app}
                      onAddToCart={handleAddToCart}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 4. Loyalty Card Piwwa */}
        <LoyaltyCardSection />

        {/* 5. Testimoni Section (Firebase Firestore) */}
        <TestimonialsSection availableApps={visibleApps} />

        {/* 5. Footer */}
        <footer className="pastel-card rounded-3xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={STORE_INFO.logoImage}
                alt="Piwwa•Hyustore"
                referrerPolicy="no-referrer"
                className="h-11 w-11 rounded-2xl object-cover object-top ring-2 ring-[#F9A8D4] shrink-0"
              />
              <div>
                <div className="font-display text-lg font-bold text-[#B5266A]">
                  {STORE_INFO.name}
                </div>
                <p className="text-xs text-[#634C6B]">
                  Aplikasi premium amanah &amp; full garansi sesuai S&amp;K
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={STORE_INFO.twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] px-3.5 py-2 rounded-full bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1E3A8A] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <XLogoIcon className="w-3.5 h-3.5" />
                <span>{STORE_INFO.twitterHandle}</span>
              </a>
              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] px-3.5 py-2 rounded-full bg-[#FDF2F8] hover:bg-[#FCE7F3] text-[#9D174D] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <InstagramIcon className="w-3.5 h-3.5" />
                <span>{STORE_INFO.instagramHandle}</span>
              </a>
              <a
                href={quickWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] px-3.5 py-2 rounded-full bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#047857] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{STORE_INFO.whatsappDisplay}</span>
              </a>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-[#F7D7E7] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#634C6B]">
            <p>Metode pembayaran: {PAYMENT_METHODS.join(' · ')}</p>
            <div className="flex items-center gap-3">
              <p>© {new Date().getFullYear()} {STORE_INFO.name}</p>
              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9D78A6] hover:text-[#B5266A] transition-colors cursor-pointer"
              >
                <Lock className="w-3 h-3" aria-hidden="true" />
                <span>Admin</span>
              </button>
            </div>
          </div>
        </footer>
      </main>

      {/* Floating Cart Button (with live item count) */}
      <button
        type="button"
        onClick={() => {
          setActiveTab('cart');
          setCartOpen(true);
        }}
        aria-label={`Buka keranjang belanja, ${totalItems} item`}
        className="fixed right-4 bottom-20 md:bottom-6 md:right-6 z-30 min-h-[50px] px-4 rounded-full bg-gradient-to-r from-[#D63C85] to-[#2563EB] text-white shadow-lg shadow-pink-400/40 flex items-center gap-2 hover:scale-[1.03] active:scale-[0.97] transition-transform cursor-pointer"
      >
        <div className="relative flex items-center justify-center">
          <ShoppingBag className="w-5 h-5" aria-hidden="true" />
          <span className="absolute -top-2 -right-2.5 min-w-[20px] h-5 px-1 rounded-full bg-[#FEF08A] text-[#2E1A35] text-[11px] font-extrabold flex items-center justify-center tabular-nums shadow-xs">
            {totalItems}
          </span>
        </div>
        <span className="text-xs sm:text-sm font-bold tabular-nums pl-1">
          {totalItems > 0 ? formatRupiah(totalPriceK) : 'Keranjang'}
        </span>
      </button>

      {/* Bottom Navigation Bar (Mobile-first thumb zone: Home, Pricelist, Keranjang, Testi) */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-[#F5C6DF] shadow-[0_-6px_20px_-10px_rgba(214,60,133,0.18)] grid grid-cols-4 items-center px-1"
        aria-label="Navigasi bawah"
      >
        <button
          type="button"
          onClick={() => scrollToSection('home', 'home')}
          className={`flex flex-col items-center justify-center h-full gap-0.5 text-[10.5px] font-bold transition-colors cursor-pointer ${
            activeTab === 'home' ? 'text-[#D63C85]' : 'text-[#634C6B]'
          }`}
        >
          <Home className="w-5 h-5" aria-hidden="true" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={() => scrollToSection('pricelist', 'pricelist')}
          className={`flex flex-col items-center justify-center h-full gap-0.5 text-[10.5px] font-bold transition-colors cursor-pointer ${
            activeTab === 'pricelist' ? 'text-[#D63C85]' : 'text-[#634C6B]'
          }`}
        >
          <BookOpen className="w-5 h-5" aria-hidden="true" />
          <span>Pricelist</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('cart');
            setCartOpen(true);
          }}
          className={`relative flex flex-col items-center justify-center h-full gap-0.5 text-[10.5px] font-bold transition-colors cursor-pointer ${
            cartOpen || activeTab === 'cart' ? 'text-[#D63C85]' : 'text-[#634C6B]'
          }`}
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#2563EB] text-white text-[9.5px] font-bold flex items-center justify-center tabular-nums">
                {totalItems}
              </span>
            )}
          </div>
          <span>Keranjang</span>
        </button>

        <button
          type="button"
          onClick={() => scrollToSection('testimoni', 'testi')}
          className={`flex flex-col items-center justify-center h-full gap-0.5 text-[10.5px] font-bold transition-colors cursor-pointer ${
            activeTab === 'testi' ? 'text-[#D63C85]' : 'text-[#634C6B]'
          }`}
        >
          <Heart className="w-5 h-5" aria-hidden="true" />
          <span>Testi</span>
        </button>
      </nav>

      {/* Cart Drawer / Sheet */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
        onClear={handleClearCart}
        onJumpToRules={() => scrollToSection('ketentuan', 'home')}
      />

      {/* Admin Panel Modal (Email/Password + UID allowlist) */}
      <AdminPanel
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        allMergedApps={allMergedApps}
        firestoreProductsCount={firestoreProductsCount}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Storefront />
    </ErrorBoundary>
  );
}
