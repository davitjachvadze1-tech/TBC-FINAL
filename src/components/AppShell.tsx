import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { LogOut, Menu, Moon, Sun, X } from 'lucide-react';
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
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  navItems,
  activeTab,
  onTabChange,
  roleTitle,
  children,
}) => {
  const { currentUser, logout, theme, toggleTheme, toasts } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const mobileNavItems = navItems.slice(0, 5);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSelectTab = (id: string) => {
    onTabChange(id);
    setDrawerOpen(false);
  };

  return (
    <div className="min-h-screen smart-canvas-bg relative flex flex-col md:flex-row overflow-x-clip text-[#141126] dark:text-[#F8F7FF]">
      <div className="pointer-events-none fixed inset-0 smart-canvas-grid no-print" aria-hidden="true" />

      {/* Desktop & Tablet Sidebar */}
      <aside className="hidden md:flex md:w-64 shrink-0 flex-col justify-between border-r border-[#E2DCF0] dark:border-[#302747] bg-[#FFFFFF] dark:bg-[#141126] p-4 relative z-20 no-print">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 px-2 pt-1">
            <BrandLogoMark />
            <div className="min-w-0">
              <div className="text-base font-bold text-[#141126] dark:text-[#F8F7FF] tracking-tight truncate">
                ჭკვიანი ცხრილი
              </div>
              <div className="text-xs text-[#5B5370] dark:text-[#A9A3BD] truncate">
                {roleTitle}
              </div>
            </div>
          </div>

          <nav className="space-y-1" aria-label="სამუშაო მენიუ">
            {navItems.map((item) => {
              const isActive = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`w-full min-h-[40px] px-3 py-2 rounded-lg flex items-center justify-between gap-2 text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#8B5CF6]/16 text-[#6D28D9] dark:text-[#F8F7FF] border border-[#8B5CF6]/35'
                      : 'text-[#5B5370] dark:text-[#A9A3BD] border border-transparent hover:bg-[#EFEBF8] dark:hover:bg-[#19152D] hover:text-[#141126] dark:hover:text-[#F8F7FF]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className={`shrink-0 ${isActive ? 'text-[#8B5CF6] dark:text-[#C4B5FD]' : ''}`}>
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badgeCount && item.badgeCount > 0 ? (
                    <span className="text-[11px] font-mono font-semibold tabular-nums text-[#7C3AED] dark:text-[#C4B5FD]">
                      {item.badgeCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-[#E2DCF0] dark:border-[#302747] space-y-3">
          <div className="px-2">
            <div className="text-sm font-semibold text-[#141126] dark:text-[#F8F7FF] truncate">
              {currentUser?.full_name}
            </div>
            <div className="text-xs text-[#5B5370] dark:text-[#A9A3BD] truncate">
              {currentUser?.email}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex-1 min-h-[38px] px-2.5 rounded-lg smart-btn-secondary text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
              aria-label="თემის შეცვლა"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{theme === 'dark' ? 'ნათელი' : 'მუქი'}</span>
            </button>

            <button
              type="button"
              onClick={logout}
              className="flex-1 min-h-[38px] px-2.5 rounded-lg border border-rose-500/35 text-rose-700 dark:text-rose-300 hover:bg-rose-500/12 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>გასვლა</span>
            </button>
          </div>
          <div className="pt-1 flex justify-center">
            <TbcLogoLink compact />
          </div>
        </div>
      </aside>

      {/* Mobile Compact Header with Hamburger Menu */}
      <header className="md:hidden sticky top-0 z-30 flex items-center justify-between gap-2 px-4 h-14 border-b border-[#E2DCF0] dark:border-[#302747] bg-[#FFFFFF]/90 dark:bg-[#0B0A14]/90 backdrop-blur-md no-print">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-expanded={drawerOpen}
            aria-controls="mobile-portal-drawer"
            aria-label={drawerOpen ? 'მენიუს დახურვა' : 'მენიუს გახსნა'}
            className="h-9 w-9 rounded-lg border border-[#E2DCF0] dark:border-[#302747] bg-[#F7F6FB] dark:bg-[#19152D] flex items-center justify-center text-[#141126] dark:text-[#F8F7FF] shrink-0 cursor-pointer"
          >
            {drawerOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
          <div className="min-w-0">
            <div className="text-sm font-bold text-[#141126] dark:text-[#F8F7FF] truncate">
              ჭკვიანი ცხრილი
            </div>
            <div className="text-[11px] text-[#5B5370] dark:text-[#A9A3BD] truncate">
              {navItems.find((n) => n.id === activeTab)?.label ?? roleTitle}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            className="h-9 w-9 rounded-lg border border-[#E2DCF0] dark:border-[#302747] flex items-center justify-center text-[#5B5370] dark:text-[#A9A3BD] cursor-pointer"
            aria-label="თემის შეცვლა"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={logout}
            className="h-9 px-3 rounded-lg border border-rose-500/35 text-xs font-medium text-rose-700 dark:text-rose-300 inline-flex items-center gap-1 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>გასვლა</span>
          </button>
        </div>
      </header>

      {/* Mobile Slide-In Left Hamburger Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-xs no-print"
              aria-hidden="true"
            />
            <motion.aside
              id="mobile-portal-drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="md:hidden fixed top-0 left-0 bottom-0 z-50 w-72 max-w-[85vw] bg-[#FFFFFF] dark:bg-[#141126] border-r border-[#E2DCF0] dark:border-[#302747] p-5 flex flex-col justify-between shadow-2xl no-print"
            >
              <div className="space-y-5 overflow-y-auto">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E2DCF0] dark:border-[#302747]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <BrandLogoMark />
                    <div className="min-w-0">
                      <div className="text-base font-bold text-[#141126] dark:text-[#F8F7FF] truncate">
                        ჭკვიანი ცხრილი
                      </div>
                      <div className="text-[11px] text-[#5B5370] dark:text-[#A9A3BD] truncate">
                        {roleTitle}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="მენიუს დახურვა"
                    className="h-9 w-9 rounded-lg border border-[#E2DCF0] dark:border-[#302747] flex items-center justify-center text-[#5B5370] dark:text-[#A9A3BD] cursor-pointer"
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
                        className={`w-full min-h-[42px] px-3 py-2 rounded-lg flex items-center justify-between gap-2 text-sm font-medium transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#8B5CF6]/16 text-[#6D28D9] dark:text-[#F8F7FF] border border-[#8B5CF6]/35'
                            : 'text-[#5B5370] dark:text-[#A9A3BD] border border-transparent hover:bg-[#EFEBF8] dark:hover:bg-[#19152D]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className="shrink-0">{item.icon}</span>
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badgeCount && item.badgeCount > 0 ? (
                          <span className="text-[11px] font-mono font-semibold tabular-nums text-[#7C3AED] dark:text-[#C4B5FD]">
                            {item.badgeCount}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="pt-4 border-t border-[#E2DCF0] dark:border-[#302747] space-y-3">
                <div className="px-1">
                  <div className="text-sm font-semibold text-[#141126] dark:text-[#F8F7FF] truncate">
                    {currentUser?.full_name}
                  </div>
                  <div className="text-xs text-[#5B5370] dark:text-[#A9A3BD] truncate">
                    {currentUser?.email}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="flex-1 min-h-[40px] px-3 rounded-lg smart-btn-secondary text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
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
                    className="flex-1 min-h-[40px] px-3 rounded-lg border border-rose-500/35 text-rose-700 dark:text-rose-300 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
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

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 md:pb-8">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-[#FFFFFF]/95 dark:bg-[#0B0A14]/95 backdrop-blur-md border-t border-[#E2DCF0] dark:border-[#302747] flex items-center justify-around px-1 no-print"
        aria-label="მობილური ნავიგაცია"
      >
        {mobileNavItems.map((item) => {
          const isActive = item.id === activeTab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`min-h-[44px] flex-1 mx-0.5 rounded-lg flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors relative ${
                isActive
                  ? 'text-[#6D28D9] dark:text-[#F8F7FF] bg-[#8B5CF6]/14'
                  : 'text-[#5B5370] dark:text-[#A9A3BD]'
              }`}
            >
              {item.icon}
              <span className="truncate max-w-[64px]">{item.label}</span>
              {item.badgeCount && item.badgeCount > 0 ? (
                <span className="absolute top-1 right-2 min-w-[15px] h-4 px-1 rounded-full bg-[#8B5CF6] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {item.badgeCount}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Toast Container */}
      <div
        className="fixed bottom-20 md:bottom-6 left-3 right-3 sm:left-auto sm:right-4 z-50 space-y-2 sm:max-w-sm sm:w-full pointer-events-none no-print"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto p-3.5 rounded-xl border shadow-xl text-sm font-medium ${
              toast.type === 'success'
                ? 'bg-emerald-950/95 border-emerald-500/40 text-emerald-100'
                : toast.type === 'error'
                  ? 'bg-rose-950/95 border-rose-500/40 text-rose-100'
                  : 'bg-[#19152D] border-[#302747] text-[#F8F7FF]'
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </div>
  );
};
