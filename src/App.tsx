import React, { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Navbar } from './components/Navbar';
import { ExecutiveDashboard } from './components/ExecutiveDashboard';
import { FilterToolbar } from './components/FilterToolbar';
import { RepoTable } from './components/RepoTable';
import { RepoGrid } from './components/RepoGrid';
import { AlertPage } from './components/AlertPage';
import { RepoManagementModal } from './components/RepoManagementModal';
import { SettingsModal } from './components/SettingsModal';
import { OnboardingHome } from './components/OnboardingHome';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { TermsConditionsModal } from './components/TermsConditionsModal';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { NotFoundPage } from './components/NotFoundPage';
import { useDashboard } from './context/DashboardContext';
import { SPRING_DEFAULT } from './utils/springs';
import { ShieldCheck } from 'lucide-react';

export const AppContent: React.FC = () => {
  const {
    isAuthenticated,
    selectedSummary,
    setSelectedSummary,
    activeTab,
    viewMode,
  } = useDashboard();

  const [isRepoManagerOpen, setIsRepoManagerOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);

  const anyModalOpen = isRepoManagerOpen || isSettingsOpen || isPrivacyOpen || isTermsOpen;

  // Check if current URL requests a 404 error view
  const [isNotFound, setIsNotFound] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('view') === '404' || params.get('status') === '404' || window.location.pathname.endsWith('/404');
    } catch {
      return false;
    }
  });

  // Custom 404 Page View
  if (isNotFound) {
    return (
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-[#090c10] text-[#f5f5f7] flex flex-col font-sans">
          <header className="glass-chrome sticky top-0 z-30 h-14 flex items-center px-6">
            <div className="flex items-center space-x-2.5">
              <ShieldCheck className="w-5 h-5 text-gh-accent-fg" />
              <span className="font-semibold text-base tracking-tight">RepoPulse</span>
            </div>
          </header>
          <main className="flex-1 flex items-center justify-center">
            <NotFoundPage
              onReturnHome={() => {
                window.history.replaceState(null, '', window.location.pathname.replace(/\/404$/, '') || './');
                setIsNotFound(false);
              }}
            />
          </main>
        </div>
      </MotionConfig>
    );
  }

  // Unauthenticated landing page
  if (!isAuthenticated) {
    return (
      <MotionConfig reducedMotion="user">
        <OnboardingHome />
        <CookieConsentBanner onOpenPrivacy={() => setIsPrivacyOpen(true)} />
        <PrivacyPolicyModal isOpen={isPrivacyOpen} onClose={() => setIsPrivacyOpen(false)} />
        <TermsConditionsModal isOpen={isTermsOpen} onClose={() => setIsTermsOpen(false)} />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#090c10] text-[#f5f5f7] flex flex-col font-sans selection:bg-gh-accent-emphasis selection:text-white w-full relative overflow-x-clip">
        {/* Ambient radial depth behind translucent chrome */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_75%_50%_at_50%_-10%,rgba(56,139,253,0.12),transparent)] z-0"
        />

        {/* Background layer scales subtly back when a modal sheet is presented */}
        <motion.div
          animate={anyModalOpen ? { scale: 0.985, opacity: 0.72 } : { scale: 1, opacity: 1 }}
          transition={SPRING_DEFAULT}
          className="relative z-10 flex flex-col min-h-screen origin-top will-change-transform"
        >
          {/* Top Translucent Navbar */}
          <Navbar
            onOpenRepoManager={() => setIsRepoManagerOpen(true)}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />

          {/* Main Content Area with Spatial Transitions */}
          <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <AnimatePresence mode="wait" initial={false}>
              {selectedSummary ? (
                <motion.div
                  key={`alert-${selectedSummary.repo.id}`}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 24 }}
                  transition={SPRING_DEFAULT}
                >
                  <AlertPage
                    summary={selectedSummary}
                    onBack={() => setSelectedSummary(null)}
                  />
                </motion.div>
              ) : activeTab === 'dashboard' ? (
                <motion.div
                  key="view-dashboard"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={SPRING_DEFAULT}
                >
                  <ExecutiveDashboard />
                </motion.div>
              ) : (
                <motion.div
                  key="view-repositories"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={SPRING_DEFAULT}
                  className="space-y-5"
                >
                  <FilterToolbar />
                  {viewMode === 'grid' ? <RepoGrid /> : <RepoTable />}
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          {/* Footer */}
          <footer className="border-t border-white/[0.07] bg-white/[0.02] py-5 text-xs text-[#8b949e] mt-10 w-full">
            <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-gh-accent-fg" />
                <span className="text-[#f5f5f7] font-medium">RepoPulse</span>
                <span>· Automated GitHub Security &amp; Health Operations</span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                <button
                  onClick={() => setIsPrivacyOpen(true)}
                  className="hover:text-[#f5f5f7] transition-colors underline-offset-2 hover:underline tap-feedback"
                >
                  Privacy Policy
                </button>
                <span>·</span>
                <button
                  onClick={() => setIsTermsOpen(true)}
                  className="hover:text-[#f5f5f7] transition-colors underline-offset-2 hover:underline tap-feedback"
                >
                  Terms &amp; Conditions
                </button>
                <span>·</span>
                <a
                  href="https://github.com/cp099/repo-pulse"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#f5f5f7] transition-colors underline-offset-2 hover:underline"
                >
                  GitHub Repository
                </a>
                <span>·</span>
                <a
                  href="https://docs.github.com/en/code-security"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#f5f5f7] transition-colors underline-offset-2 hover:underline"
                >
                  Security Docs
                </a>
              </div>
            </div>
          </footer>
        </motion.div>

        {/* Modal Sheets */}
        <RepoManagementModal
          isOpen={isRepoManagerOpen}
          onClose={() => setIsRepoManagerOpen(false)}
        />
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
        />
        <PrivacyPolicyModal
          isOpen={isPrivacyOpen}
          onClose={() => setIsPrivacyOpen(false)}
        />
        <TermsConditionsModal
          isOpen={isTermsOpen}
          onClose={() => setIsTermsOpen(false)}
        />

        {/* Cookie Consent Banner */}
        <CookieConsentBanner onOpenPrivacy={() => setIsPrivacyOpen(true)} />
      </div>
    </MotionConfig>
  );
};
