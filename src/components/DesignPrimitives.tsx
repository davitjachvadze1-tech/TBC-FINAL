import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Atom,
  BookOpen,
  BookText,
  Calculator,
  Dumbbell,
  FlaskConical,
  Globe2,
  Landmark,
  Languages,
  Leaf,
  Monitor,
  Music,
  Palette,
  Scale,
} from 'lucide-react';
import { AccentColor } from '../context/AppContext';

const BADGE_STYLES: Record<AccentColor, string> = {
  violet:
    'bg-gradient-to-br from-[#8B5CF6]/30 to-[#A855F7]/15 text-[#6D28D9] dark:text-[#DDD6FE] border-[#8B5CF6]/40 shadow-[0_0_20px_rgba(139,92,246,0.22)]',
  teal:
    'bg-gradient-to-br from-teal-500/25 to-emerald-500/12 text-teal-700 dark:text-teal-300 border-teal-400/35 shadow-[0_0_18px_rgba(20,184,166,0.18)]',
  pink:
    'bg-gradient-to-br from-pink-500/25 to-fuchsia-500/12 text-pink-700 dark:text-pink-300 border-pink-400/35 shadow-[0_0_18px_rgba(236,72,153,0.18)]',
  amber:
    'bg-gradient-to-br from-amber-500/25 to-orange-500/12 text-amber-700 dark:text-amber-300 border-amber-400/35 shadow-[0_0_18px_rgba(245,158,11,0.18)]',
  blue:
    'bg-gradient-to-br from-blue-500/25 to-indigo-500/12 text-blue-700 dark:text-blue-300 border-blue-400/35 shadow-[0_0_18px_rgba(59,130,246,0.18)]',
  green:
    'bg-gradient-to-br from-emerald-500/25 to-teal-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-400/35 shadow-[0_0_18px_rgba(16,185,129,0.18)]',
  cyan:
    'bg-gradient-to-br from-cyan-500/25 to-sky-500/12 text-cyan-700 dark:text-cyan-300 border-cyan-400/35 shadow-[0_0_18px_rgba(6,182,212,0.18)]',
  rose:
    'bg-gradient-to-br from-rose-500/25 to-pink-500/12 text-rose-700 dark:text-rose-300 border-rose-400/35 shadow-[0_0_18px_rgba(244,63,94,0.18)]',
};

export const GlossyIconBadge: React.FC<{
  color: AccentColor;
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}> = ({ color, size = 'md', children }) => {
  const sizeClass =
    size === 'sm'
      ? 'w-9 h-9 rounded-xl'
      : size === 'lg'
        ? 'w-12 h-12 rounded-2xl'
        : 'w-10 h-10 rounded-xl';

  return (
    <div
      className={`${sizeClass} border flex items-center justify-center shrink-0 ${BADGE_STYLES[color]}`}
      aria-hidden="true"
    >
      {children}
    </div>
  );
};

