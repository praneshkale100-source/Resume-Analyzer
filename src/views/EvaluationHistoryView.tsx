import React, { useState, useMemo } from 'react';
import type { HistoryRecord } from '../types';
import { PageHeader } from '../components/PageHeader';

interface EvaluationHistoryViewProps {
  history: HistoryRecord[];
  onOpenUploadModal: () => void;
  onExportReport: () => void;
}

type CycleFilter = 'all' | 'shortlisted' | 'hired' | 'archived';

export const EvaluationHistoryView: React.FC<EvaluationHistoryViewProps> = ({
  history,
  onOpenUploadModal,
  onExportReport,
}) => {
  const [activeFilter, setActiveFilter] = useState<CycleFilter>('all');

  const filteredRecords = useMemo(() => {
    if (activeFilter === 'all') return history;
    return history.filter((item) => item.cycleFilter === activeFilter);
  }, [history, activeFilter]);

  const extra = Math.max(0, history.length - 4);
  const counts = {
    all: 1482 + extra,
    shortlisted: 64 + history.filter((h) => h.cycleFilter === 'shortlisted').length - 1,
    hired: 14,
    archived: 207,
  };

  return (
    <div className="flex flex-col gap-section">
      <PageHeader
        title="Evaluation History"
        subtitle="Audit trail of previously screened candidates, match scores, and hiring outcomes"
        onExportReport={onExportReport}
        onUploadResumes={onOpenUploadModal}
      />

      {/* Filter Strip */}
      <section
        aria-label="Evaluation history filters"
        className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md"
      >
        <div className="flex flex-wrap items-center gap-gutter-xs">
          {(
            [
              ['all', `All Cycles (${counts.all.toLocaleString()})`],
              ['shortlisted', `Shortlisted (${counts.shortlisted})`],
              ['hired', `Hired (${counts.hired})`],
              ['archived', `Archived (${counts.archived})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={activeFilter === key}
              onClick={() => setActiveFilter(key)}
              className={`px-gutter-sm py-gutter-xs rounded font-label text-label-md transition-colors whitespace-nowrap ${
                activeFilter === key
                  ? 'bg-secondary-container text-on-secondary-container border border-secondary/40'
                  : 'bg-surface-container-high border border-outline-variant text-on-surface hover:border-primary/40'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="font-mono text-mono-sm text-outline">
          Last 30 Days · Dec 2026
        </span>
      </section>

      {/* Historical Evaluations Table */}
      <section
        aria-label="Evaluation log"
        className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="w-full overflow-x-auto bg-surface-container-low border border-outline-variant rounded-md">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container border-b border-outline-variant">
              <tr>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant"
                >
                  Candidate
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant"
                >
                  Requisition
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant"
                >
                  Evaluated
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-md text-primary"
                >
                  AI Match
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant"
                >
                  Audit
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant"
                >
                  Outcome
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredRecords.map((rec) => (
                <tr
                  key={rec.id}
                  className="hover:bg-surface-container-high/60 transition-colors duration-150"
                >
                  <td className="px-gutter-md py-gutter-sm">
                    <p className="font-title text-title-sm text-on-surface">
                      {rec.candidateName}
                    </p>
                    <p className="font-body text-body-sm text-outline">
                      {rec.role}
                    </p>
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant">
                    {rec.requisition}
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-outline tabular-nums">
                    {rec.evaluatedDate}
                  </td>
                  <td
                    className={`px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums ${
                      rec.matchScore >= 85
                        ? 'text-primary'
                        : rec.matchScore >= 70
                          ? 'text-secondary'
                          : 'text-outline'
                    }`}
                  >
                    {rec.matchScore}%
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    {rec.auditScore}/100
                  </td>
                  <td className="px-gutter-md py-gutter-sm">
                    {rec.outcome === 'Shortlisted' ||
                    rec.outcome === 'Offer Extended' ||
                    rec.outcome === 'Hired' ? (
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
                        {rec.outcome}
                      </span>
                    ) : rec.outcome === 'Needs Review' ? (
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap">
                        {rec.outcome}
                      </span>
                    ) : (
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-error-container text-on-error-container font-label text-label-sm whitespace-nowrap">
                        {rec.outcome}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
