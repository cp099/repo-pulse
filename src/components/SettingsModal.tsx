import React, { useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { ModalSheet } from './ModalSheet';
import {
  X,
  Key,
  Cloud,
  Clock,
  CheckCircle2,
  Shield,
  Zap,
  Info,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { config, updateConfig, refreshNow, rateLimit } = useDashboard();

  const [token, setToken] = useState(config.githubToken || '');
  const [interval, setInterval] = useState(config.autoRefreshInterval || 120000);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSave = () => {
    const trimmedToken = token.trim();

    if (trimmedToken.length > 0) {
      if (trimmedToken.length < 30) {
        setValidationError('Token appears too short (must be at least 30 characters).');
        return;
      }
      const isValid =
        trimmedToken.startsWith('ghp_') ||
        trimmedToken.startsWith('github_pat_') ||
        trimmedToken.startsWith('gho_') ||
        /^[a-f0-9]{40}$/i.test(trimmedToken);
      if (!isValid) {
        setValidationError('Invalid token prefix. Use "ghp_" for classic or "github_pat_" for fine-grained.');
        return;
      }
    }

    setValidationError(null);

    updateConfig({
      githubToken: trimmedToken,
      autoRefreshInterval: Math.max(0, Number(interval)),
    });

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
      refreshNow(true);
    }, 600);
  };

  const resetTimeStr = new Date(rateLimit.reset * 1000).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const apiPercent = Math.max(0, Math.min(100, Math.round((rateLimit.remaining / rateLimit.limit) * 100)));

  return (
    <ModalSheet isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-xl" maxHeightClass="max-h-[90vh]">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between bg-white/[0.02]">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-white/[0.06] border border-white/[0.1] text-[#0a84ff]">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#f5f5f7] type-title">Settings &amp; Operations</h3>
            <p className="text-xs text-[#8b949e]">API quota, refresh frequency, and credentials</p>
          </div>
        </div>
        <button
          onClick={onClose}
          aria-label="Close settings"
          className="p-1.5 rounded-xl text-[#8b949e] hover:text-[#f5f5f7] hover:bg-white/[0.08] transition-colors tap-feedback"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Form Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* 1. GitHub API Rate Limit Info Card */}
        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08] space-y-2.5 tabular-nums">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1.5">
              <Zap className="w-4 h-4 text-[#ffd60a]" />
              <span className="text-xs font-semibold text-[#f5f5f7]">GitHub API Hourly Rate Limit</span>
            </div>
            <span className="font-mono text-xs font-bold text-[#f5f5f7]">
              {rateLimit.remaining.toLocaleString()} / {rateLimit.limit.toLocaleString()}
            </span>
          </div>

          <div className="w-full bg-white/[0.08] rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 rounded-full ${
                apiPercent > 40 ? 'bg-[#30d158]' : apiPercent > 15 ? 'bg-[#ffd60a]' : 'bg-[#ff453a]'
              }`}
              style={{ width: `${apiPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#a1a8b3]">
            <span>{apiPercent}% quota remaining</span>
            <span>Resets at {resetTimeStr}</span>
          </div>

          <div className="pt-2.5 border-t border-white/[0.07] text-[11px] text-[#a1a8b3] flex items-start space-x-1.5">
            <Info className="w-3.5 h-3.5 text-[#0a84ff] flex-shrink-0 mt-0.5" />
            <span>
              <strong>What is this count?</strong> GitHub grants each authenticated user a bucket of 5,000 API requests per hour. RepoPulse scans your repos efficiently and queries only when needed. The bucket refills every 60 minutes.
            </span>
          </div>
        </div>

        {/* 2. Auto-Refresh Interval */}
        <div className="space-y-1.5">
          <label htmlFor="refresh-interval-select" className="text-xs font-semibold text-[#f5f5f7] flex items-center space-x-1.5">
            <Clock className="w-3.5 h-3.5 text-[#0a84ff]" />
            <span>Silent Background Refresh Frequency</span>
          </label>
          <select
            id="refresh-interval-select"
            value={interval}
            onChange={(e) => setInterval(Number(e.target.value))}
            className="w-full bg-black/30 border border-white/[0.12] focus:border-[#0a84ff] rounded-xl px-3.5 py-2.5 text-xs text-[#f5f5f7] outline-none cursor-pointer min-h-[40px]"
          >
            <option value={60000} className="bg-[#161b22]">Every 1 minute (Fastest)</option>
            <option value={120000} className="bg-[#161b22]">Every 2 minutes (Recommended)</option>
            <option value={300000} className="bg-[#161b22]">Every 5 minutes</option>
            <option value={600000} className="bg-[#161b22]">Every 10 minutes</option>
            <option value={0} className="bg-[#161b22]">Manual refresh only</option>
          </select>
          <p className="text-[11px] text-[#8b949e]">
            Background updates execute completely silently without interface interruptions.
          </p>
        </div>

        {/* 3. GitHub Token Override */}
        <div className="space-y-2 pt-3 border-t border-white/[0.08]">
          <div className="flex items-center justify-between">
            <label htmlFor="pat-override-input" className="text-xs font-semibold text-[#f5f5f7] flex items-center space-x-1.5">
              <Key className="w-3.5 h-3.5 text-[#0a84ff]" />
              <span>Personal Access Token (PAT Override)</span>
            </label>
            <a
              href="https://github.com/settings/tokens/new?scopes=repo,security_events,actions:read&description=RepoPulse"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] text-[#58a6ff] hover:underline inline-flex items-center space-x-0.5"
            >
              <span>Generate token</span>
              <ExternalLink className="w-2.5 h-2.5 ml-0.5" />
            </a>
          </div>

          <input
            id="pat-override-input"
            type="password"
            value={token}
            onChange={(e) => {
              setToken(e.target.value);
              setValidationError(null);
            }}
            aria-invalid={!!validationError}
            placeholder="ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxx"
            className={`w-full bg-black/30 border ${
              validationError ? 'border-[#ff453a]' : 'border-white/[0.12] focus:border-[#0a84ff]'
            } rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#f5f5f7] placeholder-[#8b949e] outline-none min-h-[40px]`}
          />

          {validationError && (
            <p role="alert" className="text-[11px] text-[#ff453a] font-medium flex items-center space-x-1">
              <AlertCircle className="w-3 h-3 flex-shrink-0" />
              <span>{validationError}</span>
            </p>
          )}

          <p className="text-[11px] text-[#8b949e]">
            If signed in via GitHub OAuth, this token is managed automatically. You can paste a custom PAT here if you want to override permissions.
          </p>
        </div>

        {/* 4. Firebase Cloud Sync Status */}
        <div className="pt-3 border-t border-white/[0.08]">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold text-[#f5f5f7] flex items-center space-x-1.5">
                  <Cloud className="w-3.5 h-3.5 text-[#0a84ff]" />
                  <span>Firebase Cloud Sync</span>
                </span>
                <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-gh-success-subtle text-[#30d158] border border-[#30d158]/30">
                  <CheckCircle2 className="w-2.5 h-2.5" />
                  <span>Active (repopulse-app-71baa)</span>
                </span>
              </div>
              <p className="text-[11px] text-[#8b949e] mt-1">
                Synchronizes your monitored repositories and alert snapshots to production Firestore securely.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-white/[0.08] bg-white/[0.02] flex items-center justify-between">
        <div>
          {savedSuccess && (
            <span className="text-xs text-[#30d158] flex items-center space-x-1 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Settings saved!</span>
            </span>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.1] text-[#f5f5f7] transition-colors min-h-[36px] tap-feedback"
          >
            Close
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#0a84ff] hover:bg-[#3399ff] text-white transition-colors shadow-sm min-h-[36px] tap-feedback"
          >
            Save Changes
          </button>
        </div>
      </div>
    </ModalSheet>
  );
};
