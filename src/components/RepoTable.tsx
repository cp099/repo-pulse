import React from 'react';
import { useDashboard } from '../context/DashboardContext';
import { RepoHealthSummary } from '../types';
import { LanguageBreakdown } from './LanguageBreakdown';
import {
  Lock,
  Globe,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Code2,
  Package,
  GitPullRequest,
  AlertCircle,
} from 'lucide-react';

export const RepoTable: React.FC = () => {
  const {
    healthSummaries,
    searchQuery,
    filterStatus,
    sortBy,
    setSelectedSummary,
  } = useDashboard();

  const filtered = healthSummaries.filter((item) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = item.repo.full_name.toLowerCase().includes(q);
      const matchDesc = item.repo.description?.toLowerCase().includes(q);
      if (!matchName && !matchDesc) return false;
    }

    if (filterStatus === 'critical') return item.health_status === 'critical';
    if (filterStatus === 'warning') return item.health_status === 'warning';
    if (filterStatus === 'healthy') return item.health_status === 'healthy';
    if (filterStatus === 'pages') return item.features.pages_enabled;
    if (filterStatus === 'prs') return item.open_pr_count > 0;

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'severity') {
      const severityScore = (s: RepoHealthSummary) =>
        s.critical_count * 1000 +
        s.high_count * 100 +
        s.code_scanning_error_count * 50 +
        s.medium_count * 10 +
        (s.features.pages_status === 'errored' ? 200 : 0);
      return severityScore(b) - severityScore(a);
    }
    if (sortBy === 'alerts') {
      const totalAlerts = (s: RepoHealthSummary) =>
        s.dependabot_alerts.length + s.code_scanning_alerts.length;
      return totalAlerts(b) - totalAlerts(a);
    }
    if (sortBy === 'prs') {
      return (b.open_pr_count || 0) - (a.open_pr_count || 0);
    }
    if (sortBy === 'pages') {
      const pageRank = (s: RepoHealthSummary) =>
        s.features.pages_status === 'errored' ? 3 : s.features.pages_status === 'built' ? 2 : 1;
      return pageRank(b) - pageRank(a);
    }
    return a.repo.name.localeCompare(b.repo.name);
  });

  if (sorted.length === 0) {
    return (
      <div className="rounded-3xl glass-surface p-12 text-center">
        <ShieldCheck className="w-10 h-10 text-[#8b949e] mx-auto mb-3 opacity-60" />
        <h3 className="text-sm font-semibold text-[#f5f5f7]">No repositories matched your filters</h3>
        <p className="text-xs text-[#8b949e] mt-1 max-w-sm mx-auto">
          Try adjusting your search criteria or click "Track Repos" to add more projects to your dashboard.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl glass-surface overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse tabular-nums">
          <thead>
            <tr className="border-b border-white/[0.08] bg-white/[0.03] text-[#8b949e] uppercase text-[10px] font-semibold type-micro">
              <th className="py-3 px-4">Repository</th>
              <th className="py-3 px-4">Languages</th>
              <th className="py-3 px-4">Active Features</th>
              <th className="py-3 px-4">Dependabot Vulnerabilities</th>
              <th className="py-3 px-4">CodeQL Flaws</th>
              <th className="py-3 px-4">Pull Requests</th>
              <th className="py-3 px-4">Pages Build</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {sorted.map((item) => (
              <RepoTableRow
                key={item.repo.id}
                summary={item}
                onSelect={() => setSelectedSummary(item)}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const RepoTableRow: React.FC<{
  summary: RepoHealthSummary;
  onSelect: () => void;
}> = ({ summary, onSelect }) => {
  const { repo, features, critical_count, high_count, medium_count, code_scanning_error_count, code_scanning_warning_count } = summary;
  const totalVulnerabilities = critical_count + high_count + medium_count;

  return (
    <tr className="hover:bg-white/[0.04] transition-colors group">
      {/* 1. Repository */}
      <td className="py-3 px-4 align-middle max-w-[260px]">
        <div className="flex items-center space-x-2.5">
          {repo.private ? (
            <span title="Private Repository">
              <Lock className="w-3.5 h-3.5 text-[#ffd60a] flex-shrink-0" />
            </span>
          ) : (
            <span title="Public Repository">
              <Globe className="w-3.5 h-3.5 text-[#8b949e] flex-shrink-0" />
            </span>
          )}
          <div className="min-w-0">
            <button
              onClick={onSelect}
              className="font-semibold text-[#58a6ff] hover:underline text-left block truncate max-w-[210px] text-xs tap-feedback"
            >
              {repo.name}
            </button>
            <span className="text-[10px] text-[#8b949e] block truncate font-mono">
              {repo.owner.login} · {repo.default_branch}
            </span>
          </div>
        </div>
      </td>

      {/* 2. Languages */}
      <td className="py-3 px-4 align-middle">
        <LanguageBreakdown
          languages={summary.languages}
          primaryLanguage={summary.primary_language || repo.language}
          mode="compact"
        />
      </td>

      {/* 3. Feature status badges */}
      <td className="py-3 px-4 align-middle">
        <div className="flex flex-wrap gap-1">
          {features.dependabot_enabled && (
            <span className="inline-flex items-center space-x-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono bg-gh-purple-subtle text-gh-purple-fg border border-gh-purple-fg/20">
              <Package className="w-2.5 h-2.5" />
              <span>Dependabot</span>
            </span>
          )}
          {features.code_scanning_enabled && (
            <span className="inline-flex items-center space-x-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono bg-gh-accent-subtle text-gh-accent-fg border border-gh-accent-emphasis/20">
              <Code2 className="w-2.5 h-2.5" />
              <span>CodeQL</span>
            </span>
          )}
          {features.pages_enabled && (
            <span className="inline-flex items-center space-x-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono bg-white/[0.06] text-[#f5f5f7] border border-white/[0.1]">
              <Globe className="w-2.5 h-2.5" />
              <span>Pages</span>
            </span>
          )}
          {summary.open_pr_count > 0 && (
            <span className="inline-flex items-center space-x-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono bg-white/[0.06] text-[#a1a8b3] border border-white/[0.1]">
              <GitPullRequest className="w-2.5 h-2.5 text-[#0a84ff]" />
              <span>PRs</span>
            </span>
          )}
          {!features.dependabot_enabled && !features.code_scanning_enabled && !features.pages_enabled && summary.open_pr_count === 0 && (
            <span className="text-[#6e7681] text-[11px] font-mono">None active</span>
          )}
        </div>
      </td>

      {/* 4. Dependabot Alerts */}
      <td className="py-3 px-4 align-middle">
        {!features.dependabot_enabled ? (
          <span className="text-[#6e7681] text-[11px] font-mono">Not enabled</span>
        ) : totalVulnerabilities === 0 ? (
          <span className="inline-flex items-center space-x-1 text-[#30d158] text-[11px] font-medium">
            <CheckCircle2 className="w-3 h-3" />
            <span>0 alerts</span>
          </span>
        ) : (
          <div className="flex items-center space-x-1 flex-wrap gap-y-0.5">
            {critical_count > 0 && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold font-mono bg-gh-danger-subtle text-[#ff453a] border border-[#ff453a]/40">
                {critical_count} Critical
              </span>
            )}
            {high_count > 0 && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-semibold font-mono bg-gh-severe-subtle text-gh-severe-fg border border-gh-severe-fg/30">
                {high_count} High
              </span>
            )}
            {medium_count > 0 && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-medium font-mono bg-gh-warning-subtle text-[#ffd60a] border border-[#ffd60a]/30">
                {medium_count} Med
              </span>
            )}
          </div>
        )}
      </td>

      {/* 5. CodeQL Scanning Alerts */}
      <td className="py-3 px-4 align-middle">
        {!features.code_scanning_enabled ? (
          <span className="text-[#6e7681] text-[11px] font-mono">Not enabled</span>
        ) : code_scanning_error_count === 0 && code_scanning_warning_count === 0 ? (
          <span className="inline-flex items-center space-x-1 text-[#30d158] text-[11px] font-medium">
            <CheckCircle2 className="w-3 h-3" />
            <span>0 issues</span>
          </span>
        ) : (
          <div className="flex items-center space-x-1">
            {code_scanning_error_count > 0 && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold font-mono bg-gh-danger-subtle text-[#ff453a] border border-[#ff453a]/30">
                {code_scanning_error_count} Error
              </span>
            )}
            {code_scanning_warning_count > 0 && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-semibold font-mono bg-gh-warning-subtle text-[#ffd60a] border border-[#ffd60a]/30">
                {code_scanning_warning_count} Warning
              </span>
            )}
          </div>
        )}
      </td>

      {/* 6. Pull Requests Alerts */}
      <td className="py-3 px-4 align-middle">
        {summary.open_pr_count === 0 ? (
          <span className="inline-flex items-center space-x-1 text-[#6e7681] text-[11px] font-mono">
            <span>0 open</span>
          </span>
        ) : (
          <div className="flex items-center space-x-1.5 flex-wrap gap-y-0.5">
            <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold font-mono bg-white/[0.06] text-[#f5f5f7] border border-white/[0.1]">
              <GitPullRequest className="w-2.5 h-2.5 text-[#0a84ff]" />
              <span>{summary.open_pr_count} {summary.open_pr_count === 1 ? 'PR' : 'PRs'}</span>
            </span>
            {summary.has_pr_conflicts && (
              <span
                title="Merge conflicts detected in open pull requests"
                className="inline-flex items-center space-x-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold font-mono bg-gh-warning-subtle text-[#ffd60a] border border-[#ffd60a]/40"
              >
                <AlertCircle className="w-2.5 h-2.5" />
                <span>Conflict</span>
              </span>
            )}
          </div>
        )}
      </td>

      {/* 7. GitHub Pages Build Status */}
      <td className="py-3 px-4 align-middle">
        {!features.pages_enabled ? (
          <span className="text-[#6e7681] text-[11px] font-mono">No Pages</span>
        ) : features.pages_status === 'built' ? (
          <div className="flex items-center space-x-1.5">
            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-medium font-mono bg-gh-success-subtle text-[#30d158] border border-[#30d158]/30">
              <CheckCircle2 className="w-2.5 h-2.5" />
              <span>Built</span>
            </span>
            {features.pages_url && (
              <a
                href={features.pages_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#58a6ff] hover:text-blue-400"
                title={`Visit ${features.pages_url}`}
              >
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        ) : features.pages_status === 'errored' ? (
          <div className="flex items-center space-x-1.5">
            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-medium font-mono bg-gh-danger-subtle text-[#ff453a] border border-[#ff453a]/40">
              <XCircle className="w-2.5 h-2.5" />
              <span>Failed</span>
            </span>
            {features.last_pages_run && (
              <a
                href={features.last_pages_run.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#ff453a] hover:underline font-mono text-[10px]"
                title="View build workflow run log on GitHub"
              >
                View Log
              </a>
            )}
          </div>
        ) : (
          <span className="inline-flex items-center space-x-1 text-[#ffd60a] text-[10px] font-mono">
            <Clock className="w-2.5 h-2.5 animate-spin" />
            <span>Building...</span>
          </span>
        )}
      </td>

      {/* 8. Action buttons */}
      <td className="py-3 px-4 align-middle text-right whitespace-nowrap">
        <div className="inline-flex items-center space-x-1.5">
          <button
            onClick={onSelect}
            className="px-2.5 py-1 text-xs font-medium rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-[#f5f5f7] transition-colors inline-flex items-center space-x-0.5 tap-feedback"
          >
            <span>Alerts</span>
            <ChevronRight className="w-3 h-3" />
          </button>

          <a
            href={`${repo.html_url}/security`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-lg text-[#8b949e] hover:text-[#f5f5f7] hover:bg-white/[0.08] border border-transparent hover:border-white/[0.1] transition-colors tap-feedback"
            title="Open Security Center on GitHub"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </td>
    </tr>
  );
};
