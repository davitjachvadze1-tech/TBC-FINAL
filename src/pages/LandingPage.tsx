import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Loader2,
  Menu,
  Moon,
  Play,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BentoCapabilityIcon,
  BrandLogoMark,
  ConstellationBackdrop,
  ExcelRealLogo,
  GoogleCalendarRealLogo,
  HeroCalendarIllustration,
  PdfRealLogo,
  RolePortalIcon,
  SectionHeaderMotif,
  StageMechanismIcon,
  TargetArrowIllustration,
  TbcLogoLink,
} from '../components/DesignPrimitives';
import { ProductShowcase } from '../components/ProductShowcase';
import { PromoVideoSection } from '../components/PromoVideoSection';
import { Role } from '../types/timetable';
import { preloadAuthPage, preloadPortalByRole } from '../utils/routePreload';

interface LandingPageProps {
  onNavigateAuth: (initialMode?: 'login' | 'signup') => void;
  onQuickDemo: (role: Role) => Promise<void> | void;
}

const NAV_LINKS = [
  { href: '#capabilities', label: 'შესაძლებლობები' },
  { href: '#showcase', label: 'დემო ცხრილი' },
  { href: '#roles', label: 'პორტალები' },
  { href: '#export', label: 'ექსპორტი' },
];

type CapabilityId = 'calendar' | 'optimize' | 'workload' | 'notify';

