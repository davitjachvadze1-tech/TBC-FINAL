import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Bell,
  Calendar,
  Check,
  Clock,
  TrendingUp,
} from 'lucide-react';
import { AccentColor } from '../context/AppContext';

const BADGE_STYLES: Record<AccentColor, string> = {
  violet: 'bg-[#8B5CF6]/15 text-[#A855F7] dark:text-[#C4B5FD] border-[#8B5CF6]/30',
  teal: 'bg-teal-500/12 text-teal-700 dark:text-teal-300 border-teal-500/25',
  pink: 'bg-pink-500/12 text-pink-700 dark:text-pink-300 border-pink-500/25',
  amber: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25',
  blue: 'bg-blue-500/12 text-blue-700 dark:text-blue-300 border-blue-500/25',
  green: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  cyan: 'bg-cyan-500/12 text-cyan-700 dark:text-cyan-300 border-cyan-500/25',
  rose: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25',
};

export const GlossyIconBadge: React.FC<{
  color: AccentColor;
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}> = ({ color, size = 'md', children }) => {
  const sizeClass =
    size === 'sm' ? 'w-9 h-9 rounded-lg' : size === 'lg' ? 'w-12 h-12 rounded-xl' : 'w-10 h-10 rounded-xl';

  return (
    <div
      className={`${sizeClass} border flex items-center justify-center shrink-0 ${BADGE_STYLES[color]}`}
      aria-hidden="true"
    >
      {children}
    </div>
  );
};

export const SectionHeaderMotif: React.FC<{
  title: string;
  subtitle?: string;
  eyebrow?: string;
  align?: 'left' | 'center';
  className?: string;
}> = ({ title, subtitle, eyebrow, align = 'left', className = '' }) => {
  const alignClass = align === 'center' ? 'text-center items-center mx-auto' : 'text-left items-start';
  return (
    <div className={`flex flex-col ${alignClass} max-w-2xl ${className}`}>
      {eyebrow && (
        <span className="text-xs font-semibold tracking-wider text-[#7C3AED] dark:text-[#A855F7] mb-3">
          {eyebrow}
        </span>
      )}
      <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-bold tracking-tight text-[#141126] dark:text-[#F8F7FF] leading-[1.24] text-balance">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-sm sm:text-base text-[#5B5370] dark:text-[#A9A3BD] leading-relaxed max-w-xl">
          {subtitle}
        </p>
      )}
    </div>
  );
};

export const BrandLogoMark: React.FC = () => (
  <svg
    viewBox="0 0 32 32"
    className="w-8 h-8 shrink-0"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="brandBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#9568F8" />
        <stop offset="100%" stopColor="#6D28D9" />
      </linearGradient>
    </defs>
    <rect width="32" height="32" rx="9" fill="url(#brandBgGrad)" />
    <rect x="7" y="8" width="8" height="7" rx="2" fill="#F8F7FF" />
    <rect x="17" y="8" width="8" height="7" rx="2" fill="#F8F7FF" fillOpacity="0.45" />
    <rect x="7" y="17" width="8" height="7" rx="2" fill="#F8F7FF" fillOpacity="0.45" />
    <rect x="17" y="17" width="8" height="7" rx="2" fill="#F8F7FF" />
  </svg>
);

export const TbcLogoLink: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <a
    href="https://tbceducation.ge"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="თიბისის განათლება (გაიხსნება ახალ ფანჯარაში)"
    className={`inline-flex items-center justify-center rounded-xl bg-white/95 border border-[#E2DCF0] dark:border-white/20 shadow-sm hover:bg-white hover:border-cyan-400/70 transition-colors shrink-0 ${
      compact ? 'px-2.5 py-1.5' : 'px-3.5 py-2'
    }`}
  >
    <img
      src="/assets/tbc-logo.png"
      alt="თიბისი"
      width={426}
      height={146}
      className={compact ? 'h-5 w-auto object-contain block' : 'h-6 w-auto object-contain block'}
      loading="lazy"
    />
  </a>
);

export const ShieldLockIllustration: React.FC = () => (
  <div className="relative w-36 h-32 select-none pointer-events-none" aria-hidden="true">
    <svg
      viewBox="0 0 180 150"
      className="relative w-full h-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="shieldSurf" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#19152D" stopOpacity="0.92" />
        </linearGradient>
      </defs>
      <path
        d="M90 12L142 32V74C142 106 119 128 90 140C61 128 38 106 38 74V32L90 12Z"
        fill="url(#shieldSurf)"
        stroke="#463868"
        strokeWidth="1.5"
      />
      <path
        d="M77 66V57C77 49.8 82.8 44 90 44C97.2 44 103 49.8 103 57V66"
        stroke="#C4B5FD"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <rect x="69" y="65" width="42" height="34" rx="8" fill="#8B5CF6" />
      <circle cx="90" cy="79" r="3.5" fill="#F8F7FF" />
      <path d="M88.5 81H91.5L92.5 90H87.5L88.5 81Z" fill="#F8F7FF" />
    </svg>
  </div>
);

