import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle: React.ReactNode;
  onExportReport: () => void;
  onUploadResumes: () => void;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  onExportReport,
  onUploadResumes,
}) => {
  return (
    <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
      <div>
        <h1 className="font-headline text-headline-lg text-on-surface text-balance">
          {title}
        </h1>
        <div className="font-body text-body-md text-on-surface-variant mt-gutter-xs">
          {subtitle}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
        <button
          type="button"
          onClick={onExportReport}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-surface-container-high text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-highest hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-150 whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            download
          </span>
          <span>Export Report</span>
        </button>

        <button
          type="button"
          onClick={onUploadResumes}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-label text-label-lg hover:opacity-90 focus-visible:outline-2 focus-visible:outline-primary transition-opacity duration-150 whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            upload_file
          </span>
          <span>Upload Resumes</span>
        </button>
      </div>
    </header>
  );
};
