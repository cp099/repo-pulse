import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useDashboard } from '../context/DashboardContext';
import { SPRING_DEFAULT, SPRING_SNAPPY } from '../utils/springs';
import {
  ShieldAlert,
  LogIn,
  Key,
  Code2,
  Globe,
  RefreshCw,
  Lock,
  ArrowRight,
  ExternalLink,
  Flame,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { PrivacyPolicyModal } from './PrivacyPolicyModal';
import { TermsConditionsModal } from './TermsConditionsModal';

export const OnboardingHome: React.FC = () => {
  const { loginWithGitHub, updateConfig, authError, setAuthError } = useDashboard();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showManualPat, setShowManualPat] = useState(false);
  const [manualToken, setManualToken] = useState('');
  const [patError, setPatError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState('');

  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);

  const handleGitHubLogin = async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      await loginWithGitHub();
    } catch {
      // Handled in context
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleManualPatSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (honeypot.trim().length > 0) {
      return;
    }

    const trimmed = manualToken.trim();

    if (!trimmed) {
      setPatError('Please enter a GitHub Personal Access Token.');
      return;
    }

    if (trimmed.length < 30) {
      setPatError('Token is too short. GitHub Personal Access Tokens are at least 40 characters.');
      return;
    }

    const isValidFormat =
      trimmed.startsWith('ghp_') ||
      trimmed.startsWith('github_pat_') ||
      trimmed.startsWith('gho_') ||
      /^[a-f0-9]{40}$/i.test(trimmed);

    if (!isValidFormat) {
      setPatError(
        'Unrecognized token prefix. Classic tokens start with "ghp_" and Fine-grained tokens start with "github_pat_".'
      );
      return;
    }

    setPatError(null);
    updateConfig({ githubToken: trimmed });
  };

  return (
    <div className="min-h-screen bg-[#090c10] text-[#f5f5f7] flex flex-col font-sans selection:bg-gh-accent-emphasis selection:text-white relative overflow-x-clip">
      {/* Ambient radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[560px] bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(10,132,255,0.16),transparent)] z-0"
      />

      {/* Translucent Floating Header */}
      <header className="glass-chrome sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/[0.1] flex items-center justify-center text-gh-accent-fg shadow-inner">
              <ShieldAlert className="w-4 h-4 text-gh-accent-fg" />
            </div>
            <span className="font-semibold text-base text-[#f5f5f7] type-title">RepoPulse</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-semibold bg-gh-accent-subtle text-gh-accent-fg border border-gh-accent-emphasis/40 tabular-nums">
              v1.2
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <a
              href="https://github.com/cp099/repo-pulse"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-[#8b949e] hover:text-[#f5f5f7] transition-colors flex items-center space-x-1"
            >
              <span>GitHub</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <button
              onClick={handleGitHubLogin}
              disabled={isLoggingIn}
              aria-label="Sign in with GitHub"
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#30d158] hover:bg-[#34c759] text-[#090c10] transition-colors shadow-sm disabled:opacity-50 min-h-[32px] tap-feedback"
            >
              {isLoggingIn ? (
                <RefreshCw className="w-3 h-3 animate-spin" />
              ) : (
                <LogIn className="w-3 h-3" />
              )}
              <span>Sign In</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={SPRING_DEFAULT}
          className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full glass-surface text-xs font-medium text-[#f5f5f7] mb-7"
        >
          <span className="w-2 h-2 rounded-full bg-[#30d158] animate-pulse" />
          <span>Real-time Health, Security &amp; Build Hub for GitHub Repos</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING_DEFAULT, delay: 0.04 }}
          className="text-4xl sm:text-6xl font-bold text-[#f5f5f7] type-display max-w-3xl"
        >
          Your entire GitHub portfolio’s health,{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#58a6ff] via-[#79c0ff] to-[#30d158]">
            in a single pulse.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING_DEFAULT, delay: 0.08 }}
          className="mt-5 text-sm sm:text-lg text-[#a1a8b3] max-w-2xl leading-relaxed"
        >
          Stop navigating repository-by-repository to check the Security tab. Consolidate your{' '}
          <strong className="text-[#f5f5f7] font-semibold">Dependabot CVEs</strong>,{' '}
          <strong className="text-[#f5f5f7] font-semibold">CodeQL scanning flaws</strong>,{' '}
          <strong className="text-[#f5f5f7] font-semibold">PR conflicts</strong>, and{' '}
          <strong className="text-[#f5f5f7] font-semibold">Pages build statuses</strong> into one calm, actionable wallboard.
        </motion.p>

        {/* Auth Error Banner */}
        <AnimatePresence>
          {authError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={SPRING_SNAPPY}
              role="alert"
              className="mt-5 p-3.5 rounded-xl bg-gh-danger-subtle border border-gh-danger-fg/40 text-xs text-gh-danger-fg max-w-md w-full text-left flex items-start space-x-2"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Authentication Notice:</span> {authError}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Primary CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING_DEFAULT, delay: 0.12 }}
          className="mt-9 flex flex-col items-center w-full max-w-md"
        >
          <button
            onClick={handleGitHubLogin}
            disabled={isLoggingIn}
            aria-label="Connect GitHub Account with 1-Click OAuth"
            className="w-full inline-flex items-center justify-center space-x-2.5 px-8 py-3.5 text-base font-semibold rounded-2xl bg-[#30d158] hover:bg-[#34c759] focus-visible:ring-4 focus-visible:ring-[#30d158]/40 text-[#090c10] transition-colors shadow-lg shadow-[#30d158]/15 disabled:opacity-50 min-h-[50px] tap-feedback"
          >
            {isLoggingIn ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <LogIn className="w-5 h-5" />
            )}
            <span>Connect GitHub Account</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[#8b949e]">
            <span className="inline-flex items-center space-x-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#30d158]" />
              <span>1-Click OAuth Setup</span>
            </span>
            <span>·</span>
            <span className="inline-flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5 text-gh-accent-fg" />
              <span>Zero-Intermediary Direct API</span>
            </span>
            <span>·</span>
            <span>Free &amp; Open Source</span>
          </div>

          <div className="mt-5 pt-4 border-t border-white/[0.08] w-full text-center">
            <button
              onClick={() => setShowManualPat(!showManualPat)}
              aria-expanded={showManualPat}
              className="text-xs font-medium text-gh-accent-fg hover:text-blue-300 transition-colors inline-flex items-center space-x-1.5 focus:outline-none focus:underline tap-feedback"
            >
              <Key className="w-3.5 h-3.5" />
              <span>{showManualPat ? 'Hide Personal Access Token input' : 'Or connect via Personal Access Token (PAT)'}</span>
            </button>
          </div>
        </motion.div>

        {/* Manual PAT Accordion Form */}
        <AnimatePresence initial={false}>
          {showManualPat && (
            <motion.form
              initial={{ opacity: 0, height: 0, scale: 0.98 }}
              animate={{ opacity: 1, height: 'auto', scale: 1 }}
              exit={{ opacity: 0, height: 0, scale: 0.98 }}
              transition={SPRING_DEFAULT}
              onSubmit={handleManualPatSubmit}
              noValidate
              className="mt-4 p-5 rounded-2xl glass-surface max-w-md w-full text-left space-y-3.5 overflow-hidden"
            >
              <div className="hidden" aria-hidden="true">
                <label htmlFor="company_website_hp">Leave this empty</label>
                <input
                  id="company_website_hp"
                  name="company_website_hp"
                  type="text"
                  tabIndex={-1}
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  autoComplete="off"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="manual-pat-input" className="text-xs font-semibold text-[#f5f5f7]">
                    GitHub Personal Access Token
                  </label>
                  <a
                    href="https://github.com/settings/tokens/new?scopes=repo,security_events,actions:read&description=RepoPulse"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-gh-accent-fg hover:underline font-medium inline-flex items-center space-x-0.5"
                  >
                    <span>Generate token</span>
                    <ExternalLink className="w-2.5 h-2.5 ml-0.5" />
                  </a>
                </div>
                <input
                  id="manual-pat-input"
                  type="password"
                  value={manualToken}
                  onChange={(e) => {
                    setManualToken(e.target.value);
                    setPatError(null);
                  }}
                  aria-invalid={!!patError}
                  aria-describedby={patError ? 'pat-error-msg' : undefined}
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  className={`w-full bg-black/30 border ${
                    patError ? 'border-gh-danger-fg focus:ring-gh-danger-fg' : 'border-white/[0.12] focus:border-[#0a84ff]'
                  } rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#f5f5f7] placeholder-[#8b949e] outline-none focus:ring-1 min-h-[40px]`}
                />
                {patError && (
                  <p id="pat-error-msg" role="alert" className="text-[11px] text-gh-danger-fg font-medium mt-1.5 flex items-center space-x-1">
                    <AlertCircle className="w-3 h-3 flex-shrink-0" />
                    <span>{patError}</span>
                  </p>
                )}
              </div>
              <button
                type="submit"
                className="w-full py-2.5 text-xs font-semibold rounded-xl bg-[#0a84ff] hover:bg-[#3399ff] text-white transition-colors min-h-[40px] shadow-sm tap-feedback"
              >
                Connect with Token
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Feature Cards Bento Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING_DEFAULT, delay: 0.16 }}
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-4 w-full text-left"
        >
          <div className="p-6 rounded-2xl glass-surface hover:border-white/[0.16] transition-colors relative overflow-hidden">
            <div className="p-2.5 w-fit rounded-xl bg-gh-danger-subtle text-gh-danger-fg border border-gh-danger-fg/30 mb-4">
              <Flame className="w-5 h-5" />
            </div>
            <h2 className="text-sm font-semibold text-[#f5f5f7] type-title mb-1.5">Dependabot CVE Triage</h2>
            <p className="text-xs text-[#a1a8b3] leading-relaxed">
              Consolidate urgent Critical &amp; High vulnerabilities across all package manifests. See vulnerable version ranges, patched releases, and open direct fix pages.
            </p>
          </div>

          <div className="p-6 rounded-2xl glass-surface hover:border-white/[0.16] transition-colors relative overflow-hidden">
            <div className="p-2.5 w-fit rounded-xl bg-gh-purple-subtle text-gh-purple-fg border border-gh-purple-fg/30 mb-4">
              <Code2 className="w-5 h-5" />
            </div>
            <h2 className="text-sm font-semibold text-[#f5f5f7] type-title mb-1.5">CodeQL Static Analysis</h2>
            <p className="text-xs text-[#a1a8b3] leading-relaxed">
              Surface security flaws, SQL injection risks, and CWE violations. Pinpoint the exact file path and line number with one-click navigation to CodeQL findings.
            </p>
          </div>

          <div className="p-6 rounded-2xl glass-surface hover:border-white/[0.16] transition-colors relative overflow-hidden">
            <div className="p-2.5 w-fit rounded-xl bg-gh-accent-subtle text-gh-accent-fg border border-gh-accent-emphasis/30 mb-4">
              <Globe className="w-5 h-5" />
            </div>
            <h2 className="text-sm font-semibold text-[#f5f5f7] type-title mb-1.5">GitHub Pages &amp; Builds</h2>
            <p className="text-xs text-[#a1a8b3] leading-relaxed">
              Track static site deployment health and CI/CD workflow status. Instantly detect failed build runs and navigate straight to the error logs.
            </p>
          </div>
        </motion.div>

        {/* Security / Privacy reassurance banner */}
        <div className="mt-10 p-4 rounded-2xl glass-surface max-w-2xl w-full flex items-center space-x-3.5 text-left">
          <div className="p-2.5 rounded-full bg-white/[0.06] border border-white/[0.1] text-[#30d158] flex-shrink-0">
            <Lock className="w-4 h-4" />
          </div>
          <div className="text-xs">
            <span className="font-semibold text-[#f5f5f7]">Client-Direct &amp; Zero-Intermediary Architecture:</span>{' '}
            <span className="text-[#a1a8b3]">
              All GitHub API calls run directly between your browser and <code>api.github.com</code>. Tokens and alerts are never intercepted by third-party proxies.
            </span>
          </div>
        </div>
      </main>

      {/* Footer with Legal Links */}
      <footer className="border-t border-white/[0.07] bg-white/[0.02] py-5 text-xs text-[#8b949e] relative z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-3.5 h-3.5 text-gh-accent-fg" />
            <span className="text-[#f5f5f7] font-medium">RepoPulse</span>
            <span>· Open Source GitHub Security Operations</span>
          </div>
          <div className="flex items-center space-x-4">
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
              GitHub Source
            </a>
          </div>
        </div>
      </footer>

      <PrivacyPolicyModal isOpen={isPrivacyOpen} onClose={() => setIsPrivacyOpen(false)} />
      <TermsConditionsModal isOpen={isTermsOpen} onClose={() => setIsTermsOpen(false)} />
    </div>
  );
};
