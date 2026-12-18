import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { Sparkles, Key, Eye, Wand2, Menu, X, Zap, Sun, Moon, LogIn, LogOut } from 'lucide-react';
import { ShowcaseCampaign } from '../constants/presets';
import { getFreeUsesStatus } from '../utils/freeUses';

interface HeaderProps {
  hasMadeChoice: boolean;
  hasCustomKey: boolean;
  onOpenKeyModal: () => void;
  activeMode: 'showcase' | 'custom';
  setActiveMode: (mode: 'showcase' | 'custom') => void;
  showcaseCampaigns: ShowcaseCampaign[];
  activeShowcaseId: string;
  onSelectShowcase: (id: string) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onReturnHome?: () => void;
  user: User | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  isSigningIn: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  hasMadeChoice,
  hasCustomKey,
  onOpenKeyModal,
  activeMode,
  setActiveMode,
  showcaseCampaigns,
  activeShowcaseId,
  onSelectShowcase,
  theme,
  onToggleTheme,
  onReturnHome,
  user,
  onSignIn,
  onSignOut,
  isSigningIn,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { usesLeft } = getFreeUsesStatus();

  useEffect(() => {
    if (!hasMadeChoice) {
      setMobileMenuOpen(false);
    }
  }, [hasMadeChoice]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="border-b border-stone-200/90 dark:border-neutral-800 bg-white/90 dark:bg-neutral-950/95 backdrop-blur-md sticky top-0 z-40 transition-colors duration-300 shadow-sm dark:shadow-none">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-3 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-3">
        {/* Brand identity */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onReturnHome?.();
          }}
          className="flex items-center gap-2.5 sm:gap-3 text-left group focus:outline-none min-w-0 flex-1 xl:flex-initial"
          title="Return to Welcome Screen"
        >
          <div className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-amber-300 shadow-lg shadow-amber-500/20 text-neutral-950 group-hover:scale-105 transition-transform shrink-0">
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 fill-neutral-950" />
            <span className="absolute -bottom-1 -right-1 flex h-2.5 w-2.5 sm:h-3 sm:w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 sm:h-3 sm:w-3 bg-emerald-500"></span>
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-neutral-900 dark:text-white flex items-center gap-1 font-heading truncate">
                Imagine It<span className="text-amber-500 dark:text-amber-400">!</span>
              </h1>
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 uppercase tracking-wider shrink-0">
                Product Studio
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-neutral-500 dark:text-neutral-400 hidden sm:block truncate">
              See your product across real ads with strict visual consistency
            </p>
          </div>
        </button>

