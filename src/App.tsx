import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ChevronDown,
  Clock,
  Coffee,
  Instagram,
  Mail,
  MapPin,
  Menu,
  Navigation,
  Phone,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  CABIN_MEDIA,
  CAFE_INFO,
  CoffeeSize,
  GALLERY_PHOTOS,
  GalleryPhoto,
  MENU_COFFEES,
  MenuCoffeeItem,
  TESTIMONIALS,
} from './data/frostBrewData';
import { HeroWinterScene, VillageCameraFocus } from './components/HeroWinterScene';
import { SnowfallCanvas } from './components/SnowfallCanvas';
import { SnowfallControl } from './components/SnowfallControl';
import { SnowmanBaristaJourney } from './components/SnowmanBaristaJourney';
import { MenuCoffeeCard } from './components/MenuCoffeeCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartOrderEntry, ConfirmedDemoOrder, OrderDrawer } from './components/OrderDrawer';
import { SnowmanDeliveryModal } from './components/SnowmanDeliveryModal';
import { FooterSnowmanCorner } from './components/FooterSnowmanCorner';
import { WinterCursor } from './components/WinterCursor';
import { SectionBridgeBanner } from './components/SectionBridgeBanner';

gsap.registerPlugin(ScrollTrigger);

const NAV_LINKS = [
  { label: 'Village', href: '#home' },
  { label: 'Barista Journey', href: '#story' },
  { label: 'Coffee Menu', href: '#menu' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Contact', href: '#contact' },
];

const VILLAGE_VIEWS: { id: VillageCameraFocus; label: string; keyHint: string }[] = [
  { id: 'aerial', label: 'Aerial View', keyHint: '1' },
  { id: 'ground', label: 'Ground View', keyHint: '2' },
  { id: 'skating', label: 'Skating Rink', keyHint: '3' },
  { id: 'barista', label: 'Café Window', keyHint: '4' },
  { id: 'river', label: 'River & Bridge', keyHint: '5' },
  { id: 'table', label: 'Coffee Table', keyHint: '6' },
];

export default function App() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [villageFocus, setVillageFocus] = useState<VillageCameraFocus>('aerial');
  const [snowfallEnabled, setSnowfallEnabled] = useState<boolean>(() => {
    try {
      const saved = sessionStorage.getItem('frostbrew_snowfall');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [heroInteractMsg, setHeroInteractMsg] = useState<string | null>(null);
  const interactTimerRef = useRef<number | null>(null);

  const [selectedProduct, setSelectedProduct] = useState<MenuCoffeeItem | null>(null);
  const [cartEntries, setCartEntries] = useState<CartOrderEntry[]>([]);
  const [orderDrawerOpen, setOrderDrawerOpen] = useState(false);

  const [deliveryModalOpen, setDeliveryModalOpen] = useState(false);
  const [activeDeliveryOrder, setActiveDeliveryOrder] = useState<ConfirmedDemoOrder | null>(null);

  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);
  const [directionsNotice, setDirectionsNotice] = useState(false);

  const totalCartItems = cartEntries.reduce((sum, e) => sum + e.quantity, 0);

  useEffect(() => {
    try {
      sessionStorage.setItem('frostbrew_snowfall', String(snowfallEnabled));
    } catch {
      // ignore storage errors
    }
  }, [snowfallEnabled]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > window.innerHeight * 0.72);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          },
        );
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const handleSnowmanInteract = (msg: string) => {
    setHeroInteractMsg(msg);
    if (interactTimerRef.current) window.clearTimeout(interactTimerRef.current);
    interactTimerRef.current = window.setTimeout(() => {
      setHeroInteractMsg(null);
    }, 3400);
  };

  const handleAddToOrder = (item: MenuCoffeeItem, size: CoffeeSize = 'Regular', quantity = 1) => {
    const key = `${item.id}:${size}`;
    setCartEntries((prev) => {
      const idx = prev.findIndex((e) => e.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: Math.min(20, next[idx].quantity + quantity) };
        return next;
      }
      return [...prev, { key, item, size, quantity }];
    });
    setOrderDrawerOpen(true);
  };

  const handleUpdateCartQty = (key: string, delta: number) => {
    setCartEntries((prev) =>
      prev
        .map((entry) => (entry.key === key ? { ...entry, quantity: entry.quantity + delta } : entry))
        .filter((entry) => entry.quantity > 0),
    );
  };

  const handleRemoveCartEntry = (key: string) => {
    setCartEntries((prev) => prev.filter((entry) => entry.key !== key));
  };

  const handleConfirmOrder = (order: ConfirmedDemoOrder) => {
    setOrderDrawerOpen(false);
    setCartEntries([]);
    setActiveDeliveryOrder(order);
    setDeliveryModalOpen(true);
  };

  const handleClaimWinterTreat = () => {
    const first = MENU_COFFEES[0];
    const second = MENU_COFFEES[1];
    setCartEntries([
      { key: `${first.id}:Regular`, item: first, size: 'Regular', quantity: 1 },
      { key: `${second.id}:Regular`, item: second, size: 'Regular', quantity: 1 },
    ]);
    setOrderDrawerOpen(true);
  };

  return (
    <div ref={pageRef} className="min-h-screen bg-[#1D2835] text-[#F7FAFD] selection:bg-[#C42B2B]/40">
      {/* Continuous Multi-Depth Snowfall + Custom Pastel Frost Cursor + Snowfall ON/OFF */}
      <SnowfallCanvas enabled={snowfallEnabled} />
      <WinterCursor />
      <SnowfallControl enabled={snowfallEnabled} onChange={setSnowfallEnabled} />

      {/* TOP NAVIGATION BAR (Alpine Slate, Snow White, Festive Crimson) */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-[#1D2835]/95 border-b border-[#C6D7E8]/18 shadow-lg'
            : 'bg-gradient-to-b from-[#1D2835]/82 to-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-8">
          <a
            href="#home"
            className="text-lg sm:text-xl font-bold tracking-[0.14em] text-[#FFFFFF] whitespace-nowrap shrink-0"
          >
            FROST &amp; BREW
          </a>

          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-[#DCE9F7] hover:text-[#FFFFFF] transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setOrderDrawerOpen(true)}
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg bg-[#C42B2B] text-[#FFFFFF] text-xs sm:text-sm font-semibold hover:bg-[#D83737] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-md"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Order Now</span>
              {totalCartItems > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded bg-[#FFFFFF] text-[#1D2835] text-[11px] font-bold tabular-nums">
                  {totalCartItems}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2.5 rounded-lg bg-[#253445]/92 border border-[#C6D7E8]/28 text-[#FFFFFF] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-[#1D2835]/96 border-b border-[#C6D7E8]/15 overflow-hidden"
            >
              <nav className="px-6 py-4 flex flex-col gap-3">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-1.5 text-sm font-medium text-[#DCE9F7] hover:text-[#FFFFFF]"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* HERO SECTION — HUGE 3D PASTEL WINTER VILLAGE, RIVER, BRIDGE, CAFÉ KITCHEN & ICE RINK */}
      <section id="home" className="relative h-screen min-h-[680px] max-h-[1080px] overflow-hidden bg-[#8BB0D6]">
        <HeroWinterScene
          cameraFocus={villageFocus}
          onCameraFocusChange={setVillageFocus}
          onSnowmanInteract={handleSnowmanInteract}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1D2835]/76 via-[#1D2835]/28 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#1D2835] via-[#1D2835]/38 to-transparent"
        />

        <div className="relative z-20 h-full max-w-7xl mx-auto px-5 sm:px-8 flex flex-col justify-center pointer-events-none">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl pt-8 pointer-events-auto"
          >
            <p className="text-xs sm:text-sm font-medium tracking-[0.2em] uppercase text-[#f4a6c1]">
              A Magical Winter Escape · Café, River &amp; Ice Rink
            </p>
            <h1 className="font-serif-display mt-3 text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.12] tracking-tight text-[#FFFFFF]">
              Warm Moments. Cold Winters.
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#F2F7FF]">
              Explore our pastel cottages, shimmering alpine river, arched footbridge, ice skating rink, and look right
              through the café window at our red-apron Barista snowman brewing fresh coffee.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#menu"
                className="px-6 py-3.5 rounded-lg bg-[#C42B2B] text-[#FFFFFF] text-sm font-semibold hover:bg-[#D83737] transition-colors whitespace-nowrap shadow-lg"
              >
                Explore Our Menu
              </a>
              <button
                type="button"
                onClick={() => setOrderDrawerOpen(true)}
                className="px-6 py-3.5 rounded-lg bg-[#1D2835]/94 border border-[#F7FAFD]/38 text-[#FFFFFF] text-sm font-semibold hover:bg-[#2A3B4E] transition-colors whitespace-nowrap cursor-pointer"
              >
                Order Your Coffee
              </button>
            </div>

            <p className="mt-5 text-xs text-[#E4EFFB]">
              Keyboard: <span className="text-[#9ad1f5] font-medium">1–6</span> switch views ·{' '}
              <span className="text-[#f4a6c1] font-medium">V</span> Aerial / Ground ·{' '}
              <span className="text-[#a2e0ce] font-medium">WASD / Arrows</span> pan around village.
            </p>
          </motion.div>
        </div>

        {/* Village Tour Camera Switcher (Solid Slate, Zero Backdrop Blur over WebGL) */}
        <div className="absolute bottom-14 sm:bottom-12 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 p-1.5 rounded-xl bg-[#1D2835]/94 border border-[#C6D7E8]/28 shadow-2xl max-w-[95vw] overflow-x-auto">
          {VILLAGE_VIEWS.map((view) => {
            const active = villageFocus === view.id;
            return (
              <button
                key={view.id}
                type="button"
                onClick={() => setVillageFocus(view.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#C42B2B] text-[#FFFFFF]'
                    : 'text-[#DCE9F7] hover:text-[#FFFFFF] hover:bg-[#2C3E52]'
                }`}
              >
                <span className="text-[10px] opacity-75">{view.keyHint}</span>
                <span>{view.label}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {heroInteractMsg && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="fixed bottom-28 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-lg bg-[#1D2835]/96 border border-[#f4a6c1]/55 text-xs font-medium text-[#FFFFFF] shadow-xl pointer-events-none"
            >
              {heroInteractMsg}
            </motion.div>
          )}
        </AnimatePresence>

        <a
          href="#story"
          aria-label="Scroll to Snowman Barista Journey"
          className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-0.5 text-[#DCE9F7] hover:text-[#FFFFFF] transition-colors"
        >
          <span className="text-[10px] font-medium tracking-[0.18em] uppercase">Scroll</span>
          <ChevronDown className="w-4 h-4 animate-scroll-bob" />
        </a>
      </section>

      <SectionBridgeBanner />

      {/* ANIMATED SNOWMAN BARISTA JOURNEY SECTION */}
      <section id="story" className="py-24 sm:py-28 bg-[#1D2835] relative">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SnowmanBaristaJourney />
        </div>
      </section>

      {/* SIGNATURE COFFEE MENU — ICE & SNOW BENEATH CARDS CLEARED REPEATEDLY BY CLASSIC SNOWMAN */}
      <section id="menu" className="py-24 sm:py-28 bg-[#253445] border-y border-[#C6D7E8]/14">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl gsap-reveal">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#f4a6c1]">Signature Coffee Menu</p>
            <h2 className="font-serif-display mt-3 text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#FFFFFF]">
              Freshly Brewed Under Falling Snow.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#C6D7E8]">
              Watch our red-scarf, top-hat snowman sweep fresh icy snow crystals from beneath each coffee with his red
              shovel tool, or click any card to brew and customize.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {MENU_COFFEES.map((coffee, idx) => (
              <MenuCoffeeCard
                key={coffee.id}
                coffee={coffee}
                cardIndex={idx}
                onInspect={setSelectedProduct}
                onQuickAdd={(item) => handleAddToOrder(item, 'Regular', 1)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* WINTER EXPERIENCE SECTION — SPLIT-SCREEN FIREPLACE & WINDOW SNOW */}
      <section className="py-24 sm:py-28 bg-[#1D2835]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-[#C6D7E8]/22 h-[400px] sm:h-[470px] bg-[#22303F] gsap-reveal shadow-2xl">
              <img
                src={CABIN_MEDIA.insideCabin}
                alt="Pastel mint and blush café kitchen interior with glass bean jars, hanging mugs, espresso machine, and snowy village window"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover animate-curtain scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[4%] bottom-[16%] w-48 h-48 rounded-full bg-[#f4a6c1]/25 blur-3xl animate-hearth-warm"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-[8%] top-[12%] w-[44%] h-[42%] overflow-hidden opacity-75"
              >
                <span className="absolute left-[14%] top-[10%] w-1.5 h-1.5 rounded-full bg-[#FFFFFF] animate-scroll-bob" />
                <span className="absolute left-[46%] top-[28%] w-2 h-2 rounded-full bg-[#E8F2FC]/85 animate-steam-1" />
                <span className="absolute left-[74%] top-[18%] w-1.5 h-1.5 rounded-full bg-[#FFFFFF]/90 animate-steam-2" />
                <span className="absolute left-[28%] top-[54%] w-1.5 h-1.5 rounded-full bg-[#E8F2FC]/80 animate-scroll-bob" />
              </div>
              <div aria-hidden="true" className="pointer-events-none absolute right-[35%] bottom-[38%] flex gap-3">
                <span className="w-3 h-10 rounded-full bg-[#FFFFFF]/45 blur-md animate-steam-1" />
                <span className="w-4 h-12 rounded-full bg-[#E8F2FC]/35 blur-md animate-steam-2" />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1D2835]/78 via-transparent to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs text-[#F7FAFD]">
                <span>Pastel Mint &amp; Blush Café Kitchen</span>
                <span className="text-[#9ad1f5]">Snowing Outside</span>
              </div>
            </div>

            <div className="lg:col-span-6 lg:pl-6 gsap-reveal">
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#f4a6c1]">Winter Experience</p>
              <h2 className="font-serif-display mt-3 text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight text-[#FFFFFF]">
                Outside It&apos;s Snowing. Inside It&apos;s Brewing.
              </h2>
              <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#C6D7E8]">
                Peer through arched frost-trimmed windows into a cozy pastel kitchen with glass coffee jars, hanging
                ceramic mugs, and potted plants while snowflakes drift past pink, lavender, and sky-blue cottages.
              </p>

              <div className="mt-7 grid grid-cols-2 gap-4 pt-6 border-t border-[#C6D7E8]/16">
                <div>
                  <p className="text-sm font-semibold text-[#FFFFFF]">Skating Rink Views</p>
                  <p className="text-xs text-[#C6D7E8] mt-1">
                    Warm window seating overlooking our frozen blue-white village skating rink.
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#FFFFFF]">Snowman Tray Delivery</p>
                  <p className="text-xs text-[#C6D7E8] mt-1">
                    Place a demo order to watch our classic red-scarf snowman walk across the snow with your cup.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SPECIAL OFFERS SECTION */}
      <section className="py-24 sm:py-28 bg-[#253445] border-y border-[#C6D7E8]/14">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="rounded-2xl bg-[#1D2835] border border-[#C6D7E8]/24 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center gsap-reveal shadow-2xl">
            <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14">
              <div className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase text-[#f4a6c1]">
                <Sparkles className="w-3.5 h-3.5 text-[#f4a6c1]" />
                <span>Seasonal Winter Pairing</span>
              </div>
              <h2 className="font-serif-display mt-3 text-3xl sm:text-4xl font-semibold leading-tight text-[#FFFFFF]">
                A Little Winter Treat.
              </h2>
              <p className="mt-4 text-base sm:text-lg text-[#F7FAFD] font-medium">
                Buy Any Two Signature Coffees &amp; Get a Free Cookie.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#C6D7E8]">
                Warm cocoa-crinkle cookies dusted in fresh snow-white sugar, served alongside two steaming mugs on our
                alpine timber porch.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleClaimWinterTreat}
                  className="px-6 py-3.5 rounded-lg bg-[#C42B2B] text-[#FFFFFF] text-sm font-semibold hover:bg-[#D83737] transition-colors cursor-pointer shadow-lg"
                >
                  Claim Your Winter Treat
                </button>
                <span className="text-xs text-[#C6D7E8]">Free cookie unlocked on 2+ coffees</span>
              </div>
            </div>

            <div className="lg:col-span-6 h-80 sm:h-96 lg:h-[440px] relative bg-[#1D2835]">
              <img
                src={CABIN_MEDIA.winterSpecials}
                alt="Two steaming winter coffee cups with freshly baked cookies on snow-covered wood"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#1D2835]/80 to-transparent hidden lg:block" />
            </div>
          </div>
        </div>
      </section>

      {/* GALLERY SECTION */}
      <section id="gallery" className="py-24 sm:py-28 bg-[#1D2835]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 gsap-reveal">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#9ad1f5]">Gallery</p>
              <h2 className="font-serif-display mt-2 text-3xl sm:text-4xl font-semibold text-[#FFFFFF]">
                A Glimpse of Our Winter World.
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#C6D7E8]">Click any photograph to inspect full frame.</p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 auto-rows-[210px] gap-4">
            {GALLERY_PHOTOS.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxPhoto(photo)}
                className={`gsap-reveal group relative rounded-xl overflow-hidden bg-[#22303F] border border-[#C6D7E8]/18 text-left cursor-pointer ${photo.spanClass}`}
              >
                <img
                  src={photo.image}
                  alt={photo.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1D2835]/90 via-transparent to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                <div className="absolute bottom-3.5 left-4 right-4">
                  <p className="text-[11px] font-medium text-[#f4a6c1]">{photo.category}</p>
                  <p className="text-sm font-medium text-[#FFFFFF] truncate">{photo.title}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CUSTOMER TESTIMONIALS */}
      <section className="py-24 sm:py-28 bg-[#253445] border-y border-[#C6D7E8]/14">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-xl gsap-reveal">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#c9b6f2]">Customer Testimonials</p>
            <h2 className="font-serif-display mt-3 text-3xl sm:text-4xl font-semibold text-[#FFFFFF]">
              Warm Words, Cozy Moments.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((review) => (
              <article
                key={review.id}
                className="gsap-reveal rounded-xl bg-[#1D2835]/90 border border-[#C6D7E8]/20 p-6 sm:p-7 flex flex-col justify-between shadow-lg"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#f4a6c1]" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-[#f4a6c1] text-[#f4a6c1]" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#FFFFFF]">&ldquo;{review.quote}&rdquo;</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#C6D7E8]/14">
                  <p className="text-sm font-semibold text-[#FFFFFF]">{review.name}</p>
                  <p className="text-xs text-[#C6D7E8]">{review.visitContext}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT & LOCATION SECTION */}
      <section id="contact" className="py-24 sm:py-28 bg-[#1D2835]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between gsap-reveal">
              <div>
                <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#9ad1f5]">Contact &amp; Location</p>
                <h2 className="font-serif-display mt-3 text-3xl sm:text-4xl font-semibold text-[#FFFFFF]">
                  Your Cozy Corner Is Waiting.
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#C6D7E8]">
                  Follow the winding cobblestone lane past the arched footbridge and skating rink to our pastel café door.
                </p>

                <div className="mt-8 space-y-5 text-sm">
                  <div className="flex items-start gap-3.5">
                    <MapPin className="w-5 h-5 text-[#f4a6c1] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-[#FFFFFF]">{CAFE_INFO.addressPlaceholder}</p>
                      <p className="text-[#C6D7E8]">{CAFE_INFO.cityPlaceholder}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Clock className="w-5 h-5 text-[#9ad1f5] shrink-0 mt-0.5" />
                    <p className="font-medium text-[#FFFFFF]">{CAFE_INFO.hoursPlaceholder}</p>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <Phone className="w-5 h-5 text-[#c9b6f2] shrink-0" />
                    <a
                      href="tel:+10000102026"
                      className="text-[#FFFFFF] hover:text-[#f4a6c1] transition-colors tabular-nums"
                    >
                      {CAFE_INFO.phonePlaceholder}
                    </a>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <Mail className="w-5 h-5 text-[#a2e0ce] shrink-0" />
                    <a
                      href="mailto:hello@frostandbrew.example"
                      className="text-[#FFFFFF] hover:text-[#f4a6c1] transition-colors"
                    >
                      {CAFE_INFO.emailPlaceholder}
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-4">
                <div className="rounded-xl bg-[#22303F] border border-[#C6D7E8]/20 p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#C6D7E8]">Village Map Location</p>
                    <p className="text-sm font-medium text-[#FFFFFF] mt-0.5">
                      Alpine Pine Lane &amp; Village Skating Rink
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setDirectionsNotice((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#C42B2B] text-[#FFFFFF] text-xs font-semibold hover:bg-[#D83737] transition-colors cursor-pointer"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Find Your Way to Us</span>
                    </button>
                    <a
                      href={CAFE_INFO.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Follow FROST & BREW on Instagram"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#1D2835] border border-[#C6D7E8]/25 text-xs font-medium text-[#FFFFFF] hover:bg-[#2C3E52] transition-colors"
                    >
                      <Instagram className="w-3.5 h-3.5 text-[#f4a6c1]" />
                      <span>{CAFE_INFO.instagramHandle}</span>
                    </a>
                  </div>
                </div>

                <AnimatePresence>
                  {directionsNotice && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      className="rounded-lg bg-[#233d3a] border border-[#a2e0ce]/50 px-4 py-3 text-xs text-[#FFFFFF]"
                    >
                      Directions Preview: Follow the snowy cobblestone road past the pastel cottages, shimmering river
                      bridge, and decorated evergreen tree to our main espresso café.
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="lg:col-span-6 min-h-[380px] rounded-2xl overflow-hidden bg-[#22303F] border border-[#C6D7E8]/20 relative gsap-reveal">
              <img
                src={CABIN_MEDIA.cabinExterior}
                alt="Pastel winter village café cabin beside a shimmering blue alpine river and arched bridge"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1D2835]/92 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs text-[#FFFFFF]">
                <span>Pastel Winter Village Café</span>
                <span className="text-[#9ad1f5]">Open Daily</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative overflow-hidden bg-[#151F2A] border-t border-[#C6D7E8]/15 pt-14 pb-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center pb-10 border-b border-[#C6D7E8]/14">
            <div className="md:col-span-4">
              <div className="flex items-center gap-2.5">
                <Coffee className="w-5 h-5 text-[#f4a6c1]" />
                <span className="text-lg font-bold tracking-[0.14em] text-[#FFFFFF]">FROST &amp; BREW</span>
              </div>
              <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#C6D7E8]">
                A snowy alpine coffee village, skating rink, and warm cup crafted for frosty evenings.
              </p>
            </div>

            <div className="md:col-span-3 flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm text-[#C6D7E8]">
              {NAV_LINKS.map((link) => (
                <a key={link.href} href={link.href} className="hover:text-[#FFFFFF] transition-colors">
                  {link.label}
                </a>
              ))}
            </div>

            <div className="md:col-span-3 space-y-2 text-xs text-[#C6D7E8]">
              <p className="text-[#FFFFFF] font-medium">Follow Us</p>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={CAFE_INFO.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#FFFFFF] transition-colors"
                >
                  Instagram
                </a>
                <a
                  href={CAFE_INFO.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#FFFFFF] transition-colors"
                >
                  Facebook
                </a>
                <a
                  href={CAFE_INFO.tiktokUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#FFFFFF] transition-colors"
                >
                  TikTok
                </a>
              </div>
            </div>

            <div className="md:col-span-2 flex justify-start md:justify-end">
              <FooterSnowmanCorner />
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#C6D7E8]">
            <p>© {new Date().getFullYear()} FROST &amp; BREW. All rights reserved. Hira Fareed</p>
            <a href="#home" className="hover:text-[#FFFFFF] transition-colors">
              Back to Top
            </a>
          </div>
        </div>
      </footer>

      {/* Product Detail & Animated Preparation Modal */}
      <ProductDetailModal
        item={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToOrder={handleAddToOrder}
      />

      {/* Interactive Demo Checkout Drawer */}
      <OrderDrawer
        open={orderDrawerOpen}
        onClose={() => setOrderDrawerOpen(false)}
        entries={cartEntries}
        onUpdateQty={handleUpdateCartQty}
        onRemoveEntry={handleRemoveCartEntry}
        onConfirmOrder={handleConfirmOrder}
      />

      {/* 3D Snowman Coffee Delivery Scene */}
      <SnowmanDeliveryModal
        open={deliveryModalOpen}
        onClose={() => setDeliveryModalOpen(false)}
        customerName={activeDeliveryOrder?.customerName || 'Guest'}
        deliveredItem={activeDeliveryOrder?.primaryItem || null}
        orderNumber={activeDeliveryOrder?.orderNumber || 'FB-2026'}
        fulfillmentMode={activeDeliveryOrder?.fulfillmentMode || 'delivery'}
      />

      {/* Gallery Lightbox Modal */}
      <AnimatePresence>
        {lightboxPhoto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxPhoto(null)}
              className="absolute inset-0 bg-[#141D28]/92"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 max-w-4xl w-full rounded-xl bg-[#22303F] border border-[#C6D7E8]/30 overflow-hidden shadow-2xl"
            >
              <div className="relative max-h-[75vh] bg-[#1D2835]">
                <img
                  src={lightboxPhoto.image}
                  alt={lightboxPhoto.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-[75vh] object-contain"
                />
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(null)}
                  aria-label="Close gallery photo"
                  className="absolute top-3 right-3 p-2 rounded-lg bg-[#1D2835]/90 text-[#FFFFFF] hover:bg-[#C42B2B] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="px-6 py-4 flex items-center justify-between bg-[#1D2835]">
                <div>
                  <p className="text-xs text-[#f4a6c1]">{lightboxPhoto.category}</p>
                  <h3 className="text-base font-semibold text-[#FFFFFF]">{lightboxPhoto.title}</h3>
                </div>
                <span className="text-xs text-[#C6D7E8]">FROST &amp; BREW Gallery</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