const CAPABILITIES: {
  id: CapabilityId;
  num: string;
  icon: 'calendar' | 'optimize' | 'time' | 'notify';
  title: string;
  summary: string;
}[] = [
  {
    id: 'calendar',
    num: '01',
    icon: 'calendar',
    title: 'ინტერაქტიული კვირის ბადე',
    summary:
      'გადაიტანეთ გაკვეთილები Drag-and-Drop-ით. სისტემა მყისიერად ამოწმებს კლასის, პედაგოგისა და ოთახის თანხვედრებს.',
  },
  {
    id: 'optimize',
    num: '02',
    icon: 'optimize',
    title: 'ჭკვიანი ჩანაცვლების ალგორითმი',
    summary:
      'პედაგოგის გაცდენისას ალგორითმი ქულებით არჩევს თავისუფალ კანდიდატებს საგნის კვალიფიკაციისა და კორპუსის მიხედვით.',
  },
  {
    id: 'workload',
    num: '03',
    icon: 'time',
    title: 'საათობრივი დატვირთვის ბალანსი',
    summary:
      'აკონტროლეთ მასწავლებლების კვირეული საათები, ფანჯრები და ჩანაცვლებების სტატისტიკა ერთიან ხედვაში.',
  },
  {
    id: 'notify',
    num: '04',
    icon: 'notify',
    title: 'მყისიერი შეტყობინებები',
    summary:
      'დამტკიცებული ცვლილება მომენტალურად აისახება ყველა პორტალში და იგზავნება SMS, Push და WhatsApp არხებით.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigateAuth, onQuickDemo }) => {
  const { dataset, theme, toggleTheme } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoBusyRole, setDemoBusyRole] = useState<Role | null>(null);
  const [slowDemoHint, setSlowDemoHint] = useState(false);
  const [activeCapability, setActiveCapability] = useState<CapabilityId>('calendar');

  useEffect(() => {
    if (!demoBusyRole) {
      setSlowDemoHint(false);
      return;
    }
    const timer = window.setTimeout(() => setSlowDemoHint(true), 3000);
    return () => window.clearTimeout(timer);
  }, [demoBusyRole]);

  const handleQuickDemo = async (role: Role) => {
    if (demoBusyRole) return;
    preloadPortalByRole(role);
    setDemoBusyRole(role);
    try {
      await onQuickDemo(role);
    } finally {
      setDemoBusyRole(null);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [mobileMenuOpen]);

  const handleMobileNavClick = (href: string) => {
    setMobileMenuOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    preloadAuthPage();
  }, []);

  const classCount = dataset?.classes.length ?? 6;
  const teacherCount = dataset?.teachers.length ?? 10;
  const lessonCount = dataset?.lessons.length ?? 120;

  return (
    <div className="min-h-screen smart-canvas-bg relative overflow-x-clip text-[#140D2A] dark:text-[#F8F7FF]">
      {/* Cosmic coordinate & constellation backdrop */}
      <div className="pointer-events-none fixed inset-0 smart-canvas-grid" aria-hidden="true" />
      <ConstellationBackdrop />

      {/* FLOATING ARCHITECTURAL TOP NAVBAR */}
      <div className="sticky top-0 z-40 px-2.5 sm:px-5 lg:px-6 pt-[max(0.625rem,env(safe-area-inset-top))] sm:pt-4 pointer-events-none">
        <header className="pointer-events-auto max-w-7xl mx-auto smart-floating-nav rounded-2xl px-2.5 sm:px-5 lg:px-6 h-13 sm:h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
          {/* Zone 1: Brand wordmark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2 sm:gap-2.5 text-[13px] sm:text-base font-extrabold tracking-tight text-[#140D2A] dark:text-[#F8F7FF] min-w-0 shrink"
          >
            <BrandLogoMark size="sm" />
            <span className="truncate">ჭკვიანი ცხრილი</span>
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-medium text-[#5B5175] dark:text-[#A89EC4]"
            aria-label="მთავარი ნავიგაცია"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#140D2A] dark:hover:text-[#F8F7FF] transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-gradient-to-r after:from-[#8B5CF6] after:to-[#A855F7] after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:origin-left"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Primary action + theme toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="hidden sm:inline-flex h-9 w-9 sm:h-10 sm:w-10 rounded-xl smart-btn-secondary items-center justify-center text-[#5B5175] dark:text-[#C4B5FD] hover:text-[#140D2A] dark:hover:text-[#F8F7FF] cursor-pointer shrink-0 touch-manipulation"
              aria-label="თემის შეცვლა"
              title="თემის შეცვლა"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onMouseEnter={() => void preloadAuthPage()}
              onFocus={() => void preloadAuthPage()}
              onTouchStart={() => void preloadAuthPage()}
              onClick={() => onNavigateAuth('login')}
              className="h-8 sm:h-10 px-3 sm:px-5 rounded-full smart-btn-primary text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 cursor-pointer touch-manipulation"
            >
              <span className="hidden sm:inline">სისტემაში შესვლა</span>
              <span className="sm:hidden">შესვლა</span>
              <ArrowRight className="w-3.5 h-3.5 hidden sm:inline" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="landing-mobile-menu"
              aria-label={mobileMenuOpen ? 'მენიუს დახურვა' : 'მენიუს გახსნა'}
              className="lg:hidden h-8 w-8 sm:h-10 sm:w-10 rounded-xl border border-[#E1DAF2] dark:border-[#8B5CF6]/30 bg-white dark:bg-[#21133D]/70 flex items-center justify-center text-[#140D2A] dark:text-[#F8F7FF] cursor-pointer shrink-0 touch-manipulation"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </header>
      </div>

      {/* Mobile Slide-In Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden fixed inset-0 z-40 bg-black/65 backdrop-blur-xs touch-none overscroll-none"
              aria-hidden="true"
            />
            <motion.aside
              id="landing-mobile-menu"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="lg:hidden fixed top-0 left-0 bottom-0 z-50 w-[82vw] max-w-[310px] saas-sidebar px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col justify-between shadow-2xl overflow-y-auto overscroll-contain touch-pan-y"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E1DAF2] dark:border-[#8B5CF6]/20">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <BrandLogoMark size="sm" />
                    <span className="text-sm sm:text-base font-bold text-[#140D2A] dark:text-[#F8F7FF] truncate">
                      ჭკვიანი ცხრილი
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="მენიუს დახურვა"
                    className="h-9 w-9 rounded-xl border border-[#E1DAF2] dark:border-[#8B5CF6]/25 flex items-center justify-center text-[#5B5175] dark:text-[#C4B5FD] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <nav className="flex flex-col divide-y divide-[#E1DAF2]/60 dark:divide-[#8B5CF6]/15" aria-label="მობილური მენიუ">
                  {NAV_LINKS.map((link) => (
                    <button
                      key={link.href}
                      type="button"
                      onClick={() => handleMobileNavClick(link.href)}
                      className="w-full min-h-[46px] px-2 text-left text-sm font-medium text-[#140D2A] dark:text-[#F8F7FF] hover:text-[#7C3AED] dark:hover:text-[#C4B5FD] flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="w-4 h-4 text-[#A855F7]" />
                    </button>
                  ))}
                </nav>
              </div>

              <div className="pt-4 border-t border-[#E1DAF2] dark:border-[#8B5CF6]/20 space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={demoBusyRole !== null}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      void handleQuickDemo('admin');
                    }}
                    className="min-h-[42px] px-3 rounded-xl smart-btn-secondary text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
                  >
                    {demoBusyRole === 'admin' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#A855F7]" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-current text-[#A855F7]" />
                    )}
                    <span>{demoBusyRole === 'admin' ? 'შესვლა...' : 'დემო'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="min-h-[42px] px-3 rounded-xl smart-btn-secondary text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {theme === 'dark' ? (
                      <>
                        <Sun className="w-4 h-4" />
                        <span>ნათელი</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-4 h-4" />
                        <span>მუქი</span>
                      </>
                    )}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateAuth('login');
                  }}
                  className="w-full min-h-[44px] px-4 rounded-full smart-btn-primary text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>სისტემაში შესვლა</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main id="top" className="relative z-10">
        {/* HERO SECTION: ARCHITECTURAL COSMIC SPLIT */}
        <section className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-7 pb-10 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
            {/* Left Side: Strong Typographic Anchor + Luminous Horizon Rule + Focused CTA */}
            <motion.div
              className="lg:col-span-6 space-y-5 sm:space-y-6 text-center lg:text-left flex flex-col items-center lg:items-start"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="space-y-2.5 sm:space-y-3">
                <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#7C3AED] dark:text-[#C4B5FD]">
                  სასკოლო განრიგის ერთიანი ეკოსისტემა
                </p>

                <h1 className="text-[26px] min-[380px]:text-[30px] sm:text-[46px] lg:text-[54px] font-extrabold tracking-tight leading-[1.18] text-balance text-[#140D2A] dark:text-[#F8F7FF]">
                  სკოლის ცხრილის{' '}
                  <span className="smart-gradient-text">ახალი სიზუსტე</span>{' '}
                  და წესრიგი
                </h1>

                <div
                  className="smart-horizon-bar w-24 mx-auto lg:mx-0 pt-0.5"
                  aria-hidden="true"
                />
              </div>

              <p className="text-sm sm:text-base lg:text-[17px] text-[#5B5175] dark:text-[#A89EC4] max-w-xl leading-[1.7]">
                ავტომატური ჩანაცვლებები, სასწავლო ოთახების უკონფლიქტო განაწილება და
                მყისიერი შეტყობინებები სასწავლო ნაწილის, პედაგოგებისა და მშობლებისთვის.
              </p>

              {/* Single Dominant Pill CTA + Quiet Secondary Link Button */}
              <div className="flex flex-col sm:flex-row items-center gap-4 pt-1 w-full sm:w-auto">
                <button
                  type="button"
                  onMouseEnter={() => void preloadAuthPage()}
                  onFocus={() => void preloadAuthPage()}
                  onTouchStart={() => void preloadAuthPage()}
                  onClick={() => onNavigateAuth('login')}
                  className="w-full sm:w-auto min-h-[48px] px-7 rounded-full smart-btn-primary text-sm font-semibold inline-flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <span>სისტემაში შესვლა</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  disabled={demoBusyRole !== null}
                  onMouseEnter={() => preloadPortalByRole('admin')}
                  onFocus={() => preloadPortalByRole('admin')}
                  onClick={() => void handleQuickDemo('admin')}
                  className="min-h-[44px] px-4 py-2 text-sm font-semibold text-[#140D2A] dark:text-[#EDE9FE] hover:text-[#7C3AED] dark:hover:text-[#C4B5FD] inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer transition-colors"
                >
                  {demoBusyRole === 'admin' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#A855F7]" />
                      <span>{slowDemoHint ? 'სერვერი ირთვება...' : 'შესვლა...'}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current text-[#A855F7]" />
                      <span>იხილეთ ცოცხალი დემო</span>
                    </>
                  )}
                </button>
              </div>

              {/* Unboxed Hairline-Divided Campus Telemetry Strip */}
              <div className="w-full max-w-lg pt-5 mt-1 border-t border-[#E1DAF2] dark:border-[#8B5CF6]/20 grid grid-cols-3 divide-x divide-[#E1DAF2] dark:divide-[#8B5CF6]/20 text-center lg:text-left">
                <div className="pr-1.5 sm:pr-5">
                  <div className="text-lg min-[380px]:text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-[#140D2A] dark:text-[#F8F7FF]">
                    {classCount}
                  </div>
                  <div className="text-[10px] sm:text-xs text-[#5B5175] dark:text-[#A89EC4] mt-0.5 leading-tight">
                    აქტიური კლასი
                  </div>
                </div>
                <div className="px-1.5 sm:px-5">
                  <div className="text-lg min-[380px]:text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-[#140D2A] dark:text-[#F8F7FF]">
                    {teacherCount}
                  </div>
                  <div className="text-[10px] sm:text-xs text-[#5B5175] dark:text-[#A89EC4] mt-0.5 leading-tight">
                    პედაგოგი
                  </div>
                </div>
                <div className="pl-1.5 sm:pl-5">
                  <div className="text-lg min-[380px]:text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-[#7C3AED] dark:text-[#C4B5FD]">
                    {lessonCount}
                  </div>
                  <div className="text-[10px] sm:text-xs text-[#5B5175] dark:text-[#A89EC4] mt-0.5 leading-tight">
                    კვირის გაკვეთილი
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Side: Classic Animated 3D Calendar & Clock Illustration */}
            <motion.div
              className="lg:col-span-6 flex items-center justify-center"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <HeroCalendarIllustration />
            </motion.div>
          </div>
        </section>

        {/* SECTION 01: INTERACTIVE NUMBERED CAPABILITIES ARCHITECTURE */}
        <section
          id="capabilities"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 border-t border-[#E1DAF2]/80 dark:border-[#8B5CF6]/18"
        >
          <SectionHeaderMotif
            eyebrow="სისტემის არქიტექტურა"
            title="სასწავლო პროცესის ოთხი ძირითადი საყრდენი"
            subtitle="აირჩიეთ მოდული და იხილეთ, როგორ ამარტივებს პლატფორმა სკოლის ყოველდღიურ დაგეგმვას."
          />

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left: Interactive Numbered Editorial Index */}
            <div className="lg:col-span-5 divide-y divide-[#E1DAF2] dark:divide-[#8B5CF6]/20 border-y border-[#E1DAF2] dark:border-[#8B5CF6]/20 flex flex-col justify-between">
              {CAPABILITIES.map((cap) => {
                const isSelected = cap.id === activeCapability;
                return (
                  <button
                    key={cap.id}
                    type="button"
                    onClick={() => setActiveCapability(cap.id)}
                    className={`w-full text-left py-4 px-2.5 sm:py-5 sm:px-4 transition-colors cursor-pointer flex items-start gap-3 sm:gap-4 ${
                      isSelected
                        ? 'bg-[#8B5CF6]/10 dark:bg-[#8B5CF6]/14'
                        : 'hover:bg-[#ECE8FA]/60 dark:hover:bg-[#181130]/55'
                    }`}
                  >
                    <div className="shrink-0 pt-0.5">
                      <BentoCapabilityIcon variant={cap.icon} size="sm" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base sm:text-lg font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                          <span className="font-mono text-xs text-[#7C3AED] dark:text-[#C4B5FD] mr-1.5 tabular-nums">
                            {cap.num}.
                          </span>
                          {cap.title}
                        </h3>
                        <ArrowRight
                          className={`w-4 h-4 shrink-0 transition-transform ${
                            isSelected
                              ? 'text-[#A855F7] translate-x-0.5'
                              : 'text-[#5B5175]/50 dark:text-[#A89EC4]/45'
                          }`}
                        />
                      </div>
                      <p className="mt-1.5 text-xs sm:text-sm text-[#5B5175] dark:text-[#A89EC4] leading-relaxed">
                        {cap.summary}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right: Focused Architectural Live Mechanism Stage */}
            <div className="lg:col-span-7 smart-card p-4 sm:p-8 flex flex-col justify-between">
              <AnimatePresence mode="wait">
                {activeCapability === 'calendar' && (
                  <motion.div
                    key="calendar"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6 h-full flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="text-xs font-semibold text-[#7C3AED] dark:text-[#C4B5FD]">
                            01 · კვირის ბადე და კონფლიქტების შემოწმება
                          </span>
                          <span className="text-xs font-mono tabular-nums text-[#5B5175] dark:text-[#A89EC4]">
                            I–VII გაკვეთილი
                          </span>
                        </div>
                        <h4 className="mt-2 text-xl font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                          მყისიერი გადატანა გადაფარვის გარეშე
                        </h4>
                        <div className="smart-horizon-bar w-16 mt-3" aria-hidden="true" />
                      </div>
                      <div className="hidden sm:block shrink-0">
                        <StageMechanismIcon variant="grid_drag" />
                      </div>
                    </div>

                    <div className="divide-y divide-[#E1DAF2] dark:divide-[#8B5CF6]/18 border-y border-[#E1DAF2] dark:border-[#8B5CF6]/18">
                      {[
                        { time: '09:00', subj: 'მათემატიკა', cls: '9ბ კლასი', room: 'ოთახი 204', status: 'დადასტურებული' },
                        { time: '09:55', subj: 'ფიზიკა', cls: '10ა კლასი', room: 'ლაბორატორია 1', status: 'უკონფლიქტო' },
                        { time: '10:50', subj: 'ქართული ენა', cls: '9ბ კლასი', room: 'ოთახი 105', status: 'ისტორიაში შენახული' },
                        { time: '11:45', subj: 'ინგლისური ენა', cls: '8ა კლასი', room: 'ოთახი 301', status: 'გეგმიური' },
                      ].map((row) => (
                        <div key={row.time} className="py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                          <div className="flex items-center gap-4 min-w-0">
                            <span className="font-mono tabular-nums font-semibold text-[#7C3AED] dark:text-[#C4B5FD] w-12 shrink-0">
                              {row.time}
                            </span>
                            <div className="min-w-0">
                              <div className="font-bold text-[#140D2A] dark:text-[#F8F7FF] truncate">
                                {row.subj}
                              </div>
                              <div className="text-xs text-[#5B5175] dark:text-[#A89EC4]">
                                {row.cls} · {row.room}
                              </div>
                            </div>
                          </div>
                          <span className="text-xs font-medium text-emerald-600 dark:text-emerald-300">
                            {row.status}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 text-xs text-[#5B5175] dark:text-[#A89EC4]">
                      <span>თითოეული ცვლილება ინახება ერთი დაწკაპუნებით გაუქმების ფუნქციით</span>
                      <button
                        type="button"
                        onClick={() => void handleQuickDemo('admin')}
                        className="font-semibold text-[#7C3AED] dark:text-[#C4B5FD] hover:underline whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
                      >
                        გახსნა რედაქტორში
                      </button>
                    </div>
                  </motion.div>
                )}

                {activeCapability === 'optimize' && (
                  <motion.div
                    key="optimize"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6 h-full flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-xs font-semibold text-[#7C3AED] dark:text-[#C4B5FD]">
                          02 · კანდიდატების რანჟირების ალგორითმი
                        </span>
                        <h4 className="mt-2 text-xl font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                          შემცვლელი პედაგოგის ზუსტი შერჩევა წამებში
                        </h4>
                        <div className="smart-horizon-bar w-16 mt-3" aria-hidden="true" />
                      </div>
                      <div className="hidden sm:block shrink-0">
                        <StageMechanismIcon variant="candidate_rank" />
                      </div>
                    </div>

                    <div className="space-y-4">
                      {[
                        { name: 'გიორგი ბერიძე', meta: 'მათემატიკა · კორპუსი A · თავისუფალი ფანჯარა', score: 96, bar: 'from-[#8B5CF6] to-[#A855F7]' },
                        { name: 'ნინო გელაშვილი', meta: 'მათემატიკა · დაბალი კვირეული დატვირთვა', score: 88, bar: 'from-cyan-500 to-blue-500' },
                        { name: 'დავით კაპანაძე', meta: 'მონათესავე საგანი · კორპუსი A', score: 81, bar: 'from-emerald-500 to-teal-500' },
                      ].map((cand) => (
                        <div key={cand.name} className="space-y-2 pb-3 border-b border-[#E1DAF2] dark:border-[#8B5CF6]/18 last:border-b-0">
                          <div className="flex items-baseline justify-between gap-3">
                            <div>
                              <div className="text-sm font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                                {cand.name}
                              </div>
                              <div className="text-xs text-[#5B5175] dark:text-[#A89EC4]">
                                {cand.meta}
                              </div>
                            </div>
                            <span className="text-sm font-mono font-bold tabular-nums text-[#7C3AED] dark:text-[#C4B5FD] shrink-0">
                              {cand.score}%
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-[#ECE8FA] dark:bg-[#090714] overflow-hidden">
                            <div
                              className={`h-full rounded-full bg-gradient-to-r ${cand.bar}`}
                              style={{ width: `${cand.score}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="text-xs text-[#5B5175] dark:text-[#A89EC4]">
                      ქულები ითვლება საგნის პროფილის, თავისუფალი ფანჯრისა და კვირის დატვირთვის მიხედვით
                    </div>
                  </motion.div>
                )}

                {activeCapability === 'workload' && (
                  <motion.div
                    key="workload"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6 h-full flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-xs font-semibold text-[#7C3AED] dark:text-[#C4B5FD]">
                          03 · კვირის დატვირთვა და საათების ანალიტიკა
                        </span>
                        <h4 className="mt-2 text-xl font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                          სწორი განაწილება სასწავლო დღეების მიხედვით
                        </h4>
                        <div className="smart-horizon-bar w-16 mt-3" aria-hidden="true" />
                      </div>
                      <div className="hidden sm:block shrink-0">
                        <StageMechanismIcon variant="balance_scale" />
                      </div>
                    </div>

                    <div className="flex items-end justify-between gap-2 sm:gap-4 h-40 sm:h-44 pt-4 px-0.5 sm:px-2 border-b border-[#E1DAF2] dark:border-[#8B5CF6]/20 pb-3">
                      {[
                        { day: 'ორშაბათი', short: 'ორშ', val: 78, hours: '24 სთ' },
                        { day: 'სამშაბათი', short: 'სამ', val: 92, hours: '28 სთ' },
                        { day: 'ოთხშაბათი', short: 'ოთხ', val: 68, hours: '21 სთ' },
                        { day: 'ხუთშაბათი', short: 'ხუთ', val: 86, hours: '26 სთ' },
                        { day: 'პარასკევი', short: 'პარ', val: 74, hours: '21 სთ' },
                      ].map((bar, idx) => (
                        <div key={bar.short} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                          <span className="text-[11px] font-mono tabular-nums text-[#5B5175] dark:text-[#C4B5FD]">
                            {bar.hours}
                          </span>
                          <div
                            className={`w-full max-w-[54px] rounded-t-xl transition-all ${
                              idx === 1
                                ? 'bg-gradient-to-t from-[#7C3AED] to-[#C084FC] shadow-[0_0_20px_rgba(168,85,247,0.4)]'
                                : 'bg-[#8B5CF6]/32 dark:bg-[#8B5CF6]/40'
                            }`}
                            style={{ height: `${bar.val}%` }}
                          />
                          <span className="text-xs font-medium text-[#5B5175] dark:text-[#A89EC4]">
                            {bar.short}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="text-xs text-[#5B5175] dark:text-[#A89EC4]">
                      მძიმე საგნების კვირეული ბალანსი და პედაგოგების მაქსიმალური ლიმიტების კონტროლი
                    </div>
                  </motion.div>
                )}

                {activeCapability === 'notify' && (
                  <motion.div
                    key="notify"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6 h-full flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-xs font-semibold text-[#7C3AED] dark:text-[#C4B5FD]">
                          04 · მყისიერი არხები სკოლის საზოგადოებისთვის
                        </span>
                        <h4 className="mt-2 text-xl font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                          ცვლილება მომენტალურად მიდის მშობლებთან და პედაგოგებთან
                        </h4>
                        <div className="smart-horizon-bar w-16 mt-3" aria-hidden="true" />
                      </div>
                      <div className="hidden sm:block shrink-0">
                        <StageMechanismIcon variant="channels_hub" />
                      </div>
                    </div>

                    <div className="divide-y divide-[#E1DAF2] dark:divide-[#8B5CF6]/18 border-y border-[#E1DAF2] dark:border-[#8B5CF6]/18">
                      {[
                        {
                          channel: 'WhatsApp',
                          tone: 'text-emerald-600 dark:text-emerald-300',
                          msg: '9ბ კლასში II გაკვეთილზე შეცვლილია პედაგოგი (ოთახი 204)',
                          time: '09:14',
                        },
                        {
                          channel: 'SMS',
                          tone: 'text-[#7C3AED] dark:text-[#C4B5FD]',
                          msg: 'მშობლებს გაეგზავნათ განახლებული ხუთშაბათის ცხრილი',
                          time: '09:14',
                        },
                        {
                          channel: 'Push',
                          tone: 'text-amber-600 dark:text-amber-300',
                          msg: 'გიორგი ბერიძეს დაემატა ჩანაცვლების გაკვეთილი 10ა კლასში',
                          time: '09:15',
                        },
                      ].map((item) => (
                        <div key={item.channel} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                            <span className={`text-xs font-bold w-20 shrink-0 ${item.tone}`}>
                              {item.channel}
                            </span>
                            <span className="text-xs sm:text-sm text-[#140D2A] dark:text-[#F8F7FF]">
                              {item.msg}
                            </span>
                          </div>
                          <span className="text-xs font-mono tabular-nums text-[#5B5175] dark:text-[#A89EC4] shrink-0">
                            {item.time}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="text-xs text-[#5B5175] dark:text-[#A89EC4]">
                      ყველა გაგზავნილი შეტყობინება ინახება სასწავლო ნაწილის ჟურნალში
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* VIDEO SHOWCASE: 31-SECOND VERTICAL PRODUCT PRESENTATION */}
        <PromoVideoSection />

        {/* SECTION 02: LIVE INTERACTIVE TIMETABLE WORKSPACE */}
        <section
          id="showcase"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 border-t border-[#E1DAF2]/80 dark:border-[#8B5CF6]/18"
        >
          <SectionHeaderMotif
            eyebrow="ინტერაქტიული მოდელი"
            title="დააკვირდით ცხრილს რეალურ დროში"
            subtitle="აირჩიეთ კლასი და დააწკაპუნეთ ნებისმიერ გაკვეთილს პედაგოგის, ოთახისა და სტატუსის სანახავად."
            align="center"
            className="mb-12"
          />

          <ProductShowcase onOpenAdmin={() => void handleQuickDemo('admin')} />
        </section>

        {/* SECTION 03: THREE SCHOOL PORTALS MONOLITH TRIPTYCH */}
        <section
          id="roles"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 border-t border-[#E1DAF2]/80 dark:border-[#8B5CF6]/18"
        >
          <SectionHeaderMotif
            eyebrow="როლური პორტალები"
            title="სამი სივრცე სკოლის თითოეული მონაწილისთვის"
            subtitle="მკაფიო პასუხისმგებლობები და გამარტივებული წვდომა სასწავლო ნაწილის, მასწავლებლებისა და ოჯახებისთვის."
          />

          <div className="mt-12 smart-card overflow-hidden grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#E1DAF2] dark:divide-[#8B5CF6]/20">
            {[
              {
                role: 'admin' as Role,
                index: '01',
                title: 'სასწავლო ნაწილი',
                desc: 'სრული კონტროლი კვირის ცხრილზე, ჩანაცვლებებსა და კლასების განაწილებაზე.',
                items: [
                  'Drag-and-Drop რედაქტორი კონფლიქტების შემოწმებით',
                  'ჩანაცვლების დამტკიცება და ცვლილებების ისტორია',
                  'დატვირთვის ანალიტიკა და რეგისტრაციების მართვა',
                ],
                cta: 'ადმინის პანელის გახსნა',
              },
              {
                role: 'teacher' as Role,
                index: '02',
                title: 'მასწავლებელი',
                desc: 'პირადი კვირის განრიგი, თავისუფალი ფანჯრების მონიშვნა და გაცდენების გაგზავნა.',
                items: [
                  'საკუთარი გაკვეთილებისა და კორპუსების ზუსტი ხედი',
                  'გაცდენის განაცხადი და ჩანაცვლების შეტყობინება',
                  'Google Calendar და iCal (.ics) სინქრონიზაცია',
                ],
                cta: 'მასწავლებლის კაბინეტი',
              },
              {
                role: 'student_parent' as Role,
                index: '03',
                title: 'მოსწავლე და მშობელი',
                desc: 'კლასის სუფთა ყოველდღიური ცხრილი ოთახების ნომრებითა და ცვლილებებით.',
                items: [
                  'დღის და კვირის განრიგი მობილურსა და დესკტოპზე',
                  'ჩანაცვლებული გაკვეთილების მკაფიო გამოყოფა',
                  'მნიშვნელოვანი სასკოლო განახლებების მიღება',
                ],
                cta: 'მოსწავლის პორტალი',
              },
            ].map((portal) => (
              <div
                key={portal.role}
                className="p-5 sm:p-8 flex flex-col justify-between gap-6 sm:gap-7 group hover:bg-[#FAF8FF] dark:hover:bg-[#1E143B]/60 transition-colors"
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-mono font-bold tabular-nums text-[#7C3AED] dark:text-[#C4B5FD]">
                      {portal.index}
                    </span>
                    <div className="transition-transform duration-300 group-hover:scale-105">
                      <RolePortalIcon role={portal.role} />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                      {portal.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-[#5B5175] dark:text-[#A89EC4] leading-relaxed">
                      {portal.desc}
                    </p>
                  </div>

                  <ul className="space-y-2.5 pt-2 border-t border-[#E1DAF2]/70 dark:border-[#8B5CF6]/16 text-xs sm:text-sm text-[#5B5175] dark:text-[#A89EC4]">
                    {portal.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#7C3AED] dark:text-[#C4B5FD]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={demoBusyRole !== null}
                  onMouseEnter={() => preloadPortalByRole(portal.role)}
                  onClick={() => void handleQuickDemo(portal.role)}
                  className="min-h-[44px] w-full px-5 py-2.5 rounded-full smart-btn-secondary text-xs sm:text-sm font-semibold disabled:opacity-60 cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  {demoBusyRole === portal.role ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#A855F7]" />
                      <span>{slowDemoHint ? 'სერვერი ირთვება...' : 'შესვლა...'}</span>
                    </>
                  ) : (
                    <>
                      <span>{portal.cta}</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 04: EXPORT FORMATS RAIL + COSMIC HORIZON CONVERSION BAND */}
        <section
          id="export"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 sm:pb-24 space-y-14 border-t border-[#E1DAF2]/80 dark:border-[#8B5CF6]/18"
        >
          {/* Clean Horizontal Export Rail (no duplicated stacked card chrome) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E1DAF2] dark:divide-[#8B5CF6]/20 border-y border-[#E1DAF2] dark:border-[#8B5CF6]/20">
            {[
              {
                icon: <PdfRealLogo className="w-10 h-10" />,
                title: 'PDF და ბეჭდვა',
                desc: 'კლასებისა და პედაგოგების მზა ფორმატები',
              },
              {
                icon: <ExcelRealLogo className="w-10 h-10" />,
                title: 'Excel ექსპორტი',
                desc: 'სრული ცხრილი და დატვირთვა .xlsx ფაილში',
              },
              {
                icon: <GoogleCalendarRealLogo className="w-10 h-10" />,
                title: 'Google Calendar & iCal',
                desc: 'პირადი კალენდრის სწრაფი სინქრონიზაცია',
              },
            ].map((item) => (
              <div key={item.title} className="py-5 sm:py-6 px-0 sm:px-6 sm:first:pl-0 sm:last:pr-0 flex items-center gap-3.5 sm:gap-4 group">
                <div className="shrink-0 transition-transform duration-200 group-hover:scale-105">
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                    {item.title}
                  </div>
                  <div className="text-xs text-[#5B5175] dark:text-[#A89EC4] mt-0.5">
                    {item.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Luminous Horizon Conversion Block */}
          <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#8B5CF6]/35 bg-gradient-to-br from-[#21133D] via-[#150C2B] to-[#090714] text-[#F8F7FF] px-5 py-8 sm:px-12 sm:py-14">
            <div
              className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#A855F7] to-transparent opacity-85"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -top-28 right-12 w-80 h-80 rounded-full opacity-40"
              style={{ background: 'radial-gradient(circle, #8B5CF6, transparent 70%)' }}
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="flex flex-col sm:flex-row items-center lg:items-center gap-6 text-center lg:text-left">
                <div className="hidden md:flex shrink-0">
                  <TargetArrowIllustration />
                </div>
                <div className="max-w-xl space-y-3">
                  <span className="text-xs font-semibold tracking-wide text-[#C4B5FD]">
                    მზად არის სკოლის დანერგვისთვის
                  </span>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight text-balance">
                    მოაწესრიგეთ სასკოლო განრიგი დღესვე
                  </h2>
                  <p className="text-sm sm:text-base text-[#DDD6FE]/80 leading-relaxed">
                    შედით სისტემაში არსებული როლით ან გაგზავნეთ მშობლისა და მოსწავლის რეგისტრაცია.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 shrink-0">
                <button
                  type="button"
                  onMouseEnter={() => void preloadAuthPage()}
                  onClick={() => onNavigateAuth('login')}
                  className="min-h-[48px] px-7 rounded-full smart-btn-primary text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>სისტემაში შესვლა</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onMouseEnter={() => void preloadAuthPage()}
                  onClick={() => onNavigateAuth('signup')}
                  className="min-h-[48px] px-6 rounded-full bg-white/10 hover:bg-white/18 border border-white/22 text-white text-sm font-semibold cursor-pointer transition-colors"
                >
                  რეგისტრაცია
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Architectural Footer with 14px Horizontal TBC Logo */}
      <footer className="relative z-10 border-t border-[#E1DAF2] dark:border-[#8B5CF6]/20 bg-white/96 dark:bg-[#090714]/96 py-7 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-[#5B5175] dark:text-[#A89EC4]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4 text-center sm:text-left">
            <TbcLogoLink />
            <span>© 2026 ჭკვიანი ცხრილი · სასკოლო ცხრილის მართვის სისტემა</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <a href="#capabilities" className="hover:text-[#140D2A] dark:hover:text-[#F8F7FF] transition-colors whitespace-nowrap">
              შესაძლებლობები
            </a>
            <a href="#showcase" className="hover:text-[#140D2A] dark:hover:text-[#F8F7FF] transition-colors whitespace-nowrap">
              დემო ცხრილი
            </a>
            <a href="#roles" className="hover:text-[#140D2A] dark:hover:text-[#F8F7FF] transition-colors whitespace-nowrap">
              პორტალები
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