/* Signature KPI Card with soft glowing icon badge & bottom wave sparkline matching reference dashboard */
export const KpiSparkCard: React.FC<{
  icon: React.ReactNode;
  color: 'violet' | 'blue' | 'emerald' | 'amber' | 'rose' | 'cyan';
  value: string | number;
  label: string;
  sublabel?: string;
  badgeText?: string;
  badgeTone?: 'positive' | 'negative' | 'neutral';
  onClick?: () => void;
}> = ({ icon, color, value, label, sublabel, badgeText, badgeTone = 'neutral', onClick }) => {
  const palette = {
    violet: {
      iconBg: 'bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] text-white shadow-[0_6px_18px_rgba(139,92,246,0.45)]',
      stroke: '#A855F7',
      fillStart: 'rgba(168,85,247,0.32)',
      border: 'hover:border-[#8B5CF6]/55',
    },
    blue: {
      iconBg: 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-[0_6px_18px_rgba(59,130,246,0.4)]',
      stroke: '#60A5FA',
      fillStart: 'rgba(59,130,246,0.28)',
      border: 'hover:border-blue-400/50',
    },
    emerald: {
      iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-[0_6px_18px_rgba(16,185,129,0.4)]',
      stroke: '#34D399',
      fillStart: 'rgba(16,185,129,0.28)',
      border: 'hover:border-emerald-400/50',
    },
    amber: {
      iconBg: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-[0_6px_18px_rgba(245,158,11,0.4)]',
      stroke: '#FB923C',
      fillStart: 'rgba(245,158,11,0.28)',
      border: 'hover:border-amber-400/50',
    },
    rose: {
      iconBg: 'bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-[0_6px_18px_rgba(244,63,94,0.4)]',
      stroke: '#FB7185',
      fillStart: 'rgba(244,63,94,0.28)',
      border: 'hover:border-rose-400/50',
    },
    cyan: {
      iconBg: 'bg-gradient-to-br from-cyan-500 to-sky-600 text-white shadow-[0_6px_18px_rgba(6,182,212,0.4)]',
      stroke: '#22D3EE',
      fillStart: 'rgba(6,182,212,0.28)',
      border: 'hover:border-cyan-400/50',
    },
  }[color];

  const gradId = React.useId();
  const badgeClass =
    badgeTone === 'positive'
      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30'
      : badgeTone === 'negative'
        ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30'
        : 'bg-[#8B5CF6]/15 text-[#7C3AED] dark:text-[#C4B5FD] border-[#8B5CF6]/30';

  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`smart-card relative overflow-hidden p-5 pb-7 text-left w-full ${palette.border} ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''
      }`}
    >
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${palette.iconBg}`}>
            {icon}
          </div>
          <div className="min-w-0">
            <div className="text-2xl sm:text-[28px] font-extrabold text-[#140D2A] dark:text-[#F8F7FF] leading-tight tabular-nums">
              {value}
            </div>
            <div className="text-xs font-medium text-[#5B5175] dark:text-[#A89EC4] truncate mt-0.5">
              {label}
            </div>
          </div>
        </div>
        {badgeText && (
          <span
            className={`px-2 py-0.5 rounded-full border text-[11px] font-semibold font-mono tabular-nums shrink-0 ${badgeClass}`}
          >
            {badgeText}
          </span>
        )}
      </div>

      {sublabel && (
        <div className="relative z-10 mt-2.5 text-[11px] text-[#5B5175] dark:text-[#A89EC4]/85 truncate">
          {sublabel}
        </div>
      )}

      {/* Subtle ambient colored bottom wave sparkline */}
      <svg
        viewBox="0 0 240 44"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 left-0 right-0 w-full h-10 opacity-75 dark:opacity-85"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.fillStart} />
            <stop offset="100%" stopColor="rgba(9,7,20,0)" />
          </linearGradient>
        </defs>
        <path
          d="M0 34 C 35 32, 60 18, 95 22 C 135 26, 155 10, 195 16 C 218 20, 232 14, 240 12 L240 44 L0 44 Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M0 34 C 35 32, 60 18, 95 22 C 135 26, 155 10, 195 16 C 218 20, 232 14, 240 12"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="2"
          strokeOpacity="0.8"
        />
      </svg>
    </Wrapper>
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
        <span className="text-xs font-semibold tracking-wide text-[#7C3AED] dark:text-[#C4B5FD] mb-2">
          {eyebrow}
        </span>
      )}
      <h2 className="text-2xl sm:text-3xl lg:text-[36px] font-bold tracking-tight text-[#140D2A] dark:text-[#F8F7FF] leading-[1.24] text-balance">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2.5 text-sm sm:text-base text-[#5B5175] dark:text-[#A89EC4] leading-relaxed max-w-xl">
          {subtitle}
        </p>
      )}
    </div>
  );
};

export const BrandLogoMark: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const dim = size === 'lg' ? 'w-10 h-10' : size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  return (
    <svg
      viewBox="0 0 36 36"
      className={`${dim} shrink-0 drop-shadow-[0_4px_12px_rgba(139,92,246,0.4)]`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="brandBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="11" fill="url(#brandBgGrad)" />
      <rect x="8" y="9" width="9" height="8" rx="2.4" fill="#FFFFFF" />
      <rect x="19" y="9" width="9" height="8" rx="2.4" fill="#FFFFFF" fillOpacity="0.48" />
      <rect x="8" y="19" width="9" height="8" rx="2.4" fill="#FFFFFF" fillOpacity="0.48" />
      <rect x="19" y="19" width="9" height="8" rx="2.4" fill="#FFFFFF" />
    </svg>
  );
};

export const TbcLogoLink: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <a
    href="https://tbceducation.ge"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="თიბისის განათლება (გაიხსნება ახალ ფანჯარაში)"
    className={`inline-flex items-center justify-center rounded-xl bg-white/95 border border-[#E1DAF2] dark:border-white/20 shadow-sm hover:bg-white hover:border-[#A855F7]/70 transition-colors shrink-0 ${
      compact ? 'px-3.5 py-2 sm:px-2.5 sm:py-1.5' : 'px-4 py-2.5 sm:px-3.5 sm:py-2'
    }`}
  >
    <img
      src="/assets/tbc-logo.png"
      alt="თიბისი"
      width={426}
      height={146}
      className={
        compact
          ? 'h-7 sm:h-5 w-auto object-contain block'
          : 'h-7 sm:h-6 w-auto object-contain block'
      }
      loading="lazy"
    />
  </a>
);

export const SmartSplashLoader: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      key="smart-splash"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[100] smart-canvas-bg flex flex-col items-center justify-center p-6 overflow-hidden touch-none select-none overscroll-none"
      role="status"
      aria-live="polite"
      aria-label="ჭკვიანი ცხრილი იტვირთება"
    >
      <div className="pointer-events-none absolute inset-0 smart-canvas-grid opacity-80" aria-hidden="true" />
      <motion.div
        className="pointer-events-none absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(168, 85, 247, 0.42) 0%, rgba(124, 58, 237, 0.18) 45%, transparent 72%)',
        }}
        animate={prefersReducedMotion ? undefined : { scale: [0.92, 1.12, 0.92], opacity: [0.65, 1, 0.65] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col items-center text-center gap-5">
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
          {/* Outer rotating violet orbit ring */}
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-[#8B5CF6]/20 border-t-[#C084FC] border-r-[#8B5CF6]/65"
            animate={prefersReducedMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
            aria-hidden="true"
          />
          {/* Inner counter-rotating subtle ring */}
          <motion.div
            className="absolute inset-2.5 rounded-full border border-[#A855F7]/20 border-b-[#E879F9]/75"
            animate={prefersReducedMotion ? undefined : { rotate: -360 }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'linear' }}
            aria-hidden="true"
          />

          {/* Center animated 4-tile BrandLogoMark */}
          <motion.svg
            viewBox="0 0 36 36"
            className="w-12 h-12 sm:w-14 sm:h-14 drop-shadow-[0_10px_28px_rgba(139,92,246,0.58)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            initial={{ scale: 0.72, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="splashBrandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#C084FC" />
                <stop offset="52%" stopColor="#8B5CF6" />
                <stop offset="100%" stopColor="#5B21B6" />
              </linearGradient>
            </defs>
            <rect width="36" height="36" rx="11" fill="url(#splashBrandGrad)" />
            <motion.rect
              x="8"
              y="9"
              width="9"
              height="8"
              rx="2.4"
              fill="#FFFFFF"
              animate={prefersReducedMotion ? undefined : { opacity: [0.45, 1, 0.45] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: 0 }}
            />
            <motion.rect
              x="19"
              y="9"
              width="9"
              height="8"
              rx="2.4"
              fill="#FFFFFF"
              animate={prefersReducedMotion ? undefined : { opacity: [0.35, 0.95, 0.35] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: 0.25 }}
            />
            <motion.rect
              x="8"
              y="19"
              width="9"
              height="8"
              rx="2.4"
              fill="#FFFFFF"
              animate={prefersReducedMotion ? undefined : { opacity: [0.35, 0.95, 0.35] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: 0.5 }}
            />
            <motion.rect
              x="19"
              y="19"
              width="9"
              height="8"
              rx="2.4"
              fill="#FFFFFF"
              animate={prefersReducedMotion ? undefined : { opacity: [0.45, 1, 0.45] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: 0.75 }}
            />
          </motion.svg>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-1.5"
        >
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight smart-gradient-text">
            ჭკვიანი ცხრილი
          </h1>
          <p className="text-xs sm:text-sm text-[#5B5175] dark:text-[#A89EC4]">
            სასკოლო განრიგის მართვის პლატფორმა
          </p>
        </motion.div>

        {/* Sleek animated progress bar */}
        <div className="w-44 sm:w-52 h-1 rounded-full bg-[#E1DAF2] dark:bg-[#8B5CF6]/20 overflow-hidden">
          <motion.div
            className="h-full w-full rounded-full bg-gradient-to-r from-[#7C3AED] via-[#C084FC] to-[#8B5CF6]"
            initial={{ scaleX: 0, transformOrigin: 'left' }}
            animate={{ scaleX: 1 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
    </motion.div>
  );
};

export const PdfRealLogo: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg
    viewBox="0 0 48 48"
    className={`${className} shrink-0 drop-shadow-[0_6px_14px_rgba(225,29,42,0.32)]`}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M11 4C8.79 4 7 5.79 7 8V40C7 42.21 8.79 44 11 44H37C39.21 44 41 42.21 41 40V15L30 4H11Z"
      fill="#FFFFFF"
    />
    <path d="M30 4L41 15H33C31.34 15 30 13.66 30 12V4Z" fill="#E5E7EB" />
    <path
      d="M23.7 14.5C22.4 14.5 22.1 17.6 23.2 21.1C22.5 23.3 21.2 26 19.7 28.2C16.9 29.1 14 30.8 14 32.3C14 33.4 15.1 33.9 16.2 33.4C17.8 32.7 19.3 30.9 20.5 29C22.5 28.2 24.9 27.6 27.1 27.4C29.1 29.1 31.3 30.1 32.5 29.7C33.6 29.3 33.9 27.8 32.9 27C31.7 26 29.3 26 27.4 26.2C25.9 24.8 24.6 22.8 23.9 20.9C24.7 18.1 25.1 14.5 23.7 14.5Z"
      stroke="#E11D2A"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="4" y="31" width="28" height="11" rx="2.5" fill="#E11D2A" />
    <text
      x="18"
      y="39.3"
      textAnchor="middle"
      fill="#FFFFFF"
      fontSize="8.2"
      fontWeight="800"
      fontFamily="Inter, system-ui, sans-serif"
      letterSpacing="0.5"
    >
      PDF
    </text>
  </svg>
);

export const ExcelRealLogo: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg
    viewBox="0 0 48 48"
    className={`${className} shrink-0 drop-shadow-[0_6px_14px_rgba(16,124,65,0.34)]`}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect x="16" y="6" width="27" height="36" rx="3" fill="#185C37" />
    <path d="M16 9C16 7.34 17.34 6 19 6H30V15H16V9Z" fill="#21A366" />
    <path d="M30 6H40C41.66 6 43 7.34 43 9V15H30V6Z" fill="#33C481" />
    <rect x="16" y="15" width="14" height="9" fill="#107C41" />
    <rect x="30" y="15" width="13" height="9" fill="#21A366" />
    <rect x="16" y="24" width="14" height="9" fill="#185C37" />
    <rect x="30" y="24" width="13" height="9" fill="#107C41" />
    <path d="M16 33H30V42H19C17.34 42 16 40.66 16 39V33Z" fill="#134E2E" />
    <path d="M30 33H43V39C43 40.66 41.66 42 40 42H30V33Z" fill="#185C37" />
    <rect x="16" y="12" width="11" height="24" rx="2" fill="#000000" fillOpacity="0.22" />
    <rect x="5" y="13" width="21" height="22" rx="3" fill="#107C41" />
    <path
      d="M11 18.5H13.7L15.6 22.3L17.5 18.5H20.1L17 24L20.3 29.5H17.6L15.5 25.5L13.4 29.5H10.8L14.1 24L11 18.5Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const GoogleCalendarRealLogo: React.FC<{ className?: string }> = ({
  className = 'w-11 h-11',
}) => (
  <svg
    viewBox="0 0 48 48"
    className={`${className} shrink-0 drop-shadow-[0_6px_14px_rgba(66,133,244,0.3)]`}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect x="12" y="12" width="24" height="24" fill="#FFFFFF" />
    <path d="M36 12H42V36H36V12Z" fill="#FBBC04" />
    <path d="M12 36H36V42H12V36Z" fill="#34A853" />
    <path d="M42 36L36 42V36H42Z" fill="#EA4335" />
    <path d="M6 10C6 7.79 7.79 6 10 6H36V12H12V36H6V10Z" fill="#4285F4" />
    <path d="M36 6H38C40.21 6 42 7.79 42 10V12H36V6Z" fill="#1967D2" />
    <path d="M6 36H12V42H10C7.79 42 6 40.21 6 38V36Z" fill="#188038" />
    <text
      x="24"
      y="30.2"
      textAnchor="middle"
      fill="#1A73E8"
      fontSize="16.5"
      fontWeight="700"
      fontFamily="Inter, system-ui, sans-serif"
      letterSpacing="-0.5"
    >
      31
    </text>
  </svg>
);

export const ShieldLockIllustration: React.FC<{ className?: string }> = ({
  className = 'w-28 h-28 sm:w-32 sm:h-32',
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className={`relative select-none pointer-events-none mx-auto ${className}`} aria-hidden="true">
      <div
        className="absolute inset-1 rounded-full blur-2xl opacity-60"
        style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.68), transparent 72%)' }}
      />
      <svg
        viewBox="0 0 220 210"
        className="relative z-10 w-full h-full overflow-visible drop-shadow-[0_14px_30px_rgba(109,40,217,0.45)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="shieldBodyGrad" x1="56" y1="22" x2="162" y2="168" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="50%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#3B1D8E" />
          </linearGradient>
          <linearGradient id="shieldEdgeGrad" x1="50" y1="18" x2="170" y2="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5D0FE" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>
          <linearGradient id="lockBodyGrad" x1="88" y1="84" x2="132" y2="122" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DDD6FE" />
          </linearGradient>
          <linearGradient id="pedestalBookGrad" x1="65" y1="145" x2="175" y2="195" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#4C1D95" />
          </linearGradient>
          <radialGradient id="shieldOrbitSphere" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#F5D0FE" />
            <stop offset="55%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#3B0764" />
          </radialGradient>
        </defs>

        {/* Back orbital ring */}
        <g transform="rotate(-14 110 112)">
          <path
            d="M 22 112 A 88 28 0 0 1 198 112"
            stroke="#C084FC"
            strokeOpacity="0.6"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>

        {/* Floating glossy book pedestal under the shield */}
        <g transform="translate(0, 6)">
          <path d="M52 162 L112 138 L174 162 L114 186 Z" fill="url(#pedestalBookGrad)" />
          <path d="M52 162 L114 186 L114 196 L52 172 Z" fill="#4C1D95" />
          <path d="M174 162 L114 186 L114 196 L174 172 Z" fill="#DDD6FE" />
          <path d="M170 165 L118 186" stroke="#A78BFA" strokeWidth="1.5" opacity="0.7" />
        </g>

        {/* Floating decorative 3D glass cubes */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [-5, 6, -5], rotate: [-10, 4, -10] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '34px 72px' }}
        >
          <rect x="20" y="58" width="24" height="24" rx="7" fill="#8B5CF6" fillOpacity="0.4" stroke="#DDD6FE" strokeOpacity="0.55" strokeWidth="1.4" />
        </motion.g>
        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [6, -6, 6], rotate: [12, 0, 12] }}
          transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '188px 82px' }}
        >
          <rect x="176" y="70" width="20" height="20" rx="6" fill="#A855F7" fillOpacity="0.38" stroke="#F5D0FE" strokeOpacity="0.55" strokeWidth="1.4" />
        </motion.g>

        {/* Main levitating shield */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path
            d="M110 20L160 40V84C160 118 138 142 110 156C82 142 60 118 60 84V40L110 20Z"
            fill="url(#shieldBodyGrad)"
            stroke="url(#shieldEdgeGrad)"
            strokeWidth="2.5"
          />
          <path
            d="M110 32L149 48V83C149 110 131 130 110 142C89 130 71 110 71 83V48L110 32Z"
            fill="#21133D"
            fillOpacity="0.34"
          />
          {/* Padlock */}
          <path
            d="M95 83V72C95 63.7 101.7 57 110 57C118.3 57 125 63.7 125 72V83"
            stroke="#F5F3FF"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <rect x="86" y="82" width="48" height="38" rx="10" fill="url(#lockBodyGrad)" />
          <circle cx="110" cy="98" r="4.5" fill="#6D28D9" />
          <path d="M107.8 100H112.2L113.4 111H106.6L107.8 100Z" fill="#6D28D9" />
        </motion.g>

        {/* Front orbital ring + orbiting light dot */}
        <g transform="rotate(-14 110 112)">
          <path
            d="M 22 112 A 88 28 0 0 0 198 112"
            stroke="#E879F9"
            strokeOpacity="0.88"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {!prefersReducedMotion && (
            <circle r="4.2" fill="#F5D0FE">
              <animateMotion
                dur="6s"
                repeatCount="indefinite"
                path="M 22 112 A 88 28 0 1 1 198 112 A 88 28 0 1 1 22 112"
              />
            </circle>
          )}
        </g>

        <motion.circle
          cx="182"
          cy="132"
          r="6"
          fill="url(#shieldOrbitSphere)"
          animate={prefersReducedMotion ? undefined : { y: [0, -7, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>
    </div>
  );
};

/* Pure transparent, animated 3D-style Purple Calendar & Ticking Clock Hero Illustration (zero box background) */
export const HeroCalendarIllustration: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative w-full max-w-[280px] sm:max-w-[440px] lg:max-w-[540px] mx-auto aspect-[520/430] flex items-center justify-center select-none pointer-events-none overflow-hidden sm:overflow-visible">
      {/* Soft ambient radial glow behind the illustration (no rectangular edges) */}
      <div
        className="absolute inset-x-4 inset-y-8 rounded-full blur-3xl opacity-50 dark:opacity-75"
        style={{
          background:
            'radial-gradient(circle at 48% 52%, rgba(168, 85, 247, 0.52) 0%, rgba(124, 58, 237, 0.28) 42%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 520 430"
        className="relative z-10 w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="ანიმირებული 3D კალენდრისა და საათის ილუსტრაცია"
      >
        <defs>
          <linearGradient id="calHeaderGrad" x1="120" y1="88" x2="365" y2="165" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B86BFF" />
            <stop offset="52%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>
          <linearGradient id="calFaceGrad" x1="135" y1="135" x2="360" y2="335" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="68%" stopColor="#F1ECFF" />
            <stop offset="100%" stopColor="#DDD2FF" />
          </linearGradient>
          <linearGradient id="calSideGrad" x1="108" y1="105" x2="170" y2="345" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A78BFA" />
            <stop offset="100%" stopColor="#5B21B6" />
          </linearGradient>
          <linearGradient id="ringMetalGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#DDD6FE" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id="tileGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E4DAFF" />
            <stop offset="100%" stopColor="#C9B7FF" />
          </linearGradient>
          <linearGradient id="activeTileGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>
          <linearGradient id="clockOuterGrad" x1="300" y1="190" x2="465" y2="365" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="45%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#4C1D95" />
          </linearGradient>
          <linearGradient id="clockFaceGrad" x1="330" y1="220" x2="440" y2="340" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="75%" stopColor="#EDE9FE" />
            <stop offset="100%" stopColor="#D8CCFF" />
          </linearGradient>
          <linearGradient id="orbitStrokeGrad" x1="25" y1="265" x2="495" y2="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C084FC" stopOpacity="0.15" />
            <stop offset="30%" stopColor="#A855F7" stopOpacity="0.95" />
            <stop offset="70%" stopColor="#E879F9" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.2" />
          </linearGradient>
          <radialGradient id="sphereGrad1" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#E9D5FF" />
            <stop offset="45%" stopColor="#9333EA" />
            <stop offset="100%" stopColor="#3B0764" />
          </radialGradient>
          <radialGradient id="floorGlowGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
          </radialGradient>
          <filter id="softVioletGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="cardDropShadow" x="-20%" y="-20%" width="145%" height="150%">
            <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#4C1D95" floodOpacity="0.45" />
          </filter>
          <filter id="badgeGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#A855F7" floodOpacity="0.58" />
          </filter>
        </defs>

        {/* Ground glow reflection */}
        <ellipse cx="262" cy="368" rx="185" ry="22" fill="url(#floorGlowGrad)" opacity="0.65" />

        {/* Back half of the tilted neon orbital ring */}
        <g transform="rotate(-17 262 222)">
          <path
            d="M 38 222 A 224 72 0 0 1 486 222"
            stroke="url(#orbitStrokeGrad)"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.7"
            filter="url(#softVioletGlow)"
          />
        </g>

        {/* Floating mini glass chip: Graduation Cap (left) */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [-6, 8, -6], rotate: [-12, -7, -12] }}
          transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '78px 156px' }}
        >
          <rect
            x="44"
            y="122"
            width="66"
            height="64"
            rx="18"
            fill="#8B5CF6"
            fillOpacity="0.26"
            stroke="#C4B5FD"
            strokeOpacity="0.58"
            strokeWidth="1.6"
          />
          <path d="M77 139 L101 151 L77 163 L53 151 Z" fill="#FFFFFF" />
          <path d="M62 156 V167 C62 171 92 171 92 167 V156" fill="#DDD6FE" />
          <line x1="99" y1="152" x2="99" y2="168" stroke="#FDE68A" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="99" cy="170" r="2.6" fill="#FDE68A" />
        </motion.g>

        {/* Floating mini glass chip: Clock (right) */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [7, -7, 7], rotate: [10, 14, 10] }}
          transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '446px 190px' }}
        >
          <rect
            x="420"
            y="164"
            width="52"
            height="52"
            rx="14"
            fill="#8B5CF6"
            fillOpacity="0.2"
            stroke="#C4B5FD"
            strokeOpacity="0.48"
            strokeWidth="1.5"
          />
          <circle cx="446" cy="190" r="12" stroke="#EDE9FE" strokeWidth="2" />
          <path d="M446 184 V190 L450.5 193" stroke="#EDE9FE" strokeWidth="2" strokeLinecap="round" />
        </motion.g>

        {/* Floating 3D glossy purple spheres */}
        <motion.circle
          cx="82"
          cy="268"
          r="15"
          fill="url(#sphereGrad1)"
          filter="url(#badgeGlow)"
          animate={prefersReducedMotion ? undefined : { y: [0, -11, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.circle
          cx="64"
          cy="214"
          r="6"
          fill="url(#sphereGrad1)"
          animate={prefersReducedMotion ? undefined : { y: [0, 8, 0] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
        />
        <motion.circle
          cx="472"
          cy="256"
          r="7"
          fill="url(#sphereGrad1)"
          animate={prefersReducedMotion ? undefined : { y: [0, -9, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
        />

        {/* MAIN LEVITATION GROUP: 3D Calendar + Binding Rings + Ticking Analog Clock */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [0, -9, 0] }}
          transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Calendar body angled slightly for dynamic 3D depth */}
          <g transform="rotate(-7.5 235 225)" filter="url(#cardDropShadow)">
            {/* Extruded 3D left/bottom rim */}
            <rect x="118" y="102" width="218" height="222" rx="34" fill="url(#calSideGrad)" />
            {/* Glossy front calendar face */}
            <rect x="131" y="99" width="218" height="220" rx="32" fill="url(#calFaceGrad)" />
            {/* Subtle specular rim highlight */}
            <rect
              x="132"
              y="100"
              width="216"
              height="218"
              rx="31"
              stroke="#FFFFFF"
              strokeOpacity="0.65"
              strokeWidth="1.5"
            />

            {/* Header band */}
            <path
              d="M131 131C131 113.327 145.327 99 163 99H317C334.673 99 349 113.327 349 131V159H131V131Z"
              fill="url(#calHeaderGrad)"
            />
            <path
              d="M148 111C156 104 166 103 185 103H298C313 103 324 106 330 112"
              stroke="#FFFFFF"
              strokeOpacity="0.4"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* Metallic 3D binding rings */}
            <g>
              <ellipse cx="185" cy="116" rx="11" ry="6" fill="#4C1D95" opacity="0.55" />
              <rect x="174" y="68" width="22" height="50" rx="11" fill="url(#ringMetalGrad)" />
              <rect x="179" y="74" width="6" height="36" rx="3" fill="#FFFFFF" opacity="0.72" />
            </g>
            <g>
              <ellipse cx="288" cy="116" rx="11" ry="6" fill="#4C1D95" opacity="0.55" />
              <rect x="277" y="68" width="22" height="50" rx="11" fill="url(#ringMetalGrad)" />
              <rect x="282" y="74" width="6" height="36" rx="3" fill="#FFFFFF" opacity="0.72" />
            </g>

            {/* 4x3 Rounded Day Tiles */}
            {[0, 1, 2].map((row) =>
              [0, 1, 2, 3].map((col) => {
                const x = 152 + col * 46;
                const y = 178 + row * 42;
                const isCheckTile = row === 1 && col === 1;
                const isPulseTile = row === 1 && col === 2;

                if (isCheckTile) {
                  return (
                    <motion.g
                      key={`${row}_${col}`}
                      filter="url(#badgeGlow)"
                      animate={prefersReducedMotion ? undefined : { scale: [1, 1.08, 1] }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                      style={{ transformOrigin: `${x + 19}px ${y + 17}px` }}
                    >
                      <rect x={x - 1} y={y - 1} width="40" height="36" rx="11" fill="url(#activeTileGrad)" />
                      <path
                        d={`M${x + 10} ${y + 17.5} L${x + 16.5} ${y + 23.5} L${x + 28} ${y + 11.5}`}
                        stroke="#FFFFFF"
                        strokeWidth="4.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </motion.g>
                  );
                }

                return (
                  <motion.rect
                    key={`${row}_${col}`}
                    x={x}
                    y={y}
                    width="38"
                    height="34"
                    rx="10"
                    fill={isPulseTile ? '#C4B5FD' : 'url(#tileGrad)'}
                    animate={
                      isPulseTile && !prefersReducedMotion
                        ? { opacity: [0.75, 1, 0.75] }
                        : undefined
                    }
                    transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  />
                );
              }),
            )}
          </g>

          {/* Front half of the neon orbital ring sweeping in front of calendar */}
          <g transform="rotate(-17 262 222)">
            <path
              d="M 38 222 A 224 72 0 0 0 486 222"
              stroke="url(#orbitStrokeGrad)"
              strokeWidth="3.5"
              strokeLinecap="round"
              filter="url(#softVioletGlow)"
            />
            {/* Glowing orbiting spark dot */}
            {!prefersReducedMotion && (
              <circle r="5.5" fill="#F5D0FE" filter="url(#softVioletGlow)">
                <animateMotion
                  dur="7s"
                  repeatCount="indefinite"
                  path="M 38 222 A 224 72 0 1 1 486 222 A 224 72 0 1 1 38 222"
                />
              </circle>
            )}
          </g>

          {/* Floating 3D Checkmark Badge (Top-Right) */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { y: [-5, 6, -5], rotate: [10, 6, 10] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '366px 105px' }}
            filter="url(#badgeGlow)"
          >
            <rect x="328" y="68" width="76" height="72" rx="22" fill="url(#activeTileGrad)" />
            <rect
              x="329"
              y="69"
              width="74"
              height="70"
              rx="21"
              stroke="#F5D0FE"
              strokeOpacity="0.65"
              strokeWidth="2"
            />
            <path
              d="M349 105 L361 116.5 L384 92"
              stroke="#FFFFFF"
              strokeWidth="7.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.g>

          {/* Sparkle rays radiating off the Checkmark badge */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { opacity: [0.45, 1, 0.45], scale: [0.94, 1.08, 0.94] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '412px 66px' }}
            stroke="#DDD6FE"
            strokeWidth="4.5"
            strokeLinecap="round"
          >
            <line x1="406" y1="54" x2="413" y2="38" />
            <line x1="418" y1="68" x2="434" y2="59" />
            <line x1="421" y1="84" x2="437" y2="87" />
          </motion.g>

          {/* 3D Glossy Purple Analog Clock (Bottom-Right) with REAL ticking hands */}
          <g transform="translate(370, 276)" filter="url(#cardDropShadow)">
            {/* Extruded bevel behind clock */}
            <circle cx="-10" cy="4" r="78" fill="#4C1D95" opacity="0.85" />
            <circle cx="0" cy="0" r="78" fill="url(#clockOuterGrad)" />
            <circle cx="0" cy="0" r="77" stroke="#E9D5FF" strokeOpacity="0.45" strokeWidth="1.8" />
            {/* White inner dial */}
            <circle cx="0" cy="0" r="61" fill="url(#clockFaceGrad)" />
            <circle cx="0" cy="0" r="60" stroke="#A78BFA" strokeOpacity="0.35" strokeWidth="2" />

            {/* Clock hour tick marks */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
              const isMajor = deg % 90 === 0;
              return (
                <line
                  key={deg}
                  x1="0"
                  y1={isMajor ? -49 : -51}
                  x2="0"
                  y2={isMajor ? -39 : -44}
                  stroke={isMajor ? '#6D28D9' : '#A78BFA'}
                  strokeWidth={isMajor ? 4.2 : 2.6}
                  strokeLinecap="round"
                  transform={`rotate(${deg})`}
                />
              );
            })}

            {/* Slowly rotating hour hand */}
            <motion.line
              x1="0"
              y1="0"
              x2="0"
              y2="-28"
              stroke="#5B21B6"
              strokeWidth="6.5"
              strokeLinecap="round"
              animate={prefersReducedMotion ? { rotate: 120 } : { rotate: [120, 480] }}
              transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '0px 0px' }}
            />

            {/* Smoothly ticking minute hand */}
            <motion.line
              x1="0"
              y1="0"
              x2="0"
              y2="-38"
              stroke="#7C3AED"
              strokeWidth="5"
              strokeLinecap="round"
              animate={prefersReducedMotion ? { rotate: 42 } : { rotate: [42, 402] }}
              transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '0px 0px' }}
            />

            {/* Center pin */}
            <circle cx="0" cy="0" r="7" fill="#5B21B6" />
            <circle cx="-1.5" cy="-1.5" r="2.5" fill="#DDD6FE" />
          </g>
        </motion.g>
      </svg>
    </div>
  );
};

/* Transparent animated 3D Calendar + Clock + Graduation Cap accent for Admin Welcome Banner */
export const DashboardBannerArt: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative w-full max-w-[180px] sm:max-w-[230px] lg:max-w-[265px] aspect-[300/230] shrink-0 select-none pointer-events-none">
      <div
        className="absolute inset-4 rounded-full blur-2xl opacity-55"
        style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.58), transparent 72%)' }}
        aria-hidden="true"
      />
      <svg
        viewBox="0 0 300 230"
        className="relative z-10 w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="dashCalHead" x1="60" y1="55" x2="215" y2="105" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>
          <linearGradient id="dashCalBody" x1="70" y1="80" x2="215" y2="195" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DDD2FF" />
          </linearGradient>
          <linearGradient id="dashBadgeGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>
          <filter id="dashShadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#4C1D95" floodOpacity="0.45" />
          </filter>
        </defs>

        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [0, -7, 0] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Tilted mini neon orbit */}
          <ellipse
            cx="150"
            cy="128"
            rx="128"
            ry="38"
            transform="rotate(-14 150 128)"
            stroke="#A855F7"
            strokeOpacity="0.6"
            strokeWidth="2.2"
          />

          {/* Calendar card */}
          <g transform="rotate(-6 145 125)" filter="url(#dashShadow)">
            <rect x="64" y="60" width="142" height="132" rx="22" fill="#7C3AED" />
            <rect x="72" y="58" width="142" height="130" rx="21" fill="url(#dashCalBody)" />
            <path d="M72 79C72 67.4 81.4 58 93 58H193C204.6 58 214 67.4 214 79V96H72V79Z" fill="url(#dashCalHead)" />
            <rect x="102" y="42" width="14" height="30" rx="7" fill="#EDE9FE" />
            <rect x="170" y="42" width="14" height="30" rx="7" fill="#EDE9FE" />
            {[0, 1, 2].map((r) =>
              [0, 1, 2, 3].map((c) => {
                const tx = 86 + c * 30;
                const ty = 108 + r * 24;
                const active = r === 1 && c === 2;
                return (
                  <rect
                    key={`${r}_${c}`}
                    x={tx}
                    y={ty}
                    width="24"
                    height="19"
                    rx="6"
                    fill={active ? 'url(#dashBadgeGrad)' : '#DDD2FF'}
                  />
                );
              }),
            )}
          </g>

          {/* Mini Graduation Cap badge (top-right) */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { y: [-4, 5, -4], rotate: [8, 4, 8] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '220px 64px' }}
            filter="url(#dashShadow)"
          >
            <rect x="194" y="38" width="52" height="48" rx="15" fill="url(#dashBadgeGrad)" />
            <path d="M220 49 L238 58 L220 67 L202 58 Z" fill="#FFFFFF" />
            <path d="M209 62 V70 C209 73 231 73 231 70 V62" fill="#EDE9FE" opacity="0.9" />
            <line x1="236" y1="59" x2="236" y2="71" stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" />
          </motion.g>

          {/* Mini ticking clock (bottom-right) */}
          <g transform="translate(220, 152)" filter="url(#dashShadow)">
            <circle cx="-5" cy="2" r="36" fill="#4C1D95" opacity="0.8" />
            <circle cx="0" cy="0" r="36" fill="url(#dashBadgeGrad)" />
            <circle cx="0" cy="0" r="27" fill="#FFFFFF" />
            <motion.line
              x1="0"
              y1="0"
              x2="0"
              y2="-14"
              stroke="#5B21B6"
              strokeWidth="3.2"
              strokeLinecap="round"
              animate={prefersReducedMotion ? { rotate: 110 } : { rotate: [110, 470] }}
              transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '0px 0px' }}
            />
            <motion.line
              x1="0"
              y1="0"
              x2="0"
              y2="-19"
              stroke="#8B5CF6"
              strokeWidth="2.5"
              strokeLinecap="round"
              animate={prefersReducedMotion ? { rotate: 30 } : { rotate: [30, 390] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '0px 0px' }}
            />
            <circle cx="0" cy="0" r="3.5" fill="#5B21B6" />
          </g>

          {/* Floating mini sparkle sphere */}
          <motion.circle
            cx="54"
            cy="158"
            r="9"
            fill="url(#dashBadgeGrad)"
            animate={prefersReducedMotion ? undefined : { y: [0, -8, 0] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.g>
      </svg>
    </div>
  );
};

/* Pure transparent animated 3D stylized student reading a glowing book (NO photo box) */
export const StudentReadingIllustration: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className="relative w-full max-w-[180px] sm:max-w-[215px] lg:max-w-[235px] aspect-[240/215] mx-auto md:mx-0 shrink-0 select-none pointer-events-none"
      aria-hidden="true"
    >
      <div
        className="absolute inset-3 rounded-full blur-2xl opacity-55"
        style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.58), transparent 72%)' }}
      />
      <svg
        viewBox="0 0 240 215"
        className="relative z-10 w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="stuSkin" cx="42%" cy="34%" r="72%">
            <stop offset="0%" stopColor="#FFE1D2" />
            <stop offset="65%" stopColor="#F5BCA2" />
            <stop offset="100%" stopColor="#D9947A" />
          </radialGradient>
          <linearGradient id="stuHair" x1="90" y1="26" x2="155" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4A2E75" />
            <stop offset="60%" stopColor="#261442" />
            <stop offset="100%" stopColor="#140A26" />
          </linearGradient>
          <linearGradient id="stuHoodie" x1="82" y1="98" x2="165" y2="178" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="55%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#4C1D95" />
          </linearGradient>
          <linearGradient id="stuBookCover" x1="66" y1="126" x2="178" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#5B21B6" />
          </linearGradient>
          <linearGradient id="stuPageGlow" x1="120" y1="95" x2="120" y2="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E879F9" stopOpacity="0" />
            <stop offset="100%" stopColor="#E879F9" stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id="stuPageLeft" x1="78" y1="124" x2="124" y2="166" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DDD6FE" />
          </linearGradient>
          <linearGradient id="stuPants" x1="78" y1="168" x2="170" y2="202" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4338CA" />
            <stop offset="100%" stopColor="#1E1B4B" />
          </linearGradient>
          <filter id="stuSoftShadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#3B0764" floodOpacity="0.42" />
          </filter>
        </defs>

        {/* Ground glow ellipse */}
        <ellipse cx="122" cy="198" rx="82" ry="11" fill="#8B5CF6" opacity="0.34" />

        {/* Small stack of books beside student */}
        <g transform="translate(10, 152)" filter="url(#stuSoftShadow)">
          <path d="M4 26 L36 16 L66 26 L34 36 Z" fill="#8B5CF6" />
          <path d="M4 26 L34 36 L34 43 L4 33 Z" fill="#4C1D95" />
          <path d="M66 26 L34 36 L34 43 L66 33 Z" fill="#DDD6FE" />
          <path d="M8 15 L36 6 L62 15 L34 24 Z" fill="#A855F7" />
          <path d="M8 15 L34 24 L34 30 L8 21 Z" fill="#5B21B6" />
          <path d="M62 15 L34 24 L34 30 L62 21 Z" fill="#EDE9FE" />
        </g>

        {/* Subtle floating ambient orbs beside the student */}
        <motion.circle
          cx="182"
          cy="128"
          r="5"
          fill="#C084FC"
          animate={prefersReducedMotion ? undefined : { y: [0, -8, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.circle
          cx="68"
          cy="122"
          r="4"
          fill="#A855F7"
          animate={prefersReducedMotion ? undefined : { y: [0, 7, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
        />

        {/* Character sitting cross-legged with gentle breathing motion */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          filter="url(#stuSoftShadow)"
        >
          {/* Crossed legs */}
          <ellipse cx="96" cy="186" rx="28" ry="12" transform="rotate(-8 96 186)" fill="url(#stuPants)" />
          <ellipse cx="148" cy="186" rx="28" ry="12" transform="rotate(8 148 186)" fill="url(#stuPants)" />
          <ellipse cx="122" cy="190" rx="18" ry="8" fill="#1E1B4B" />

          {/* Hoodie torso */}
          <path
            d="M90 118 C90 104 102 98 122 98 C142 98 154 104 154 118 L160 176 H84 Z"
            fill="url(#stuHoodie)"
          />
          {/* Hoodie neckline & collar highlight */}
          <path d="M104 102 Q122 114 140 102" stroke="#DDD6FE" strokeOpacity="0.65" strokeWidth="4" strokeLinecap="round" />
          {/* Arms reaching forward to hold the book */}
          <path
            d="M91 114 Q72 134 86 154"
            stroke="#8B5CF6"
            strokeWidth="17"
            strokeLinecap="round"
          />
          <path
            d="M153 114 Q172 134 158 154"
            stroke="#7C3AED"
            strokeWidth="17"
            strokeLinecap="round"
          />

          {/* Soft glow rising off open book onto face */}
          <path d="M84 146 L122 90 L160 146 Z" fill="url(#stuPageGlow)" />

          {/* Head with subtle reading bob */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { rotate: [-1.5, 2, -1.5] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '122px 98px' }}
          >
            {/* Neck */}
            <rect x="114" y="88" width="16" height="16" rx="6" fill="#E6A48B" />
            {/* Ears */}
            <circle cx="91" cy="68" r="7" fill="#F5BCA2" />
            <circle cx="153" cy="68" r="7" fill="#E9A88F" />
            {/* Face */}
            <circle cx="122" cy="66" r="30" fill="url(#stuSkin)" />
            {/* Rosy cheeks */}
            <ellipse cx="105" cy="73" rx="5.5" ry="3.2" fill="#F472B6" opacity="0.28" />
            <ellipse cx="139" cy="73" rx="5.5" ry="3.2" fill="#F472B6" opacity="0.28" />
            {/* Friendly eyes looking slightly down toward the book */}
            <ellipse cx="111" cy="68" rx="3.4" ry="4.1" fill="#21133D" />
            <ellipse cx="133" cy="68" rx="3.4" ry="4.1" fill="#21133D" />
            <circle cx="112" cy="66.6" r="1.2" fill="#FFFFFF" />
            <circle cx="134" cy="66.6" r="1.2" fill="#FFFFFF" />
            {/* Eyebrows */}
            <path d="M105 60 Q111 57 117 60" stroke="#3B1D8E" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M127 60 Q133 57 139 60" stroke="#3B1D8E" strokeWidth="2.2" strokeLinecap="round" />
            {/* Happy gentle smile */}
            <path d="M115 78 Q122 84 129 78" stroke="#9F4E56" strokeWidth="2.4" strokeLinecap="round" />
            {/* Stylized wavy purple-dark hair */}
            <path
              d="M90 66 C87 40 105 26 125 27 C145 28 159 42 155 66 C151 54 143 45 129 45 C118 45 113 51 103 48 C96 46 93 56 90 66 Z"
              fill="url(#stuHair)"
            />
            <path d="M106 34 Q122 29 138 35" stroke="#A78BFA" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
          </motion.g>

          {/* Open Glowing Book held in hands */}
          <g>
            {/* Outer cover */}
            <path d="M74 142 L122 132 L170 142 L162 174 L122 164 L82 174 Z" fill="url(#stuBookCover)" />
            {/* Left crisp page */}
            <path d="M79 137 Q101 129 122 139 V166 Q102 157 83 165 Z" fill="url(#stuPageLeft)" />
            {/* Right crisp page */}
            <path d="M165 137 Q143 129 122 139 V166 Q142 157 161 165 Z" fill="url(#stuPageLeft)" />
            {/* Spine crease */}
            <line x1="122" y1="139" x2="122" y2="166" stroke="#8B5CF6" strokeWidth="2" opacity="0.65" />
            {/* Subtle page text lines */}
            <path d="M90 145 L114 141 M90 151 L114 147 M91 157 L110 154" stroke="#8B5CF6" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
            <path d="M154 145 L130 141 M154 151 L130 147 M153 157 L134 154" stroke="#8B5CF6" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
            {/* Cute hands gripping book edges */}
            <circle cx="80" cy="154" r="6.5" fill="#F5BCA2" />
            <circle cx="164" cy="154" r="6.5" fill="#E9A88F" />
          </g>
        </motion.g>
      </svg>
    </div>
  );
};

/* Pure transparent animated 3D Stacked Books + Graduation Cap (matches reference Courses & Teacher motifs) */
export const BooksCapIllustration: React.FC<{ className?: string }> = ({ className = '' }) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className={`relative w-full max-w-[165px] sm:max-w-[195px] aspect-[210/180] shrink-0 select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <div
        className="absolute inset-4 rounded-full blur-2xl opacity-55"
        style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.58), transparent 72%)' }}
      />
      <svg
        viewBox="0 0 210 180"
        className="relative z-10 w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="bkTopGrad" x1="35" y1="90" x2="175" y2="155" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>
          <linearGradient id="bkMidGrad" x1="45" y1="68" x2="165" y2="128" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#4C1D95" />
          </linearGradient>
          <linearGradient id="capGrad" x1="55" y1="22" x2="155" y2="85" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#4C1D95" />
          </linearGradient>
          <filter id="bkShadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#3B0764" floodOpacity="0.45" />
          </filter>
        </defs>

        <ellipse cx="105" cy="162" rx="74" ry="12" fill="#8B5CF6" opacity="0.34" />

        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
          filter="url(#bkShadow)"
        >
          {/* Bottom book */}
          <path d="M26 122 L106 96 L186 122 L106 148 Z" fill="url(#bkTopGrad)" />
          <path d="M26 122 L106 148 L106 162 L26 136 Z" fill="#4C1D95" />
          <path d="M186 122 L106 148 L106 162 L186 136 Z" fill="#EDE9FE" />
          <path d="M180 128 L110 152" stroke="#A78BFA" strokeWidth="1.6" />

          {/* Middle book */}
          <path d="M36 99 L106 76 L176 99 L106 122 Z" fill="url(#bkMidGrad)" />
          <path d="M36 99 L106 122 L106 135 L36 112 Z" fill="#DDD6FE" />
          <path d="M176 99 L106 122 L106 135 L176 112 Z" fill="#5B21B6" />
          <path d="M42 105 L102 125" stroke="#A78BFA" strokeWidth="1.6" />

          {/* Top Graduation Cap */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { rotate: [-2, 2.5, -2], y: [-1, -4, -1] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '106px 66px' }}
          >
            {/* Cap base */}
            <path d="M74 62 V80 C74 89 138 89 138 80 V62 Z" fill="#5B21B6" />
            {/* Cap mortarboard diamond */}
            <path d="M106 24 L172 52 L106 80 L40 52 Z" fill="url(#capGrad)" stroke="#F5D0FE" strokeOpacity="0.45" strokeWidth="1.5" />
            {/* Top button */}
            <circle cx="106" cy="52" r="4.5" fill="#FDE68A" />
            {/* Golden tassel */}
            <path d="M106 52 L152 60 L156 88" stroke="#FDE68A" strokeWidth="3" strokeLinecap="round" fill="none" />
            <circle cx="156" cy="91" r="4.2" fill="#F59E0B" />
          </motion.g>
        </motion.g>

        {/* Floating ambient sphere */}
        <motion.circle
          cx="28"
          cy="64"
          r="6"
          fill="#A855F7"
          animate={prefersReducedMotion ? undefined : { y: [0, -7, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>
    </div>
  );
};

/* Pure transparent animated 3D Bullseye Target + Arrow (matches reference Capabilities section) */
export const TargetArrowIllustration: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className="relative w-full max-w-[160px] sm:max-w-[195px] aspect-[210/180] shrink-0 select-none pointer-events-none"
      aria-hidden="true"
    >
      <div
        className="absolute inset-4 rounded-full blur-2xl opacity-55"
        style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.6), transparent 72%)' }}
      />
      <svg
        viewBox="0 0 210 180"
        className="relative z-10 w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="tgtOuter" x1="40" y1="30" x2="155" y2="150" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#5B21B6" />
          </linearGradient>
          <linearGradient id="tgtArrowGrad" x1="110" y1="90" x2="185" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DDD6FE" />
          </linearGradient>
          <filter id="tgtShadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#4C1D95" floodOpacity="0.48" />
          </filter>
        </defs>

        {/* Orbiting sphere */}
        <motion.circle
          cx="32"
          cy="52"
          r="8"
          fill="#A855F7"
          animate={prefersReducedMotion ? undefined : { y: [0, -10, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Target body slightly angled for 3D depth */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
          filter="url(#tgtShadow)"
        >
          <ellipse cx="92" cy="96" rx="58" ry="64" transform="rotate(-14 92 96)" fill="#4C1D95" />
          <ellipse cx="102" cy="92" rx="58" ry="64" transform="rotate(-14 102 92)" fill="url(#tgtOuter)" />
          <ellipse cx="102" cy="92" rx="44" ry="49" transform="rotate(-14 102 92)" fill="#F5F3FF" />
          <ellipse cx="102" cy="92" rx="30" ry="34" transform="rotate(-14 102 92)" fill="#8B5CF6" />
          <ellipse cx="102" cy="92" rx="16" ry="18" transform="rotate(-14 102 92)" fill="#FFFFFF" />
          <ellipse cx="102" cy="92" rx="7.5" ry="8.5" transform="rotate(-14 102 92)" fill="#6D28D9" />

          {/* Arrow gently pulsing into center */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { x: [0, 3, 0], y: [0, -3, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <line x1="103" y1="92" x2="176" y2="28" stroke="url(#tgtArrowGrad)" strokeWidth="6" strokeLinecap="round" />
            <path d="M162 24 L182 22 L176 42 L166 36 Z" fill="#C084FC" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1.2" />
            <path d="M151 34 L171 32 L165 52 L155 46 Z" fill="#8B5CF6" opacity="0.9" />
          </motion.g>
        </motion.g>

      </svg>
    </div>
  );
};

/* Pure transparent animated 3D Purple Laptop displaying mini timetable + floating cap/chart/bulb chips */
export const LaptopTimetableIllustration: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className="relative w-full max-w-[270px] sm:max-w-[330px] aspect-[340/240] mx-auto shrink-0 select-none pointer-events-none"
      aria-hidden="true"
    >
      <div
        className="absolute inset-4 rounded-full blur-3xl opacity-60"
        style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.62), transparent 72%)' }}
      />
      <svg
        viewBox="0 0 340 240"
        className="relative z-10 w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="lapLidGrad" x1="65" y1="44" x2="245" y2="162" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#4C1D95" />
          </linearGradient>
          <linearGradient id="lapScreenGrad" x1="78" y1="54" x2="232" y2="152" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2E1065" />
            <stop offset="100%" stopColor="#0F0924" />
          </linearGradient>
          <linearGradient id="lapBaseGrad" x1="45" y1="158" x2="265" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DDD6FE" />
            <stop offset="55%" stopColor="#A78BFA" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>
          <filter id="lapShadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#3B0764" floodOpacity="0.52" />
          </filter>
        </defs>

        <ellipse cx="168" cy="212" rx="126" ry="15" fill="#8B5CF6" opacity="0.38" />

        {/* Main floating laptop */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [0, -7, 0] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
          filter="url(#lapShadow)"
        >
          {/* Laptop screen lid */}
          <rect x="74" y="48" width="174" height="114" rx="14" fill="url(#lapLidGrad)" stroke="#F5D0FE" strokeOpacity="0.45" strokeWidth="1.6" />
          <rect x="82" y="56" width="158" height="98" rx="9" fill="url(#lapScreenGrad)" />
          {/* Screen camera dot */}
          <circle cx="161" cy="52.5" r="1.8" fill="#DDD6FE" opacity="0.7" />

          {/* Mini timetable UI bars inside screen */}
          <rect x="92" y="65" width="138" height="12" rx="4" fill="#8B5CF6" fillOpacity="0.3" />
          {[0, 1, 2, 3].map((col) =>
            [0, 1, 2].map((row) => {
              const bx = 94 + col * 34;
              const by = 84 + row * 21;
              const lit = (row === 0 && col === 1) || (row === 1 && col === 2) || (row === 2 && col === 0);
              return (
                <motion.rect
                  key={`${row}_${col}`}
                  x={bx}
                  y={by}
                  width="29"
                  height="16"
                  rx="4.5"
                  fill={lit ? '#A855F7' : '#8B5CF6'}
                  fillOpacity={lit ? 0.92 : 0.28}
                  animate={
                    lit && !prefersReducedMotion
                      ? { fillOpacity: [0.65, 1, 0.65] }
                      : undefined
                  }
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: col * 0.35 }}
                />
              );
            }),
          )}

          {/* Laptop keyboard base */}
          <path d="M52 162 H270 L286 192 C288 197 284 202 278 202 H44 C38 202 34 197 36 192 Z" fill="url(#lapBaseGrad)" />
          <path d="M74 170 H248 L256 186 H66 Z" fill="#3B1D8E" fillOpacity="0.32" />
          <rect x="138" y="190" width="46" height="6" rx="3" fill="#4C1D95" fillOpacity="0.45" />
        </motion.g>

        {/* Floating mini chip: Graduation Cap (top-left) */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [-5, 6, -5], rotate: [-10, -4, -10] }}
          transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '48px 72px' }}
          filter="url(#lapShadow)"
        >
          <rect x="24" y="48" width="48" height="46" rx="14" fill="#8B5CF6" fillOpacity="0.38" stroke="#E9D5FF" strokeOpacity="0.6" strokeWidth="1.4" />
          <path d="M48 60 L65 68 L48 76 L31 68 Z" fill="#FFFFFF" />
          <path d="M38 72 V79 C38 82 58 82 58 79 V72" fill="#DDD6FE" />
        </motion.g>

        {/* Floating mini chip: Rising Bar Chart (top-right) */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [6, -6, 6], rotate: [8, 12, 8] }}
          transition={{ duration: 4.9, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '286px 76px' }}
          filter="url(#lapShadow)"
        >
          <rect x="262" y="52" width="48" height="46" rx="14" fill="#6D28D9" fillOpacity="0.42" stroke="#E9D5FF" strokeOpacity="0.6" strokeWidth="1.4" />
          <rect x="274" y="76" width="6" height="12" rx="2" fill="#C4B5FD" />
          <rect x="283" y="70" width="6" height="18" rx="2" fill="#E879F9" />
          <rect x="292" y="62" width="6" height="26" rx="2" fill="#FFFFFF" />
        </motion.g>

        {/* Floating mini chip: Glowing Idea Bulb (right-bottom) */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [-4, 7, -4] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          style={{ transformOrigin: '296px 146px' }}
          filter="url(#lapShadow)"
        >
          <circle cx="296" cy="144" r="20" fill="#A855F7" fillOpacity="0.34" stroke="#F5D0FE" strokeOpacity="0.65" strokeWidth="1.4" />
          <circle cx="296" cy="141" r="8.5" fill="#FDE68A" />
          <rect x="292" y="149" width="8" height="5" rx="2" fill="#DDD6FE" />
        </motion.g>

        <motion.circle
          cx="28"
          cy="148"
          r="7"
          fill="#C084FC"
          animate={prefersReducedMotion ? undefined : { y: [0, -8, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>
    </div>
  );
};

/* Pure transparent animated interlocking 3D Purple Gears (matches reference Settings headers) */
export const AnimatedGearsIllustration: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className="relative w-full max-w-[140px] sm:max-w-[165px] aspect-[180/140] shrink-0 select-none pointer-events-none"
      aria-hidden="true"
    >
      <div
        className="absolute inset-4 rounded-full blur-2xl opacity-55"
        style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.58), transparent 72%)' }}
      />
      <svg
        viewBox="0 0 180 140"
        className="relative z-10 w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="gearGrad1" x1="20" y1="20" x2="120" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#5B21B6" />
          </linearGradient>
          <linearGradient id="gearGrad2" x1="100" y1="10" x2="170" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E879F9" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <filter id="gearShadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#3B0764" floodOpacity="0.48" />
          </filter>
        </defs>

        {/* Larger Gear */}
        <g transform="translate(66, 78)" filter="url(#gearShadow)">
          <motion.g
            animate={prefersReducedMotion ? undefined : { rotate: [0, 360] }}
            transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
          >
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <rect
                key={deg}
                x="-8"
                y="-45"
                width="16"
                height="16"
                rx="4"
                fill="url(#gearGrad1)"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="34" fill="url(#gearGrad1)" stroke="#F5D0FE" strokeOpacity="0.45" strokeWidth="1.8" />
            <circle cx="0" cy="0" r="14" fill="#130D25" stroke="#C4B5FD" strokeWidth="3" />
          </motion.g>
        </g>

        {/* Smaller interlocking Gear */}
        <g transform="translate(132, 46)" filter="url(#gearShadow)">
          <motion.g
            animate={prefersReducedMotion ? undefined : { rotate: [360, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
          >
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <rect
                key={deg}
                x="-6"
                y="-31"
                width="12"
                height="12"
                rx="3.5"
                fill="url(#gearGrad2)"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="23" fill="url(#gearGrad2)" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1.6" />
            <circle cx="0" cy="0" r="9" fill="#130D25" stroke="#F5D0FE" strokeWidth="2.5" />
          </motion.g>
        </g>
      </svg>
    </div>
  );
};

/* Animated 3D mini icons for the 4 Workflow Step cards (zero AI stars, transparent background) */
export const WorkflowStepIcon: React.FC<{ variant: 'absence' | 'match' | 'approve' | 'balance' }> = ({
  variant,
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (variant === 'absence') {
    return (
      <div className="relative w-14 h-14 shrink-0 select-none pointer-events-none" aria-hidden="true">
        <div
          className="absolute inset-0 rounded-2xl blur-xl opacity-50"
          style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.65), transparent 72%)' }}
        />
        <svg viewBox="0 0 64 64" className="relative z-10 w-full h-full overflow-visible" fill="none">
          <defs>
            <linearGradient id="wfAbsHead" x1="10" y1="12" x2="48" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#6D28D9" />
            </linearGradient>
            <linearGradient id="wfAbsBody" x1="12" y1="16" x2="50" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#DDD6FE" />
            </linearGradient>
          </defs>
          <rect x="8" y="14" width="42" height="42" rx="11" fill="#5B21B6" opacity="0.55" />
          <rect x="11" y="12" width="42" height="42" rx="11" fill="url(#wfAbsBody)" />
          <path d="M11 23C11 16.9 15.9 12 22 12H42C48.1 12 53 16.9 53 23V27H11V23Z" fill="url(#wfAbsHead)" />
          <rect x="20" y="7" width="5.5" height="11" rx="2.75" fill="#EDE9FE" />
          <rect x="38.5" y="7" width="5.5" height="11" rx="2.75" fill="#EDE9FE" />
          <rect x="19" y="34" width="10" height="8" rx="2.5" fill="#C4B5FD" />
          <rect x="34" y="34" width="10" height="8" rx="2.5" fill="#8B5CF6" />
          {/* Animated pencil marking date */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { x: [0, -3, 0], y: [0, 3, 0], rotate: [0, -6, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '48px 34px' }}
          >
            <path d="M40 42 L53 26 L58 30 L45 46 L39 48 Z" fill="#A855F7" stroke="#FFFFFF" strokeWidth="1.2" />
            <path d="M51 28 L56 32" stroke="#FDE68A" strokeWidth="2.5" />
          </motion.g>
        </svg>
      </div>
    );
  }

  if (variant === 'match') {
    return (
      <div className="relative w-14 h-14 shrink-0 select-none pointer-events-none" aria-hidden="true">
        <div
          className="absolute inset-0 rounded-2xl blur-xl opacity-50"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.65), transparent 72%)' }}
        />
        <svg viewBox="0 0 64 64" className="relative z-10 w-full h-full overflow-visible" fill="none">
          <defs>
            <linearGradient id="wfMatchCard" x1="8" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
          </defs>
          <rect x="9" y="14" width="38" height="38" rx="11" fill="url(#wfMatchCard)" opacity="0.28" stroke="#60A5FA" strokeOpacity="0.55" strokeWidth="1.5" />
          <circle cx="22" cy="27" r="5" fill="#93C5FD" />
          <path d="M14 40 C14 35.5 18 33.5 22 33.5 C26 33.5 30 35.5 30 40" fill="#BFDBFE" />
          <rect x="33" y="23" width="9" height="4" rx="2" fill="#93C5FD" opacity="0.7" />
          <rect x="33" y="31" width="9" height="4" rx="2" fill="#60A5FA" opacity="0.85" />
          {/* Orbiting magnifying glass */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { x: [-2, 4, -2], y: [-2, 3, -2] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="40" cy="36" r="11" fill="#1D4ED8" fillOpacity="0.45" stroke="#FFFFFF" strokeWidth="3.2" />
            <line x1="48" y1="44" x2="56" y2="52" stroke="#93C5FD" strokeWidth="5" strokeLinecap="round" />
            <circle cx="37" cy="33" r="3" fill="#FFFFFF" opacity="0.65" />
          </motion.g>
        </svg>
      </div>
    );
  }

  if (variant === 'approve') {
    return (
      <div className="relative w-14 h-14 shrink-0 select-none pointer-events-none" aria-hidden="true">
        <div
          className="absolute inset-0 rounded-2xl blur-xl opacity-50"
          style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.65), transparent 72%)' }}
        />
        <svg viewBox="0 0 64 64" className="relative z-10 w-full h-full overflow-visible" fill="none">
          <defs>
            <linearGradient id="wfAppGrad" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>
          <motion.circle
            cx="32"
            cy="32"
            r="24"
            stroke="#34D399"
            strokeWidth="2"
            strokeOpacity="0.5"
            animate={prefersReducedMotion ? undefined : { scale: [0.92, 1.12, 0.92], opacity: [0.6, 0.12, 0.6] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '32px 32px' }}
          />
          <motion.g
            animate={prefersReducedMotion ? undefined : { scale: [1, 1.05, 1] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '32px 32px' }}
          >
            <circle cx="32" cy="34" r="20" fill="#065F46" opacity="0.55" />
            <circle cx="32" cy="32" r="20" fill="url(#wfAppGrad)" stroke="#A7F3D0" strokeOpacity="0.6" strokeWidth="1.6" />
            <path d="M23 32.5 L29.5 39 L42 25.5" stroke="#FFFFFF" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
        </svg>
      </div>
    );
  }

  return (
    <div className="relative w-14 h-14 shrink-0 select-none pointer-events-none" aria-hidden="true">
      <div
        className="absolute inset-0 rounded-2xl blur-xl opacity-50"
        style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.62), transparent 72%)' }}
      />
      <svg viewBox="0 0 64 64" className="relative z-10 w-full h-full overflow-visible" fill="none">
        <defs>
          <linearGradient id="wfBalGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FCD34D" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <rect x="8" y="10" width="48" height="44" rx="12" fill="#F59E0B" fillOpacity="0.18" stroke="#FBBF24" strokeOpacity="0.48" strokeWidth="1.4" />
        {[
          { x: 16, h1: 16, h2: 26, delay: 0 },
          { x: 28, h1: 28, h2: 18, delay: 0.35 },
          { x: 40, h1: 20, h2: 30, delay: 0.7 },
        ].map((bar) => (
          <motion.rect
            key={bar.x}
            x={bar.x}
            width="8"
            rx="4"
            fill="url(#wfBalGrad)"
            animate={
              prefersReducedMotion
                ? { y: 46 - bar.h1, height: bar.h1 }
                : { y: [46 - bar.h1, 46 - bar.h2, 46 - bar.h1], height: [bar.h1, bar.h2, bar.h1] }
            }
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: bar.delay }}
          />
        ))}
      </svg>
    </div>
  );
};

