import React from 'react';
import { motion } from 'motion/react';
import { useDashboard, SortOption, FilterStatus } from '../context/DashboardContext';
import { SPRING_SNAPPY } from '../utils/springs';
import {
  Search,
  ShieldAlert,
  AlertTriangle,
  ShieldCheck,
  Globe,
  ListFilter,
  ArrowUpDown,
  LayoutGrid,
  List,
  GitPullRequest,
} from 'lucide-react';

export const FilterToolbar: React.FC = () => {
  const {
    searchQuery,
    setSearchQuery,
    filterStatus,
    setFilterStatus,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    metrics,
    healthSummaries,
  } = useDashboard();

  const pagesCount = healthSummaries.filter((s) => s.features.pages_enabled).length;

  const filterTabs: {
    id: FilterStatus;
    label: string;
    count: number;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'all',
      label: 'All Repos',
      count: metrics.total_tracked_repos,
      icon: <ListFilter className="w-3.5 h-3.5" />,
    },
    {
      id: 'critical',
      label: 'Critical',
      count: metrics.critical_repos_count,
      icon: <ShieldAlert className="w-3.5 h-3.5 text-[#ff453a]" />,
    },
    {
      id: 'warning',
      label: 'Warnings',
      count: metrics.warning_repos_count,
      icon: <AlertTriangle className="w-3.5 h-3.5 text-[#ffd60a]" />,
    },
    {
      id: 'healthy',
      label: 'Clean',
      count: metrics.healthy_repos_count,
      icon: <ShieldCheck className="w-3.5 h-3.5 text-[#30d158]" />,
    },
    {
      id: 'pages',
      label: 'GitHub Pages',
      count: pagesCount,
      icon: <Globe className="w-3.5 h-3.5 text-[#0a84ff]" />,
    },
    {
      id: 'prs',
      label: 'Pull Requests',
      count: metrics.total_open_prs,
      icon: <GitPullRequest className="w-3.5 h-3.5 text-[#0a84ff]" />,
    },
  ];

  return (
    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
      {/* Segmented Status Filter Tabs */}
      <div
        role="tablist"
        aria-label="Repository filter tabs"
        className="flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/[0.08] overflow-x-auto scrollbar-none space-x-1"
      >
        {filterTabs.map((tab) => {
          const isActive = filterStatus === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => setFilterStatus(tab.id)}
              className={`relative flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors min-h-[32px] tap-feedback ${
                isActive ? 'text-[#f5f5f7]' : 'text-[#8b949e] hover:text-[#f5f5f7]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="filter-status-pill"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-lg bg-white/[0.11] border border-white/[0.12] shadow-sm"
                />
              )}
              <span className="relative z-10 flex items-center">{tab.icon}</span>
              <span className="relative z-10">{tab.label}</span>
              <span className="relative z-10 ml-0.5 px-1.5 py-0.2 rounded-full bg-white/[0.08] text-[10px] text-[#f5f5f7] font-mono tabular-nums">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* View Switcher, Sort & Search */}
      <div className="flex items-center space-x-2.5 flex-wrap gap-y-2">
        {/* Segmented View Switcher */}
        <div className="flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/[0.08] space-x-1">
          <button
            onClick={() => setViewMode('grid')}
            aria-label="Dashboard Cards View"
            className={`relative p-1.5 rounded-lg text-xs transition-colors min-h-[28px] min-w-[28px] flex items-center justify-center tap-feedback ${
              viewMode === 'grid' ? 'text-[#f5f5f7]' : 'text-[#8b949e] hover:text-[#f5f5f7]'
            }`}
            title="Dashboard Cards View"
          >
            {viewMode === 'grid' && (
              <motion.span
                layoutId="view-mode-pill"
                transition={SPRING_SNAPPY}
                className="absolute inset-0 rounded-lg bg-white/[0.12] border border-white/[0.12] shadow-sm"
              />
            )}
            <LayoutGrid className="w-3.5 h-3.5 relative z-10" />
          </button>
          <button
            onClick={() => setViewMode('table')}
            aria-label="Dense Table View"
            className={`relative p-1.5 rounded-lg text-xs transition-colors min-h-[28px] min-w-[28px] flex items-center justify-center tap-feedback ${
              viewMode === 'table' ? 'text-[#f5f5f7]' : 'text-[#8b949e] hover:text-[#f5f5f7]'
            }`}
            title="Dense Table View"
          >
            {viewMode === 'table' && (
              <motion.span
                layoutId="view-mode-pill"
                transition={SPRING_SNAPPY}
                className="absolute inset-0 rounded-lg bg-white/[0.12] border border-white/[0.12] shadow-sm"
              />
            )}
            <List className="w-3.5 h-3.5 relative z-10" />
          </button>
        </div>

        {/* Sort selector */}
        <div className="flex items-center space-x-1.5 bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-1.5 text-xs min-h-[34px]">
          <ArrowUpDown className="w-3.5 h-3.5 text-[#8b949e]" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort repositories by"
            className="bg-transparent text-[#f5f5f7] text-xs outline-none cursor-pointer"
          >
            <option value="severity" className="bg-[#161b22]">Sort: Highest Severity</option>
            <option value="alerts" className="bg-[#161b22]">Sort: Most Alerts</option>
            <option value="prs" className="bg-[#161b22]">Sort: Most Pull Requests</option>
            <option value="name" className="bg-[#161b22]">Sort: Repository Name</option>
            <option value="pages" className="bg-[#161b22]">Sort: Pages Build Status</option>
          </select>
        </div>

        {/* Search Input */}
        <div className="relative min-w-[210px] flex-1 sm:flex-initial">
          <Search className="w-3.5 h-3.5 text-[#8b949e] absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter repositories..."
            aria-label="Filter repositories by name or topic"
            className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-[#0a84ff] rounded-xl pl-8.5 pr-7 py-1.5 text-xs text-[#f5f5f7] placeholder-[#8b949e] transition-colors outline-none min-h-[34px]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              aria-label="Clear filter query"
              className="absolute right-2.5 top-2 text-xs text-[#8b949e] hover:text-[#f5f5f7] p-0.5 tap-feedback"
            >
              ×
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