/* Sophisticated 3D-inspired layered SaaS calendar & productivity composition */
export const HeroCalendarIllustration: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  const weekCols = ['ორშ', 'სამ', 'ოთხ', 'ხუთ', 'პარ'];
  const scheduleBlocks = [
    { col: 0, row: 0, span: 1, title: 'მათემატიკა', meta: '9ბ · 204', cls: 'bg-[#8B5CF6]/22 border-[#8B5CF6]/45 text-[#E9D5FF]' },
    { col: 1, row: 0, span: 2, title: 'ფიზიკის ლაბ.', meta: '10ა · ლაბ. 1', cls: 'bg-blue-500/18 border-blue-400/35 text-blue-100' },
    { col: 2, row: 0, span: 1, title: 'ქართული', meta: '9ბ · 102', cls: 'bg-emerald-500/18 border-emerald-400/35 text-emerald-100' },
    { col: 3, row: 1, span: 1, title: 'ინგლისური', meta: '11ა · 305', cls: 'bg-amber-500/18 border-amber-400/35 text-amber-100' },
    { col: 4, row: 0, span: 1, title: 'ისტორია', meta: '8ა · 110', cls: 'bg-slate-400/15 border-slate-400/30 text-slate-100' },
    { col: 0, row: 2, span: 1, title: 'ქიმია', meta: '10ა · ლაბ. 2', cls: 'bg-cyan-500/18 border-cyan-400/35 text-cyan-100' },
    { col: 2, row: 1, span: 2, title: 'ჩანაცვლება', meta: '11ბ · გ. ბერიძე', cls: 'bg-[#A855F7]/26 border-[#A855F7]/55 text-[#F8F7FF]' },
    { col: 3, row: 2, span: 1, title: 'ბიოლოგია', meta: '9ა · 208', cls: 'bg-emerald-500/18 border-emerald-400/35 text-emerald-100' },
    { col: 4, row: 1, span: 2, title: 'ინფორმატიკა', meta: '10ბ · კაბ. 3', cls: 'bg-[#8B5CF6]/20 border-[#8B5CF6]/40 text-[#E9D5FF]' },
  ];

  return (
    <div className="relative w-full max-w-[560px] mx-auto pt-4 pb-8 px-2 sm:px-4 select-none">
      {/* Controlled radial backlight */}
      <div
        className="pointer-events-none absolute -inset-6 rounded-full opacity-50 dark:opacity-70 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 55% 48%, rgba(139, 92, 246, 0.22) 0%, rgba(168, 85, 247, 0.08) 42%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      {/* Primary tilted SaaS calendar board */}
      <motion.div
        className="relative rounded-2xl bg-[#141126] border border-[#302747] shadow-[0_28px_70px_rgba(4,3,12,0.6)] overflow-hidden"
        style={{
          transformPerspective: 1100,
        }}
        initial={prefersReducedMotion ? undefined : { opacity: 0, y: 18, rotateX: 4, rotateY: -6 }}
        animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0, rotateX: 3, rotateY: -5 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Window Chrome Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#302747] bg-[#19152D]/90">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-[#302747]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#302747]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#302747]" />
            </div>
            <div className="h-3.5 w-px bg-[#302747]" aria-hidden="true" />
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F8F7FF]">
              <Calendar className="w-3.5 h-3.5 text-[#A855F7]" />
              <span>კვირის ცხრილი</span>
            </div>
          </div>
          <span className="text-[11px] font-mono tabular-nums text-[#A9A3BD]">
            09:00 - 15:10
          </span>
        </div>

        {/* Mini Week Grid */}
        <div className="p-3.5 sm:p-4 space-y-2.5">
          <div className="grid grid-cols-5 gap-2">
            {weekCols.map((day, idx) => (
              <div
                key={day}
                className={`text-center py-1.5 rounded-lg text-[11px] font-medium border ${
                  idx === 2
                    ? 'bg-[#8B5CF6]/18 border-[#8B5CF6]/45 text-[#F8F7FF]'
                    : 'bg-[#19152D]/60 border-transparent text-[#A9A3BD]'
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-5 grid-rows-3 gap-2 min-h-[210px] sm:min-h-[235px]">
            {scheduleBlocks.map((b, i) => (
              <motion.div
                key={b.title}
                className={`rounded-lg border p-2 flex flex-col justify-between ${b.cls}`}
                style={{
                  gridColumnStart: b.col + 1,
                  gridRowStart: b.row + 1,
                  gridRowEnd: `span ${b.span}`,
                }}
                initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
                animate={prefersReducedMotion ? undefined : { opacity: 1, scale: 1 }}
                transition={{ delay: 0.18 + i * 0.04, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="text-[10px] sm:text-[11px] font-semibold leading-tight truncate">
                  {b.title}
                </span>
                <span className="text-[9px] sm:text-[10px] opacity-80 font-mono tabular-nums truncate mt-1">
                  {b.meta}
                </span>
              </motion.div>
            ))}
          </div>

          {/* Bottom Summary Bar inside board */}
          <div className="pt-2.5 border-t border-[#302747] flex items-center justify-between text-[11px] text-[#A9A3BD]">
            <span className="inline-flex items-center gap-1.5 text-[#F8F7FF]">
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span>0 კონფლიქტი დაფიქსირდა</span>
            </span>
            <span className="font-mono tabular-nums">35 გაკვ. / კვირა</span>
          </div>
        </div>
      </motion.div>

      {/* Floating UI Element 1: Substitution Approved */}
      <motion.div
        className="hidden sm:flex absolute -top-2 -right-2 lg:-right-6 items-center gap-3 px-3.5 py-2.5 rounded-xl bg-[#19152D] border border-[#302747] shadow-[0_14px_34px_rgba(4,3,12,0.55)]"
        animate={prefersReducedMotion ? undefined : { y: [-3, 3, -3] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="w-8 h-8 rounded-lg bg-[#8B5CF6]/18 border border-[#8B5CF6]/35 flex items-center justify-center text-[#C4B5FD] shrink-0">
          <Bell className="w-4 h-4" />
        </div>
        <div className="leading-tight">
          <div className="text-xs font-semibold text-[#F8F7FF]">ჩანაცვლება დამტკიცდა</div>
          <div className="text-[11px] text-[#A9A3BD] mt-0.5">SMS და Push გაიგზავნა</div>
        </div>
      </motion.div>

      {/* Floating UI Element 2: Workload Balance */}
      <motion.div
        className="hidden sm:flex absolute -bottom-1 -left-2 lg:-left-6 items-center gap-3 px-3.5 py-2.5 rounded-xl bg-[#19152D] border border-[#302747] shadow-[0_14px_34px_rgba(4,3,12,0.55)]"
        animate={prefersReducedMotion ? undefined : { y: [3, -3, 3] }}
        transition={{ duration: 6.8, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
      >
        <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
          <TrendingUp className="w-4 h-4" />
        </div>
        <div className="leading-tight min-w-[140px]">
          <div className="flex items-center justify-between text-[11px] gap-3">
            <span className="font-semibold text-[#F8F7FF]">დატვირთვის ბალანსი</span>
            <span className="font-mono tabular-nums text-emerald-300">94%</span>
          </div>
          <div className="mt-1.5 h-1.5 rounded-full bg-[#0B0A14] overflow-hidden">
            <div className="h-full w-[94%] rounded-full bg-gradient-to-r from-[#8B5CF6] to-emerald-400" />
          </div>
        </div>
      </motion.div>

      {/* Mobile Compact Stats Strip below board */}
      <div className="flex sm:hidden items-center justify-between gap-2 mt-3">
        <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-[#19152D] border border-[#302747]">
          <Clock className="w-3.5 h-3.5 text-[#A855F7] shrink-0" />
          <span className="text-[11px] font-medium text-[#F8F7FF] truncate">მყისიერი განახლება</span>
        </div>
        <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-[#19152D] border border-[#302747]">
          <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="text-[11px] font-medium text-[#F8F7FF] tabular-nums truncate">94% ბალანსი</span>
        </div>
      </div>
    </div>
  );
};

export const LoadingSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="space-y-3 animate-pulse" aria-busy="true" aria-label="იტვირთება...">
    {Array.from({ length: rows }).map((_, i) => (
      <div
        key={i}
        className="h-12 rounded-xl bg-[#E2DCF0]/50 dark:bg-[#19152D] border border-[#E2DCF0] dark:border-[#302747]"
      />
    ))}
  </div>
);

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen smart-canvas-bg flex items-center justify-center p-6">
          <div className="smart-card max-w-md w-full p-8 text-center">
            <h1 className="text-xl font-bold text-[#141126] dark:text-[#F8F7FF] mb-3">
              დაფიქსირდა სისტემური შეცდომა
            </h1>
            <p className="text-sm text-[#5B5370] dark:text-[#A9A3BD] mb-6">
              {this.state.message || 'გთხოვთ განაახლოთ გვერდი.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl smart-btn-primary text-sm font-semibold cursor-pointer"
            >
              გვერდის განახლება
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
