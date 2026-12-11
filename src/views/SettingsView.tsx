import React, { useState } from 'react';
import type { JobRequisition, ScoringWeights } from '../types';
import { PageHeader } from '../components/PageHeader';

interface SettingsViewProps {
  weights: ScoringWeights;
  onUpdateWeights: (weights: ScoringWeights) => void;
  requisitions: JobRequisition[];
  onAddRequisition: (req: JobRequisition) => void;
  onResetWorkspace: () => void;
  onOpenUploadModal: () => void;
  onExportReport: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  weights,
  onUpdateWeights,
  requisitions,
  onAddRequisition,
  onResetWorkspace,
  onOpenUploadModal,
  onExportReport,
}) => {
  const [draftWeights, setDraftWeights] = useState<ScoringWeights>(weights);
  const [code, setCode] = useState('REQ-2052');
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('AI Engineering');
  const [reqText, setReqText] = useState('');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const total =
    draftWeights.skills +
    draftWeights.experience +
    draftWeights.architecture +
    draftWeights.education +
    draftWeights.quality;

  const handleSaveWeights = (e: React.FormEvent) => {
    e.preventDefault();
    if (total !== 100) return;
    onUpdateWeights(draftWeights);
    setSavedMsg('Scoring rubric weights updated.');
    setTimeout(() => setSavedMsg(null), 3000);
  };

  const handleCreateReq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !title.trim() || !reqText.trim()) return;
    const requirements = reqText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    onAddRequisition({
      code: code.trim().toUpperCase(),
      title: title.trim(),
      department: department.trim() || 'Engineering',
      location: 'Remote / Hybrid',
      requirements,
      description: '',
    });
    setTitle('');
    setReqText('');
    setSavedMsg(`Created requisition ${code.trim().toUpperCase()}.`);
    setTimeout(() => setSavedMsg(null), 3000);
  };

  return (
    <div className="flex flex-col gap-section">
      <PageHeader
        title="Settings"
        subtitle="Configure AI rubric weights, manage active requisitions, and maintain workspace preferences"
        onExportReport={onExportReport}
        onUploadResumes={onOpenUploadModal}
      />

      {savedMsg && (
        <div
          role="status"
          className="p-gutter-sm rounded bg-success-container text-on-success-container font-label text-label-md"
        >
          {savedMsg}
        </div>
      )}

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        <form
          onSubmit={handleSaveWeights}
          className="xl:col-span-6 bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <header className="pb-gutter-sm border-b border-outline-variant flex items-center justify-between">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">
                Evaluation Rubric Weights
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Adjust factor importance across all candidate evaluations
              </p>
            </div>
            <span
              className={`font-mono text-mono-sm tabular-nums ${
                total === 100 ? 'text-success' : 'text-error'
              }`}
            >
              Total: {total}%
            </span>
          </header>

          {(
            [
              ['skills', 'Technical Skills & Stack Alignment'],
              ['experience', 'Domain Experience & Seniority'],
              ['architecture', 'System Architecture & Impact'],
              ['education', 'Education & Certifications'],
              ['quality', 'Resume Quality & Completeness'],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="flex items-center justify-between gap-gutter-md">
              <label
                htmlFor={`setting-${key}`}
                className="font-label text-label-md text-on-surface flex-1"
              >
                {label}
              </label>
              <input
                id={`setting-${key}`}
                type="range"
                min={0}
                max={70}
                step={5}
                value={draftWeights[key]}
                onChange={(e) =>
                  setDraftWeights((prev) => ({
                    ...prev,
                    [key]: Number(e.target.value),
                  }))
                }
                className="w-40 accent-primary-container"
              />
              <span className="font-mono text-mono-md text-primary tabular-nums w-12 text-right">
                {draftWeights[key]}%
              </span>
            </div>
          ))}

          <div className="flex items-center justify-between pt-gutter-sm border-t border-outline-variant">
            <button
              type="button"
              onClick={onResetWorkspace}
              className="px-gutter-md py-gutter-sm rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-error/50"
            >
              Reset Workspace Data
            </button>
            <button
              type="submit"
              disabled={total !== 100}
              className="px-gutter-md py-gutter-sm rounded bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-label text-label-md disabled:opacity-50"
            >
              Save Weights
            </button>
          </div>
        </form>

        <form
          onSubmit={handleCreateReq}
          className="xl:col-span-6 bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <header className="pb-gutter-sm border-b border-outline-variant">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Create Target Requisition
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              {requisitions.length} active requisitions configured
            </p>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="req-code"
                className="font-label text-label-sm text-outline"
              >
                Requisition Code
              </label>
              <input
                id="req-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="px-gutter-sm py-1.5 rounded bg-surface-container border border-outline-variant text-on-surface font-mono text-mono-sm focus:border-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="req-dept"
                className="font-label text-label-sm text-outline"
              >
                Department
              </label>
              <input
                id="req-dept"
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="px-gutter-sm py-1.5 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-sm focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="req-title"
              className="font-label text-label-sm text-outline"
            >
              Role Title
            </label>
            <input
              id="req-title"
              type="text"
              placeholder="e.g., Principal Applied ML Researcher"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-gutter-sm py-1.5 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-sm focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="req-reqs"
              className="font-label text-label-sm text-outline"
            >
              Must-Have Requirements (one per line)
            </label>
            <textarea
              id="req-reqs"
              rows={4}
              placeholder="5+ years PyTorch & distributed training&#10;Kubernetes GPU cluster orchestration"
              value={reqText}
              onChange={(e) => setReqText(e.target.value)}
              className="px-gutter-sm py-1.5 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-sm focus:border-primary focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={!code.trim() || !title.trim() || !reqText.trim()}
            className="self-end px-gutter-md py-gutter-sm rounded bg-surface-container-high border border-outline-variant text-primary font-label text-label-md hover:border-primary/50 disabled:opacity-50"
          >
            Add Requisition
          </button>
        </form>
      </section>
    </div>
  );
};
