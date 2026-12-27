import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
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
  ExcelRealLogo,
  GoogleCalendarRealLogo,
  HeroCalendarIllustration,
  LaptopTimetableIllustration,
  PdfRealLogo,
  RolePortalIcon,
  SectionHeaderMotif,
  TargetArrowIllustration,
  TbcLogoLink,
  WorkflowStepIcon,
} from '../components/DesignPrimitives';
import { ProductShowcase } from '../components/ProductShowcase';
import { Role } from '../types/timetable';
import { preloadAuthPage, preloadPortalByRole } from '../utils/routePreload';

interface LandingPageProps {
  onNavigateAuth: (initialMode?: 'login' | 'signup') => void;
  onQuickDemo: (role: Role) => Promise<void> | void;
}

const reveal = {
  hidden: { opacity: 0, y: 18 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.48, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

const NAV_LINKS = [
  { href: '#capabilities', label: 'შესაძლებლობები' },
  { href: '#showcase', label: 'დემო ხედვა' },
  { href: '#roles', label: 'პორტალები' },
  { href: '#export', label: 'ექსპორტი' },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigateAuth, onQuickDemo }) => {
  const { theme, toggleTheme } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoBusyRole, setDemoBusyRole] = useState<Role | null>(null);
  const [slowDemoHint, setSlowDemoHint] = useState(false);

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

  return (
    <div className="min-h-screen smart-canvas-bg relative overflow-x-clip text-[#140D2A] dark:text-[#F8F7FF]">
      {/* Subtle architectural grid */}
      <div className="pointer-events-none fixed inset-0 smart-canvas-grid" aria-hidden="true" />

      {/* Sticky Glassmorphic Top Navigation Bar */}
      <header className="sticky top-0 z-40 saas-topbar w-full">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 sm:gap-2.5 text-[13.5px] sm:text-lg font-extrabold tracking-tight text-[#140D2A] dark:text-[#F8F7FF] whitespace-nowrap min-w-0 shrink"
          >
            <BrandLogoMark size="sm" />
            <span className="truncate">ჭკვიანი ცხრილი</span>
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5B5175] dark:text-[#A89EC4]"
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

          {/* Zone 3: Theme Switcher + Primary Action + Mobile Drawer Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl smart-btn-secondary inline-flex items-center justify-center text-[#5B5175] dark:text-[#C4B5FD] hover:text-[#140D2A] dark:hover:text-[#F8F7FF] cursor-pointer shrink-0"
              aria-label="თემის შეცვლა"
              title="თემის შეცვლა"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onMouseEnter={() => void preloadAuthPage()}
              onFocus={() => void preloadAuthPage()}
              onClick={() => onNavigateAuth('login')}
              className="hidden sm:inline-flex h-10 px-5 rounded-xl smart-btn-primary text-sm font-semibold items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>სისტემაში შესვლა</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onTouchStart={() => void preloadAuthPage()}
              onClick={() => onNavigateAuth('login')}
              className="sm:hidden h-9 px-2.5 rounded-xl smart-btn-primary text-xs font-semibold inline-flex items-center whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>შესვლა</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="landing-mobile-menu"
              aria-label={mobileMenuOpen ? 'მენიუს დახურვა' : 'მენიუს გახსნა'}
              className="md:hidden h-9 w-9 rounded-xl border border-[#E1DAF2] dark:border-[#8B5CF6]/30 bg-white dark:bg-[#21133D]/70 flex items-center justify-center text-[#140D2A] dark:text-[#F8F7FF] cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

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
              className="md:hidden fixed inset-0 z-40 bg-black/65 backdrop-blur-xs touch-none overscroll-none"
              aria-hidden="true"
            />
            <motion.aside
              id="landing-mobile-menu"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="md:hidden fixed top-0 left-0 bottom-0 z-50 w-[82vw] max-w-[310px] saas-sidebar p-5 flex flex-col justify-between shadow-2xl"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E1DAF2] dark:border-[#8B5CF6]/20">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <BrandLogoMark />
                    <span className="text-base font-bold text-[#140D2A] dark:text-[#F8F7FF] truncate">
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

                <nav className="flex flex-col gap-1" aria-label="მობილური მენიუ">
                  {NAV_LINKS.map((link) => (
                    <button
                      key={link.href}
                      type="button"
                      onClick={() => handleMobileNavClick(link.href)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl text-left text-sm font-medium text-[#140D2A] dark:text-[#F8F7FF] hover:bg-[#8B5CF6]/15 flex items-center justify-between transition-colors cursor-pointer"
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
                  className="w-full min-h-[44px] px-4 rounded-xl smart-btn-primary text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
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
        {/* HERO SECTION */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
            {/* Left Side: Bold Headline, Copy & CTAs */}
            <motion.div
              className="lg:col-span-6 space-y-5 sm:space-y-6 text-center lg:text-left flex flex-col items-center lg:items-start"
              initial="hidden"
              animate="visible"
              variants={reveal}
              custom={0}
            >
              <p className="text-xs sm:text-[13px] font-semibold tracking-wide text-[#7C3AED] dark:text-[#C4B5FD]">
                სასკოლო განრიგის მართვის პლატფორმა
              </p>

              <h1 className="text-[25px] sm:text-[44px] lg:text-[54px] font-extrabold tracking-tight leading-[1.24] text-balance max-w-full text-[#140D2A] dark:text-[#F8F7FF]">
                მართეთ სასკოლო{' '}
                <span className="smart-gradient-text inline-block py-0.5">
                  ცხრილი მარტივად
                </span>{' '}
                და ზუსტად
              </h1>

              <p className="text-[13.5px] sm:text-base lg:text-[17px] text-[#5B5175] dark:text-[#A89EC4] max-w-xl leading-[1.68] px-1 sm:px-0">
                ავტომატური ჩანაცვლებები, ოთახების კონფლიქტის გარეშე განაწილება და მყისიერი
                შეტყობინებები სასწავლო ნაწილისთვის, მასწავლებლებისა და მშობლებისთვის.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full max-w-[320px] sm:max-w-none sm:w-auto pt-1">
                <button
                  type="button"
                  onMouseEnter={() => void preloadAuthPage()}
                  onFocus={() => void preloadAuthPage()}
                  onTouchStart={() => void preloadAuthPage()}
                  onClick={() => onNavigateAuth('login')}
                  className="w-full sm:w-auto min-h-[46px] sm:min-h-[48px] px-6 sm:px-7 rounded-xl smart-btn-primary text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>სისტემის დაწყება</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={demoBusyRole !== null}
                  onMouseEnter={() => preloadPortalByRole('admin')}
                  onFocus={() => preloadPortalByRole('admin')}
                  onClick={() => void handleQuickDemo('admin')}
                  className="w-full sm:w-auto min-h-[46px] sm:min-h-[48px] px-5 sm:px-6 rounded-xl smart-btn-secondary text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {demoBusyRole === 'admin' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#A855F7]" />
                      <span>{slowDemoHint ? 'სერვერი ირთვება...' : 'შესვლა...'}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current text-[#A855F7]" />
                      <span>იხილეთ დემო</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>

            {/* Right Side: High-Resolution 3D Calendar & Clock Illustration */}
            <motion.div
              className="lg:col-span-6"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <HeroCalendarIllustration />
            </motion.div>
          </div>
        </section>

        {/* ASYMMETRIC BENTO GRID: PLATFORM CAPABILITIES */}
        <section
          id="capabilities"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24 border-t border-[#E1DAF2]/80 dark:border-[#8B5CF6]/18"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <SectionHeaderMotif
              eyebrow="შესაძლებლობები"
              title="ყველაფერი, რაც სკოლის ცხრილის მართვისთვის გჭირდებათ"
              subtitle="თითოეული მოდული შექმნილია სასწავლო ნაწილის ყოველდღიური მუშაობის დასაჩქარებლად და შეცდომების გამოსარიცხად."
            />
            <div className="hidden sm:flex justify-center md:justify-end shrink-0">
              <TargetArrowIllustration />
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Bento 1 */}
            <motion.article
              className="lg:col-span-7 smart-card smart-card-hover card-accent-indigo p-6 sm:p-7 flex flex-col justify-between gap-6 group"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={reveal}
              custom={0}
            >
              <div className="flex items-start gap-4">
                <div className="transition-transform duration-300 group-hover:scale-105 shrink-0">
                  <BentoCapabilityIcon variant="calendar" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                    ინტერაქტიული კალენდრის მართვა
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5B5175] dark:text-[#A89EC4] leading-relaxed max-w-lg">
                    გადაიტანეთ გაკვეთილები Drag-and-Drop-ით. სისტემა მყისიერად ამოწმებს მასწავლებლის,
                    კლასისა და ოთახის თანხვედრებს და ინახავს ცვლილებების ისტორიას.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F5F3FC] dark:bg-[#090714]/65 border border-[#E1DAF2] dark:border-[#8B5CF6]/20 p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                {[
                  { slot: 'I · 09:00', subj: 'მათემატიკა', cls: '9ბ', state: '204 ოთ.', tone: 'border-[#8B5CF6]/45 bg-[#8B5CF6]/15' },
                  { slot: 'II · 09:55', subj: 'ფიზიკა', cls: '10ა', state: 'ლაბ. 1', tone: 'border-blue-400/40 bg-blue-500/14' },
                  { slot: 'III · 10:50', subj: 'ქართული', cls: '9ბ', state: 'უკონფლიქტო', tone: 'border-emerald-400/40 bg-emerald-500/14' },
                ].map((card) => (
                  <div key={card.slot} className={`rounded-xl border p-3 ${card.tone}`}>
                    <div className="text-[10px] font-mono tabular-nums text-[#5B5175] dark:text-[#C4B5FD]">
                      {card.slot}
                    </div>
                    <div className="text-xs font-bold text-[#140D2A] dark:text-[#F8F7FF] mt-1 truncate">
                      {card.subj}
                    </div>
                    <div className="text-[10px] text-[#5B5175] dark:text-[#A89EC4] mt-0.5 truncate">
                      {card.cls} · {card.state}
                    </div>
                  </div>
                ))}
              </div>
            </motion.article>

            {/* Bento 2 */}
            <motion.article
              className="lg:col-span-5 smart-card smart-card-hover card-accent-cyan p-6 sm:p-7 flex flex-col justify-between gap-6 group"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={reveal}
              custom={1}
            >
              <div className="flex items-start gap-4">
                <div className="transition-transform duration-300 group-hover:scale-105 shrink-0">
                  <BentoCapabilityIcon variant="optimize" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                    ავტომატური ოპტიმიზაცია
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5B5175] dark:text-[#A89EC4] leading-relaxed">
                    გაცდენისას ალგორითმი არჩევს საუკეთესო კანდიდატებს კვალიფიკაციის, კორპუსისა და დატვირთვის მიხედვით.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F5F3FC] dark:bg-[#090714]/65 border border-[#E1DAF2] dark:border-[#8B5CF6]/20 p-4 space-y-3">
                {[
                  { name: 'გიორგი ბერიძე', score: 96, bar: 'bg-gradient-to-r from-[#8B5CF6] to-[#A855F7]' },
                  { name: 'ნინო გელაშვილი', score: 88, bar: 'bg-gradient-to-r from-cyan-500 to-blue-500' },
                  { name: 'დავით კაპანაძე', score: 81, bar: 'bg-gradient-to-r from-emerald-500 to-teal-500' },
                ].map((cand) => (
                  <div key={cand.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-medium text-[#140D2A] dark:text-[#F8F7FF] truncate">
                        {cand.name}
                      </span>
                      <span className="font-mono tabular-nums font-bold text-[#7C3AED] dark:text-[#C4B5FD] shrink-0">
                        {cand.score}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E1DAF2] dark:bg-[#21133D] overflow-hidden">
                      <div className={`h-full rounded-full ${cand.bar}`} style={{ width: `${cand.score}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </motion.article>

            {/* Bento 3 */}
            <motion.article
              className="lg:col-span-5 smart-card smart-card-hover card-accent-emerald p-6 sm:p-7 flex flex-col justify-between gap-6 group"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={reveal}
              custom={2}
            >
              <div className="flex items-start gap-4">
                <div className="transition-transform duration-300 group-hover:scale-105 shrink-0">
                  <BentoCapabilityIcon variant="time" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                    დასწრება და დროის აღრიცხვა
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5B5175] dark:text-[#A89EC4] leading-relaxed">
                    აკონტროლეთ მასწავლებლების კვირეული საათები, გაცდენები და ჩანაცვლებების სტატისტიკა ერთიან ხედვაში.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F5F3FC] dark:bg-[#090714]/65 border border-[#E1DAF2] dark:border-[#8B5CF6]/20 p-4">
                <div className="flex items-end justify-between gap-3 h-24 pt-2">
                  {[
                    { day: 'ორშ', val: 78 },
                    { day: 'სამ', val: 92 },
                    { day: 'ოთხ', val: 68 },
                    { day: 'ხუთ', val: 86 },
                    { day: 'პარ', val: 74 },
                  ].map((bar, idx) => (
                    <div key={bar.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <div
                        className={`w-full rounded-t-lg transition-all ${
                          idx === 1
                            ? 'bg-gradient-to-t from-[#8B5CF6] to-[#C084FC] shadow-[0_0_16px_rgba(168,85,247,0.45)]'
                            : 'bg-[#8B5CF6]/35'
                        }`}
                        style={{ height: `${bar.val}%` }}
                      />
                      <span className="text-[10px] text-[#5B5175] dark:text-[#A89EC4] font-medium">
                        {bar.day}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.article>

            {/* Bento 4 */}
            <motion.article
              className="lg:col-span-7 smart-card smart-card-hover card-accent-amber p-6 sm:p-7 flex flex-col justify-between gap-6 group"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={reveal}
              custom={3}
            >
              <div className="flex items-start gap-4">
                <div className="transition-transform duration-300 group-hover:scale-105 shrink-0">
                  <BentoCapabilityIcon variant="notify" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                    შეტყობინებები რეალურ დროში
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5B5175] dark:text-[#A89EC4] leading-relaxed max-w-lg">
                    დამტკიცებული ცვლილება მყისიერად აისახება ყველა პორტალში და იგზავნება
                    SMS, Push და WhatsApp არხებით მშობლებისა და პედაგოგებისთვის.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F5F3FC] dark:bg-[#090714]/65 border border-[#E1DAF2] dark:border-[#8B5CF6]/20 divide-y divide-[#E1DAF2] dark:divide-[#8B5CF6]/15 overflow-hidden">
                {[
                  { channel: 'WhatsApp', tone: 'text-emerald-600 dark:text-emerald-300', msg: '9ბ კლასში II გაკვეთილზე შეცვლილია პედაგოგი (ოთახი 204)', time: '09:14' },
                  { channel: 'SMS', tone: 'text-[#7C3AED] dark:text-[#C4B5FD]', msg: 'მშობლებს გაეგზავნათ განახლებული ხუთშაბათის ცხრილი', time: '09:14' },
                  { channel: 'Push', tone: 'text-amber-600 dark:text-amber-300', msg: 'გიორგი ბერიძეს დაემატა ჩანაცვლების გაკვეთილი', time: '09:15' },
                ].map((item) => (
                  <div key={item.channel} className="px-3.5 sm:px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-3">
                    <div className="min-w-0 flex items-center gap-2.5 sm:gap-3">
                      <span className={`text-[11px] font-bold w-16 shrink-0 ${item.tone}`}>
                        {item.channel}
                      </span>
                      <span className="text-xs text-[#140D2A] dark:text-[#F8F7FF] leading-snug sm:truncate">
                        {item.msg}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-[#5B5175] dark:text-[#A89EC4] shrink-0 self-end sm:self-auto">
                      {item.time}
                    </span>
                  </div>
                ))}
              </div>
            </motion.article>
          </div>
        </section>

        {/* PRODUCT SHOWCASE SECTION */}
        <section
          id="showcase"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24 border-t border-[#E1DAF2]/80 dark:border-[#8B5CF6]/18"
        >
          <SectionHeaderMotif
            eyebrow="პროდუქტის დემონსტრაცია"
            title="იხილეთ, როგორ მუშაობს პლატფორმა რეალურ დროში"
            subtitle="აირჩიეთ კლასი და დააწკაპუნეთ ნებისმიერ გაკვეთილს დეტალური ინფორმაციის სანახავად."
            align="center"
            className="mb-12"
          />

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={reveal}
          >
            <ProductShowcase onOpenAdmin={() => void handleQuickDemo('admin')} />
          </motion.div>
        </section>

        {/* WORKFLOW SECTION */}
        <section
          id="workflow"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 border-t border-[#E1DAF2]/80 dark:border-[#8B5CF6]/18"
        >
          <SectionHeaderMotif
            eyebrow="სამუშაო პროცესი"
            title="გაცდენიდან განახლებულ ცხრილამდე ოთხ ნაბიჯში"
          />

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { num: '01', variant: 'absence' as const, title: 'გაცდენის მოთხოვნა', desc: 'მასწავლებელი ან სასწავლო ნაწილი უთითებს თარიღს, საათებსა და მიზეზს.', tone: 'text-[#A855F7]', accent: 'card-accent-indigo' },
              { num: '02', variant: 'match' as const, title: 'ვარიანტების შერჩევა', desc: 'სისტემა პოულობს თავისუფალ პედაგოგებსა და ოთახებს ქულების მიხედვით.', tone: 'text-blue-400', accent: 'card-accent-blue' },
              { num: '03', variant: 'approve' as const, title: 'სწრაფი დამტკიცება', desc: 'ადმინისტრატორი ერთი დაწკაპუნებით ადასტურებს ოპტიმალურ შეთავაზებას.', tone: 'text-emerald-400', accent: 'card-accent-emerald' },
              { num: '04', variant: 'balance' as const, title: 'ავტომატური ბალანსი', desc: 'ცხრილი ნახლდება რეალურ დროში და საათობრივი დატვირთვა ითვლება ავტომატურად.', tone: 'text-amber-400', accent: 'card-accent-amber' },
            ].map((step, idx) => (
              <motion.div
                key={step.num}
                className={`smart-card smart-card-hover ${step.accent} p-6 flex flex-col gap-4 group`}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={reveal}
                custom={idx}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="transition-transform duration-300 group-hover:scale-105">
                    <WorkflowStepIcon variant={step.variant} />
                  </div>
                  <span className={`text-sm font-mono tabular-nums font-extrabold ${step.tone}`}>
                    {step.num}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#5B5175] dark:text-[#A89EC4] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ROLES & PORTALS */}
        <section
          id="roles"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 border-t border-[#E1DAF2]/80 dark:border-[#8B5CF6]/18"
        >
          <SectionHeaderMotif
            eyebrow="როლური წვდომა"
            title="სამი პორტალი თითოეული მომხმარებლისთვის"
            subtitle="უსაფრთხო, როლზე მორგებული ინტერფეისი სასწავლო ნაწილისთვის, მასწავლებლებისა და მოსწავლეებისთვის."
          />

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                role: 'admin' as Role,
                accent: 'card-accent-indigo',
                checkTone: 'text-[#A855F7]',
                title: 'სასწავლო ნაწილი',
                items: [
                  'Drag-and-Drop რედაქტორი კონფლიქტების შემოწმებით',
                  'ჩანაცვლების დამტკიცება და ცვლილებების ისტორია',
                  'საათობრივი დატვირთვის ანალიტიკა და მომხმარებლები',
                ],
                cta: 'ადმინის პანელის გახსნა',
              },
              {
                role: 'teacher' as Role,
                accent: 'card-accent-emerald',
                checkTone: 'text-emerald-400',
                title: 'მასწავლებელი',
                items: [
                  'საკუთარი კვირის ცხრილი და თავისუფალი ფანჯრები',
                  'გაცდენის და ჩანაცვლების მოთხოვნების მართვა',
                  'Google Calendar და iCal (.ics) სინქრონიზაცია',
                ],
                cta: 'მასწავლებლის კაბინეტი',
              },
              {
                role: 'student_parent' as Role,
                accent: 'card-accent-amber',
                checkTone: 'text-amber-400',
                title: 'მოსწავლე და მშობელი',
                items: [
                  'დღის და კვირის სუფთა ცხრილი ოთახებით',
                  'ჩანაცვლებული გაკვეთილების მკაფიო ჩვენება',
                  'მობილურზე სრულად მორგებული კითხვადი ხედვა',
                ],
                cta: 'მოსწავლის ხედვა',
              },
            ].map((portal) => (
              <div
                key={portal.role}
                className={`smart-card smart-card-hover ${portal.accent} p-6 sm:p-7 flex flex-col justify-between gap-6 group`}
              >
                <div className="space-y-4">
                  <div className="transition-transform duration-300 group-hover:scale-105 group-hover:-translate-y-0.5 inline-block">
                    <RolePortalIcon role={portal.role} />
                  </div>
                  <h3 className="text-lg font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                    {portal.title}
                  </h3>
                  <ul className="space-y-2.5 text-sm text-[#5B5175] dark:text-[#A89EC4]">
                    {portal.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${portal.checkTone}`} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={demoBusyRole !== null}
                  onClick={() => void handleQuickDemo(portal.role)}
                  className="min-h-[44px] w-full px-4 py-2 rounded-xl smart-btn-secondary text-sm font-semibold disabled:opacity-60 cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  {demoBusyRole === portal.role ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#A855F7]" />
                      <span>{slowDemoHint ? 'სერვერი ირთვება...' : 'შესვლა...'}</span>
                    </>
                  ) : (
                    <>
                      <span>{portal.cta}</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* EXPORT & FINAL CTA */}
        <section
          id="export"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 sm:pb-24 space-y-12 border-t border-[#E1DAF2]/80 dark:border-[#8B5CF6]/18"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              {
                icon: <PdfRealLogo className="w-11 h-11" />,
                title: 'PDF და ბეჭდვა',
                desc: 'კლასებისა და პედაგოგების მზა ფორმატები',
              },
              {
                icon: <ExcelRealLogo className="w-11 h-11" />,
                title: 'Excel ექსპორტი',
                desc: 'სრული ცხრილი და დატვირთვა .xlsx ფაილში',
              },
              {
                icon: <GoogleCalendarRealLogo className="w-11 h-11" />,
                title: 'Google Calendar & iCal',
                desc: 'პირადი კალენდრის სწრაფი სინქრონიზაცია',
              },
            ].map((item) => (
              <div key={item.title} className="smart-card smart-card-hover p-5 flex items-center gap-4 group">
                <div className="shrink-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#140D2A] dark:text-[#F8F7FF]">
                    {item.title}
                  </div>
                  <div className="text-xs text-[#5B5175] dark:text-[#A89EC4] mt-0.5">
                    {item.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Luminous Purple CTA Card with animated 3D Laptop Timetable */}
          <div className="rounded-3xl bg-gradient-to-br from-[#2B1466] via-[#1B0E40] to-[#130D25] border border-[#8B5CF6]/40 text-[#F8F7FF] p-6 sm:p-10 lg:p-12 relative overflow-hidden shadow-[0_20px_60px_rgba(139,92,246,0.25)]">
            <div
              className="pointer-events-none absolute -top-24 right-1/4 w-[280px] sm:w-[480px] h-56 rounded-full blur-3xl opacity-45"
              style={{ background: 'radial-gradient(circle, #A855F7, transparent 70%)' }}
              aria-hidden="true"
            />
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 text-center lg:text-left">
                <h2 className="text-xl sm:text-3xl font-extrabold text-white text-balance leading-[1.28]">
                  მზად ხართ სკოლის ცხრილის გასამარტივებლად?
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#DDD6FE]/80 leading-relaxed max-w-xl mx-auto lg:mx-0">
                  შედით დემო გარემოში ან დაარეგისტრირეთ ახალი მშობლისა თუ მოსწავლის ანგარიში.
                </p>
                <div className="mt-6 sm:mt-7 flex flex-col sm:flex-row justify-center lg:justify-start gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigateAuth('login')}
                    className="w-full sm:w-auto min-h-[48px] px-7 rounded-xl smart-btn-primary text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>სისტემაში შესვლა</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateAuth('signup')}
                    className="w-full sm:w-auto min-h-[48px] px-6 rounded-xl bg-white/10 hover:bg-white/18 border border-white/25 text-white text-sm font-semibold cursor-pointer transition-colors"
                  >
                    მშობლის / მოსწავლის რეგისტრაცია
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 flex justify-center">
                <LaptopTimetableIllustration />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Modern Footer with Official TBC Logo */}
      <footer className="relative z-10 border-t border-[#E1DAF2] dark:border-[#8B5CF6]/20 bg-white/80 dark:bg-[#090714]/90 backdrop-blur-md py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#5B5175] dark:text-[#A89EC4]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4">
            <TbcLogoLink />
            <span>© 2026 ჭკვიანი ცხრილი · სასკოლო ცხრილის მართვის სისტემა</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#capabilities" className="hover:text-[#140D2A] dark:hover:text-[#F8F7FF] transition-colors">
              შესაძლებლობები
            </a>
            <a href="#showcase" className="hover:text-[#140D2A] dark:hover:text-[#F8F7FF] transition-colors">
              დემო ხედვა
            </a>
            <a href="#roles" className="hover:text-[#140D2A] dark:hover:text-[#F8F7FF] transition-colors">
              პორტალები
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
