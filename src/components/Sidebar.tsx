import React from 'react';
import type { NavSection } from '../types';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  batchCount: number;
  mobileOpen: boolean;
  onToggleMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: string;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'resume-analyzer', label: 'Resume Analyzer', icon: 'document_scanner' },
  { id: 'job-matcher', label: 'Job Matcher', icon: 'join_inner' },
  { id: 'batch-screener', label: 'Batch Screener', icon: 'layers' },
  {
    id: 'resume-quality-audit',
    label: 'Resume Quality Audit',
    icon: 'fact_check',
  },
  { id: 'evaluation-history', label: 'Evaluation History', icon: 'history' },
  { id: 'reports-export', label: 'Reports & Export', icon: 'assessment' },
  { id: 'settings', label: 'Settings', icon: 'tune' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  batchCount,
  mobileOpen,
  onToggleMobile,
}) => {
  return (
    <aside className="w-full lg:w-64 shrink-0 bg-surface-container-lowest border-b lg:border-b-0 lg:border-r border-outline-variant flex flex-col justify-between min-h-0 lg:min-h-screen p-gutter-md">
      <div className="flex flex-col gap-gutter-lg">
        {/* Brand Mark */}
        <div className="flex items-center justify-between px-gutter-sm py-gutter-xs">
          <button
            type="button"
            onClick={() => onSelectSection('dashboard')}
            className="flex items-center gap-gutter-sm text-left focus-visible:outline-2 focus-visible:outline-primary rounded"
          >
            <div className="w-9 h-9 rounded bg-gradient-to-br from-primary-container to-secondary flex items-center justify-center text-on-primary-container shrink-0">
              <span
                className="material-symbols-outlined text-headline-sm"
                aria-hidden="true"
              >
                neurology
              </span>
            </div>
            <div>
              <p className="font-headline text-title-lg text-on-surface leading-none whitespace-nowrap">
                AetherTalent
              </p>
              <p className="font-mono text-mono-sm text-primary whitespace-nowrap">
                AI RECRUITMENT
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onToggleMobile}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden p-2 rounded bg-surface-container-low border border-outline-variant text-on-surface"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>

        {/* Primary Navigation */}
        <nav
          aria-label="Primary modules"
          className={`${mobileOpen ? 'flex' : 'hidden'} lg:flex flex-col gap-gutter-xs`}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onSelectSection(item.id);
                  if (mobileOpen) onToggleMobile();
                }}
                className={`w-full flex items-center justify-between px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors duration-150 text-left ${
                  isActive
                    ? 'bg-gradient-to-r from-primary-container/20 to-secondary-container/25 border border-primary/30 text-on-surface'
                    : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface border border-transparent'
                }`}
              >
                <span className="flex items-center gap-gutter-sm min-w-0">
                  <span
                    className={`material-symbols-outlined text-title-lg shrink-0 ${
                      isActive ? 'text-primary' : ''
                    }`}
                    style={
                      isActive ? { fontVariationSettings: "'FILL' 1" } : undefined
                    }
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="whitespace-nowrap truncate">{item.label}</span>
                </span>
                {item.id === 'batch-screener' && (
                  <span
                    role="status"
                    className="inline-flex items-center justify-center min-w-6 h-6 px-gutter-xs rounded-full bg-secondary-container text-on-secondary-container font-mono text-mono-sm tabular-nums shrink-0"
                  >
                    {batchCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer */}
      <div className="hidden lg:flex flex-col gap-gutter-md pt-gutter-md border-t border-outline-variant">
        <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-on-surface-variant">
              AI Parser Engine
            </span>
            <span
              role="status"
              aria-label="Active pipeline"
              className="inline-block w-2.5 h-2.5 rounded-full bg-success"
            />
          </div>
          <p className="font-mono text-mono-sm text-on-surface tabular-nums">
            v4.2 · 98.4% accuracy
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm px-gutter-xs">
          <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-headline text-title-sm shrink-0">
            SR
          </div>
          <div className="min-w-0">
            <p className="font-label text-label-md text-on-surface truncate">
              Sora Takahashi
            </p>
            <p className="font-body text-body-sm text-outline truncate">
              VP Talent Intelligence
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
