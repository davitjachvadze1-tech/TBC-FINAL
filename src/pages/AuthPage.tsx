import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BrandLogoMark,
  GlossyIconBadge,
  ShieldLockIllustration,
  TbcLogoLink,
} from '../components/DesignPrimitives';

interface AuthPageProps {
  initialMode?: 'login' | 'signup';
  onBackLanding: () => void;
}

const INPUT_CLASS =
  'w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#F7F6FB] dark:bg-[#0B0A14] border border-[#E2DCF0] dark:border-[#302747] text-sm text-[#141126] dark:text-[#F8F7FF] placeholder:text-[#5B5370]/60 dark:placeholder:text-[#A9A3BD]/55 focus:outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 transition-colors';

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
    <div className="min-h-screen smart-canvas-bg relative overflow-x-clip flex flex-col justify-between py-6 sm:py-10 px-4 sm:px-6 text-[#141126] dark:text-[#F8F7FF]">
      <div className="pointer-events-none fixed inset-0 smart-canvas-grid" aria-hidden="true" />

      <div className="relative z-10 max-w-5xl w-full mx-auto my-auto">
        <div className="mb-6">
          <button
            type="button"
            onClick={onBackLanding}
            className="min-h-[40px] px-4 py-2 rounded-lg smart-btn-secondary inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#5B5370] dark:text-[#A9A3BD] hover:text-[#141126] dark:hover:text-[#F8F7FF] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>მთავარ გვერდზე დაბრუნება</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Auth Card */}
          <div className="lg:col-span-6 smart-card p-6 sm:p-8">
            <div className="flex items-center gap-3.5 mb-6">
              <BrandLogoMark />
              <div className="h-8 w-px bg-[#E2DCF0] dark:bg-[#302747] shrink-0" aria-hidden="true" />
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#141126] dark:text-[#F8F7FF] leading-tight">
                  ჭკვიანი ცხრილი
                </h1>
                <p className="text-xs text-[#5B5370] dark:text-[#A9A3BD] mt-0.5">
                  ავტორიზაცია და მშობლის / მოსწავლის რეგისტრაცია
                </p>
              </div>
            </div>

            {/* Segmented Mode Switcher */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#EFEBF8] dark:bg-[#0B0A14] border border-[#E2DCF0] dark:border-[#302747] mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setSignupDone(false);
                }}
                className={`min-h-[40px] rounded-md text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#8B5CF6] text-[#F8F7FF] shadow-sm'
                    : 'text-[#5B5370] dark:text-[#A9A3BD] hover:text-[#141126] dark:hover:text-[#F8F7FF]'
                }`}
              >
                <User className="w-4 h-4" />
                <span>შესვლა</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`min-h-[40px] rounded-md text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-[#8B5CF6] text-[#F8F7FF] shadow-sm'
                    : 'text-[#5B5370] dark:text-[#A9A3BD] hover:text-[#141126] dark:hover:text-[#F8F7FF]'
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
                    className="flex items-center gap-2 text-xs font-semibold text-[#141126] dark:text-[#F8F7FF] mb-1.5"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#8B5CF6]" />
                    <span>ელფოსტა</span>
                  </label>
                  <input
                    id="login-email"
                    type="email"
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
                    className="flex items-center gap-2 text-xs font-semibold text-[#141126] dark:text-[#F8F7FF] mb-1.5"
                  >
                    <Lock className="w-3.5 h-3.5 text-[#8B5CF6]" />
                    <span>პაროლი</span>
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showLoginPassword ? 'text' : 'password'}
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
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-md flex items-center justify-center text-[#5B5370] dark:text-[#A9A3BD] hover:text-[#141126] dark:hover:text-[#F8F7FF] cursor-pointer"
                    >
                      {showLoginPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <div
                    role="alert"
                    className={`p-3 rounded-lg border text-xs sm:text-sm flex items-start gap-2.5 ${
                      pendingNotice
                        ? 'bg-amber-500/12 border-amber-500/35 text-amber-800 dark:text-amber-200'
                        : 'bg-rose-500/12 border-rose-500/35 text-rose-800 dark:text-rose-200'
                    }`}
                  >
                    {pendingNotice && <Clock className="w-4 h-4 mt-0.5 shrink-0" />}
                    <span>{loginError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-lg smart-btn-primary text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <span>{authBusy ? 'იტვირთება...' : 'სისტემაში შესვლა'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : signupDone ? (
              <div className="p-6 rounded-xl bg-amber-500/10 border border-amber-500/30 text-center space-y-3">
                <CheckCircle2 className="w-9 h-9 text-amber-400 mx-auto" />
                <h2 className="text-base font-bold text-[#141126] dark:text-[#F8F7FF]">
                  განაცხადი მიღებულია (მოლოდინის რეჟიმი)
                </h2>
                <p className="text-xs sm:text-sm text-[#5B5370] dark:text-[#A9A3BD] leading-relaxed">
                  თქვენი მშობლის/მოსწავლის ანგარიში გაიგზავნა სასწავლო ნაწილთან დასადასტურებლად.
                  დამტკიცების შემდეგ შეძლებთ კლასის ცხრილის ნახვას.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setSignupDone(false);
                  }}
                  className="min-h-[42px] px-5 py-2 rounded-lg smart-btn-primary text-sm font-semibold cursor-pointer"
                >
                  შესვლის გვერდზე გადასვლა
                </button>
              </div>
            ) : (
              <form onSubmit={handleSignupSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="signup-name"
                    className="flex items-center gap-2 text-xs font-semibold text-[#141126] dark:text-[#F8F7FF] mb-1.5"
                  >
                    <User className="w-3.5 h-3.5 text-[#8B5CF6]" />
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
                      className="flex items-center gap-2 text-xs font-semibold text-[#141126] dark:text-[#F8F7FF] mb-1.5"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#8B5CF6]" />
                      <span>ელფოსტა</span>
                    </label>
                    <input
                      id="signup-email"
                      type="email"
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
                      className="flex items-center gap-2 text-xs font-semibold text-[#141126] dark:text-[#F8F7FF] mb-1.5"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#8B5CF6]" />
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
                      className="block text-xs font-semibold text-[#141126] dark:text-[#F8F7FF] mb-1.5"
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
                      className="flex items-center gap-2 text-xs font-semibold text-[#141126] dark:text-[#F8F7FF] mb-1.5"
                    >
                      <Lock className="w-3.5 h-3.5 text-[#8B5CF6]" />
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
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-md flex items-center justify-center text-[#5B5370] dark:text-[#A9A3BD] cursor-pointer"
                      >
                        {showSignupPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {signupError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-rose-500/12 border border-rose-500/35 text-rose-800 dark:text-rose-200 text-xs sm:text-sm"
                  >
                    {signupError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-lg smart-btn-primary text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <span>{authBusy ? 'იტვირთება...' : 'რეგისტრაციის გაგზავნა'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

          {/* Right: Quick Demo Role Switcher */}
          <div className="lg:col-span-6 space-y-4">
            <div className="smart-card p-6 sm:p-8 space-y-5 relative overflow-hidden">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-[#141126] dark:text-[#F8F7FF]">
                    სწრაფი დემო შესვლა
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5B5370] dark:text-[#A9A3BD] mt-1 leading-relaxed">
                    აირჩიეთ როლი სისტემის შესამოწმებლად, ან გამოიყენეთ ელფოსტა (პაროლი:{' '}
                    <span className="font-mono text-[#141126] dark:text-[#F8F7FF]">skola2026</span>).
                  </p>
                </div>
                <div className="hidden sm:block shrink-0 -mt-3 -mr-2 opacity-85">
                  <ShieldLockIllustration />
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={authBusy}
                  data-testid="demo-login-admin"
                  onClick={() => void loginAsRole('admin')}
                  className="w-full min-h-[64px] px-4 py-3 rounded-xl border border-[#E2DCF0] dark:border-[#302747] bg-[#F7F6FB] dark:bg-[#141126] hover:border-[#8B5CF6]/60 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center gap-3.5 text-left cursor-pointer group"
                >
                  <GlossyIconBadge color="violet" size="md">
                    <GraduationCap className="w-5 h-5" />
                  </GlossyIconBadge>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[#141126] dark:text-[#F8F7FF]">
                      სასწავლო ნაწილი (ადმინი)
                    </div>
                    <div className="text-xs text-[#5B5370] dark:text-[#A9A3BD] truncate mt-0.5">
                      admin@skola.ge · ეკატერინე მაისურაძე
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#5B5370] dark:text-[#A9A3BD] group-hover:translate-x-0.5 transition-transform shrink-0" />
                </button>

                <button
                  type="button"
                  disabled={authBusy}
                  data-testid="demo-login-teacher"
                  onClick={() => void loginAsRole('teacher')}
                  className="w-full min-h-[64px] px-4 py-3 rounded-xl border border-[#E2DCF0] dark:border-[#302747] bg-[#F7F6FB] dark:bg-[#141126] hover:border-teal-400/55 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center gap-3.5 text-left cursor-pointer group"
                >
                  <GlossyIconBadge color="teal" size="md">
                    <BookOpen className="w-5 h-5" />
                  </GlossyIconBadge>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[#141126] dark:text-[#F8F7FF]">
                      მასწავლებელი
                    </div>
                    <div className="text-xs text-[#5B5370] dark:text-[#A9A3BD] truncate mt-0.5">
                      giorgi@skola.ge · გიორგი ბერიძე
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#5B5370] dark:text-[#A9A3BD] group-hover:translate-x-0.5 transition-transform shrink-0" />
                </button>

                <button
                  type="button"
                  disabled={authBusy}
                  data-testid="demo-login-student"
                  onClick={() => void loginAsRole('student_parent')}
                  className="w-full min-h-[64px] px-4 py-3 rounded-xl border border-[#E2DCF0] dark:border-[#302747] bg-[#F7F6FB] dark:bg-[#141126] hover:border-pink-400/55 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center gap-3.5 text-left cursor-pointer group"
                >
                  <GlossyIconBadge color="pink" size="md">
                    <Users className="w-5 h-5" />
                  </GlossyIconBadge>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[#141126] dark:text-[#F8F7FF]">
                      მოსწავლე და მშობელი (9ბ)
                    </div>
                    <div className="text-xs text-[#5B5370] dark:text-[#A9A3BD] truncate mt-0.5">
                      student@skola.ge · ლუკა აბაშიძე
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#5B5370] dark:text-[#A9A3BD] group-hover:translate-x-0.5 transition-transform shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Security Note & Official TBC Logo */}
      <div className="relative z-10 max-w-5xl w-full mx-auto mt-10 flex flex-wrap items-center justify-center gap-4 text-xs text-[#5B5370] dark:text-[#A9A3BD]">
        <span className="inline-flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#8B5CF6]" />
          <span>უსაფრთხო და დაცული სისტემა</span>
        </span>
        <span aria-hidden="true">·</span>
        <TbcLogoLink compact />
      </div>
    </div>
  );
};
