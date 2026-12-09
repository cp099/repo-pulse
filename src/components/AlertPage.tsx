import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RepoHealthSummary } from '../types';
import { LanguageBreakdown } from './LanguageBreakdown';
import { SPRING_DEFAULT, SPRING_SNAPPY } from '../utils/springs';
import {
  ArrowLeft,
  ExternalLink,
  ShieldAlert,
  Code2,
  Globe,
  Package,
  FileCode,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronRight,
  Flame,
  AlertTriangle,
  GitCommit,
  GitPullRequest,
  GitMerge,
  AlertCircle,
  Lock,
  Copy,
  Check,
} from 'lucide-react';

interface AlertPageProps {
  summary: RepoHealthSummary;
  onBack: () => void;
}

type AlertTab = 'dependabot' | 'codeql' | 'pull_requests' | 'pages';

export const AlertPage: React.FC<AlertPageProps> = ({ summary, onBack }) => {
  const { repo, features, dependabot_alerts, code_scanning_alerts } = summary;
  const pullRequests = summary.pull_requests || [];

  const [activeTab, setActiveTab] = useState<AlertTab>('dependabot');
  const [expandedDependabot, setExpandedDependabot] = useState<Set<number>>(new Set([dependabot_alerts[0]?.number]));
  const [expandedCodeQL, setExpandedCodeQL] = useState<Set<number>>(new Set([code_scanning_alerts[0]?.number]));
  const [expandedPRs, setExpandedPRs] = useState<Set<number>>(new Set([pullRequests[0]?.number]));
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleDependabot = (alertNumber: number) => {
    setExpandedDependabot((prev) => {
      const next = new Set(prev);
      if (next.has(alertNumber)) next.delete(alertNumber);
      else next.add(alertNumber);
      return next;
    });
  };

  const toggleCodeQL = (alertNumber: number) => {
    setExpandedCodeQL((prev) => {
      const next = new Set(prev);
      if (next.has(alertNumber)) next.delete(alertNumber);
      else next.add(alertNumber);
      return next;
    });
  };

  const togglePR = (prNumber: number) => {
    setExpandedPRs((prev) => {
      const next = new Set(prev);
      if (next.has(prNumber)) next.delete(prNumber);
      else next.add(prNumber);
      return next;
    });
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Top Navigation & Back Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center space-x-2 text-xs font-semibold text-[#58a6ff] hover:underline group tap-feedback"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to Dashboard</span>
        </button>

        <a
          href={`${repo.html_url}/security`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.1] text-[#f5f5f7] transition-colors shadow-sm tap-feedback"
        >
          <span>Open GitHub Security Center</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Repository Header Plinth */}
      <div className="p-6 rounded-3xl glass-surface space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3.5">
            <div className="p-3 rounded-2xl bg-white/[0.06] border border-white/[0.1] text-[#0a84ff] shadow-inner">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2.5 flex-wrap gap-y-1">
                <h1 className="text-xl sm:text-2xl font-bold text-[#f5f5f7] type-title">
                  {repo.name}
                </h1>
                <span className="text-xs px-2.5 py-0.5 rounded-full font-mono bg-white/[0.06] text-[#8b949e] border border-white/[0.1] flex items-center space-x-1">
                  {repo.private ? <Lock className="w-3 h-3 text-[#ffd60a]" /> : <Globe className="w-3 h-3" />}
                  <span>{repo.private ? 'Private' : 'Public'}</span>
                </span>
              </div>
              <p className="text-xs text-[#8b949e] font-mono mt-1">
                {repo.full_name} · default branch: <strong className="text-[#f5f5f7]">{repo.default_branch}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {summary.critical_count > 0 ? (
              <span className="px-3 py-1 rounded-full text-xs font-bold font-mono bg-gh-danger-subtle text-[#ff453a] border border-[#ff453a]/40 flex items-center space-x-1.5 tabular-nums">
                <Flame className="w-3.5 h-3.5" />
                <span>Action Required: {summary.critical_count} Critical CVE</span>
              </span>
            ) : summary.high_count > 0 ? (
              <span className="px-3 py-1 rounded-full text-xs font-semibold font-mono bg-gh-severe-subtle text-gh-severe-fg border border-gh-severe-fg/30 flex items-center space-x-1.5 tabular-nums">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{summary.high_count} High Severity CVEs</span>
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full text-xs font-medium font-mono bg-gh-success-subtle text-[#30d158] border border-[#30d158]/30 flex items-center space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Security Checks Clean</span>
              </span>
            )}
          </div>
        </div>

        {repo.description && (
          <p className="text-xs sm:text-sm text-[#a1a8b3] max-w-3xl leading-relaxed pt-3 border-t border-white/[0.07]">
            {repo.description}
          </p>
        )}

        <div className="pt-3 border-t border-white/[0.07]">
          <LanguageBreakdown
            languages={summary.languages}
            primaryLanguage={summary.primary_language || repo.language}
            mode="card"
          />
        </div>
      </div>

      {/* Segmented Tabs Navigation */}
      <div className="flex items-center p-1 rounded-2xl bg-white/[0.04] border border-white/[0.08] overflow-x-auto scrollbar-none space-x-1">
        {(
          [
            {
              id: 'dependabot' as AlertTab,
              label: 'Dependabot Alerts',
              icon: <Package className="w-4 h-4 text-gh-purple-fg" />,
              badge: dependabot_alerts.length,
            },
            {
              id: 'codeql' as AlertTab,
              label: 'CodeQL Scanning',
              icon: <Code2 className="w-4 h-4 text-[#0a84ff]" />,
              badge: code_scanning_alerts.length,
            },
            {
              id: 'pull_requests' as AlertTab,
              label: 'Pull Requests',
              icon: <GitPullRequest className="w-4 h-4 text-[#0a84ff]" />,
              badge: pullRequests.length,
              dot: summary.has_pr_conflicts ? 'bg-[#ffd60a]' : undefined,
            },
            {
              id: 'pages' as AlertTab,
              label: 'Pages & Builds',
              icon: <Globe className="w-4 h-4 text-[#30d158]" />,
              dot: features.pages_enabled
                ? features.pages_status === 'built'
                  ? 'bg-[#30d158]'
                  : 'bg-[#ff453a]'
                : undefined,
            },
          ] as {
            id: AlertTab;
            label: string;
            icon: React.ReactNode;
            badge?: number;
            dot?: string;
          }[]
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center space-x-2 py-2 px-4 text-xs font-semibold rounded-xl whitespace-nowrap transition-colors tap-feedback ${
                isActive ? 'text-[#f5f5f7]' : 'text-[#8b949e] hover:text-[#f5f5f7]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="alert-tab-pill"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-xl bg-white/[0.11] border border-white/[0.12] shadow-sm"
                />
              )}
              <span className="relative z-10 flex items-center">{tab.icon}</span>
              <span className="relative z-10">{tab.label}</span>
              {typeof tab.badge === 'number' && (
                <span className="relative z-10 px-2 py-0.2 rounded-full bg-white/[0.08] border border-white/[0.08] text-[11px] font-mono tabular-nums">
                  {tab.badge}
                </span>
              )}
              {tab.dot && <span className={`relative z-10 w-2 h-2 rounded-full ${tab.dot}`} />}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <AnimatePresence mode="wait" initial={false}>
        {/* 1. Dependabot Tab */}
        {activeTab === 'dependabot' && (
          <motion.div
            key="tab-dependabot"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={SPRING_SNAPPY}
            className="space-y-3"
          >
            {dependabot_alerts.length === 0 ? (
              <div className="p-12 text-center rounded-3xl glass-surface">
                <CheckCircle2 className="w-10 h-10 text-[#30d158] mx-auto mb-3" />
                <h3 className="text-sm font-semibold text-[#f5f5f7]">No Open Dependabot Vulnerabilities</h3>
                <p className="text-xs text-[#8b949e] mt-1 max-w-md mx-auto">
                  All dependencies in this repository are up-to-date and have no known security advisories.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="text-xs text-[#8b949e] flex items-center justify-between pb-1">
                  <span className="tabular-nums">Showing {dependabot_alerts.length} open vulnerabilities. Click any issue to expand details:</span>
                  <div className="space-x-2">
                    <button
                      onClick={() => setExpandedDependabot(new Set(dependabot_alerts.map((a) => a.number)))}
                      className="text-[#58a6ff] hover:underline tap-feedback"
                    >
                      Expand All
                    </button>
                    <span>·</span>
                    <button
                      onClick={() => setExpandedDependabot(new Set())}
                      className="text-[#58a6ff] hover:underline tap-feedback"
                    >
                      Collapse All
                    </button>
                  </div>
                </div>

                {dependabot_alerts.map((alert) => {
                  const isExpanded = expandedDependabot.has(alert.number);
                  const severity = alert.security_advisory?.severity || 'low';

                  return (
                    <div
                      key={alert.number}
                      className={`rounded-2xl glass-surface transition-colors overflow-hidden ${
                        isExpanded ? 'border-white/[0.16]' : 'hover:border-white/[0.14]'
                      }`}
                    >
                      <div
                        onClick={() => toggleDependabot(alert.number)}
                        className="p-4 flex items-start sm:items-center justify-between gap-3 cursor-pointer select-none group"
                      >
                        <div className="flex items-start sm:items-center space-x-3 min-w-0">
                          <motion.span
                            animate={{ rotate: isExpanded ? 90 : 0 }}
                            transition={SPRING_SNAPPY}
                            className="text-[#8b949e] group-hover:text-[#f5f5f7] mt-0.5 sm:mt-0 flex-shrink-0"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </motion.span>

                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase type-micro font-mono flex-shrink-0 ${
                              severity === 'critical'
                                ? 'bg-gh-danger-subtle text-[#ff453a] border border-[#ff453a]/40'
                                : severity === 'high'
                                ? 'bg-gh-severe-subtle text-gh-severe-fg border border-gh-severe-fg/30'
                                : 'bg-gh-warning-subtle text-[#ffd60a] border border-[#ffd60a]/30'
                            }`}
                          >
                            {severity}
                          </span>

                          <div className="min-w-0">
                            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                              <span className="font-mono text-xs font-bold text-[#f5f5f7]">
                                {alert.dependency?.package?.name}
                              </span>
                              <span className="text-xs text-[#a1a8b3] font-medium line-clamp-1">
                                {alert.security_advisory?.summary}
                              </span>
                            </div>
                            <span className="text-[11px] text-[#8b949e] font-mono block mt-0.5">
                              {alert.dependency?.manifest_path}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 flex-shrink-0">
                          {alert.security_advisory?.cve_id && (
                            <span className="hidden md:inline text-[11px] font-mono text-[#58a6ff] px-2 py-0.5 rounded-md bg-gh-accent-subtle/40 border border-gh-accent-emphasis/25 tabular-nums">
                              {alert.security_advisory.cve_id}
                            </span>
                          )}

                          <a
                            href={alert.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center space-x-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#30d158] hover:bg-[#34c759] text-[#090c10] transition-colors shadow-sm tap-feedback"
                            title="Open this vulnerability directly on GitHub to fix or dismiss"
                          >
                            <span>Fix on GitHub</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>

                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={SPRING_DEFAULT}
                            className="overflow-hidden"
                          >
                            <div className="px-5 pb-5 pt-3 border-t border-white/[0.07] space-y-4 text-xs bg-black/20">
                              {alert.security_advisory?.description && (
                                <div>
                                  <h4 className="text-[10px] font-semibold text-[#8b949e] uppercase type-micro mb-1.5">
                                    Advisory Description
                                  </h4>
                                  <p className="text-xs text-[#e5e5ea] leading-relaxed whitespace-pre-line bg-white/[0.04] p-3.5 rounded-xl border border-white/[0.08]">
                                    {alert.security_advisory.description}
                                  </p>
                                </div>
                              )}

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
                                <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                                  <span className="text-[10px] text-[#8b949e] uppercase font-semibold block mb-1 type-micro">
                                    Vulnerable Versions
                                  </span>
                                  <span className="font-mono text-xs font-bold text-[#ff453a]">
                                    {alert.security_vulnerability?.vulnerable_version_range || 'Unknown'}
                                  </span>
                                </div>

                                <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                                  <span className="text-[10px] text-[#8b949e] uppercase font-semibold block mb-1 type-micro">
                                    Patched In
                                  </span>
                                  <span className="font-mono text-xs font-bold text-[#30d158]">
                                    {alert.security_vulnerability?.first_patched_version?.identifier || 'No fix available yet'}
                                  </span>
                                </div>

                                <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                                  <span className="text-[10px] text-[#8b949e] uppercase font-semibold block mb-1 type-micro">
                                    CVSS Score
                                  </span>
                                  <span className="font-mono text-xs font-bold text-[#f5f5f7]">
                                    {alert.security_advisory?.cvss?.score
                                      ? `${alert.security_advisory.cvss.score} / 10.0`
                                      : 'N/A'}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center space-x-3 text-xs pt-1">
                                {alert.security_advisory?.ghsa_id && (
                                  <button
                                    onClick={() => handleCopy(alert.security_advisory.ghsa_id)}
                                    className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/[0.1] hover:text-[#f5f5f7] text-[#8b949e] font-mono text-[11px] tap-feedback"
                                  >
                                    {copiedId === alert.security_advisory.ghsa_id ? (
                                      <Check className="w-3 h-3 text-[#30d158]" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                    <span>{alert.security_advisory.ghsa_id}</span>
                                  </button>
                                )}

                                {alert.security_advisory?.cve_id && (
                                  <button
                                    onClick={() => handleCopy(alert.security_advisory.cve_id!)}
                                    className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/[0.1] hover:text-[#f5f5f7] text-[#8b949e] font-mono text-[11px] tap-feedback"
                                  >
                                    {copiedId === alert.security_advisory.cve_id ? (
                                      <Check className="w-3 h-3 text-[#30d158]" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                    <span>{alert.security_advisory.cve_id}</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {/* 2. CodeQL Tab */}
        {activeTab === 'codeql' && (
          <motion.div
            key="tab-codeql"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={SPRING_SNAPPY}
            className="space-y-3"
          >
            {code_scanning_alerts.length === 0 ? (
              <div className="p-12 text-center rounded-3xl glass-surface">
                <CheckCircle2 className="w-10 h-10 text-[#30d158] mx-auto mb-3" />
                <h3 className="text-sm font-semibold text-[#f5f5f7]">No Open Code Scanning Findings</h3>
                <p className="text-xs text-[#8b949e] mt-1 max-w-md mx-auto">
                  CodeQL static code analysis discovered 0 security vulnerabilities in this codebase.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="text-xs text-[#8b949e] flex items-center justify-between pb-1">
                  <span className="tabular-nums">Showing {code_scanning_alerts.length} static analysis findings. Click any issue to expand details:</span>
                  <div className="space-x-2">
                    <button
                      onClick={() => setExpandedCodeQL(new Set(code_scanning_alerts.map((a) => a.number)))}
                      className="text-[#58a6ff] hover:underline tap-feedback"
                    >
                      Expand All
                    </button>
                    <span>·</span>
                    <button
                      onClick={() => setExpandedCodeQL(new Set())}
                      className="text-[#58a6ff] hover:underline tap-feedback"
                    >
                      Collapse All
                    </button>
                  </div>
                </div>

                {code_scanning_alerts.map((alert) => {
                  const isExpanded = expandedCodeQL.has(alert.number);

                  return (
                    <div
                      key={alert.number}
                      className={`rounded-2xl glass-surface transition-colors overflow-hidden ${
                        isExpanded ? 'border-white/[0.16]' : 'hover:border-white/[0.14]'
                      }`}
                    >
                      <div
                        onClick={() => toggleCodeQL(alert.number)}
                        className="p-4 flex items-start sm:items-center justify-between gap-3 cursor-pointer select-none group"
                      >
                        <div className="flex items-start sm:items-center space-x-3 min-w-0">
                          <motion.span
                            animate={{ rotate: isExpanded ? 90 : 0 }}
                            transition={SPRING_SNAPPY}
                            className="text-[#8b949e] group-hover:text-[#f5f5f7] mt-0.5 sm:mt-0 flex-shrink-0"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </motion.span>

                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase type-micro font-mono flex-shrink-0 ${
                              alert.rule?.severity === 'error'
                                ? 'bg-gh-danger-subtle text-[#ff453a] border border-[#ff453a]/40'
                                : 'bg-gh-warning-subtle text-[#ffd60a] border border-[#ffd60a]/30'
                            }`}
                          >
                            {alert.rule?.severity || 'CodeQL'}
                          </span>

                          <div className="min-w-0">
                            <span className="font-mono text-xs font-bold text-[#f5f5f7] block truncate">
                              {alert.rule?.name || alert.rule?.id}
                            </span>
                            {alert.most_recent_instance?.location && (
                              <span className="text-[11px] text-[#8b949e] font-mono block mt-0.5 truncate">
                                {alert.most_recent_instance.location.path}#L{alert.most_recent_instance.location.start_line}
                              </span>
                            )}
                          </div>
                        </div>

                        <a
                          href={alert.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center space-x-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#0a84ff] hover:bg-[#3399ff] text-white transition-colors shadow-sm flex-shrink-0 tap-feedback"
                          title="Open CodeQL alert in GitHub"
                        >
                          <span>View in CodeQL</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>

                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={SPRING_DEFAULT}
                            className="overflow-hidden"
                          >
                            <div className="px-5 pb-5 pt-3 border-t border-white/[0.07] space-y-3 text-xs bg-black/20">
                              <p className="text-xs text-[#e5e5ea] leading-relaxed bg-white/[0.04] p-3.5 rounded-xl border border-white/[0.08]">
                                {alert.rule?.description}
                              </p>

                              {alert.most_recent_instance?.location && (
                                <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.08] font-mono text-xs flex items-center space-x-2 text-[#8b949e] tabular-nums">
                                  <FileCode className="w-4 h-4 text-[#0a84ff] flex-shrink-0" />
                                  <span className="text-[#f5f5f7]">
                                    {alert.most_recent_instance.location.path}
                                  </span>
                                  <span className="text-[#58a6ff]">
                                    :lines {alert.most_recent_instance.location.start_line} - {alert.most_recent_instance.location.end_line}
                                  </span>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {/* 3. Pull Requests Tab */}
        {activeTab === 'pull_requests' && (
          <motion.div
            key="tab-prs"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={SPRING_SNAPPY}
            className="space-y-3"
          >
            {pullRequests.length === 0 ? (
              <div className="p-12 text-center rounded-3xl glass-surface">
                <CheckCircle2 className="w-10 h-10 text-[#30d158] mx-auto mb-3" />
                <h3 className="text-sm font-semibold text-[#f5f5f7]">No Open Pull Requests</h3>
                <p className="text-xs text-[#8b949e] mt-1 max-w-md mx-auto">
                  There are currently no open pull requests pending review or merge for this repository.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="text-xs text-[#8b949e] flex items-center justify-between pb-1">
                  <span className="tabular-nums">Showing {pullRequests.length} open pull requests. Click any PR to inspect review status:</span>
                  <div className="space-x-2">
                    <button
                      onClick={() => setExpandedPRs(new Set(pullRequests.map((p) => p.number)))}
                      className="text-[#58a6ff] hover:underline tap-feedback"
                    >
                      Expand All
                    </button>
                    <span>·</span>
                    <button
                      onClick={() => setExpandedPRs(new Set())}
                      className="text-[#58a6ff] hover:underline tap-feedback"
                    >
                      Collapse All
                    </button>
                  </div>
                </div>

                {pullRequests.map((pr) => {
                  const isExpanded = expandedPRs.has(pr.number);

                  return (
                    <div
                      key={pr.id}
                      className={`rounded-2xl glass-surface transition-colors overflow-hidden ${
                        isExpanded ? 'border-white/[0.16]' : 'hover:border-white/[0.14]'
                      }`}
                    >
                      <div
                        onClick={() => togglePR(pr.number)}
                        className="p-4 flex items-start sm:items-center justify-between gap-3 cursor-pointer select-none group"
                      >
                        <div className="flex items-start sm:items-center space-x-3 min-w-0">
                          <motion.span
                            animate={{ rotate: isExpanded ? 90 : 0 }}
                            transition={SPRING_SNAPPY}
                            className="text-[#8b949e] group-hover:text-[#f5f5f7] mt-0.5 sm:mt-0 flex-shrink-0"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </motion.span>

                          <div className="p-1.5 rounded-lg bg-white/[0.06] border border-white/[0.1] flex-shrink-0">
                            <GitPullRequest
                              className={`w-4 h-4 ${
                                pr.draft
                                  ? 'text-[#8b949e]'
                                  : pr.has_conflicts
                                  ? 'text-[#ffd60a]'
                                  : 'text-[#30d158]'
                              }`}
                            />
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                              <span className="font-semibold text-xs text-[#f5f5f7] group-hover:text-[#58a6ff] transition-colors">
                                {pr.title}
                              </span>
                              <span className="text-[11px] font-mono text-[#8b949e] tabular-nums">
                                #{pr.number}
                              </span>

                              {pr.draft && (
                                <span className="px-1.5 py-0.2 rounded-md text-[10px] font-mono font-semibold bg-white/[0.06] text-[#8b949e] border border-white/[0.1]">
                                  Draft
                                </span>
                              )}

                              {pr.has_conflicts ? (
                                <span className="inline-flex items-center space-x-0.5 px-1.5 py-0.2 rounded-md text-[10px] font-bold font-mono bg-gh-warning-subtle text-[#ffd60a] border border-[#ffd60a]/40">
                                  <AlertCircle className="w-2.5 h-2.5" />
                                  <span>Merge Conflict</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center space-x-0.5 px-1.5 py-0.2 rounded-md text-[10px] font-semibold font-mono bg-gh-success-subtle text-[#30d158] border border-[#30d158]/30">
                                  <CheckCircle2 className="w-2.5 h-2.5" />
                                  <span>Clean</span>
                                </span>
                              )}
                            </div>

                            <div className="flex items-center space-x-2 text-[11px] text-[#8b949e] mt-1 font-mono flex-wrap">
                              <span>opened by <strong className="text-[#f5f5f7]">{pr.user.login}</strong></span>
                              <span>·</span>
                              <span className="text-[#58a6ff]">{pr.head.ref}</span>
                              <span>→</span>
                              <span>{pr.base.ref}</span>
                            </div>
                          </div>
                        </div>

                        <a
                          href={pr.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center space-x-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-[#f5f5f7] transition-colors shadow-sm flex-shrink-0 tap-feedback"
                          title="Open Pull Request on GitHub"
                        >
                          <span>Review on GitHub</span>
                          <ExternalLink className="w-3 h-3 text-[#8b949e]" />
                        </a>
                      </div>

                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={SPRING_DEFAULT}
                            className="overflow-hidden"
                          >
                            <div className="px-5 pb-5 pt-3 border-t border-white/[0.07] space-y-3.5 text-xs bg-black/20">
                              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                <div className="flex items-center space-x-2 text-xs font-mono min-w-0">
                                  <GitMerge className="w-4 h-4 text-gh-purple-fg flex-shrink-0" />
                                  <span className="text-[#8b949e]">Merge target:</span>
                                  <span className="px-1.5 py-0.5 rounded-md bg-white/[0.06] border border-white/[0.1] text-[#f5f5f7] font-bold">
                                    {pr.base.ref}
                                  </span>
                                  <span className="text-[#8b949e]">← from branch:</span>
                                  <span className="px-1.5 py-0.5 rounded-md bg-white/[0.06] border border-white/[0.1] text-[#58a6ff] font-bold truncate max-w-[240px]">
                                    {pr.head.ref}
                                  </span>
                                </div>

                                <button
                                  onClick={() => handleCopy(`git checkout ${pr.head.ref}`)}
                                  className="inline-flex items-center space-x-1 px-2.5 py-1 text-[11px] font-mono rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-[#a1a8b3] hover:text-[#f5f5f7] transition-colors self-start sm:self-auto tap-feedback"
                                  title="Copy git checkout branch command"
                                >
                                  {copiedId === `git checkout ${pr.head.ref}` ? (
                                    <>
                                      <Check className="w-3 h-3 text-[#30d158]" />
                                      <span className="text-[#30d158] font-semibold">Copied command</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3" />
                                      <span>git checkout</span>
                                    </>
                                  )}
                                </button>
                              </div>

                              {pr.labels && pr.labels.length > 0 && (
                                <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                                  <span className="text-[11px] text-[#8b949e] font-medium">Labels:</span>
                                  {pr.labels.map((l) => (
                                    <span
                                      key={l.id}
                                      className="px-2 py-0.5 rounded-full text-[10px] font-mono font-medium border"
                                      style={{
                                        backgroundColor: `#${l.color}15`,
                                        borderColor: `#${l.color}50`,
                                        color: `#${l.color}`,
                                      }}
                                    >
                                      {l.name}
                                    </span>
                                  ))}
                                </div>
                              )}

                              <div className="flex items-center justify-between pt-2 border-t border-white/[0.07] text-xs">
                                <span className="text-[11px] text-[#8b949e] font-mono tabular-nums">
                                  Created: {new Date(pr.created_at).toLocaleDateString()} · Updated: {new Date(pr.updated_at).toLocaleDateString()}
                                </span>

                                <a
                                  href={pr.html_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#0a84ff] hover:bg-[#3399ff] text-white transition-colors shadow-sm tap-feedback"
                                >
                                  <span>Inspect and Merge on GitHub</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {/* 4. Pages & Builds Tab */}
        {activeTab === 'pages' && (
          <motion.div
            key="tab-pages"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={SPRING_SNAPPY}
            className="space-y-4"
          >
            {!features.pages_enabled ? (
              <div className="p-12 text-center rounded-3xl glass-surface">
                <Globe className="w-10 h-10 text-[#8b949e] mx-auto mb-3 opacity-60" />
                <h3 className="text-sm font-semibold text-[#f5f5f7]">GitHub Pages is Not Active</h3>
                <p className="text-xs text-[#8b949e] mt-1 max-w-md mx-auto">
                  This repository has not been enabled for GitHub Pages deployment in repository settings.
                </p>
              </div>
            ) : (
              <div className="p-6 rounded-3xl glass-surface space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#f5f5f7] type-title">GitHub Pages Deployment</h3>
                    {features.pages_url && (
                      <a
                        href={features.pages_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#58a6ff] hover:underline inline-flex items-center space-x-1 mt-1 font-mono"
                      >
                        <span>{features.pages_url}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <span
                    className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold font-mono ${
                      features.pages_status === 'built'
                        ? 'bg-gh-success-subtle text-[#30d158] border border-[#30d158]/30'
                        : features.pages_status === 'errored'
                        ? 'bg-gh-danger-subtle text-[#ff453a] border border-[#ff453a]/40'
                        : 'bg-gh-warning-subtle text-[#ffd60a] border border-[#ffd60a]/30'
                    }`}
                  >
                    {features.pages_status === 'built' && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {features.pages_status === 'errored' && <XCircle className="w-3.5 h-3.5" />}
                    {features.pages_status === 'building' && <Clock className="w-3.5 h-3.5 animate-spin" />}
                    <span className="capitalize">{features.pages_status}</span>
                  </span>
                </div>

                {features.last_pages_run && (
                  <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#f5f5f7]">
                        Latest Workflow Run: {features.last_pages_run.name}
                      </span>
                      <a
                        href={features.last_pages_run.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 text-xs text-[#58a6ff] hover:underline font-semibold"
                      >
                        <span>View Build Workflow Log</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                    <div className="flex items-center space-x-4 text-xs text-[#8b949e] font-mono tabular-nums">
                      <div className="flex items-center space-x-1">
                        <GitCommit className="w-3.5 h-3.5" />
                        <span>Run ID: #{features.last_pages_run.id}</span>
                      </div>
                      <span>Status: {features.last_pages_run.status}</span>
                      <span>Conclusion: {features.last_pages_run.conclusion || 'Running'}</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
