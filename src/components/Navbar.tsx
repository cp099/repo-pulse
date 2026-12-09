import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useDashboard } from '../context/DashboardContext';
import { SPRING_SNAPPY } from '../utils/springs';
import {
  RefreshCw,
  Settings,
  FolderGit2,
  ShieldAlert,
  LogOut,
  Key,
  LayoutDashboard,
  Folders,
} from 'lucide-react';

interface NavbarProps {
  onOpenRepoManager: () => void;
  onOpenSettings: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenRepoManager, onOpenSettings }) => {
  const {
    currentUser,
    config,
    logout,
    isManualScanning,
    scanProgress,
    refreshNow,
    lastRefreshed,
    authError,
    activeTab,
    setActiveTab,
    setSelectedSummary,
    metrics,
  } = useDashboard();

  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleManualRefresh = () => {
    if (isManualScanning || cooldown > 0) return;
    setCooldown(5);
    refreshNow(true);
  };

  const handleTabClick = (tab: 'dashboard' | 'repositories') => {
    setSelectedSummary(null);
    setActiveTab(tab);
  };

  return (
    <header className="glass-chrome sticky top-0 z-30 w-full">
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Left: Brand & Apple-style Segmented Control */}
          <div className="flex items-center space-x-4 sm:space-x-6">
            <button
              onClick={() => handleTabClick('dashboard')}
              aria-label="RepoPulse Home Dashboard"
              className="flex items-center space-x-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-gh-accent-fg rounded-lg p-1 -m-1 tap-feedback"
            >
              <div className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/[0.1] flex items-center justify-center text-gh-accent-fg shadow-inner">
                <ShieldAlert className="w-4 h-4 text-gh-accent-fg" />
              </div>
              <div className="flex items-center space-x-2">
                <span className="font-semibold text-base text-[#f5f5f7] type-title">RepoPulse</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full font-mono font-semibold bg-gh-accent-subtle text-gh-accent-fg border border-gh-accent-emphasis/30 tabular-nums">
                  v1.2
                </span>
              </div>
            </button>

            {/* Segmented Control (Desktop) */}
            <nav
              aria-label="Main Navigation"
              className="hidden sm:flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/[0.08] space-x-1"
            >
              <button
                onClick={() => handleTabClick('dashboard')}
                aria-current={activeTab === 'dashboard' ? 'page' : undefined}
                className={`relative inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors min-h-[30px] tap-feedback ${
                  activeTab === 'dashboard'
                    ? 'text-[#f5f5f7]'
                    : 'text-[#8b949e] hover:text-[#f5f5f7]'
                }`}
              >
                {activeTab === 'dashboard' && (
                  <motion.span
                    layoutId="navbar-segment-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-lg bg-white/[0.11] border border-white/[0.12] shadow-sm"
                  />
                )}
                <LayoutDashboard className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">Dashboard</span>
              </button>

              <button
                onClick={() => handleTabClick('repositories')}
                aria-current={activeTab === 'repositories' ? 'page' : undefined}
                className={`relative inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors min-h-[30px] tap-feedback ${
                  activeTab === 'repositories'
                    ? 'text-[#f5f5f7]'
                    : 'text-[#8b949e] hover:text-[#f5f5f7]'
                }`}
              >
                {activeTab === 'repositories' && (
                  <motion.span
                    layoutId="navbar-segment-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-lg bg-white/[0.11] border border-white/[0.12] shadow-sm"
                  />
                )}
                <Folders className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">Repositories</span>
                <span className="relative z-10 px-1.5 py-0.2 rounded-full bg-white/[0.1] text-[10px] font-mono font-semibold text-[#f5f5f7] tabular-nums">
                  {metrics.total_tracked_repos}
                </span>
              </button>
            </nav>
          </div>

          {/* Center scan progress pill */}
          <AnimatePresence>
            {isManualScanning && (
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -4 }}
                transition={SPRING_SNAPPY}
                className="hidden lg:flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.1] text-xs text-[#c9d1d9] tabular-nums"
              >
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-gh-accent-fg" />
                <span>
                  Syncing ({scanProgress.current}/{scanProgress.total}):{' '}
                  <strong className="text-[#f5f5f7] font-mono text-[11px]">{scanProgress.repoName}</strong>
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Right actions */}
          <div className="flex items-center space-x-2 sm:space-x-2.5">
            <button
              onClick={handleManualRefresh}
              disabled={isManualScanning || cooldown > 0}
              aria-label={cooldown > 0 ? `Refresh cooldown ${cooldown}s` : 'Refresh Repositories Now'}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.1] text-[#f5f5f7] transition-colors disabled:opacity-45 min-h-[32px] tap-feedback tabular-nums"
              title={
                cooldown > 0
                  ? `Rate limit cooldown: ${cooldown}s`
                  : `Last updated: ${lastRefreshed ? lastRefreshed.toLocaleTimeString() : 'Never'}`
              }
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isManualScanning ? 'animate-spin text-gh-accent-fg' : 'text-gh-accent-fg'}`}
              />
              <span className="hidden sm:inline">
                {cooldown > 0 ? `${cooldown}s` : 'Refresh'}
              </span>
            </button>

            <button
              onClick={onOpenRepoManager}
              aria-label="Manage Tracked Repositories"
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#0a84ff] hover:bg-[#3399ff] text-white transition-colors shadow-sm shadow-[#0a84ff]/20 min-h-[32px] tap-feedback"
            >
              <FolderGit2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Track Repos</span>
              <span className="sm:hidden">Repos</span>
            </button>

            {/* User Auth Profile */}
            <div className="flex items-center space-x-2 pl-2 border-l border-white/[0.08]">
              {currentUser?.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt={currentUser.displayName || 'GitHub User'}
                  className="w-7 h-7 rounded-full border border-white/[0.15] ring-1 ring-white/[0.08]"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-white/[0.07] border border-white/[0.12] flex items-center justify-center text-xs font-bold text-gh-accent-fg">
                  {currentUser?.displayName ? currentUser.displayName[0] : <Key className="w-3.5 h-3.5 text-gh-accent-fg" />}
                </div>
              )}
              <span className="text-xs font-medium text-[#f5f5f7] hidden md:inline max-w-[120px] truncate">
                {currentUser?.displayName || (config.githubToken ? 'Connected' : 'User')}
              </span>
              <button
                onClick={logout}
                aria-label="Sign out of RepoPulse"
                className="p-1.5 rounded-lg text-[#8b949e] hover:text-gh-danger-fg hover:bg-white/[0.06] transition-colors min-h-[32px] min-w-[32px] flex items-center justify-center tap-feedback"
                title="Sign out / Disconnect"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Settings */}
            <button
              onClick={onOpenSettings}
              aria-label="Settings, API Rate Limit & Credentials"
              className="p-1.5 rounded-lg hover:bg-white/[0.08] border border-transparent hover:border-white/[0.1] text-[#c9d1d9] hover:text-[#f5f5f7] transition-colors min-h-[32px] min-w-[32px] flex items-center justify-center tap-feedback"
              title="Settings, API Rate Limit & Credentials"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Segmented Control */}
        <div className="flex sm:hidden items-center p-1 mb-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] space-x-1">
          <button
            onClick={() => handleTabClick('dashboard')}
            aria-current={activeTab === 'dashboard' ? 'page' : undefined}
            className={`relative flex-1 py-1.5 rounded-lg text-xs font-semibold text-center min-h-[34px] flex items-center justify-center space-x-1.5 tap-feedback ${
              activeTab === 'dashboard' ? 'text-[#f5f5f7]' : 'text-[#8b949e]'
            }`}
          >
            {activeTab === 'dashboard' && (
              <motion.span
                layoutId="navbar-mobile-segment"
                transition={SPRING_SNAPPY}
                className="absolute inset-0 rounded-lg bg-white/[0.11] border border-white/[0.12] shadow-sm"
              />
            )}
            <LayoutDashboard className="w-3.5 h-3.5 relative z-10" />
            <span className="relative z-10">Dashboard</span>
          </button>
          <button
            onClick={() => handleTabClick('repositories')}
            aria-current={activeTab === 'repositories' ? 'page' : undefined}
            className={`relative flex-1 py-1.5 rounded-lg text-xs font-semibold text-center min-h-[34px] flex items-center justify-center space-x-1.5 tap-feedback ${
              activeTab === 'repositories' ? 'text-[#f5f5f7]' : 'text-[#8b949e]'
            }`}
          >
            {activeTab === 'repositories' && (
              <motion.span
                layoutId="navbar-mobile-segment"
                transition={SPRING_SNAPPY}
                className="absolute inset-0 rounded-lg bg-white/[0.11] border border-white/[0.12] shadow-sm"
              />
            )}
            <Folders className="w-3.5 h-3.5 relative z-10" />
            <span className="relative z-10 tabular-nums">Repositories ({metrics.total_tracked_repos})</span>
          </button>
        </div>

        {/* Auth error banner */}
        <AnimatePresence>
          {authError && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={SPRING_SNAPPY}
              role="alert"
              className="py-1.5 px-3 mb-2 rounded-lg bg-gh-danger-subtle border border-gh-danger-fg/40 text-xs text-gh-danger-fg flex items-center justify-between overflow-hidden"
            >
              <span>{authError}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
