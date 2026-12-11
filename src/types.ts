export type NavSection =
  | 'dashboard'
  | 'resume-analyzer'
  | 'job-matcher'
  | 'batch-screener'
  | 'resume-quality-audit'
  | 'evaluation-history'
  | 'reports-export'
  | 'settings';

export type CandidateStatus = 'shortlisted' | 'review' | 'below';

export interface CoreSkill {
  name: string;
  confidence: number;
}

export interface WorkExperience {
  role: string;
  company: string;
  period: string;
  summary: string;
}

export interface EducationEntry {
  degree: string;
  institution: string;
  period: string;
  details: string;
}

export interface AlignmentItem {
  requirement: string;
  evidence: string;
  score: number;
  status: 'exact' | 'partial' | 'missing';
}

export interface AuditNote {
  category: string;
  status: 'pass' | 'warn' | 'gap';
  note: string;
}

export interface Candidate {
  id: string;
  initials: string;
  name: string;
  title: string;
  yearsExperience: number;
  location: string;
  email: string;
  phone: string;
  noticePeriod: string;
  sourceFile: string;
  fileSize: string;
  parserConfidence: number;
  matchScore: number;
  auditScore: number;
  status: CandidateStatus;
  matchedCount: number;
  totalRequiredCount: number;
  matchedSkills: string[];
  missingSkills: string[];
  coreSkills: CoreSkill[];
  leadershipSkills: string[];
  summary: string;
  subScores: {
    skills: number;
    experience: number;
    architecture: number;
    education: number;
  };
  auditBreakdown: {
    completeness: number;
    formatting: number;
    clarity: number;
  };
  auditNotes: AuditNote[];
  workExperience: WorkExperience[];
  education: EducationEntry[];
  alignmentMatrix: AlignmentItem[];
  evaluatedDate: string;
  requisitionCode: string;
}

export interface JobRequisition {
  code: string;
  title: string;
  department: string;
  location: string;
  requirements: string[];
  description: string;
}

export interface ScoringWeights {
  skills: number;
  experience: number;
  architecture: number;
  education: number;
  quality: number;
}

export interface HistoryRecord {
  id: string;
  candidateName: string;
  role: string;
  requisition: string;
  evaluatedDate: string;
  matchScore: number;
  auditScore: number;
  outcome: 'Shortlisted' | 'Offer Extended' | 'Needs Review' | 'Below Threshold' | 'Hired' | 'Archived';
  cycleFilter: 'shortlisted' | 'hired' | 'archived' | 'review';
}

export interface ReportRecord {
  id: string;
  name: string;
  requisition: string;
  format: 'PDF' | 'CSV' | 'XLSX' | 'JSON';
  generatedDate: string;
  status: 'Ready';
  payload?: string;
}