        {/* Desktop Controls (hidden on mobile/tablet below xl so controls never crowd) */}
        <div className="hidden xl:flex items-center gap-2 shrink-0">
          {hasMadeChoice && (
            <>
              {/* Main Mode Toggle */}
              <div className="inline-flex rounded-xl bg-stone-100 dark:bg-neutral-900 p-1 border border-stone-200 dark:border-neutral-800 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveMode('showcase')}
                  className={`px-3 py-1.5 rounded-lg transition-all font-semibold flex items-center gap-1.5 ${
                    activeMode === 'showcase'
                      ? 'bg-amber-500 text-neutral-950 shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Showcase Gallery</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveMode('custom')}
                  className={`px-3 py-1.5 rounded-lg transition-all font-semibold flex items-center gap-1.5 ${
                    activeMode === 'custom'
                      ? 'bg-amber-500 text-neutral-950 shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                  }`}
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>Live Studio</span>
                </button>
              </div>

              {/* Campaign Selector (always visible in navbar after choice for consistent layout) */}
              <select
                value={activeShowcaseId}
                onChange={(e) => {
                  onSelectShowcase(e.target.value);
                  setActiveMode('showcase');
                }}
                className="bg-stone-100 hover:bg-stone-200/70 dark:bg-neutral-900 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-xs rounded-xl px-3 py-2 border border-stone-300/80 dark:border-neutral-700/80 focus:border-amber-500 focus:outline-none transition-colors cursor-pointer font-medium"
                title="Switch to showcase campaign"
              >
                {showcaseCampaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    Example: {c.name}
                  </option>
                ))}
              </select>

              {/* BYOK API Key Button with Free Uses Badge right next to it */}
              <div className="flex items-center gap-2">
                {!hasCustomKey && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/15 dark:bg-amber-500/10 border border-amber-500/30 dark:border-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-bold">
                    <Zap className="w-3 h-3 text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400" />
                    <span>{usesLeft}/2 Free Uses</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={onOpenKeyModal}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                    hasCustomKey
                      ? 'bg-emerald-500/15 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
                      : 'bg-white dark:bg-neutral-900 text-amber-700 dark:text-amber-300 border-amber-500/40 dark:border-amber-500/30 hover:bg-amber-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  <Key className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                  <span>{hasCustomKey ? 'Custom Key Active' : 'Enter API Key'}</span>
                </button>
              </div>

              {/* Google Sign-In / Account Chip */}
              {user ? (
                <div className="flex items-center gap-1.5 pl-2 pr-1 py-1 rounded-xl bg-stone-100 dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 text-xs">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'User'}
                      className="w-5 h-5 rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="w-5 h-5 rounded-full bg-amber-500 text-neutral-950 font-bold flex items-center justify-center text-[10px]">
                      {(user.displayName || user.email || 'U')[0].toUpperCase()}
                    </span>
                  )}
                  <span className="text-neutral-700 dark:text-neutral-200 font-medium max-w-[90px] truncate">
                    {user.displayName?.split(' ')[0] || 'Signed In'}
                  </span>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="p-1 rounded-lg text-neutral-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-stone-200/70 dark:hover:bg-neutral-800 transition-colors"
                    title="Sign out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={isSigningIn}
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-stone-100 hover:bg-stone-200 dark:bg-neutral-900 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-stone-200 dark:border-neutral-800 flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  title="Sign in with Google to save campaigns to the cloud"
                >
                  <LogIn className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                  <span>{isSigningIn ? 'Signing in...' : 'Sign In'}</span>
                </button>
              )}
            </>
          )}

          {/* Light / Dark Mode Toggle Button (always visible) */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-neutral-900 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-stone-200 dark:border-neutral-800 transition-colors"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-amber-600" />
            )}
          </button>
        </div>

        {/* Mobile / Tablet Quick Theme + Sandwich (Hamburger) Toggle Button */}
        <div className="xl:hidden flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-neutral-900 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-stone-200 dark:border-neutral-800 transition-colors"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5 text-amber-400" />
            ) : (
              <Moon className="w-5 h-5 text-amber-600" />
            )}
          </button>

          {hasMadeChoice && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-neutral-900 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-stone-200 dark:border-neutral-800 transition-colors focus:outline-none"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 sm:w-6 sm:h-6 text-amber-600 dark:text-amber-400" />
              ) : (
                <Menu className="w-5 h-5 sm:w-6 sm:h-6 text-amber-600 dark:text-amber-400" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Backdrop overlay when mobile menu is open */}
      {hasMadeChoice && mobileMenuOpen && (
        <div
          className="xl:hidden fixed inset-0 top-[61px] sm:top-[69px] bg-black/30 backdrop-blur-[1px] z-30"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sandwich Dropdown Menu for Mobile & Tablet */}
      {hasMadeChoice && mobileMenuOpen && (
        <div className="xl:hidden absolute left-0 right-0 top-full z-40 border-b border-t border-stone-200 dark:border-neutral-800/80 bg-white dark:bg-neutral-950 p-4 space-y-4 shadow-2xl max-h-[calc(100dvh-4.5rem)] overflow-y-auto">
          {/* Mode Switcher */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider block">
              Studio Mode
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveMode('showcase');
                  setMobileMenuOpen(false);
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${
                  activeMode === 'showcase'
                    ? 'bg-amber-500 text-neutral-950 border-amber-500 shadow'
                    : 'bg-stone-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 border-stone-200 dark:border-neutral-800'
                }`}
              >
                <Eye className="w-4 h-4" />
                <span>Showcase</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveMode('custom');
                  setMobileMenuOpen(false);
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${
                  activeMode === 'custom'
                    ? 'bg-amber-500 text-neutral-950 border-amber-500 shadow'
                    : 'bg-stone-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 border-stone-200 dark:border-neutral-800'
                }`}
              >
                <Wand2 className="w-4 h-4" />
                <span>Live Studio</span>
              </button>
            </div>
          </div>

          {/* Campaign Selector (always visible for consistent menu) */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider block">
              Showcase Examples
            </span>
            <select
              value={activeShowcaseId}
              onChange={(e) => {
                onSelectShowcase(e.target.value);
                setActiveMode('showcase');
                setMobileMenuOpen(false);
              }}
              className="w-full bg-stone-100 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 text-xs rounded-xl p-2.5 border border-stone-300/80 dark:border-neutral-700/80 focus:border-amber-500 focus:outline-none"
            >
              {showcaseCampaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  Example: {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* API Key Action */}
          <div className="pt-2 border-t border-stone-200 dark:border-neutral-900 flex items-center justify-between flex-wrap gap-2">
            {!hasCustomKey ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/15 dark:bg-amber-500/10 border border-amber-500/30 dark:border-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-bold">
                <Zap className="w-3 h-3 text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400" />
                <span>{usesLeft}/2 Free Uses Left</span>
              </span>
            ) : (
              <span className="text-xs text-neutral-500 dark:text-neutral-400">Custom Generations:</span>
            )}
            <button
              type="button"
              onClick={() => {
                onOpenKeyModal();
                setMobileMenuOpen(false);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
                hasCustomKey
                  ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                  : 'bg-amber-500 text-neutral-950 border-amber-500'
              }`}
            >
              <Key className="w-3.5 h-3.5" />
              <span>{hasCustomKey ? 'Key Active' : 'Enter API Key'}</span>
            </button>
          </div>

          {/* Google Account Action */}
          <div className="pt-2 border-t border-stone-200 dark:border-neutral-900 flex items-center justify-between gap-2">
            {user ? (
              <>
                <span className="text-xs text-neutral-700 dark:text-neutral-300 truncate min-w-0 flex-1">
                  Signed in: <strong>{user.email || user.displayName || 'Google User'}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onSignOut();
                    setMobileMenuOpen(false);
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-stone-100 dark:bg-neutral-900 text-red-600 dark:text-red-400 border border-stone-200 dark:border-neutral-800 flex items-center gap-1 shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <>
                <span className="text-xs text-neutral-500 dark:text-neutral-400">Cloud Sync:</span>
                <button
                  type="button"
                  onClick={() => {
                    onSignIn();
                    setMobileMenuOpen(false);
                  }}
                  disabled={isSigningIn}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-stone-100 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 border border-stone-200 dark:border-neutral-800 flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                >
                  <LogIn className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                  <span>{isSigningIn ? 'Signing in...' : 'Sign in with Google'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
