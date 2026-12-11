import React, { useState, useEffect, useMemo } from 'react';
import type {
  Candidate,
  HistoryRecord,
  JobRequisition,
  NavSection,
  ReportRecord,
  ScoringWeights,
} from './types';
import {
  DEFAULT_WEIGHTS,
  INITIAL_CANDIDATES,
  INITIAL_HISTORY,
  INITIAL_REQUISITIONS,
  INITIAL_REPORTS,
  SAMPLE_RESUME_TEXT,
} from './data/initialData';
import {
  exportAtsJson,
  exportAuditXlsxCsv,
  exportCandidatesCsv,
  exportExecutiveSummaryReport,
} from './utils/exportUtils';
import { Sidebar } from './components/Sidebar';
import { UploadResumeModal } from './components/UploadResumeModal';
import { DashboardView } from './views/DashboardView';
import { ResumeAnalyzerView } from './views/ResumeAnalyzerView';
import { JobMatcherView } from './views/JobMatcherView';
import { BatchScreenerView } from './views/BatchScreenerView';
import { ResumeQualityAuditView } from './views/ResumeQualityAuditView';
import { EvaluationHistoryView } from './views/EvaluationHistoryView';
import { ReportsExportView } from './views/ReportsExportView';
import { SettingsView } from './views/SettingsView';

const STORAGE_KEY = 'aethertalent_workspace_v1';

interface StoredWorkspace {
  candidates: Candidate[];
  requisitions: JobRequisition[];
  activeReqCode: string;
  weights: ScoringWeights;
  history: HistoryRecord[];
  reports: ReportRecord[];
  batchCount: number;
  avgLatencySec: number;
}

function loadWorkspace(): StoredWorkspace {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredWorkspace;
      if (Array.isArray(parsed.candidates) && parsed.candidates.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore corrupt localStorage and fall back to seed data
  }
  return {
    candidates: INITIAL_CANDIDATES,
    requisitions: INITIAL_REQUISITIONS,
    activeReqCode: INITIAL_REQUISITIONS[0].code,
    weights: DEFAULT_WEIGHTS,
    history: INITIAL_HISTORY,
    reports: INITIAL_REPORTS,
    batchCount: 18,
    avgLatencySec: 4.2,
  };
}

