import React from 'react';
import { motion } from 'motion/react';
import { useDashboard, FilterStatus } from '../context/DashboardContext';
import { SPRING_DEFAULT } from '../utils/springs';
import {
  ShieldCheck,
  Flame,
  Code2,
  Globe,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ChevronRight,
  Activity,
  Lock,
  GitPullRequest,
  AlertCircle,
} from 'lucide-react';

export const ExecutiveDashboard: React.FC = () => {
  const {
    metrics,
    healthSummaries,
    setSelectedSummary,
    setActiveTab,
    setFilterStatus,
    lastRefreshed,
  } = useDashboard();

  const cleanPercentage = metrics.total_tracked_repos > 0
    ? Math.round((metrics.healthy_repos_count / metrics.total_tracked_repos) * 100)
    : 100;

  const healthGrade = cleanPercentage >= 90 ? 'A' : cleanPercentage >= 75 ? 'B' : cleanPercentage >= 50 ? 'C' : 'D';

  const attentionRepos = healthSummaries.filter(
    (s) =>
      s.critical_count > 0 ||
      s.high_count > 0 ||
      s.code_scanning_error_count > 0 ||
      s.code_scanning_warning_count > 0 ||
      s.features.pages_status === 'errored' ||
      s.has_pr_conflicts
  ).sort((a, b) => {
    const score = (s: typeof a) =>
      s.critical_count * 1000 +
      s.high_count * 100 +
      s.code_scanning_error_count * 50 +
      (s.has_pr_conflicts ? 30 : 0);
    return score(b) - score(a);
  });

  const pagesRepos = healthSummaries.filter((s) => s.features.pages_enabled);
  const conflictedPrReposCount = healthSummaries.filter((s) => s.has_pr_conflicts).length;

  const navigateWithFilter = (filter: FilterStatus) => {
    setFilterStatus(filter);
    setActiveTab('repositories');
  };

  // SVG Ring math (r=15.9155 => circumference = 100)
  const ringStrokeColor =
    cleanPercentage === 100 ? '#30d158' : cleanPercentage > 65 ? '#ffd60a' : '#ff453a';

  return (
    <div className="w-full space-y-6">
      {/* 1. Executive Health Hero Plinth */}
      <div className="p-5 sm:p-7 rounded-3xl glass-surface flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-center space-x-5">
          {/* Animated Circular Health Ring */}
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                r="15.9155"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="3.2"
              />
              <motion.circle
                cx="18"
                cy="18"
                r="15.9155"
                fill="none"
                stroke={ringStrokeColor}
                strokeWidth="3.2"
                strokeLinecap="round"
                initial={{ strokeDasharray: '0, 100' }}
                animate={{ strokeDasharray: `${cleanPercentage}, 100` }}
                transition={{ ...SPRING_DEFAULT, duration: 0.8 }}
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-lg sm:text-2xl font-bold font-mono text-[#f5f5f7] leading-none tabular-nums">
                {cleanPercentage}%
              </span>
              <span className="text-[10px] uppercase font-mono text-[#8b949e] font-semibold mt-0.5 type-micro">
                Grade {healthGrade}
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center space-x-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#30d158] animate-pulse" />
              <h1 className="text-lg sm:text-2xl font-bold text-[#f5f5f7] type-title">
                Security Operations Wallboard
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#a1a8b3] mt-1 tabular-nums">
              Real-time portfolio telemetry · {metrics.healthy_repos_count} of {metrics.total_tracked_repos} repositories currently passing all checks.
            </p>
            <div className="flex items-center space-x-3 text-[11px] text-[#8b949e] font-mono mt-2 tabular-nums">
              <span className="inline-flex items-center space-x-1">
                <span>Telemetry:</span>
                <strong className="text-[#30d158]">ONLINE</strong>
              </span>
              <span>·</span>
              <span>
                Last Scan: <strong className="text-[#f5f5f7]">{lastRefreshed ? lastRefreshed.toLocaleTimeString() : 'Ready'}</strong>
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={() => navigateWithFilter('all')}
          className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-[#0a84ff] hover:bg-[#3399ff] text-white text-xs font-semibold transition-colors shadow-sm shadow-[#0a84ff]/25 group self-stretch sm:self-auto justify-center tap-feedback tabular-nums"
        >
          <span>View All {metrics.total_tracked_repos} Repositories</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* 2. Interactive Telemetry Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {/* Card 1: Portfolio Health */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          transition={SPRING_DEFAULT}
          onClick={() => navigateWithFilter('all')}
          className="text-left p-5 rounded-2xl glass-surface hover:border-white/[0.18] transition-colors space-y-2.5 group"
        >
          <div className="flex items-center justify-between text-[#8b949e] text-[11px] font-semibold uppercase type-micro">
            <span>Portfolio Health</span>
            <ShieldCheck className="w-4 h-4 text-[#30d158]" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl sm:text-4xl font-bold font-mono text-[#f5f5f7] tabular-nums type-display">
              {metrics.total_tracked_repos}
            </span>
            <span className="text-xs text-[#8b949e] font-mono">monitored</span>
          </div>
          <div className="flex items-center justify-between text-xs text-[#8b949e] pt-2.5 border-t border-white/[0.07] font-mono tabular-nums">
            <span className="text-[#30d158] font-semibold">{metrics.healthy_repos_count} Clean</span>
            <span className="text-[#ff453a] font-semibold">{metrics.critical_repos_count} At Risk</span>
          </div>
        </motion.button>

        {/* Card 2: Dependabot CVEs */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          transition={SPRING_DEFAULT}
          onClick={() => navigateWithFilter(metrics.critical_repos_count > 0 ? 'critical' : 'all')}
          className={`text-left p-5 rounded-2xl glass-surface transition-colors space-y-2.5 ${
            metrics.total_critical_alerts > 0
              ? 'border-[#ff453a]/50 hover:border-[#ff453a]/80 bg-gradient-to-br from-[#161b22]/80 to-[#ff453a]/[0.08]'
              : 'hover:border-white/[0.18]'
          }`}
        >
          <div className="flex items-center justify-between text-[#8b949e] text-[11px] font-semibold uppercase type-micro">
            <span>Dependabot CVEs</span>
            <Flame className={`w-4 h-4 ${metrics.total_critical_alerts > 0 ? 'text-[#ff453a] animate-pulse' : 'text-[#8b949e]'}`} />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className={`text-3xl sm:text-4xl font-bold font-mono tabular-nums type-display ${metrics.total_critical_alerts > 0 ? 'text-[#ff453a]' : 'text-[#f5f5f7]'}`}>
              {metrics.total_critical_alerts + metrics.total_high_alerts}
            </span>
            <span className="text-xs text-[#8b949e] font-mono">Urgent CVEs</span>
          </div>
          <div className="flex items-center space-x-2 pt-2.5 border-t border-white/[0.07] text-xs font-mono tabular-nums">
            <span className="text-[#ff453a] font-bold">{metrics.total_critical_alerts} Crit</span>
            <span className="text-[#6e7681]">·</span>
            <span className="text-gh-severe-fg font-semibold">{metrics.total_high_alerts} High</span>
            <span className="text-[#6e7681]">·</span>
            <span className="text-[#ffd60a]">+{metrics.total_medium_alerts} Med</span>
          </div>
        </motion.button>

        {/* Card 3: CodeQL Flaws */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          transition={SPRING_DEFAULT}
          onClick={() => navigateWithFilter(metrics.total_code_scanning_errors > 0 ? 'critical' : 'all')}
          className="text-left p-5 rounded-2xl glass-surface hover:border-white/[0.18] transition-colors space-y-2.5"
        >
          <div className="flex items-center justify-between text-[#8b949e] text-[11px] font-semibold uppercase type-micro">
            <span>CodeQL Flaws</span>
            <Code2 className="w-4 h-4 text-gh-purple-fg" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl sm:text-4xl font-bold font-mono text-[#f5f5f7] tabular-nums type-display">
              {metrics.total_code_scanning_errors}
            </span>
            <span className="text-xs text-[#8b949e] font-mono">Static Flaws</span>
          </div>
          <div className="flex items-center justify-between text-xs text-[#8b949e] pt-2.5 border-t border-white/[0.07] font-mono tabular-nums">
            <span>{metrics.total_code_scanning_errors} Errors</span>
            <span>Static analysis</span>
          </div>
        </motion.button>

        {/* Card 4: Pull Requests Telemetry */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          transition={SPRING_DEFAULT}
          onClick={() => navigateWithFilter('prs')}
          className="text-left p-5 rounded-2xl glass-surface hover:border-white/[0.18] transition-colors space-y-2.5"
        >
          <div className="flex items-center justify-between text-[#8b949e] text-[11px] font-semibold uppercase type-micro">
            <span>Pull Requests</span>
            <GitPullRequest className="w-4 h-4 text-[#0a84ff]" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl sm:text-4xl font-bold font-mono text-[#f5f5f7] tabular-nums type-display">
              {metrics.total_open_prs}
            </span>
            <span className="text-xs text-[#8b949e] font-mono">Open PRs</span>
          </div>
          <div className="flex items-center justify-between text-xs text-[#8b949e] pt-2.5 border-t border-white/[0.07] font-mono tabular-nums">
            {conflictedPrReposCount > 0 ? (
              <span className="text-[#ffd60a] font-semibold flex items-center space-x-1">
                <AlertCircle className="w-3 h-3" />
                <span>{conflictedPrReposCount} with conflicts</span>
              </span>
            ) : (
              <span className="text-[#30d158]">All Mergeable</span>
            )}
            <span>Pending Review</span>
          </div>
        </motion.button>

        {/* Card 5: Pages Deployments */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          transition={SPRING_DEFAULT}
          onClick={() => navigateWithFilter('pages')}
          className="text-left p-5 rounded-2xl glass-surface hover:border-white/[0.18] transition-colors space-y-2.5"
        >
          <div className="flex items-center justify-between text-[#8b949e] text-[11px] font-semibold uppercase type-micro">
            <span>Pages &amp; Deployments</span>
            <Globe className="w-4 h-4 text-[#0a84ff]" />
          </div>
          <div className="flex items-baseline space-x-2">
            {metrics.failing_pages_count > 0 ? (
              <>
                <span className="text-3xl sm:text-4xl font-bold font-mono text-[#ff453a] tabular-nums type-display">
                  {metrics.failing_pages_count}
                </span>
                <span className="text-xs text-[#ff453a] font-mono">Failing</span>
              </>
            ) : (
              <>
                <span className="text-3xl sm:text-4xl font-bold font-mono text-[#30d158] tabular-nums type-display">
                  100%
                </span>
                <span className="text-xs text-[#30d158] font-mono">Healthy</span>
              </>
            )}
          </div>
          <div className="flex items-center justify-between text-xs text-[#8b949e] pt-2.5 border-t border-white/[0.07] font-mono tabular-nums">
            <span>{pagesRepos.length} Pages Sites Active</span>
            <span className={metrics.failing_pages_count > 0 ? 'text-[#ff453a]' : 'text-[#30d158]'}>
              {metrics.failing_pages_count > 0 ? 'Action needed' : 'Passing'}
            </span>
          </div>
        </motion.button>
      </div>

      {/* 3. Grouped Inset Lists: Attention Radar vs Live Pages Deployments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Active Attention Radar */}
        <div className="lg:col-span-2 rounded-3xl glass-surface overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-white/[0.08] bg-white/[0.02] flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <Activity className="w-4 h-4 text-[#ff453a]" />
              <h2 className="font-semibold text-sm text-[#f5f5f7] type-title">Security Incidents &amp; Attention Radar</h2>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-gh-danger-subtle text-[#ff453a] border border-[#ff453a]/30 tabular-nums">
                {attentionRepos.length}
              </span>
            </div>
            <span className="text-xs text-[#8b949e] hidden sm:inline">Prioritized by severity</span>
          </div>

          <div className="flex-1 divide-y divide-white/[0.06]">
            {attentionRepos.length === 0 ? (
              <div className="p-12 text-center text-xs text-[#8b949e]">
                <CheckCircle2 className="w-10 h-10 text-[#30d158] mx-auto mb-3" />
                <p className="font-semibold text-sm text-[#f5f5f7]">Zero Active Incidents</p>
                <p className="mt-1">All monitored repositories have passed Dependabot, CodeQL, and Pages checks.</p>
              </div>
            ) : (
              attentionRepos.map((item) => {
                const isCrit = item.critical_count > 0;
                return (
                  <motion.div
                    key={item.repo.id}
                    whileTap={{ scale: 0.992 }}
                    transition={SPRING_DEFAULT}
                    onClick={() => setSelectedSummary(item)}
                    className={`px-5 py-3.5 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 group hover:bg-white/[0.04] ${
                      isCrit ? 'border-l-2 border-l-[#ff453a]' : 'border-l-2 border-l-[#ffd60a]/70'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center space-x-2">
                        {item.repo.private ? (
                          <Lock className="w-3.5 h-3.5 text-[#ffd60a] flex-shrink-0" />
                        ) : (
                          <Globe className="w-3.5 h-3.5 text-[#8b949e] flex-shrink-0" />
                        )}
                        <span className="font-semibold text-sm text-[#58a6ff] group-hover:underline truncate">
                          {item.repo.name}
                        </span>
                        <span className="text-[11px] text-[#8b949e] font-mono">{item.repo.owner.login}</span>
                      </div>
                      {item.repo.description && (
                        <p className="text-xs text-[#a1a8b3] line-clamp-1 mt-0.5">
                          {item.repo.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center space-x-2 flex-shrink-0 flex-wrap gap-y-1">
                      {item.critical_count > 0 && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold font-mono bg-gh-danger-subtle text-[#ff453a] border border-[#ff453a]/35 tabular-nums">
                          {item.critical_count} Critical
                        </span>
                      )}
                      {item.high_count > 0 && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold font-mono bg-gh-severe-subtle text-gh-severe-fg border border-gh-severe-fg/30 tabular-nums">
                          {item.high_count} High
                        </span>
                      )}
                      {item.medium_count > 0 && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-medium font-mono bg-gh-warning-subtle text-[#ffd60a] border border-[#ffd60a]/30 tabular-nums">
                          {item.medium_count} Med
                        </span>
                      )}
                      {item.code_scanning_warning_count > 0 && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold font-mono bg-gh-warning-subtle text-[#ffd60a] border border-[#ffd60a]/30 tabular-nums">
                          {item.code_scanning_warning_count} CodeQL
                        </span>
                      )}
                      {item.features.pages_status === 'errored' && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold font-mono bg-gh-danger-subtle text-[#ff453a] border border-[#ff453a]/35">
                          Build Failed
                        </span>
                      )}
                      {item.has_pr_conflicts ? (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold font-mono bg-gh-warning-subtle text-[#ffd60a] border border-[#ffd60a]/35 flex items-center space-x-1">
                          <AlertCircle className="w-3 h-3" />
                          <span>PR Conflict</span>
                        </span>
                      ) : item.open_pr_count > 0 ? (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-medium bg-white/[0.05] text-[#a1a8b3] border border-white/[0.1] tabular-nums">
                          {item.open_pr_count} PR{item.open_pr_count > 1 ? 's' : ''}
                        </span>
                      ) : null}

                      <ChevronRight className="w-4 h-4 text-[#8b949e] group-hover:text-[#f5f5f7] group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Col: Live GitHub Pages Deployments */}
        <div className="rounded-3xl glass-surface overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-white/[0.08] bg-white/[0.02] flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Globe className="w-4 h-4 text-[#0a84ff]" />
              <h2 className="font-semibold text-sm text-[#f5f5f7] type-title">Live Pages Deployments</h2>
            </div>
            <span className="text-xs font-mono text-[#8b949e] tabular-nums">{pagesRepos.length} Active</span>
          </div>

          <div className="flex-1 divide-y divide-white/[0.06]">
            {pagesRepos.length === 0 ? (
              <p className="text-xs text-[#8b949e] p-8 text-center">No GitHub Pages sites detected.</p>
            ) : (
              pagesRepos.map((item) => (
                <div
                  key={item.repo.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-2 hover:bg-white/[0.03] transition-colors"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-xs text-[#f5f5f7] block truncate">
                      {item.repo.name}
                    </span>
                    {item.features.pages_url ? (
                      <a
                        href={item.features.pages_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-[#58a6ff] hover:underline truncate block font-mono mt-0.5"
                      >
                        {item.features.pages_url.replace('https://', '')}
                      </a>
                    ) : (
                      <span className="text-[11px] text-[#8b949e] font-mono">Pages enabled</span>
                    )}
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold flex items-center space-x-1 flex-shrink-0 ${
                      item.features.pages_status === 'built'
                        ? 'bg-gh-success-subtle text-[#30d158] border border-[#30d158]/30'
                        : 'bg-gh-danger-subtle text-[#ff453a] border border-[#ff453a]/35'
                    }`}
                  >
                    {item.features.pages_status === 'built' ? <CheckCircle2 className="w-2.5 h-2.5" /> : <XCircle className="w-2.5 h-2.5" />}
                    <span>{item.features.pages_status === 'built' ? 'Built' : 'Failed'}</span>
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
