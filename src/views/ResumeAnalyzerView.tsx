import React, { useRef, useState } from 'react';
import type { Candidate } from '../types';
import { PageHeader } from '../components/PageHeader';

interface ResumeAnalyzerViewProps {
  candidates: Candidate[];
  selectedCandidateId: string;
  onSelectCandidate: (id: string) => void;
  onOpenUploadModal: () => void;
  onExportReport: () => void;
  onAnalyzeDirectFiles: (
    files: Array<{
      fileName: string;
      mimeType?: string;
      base64Data?: string;
      textContent?: string;
    }>
  ) => Promise<void>;
  isAnalyzing: boolean;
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

export const ResumeAnalyzerView: React.FC<ResumeAnalyzerViewProps> = ({
  candidates,
  selectedCandidateId,
  onSelectCandidate,
  onOpenUploadModal,
  onExportReport,
  onAnalyzeDirectFiles,
  isAnalyzing,
  apiError,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const activeCandidate =
    candidates.find((c) => c.id === selectedCandidateId) ?? candidates[0];

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const payloads = await Promise.all(
      files.map(async (file) => {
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
    await onAnalyzeDirectFiles(payloads);
  };

  return (
    <div className="flex flex-col gap-section">
      <PageHeader
        title="Resume Analyzer"
        subtitle="Parse PDF, DOCX, and TXT resumes into structured candidate profiles, skills, education, and work history"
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

      {/* Upload Dropzone + Recent Parsed Files */}
      <section
        aria-label="Resume upload and queue"
        className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-stretch"
      >
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={async (e) => {
            e.preventDefault();
            setDragActive(false);
            await handleFiles(e.dataTransfer.files);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
          }}
          className={`xl:col-span-7 bg-surface-container-low border border-dashed rounded-md p-gutter-lg flex flex-col justify-center items-center text-center gap-gutter-sm cursor-pointer transition-colors ${
            dragActive
              ? 'border-primary bg-surface-container'
              : 'border-primary/40 hover:border-primary/70'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
          />
          <div className="w-12 h-12 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary">
            <span
              className="material-symbols-outlined text-headline-md"
              aria-hidden="true"
            >
              {isAnalyzing ? 'progress_activity' : 'cloud_upload'}
            </span>
          </div>
          <h2 className="font-headline text-headline-sm text-on-surface">
            {isAnalyzing
              ? 'Extracting Candidate Intelligence...'
              : 'Drop Resume File to Extract Intelligence'}
          </h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-prose">
            Supports multi-column PDF, Microsoft Word (.docx), and plain text (.txt) up to 15 MB per file.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-gutter-xs mt-gutter-xs">
            <span className="px-gutter-sm py-gutter-xs rounded bg-surface-container-high font-mono text-mono-sm text-primary">
              PDF
            </span>
            <span className="px-gutter-sm py-gutter-xs rounded bg-surface-container-high font-mono text-mono-sm text-secondary">
              DOCX
            </span>
            <span className="px-gutter-sm py-gutter-xs rounded bg-surface-container-high font-mono text-mono-sm text-on-surface-variant">
              TXT
            </span>
          </div>
        </div>

        <div className="xl:col-span-5 bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-title-lg text-on-surface">
            Parsed Document Queue
          </h2>
          <div className="flex flex-col gap-gutter-xs max-h-60 overflow-y-auto">
            {candidates.map((c) => {
              const isActive = c.id === activeCandidate?.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectCandidate(c.id)}
                  className={`w-full flex items-center justify-between p-gutter-sm rounded border text-left transition-colors ${
                    isActive
                      ? 'bg-surface-container-high/60 border-primary/30'
                      : 'bg-surface-container border-outline-variant hover:bg-surface-container-high/40'
                  }`}
                >
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <span
                      className={`material-symbols-outlined text-title-lg ${
                        isActive ? 'text-primary' : 'text-secondary'
                      }`}
                      aria-hidden="true"
                    >
                      {c.sourceFile.endsWith('.txt') ? 'article' : 'description'}
                    </span>
                    <div className="min-w-0">
                      <p className="font-label text-label-md text-on-surface truncate">
                        {c.sourceFile}
                      </p>
                      <p className="font-mono text-mono-sm text-outline tabular-nums">
                        {c.fileSize} · {c.parserConfidence}% confidence
                      </p>
                    </div>
                  </div>
                  {isActive ? (
                    <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
                      Active
                    </span>
                  ) : (
                    <span className="font-mono text-mono-sm text-on-surface-variant">
                      Parsed
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Extracted Candidate Profile + Skills + Work Experience & Education */}
      {activeCandidate && (
        <section
          aria-label="Extracted candidate details"
          className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start"
        >
          {/* Left (5/12) */}
          <div className="xl:col-span-5 flex flex-col gap-gutter-lg">
            <article className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
                <div className="flex items-center gap-gutter-md">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-container to-secondary text-on-primary-container flex items-center justify-center font-headline text-title-lg shrink-0">
                    {activeCandidate.initials}
                  </div>
                  <div>
                    <h2 className="font-headline text-headline-sm text-on-surface">
                      {activeCandidate.name}
                    </h2>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {activeCandidate.title} · {activeCandidate.yearsExperience} Years Exp.
                    </p>
                  </div>
                </div>
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-mono text-mono-sm tabular-nums whitespace-nowrap">
                  {activeCandidate.parserConfidence}% Parsed
                </span>
              </header>

              <dl className="grid grid-cols-2 gap-gutter-sm">
                <div>
                  <dt className="font-label text-label-sm text-outline">
                    Email
                  </dt>
                  <dd className="font-body text-body-sm text-on-surface truncate">
                    {activeCandidate.email}
                  </dd>
                </div>
                <div>
                  <dt className="font-label text-label-sm text-outline">
                    Location
                  </dt>
                  <dd className="font-body text-body-sm text-on-surface">
                    {activeCandidate.location}
                  </dd>
                </div>
                <div>
                  <dt className="font-label text-label-sm text-outline">
                    Phone
                  </dt>
                  <dd className="font-mono text-mono-sm text-on-surface tabular-nums">
                    {activeCandidate.phone}
                  </dd>
                </div>
                <div>
                  <dt className="font-label text-label-sm text-outline">
                    Notice Period
                  </dt>
                  <dd className="font-body text-body-sm text-on-surface">
                    {activeCandidate.noticePeriod}
                  </dd>
                </div>
              </dl>
            </article>

            <article className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between">
                <h2 className="font-headline text-title-lg text-on-surface">
                  Extracted Skills
                </h2>
                <span className="font-mono text-mono-sm text-primary tabular-nums">
                  {activeCandidate.coreSkills.length +
                    activeCandidate.leadershipSkills.length}{' '}
                  Entities
                </span>
              </header>

              <div className="flex flex-col gap-gutter-sm">
                <p className="font-label text-label-sm text-outline">
                  Core AI &amp; Systems
                </p>
                <div className="flex flex-wrap gap-gutter-xs">
                  {activeCandidate.coreSkills.map((skill) => (
                    <span
                      key={skill.name}
                      className="px-gutter-sm py-gutter-xs rounded bg-surface-container-high border border-primary/30 text-primary font-label text-label-md"
                    >
                      {skill.name} ({skill.confidence}%)
                    </span>
                  ))}
                </div>

                <p className="font-label text-label-sm text-outline mt-gutter-xs">
                  Leadership &amp; Architecture
                </p>
                <div className="flex flex-wrap gap-gutter-xs">
                  {activeCandidate.leadershipSkills.map((skill) => (
                    <span
                      key={skill}
                      className="px-gutter-sm py-gutter-xs rounded bg-surface-container-high border border-secondary/30 text-secondary font-label text-label-md"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          </div>

          {/* Right (7/12) */}
          <div className="xl:col-span-7 flex flex-col gap-gutter-lg">
            <article className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Extracted Work Experience
                </h2>
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {activeCandidate.yearsExperience} Total Years
                </span>
              </header>

              <div className="flex flex-col gap-gutter-md">
                {activeCandidate.workExperience.map((exp, idx) => (
                  <div
                    key={`${exp.company}-${idx}`}
                    className="p-gutter-md rounded bg-surface-container border border-outline-variant flex flex-col gap-gutter-xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs">
                      <h3 className="font-headline text-title-md text-on-surface">
                        {exp.role} — {exp.company}
                      </h3>
                      <span
                        className={`font-mono text-mono-sm tabular-nums whitespace-nowrap ${
                          idx === 0 ? 'text-primary' : 'text-on-surface-variant'
                        }`}
                      >
                        {exp.period}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-on-surface-variant text-pretty">
                      {exp.summary}
                    </p>
                  </div>
                ))}
              </div>
            </article>

            <article className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-title-lg text-on-surface">
                Education &amp; Publications
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                {activeCandidate.education.map((edu, idx) => (
                  <div
                    key={`${edu.institution}-${idx}`}
                    className="p-gutter-md rounded bg-surface-container border border-outline-variant"
                  >
                    <p className="font-title text-title-sm text-on-surface">
                      {edu.degree}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {edu.institution}
                    </p>
                    <p className="font-mono text-mono-sm text-outline mt-gutter-xs tabular-nums">
                      {edu.period} · {edu.details}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>
      )}
    </div>
  );
};
