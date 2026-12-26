import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  BookOpen,
  Building2,
  GraduationCap,
  LogOut,
  Menu,
  Moon,
  Search,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogoMark, TbcLogoLink } from './DesignPrimitives';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badgeCount?: number;
}

interface AppShellProps {
  navItems: NavItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  roleTitle: string;
  notificationTabId?: string;
  notificationCount?: number;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  navItems,
  activeTab,
  onTabChange,
  roleTitle,
  notificationTabId,
  notificationCount = 0,
  children,
}) => {
  const { dataset, currentUser, logout, theme, toggleTheme, toasts } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  const mobileNavItems = navItems.slice(0, 5);
  const initial = (currentUser?.full_name?.trim()?.[0] ?? 'A').toUpperCase();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setSearchFocused(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !dataset) return [];
    const results: Array<{ id: string; label: string; category: string; targetTab: string; icon: React.ReactNode }> = [];
    const availableTabs = new Set(navItems.map((n) => n.id));

    dataset.classes
      .filter((c) => c.name.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((c) => {
        results.push({
          id: `cls_${c.id}`,
          label: `კლასი ${c.name}`,
          category: 'კლასი',
          targetTab: availableTabs.has('classes') ? 'classes' : availableTabs.has('timetable') ? 'timetable' : activeTab,
          icon: <Users className="w-3.5 h-3.5 text-emerald-400" />,
        });
      });

    dataset.teachers.forEach((t) => {
      const prof = dataset.profiles.find((p) => p.id === t.profile_id);
      if (prof && prof.full_name.toLowerCase().includes(q)) {
        results.push({
          id: `t_${t.id}`,
          label: prof.full_name,
          category: 'მასწავლებელი',
          targetTab: availableTabs.has('teachers') ? 'teachers' : availableTabs.has('timetable') ? 'timetable' : activeTab,
          icon: <GraduationCap className="w-3.5 h-3.5 text-[#A855F7]" />,
        });
      }
    });

    dataset.subjects
      .filter((s) => s.name_ka.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((s) => {
        results.push({
          id: `s_${s.id}`,
          label: s.name_ka,
          category: 'საგანი',
          targetTab: availableTabs.has('subjects') ? 'subjects' : availableTabs.has('timetable') ? 'timetable' : activeTab,
          icon: <BookOpen className="w-3.5 h-3.5 text-blue-400" />,
        });
      });

    dataset.rooms
      .filter((r) => r.number.toLowerCase().includes(q) || r.building.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((r) => {
        results.push({
          id: `r_${r.id}`,
          label: `ოთახი ${r.number} (${r.building})`,
          category: 'ოთახი',
          targetTab: availableTabs.has('rooms') ? 'rooms' : availableTabs.has('timetable') ? 'timetable' : activeTab,
          icon: <Building2 className="w-3.5 h-3.5 text-amber-400" />,
        });
      });

    return results.slice(0, 8);
  }, [activeTab, dataset, navItems, searchQuery]);

  const handleSelectTab = (id: string) => {
    onTabChange(id);
    setDrawerOpen(false);
  };

  return (
    <div className="min-h-screen smart-canvas-bg relative flex flex-col md:flex-row overflow-x-clip text-[#140D2A] dark:text-[#F8F7FF]">
      <div className="pointer-events-none fixed inset-0 smart-canvas-grid no-print" aria-hidden="true" />

      {/* Desktop & Tablet Glassmorphic Sidebar */}
      <aside className="hidden md:flex md:w-[260px] shrink-0 flex-col justify-between saas-sidebar p-4 relative z-30 md:sticky md:top-0 md:h-screen no-print">
        <div className="flex flex-col min-h-0 flex-1 space-y-6">
          {/* Brand Header */}
          <div className="flex items-center gap-3 px-2 pt-2 pb-4 border-b border-[#E1DAF2] dark:border-[#8B5CF6]/18">
            <BrandLogoMark size="lg" />
            <div className="min-w-0">
              <div className="text-base font-extrabold text-[#140D2A] dark:text-[#F8F7FF] tracking-tight leading-tight truncate">
                ჭკვიანი ცხრილი
              </div>
              <div className="text-[11px] text-[#5B5175] dark:text-[#A89EC4] truncate mt-0.5">
                {roleTitle}
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="space-y-1 overflow-y-auto pr-1 flex-1" aria-label="სამუშაო მენიუ">
            {navItems.map((item) => {
              const isActive = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`w-full min-h-[42px] px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2 text-sm font-medium transition-all cursor-pointer relative ${
                    isActive
                      ? 'bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white shadow-[0_6px_22px_rgba(139,92,246,0.38)]'
                      : 'text-[#5B5175] dark:text-[#A89EC4] hover:bg-[#8B5CF6]/12 hover:text-[#140D2A] dark:hover:text-[#F8F7FF]'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className={`shrink-0 ${isActive ? 'text-white' : 'text-[#7C3AED] dark:text-[#A855F7]/85'}`}>
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badgeCount && item.badgeCount > 0 ? (
                    <span
                      className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-mono font-bold tabular-nums flex items-center justify-center ${
                        isActive
                          ? 'bg-white/25 text-white'
                          : 'bg-[#8B5CF6]/20 text-[#7C3AED] dark:text-[#DDD6FE] border border-[#8B5CF6]/35'
                      }`}
                    >
                      {item.badgeCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Summary & Logout */}
        <div className="pt-4 border-t border-[#E1DAF2] dark:border-[#8B5CF6]/18 space-y-3">
          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl bg-[#F5F3FC] dark:bg-[#21133D]/60 border border-[#E1DAF2] dark:border-[#8B5CF6]/18">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#A855F7] text-white text-sm font-bold flex items-center justify-center shrink-0">
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-[#140D2A] dark:text-[#F8F7FF] truncate">
                {currentUser?.full_name}
              </div>
              <div className="text-[11px] text-[#5B5175] dark:text-[#A89EC4] truncate">
                {currentUser?.email}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="w-full min-h-[40px] px-3 rounded-xl border border-rose-500/30 bg-rose-500/8 hover:bg-rose-500/18 text-rose-700 dark:text-rose-200 text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>გამოსვლა</span>
          </button>

          <div className="pt-1 flex justify-center">
            <TbcLogoLink compact />
          </div>
        </div>
      </aside>

      {/* Right Column: Topbar + Content + Footer */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        {/* Desktop & Tablet Top Navigation Bar with Live Search, Theme Toggle, Bell, User Chip */}
        <header className="hidden md:flex sticky top-0 z-20 h-16 px-6 lg:px-8 saas-topbar items-center justify-between gap-4 no-print">
          <div ref={searchBoxRef} className="relative w-full max-w-md">
            <Search className="pointer-events-none w-4 h-4 text-[#5B5175] dark:text-[#A89EC4] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="მოძებნე კლასი, მასწავლებელი, საგანი, ოთახი..."
              aria-label="სწრაფი ძებნა"
              className="w-full h-10 pl-10 pr-4 rounded-xl school-input text-sm placeholder:text-[#5B5175]/65 dark:placeholder:text-[#A89EC4]/60"
            />
            <AnimatePresence>
              {searchFocused && searchQuery.trim().length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-0 right-0 top-12 rounded-xl bg-white dark:bg-[#191130] border border-[#E1DAF2] dark:border-[#8B5CF6]/35 shadow-2xl overflow-hidden z-50"
                >
                  {searchResults.length === 0 ? (
                    <div className="px-4 py-3 text-xs text-[#5B5175] dark:text-[#A89EC4]">
                      შედეგი ვერ მოიძებნა: „{searchQuery}“
                    </div>
                  ) : (
                    <div className="py-1.5 divide-y divide-[#E1DAF2]/60 dark:divide-[#8B5CF6]/15">
                      {searchResults.map((res) => (
                        <button
                          key={res.id}
                          type="button"
                          onClick={() => {
                            onTabChange(res.targetTab);
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F3FC] dark:hover:bg-[#21133D] transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            {res.icon}
                            <span className="text-sm font-medium text-[#140D2A] dark:text-[#F8F7FF] truncate">
                              {res.label}
                            </span>
                          </span>
                          <span className="text-[11px] text-[#5B5175] dark:text-[#A89EC4] shrink-0">
                            {res.category}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="h-10 w-10 rounded-xl smart-btn-secondary inline-flex items-center justify-center text-[#5B5175] dark:text-[#C4B5FD] hover:text-[#140D2A] dark:hover:text-white cursor-pointer"
              aria-label="თემის შეცვლა"
              title="თემის შეცვლა"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {notificationTabId && (
              <button
                type="button"
                onClick={() => onTabChange(notificationTabId)}
                className="relative h-10 w-10 rounded-xl smart-btn-secondary inline-flex items-center justify-center text-[#5B5175] dark:text-[#C4B5FD] hover:text-[#140D2A] dark:hover:text-white cursor-pointer"
                aria-label="შეტყობინებები"
                title="შეტყობინებები"
              >
                <Bell className="w-4 h-4" />
                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums shadow-sm">
                    {notificationCount > 9 ? '9+' : notificationCount}
                  </span>
                )}
              </button>
            )}

            <div className="h-7 w-px bg-[#E1DAF2] dark:bg-[#8B5CF6]/20 mx-0.5" aria-hidden="true" />

            <div className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-full bg-[#F5F3FC] dark:bg-[#21133D]/75 border border-[#E1DAF2] dark:border-[#8B5CF6]/25">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#A855F7] text-white text-xs font-bold flex items-center justify-center shrink-0">
                {initial}
              </div>
              <span className="text-xs font-semibold text-[#140D2A] dark:text-[#F8F7FF] max-w-[140px] truncate">
                {currentUser?.full_name?.split(' ')[0] ?? 'მომხმარებელი'}
              </span>
            </div>
          </div>
        </header>

        {/* Mobile Compact Header with Hamburger Menu */}
        <header className="md:hidden sticky top-0 z-30 flex items-center justify-between gap-2 px-3 sm:px-4 h-14 saas-topbar no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-expanded={drawerOpen}
              aria-controls="mobile-portal-drawer"
              aria-label={drawerOpen ? 'მენიუს დახურვა' : 'მენიუს გახსნა'}
              className="h-9 w-9 rounded-xl border border-[#E1DAF2] dark:border-[#8B5CF6]/30 bg-white dark:bg-[#21133D]/70 flex items-center justify-center text-[#140D2A] dark:text-[#F8F7FF] shrink-0 cursor-pointer"
            >
              {drawerOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#140D2A] dark:text-[#F8F7FF] truncate">
                ჭკვიანი ცხრილი
              </div>
              <div className="text-[11px] text-[#5B5175] dark:text-[#A89EC4] truncate">
                {navItems.find((n) => n.id === activeTab)?.label ?? roleTitle}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="h-9 w-9 rounded-xl border border-[#E1DAF2] dark:border-[#8B5CF6]/30 flex items-center justify-center text-[#5B5175] dark:text-[#C4B5FD] cursor-pointer"
              aria-label="თემის შეცვლა"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {notificationTabId && (
              <button
                type="button"
                onClick={() => onTabChange(notificationTabId)}
                className="relative h-9 w-9 rounded-xl border border-[#E1DAF2] dark:border-[#8B5CF6]/30 flex items-center justify-center text-[#5B5175] dark:text-[#C4B5FD] cursor-pointer"
                aria-label="შეტყობინებები"
              >
                <Bell className="w-4 h-4" />
                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {notificationCount > 9 ? '9+' : notificationCount}
                  </span>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={logout}
              aria-label="გასვლა"
              className="h-9 px-2.5 sm:px-3 rounded-xl border border-rose-500/35 text-xs font-medium text-rose-700 dark:text-rose-200 inline-flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">გასვლა</span>
            </button>
          </div>
        </header>

        {/* Main Content Area with Smooth Fade Transition */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 md:pb-8">
          <div className="max-w-7xl mx-auto">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              {children}
            </motion.div>
          </div>
        </main>

        {/* Subtle Portal Footer */}
        <footer className="hidden md:flex items-center justify-start gap-4 px-8 py-4 border-t border-[#E1DAF2]/80 dark:border-[#8B5CF6]/16 text-xs text-[#5B5175] dark:text-[#A89EC4] no-print">
          <span>© 2026 ჭკვიანი ცხრილი · სასკოლო მართვის პლატფორმა</span>
        </footer>
      </div>

      {/* Mobile Slide-In Left Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="md:hidden fixed inset-0 z-40 bg-black/65 backdrop-blur-xs no-print"
              aria-hidden="true"
            />
            <motion.aside
              id="mobile-portal-drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="md:hidden fixed top-0 left-0 bottom-0 z-50 w-72 max-w-[85vw] saas-sidebar p-5 flex flex-col justify-between shadow-2xl no-print"
            >
              <div className="space-y-5 overflow-y-auto">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E1DAF2] dark:border-[#8B5CF6]/20">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <BrandLogoMark />
                    <div className="min-w-0">
                      <div className="text-base font-bold text-[#140D2A] dark:text-[#F8F7FF] truncate">
                        ჭკვიანი ცხრილი
                      </div>
                      <div className="text-[11px] text-[#5B5175] dark:text-[#A89EC4] truncate">
                        {roleTitle}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="მენიუს დახურვა"
                    className="h-9 w-9 rounded-xl border border-[#E1DAF2] dark:border-[#8B5CF6]/25 flex items-center justify-center text-[#5B5175] dark:text-[#C4B5FD] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <nav className="space-y-1" aria-label="სამუშაო მობილური მენიუ">
                  {navItems.map((item) => {
                    const isActive = item.id === activeTab;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectTab(item.id)}
                        className={`w-full min-h-[42px] px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2 text-sm font-medium transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white shadow-md'
                            : 'text-[#5B5175] dark:text-[#A89EC4] hover:bg-[#8B5CF6]/12'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className="shrink-0">{item.icon}</span>
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badgeCount && item.badgeCount > 0 ? (
                          <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-white/20 text-[11px] font-mono font-bold tabular-nums flex items-center justify-center">
                            {item.badgeCount}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="pt-4 border-t border-[#E1DAF2] dark:border-[#8B5CF6]/20 space-y-3">
                <div className="px-1">
                  <div className="text-sm font-semibold text-[#140D2A] dark:text-[#F8F7FF] truncate">
                    {currentUser?.full_name}
                  </div>
                  <div className="text-xs text-[#5B5175] dark:text-[#A89EC4] truncate">
                    {currentUser?.email}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="flex-1 min-h-[40px] px-3 rounded-xl smart-btn-secondary text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    <span>{theme === 'dark' ? 'ნათელი' : 'მუქი'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      logout();
                    }}
                    className="flex-1 min-h-[40px] px-3 rounded-xl border border-rose-500/35 text-rose-700 dark:text-rose-200 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>გასვლა</span>
                  </button>
                </div>
                <div className="pt-1 flex justify-center">
                  <TbcLogoLink compact />
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 min-h-16 pb-[env(safe-area-inset-bottom)] bg-white/95 dark:bg-[#090714]/94 backdrop-blur-md border-t border-[#E1DAF2] dark:border-[#8B5CF6]/20 flex items-center justify-around px-1 py-1 no-print"
        aria-label="მობილური ნავიგაცია"
      >
        {mobileNavItems.map((item) => {
          const isActive = item.id === activeTab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`min-h-[44px] flex-1 mx-0.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors relative ${
                isActive
                  ? 'text-white bg-gradient-to-r from-[#8B5CF6] to-[#A855F7]'
                  : 'text-[#5B5175] dark:text-[#A89EC4]'
              }`}
            >
              {item.icon}
              <span className="truncate max-w-[64px]">{item.label}</span>
              {item.badgeCount && item.badgeCount > 0 ? (
                <span className="absolute top-1 right-2 min-w-[15px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {item.badgeCount}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Toast Container */}
      <div
        className="fixed bottom-20 md:bottom-6 left-3 right-3 sm:left-auto sm:right-5 z-50 space-y-2 sm:max-w-sm sm:w-full pointer-events-none no-print"
        aria-live="polite"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className={`pointer-events-auto p-3.5 rounded-xl border shadow-2xl text-sm font-medium backdrop-blur-md ${
                toast.type === 'success'
                  ? 'bg-emerald-950/92 border-emerald-500/45 text-emerald-100'
                  : toast.type === 'error'
                    ? 'bg-rose-950/92 border-rose-500/45 text-rose-100'
                    : 'bg-[#21133D]/95 border-[#8B5CF6]/45 text-[#F8F7FF]'
              }`}
            >
              {toast.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
