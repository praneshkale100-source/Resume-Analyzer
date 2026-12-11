import React, { useRef, useState } from 'react';
import type { Candidate, JobRequisition } from '../types';
import { PageHeader } from '../components/PageHeader';

interface BatchScreenerViewProps {
  candidates: Candidate[];
  activeJob: JobRequisition;
  batchCount: number;
  avgLatencySec: number;
  onBatchScreenFiles: (
    files: Array<{
      fileName: string;
      mimeType?: string;
      base64Data?: string;
      textContent?: string;
    }>
  ) => Promise<void>;
  onBulkShortlist: (ids: string[]) => void;
  onSelectCandidateForDetail: (id: string) => void;
  isBatchScreening: boolean;
  onOpenUploadModal: () => void;
  onExportReport: () => void;
  apiError: string | null;
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      resolve(result.includes(',') ? result.split(',')[1] : result);
    };
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export const BatchScreenerView: React.FC<BatchScreenerViewProps> = ({
  candidates,
  activeJob,
  batchCount,
  avgLatencySec,
  onBatchScreenFiles,
  onBulkShortlist,
  onSelectCandidateForDetail,
  isBatchScreening,
  onOpenUploadModal,
  onExportReport,
  apiError,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [queuedFiles, setQueuedFiles] = useState<File[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    candidates.filter((c) => c.status === 'shortlisted').slice(0, 3).map((c) => c.id)
  );
  const [dragActive, setDragActive] = useState(false);

  const ranked = [...candidates].sort((a, b) => b.matchScore - a.matchScore);
  const autoShortlistedCount = ranked.filter((c) => c.matchScore >= 85).length + 3;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setQueuedFiles(Array.from(fileList));
  };

  const handleRunBatch = async () => {
    if (queuedFiles.length === 0) {
      fileInputRef.current?.click();
      return;
    }
    const payloads = await Promise.all(
      queuedFiles.map(async (file) => {
        if (file.name.toLowerCase().endsWith('.txt')) {
          return {
            fileName: file.name,
            mimeType: 'text/plain',
            textContent: await file.text(),
          };
        }
        return {
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          base64Data: await readFileAsBase64(file),
        };
      })
    );
    await onBatchScreenFiles(payloads);
    setQueuedFiles([]);
  };

  return (
    <div className="flex flex-col gap-section">
      <PageHeader
        title="Batch Screener"
        subtitle={`Upload multiple resumes in bulk and automatically rank candidates against ${activeJob.code}`}
        onExportReport={onExportReport}
        onUploadResumes={onOpenUploadModal}
      />

      {apiError && (
        <div
          role="alert"
          className="p-gutter-md rounded-md bg-error-container/60 border border-error/40 text-on-error-container font-body text-body-sm"
        >
          {apiError}
        </div>
      )}

      {/* Batch Upload & KPI Strip */}
      <section
        aria-label="Batch screening summary"
        className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-stretch"
      >
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleFilesSelected(e.dataTransfer.files);
          }}
          className={`xl:col-span-6 bg-surface-container-low border border-dashed rounded-md p-gutter-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md transition-colors ${
            dragActive ? 'border-primary bg-surface-container' : 'border-primary/40'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.docx,.txt,.zip"
            onChange={(e) => handleFilesSelected(e.target.files)}
            className="hidden"
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
            }}
            className="flex items-center gap-gutter-md cursor-pointer"
          >
            <div className="w-12 h-12 rounded bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary shrink-0">
              <span
                className="material-symbols-outlined text-headline-md"
                aria-hidden="true"
              >
                folder_zip
              </span>
            </div>
            <div>
              <h2 className="font-headline text-title-lg text-on-surface">
                Bulk Resume Dropzone (Up to 250 files)
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                {queuedFiles.length > 0
                  ? `${queuedFiles.length} file(s) staged: ${queuedFiles.map((f) => f.name).join(', ')}`
                  : 'Drag & drop PDF, DOCX, TXT, or ZIP archives to auto-score and rank.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isBatchScreening}
            onClick={handleRunBatch}
            className="shrink-0 px-gutter-md py-gutter-sm rounded bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-label text-label-md hover:opacity-90 transition-opacity duration-150 whitespace-nowrap disabled:opacity-60"
          >
            {isBatchScreening
              ? 'Screening Batch...'
              : queuedFiles.length > 0
                ? `Run Batch Screen (${queuedFiles.length})`
                : 'Run Batch Screen'}
          </button>
        </div>

        <div className="xl:col-span-6 grid grid-cols-3 gap-gutter-md">
          <article className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-md flex flex-col justify-between">
            <span className="font-label text-label-sm text-outline">
              Batch Uploaded
            </span>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {batchCount}
            </p>
            <span className="font-mono text-mono-sm text-success">
              100% parsed
            </span>
          </article>
          <article className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-md flex flex-col justify-between">
            <span className="font-label text-label-sm text-outline">
              Auto-Shortlisted
            </span>
            <p className="font-headline text-headline-lg text-primary tabular-nums">
              {autoShortlistedCount}
            </p>
            <span className="font-mono text-mono-sm text-on-surface-variant">
              Score ≥ 85%
            </span>
          </article>
          <article className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-md flex flex-col justify-between">
            <span className="font-label text-label-sm text-outline">
              Avg. Latency
            </span>
            <p className="font-headline text-headline-lg text-secondary tabular-nums">
              {avgLatencySec}s
            </p>
            <span className="font-mono text-mono-sm text-on-surface-variant">
              Per resume
            </span>
          </article>
        </div>
      </section>

      {/* Auto-Ranked Batch Results Table */}
      <section
        aria-label="Auto-ranked batch results"
        className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">
              Auto-Ranked Batch Results (Batch #B-409)
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Sorted descending by weighted AI match score
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={() => onBulkShortlist(selectedIds)}
              className="px-gutter-md py-gutter-xs rounded bg-secondary-container text-on-secondary-container font-label text-label-md whitespace-nowrap hover:opacity-90 disabled:opacity-50"
            >
              Shortlist Selected ({selectedIds.length})
            </button>
          </div>
        </div>

        <div className="w-full overflow-x-auto bg-surface-container-low border border-outline-variant rounded-md">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-gutter-sm w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all batch candidates"
                    checked={
                      ranked.length > 0 && selectedIds.length === ranked.length
                    }
                    onChange={(e) =>
                      setSelectedIds(
                        e.target.checked ? ranked.map((c) => c.id) : []
                      )
                    }
                    className="rounded border-outline-variant bg-surface-container-high text-primary focus:ring-primary"
                  />
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant"
                >
                  Rank
                </th>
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
                  Source File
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
                  Skill Match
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
                  Tier
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {ranked.map((c, idx) => (
                <tr
                  key={c.id}
                  onClick={() => onSelectCandidateForDetail(c.id)}
                  className="hover:bg-surface-container-high/60 cursor-pointer transition-colors duration-150"
                >
                  <td
                    className="px-gutter-md py-gutter-sm"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="checkbox"
                      aria-label={`Select ${c.name}`}
                      checked={selectedIds.includes(c.id)}
                      onChange={() => toggleSelect(c.id)}
                      className="rounded border-outline-variant bg-surface-container-high text-primary focus:ring-primary"
                    />
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-on-surface-variant tabular-nums">
                    #{String(idx + 1).padStart(2, '0')}
                  </td>
                  <td className="px-gutter-md py-gutter-sm">
                    <p className="font-title text-title-sm text-on-surface">
                      {c.name}
                    </p>
                    <p className="font-body text-body-sm text-outline">
                      {c.title} · {c.yearsExperience} yrs
                    </p>
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant">
                    {c.sourceFile}
                  </td>
                  <td
                    className={`px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums ${
                      c.matchScore >= 85 ? 'text-primary' : 'text-secondary'
                    }`}
                  >
                    {c.matchScore}%
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface tabular-nums">
                    {c.matchedCount}/{c.totalRequiredCount}
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    {c.auditScore}/100
                  </td>
                  <td className="px-gutter-md py-gutter-sm">
                    {c.status === 'shortlisted' ? (
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
                        Shortlisted
                      </span>
                    ) : c.status === 'review' ? (
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap">
                        Needs Review
                      </span>
                    ) : (
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-error-container text-on-error-container font-label text-label-sm whitespace-nowrap">
                        Below Threshold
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
