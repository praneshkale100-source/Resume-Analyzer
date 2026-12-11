import React from 'react';
import type { ReportRecord } from '../types';
import { PageHeader } from '../components/PageHeader';

interface ReportsExportViewProps {
  reports: ReportRecord[];
  onGeneratePdf: () => void;
  onExportCsv: () => void;
  onExportXlsx: () => void;
  onExportJson: () => void;
  onDownloadReportRow: (report: ReportRecord) => void;
  onOpenUploadModal: () => void;
}

export const ReportsExportView: React.FC<ReportsExportViewProps> = ({
  reports,
  onGeneratePdf,
  onExportCsv,
  onExportXlsx,
  onExportJson,
  onDownloadReportRow,
  onOpenUploadModal,
}) => {
  return (
    <div className="flex flex-col gap-section">
      <PageHeader
        title="Reports & Export"
        subtitle="Generate structured candidate evaluation packets, executive hiring summaries, and ATS-ready exports"
        onExportReport={onExportCsv}
        onUploadResumes={onOpenUploadModal}
      />

      {/* Report Templates Grid */}
      <section
        aria-label="Report templates"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        <article className="h-full bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span
              className="material-symbols-outlined text-primary text-headline-sm"
              aria-hidden="true"
            >
              summarize
            </span>
            <h2 className="font-headline text-title-lg text-on-surface">
              Executive Hiring Summary
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Top-ranked candidates, match distributions, and panel readiness.
            </p>
          </div>
          <button
            type="button"
            onClick={onGeneratePdf}
            className="w-full px-gutter-md py-gutter-xs rounded bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-label text-label-md hover:opacity-90"
          >
            Generate PDF
          </button>
        </article>

        <article className="h-full bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span
              className="material-symbols-outlined text-secondary text-headline-sm"
              aria-hidden="true"
            >
              table_chart
            </span>
            <h2 className="font-headline text-title-lg text-on-surface">
              Candidate Comparison Matrix
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Side-by-side rubric scores, skill gaps, and experience years.
            </p>
          </div>
          <button
            type="button"
            onClick={onExportCsv}
            className="w-full px-gutter-md py-gutter-xs rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-primary/40"
          >
            Export CSV
          </button>
        </article>

        <article className="h-full bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span
              className="material-symbols-outlined text-success text-headline-sm"
              aria-hidden="true"
            >
              fact_check
            </span>
            <h2 className="font-headline text-title-lg text-on-surface">
              Resume Quality Audit Log
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Completeness, formatting scores, and parser confidence metrics.
            </p>
          </div>
          <button
            type="button"
            onClick={onExportXlsx}
            className="w-full px-gutter-md py-gutter-xs rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-primary/40"
          >
            Export XLSX
          </button>
        </article>

        <article className="h-full bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span
              className="material-symbols-outlined text-tertiary text-headline-sm"
              aria-hidden="true"
            >
              code
            </span>
            <h2 className="font-headline text-title-lg text-on-surface">
              ATS Structured Payload
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Machine-readable JSON schema for Greenhouse &amp; Lever sync.
            </p>
          </div>
          <button
            type="button"
            onClick={onExportJson}
            className="w-full px-gutter-md py-gutter-xs rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-primary/40"
          >
            Export JSON
          </button>
        </article>
      </section>

      {/* Recent Generated Reports Table */}
      <section
        aria-label="Generated reports"
        className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Recent Generated Reports
          </h2>
          <span className="font-mono text-mono-sm text-outline">
            Retention: 90 Days
          </span>
        </div>

        <div className="w-full overflow-x-auto bg-surface-container-low border border-outline-variant rounded-md">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container border-b border-outline-variant">
              <tr>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant"
                >
                  Report Name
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
                  Format
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant"
                >
                  Generated
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant"
                >
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {reports.map((rep) => (
                <tr
                  key={rep.id}
                  onClick={() => onDownloadReportRow(rep)}
                  className="hover:bg-surface-container-high/60 cursor-pointer transition-colors duration-150"
                >
                  <td className="px-gutter-md py-gutter-sm font-title text-title-sm text-on-surface">
                    {rep.name}
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant">
                    {rep.requisition}
                  </td>
                  <td
                    className={`px-gutter-md py-gutter-sm font-mono text-mono-sm ${
                      rep.format === 'PDF'
                        ? 'text-primary'
                        : rep.format === 'CSV'
                          ? 'text-secondary'
                          : 'text-on-surface-variant'
                    }`}
                  >
                    {rep.format}
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-outline tabular-nums">
                    {rep.generatedDate}
                  </td>
                  <td className="px-gutter-md py-gutter-sm">
                    <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
                      {rep.status}
                    </span>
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
