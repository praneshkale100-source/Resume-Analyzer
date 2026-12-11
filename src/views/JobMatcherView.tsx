import React, { useState } from 'react';
import type { Candidate, JobRequisition, ScoringWeights } from '../types';
import { PageHeader } from '../components/PageHeader';

interface JobMatcherViewProps {
  candidates: Candidate[];
  selectedCandidateId: string;
  onSelectCandidate: (id: string) => void;
  activeJob: JobRequisition;
  requisitions: JobRequisition[];
  onSelectJob: (code: string) => void;
  onUpdateJobRequirements: (code: string, requirements: string[]) => void;
  weights: ScoringWeights;
  onRunAiMatch: (candidate: Candidate, job: JobRequisition) => Promise<void>;
  isMatching: boolean;
  onOpenUploadModal: () => void;
  onExportReport: () => void;
  apiError: string | null;
}

export const JobMatcherView: React.FC<JobMatcherViewProps> = ({
  candidates,
  selectedCandidateId,
  onSelectCandidate,
  activeJob,
  requisitions,
  onSelectJob,
  onUpdateJobRequirements,
  onRunAiMatch,
  isMatching,
  onOpenUploadModal,
  onExportReport,
  apiError,
}) => {
  const [newRequirement, setNewRequirement] = useState('');
  const activeCandidate =
    candidates.find((c) => c.id === selectedCandidateId) ?? candidates[0];

  const handleAddRequirement = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newRequirement.trim();
    if (!trimmed) return;
    onUpdateJobRequirements(activeJob.code, [
      ...activeJob.requirements,
      trimmed,
    ]);
    setNewRequirement('');
  };

  const handleRemoveRequirement = (idx: number) => {
    onUpdateJobRequirements(
      activeJob.code,
      activeJob.requirements.filter((_, i) => i !== idx)
    );
  };

  if (!activeCandidate) return null;

  return (
    <div className="flex flex-col gap-section">
      <PageHeader
        title="Job Matcher"
        subtitle="Compare candidate resumes against target job descriptions with semantic skill & weighted rubric scoring"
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

      {/* Selector Bar */}
      <section
        aria-label="Comparison controls"
        className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md"
      >
        <div className="flex flex-wrap items-center gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <label
              htmlFor="matcher-candidate"
              className="font-label text-label-md text-on-surface-variant"
            >
              Candidate:
            </label>
            <select
              id="matcher-candidate"
              value={activeCandidate.id}
              onChange={(e) => onSelectCandidate(e.target.value)}
              className="bg-surface-container border border-outline-variant rounded px-gutter-sm py-1.5 text-on-surface font-label text-label-md focus:border-primary focus:outline-none"
            >
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.matchScore}%)
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <label
              htmlFor="matcher-job"
              className="font-label text-label-md text-on-surface-variant"
            >
              Requisition:
            </label>
            <select
              id="matcher-job"
              value={activeJob.code}
              onChange={(e) => onSelectJob(e.target.value)}
              className="bg-surface-container border border-outline-variant rounded px-gutter-sm py-1.5 text-on-surface font-label text-label-md focus:border-primary focus:outline-none"
            >
              {requisitions.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.code} — {r.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          disabled={isMatching}
          onClick={() => onRunAiMatch(activeCandidate, activeJob)}
          className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-label text-label-md hover:opacity-90 disabled:opacity-60 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            {isMatching ? 'progress_activity' : 'auto_awesome'}
          </span>
          <span>{isMatching ? 'Scoring Alignment...' : 'Re-Score with AI'}</span>
        </button>
      </section>

      {/* Overall Match Banner */}
      <section
        aria-label="Match score overview"
        className="bg-surface-container-low border border-primary/30 rounded-md p-gutter-lg flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg"
      >
        <div className="flex items-center gap-gutter-lg">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-container to-secondary flex flex-col items-center justify-center text-on-primary-container shrink-0">
            <span className="font-headline text-headline-md tabular-nums leading-none">
              {activeCandidate.matchScore}%
            </span>
            <span className="font-mono text-mono-sm">MATCH</span>
          </div>
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">
              {activeCandidate.name} vs. {activeJob.title}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {activeJob.code} · {activeCandidate.matchedCount} of{' '}
              {activeCandidate.totalRequiredCount} required competencies verified ·{' '}
              {activeCandidate.matchScore >= 85
                ? 'Recommended for Technical Panel'
                : 'Recommended for Hiring Manager Review'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md shrink-0">
          <div className="bg-surface-container border border-outline-variant rounded p-gutter-sm text-center">
            <p className="font-label text-label-sm text-outline">Skills</p>
            <p className="font-mono text-mono-md text-primary tabular-nums">
              {activeCandidate.subScores.skills}%
            </p>
          </div>
          <div className="bg-surface-container border border-outline-variant rounded p-gutter-sm text-center">
            <p className="font-label text-label-sm text-outline">Experience</p>
            <p className="font-mono text-mono-md text-primary tabular-nums">
              {activeCandidate.subScores.experience}%
            </p>
          </div>
          <div className="bg-surface-container border border-outline-variant rounded p-gutter-sm text-center">
            <p className="font-label text-label-sm text-outline">Architecture</p>
            <p className="font-mono text-mono-md text-secondary tabular-nums">
              {activeCandidate.subScores.architecture}%
            </p>
          </div>
          <div className="bg-surface-container border border-outline-variant rounded p-gutter-sm text-center">
            <p className="font-label text-label-sm text-outline">Education</p>
            <p className="font-mono text-mono-md text-success tabular-nums">
              {activeCandidate.subScores.education}%
            </p>
          </div>
        </div>
      </section>

      {/* Side-by-Side Comparison */}
      <section
        aria-label="Job description and resume alignment"
        className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start"
      >
        {/* Left (5/12): Target Job Description */}
        <article className="xl:col-span-5 bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">
                Job Description ({activeJob.code})
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                {activeJob.title}
              </p>
            </div>
            <span className="px-gutter-sm py-gutter-xs rounded bg-surface-container-high font-mono text-mono-sm text-primary whitespace-nowrap">
              Active JD
            </span>
          </header>

          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md text-on-surface">
              Must-Have Requirements
            </h3>
            <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-on-surface-variant">
              {activeJob.requirements.map((req, idx) => (
                <li
                  key={`${req}-${idx}`}
                  className="p-gutter-sm rounded bg-surface-container border border-outline-variant flex items-center justify-between gap-2"
                >
                  <span>{req}</span>
                  {activeJob.requirements.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveRequirement(idx)}
                      aria-label={`Remove requirement ${req}`}
                      className="text-outline hover:text-error shrink-0"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        close
                      </span>
                    </button>
                  )}
                </li>
              ))}
            </ul>

            <form
              onSubmit={handleAddRequirement}
              className="flex items-center gap-gutter-xs mt-gutter-xs"
            >
              <input
                type="text"
                value={newRequirement}
                onChange={(e) => setNewRequirement(e.target.value)}
                placeholder="Add requirement (e.g., Triton kernels)..."
                className="flex-1 px-gutter-sm py-1.5 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-sm focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                className="px-gutter-sm py-1.5 rounded bg-surface-container-high border border-outline-variant text-primary font-label text-label-sm hover:border-primary/40 whitespace-nowrap"
              >
                Add
              </button>
            </form>
          </div>
        </article>

        {/* Right (7/12): Requirement-by-Requirement Alignment */}
        <article className="xl:col-span-7 bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">
                Requirement-by-Requirement Alignment
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Semantic evidence extracted from {activeCandidate.sourceFile}
              </p>
            </div>
            <span className="font-mono text-mono-sm text-success tabular-nums whitespace-nowrap">
              {activeCandidate.matchedCount} / {activeCandidate.totalRequiredCount}{' '}
              Matched
            </span>
          </header>

          <div className="flex flex-col gap-gutter-sm">
            {activeCandidate.alignmentMatrix.map((item, idx) => {
              const isMissing = item.status === 'missing';
              const isPartial = item.status === 'partial';
              return (
                <div
                  key={`${item.requirement}-${idx}`}
                  className={`p-gutter-md rounded bg-surface-container border flex items-start justify-between gap-gutter-md ${
                    isMissing ? 'border-error/30' : 'border-outline-variant'
                  }`}
                >
                  <div>
                    <p className="font-title text-title-sm text-on-surface">
                      {item.requirement}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant mt-gutter-xs">
                      {item.evidence}
                    </p>
                  </div>
                  {isMissing ? (
                    <span className="px-gutter-sm py-gutter-xs rounded-full bg-error-container text-on-error-container font-mono text-mono-sm whitespace-nowrap shrink-0">
                      Missing
                    </span>
                  ) : isPartial ? (
                    <span className="px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-mono text-mono-sm tabular-nums whitespace-nowrap shrink-0">
                      {item.score}% Partial
                    </span>
                  ) : (
                    <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-mono text-mono-sm tabular-nums whitespace-nowrap shrink-0">
                      {item.score}% Exact
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </article>
      </section>
    </div>
  );
};