export default function App() {
  const [workspace, setWorkspace] = useState<StoredWorkspace>(() =>
    loadWorkspace()
  );
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(
    () => workspace.candidates[0]?.id ?? 'elena'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isMatching, setIsMatching] = useState(false);
  const [isBatchScreening, setIsBatchScreening] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
    } catch {
      // Ignore storage quota errors
    }
  }, [workspace]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const activeJob = useMemo(
    () =>
      workspace.requisitions.find((r) => r.code === workspace.activeReqCode) ??
      workspace.requisitions[0],
    [workspace.requisitions, workspace.activeReqCode]
  );

  const normalizeCandidate = (
    raw: Record<string, unknown>,
    fileName: string
  ): Candidate => {
    const matchScore = Number(raw.matchScore) || 0;
    const status =
      matchScore >= 85
        ? 'shortlisted'
        : matchScore >= 65
          ? 'review'
          : 'below';
    const today = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
    return {
      id: `cand-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      initials: String(raw.initials || 'CA').slice(0, 2).toUpperCase(),
      name: String(raw.name || 'Analyzed Candidate'),
      title: String(raw.title || 'Senior Engineer'),
      yearsExperience: Number(raw.yearsExperience) || 5,
      location: String(raw.location || 'Remote'),
      email: String(raw.email || 'candidate@example.com'),
      phone: String(raw.phone || 'Not provided'),
      noticePeriod: String(raw.noticePeriod || '30 Days'),
      sourceFile: fileName,
      fileSize: 'Parsed',
      parserConfidence: Number(raw.parserConfidence) || 97,
      matchScore,
      auditScore: Number(raw.auditScore) || 88,
      status,
      matchedCount: Number(raw.matchedCount) || 0,
      totalRequiredCount:
        Number(raw.totalRequiredCount) || activeJob.requirements.length,
      matchedSkills: Array.isArray(raw.matchedSkills)
        ? (raw.matchedSkills as string[])
        : [],
      missingSkills: Array.isArray(raw.missingSkills)
        ? (raw.missingSkills as string[])
        : [],
      coreSkills: Array.isArray(raw.coreSkills)
        ? (raw.coreSkills as Candidate['coreSkills'])
        : [],
      leadershipSkills: Array.isArray(raw.leadershipSkills)
        ? (raw.leadershipSkills as string[])
        : [],
      summary: String(raw.summary || ''),
      subScores: (raw.subScores as Candidate['subScores']) || {
        skills: matchScore,
        experience: matchScore,
        architecture: matchScore,
        education: 90,
      },
      auditBreakdown: (raw.auditBreakdown as Candidate['auditBreakdown']) || {
        completeness: 90,
        formatting: 88,
        clarity: 87,
      },
      auditNotes: Array.isArray(raw.auditNotes)
        ? (raw.auditNotes as Candidate['auditNotes'])
        : [],
      workExperience: Array.isArray(raw.workExperience)
        ? (raw.workExperience as Candidate['workExperience'])
        : [],
      education: Array.isArray(raw.education)
        ? (raw.education as Candidate['education'])
        : [],
      alignmentMatrix: Array.isArray(raw.alignmentMatrix)
        ? (raw.alignmentMatrix as Candidate['alignmentMatrix'])
        : [],
      evaluatedDate: today,
      requisitionCode: activeJob.code,
    };
  };

  const appendCandidatesAndHistory = (
    newCandidates: Candidate[],
    latencySec?: number
  ) => {
    setWorkspace((prev) => {
      const historyEntries: HistoryRecord[] = newCandidates.map((c) => ({
        id: `hist-${c.id}`,
        candidateName: c.name,
        role: c.title,
        requisition: c.requisitionCode,
        evaluatedDate: c.evaluatedDate,
        matchScore: c.matchScore,
        auditScore: c.auditScore,
        outcome:
          c.status === 'shortlisted'
            ? 'Shortlisted'
            : c.status === 'review'
              ? 'Needs Review'
              : 'Below Threshold',
        cycleFilter:
          c.status === 'shortlisted'
            ? 'shortlisted'
            : c.status === 'review'
              ? 'review'
              : 'archived',
      }));
      return {
        ...prev,
        candidates: [...newCandidates, ...prev.candidates],
        history: [...historyEntries, ...prev.history],
        batchCount: prev.batchCount + newCandidates.length,
        avgLatencySec: latencySec ?? prev.avgLatencySec,
      };
    });
    if (newCandidates[0]) {
      setSelectedCandidateId(newCandidates[0].id);
    }
  };

  const handleAnalyzeFiles = async (
    files: Array<{
      fileName: string;
      mimeType?: string;
      base64Data?: string;
      textContent?: string;
    }>
  ) => {
    setApiError(null);
    setIsAnalyzing(true);
    try {
      if (files.length === 1 && !files[0].fileName.toLowerCase().endsWith('.zip')) {
        const f = files[0];
        const res = await fetch('/api/analyze-resume', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...f,
            job: activeJob,
            weights: workspace.weights,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to analyze resume.');
        }
        const cand = normalizeCandidate(data.candidate, f.fileName);
        appendCandidatesAndHistory([cand], data.latencySec);
        setUploadModalOpen(false);
        showToast(`Parsed ${cand.name} (${cand.matchScore}% match)`);
      } else {
        const res = await fetch('/api/batch-screen', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            files,
            job: activeJob,
            weights: workspace.weights,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Batch screening failed.');
        }
        const added = (data.candidates as Array<Record<string, unknown>>).map(
          (c) => normalizeCandidate(c, String(c.sourceFile || 'Resume.pdf'))
        );
        appendCandidatesAndHistory(added, data.avgLatencySec);
        setUploadModalOpen(false);
        setActiveSection('batch-screener');
        showToast(`Screened ${added.length} resume(s) in batch.`);
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to analyze resume.';
      setApiError(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleParseSample = async () => {
    await handleAnalyzeFiles([
      {
        fileName: 'Maya_Lin_Principal_AI.txt',
        mimeType: 'text/plain',
        textContent: SAMPLE_RESUME_TEXT,
      },
    ]);
  };

  const handleBatchScreenFiles = async (
    files: Array<{
      fileName: string;
      mimeType?: string;
      base64Data?: string;
      textContent?: string;
    }>
  ) => {
    setApiError(null);
    setIsBatchScreening(true);
    try {
      const res = await fetch('/api/batch-screen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          files,
          job: activeJob,
          weights: workspace.weights,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Batch screening failed.');
      }
      const added = (data.candidates as Array<Record<string, unknown>>).map(
        (c) => normalizeCandidate(c, String(c.sourceFile || 'Resume.pdf'))
      );
      appendCandidatesAndHistory(added, data.avgLatencySec);
      showToast(`Screened ${added.length} resume(s) in ${data.avgLatencySec}s avg.`);
    } catch (err: unknown) {
      setApiError(
        err instanceof Error ? err.message : 'Batch screening failed.'
      );
    } finally {
      setIsBatchScreening(false);
    }
  };

  const handleRunAiMatch = async (
    candidate: Candidate,
    job: JobRequisition
  ) => {
    setApiError(null);
    setIsMatching(true);
    try {
      const res = await fetch('/api/match-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidate,
          job,
          weights: workspace.weights,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to run AI job match.');
      }
      const m = data.match;
      const updatedScore = Number(m.matchScore) || candidate.matchScore;
      const updatedStatus =
        updatedScore >= 85
          ? 'shortlisted'
          : updatedScore >= 65
            ? 'review'
            : 'below';
      setWorkspace((prev) => ({
        ...prev,
        candidates: prev.candidates.map((c) =>
          c.id === candidate.id
            ? {
                ...c,
                matchScore: updatedScore,
                status: updatedStatus,
                matchedCount: Number(m.matchedCount) || c.matchedCount,
                totalRequiredCount:
                  Number(m.totalRequiredCount) || job.requirements.length,
                matchedSkills: Array.isArray(m.matchedSkills)
                  ? m.matchedSkills
                  : c.matchedSkills,
                missingSkills: Array.isArray(m.missingSkills)
                  ? m.missingSkills
                  : c.missingSkills,
                subScores: m.subScores || c.subScores,
                alignmentMatrix: Array.isArray(m.alignmentMatrix)
                  ? m.alignmentMatrix
                  : c.alignmentMatrix,
                requisitionCode: job.code,
              }
            : c
        ),
      }));
      showToast(`Updated ${candidate.name} match score: ${updatedScore}%`);
    } catch (err: unknown) {
      setApiError(
        err instanceof Error ? err.message : 'Failed to score alignment.'
      );
    } finally {
      setIsMatching(false);
    }
  };

  const handleToggleShortlist = (id: string) => {
    setWorkspace((prev) => ({
      ...prev,
      candidates: prev.candidates.map((c) =>
        c.id === id
          ? {
              ...c,
              status: c.status === 'shortlisted' ? 'review' : 'shortlisted',
            }
          : c
      ),
    }));
    showToast('Updated candidate shortlist status.');
  };

  const handleBulkShortlist = (ids: string[]) => {
    setWorkspace((prev) => ({
      ...prev,
      candidates: prev.candidates.map((c) =>
        ids.includes(c.id) ? { ...c, status: 'shortlisted' } : c
      ),
    }));
    showToast(`Shortlisted ${ids.length} selected candidate(s).`);
  };

  const addReportEntry = (
    name: string,
    requisition: string,
    format: ReportRecord['format']
  ) => {
    const today = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
    setWorkspace((prev) => ({
      ...prev,
      reports: [
        {
          id: `rep-${Date.now()}`,
          name,
          requisition,
          format,
          generatedDate: today,
          status: 'Ready',
        },
        ...prev.reports,
      ],
    }));
  };

  const handleExportCsv = () => {
    exportCandidatesCsv(workspace.candidates, activeJob.code);
    addReportEntry(
      `${activeJob.code} Candidate Comparison Matrix`,
      activeJob.code,
      'CSV'
    );
    showToast('Exported Candidate Comparison Matrix (CSV).');
  };

  const handleGeneratePdf = () => {
    exportExecutiveSummaryReport(workspace.candidates, activeJob);
    addReportEntry(
      `${activeJob.code} Executive Shortlist Packet`,
      activeJob.code,
      'PDF'
    );
    showToast('Generated Executive Hiring Summary report.');
  };

  const handleExportXlsx = () => {
    exportAuditXlsxCsv(workspace.candidates);
    addReportEntry('Resume Quality Audit Log', 'ALL-REQ', 'XLSX');
    showToast('Exported Resume Quality Audit Log (XLSX).');
  };

  const handleExportJson = () => {
    exportAtsJson(workspace.candidates, activeJob);
    addReportEntry(
      `${activeJob.code} ATS Structured Payload`,
      activeJob.code,
      'JSON'
    );
    showToast('Exported ATS Structured JSON payload.');
  };

  const handleResetWorkspace = () => {
    localStorage.removeItem(STORAGE_KEY);
    setWorkspace({
      candidates: INITIAL_CANDIDATES,
      requisitions: INITIAL_REQUISITIONS,
      activeReqCode: INITIAL_REQUISITIONS[0].code,
      weights: DEFAULT_WEIGHTS,
      history: INITIAL_HISTORY,
      reports: INITIAL_REPORTS,
      batchCount: 18,
      avgLatencySec: 4.2,
    });
    setSelectedCandidateId(INITIAL_CANDIDATES[0].id);
    showToast('Workspace reset to default dataset.');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={(sec) => {
          setApiError(null);
          setActiveSection(sec);
        }}
        batchCount={workspace.batchCount}
        mobileOpen={mobileMenuOpen}
        onToggleMobile={() => setMobileMenuOpen((prev) => !prev)}
      />

      <main className="flex-1 min-w-0 p-page-margin flex flex-col gap-section">
        {toastMessage && (
          <div
            role="status"
            className="fixed bottom-5 right-5 z-50 px-gutter-md py-gutter-sm rounded-md bg-surface-container-highest border border-primary/40 text-on-surface font-label text-label-md shadow-xl"
          >
            {toastMessage}
          </div>
        )}

        {activeSection === 'dashboard' && (
          <DashboardView
            candidates={workspace.candidates}
            selectedCandidateId={selectedCandidateId}
            onSelectCandidate={setSelectedCandidateId}
            activeJob={activeJob}
            requisitions={workspace.requisitions}
            onSelectJob={(code) =>
              setWorkspace((prev) => ({ ...prev, activeReqCode: code }))
            }
            weights={workspace.weights}
            onUpdateWeights={(weights) =>
              setWorkspace((prev) => ({ ...prev, weights }))
            }
            onToggleShortlist={handleToggleShortlist}
            onParseSample={handleParseSample}
            isParsingSample={isAnalyzing}
            onOpenUploadModal={() => setUploadModalOpen(true)}
            onExportReport={handleExportCsv}
            onInspectAudit={(id) => {
              setSelectedCandidateId(id);
              setActiveSection('resume-quality-audit');
            }}
            apiError={apiError}
          />
        )}

        {activeSection === 'resume-analyzer' && (
          <ResumeAnalyzerView
            candidates={workspace.candidates}
            selectedCandidateId={selectedCandidateId}
            onSelectCandidate={setSelectedCandidateId}
            onOpenUploadModal={() => setUploadModalOpen(true)}
            onExportReport={handleExportCsv}
            onAnalyzeDirectFiles={handleAnalyzeFiles}
            isAnalyzing={isAnalyzing}
            apiError={apiError}
          />
        )}

        {activeSection === 'job-matcher' && (
          <JobMatcherView
            candidates={workspace.candidates}
            selectedCandidateId={selectedCandidateId}
            onSelectCandidate={setSelectedCandidateId}
            activeJob={activeJob}
            requisitions={workspace.requisitions}
            onSelectJob={(code) =>
              setWorkspace((prev) => ({ ...prev, activeReqCode: code }))
            }
            onUpdateJobRequirements={(code, requirements) =>
              setWorkspace((prev) => ({
                ...prev,
                requisitions: prev.requisitions.map((r) =>
                  r.code === code ? { ...r, requirements } : r
                ),
              }))
            }
            weights={workspace.weights}
            onRunAiMatch={handleRunAiMatch}
            isMatching={isMatching}
            onOpenUploadModal={() => setUploadModalOpen(true)}
            onExportReport={handleExportCsv}
            apiError={apiError}
          />
        )}

        {activeSection === 'batch-screener' && (
          <BatchScreenerView
            candidates={workspace.candidates}
            activeJob={activeJob}
            batchCount={workspace.batchCount}
            avgLatencySec={workspace.avgLatencySec}
            onBatchScreenFiles={handleBatchScreenFiles}
            onBulkShortlist={handleBulkShortlist}
            onSelectCandidateForDetail={(id) => {
              setSelectedCandidateId(id);
              setActiveSection('resume-analyzer');
            }}
            isBatchScreening={isBatchScreening}
            onOpenUploadModal={() => setUploadModalOpen(true)}
            onExportReport={handleExportCsv}
            apiError={apiError}
          />
        )}

        {activeSection === 'resume-quality-audit' && (
          <ResumeQualityAuditView
            candidates={workspace.candidates}
            selectedCandidateId={selectedCandidateId}
            onSelectCandidate={setSelectedCandidateId}
            onOpenUploadModal={() => setUploadModalOpen(true)}
            onExportAudit={handleExportXlsx}
          />
        )}

        {activeSection === 'evaluation-history' && (
          <EvaluationHistoryView
            history={workspace.history}
            onOpenUploadModal={() => setUploadModalOpen(true)}
            onExportReport={handleExportCsv}
          />
        )}

        {activeSection === 'reports-export' && (
          <ReportsExportView
            reports={workspace.reports}
            onGeneratePdf={handleGeneratePdf}
            onExportCsv={handleExportCsv}
            onExportXlsx={handleExportXlsx}
            onExportJson={handleExportJson}
            onDownloadReportRow={(rep) => {
              if (rep.format === 'PDF') handleGeneratePdf();
              else if (rep.format === 'CSV') handleExportCsv();
              else if (rep.format === 'XLSX') handleExportXlsx();
              else handleExportJson();
            }}
            onOpenUploadModal={() => setUploadModalOpen(true)}
          />
        )}

        {activeSection === 'settings' && (
          <SettingsView
            weights={workspace.weights}
            onUpdateWeights={(weights) =>
              setWorkspace((prev) => ({ ...prev, weights }))
            }
            requisitions={workspace.requisitions}
            onAddRequisition={(req) =>
              setWorkspace((prev) => ({
                ...prev,
                requisitions: [req, ...prev.requisitions],
                activeReqCode: req.code,
              }))
            }
            onResetWorkspace={handleResetWorkspace}
            onOpenUploadModal={() => setUploadModalOpen(true)}
            onExportReport={handleExportCsv}
          />
        )}
      </main>

      <UploadResumeModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        activeJob={activeJob}
        onAnalyzeFiles={handleAnalyzeFiles}
        isLoading={isAnalyzing}
        error={apiError}
      />
    </div>
  );
}
