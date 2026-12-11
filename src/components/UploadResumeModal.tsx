import React, { useState, useRef } from 'react';
import type { JobRequisition } from '../types';
import { SAMPLE_RESUME_TEXT } from '../data/initialData';

interface UploadResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeJob: JobRequisition;
  onAnalyzeFiles: (
    files: Array<{
      fileName: string;
      mimeType?: string;
      base64Data?: string;
      textContent?: string;
    }>
  ) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export const UploadResumeModal: React.FC<UploadResumeModalProps> = ({
  isOpen,
  onClose,
  activeJob,
  onAnalyzeFiles,
  isLoading,
  error,
}) => {
  const [pastedText, setPastedText] = useState('');
  const [candidateFileName, setCandidateFileName] = useState('Candidate_Resume.txt');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(files);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFiles.length > 0) {
      const payloads = await Promise.all(
        selectedFiles.map(async (file) => {
          if (file.name.toLowerCase().endsWith('.txt')) {
            const textContent = await file.text();
            return {
              fileName: file.name,
              mimeType: 'text/plain',
              textContent,
            };
          }
          const base64Data = await readFileAsBase64(file);
          return {
            fileName: file.name,
            mimeType: file.type || 'application/octet-stream',
            base64Data,
          };
        })
      );
      await onAnalyzeFiles(payloads);
      setSelectedFiles([]);
    } else if (pastedText.trim()) {
      await onAnalyzeFiles([
        {
          fileName: candidateFileName.trim() || 'Candidate_Resume.txt',
          mimeType: 'text/plain',
          textContent: pastedText.trim(),
        },
      ]);
      setPastedText('');
    }
  };

  const handleLoadSample = () => {
    setCandidateFileName('Maya_Lin_Principal_AI.txt');
    setPastedText(SAMPLE_RESUME_TEXT);
    setSelectedFiles([]);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dim/80 backdrop-blur-xs p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
    >
      <div className="w-full max-w-2xl bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md shadow-2xl max-h-[90vh] overflow-y-auto">
        <header className="flex items-start justify-between gap-gutter-md pb-gutter-sm border-b border-outline-variant">
          <div>
            <h2
              id="upload-modal-title"
              className="font-headline text-headline-sm text-on-surface"
            >
              Upload &amp; Analyze Candidate Resumes
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant mt-gutter-xs">
              Target Requisition: {activeJob.code} — {activeJob.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Close modal"
            className="p-1.5 rounded bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          {/* File Dropzone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
            }}
            role="button"
            tabIndex={0}
            className="bg-surface-container border border-dashed border-primary/40 rounded-md p-gutter-lg flex flex-col items-center justify-center text-center gap-gutter-sm cursor-pointer hover:border-primary transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.docx,.txt,.zip"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="w-11 h-11 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                cloud_upload
              </span>
            </div>
            <div>
              <p className="font-headline text-title-md text-on-surface">
                {selectedFiles.length > 0
                  ? `${selectedFiles.length} file(s) selected for screening`
                  : 'Select PDF, DOCX, TXT, or ZIP archive'}
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                {selectedFiles.length > 0
                  ? selectedFiles.map((f) => f.name).join(', ')
                  : 'Click to browse local files (supports batch upload)'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">
              Or paste resume text directly
            </span>
            <button
              type="button"
              onClick={handleLoadSample}
              className="px-gutter-sm py-gutter-xs rounded bg-surface-container-high border border-outline-variant text-primary font-label text-label-sm hover:border-primary/50"
            >
              Load Sample Resume (Dr. Maya Lin)
            </button>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="resume-file-name"
              className="font-label text-label-sm text-outline"
            >
              Document Label
            </label>
            <input
              id="resume-file-name"
              type="text"
              value={candidateFileName}
              onChange={(e) => setCandidateFileName(e.target.value)}
              disabled={selectedFiles.length > 0 || isLoading}
              className="w-full px-gutter-sm py-gutter-sm rounded bg-surface-container border border-outline-variant text-on-surface font-mono text-mono-sm focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="resume-paste-input"
              className="font-label text-label-sm text-outline"
            >
              Resume Text
            </label>
            <textarea
              id="resume-paste-input"
              rows={6}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              disabled={selectedFiles.length > 0 || isLoading}
              placeholder="Paste full candidate resume content here..."
              className="w-full px-gutter-sm py-gutter-sm rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-sm focus:border-primary focus:outline-none"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="p-gutter-sm rounded bg-error-container/60 border border-error/40 text-on-error-container font-body text-body-sm"
            >
              {error}
            </div>
          )}

          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-xs border-t border-outline-variant">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-gutter-md py-gutter-sm rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:bg-surface-container-highest"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                isLoading ||
                (selectedFiles.length === 0 && !pastedText.trim())
              }
              className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-label text-label-md hover:opacity-90 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                {isLoading ? 'progress_activity' : 'auto_awesome'}
              </span>
              <span>
                {isLoading
                  ? 'Analyzing with AI...'
                  : selectedFiles.length > 1
                    ? `Screen ${selectedFiles.length} Resumes`
                    : 'Run AI Resume Analysis'}
              </span>
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
};