/* Animated 3D mini illustrations for the 3 Role Portal cards (Admin, Teacher, Student & Parent) */
export const RolePortalIcon: React.FC<{ role: 'admin' | 'teacher' | 'student_parent' }> = ({ role }) => {
  const prefersReducedMotion = useReducedMotion();

  if (role === 'admin') {
    return (
      <div className="relative w-16 h-16 shrink-0 select-none pointer-events-none" aria-hidden="true">
        <div
          className="absolute inset-0 rounded-full blur-xl opacity-55"
          style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.68), transparent 72%)' }}
        />
        <svg viewBox="0 0 72 72" className="relative z-10 w-full h-full overflow-visible" fill="none">
          <defs>
            <linearGradient id="rpAdmShield" x1="14" y1="8" x2="58" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C084FC" />
              <stop offset="55%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#3B1D8E" />
            </linearGradient>
          </defs>
          <motion.g
            animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M36 8 L60 18 V36 C60 51 49 61 36 66 C23 61 12 51 12 36 V18 L36 8 Z"
              fill="url(#rpAdmShield)"
              stroke="#E9D5FF"
              strokeOpacity="0.6"
              strokeWidth="1.8"
            />
            <rect x="24" y="34" width="6" height="14" rx="2.5" fill="#DDD6FE" />
            <rect x="33" y="27" width="6" height="21" rx="2.5" fill="#FFFFFF" />
            <rect x="42" y="38" width="6" height="10" rx="2.5" fill="#C4B5FD" />
          </motion.g>
        </svg>
      </div>
    );
  }

  if (role === 'teacher') {
    return (
      <div className="relative w-16 h-16 shrink-0 select-none pointer-events-none" aria-hidden="true">
        <div
          className="absolute inset-0 rounded-full blur-xl opacity-55"
          style={{ background: 'radial-gradient(circle, rgba(20,184,166,0.62), transparent 72%)' }}
        />
        <svg viewBox="0 0 72 72" className="relative z-10 w-full h-full overflow-visible" fill="none">
          <defs>
            <linearGradient id="rpTeaBoard" x1="12" y1="22" x2="60" y2="62" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2DD4BF" />
              <stop offset="100%" stopColor="#0F766E" />
            </linearGradient>
            <linearGradient id="rpTeaCap" x1="16" y1="8" x2="58" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#5EEAD4" />
              <stop offset="100%" stopColor="#0D9488" />
            </linearGradient>
          </defs>
          {/* Planner board base */}
          <rect x="12" y="32" width="48" height="30" rx="9" fill="url(#rpTeaBoard)" fillOpacity="0.34" stroke="#5EEAD4" strokeOpacity="0.55" strokeWidth="1.5" />
          <rect x="20" y="42" width="18" height="4.5" rx="2.2" fill="#CCFBF1" />
          <rect x="20" y="50" width="28" height="4.5" rx="2.2" fill="#5EEAD4" opacity="0.7" />
          {/* Floating graduation cap */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { y: [0, -5, 0], rotate: [-3, 3, -3] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '36px 24px' }}
          >
            <path d="M21 26 V34 C21 38 51 38 51 34 V26 Z" fill="#0F766E" />
            <path d="M36 9 L64 21 L36 33 L8 21 Z" fill="url(#rpTeaCap)" stroke="#CCFBF1" strokeOpacity="0.65" strokeWidth="1.4" />
            <circle cx="36" cy="21" r="2.6" fill="#FDE68A" />
            <path d="M36 21 L54 25 L56 38" stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <circle cx="56" cy="40" r="2.6" fill="#F59E0B" />
          </motion.g>
        </svg>
      </div>
    );
  }

  return (
    <div className="relative w-16 h-16 shrink-0 select-none pointer-events-none" aria-hidden="true">
      <div
        className="absolute inset-0 rounded-full blur-xl opacity-55"
        style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.62), transparent 72%)' }}
      />
      <svg viewBox="0 0 72 72" className="relative z-10 w-full h-full overflow-visible" fill="none">
        <defs>
          <linearGradient id="rpStuBook" x1="10" y1="22" x2="62" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FCD34D" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [0, -4, 0], rotate: [-1.5, 1.5, -1.5] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '36px 40px' }}
        >
          {/* Open warm book */}
          <path d="M8 26 L36 18 L64 26 L58 58 L36 52 L14 58 Z" fill="url(#rpStuBook)" />
          <path d="M13 24 Q24 19 36 26 V50 Q25 44 15 49 Z" fill="#FFFBEB" />
          <path d="M59 24 Q48 19 36 26 V50 Q47 44 57 49 Z" fill="#FEF3C7" />
          <line x1="36" y1="26" x2="36" y2="50" stroke="#D97706" strokeWidth="2" />
          <path d="M19 32 L30 30 M19 38 L30 36 M42 30 L53 32 M42 36 L53 38" stroke="#F59E0B" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />
          {/* Gentle bookmark ribbon */}
          <motion.path
            d="M44 16 V32 L48 28 L52 32 V16 Z"
            fill="#A855F7"
            animate={prefersReducedMotion ? undefined : { y: [0, 3, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.g>
      </svg>
    </div>
  );
};

/* Friendly calm animated resting calendar for empty school days in StudentPortal */
export const RestDayIllustration: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative w-24 h-20 mx-auto mb-3 select-none pointer-events-none" aria-hidden="true">
      <div
        className="absolute inset-2 rounded-full blur-xl opacity-45"
        style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.55), transparent 72%)' }}
      />
      <svg viewBox="0 0 96 80" className="relative z-10 w-full h-full overflow-visible" fill="none">
        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <rect x="20" y="16" width="56" height="52" rx="14" fill="#21133D" stroke="#8B5CF6" strokeOpacity="0.55" strokeWidth="2" />
          <path d="M20 30C20 22.3 26.3 16 34 16H62C69.7 16 76 22.3 76 30V33H20V30Z" fill="#7C3AED" />
          <rect x="32" y="10" width="7" height="14" rx="3.5" fill="#DDD6FE" />
          <rect x="57" y="10" width="7" height="14" rx="3.5" fill="#DDD6FE" />
          {/* Friendly resting face */}
          <path d="M35 47 Q39 43 43 47" stroke="#DDD6FE" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M53 47 Q57 43 61 47" stroke="#DDD6FE" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M43 56 Q48 60 53 56" stroke="#C4B5FD" strokeWidth="2.4" strokeLinecap="round" />
        </motion.g>
        {/* Subtle floating circle accent */}
        <motion.circle
          cx="78"
          cy="14"
          r="5"
          fill="#C084FC"
          animate={prefersReducedMotion ? undefined : { y: [0, -5, 0], opacity: [0.55, 1, 0.55] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>
    </div>
  );
};

