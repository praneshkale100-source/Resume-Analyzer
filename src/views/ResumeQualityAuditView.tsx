import React from 'react';
import type { Candidate } from '../types';
import { PageHeader } from '../components/PageHeader';

interface ResumeQualityAuditViewProps {
  candidates: Candidate[];
  selectedCandidateId: string;
  onSelectCandidate: (id: string) => void;
  onOpenUploadModal: () => void;
  onExportAudit: () => void;
}

export const ResumeQualityAuditView: React.FC<ResumeQualityAuditViewProps> = ({
  candidates,
  selectedCandidateId,
  onSelectCandidate,
  onOpenUploadModal,
  onExportAudit,
}) => {
  const activeCandidate =
    candidates.find((c) => c.id === selectedCandidateId) ?? candidates[0];

  const avgAudit = Math.round(
    candidates.reduce((sum, c) => sum + c.auditScore, 0) /
      Math.max(1, candidates.length)
  );
  const avgConfidence = Math.round(
    candidates.reduce((sum, c) => sum + c.parserConfidence, 0) /
      Math.max(1, candidates.length)
  );

  return (
    <div className="flex flex-col gap-section">
      <PageHeader
        title="Resume Quality Audit"
        subtitle="Inspect document completeness, formatting hygiene, structural clarity, and extraction confidence"
        onExportReport={onExportAudit}
        onUploadResumes={onOpenUploadModal}
      />

      {/* Audit KPIs */}
      <section
        aria-label="Audit metrics"
        className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md"
      >
        <article className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface-variant">
            Mean Audit Score
          </span>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums">
            {avgAudit}/100
          </p>
          <span className="font-mono text-mono-sm text-success">
            Enterprise threshold ≥ 80
          </span>
        </article>
        <article className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface-variant">
            Parser Extraction Confidence
          </span>
          <p className="font-headline text-headline-lg text-primary tabular-nums">
            {avgConfidence}%
          </p>
          <span className="font-mono text-mono-sm text-on-surface-variant">
            PDF, DOCX &amp; TXT verified
          </span>
        </article>
        <article className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface-variant">
            Audited Documents
          </span>
          <p className="font-headline text-headline-lg text-secondary tabular-nums">
            {candidates.length}
          </p>
          <span className="font-mono text-mono-sm text-on-surface-variant">
            Zero schema parse failures
          </span>
        </article>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        {/* Candidate Audit Table */}
        <article className="xl:col-span-7 bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Document Quality Ledger
          </h2>
          <div className="w-full overflow-x-auto bg-surface-container-low border border-outline-variant rounded-md">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container border-b border-outline-variant">
                <tr>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                    Candidate
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                    Source
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-md text-primary">
                    Audit
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                    Confidence
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {candidates.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => onSelectCandidate(c.id)}
                    className={`cursor-pointer transition-colors ${
                      c.id === activeCandidate?.id
                        ? 'bg-surface-container-high/50'
                        : 'hover:bg-surface-container-high/60'
                    }`}
                  >
                    <td className="px-gutter-md py-gutter-sm">
                      <p className="font-title text-title-sm text-on-surface">
                        {c.name}
                      </p>
                      <p className="font-body text-body-sm text-outline">
                        {c.title}
                      </p>
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant">
                      {c.sourceFile}
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-success tabular-nums">
                      {c.auditScore}/100
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface tabular-nums">
                      {c.parserConfidence}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        {/* Diagnostic Detail */}
        {activeCandidate && (
          <aside className="xl:col-span-5 bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  {activeCandidate.name}
                </h2>
                <p className="font-mono text-mono-sm text-outline">
                  {activeCandidate.sourceFile} · {activeCandidate.fileSize}
                </p>
              </div>
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-mono text-mono-md tabular-nums">
                {activeCandidate.auditScore}/100
              </span>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              {(
                [
                  ['Completeness', activeCandidate.auditBreakdown.completeness],
                  ['Formatting', activeCandidate.auditBreakdown.formatting],
                  ['Clarity & Impact', activeCandidate.auditBreakdown.clarity],
                ] as const
              ).map(([label, score]) => (
                <div key={label} className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-on-surface">
                      {label}
                    </span>
                    <span className="font-mono text-mono-sm text-primary tabular-nums">
                      {score}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary-container to-secondary"
                      style={{ width: `${score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
              <h3 className="font-headline text-title-md text-on-surface">
                Diagnostic Findings
              </h3>
              {activeCandidate.auditNotes.map((note, idx) => (
                <div
                  key={`${note.category}-${idx}`}
                  className="p-gutter-sm rounded bg-surface-container border border-outline-variant flex items-start justify-between gap-gutter-sm"
                >
                  <div>
                    <p className="font-title text-title-sm text-on-surface">
                      {note.category}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {note.note}
                    </p>
                  </div>
                  <span
                    className={`px-gutter-xs py-0.5 rounded font-mono text-mono-sm shrink-0 ${
                      note.status === 'pass'
                        ? 'bg-success-container text-on-success-container'
                        : note.status === 'warn'
                          ? 'bg-warning-container text-on-warning-container'
                          : 'bg-error-container text-on-error-container'
                    }`}
                  >
                    {note.status.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </aside>
        )}
      </section>
    </div>
  );
};
