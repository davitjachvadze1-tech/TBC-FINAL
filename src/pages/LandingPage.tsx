import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BellRing,
  Calendar,
  CalendarRange,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  GraduationCap,
  Menu,
  Moon,
  Play,
  Printer,
  RefreshCw,
  ShieldCheck,
  Sun,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BrandLogoMark,
  GlossyIconBadge,
  HeroCalendarIllustration,
  SectionHeaderMotif,
  TbcLogoLink,
} from '../components/DesignPrimitives';
import { ProductShowcase } from '../components/ProductShowcase';
import { Role } from '../types/timetable';

interface LandingPageProps {
  onNavigateAuth: (initialMode?: 'login' | 'signup') => void;
  onQuickDemo: (role: Role) => void;
}

const reveal = {
  hidden: { opacity: 0, y: 16 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.45, ease: [0.16, 1, 0.3, 1] as const },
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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleMobileNavClick = (href: string) => {
    setMobileMenuOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen smart-canvas-bg relative overflow-x-clip text-[#141126] dark:text-[#F8F7FF]">
      {/* Subtle precision background grid */}
      <div className="pointer-events-none fixed inset-0 smart-canvas-grid" aria-hidden="true" />

      {/* Sticky 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E2DCF0]/80 dark:border-[#302747]/80 bg-[#F7F6FB]/85 dark:bg-[#0B0A14]/82 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-base sm:text-lg font-bold tracking-tight text-[#141126] dark:text-[#F8F7FF] whitespace-nowrap shrink-0"
          >
            <BrandLogoMark />
            <span>ჭკვიანი ცხრილი</span>
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5B5370] dark:text-[#A9A3BD]"
            aria-label="მთავარი ნავიგაცია"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#141126] dark:hover:text-[#F8F7FF] transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-px after:bg-[#8B5CF6] after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:origin-left"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Primary Action + Mobile Drawer Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateAuth('login')}
              className="hidden sm:inline-flex h-10 px-5 rounded-lg smart-btn-primary text-sm font-semibold items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>სისტემაში შესვლა</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigateAuth('login')}
              className="sm:hidden h-9 px-3.5 rounded-lg smart-btn-primary text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>შესვლა</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="landing-mobile-menu"
              aria-label={mobileMenuOpen ? 'მენიუს დახურვა' : 'მენიუს გახსნა'}
              className="md:hidden h-9 w-9 rounded-lg border border-[#E2DCF0] dark:border-[#302747] bg-[#FFFFFF] dark:bg-[#19152D] flex items-center justify-center text-[#141126] dark:text-[#F8F7FF] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Left Slide-In Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-xs"
              aria-hidden="true"
            />
            <motion.aside
              id="landing-mobile-menu"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="md:hidden fixed top-0 left-0 bottom-0 z-50 w-[82vw] max-w-[310px] bg-[#FFFFFF] dark:bg-[#141126] border-r border-[#E2DCF0] dark:border-[#302747] p-5 flex flex-col justify-between shadow-2xl"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E2DCF0] dark:border-[#302747]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <BrandLogoMark />
                    <span className="text-base font-bold text-[#141126] dark:text-[#F8F7FF] truncate">
                      ჭკვიანი ცხრილი
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="მენიუს დახურვა"
                    className="h-9 w-9 rounded-lg border border-[#E2DCF0] dark:border-[#302747] flex items-center justify-center text-[#5B5370] dark:text-[#A9A3BD] cursor-pointer"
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
                      className="w-full min-h-[44px] px-3.5 rounded-lg text-left text-sm font-medium text-[#141126] dark:text-[#F8F7FF] hover:bg-[#EFEBF8] dark:hover:bg-[#19152D] flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="w-4 h-4 text-[#8B5CF6]" />
                    </button>
                  ))}
                </nav>
              </div>

              <div className="pt-4 border-t border-[#E2DCF0] dark:border-[#302747] space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onQuickDemo('admin');
                    }}
                    className="min-h-[42px] px-3 rounded-lg smart-btn-secondary text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>დემო</span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="min-h-[42px] px-3 rounded-lg smart-btn-secondary text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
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
                  className="w-full min-h-[44px] px-4 rounded-lg smart-btn-primary text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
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
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Side: Typography & CTAs */}
            <motion.div
              className="lg:col-span-6 space-y-6"
              initial="hidden"
              animate="visible"
              variants={reveal}
              custom={0}
            >
              <div className="text-xs sm:text-[13px] font-medium text-[#7C3AED] dark:text-[#A855F7] tracking-wide">
                სასკოლო განრიგის მართვის პლატფორმა
              </div>

              <h1 className="text-[36px] sm:text-[46px] lg:text-[54px] font-extrabold tracking-tight leading-[1.24] text-balance">
                მართეთ სასკოლო{' '}
                <span className="smart-gradient-text inline-block py-0.5">
                  ცხრილი მარტივად
                </span>{' '}
                და ზუსტად
              </h1>

              <p className="text-sm sm:text-base lg:text-[17px] text-[#5B5370] dark:text-[#A9A3BD] max-w-xl leading-[1.7]">
                ავტომატური ჩანაცვლებები, ოთახების კონფლიქტის გარეშე განაწილება და მყისიერი
                შეტყობინებები სასწავლო ნაწილისთვის, მასწავლებლებისა და მშობლებისთვის.
              </p>

              {/* Two clearly differentiated CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigateAuth('login')}
                  className="min-h-[46px] px-6 rounded-lg smart-btn-primary text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>სისტემის დაწყება</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onQuickDemo('admin')}
                  className="min-h-[46px] px-6 rounded-lg smart-btn-secondary text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current text-[#8B5CF6]" />
                  <span>იხილეთ დემო</span>
                </button>
              </div>

              {/* Three Compact Trust/Benefit Indicators + Theme Switcher */}
              <div className="pt-5 border-t border-[#E2DCF0] dark:border-[#302747] flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs sm:text-[13px] text-[#5B5370] dark:text-[#A9A3BD]">
                  <span className="inline-flex items-center gap-2">
                    <Zap className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                    <span>სწრაფი ჩანაცვლება</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                    <span>როლური უსაფრთხოება</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                    <span>მყისიერი სინქრონი</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={toggleTheme}
                  className="h-9 w-9 rounded-lg smart-btn-secondary inline-flex items-center justify-center text-[#5B5370] dark:text-[#A9A3BD] hover:text-[#141126] dark:hover:text-[#F8F7FF] cursor-pointer shrink-0"
                  aria-label="თემის შეცვლა"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
              </div>
            </motion.div>

            {/* Right Side: 3D-Inspired Layered Calendar Workspace */}
            <motion.div
              className="lg:col-span-6"
              initial="hidden"
              animate="visible"
              variants={reveal}
              custom={1}
            >
              <HeroCalendarIllustration />
            </motion.div>
          </div>
        </section>

        {/* ASYMMETRIC BENTO GRID: PLATFORM CAPABILITIES */}
        <section
          id="capabilities"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24 border-t border-[#E2DCF0]/70 dark:border-[#302747]/70"
        >
          <SectionHeaderMotif
            eyebrow="შესაძლებლობები"
            title="ყველაფერი, რაც სკოლის ცხრილის მართვისთვის გჭირდებათ"
            subtitle="თითოეული მოდული შექმნილია სასწავლო ნაწილის ყოველდღიური მუშაობის დასაჩქარებლად და შეცდომების გამოსარიცხად."
          />

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Bento 1 (Wide 7): Interactive Calendar Management */}
            <motion.article
              className="lg:col-span-7 smart-card p-6 sm:p-7 flex flex-col justify-between gap-6 hover:border-[#8B5CF6]/55"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={reveal}
              custom={0}
            >
              <div className="flex items-start gap-4">
                <GlossyIconBadge color="violet">
                  <CalendarRange className="w-5 h-5" />
                </GlossyIconBadge>
                <div>
                  <h3 className="text-lg font-bold text-[#141126] dark:text-[#F8F7FF]">
                    ინტერაქტიული კალენდრის მართვა
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5B5370] dark:text-[#A9A3BD] leading-relaxed max-w-lg">
                    გადაიტანეთ გაკვეთილები Drag-and-Drop-ით. სისტემა მყისიერად ამოწმებს მასწავლებლის,
                    კლასისა და ოთახის თანხვედრებს და ინახავს ცვლილებების ისტორიას.
                  </p>
                </div>
              </div>

              {/* Mini Visual Schedule Widget */}
              <div className="rounded-xl bg-[#F7F6FB] dark:bg-[#141126] border border-[#E2DCF0] dark:border-[#302747] p-4 grid grid-cols-3 gap-2.5">
                {[
                  { slot: 'I · 09:00', subj: 'მათემატიკა', cls: '9ბ', state: '204 ოთ.', tone: 'border-[#8B5CF6]/45 bg-[#8B5CF6]/12' },
                  { slot: 'II · 09:55', subj: 'ფიზიკა', cls: '10ა', state: 'ლაბ. 1', tone: 'border-blue-400/35 bg-blue-500/10' },
                  { slot: 'III · 10:50', subj: 'ქართული', cls: '9ბ', state: 'უკონფლიქტო', tone: 'border-emerald-400/35 bg-emerald-500/10' },
                ].map((card) => (
                  <div key={card.slot} className={`rounded-lg border p-3 ${card.tone}`}>
                    <div className="text-[10px] font-mono tabular-nums text-[#5B5370] dark:text-[#A9A3BD]">
                      {card.slot}
                    </div>
                    <div className="text-xs font-semibold text-[#141126] dark:text-[#F8F7FF] mt-1 truncate">
                      {card.subj}
                    </div>
                    <div className="text-[10px] text-[#5B5370] dark:text-[#A9A3BD] mt-0.5 truncate">
                      {card.cls} · {card.state}
                    </div>
                  </div>
                ))}
              </div>
            </motion.article>

            {/* Bento 2 (Narrow 5): Automatic Schedule Optimization */}
            <motion.article
              className="lg:col-span-5 smart-card p-6 sm:p-7 flex flex-col justify-between gap-6 hover:border-[#8B5CF6]/55"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={reveal}
              custom={1}
            >
              <div className="flex items-start gap-4">
                <GlossyIconBadge color="cyan">
                  <RefreshCw className="w-5 h-5" />
                </GlossyIconBadge>
                <div>
                  <h3 className="text-lg font-bold text-[#141126] dark:text-[#F8F7FF]">
                    ავტომატური ოპტიმიზაცია
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5B5370] dark:text-[#A9A3BD] leading-relaxed">
                    გაცდენისას ალგორითმი არჩევს საუკეთესო კანდიდატებს კვალიფიკაციის, კორპუსისა და დატვირთვის მიხედვით.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#F7F6FB] dark:bg-[#141126] border border-[#E2DCF0] dark:border-[#302747] p-4 space-y-3">
                {[
                  { name: 'გიორგი ბერიძე', note: 'იმავე კორპუსში', score: 96 },
                  { name: 'ნინო გელაშვილი', note: 'თავისუფალი ფანჯარა', score: 88 },
                  { name: 'დავით კაპანაძე', note: 'მსგავსი საგანი', score: 81 },
                ].map((cand, idx) => (
                  <div key={cand.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-medium text-[#141126] dark:text-[#F8F7FF] truncate">
                        {cand.name}
                      </span>
                      <span className="font-mono tabular-nums text-[#7C3AED] dark:text-[#C4B5FD] shrink-0">
                        {cand.score}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#E2DCF0] dark:bg-[#19152D] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          idx === 0 ? 'bg-[#8B5CF6]' : idx === 1 ? 'bg-cyan-400' : 'bg-[#A855F7]/70'
                        }`}
                        style={{ width: `${cand.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.article>

            {/* Bento 3 (Narrow 5): Attendance & Time Tracking */}
            <motion.article
              className="lg:col-span-5 smart-card p-6 sm:p-7 flex flex-col justify-between gap-6 hover:border-[#8B5CF6]/55"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={reveal}
              custom={2}
            >
              <div className="flex items-start gap-4">
                <GlossyIconBadge color="green">
                  <Clock className="w-5 h-5" />
                </GlossyIconBadge>
                <div>
                  <h3 className="text-lg font-bold text-[#141126] dark:text-[#F8F7FF]">
                    დასწრება და დროის აღრიცხვა
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5B5370] dark:text-[#A9A3BD] leading-relaxed">
                    აკონტროლეთ მასწავლებლების კვირეული საათები, გაცდენები და ჩანაცვლებების სტატისტიკა ერთიან ხედვაში.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#F7F6FB] dark:bg-[#141126] border border-[#E2DCF0] dark:border-[#302747] p-4">
                <div className="flex items-end justify-between gap-2.5 h-24 pt-2">
                  {[
                    { day: 'ორშ', val: 78 },
                    { day: 'სამ', val: 92 },
                    { day: 'ოთხ', val: 68 },
                    { day: 'ხუთ', val: 86 },
                    { day: 'პარ', val: 74 },
                  ].map((bar, idx) => (
                    <div key={bar.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <div
                        className={`w-full rounded-t-md transition-all ${
                          idx === 1
                            ? 'bg-gradient-to-t from-[#8B5CF6] to-[#A855F7]'
                            : 'bg-[#8B5CF6]/35 dark:bg-[#8B5CF6]/30'
                        }`}
                        style={{ height: `${bar.val}%` }}
                      />
                      <span className="text-[10px] text-[#5B5370] dark:text-[#A9A3BD] font-medium">
                        {bar.day}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.article>

            {/* Bento 4 (Wide 7): Real-Time Notifications */}
            <motion.article
              className="lg:col-span-7 smart-card p-6 sm:p-7 flex flex-col justify-between gap-6 hover:border-[#8B5CF6]/55"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={reveal}
              custom={3}
            >
              <div className="flex items-start gap-4">
                <GlossyIconBadge color="amber">
                  <BellRing className="w-5 h-5" />
                </GlossyIconBadge>
                <div>
                  <h3 className="text-lg font-bold text-[#141126] dark:text-[#F8F7FF]">
                    შეტყობინებები რეალურ დროში
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5B5370] dark:text-[#A9A3BD] leading-relaxed max-w-lg">
                    დამტკიცებული ცვლილება მყისიერად აისახება ყველა პორტალში და იგზავნება
                    SMS, Push და WhatsApp არხებით მშობლებისა და პედაგოგებისთვის.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#F7F6FB] dark:bg-[#141126] border border-[#E2DCF0] dark:border-[#302747] divide-y divide-[#E2DCF0] dark:divide-[#302747] overflow-hidden">
                {[
                  { channel: 'WhatsApp', msg: '9ბ კლასში II გაკვეთილზე შეცვლილია პედაგოგი (ოთახი 204)', time: '09:14' },
                  { channel: 'SMS', msg: 'მშობლებს გაეგზავნათ განახლებული ხუთშაბათის ცხრილი', time: '09:14' },
                  { channel: 'Push', msg: 'გიორგი ბერიძეს დაემატა ჩანაცვლების გაკვეთილი', time: '09:15' },
                ].map((item) => (
                  <div key={item.channel} className="px-4 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex items-center gap-3">
                      <span className="text-[11px] font-semibold text-[#7C3AED] dark:text-[#C4B5FD] w-16 shrink-0">
                        {item.channel}
                      </span>
                      <span className="text-xs text-[#141126] dark:text-[#F8F7FF] truncate">
                        {item.msg}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-[#5B5370] dark:text-[#A9A3BD] shrink-0">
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
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24 border-t border-[#E2DCF0]/70 dark:border-[#302747]/70"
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
            <ProductShowcase onOpenAdmin={() => onQuickDemo('admin')} />
          </motion.div>
        </section>

        {/* WORKFLOW SECTION */}
        <section
          id="workflow"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 border-t border-[#E2DCF0]/70 dark:border-[#302747]/70"
        >
          <SectionHeaderMotif
            eyebrow="სამუშაო პროცესი"
            title="გაცდენიდან განახლებულ ცხრილამდე ოთხ ნაბიჯში"
          />

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { num: '01', title: 'გაცდენის მოთხოვნა', desc: 'მასწავლებელი ან სასწავლო ნაწილი უთითებს თარიღს, საათებსა და მიზეზს.' },
              { num: '02', title: 'ვარიანტების შერჩევა', desc: 'სისტემა პოულობს თავისუფალ პედაგოგებსა და ოთახებს ქულების მიხედვით.' },
              { num: '03', title: 'სწრაფი დამტკიცება', desc: 'ადმინისტრატორი ერთი დაწკაპუნებით ადასტურებს ოპტიმალურ შეთავაზებას.' },
              { num: '04', title: 'ავტომატური ბალანსი', desc: 'ცხრილი ნახლდება რეალურ დროში და საათობრივი დატვირთვა ითვლება ავტომატურად.' },
            ].map((step, idx) => (
              <motion.div
                key={step.num}
                className="smart-card p-6 space-y-3 hover:border-[#8B5CF6]/55"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={reveal}
                custom={idx}
              >
                <span className="text-xs font-mono tabular-nums font-semibold text-[#7C3AED] dark:text-[#A855F7]">
                  {step.num}
                </span>
                <h3 className="text-base font-bold text-[#141126] dark:text-[#F8F7FF]">
                  {step.title}
                </h3>
                <p className="text-sm text-[#5B5370] dark:text-[#A9A3BD] leading-relaxed">
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ROLES & PORTALS */}
        <section
          id="roles"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 border-t border-[#E2DCF0]/70 dark:border-[#302747]/70"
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
                color: 'violet' as const,
                icon: <ShieldCheck className="w-5 h-5" />,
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
                color: 'teal' as const,
                icon: <GraduationCap className="w-5 h-5" />,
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
                color: 'pink' as const,
                icon: <Users className="w-5 h-5" />,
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
                className="smart-card p-6 sm:p-7 flex flex-col justify-between gap-6 hover:border-[#8B5CF6]/55"
              >
                <div className="space-y-4">
                  <GlossyIconBadge color={portal.color}>{portal.icon}</GlossyIconBadge>
                  <h3 className="text-lg font-bold text-[#141126] dark:text-[#F8F7FF]">
                    {portal.title}
                  </h3>
                  <ul className="space-y-2.5 text-sm text-[#5B5370] dark:text-[#A9A3BD]">
                    {portal.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#8B5CF6] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onQuickDemo(portal.role)}
                  className="min-h-[42px] w-full px-4 py-2 rounded-lg smart-btn-secondary text-sm font-semibold cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <span>{portal.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* EXPORT & FINAL CONVERSION CTA */}
        <section
          id="export"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 sm:pb-24 space-y-12 border-t border-[#E2DCF0]/70 dark:border-[#302747]/70"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              { color: 'green' as const, icon: <Printer className="w-4 h-4" />, title: 'PDF და ბეჭდვა', desc: 'კლასებისა და პედაგოგების მზა ფორმატები' },
              { color: 'rose' as const, icon: <FileSpreadsheet className="w-4 h-4" />, title: 'Excel ექსპორტი', desc: 'სრული ცხრილი და დატვირთვა .xlsx ფაილში' },
              { color: 'blue' as const, icon: <Calendar className="w-4 h-4" />, title: 'Google Calendar & iCal', desc: 'პირადი კალენდრის სწრაფი სინქრონიზაცია' },
            ].map((item) => (
              <div key={item.title} className="smart-card p-5 flex items-center gap-4">
                <GlossyIconBadge color={item.color} size="sm">
                  {item.icon}
                </GlossyIconBadge>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#141126] dark:text-[#F8F7FF]">
                    {item.title}
                  </div>
                  <div className="text-xs text-[#5B5370] dark:text-[#A9A3BD] mt-0.5">
                    {item.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Focused CTA Block */}
          <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#141126] border border-[#E2DCF0] dark:border-[#302747] p-8 sm:p-12 text-center relative overflow-hidden">
            <div
              className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-100"
              style={{
                background:
                  'radial-gradient(ellipse 65% 80% at 50% 0%, rgba(139, 92, 246, 0.14), transparent 70%)',
              }}
              aria-hidden="true"
            />
            <div className="relative z-10 max-w-xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#141126] dark:text-[#F8F7FF] text-balance leading-[1.28]">
                მზად ხართ სკოლის ცხრილის გასამარტივებლად?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#5B5370] dark:text-[#A9A3BD] leading-relaxed">
                შედით დემო გარემოში ან დაარეგისტრირეთ ახალი მშობლისა თუ მოსწავლის ანგარიში.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigateAuth('login')}
                  className="min-h-[46px] px-6 rounded-lg smart-btn-primary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>სისტემაში შესვლა</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateAuth('signup')}
                  className="min-h-[46px] px-6 rounded-lg smart-btn-secondary text-sm font-semibold cursor-pointer"
                >
                  მშობლის / მოსწავლის რეგისტრაცია
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer with Official TBC Logo */}
      <footer className="relative z-10 border-t border-[#E2DCF0] dark:border-[#302747] bg-[#F7F6FB] dark:bg-[#0B0A14] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#5B5370] dark:text-[#A9A3BD]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4">
            <TbcLogoLink />
            <span>© 2026 ჭკვიანი ცხრილი · სასკოლო ცხრილის მართვის სისტემა</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#capabilities" className="hover:text-[#141126] dark:hover:text-[#F8F7FF] transition-colors">
              შესაძლებლობები
            </a>
            <a href="#showcase" className="hover:text-[#141126] dark:hover:text-[#F8F7FF] transition-colors">
              დემო ხედვა
            </a>
            <a href="#roles" className="hover:text-[#141126] dark:hover:text-[#F8F7FF] transition-colors">
              პორტალები
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