/* Calm animated checkmark shield for empty substitutions / requests states */
export const AllClearIllustration: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative w-20 h-20 mx-auto mb-3 select-none pointer-events-none" aria-hidden="true">
      <div
        className="absolute inset-2 rounded-full blur-xl opacity-45"
        style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.55), transparent 72%)' }}
      />
      <svg viewBox="0 0 80 80" className="relative z-10 w-full h-full overflow-visible" fill="none">
        <defs>
          <linearGradient id="allClearGrad" x1="16" y1="12" x2="64" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>
        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path
            d="M40 10 L66 20 V38 C66 54 54 65 40 70 C26 65 14 54 14 38 V20 L40 10 Z"
            fill="url(#allClearGrad)"
            stroke="#A7F3D0"
            strokeOpacity="0.6"
            strokeWidth="2"
          />
          <path d="M29 40 L36.5 47.5 L52 31.5" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </motion.g>
      </svg>
    </div>
  );
};

/* Animated 3D mini icons for the 4 Bento Capability cards on LandingPage (zero AI stars) */
export const BentoCapabilityIcon: React.FC<{
  variant: 'calendar' | 'optimize' | 'time' | 'notify';
}> = ({ variant }) => {
  const prefersReducedMotion = useReducedMotion();

  if (variant === 'calendar') {
    return (
      <div className="relative w-14 h-14 shrink-0 select-none pointer-events-none" aria-hidden="true">
        <div
          className="absolute inset-0 rounded-2xl blur-xl opacity-55"
          style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.68), transparent 72%)' }}
        />
        <svg viewBox="0 0 64 64" className="relative z-10 w-full h-full overflow-visible" fill="none">
          <defs>
            <linearGradient id="bcCalTop" x1="10" y1="12" x2="54" y2="26" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#6D28D9" />
            </linearGradient>
            <linearGradient id="bcCalFace" x1="10" y1="14" x2="54" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#DDD6FE" />
            </linearGradient>
          </defs>
          <motion.g
            animate={prefersReducedMotion ? undefined : { y: [0, -3, 0] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <rect x="8" y="14" width="44" height="42" rx="11" fill="#5B21B6" opacity="0.55" />
            <rect x="11" y="12" width="44" height="42" rx="11" fill="url(#bcCalFace)" />
            <path d="M11 23C11 16.9 15.9 12 22 12H44C50.1 12 55 16.9 55 23V26H11V23Z" fill="url(#bcCalTop)" />
            <rect x="20" y="7" width="5.5" height="11" rx="2.75" fill="#EDE9FE" />
            <rect x="40.5" y="7" width="5.5" height="11" rx="2.75" fill="#EDE9FE" />
            <rect x="18" y="32" width="10" height="8" rx="2.5" fill="#C4B5FD" />
            <motion.rect
              x="32"
              y="32"
              width="14"
              height="8"
              rx="2.5"
              fill="#8B5CF6"
              animate={prefersReducedMotion ? undefined : { opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            />
            <rect x="18" y="43" width="14" height="6" rx="2" fill="#A78BFA" />
            <rect x="36" y="43" width="10" height="6" rx="2" fill="#DDD6FE" />
          </motion.g>
        </svg>
      </div>
    );
  }

  if (variant === 'optimize') {
    return (
      <div className="relative w-14 h-14 shrink-0 select-none pointer-events-none" aria-hidden="true">
        <div
          className="absolute inset-0 rounded-2xl blur-xl opacity-55"
          style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.65), transparent 72%)' }}
        />
        <svg viewBox="0 0 64 64" className="relative z-10 w-full h-full overflow-visible" fill="none">
          <defs>
            <linearGradient id="bcOptGrad" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#67E8F9" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <rect x="8" y="8" width="48" height="48" rx="14" fill="#06B6D4" fillOpacity="0.18" stroke="#22D3EE" strokeOpacity="0.5" strokeWidth="1.5" />
          <motion.g
            animate={prefersReducedMotion ? undefined : { rotate: [0, 360] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '32px 32px' }}
          >
            <path
              d="M32 16 A16 16 0 0 1 47.4 27.6"
              stroke="url(#bcOptGrad)"
              strokeWidth="4.4"
              strokeLinecap="round"
            />
            <path d="M43 27 L49 29 L50 22" fill="#67E8F9" />
            <path
              d="M32 48 A16 16 0 0 1 16.6 36.4"
              stroke="url(#bcOptGrad)"
              strokeWidth="4.4"
              strokeLinecap="round"
            />
            <path d="M21 37 L15 35 L14 42" fill="#67E8F9" />
          </motion.g>
          <circle cx="32" cy="32" r="5" fill="#FFFFFF" />
        </svg>
      </div>
    );
  }

  if (variant === 'time') {
    return (
      <div className="relative w-14 h-14 shrink-0 select-none pointer-events-none" aria-hidden="true">
        <div
          className="absolute inset-0 rounded-2xl blur-xl opacity-55"
          style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.65), transparent 72%)' }}
        />
        <svg viewBox="0 0 64 64" className="relative z-10 w-full h-full overflow-visible" fill="none">
          <defs>
            <linearGradient id="bcTimeOuter" x1="12" y1="10" x2="52" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6EE7B7" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>
          <circle cx="30" cy="34" r="22" fill="#065F46" opacity="0.55" />
          <circle cx="32" cy="32" r="22" fill="url(#bcTimeOuter)" stroke="#A7F3D0" strokeOpacity="0.6" strokeWidth="1.6" />
          <circle cx="32" cy="32" r="16" fill="#FFFFFF" />
          <motion.line
            x1="32"
            y1="32"
            x2="32"
            y2="23"
            stroke="#047857"
            strokeWidth="3.2"
            strokeLinecap="round"
            animate={prefersReducedMotion ? { rotate: 120 } : { rotate: [120, 480] }}
            transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '32px 32px' }}
          />
          <motion.line
            x1="32"
            y1="32"
            x2="32"
            y2="20"
            stroke="#10B981"
            strokeWidth="2.4"
            strokeLinecap="round"
            animate={prefersReducedMotion ? { rotate: 30 } : { rotate: [30, 390] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '32px 32px' }}
          />
          <circle cx="32" cy="32" r="2.8" fill="#047857" />
        </svg>
      </div>
    );
  }

  return (
    <div className="relative w-14 h-14 shrink-0 select-none pointer-events-none" aria-hidden="true">
      <div
        className="absolute inset-0 rounded-2xl blur-xl opacity-55"
        style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.65), transparent 72%)' }}
      />
      <svg viewBox="0 0 64 64" className="relative z-10 w-full h-full overflow-visible" fill="none">
        <defs>
          <linearGradient id="bcBellGrad" x1="16" y1="10" x2="48" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <rect x="8" y="8" width="48" height="48" rx="14" fill="#F59E0B" fillOpacity="0.18" stroke="#FBBF24" strokeOpacity="0.5" strokeWidth="1.5" />
        <motion.g
          animate={prefersReducedMotion ? undefined : { rotate: [-9, 9, -6, 6, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut' }}
          style={{ transformOrigin: '32px 16px' }}
        >
          <path
            d="M32 16 C24 16 19 22 19 30 V37 L15 43 H49 L45 37 V30 C45 22 40 16 32 16 Z"
            fill="url(#bcBellGrad)"
            stroke="#FEF3C7"
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />
          <circle cx="32" cy="46" r="4" fill="#FEF3C7" />
        </motion.g>
        <motion.circle
          cx="45"
          cy="19"
          r="5"
          fill="#FB7185"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          animate={prefersReducedMotion ? undefined : { scale: [1, 1.18, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '45px 19px' }}
        />
      </svg>
    </div>
  );
};

/* Transparent animated 3D Classrooms / School Building illustration for Admin Classes tab */
export const ClassroomsIllustration: React.FC<{ className?: string }> = ({ className = '' }) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className={`relative w-full max-w-[155px] sm:max-w-[180px] aspect-[190/140] shrink-0 select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <div
        className="absolute inset-3 rounded-full blur-2xl opacity-55"
        style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.58), transparent 72%)' }}
      />
      <svg viewBox="0 0 190 140" className="relative z-10 w-full h-full overflow-visible" fill="none">
        <defs>
          <linearGradient id="schBody" x1="30" y1="30" x2="160" y2="125" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#4C1D95" />
          </linearGradient>
          <linearGradient id="schRoof" x1="20" y1="18" x2="170" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DDD6FE" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <ellipse cx="95" cy="126" rx="68" ry="10" fill="#8B5CF6" opacity="0.34" />
        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Side wings */}
          <rect x="26" y="64" width="40" height="56" rx="8" fill="#5B21B6" stroke="#C4B5FD" strokeOpacity="0.4" strokeWidth="1.4" />
          <rect x="124" y="64" width="40" height="56" rx="8" fill="#5B21B6" stroke="#C4B5FD" strokeOpacity="0.4" strokeWidth="1.4" />
          {/* Center building */}
          <rect x="58" y="42" width="74" height="78" rx="10" fill="url(#schBody)" stroke="#E9D5FF" strokeOpacity="0.48" strokeWidth="1.6" />
          {/* Roof pediment */}
          <path d="M50 48 L95 20 L140 48 Z" fill="url(#schRoof)" />
          {/* Door */}
          <rect x="84" y="92" width="22" height="28" rx="6" fill="#1E1B4B" stroke="#DDD6FE" strokeOpacity="0.45" strokeWidth="1.2" />
          {/* Windows */}
          {[
            { x: 69, y: 58 },
            { x: 90, y: 58 },
            { x: 111, y: 58 },
            { x: 69, y: 74 },
            { x: 111, y: 74 },
            { x: 36, y: 78 },
            { x: 138, y: 78 },
            { x: 36, y: 96 },
            { x: 138, y: 96 },
          ].map((w, i) => (
            <motion.rect
              key={`${w.x}_${w.y}`}
              x={w.x}
              y={w.y}
              width="12"
              height="10"
              rx="2.5"
              fill={i % 3 === 0 ? '#FDE68A' : '#EDE9FE'}
              animate={
                !prefersReducedMotion && i % 3 === 0
                  ? { opacity: [0.65, 1, 0.65] }
                  : undefined
              }
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: i * 0.25 }}
            />
          ))}
        </motion.g>
      </svg>
    </div>
  );
};

/* Map each Georgian school subject name to its own clear, distinctive icon & accent */
export const SubjectGlyph: React.FC<{ subjectName?: string; className?: string }> = ({
  subjectName = '',
  className = 'w-5 h-5',
}) => {
  const name = subjectName.toLowerCase();
  if (name.includes('მათემ') || name.includes('ალგებ') || name.includes('გეომეტ')) {
    return <Calculator className={className} />;
  }
  if (name.includes('ფიზიკ')) return <Atom className={className} />;
  if (name.includes('ქიმი')) return <FlaskConical className={className} />;
  if (name.includes('ბიოლოგ') || name.includes('ბუნებ')) return <Leaf className={className} />;
  if (name.includes('ქართულ') || name.includes('ლიტერატ')) return <BookText className={className} />;
  if (name.includes('ინგლის') || name.includes('უცხო') || name.includes('ენა')) {
    return <Languages className={className} />;
  }
  if (name.includes('ისტორ')) return <Landmark className={className} />;
  if (name.includes('გეოგრაფ')) return <Globe2 className={className} />;
  if (name.includes('ინფორმ') || name.includes('კომპიუტ') || name.includes('ტექნოლ')) {
    return <Monitor className={className} />;
  }
  if (name.includes('სპორტ') || name.includes('ფიზკულტ')) return <Dumbbell className={className} />;
  if (name.includes('ხელოვნ') || name.includes('ხატვ')) return <Palette className={className} />;
  if (name.includes('მუსიკ')) return <Music className={className} />;
  if (name.includes('სამოქალ') || name.includes('სამართ')) return <Scale className={className} />;
  return <BookOpen className={className} />;
};

export const LoadingSkeleton: React.FC<{ rows?: number }> = () => <SmartSplashLoader />;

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
            <h1 className="text-xl font-bold text-[#140D2A] dark:text-[#F8F7FF] mb-3">
              დაფიქსირდა სისტემური შეცდომა
            </h1>
            <p className="text-sm text-[#5B5175] dark:text-[#A89EC4] mb-6">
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
