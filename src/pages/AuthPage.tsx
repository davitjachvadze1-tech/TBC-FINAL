import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BrandLogoMark,
  RolePortalIcon,
  ShieldLockIllustration,
  TbcLogoLink,
} from '../components/DesignPrimitives';
import { preloadPortalByRole } from '../utils/routePreload';

interface AuthPageProps {
  initialMode?: 'login' | 'signup';
  onBackLanding: () => void;
}

const INPUT_CLASS =
  'w-full min-h-[46px] px-4 py-2.5 rounded-xl school-input text-base sm:text-sm placeholder:text-[#5B5175]/60 dark:placeholder:text-[#A89EC4]/55';

export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode = 'login',
  onBackLanding,
}) => {
  const { dataset, login, loginAsRole, registerParentOrStudent } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);

  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [pendingNotice, setPendingNotice] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [slowAuthHint, setSlowAuthHint] = useState(false);
  const [demoBusyRole, setDemoBusyRole] = useState<'admin' | 'teacher' | 'student_parent' | null>(null);
  const [demoError, setDemoError] = useState<string | null>(null);

  useEffect(() => {
    preloadPortalByRole();
  }, []);

  useEffect(() => {
    if (!authBusy) {
      setSlowAuthHint(false);
      return;
    }
    const timer = window.setTimeout(() => setSlowAuthHint(true), 3000);
    return () => window.clearTimeout(timer);
  }, [authBusy]);

  const handleDemoLogin = async (role: 'admin' | 'teacher' | 'student_parent') => {
    if (authBusy) return;
    preloadPortalByRole(role);
    setDemoError(null);
    setLoginError(null);
    setAuthBusy(true);
    setDemoBusyRole(role);
    try {
      const ok = await loginAsRole(role);
      if (!ok) {
        setDemoError('დემო შესვლა ვერ შესრულდა. შეამოწმეთ კავშირი და სცადეთ თავიდან.');
      }
    } finally {
      setAuthBusy(false);
      setDemoBusyRole(null);
    }
  };

  // Signup state
  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [phone, setPhone] = useState('+995 ');
  const [classId, setClassId] = useState(dataset?.classes[0]?.id ?? 'cls_9b');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [signupError, setSignupError] = useState<string | null>(null);
  const [signupDone, setSignupDone] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setPendingNotice(false);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setLoginError('გთხოვთ შეიყვანოთ სწორი ელფოსტის მისამართი.');
      return;
    }
    if (password.length < 4) {
      setLoginError('პაროლი უნდა შეიცავდეს მინიმუმ 4 სიმბოლოს.');
      return;
    }

    setAuthBusy(true);
    try {
      const res = await login(email, password);
      if (!res.ok) {
        setLoginError(res.error ?? 'ავტორიზაცია ვერ შესრულდა.');
        if (res.pending) setPendingNotice(true);
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError(null);

    if (fullName.trim().length < 3) {
      setSignupError('შეიყვანეთ სრული სახელი და გვარი.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signupEmail.trim())) {
      setSignupError('გთხოვთ მიუთითოთ სწორი ელფოსტა.');
      return;
    }
    if (phone.trim().length < 7) {
      setSignupError('შეიყვანეთ მოქმედი ტელეფონის ნომერი.');
      return;
    }
    if (signupPassword.length < 4) {
      setSignupError('პაროლი უნდა შეიცავდეს მინიმუმ 4 სიმბოლოს.');
      return;
    }

    setAuthBusy(true);
    try {
      const res = await registerParentOrStudent({
        full_name: fullName,
        email: signupEmail,
        phone,
        class_id: classId,
        password: signupPassword,
      });
      if (!res.ok) {
        setSignupError(res.error ?? 'რეგისტრაცია ვერ შესრულდა.');
        return;
      }
      setSignupDone(true);
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <div className="min-h-screen smart-canvas-bg relative overflow-x-clip flex flex-col justify-between py-6 sm:py-10 px-4 sm:px-6 text-[#140D2A] dark:text-[#F8F7FF]">
      <div className="pointer-events-none fixed inset-0 smart-canvas-grid" aria-hidden="true" />

      <div className="relative z-10 max-w-5xl w-full mx-auto my-auto">
        <div className="mb-5">
          <button
            type="button"
            onClick={onBackLanding}
            className="min-h-[40px] px-4 py-2 rounded-xl smart-btn-secondary inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#5B5175] dark:text-[#A89EC4] hover:text-[#140D2A] dark:hover:text-[#F8F7FF] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>მთავარ გვერდზე დაბრუნება</span>
          </button>
        </div>

        {/* Premium 2-Column Glassmorphic Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl overflow-hidden border border-[#E1DAF2] dark:border-[#8B5CF6]/30 shadow-[0_24px_70px_rgba(33,19,61,0.12)] dark:shadow-[0_28px_80px_rgba(4,2,12,0.68)] grid grid-cols-1 lg:grid-cols-12 bg-white dark:bg-[#130D25]/92 backdrop-blur-xl"
        >
          {/* Left: Login / Register Form */}
          <div className="lg:col-span-6 p-5 sm:p-8 lg:p-10 flex flex-col justify-center">
            <div className="flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-2.5 sm:gap-3.5 mb-6">
              <BrandLogoMark size="md" />
              <div className="hidden sm:block h-8 w-px bg-[#E1DAF2] dark:bg-[#8B5CF6]/25 shrink-0" aria-hidden="true" />
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#140D2A] dark:text-[#F8F7FF] leading-tight">
                  ჭკვიანი ცხრილი
                </h1>
                <p className="text-xs text-[#5B5175] dark:text-[#A89EC4] mt-0.5">
                  ავტორიზაცია და მშობლის / მოსწავლის რეგისტრაცია
                </p>
              </div>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#ECE8FA] dark:bg-[#090714] border border-[#E1DAF2] dark:border-[#8B5CF6]/25 mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setSignupDone(false);
                }}
                className={`min-h-[42px] rounded-lg text-sm font-semibold transition-all inline-flex items-center justify-center gap-2 cursor-pointer ${
                  mode === 'login'
                    ? 'bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white shadow-[0_4px_16px_rgba(139,92,246,0.38)]'
                    : 'text-[#5B5175] dark:text-[#A89EC4] hover:text-[#140D2A] dark:hover:text-[#F8F7FF]'
                }`}
              >
                <User className="w-4 h-4" />
                <span>შესვლა</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`min-h-[42px] rounded-lg text-sm font-semibold transition-all inline-flex items-center justify-center gap-2 cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white shadow-[0_4px_16px_rgba(139,92,246,0.38)]'
                    : 'text-[#5B5175] dark:text-[#A89EC4] hover:text-[#140D2A] dark:hover:text-[#F8F7FF]'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                <span>რეგისტრაცია</span>
              </button>
            </div>

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="login-email"
                    className="flex items-center gap-2 text-xs font-semibold text-[#140D2A] dark:text-[#F8F7FF] mb-1.5"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#A855F7]" />
                    <span>ელფოსტა</span>
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@skola.ge"
                    className={INPUT_CLASS}
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="flex items-center gap-2 text-xs font-semibold text-[#140D2A] dark:text-[#F8F7FF] mb-1.5"
                  >
                    <Lock className="w-3.5 h-3.5 text-[#A855F7]" />
                    <span>პაროლი</span>
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showLoginPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`${INPUT_CLASS} pr-11`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      aria-label={showLoginPassword ? 'პაროლის დამალვა' : 'პაროლის ჩვენება'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-[#5B5175] dark:text-[#A89EC4] hover:text-[#140D2A] dark:hover:text-[#F8F7FF] cursor-pointer"
                    >
                      {showLoginPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <div
                    role="alert"
                    className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 ${
                      pendingNotice
                        ? 'bg-amber-500/12 border-amber-500/40 text-amber-800 dark:text-amber-200'
                        : 'bg-rose-500/12 border-rose-500/40 text-rose-800 dark:text-rose-200'
                    }`}
                  >
                    {pendingNotice && <Clock className="w-4 h-4 mt-0.5 shrink-0" />}
                    <span>{loginError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full min-h-[48px] px-5 py-2.5 rounded-xl smart-btn-primary text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  {authBusy && !demoBusyRole ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{slowAuthHint ? 'სერვერი ირთვება, მოიცადეთ...' : 'იტვირთება...'}</span>
                    </>
                  ) : (
                    <>
                      <span>სისტემაში შესვლა</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            ) : signupDone ? (
              <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/35 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-amber-400 mx-auto" />
                <h2 className="text-base font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                  განაცხადი მიღებულია (მოლოდინის რეჟიმი)
                </h2>
                <p className="text-xs sm:text-sm text-[#5B5175] dark:text-[#A89EC4] leading-relaxed">
                  თქვენი მშობლის/მოსწავლის ანგარიში გაიგზავნა სასწავლო ნაწილთან დასადასტურებლად.
                  დამტკიცების შემდეგ შეძლებთ კლასის ცხრილის ნახვას.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setSignupDone(false);
                  }}
                  className="min-h-[44px] px-5 py-2 rounded-xl smart-btn-primary text-sm font-semibold cursor-pointer"
                >
                  შესვლის გვერდზე გადასვლა
                </button>
              </div>
            ) : (
              <form onSubmit={handleSignupSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="signup-name"
                    className="flex items-center gap-2 text-xs font-semibold text-[#140D2A] dark:text-[#F8F7FF] mb-1.5"
                  >
                    <User className="w-3.5 h-3.5 text-[#A855F7]" />
                    <span>სახელი და გვარი (მშობელი ან მოსწავლე)</span>
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="მაგ: ნათია ბერიძე"
                    className={INPUT_CLASS}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="signup-email"
                      className="flex items-center gap-2 text-xs font-semibold text-[#140D2A] dark:text-[#F8F7FF] mb-1.5"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#A855F7]" />
                      <span>ელფოსტა</span>
                    </label>
                    <input
                      id="signup-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="name@example.ge"
                      className={INPUT_CLASS}
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="signup-phone"
                      className="flex items-center gap-2 text-xs font-semibold text-[#140D2A] dark:text-[#F8F7FF] mb-1.5"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#A855F7]" />
                      <span>ტელეფონი (SMS)</span>
                    </label>
                    <input
                      id="signup-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={INPUT_CLASS}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="signup-class"
                      className="block text-xs font-semibold text-[#140D2A] dark:text-[#F8F7FF] mb-1.5"
                    >
                      კლასი
                    </label>
                    <select
                      id="signup-class"
                      value={classId}
                      onChange={(e) => setClassId(e.target.value)}
                      className={INPUT_CLASS}
                    >
                      {(dataset?.classes ?? []).map((c) => (
                        <option key={c.id} value={c.id}>
                          კლასი {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="signup-password"
                      className="flex items-center gap-2 text-xs font-semibold text-[#140D2A] dark:text-[#F8F7FF] mb-1.5"
                    >
                      <Lock className="w-3.5 h-3.5 text-[#A855F7]" />
                      <span>პაროლი</span>
                    </label>
                    <div className="relative">
                      <input
                        id="signup-password"
                        type={showSignupPassword ? 'text' : 'password'}
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        placeholder="მინ. 4 სიმბოლო"
                        className={`${INPUT_CLASS} pr-10`}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupPassword((prev) => !prev)}
                        aria-label={showSignupPassword ? 'პაროლის დამალვა' : 'პაროლის ჩვენება'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-[#5B5175] dark:text-[#A89EC4] cursor-pointer"
                      >
                        {showSignupPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {signupError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-rose-500/12 border border-rose-500/40 text-rose-800 dark:text-rose-200 text-xs sm:text-sm"
                  >
                    {signupError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full min-h-[48px] px-5 py-2.5 rounded-xl smart-btn-primary text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <span>{authBusy ? 'იტვირთება...' : 'რეგისტრაციის გაგზავნა'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

          {/* Right: Glowing Purple Gradient Visual Block with Centered 3D Shield & Role Cards */}
          <div className="lg:col-span-6 relative overflow-hidden p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-5 sm:gap-6 bg-gradient-to-br from-[#2B1466] via-[#1B0E40] to-[#0D0820] text-[#F8F7FF]">
            {/* Ambient orbs */}
            <div
              className="pointer-events-none absolute -top-20 -right-16 w-64 sm:w-72 h-64 sm:h-72 rounded-full blur-3xl opacity-45"
              style={{ background: 'radial-gradient(circle, #A855F7, transparent 70%)' }}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-24 -left-16 w-56 sm:w-64 h-56 sm:h-64 rounded-full blur-3xl opacity-35"
              style={{ background: 'radial-gradient(circle, #6D28D9, transparent 70%)' }}
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col items-center text-center gap-3">
              <ShieldLockIllustration className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32" />
              <div className="space-y-1.5">
                <div className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold tracking-wide text-[#C4B5FD]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>უსაფრთხო წვდომა</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                  სწრაფი დემო შესვლა
                </h2>
                <p className="text-xs sm:text-sm text-[#DDD6FE]/80 leading-relaxed max-w-sm mx-auto">
                  აირჩიეთ როლი სისტემის შესამოწმებლად, ან შედით ელფოსტით (პაროლი:{' '}
                  <span className="font-mono text-white font-semibold">skola2026</span>).
                </p>
              </div>
            </div>

            {demoError && (
              <div
                role="alert"
                className="relative z-10 p-3 rounded-xl border border-rose-400/45 bg-rose-500/18 text-rose-100 text-xs sm:text-sm text-center"
              >
                {demoError}
              </div>
            )}

            <div className="relative z-10 space-y-2.5 sm:space-y-3">
              <button
                type="button"
                disabled={authBusy}
                data-testid="demo-login-admin"
                onClick={() => void handleDemoLogin('admin')}
                className="w-full min-h-[64px] sm:min-h-[68px] px-3.5 sm:px-4 py-3 rounded-2xl border border-white/15 bg-white/8 hover:bg-white/14 active:scale-[0.99] hover:border-[#A855F7]/70 disabled:opacity-65 disabled:cursor-not-allowed transition-all flex items-center gap-3 sm:gap-3.5 text-left cursor-pointer group"
              >
                <div className="shrink-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                  {demoBusyRole === 'admin' ? (
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#8B5CF6]/25 border border-[#C084FC]/45 text-white flex items-center justify-center">
                      <Loader2 className="w-5 h-5 animate-spin" />
                    </div>
                  ) : (
                    <RolePortalIcon role="admin" size="sm" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-white">
                    {demoBusyRole === 'admin'
                      ? slowAuthHint
                        ? 'სერვერი ირთვება...'
                        : 'შესვლა...'
                      : 'სასწავლო ნაწილი (ადმინი)'}
                  </div>
                  <div className="text-xs text-[#DDD6FE]/75 truncate mt-0.5">
                    admin@skola.ge · ეკატერინე მაისურაძე
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#C4B5FD] group-hover:translate-x-1 transition-transform shrink-0" />
              </button>

              <button
                type="button"
                disabled={authBusy}
                data-testid="demo-login-teacher"
                onClick={() => void handleDemoLogin('teacher')}
                className="w-full min-h-[64px] sm:min-h-[68px] px-3.5 sm:px-4 py-3 rounded-2xl border border-white/15 bg-white/8 hover:bg-white/14 active:scale-[0.99] hover:border-teal-400/60 disabled:opacity-65 disabled:cursor-not-allowed transition-all flex items-center gap-3 sm:gap-3.5 text-left cursor-pointer group"
              >
                <div className="shrink-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                  {demoBusyRole === 'teacher' ? (
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-teal-500/25 border border-teal-400/45 text-white flex items-center justify-center">
                      <Loader2 className="w-5 h-5 animate-spin" />
                    </div>
                  ) : (
                    <RolePortalIcon role="teacher" size="sm" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-white">
                    {demoBusyRole === 'teacher'
                      ? slowAuthHint
                        ? 'სერვერი ირთვება...'
                        : 'შესვლა...'
                      : 'მასწავლებელი'}
                  </div>
                  <div className="text-xs text-[#DDD6FE]/75 truncate mt-0.5">
                    giorgi@skola.ge · გიორგი ბერიძე
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#C4B5FD] group-hover:translate-x-1 transition-transform shrink-0" />
              </button>

              <button
                type="button"
                disabled={authBusy}
                data-testid="demo-login-student"
                onClick={() => void handleDemoLogin('student_parent')}
                className="w-full min-h-[64px] sm:min-h-[68px] px-3.5 sm:px-4 py-3 rounded-2xl border border-white/15 bg-white/8 hover:bg-white/14 active:scale-[0.99] hover:border-amber-400/60 disabled:opacity-65 disabled:cursor-not-allowed transition-all flex items-center gap-3 sm:gap-3.5 text-left cursor-pointer group"
              >
                <div className="shrink-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                  {demoBusyRole === 'student_parent' ? (
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-amber-500/25 border border-amber-400/45 text-white flex items-center justify-center">
                      <Loader2 className="w-5 h-5 animate-spin" />
                    </div>
                  ) : (
                    <RolePortalIcon role="student_parent" size="sm" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-white">
                    {demoBusyRole === 'student_parent'
                      ? slowAuthHint
                        ? 'სერვერი ირთვება...'
                        : 'შესვლა...'
                      : 'მოსწავლე და მშობელი (9ბ)'}
                  </div>
                  <div className="text-xs text-[#DDD6FE]/75 truncate mt-0.5">
                    student@skola.ge · ლუკა აბაშიძე
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#C4B5FD] group-hover:translate-x-1 transition-transform shrink-0" />
              </button>
            </div>

            <div className="relative z-10 pt-4 border-t border-white/12 flex items-center justify-between gap-3 text-[11px] text-[#DDD6FE]/75">
              <span>დაცული როლური ავტორიზაცია</span>
              <span className="font-mono tabular-nums text-[#C4B5FD]">Smart Timetable 2026</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Official TBC Logo */}
      <div className="relative z-10 max-w-5xl w-full mx-auto mt-8 flex flex-wrap items-center justify-center gap-4 text-xs text-[#5B5175] dark:text-[#A89EC4]">
        <span>© 2026 ჭკვიანი ცხრილი</span>
        <span aria-hidden="true">·</span>
        <TbcLogoLink />
      </div>
    </div>
  );
};
