import type { Candidate, JobRequisition } from '../types';

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportCandidatesCsv(candidates: Candidate[], reqCode: string) {
  const headers = [
    'Rank',
    'Candidate',
    'Title',
    'Years Exp',
    'Location',
    'Email',
    'Match Score (%)',
    'Skill Ratio',
    'Audit Score (/100)',
    'Status',
    'Matched Skills',
    'Missing Skills',
    'Source File',
  ];
  const sorted = [...candidates].sort((a, b) => b.matchScore - a.matchScore);
  const rows = sorted.map((c, idx) => [
    `#${String(idx + 1).padStart(2, '0')}`,
    c.name,
    c.title,
    String(c.yearsExperience),
    c.location,
    c.email,
    String(c.matchScore),
    `${c.matchedCount}/${c.totalRequiredCount}`,
    String(c.auditScore),
    c.status,
    c.matchedSkills.join('; '),
    c.missingSkills.join('; '),
    c.sourceFile,
  ]);
  const csv = [headers, ...rows]
    .map((r) =>
      r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    )
    .join('\n');
  triggerDownload(
    `AetherTalent_${reqCode}_Comparison_Matrix.csv`,
    csv,
    'text/csv;charset=utf-8;'
  );
  return csv;
}

export function exportAuditXlsxCsv(candidates: Candidate[]) {
  const headers = [
    'Candidate',
    'Source File',
    'Parser Confidence (%)',
    'Overall Audit (/100)',
    'Completeness (%)',
    'Formatting (%)',
    'Clarity (%)',
    'Primary Audit Finding',
  ];
  const rows = candidates.map((c) => [
    c.name,
    c.sourceFile,
    String(c.parserConfidence),
    String(c.auditScore),
    String(c.auditBreakdown.completeness),
    String(c.auditBreakdown.formatting),
    String(c.auditBreakdown.clarity),
    c.auditNotes[0]?.note ?? 'Standard verification passed',
  ]);
  const tsv = [headers, ...rows].map((r) => r.join('\t')).join('\n');
  triggerDownload(
    'AetherTalent_Resume_Quality_Audit.xls',
    tsv,
    'application/vnd.ms-excel;charset=utf-8;'
  );
  return tsv;
}

export function exportAtsJson(candidates: Candidate[], job: JobRequisition) {
  const payload = {
    schemaVersion: 'aethertalent-ats-v1',
    generatedAt: new Date().toISOString(),
    requisition: {
      code: job.code,
      title: job.title,
      department: job.department,
      location: job.location,
    },
    candidates: [...candidates]
      .sort((a, b) => b.matchScore - a.matchScore)
      .map((c, idx) => ({
        rank: idx + 1,
        id: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        location: c.location,
        currentTitle: c.title,
        yearsExperience: c.yearsExperience,
        matchScore: c.matchScore,
        auditScore: c.auditScore,
        stageRecommendation: c.status,
        matchedSkills: c.matchedSkills,
        missingSkills: c.missingSkills,
        summary: c.summary,
      })),
  };
  const jsonStr = JSON.stringify(payload, null, 2);
  triggerDownload(
    `AetherTalent_${job.code}_ATS_Payload.json`,
    jsonStr,
    'application/json;charset=utf-8;'
  );
  return jsonStr;
}

export function exportExecutiveSummaryReport(
  candidates: Candidate[],
  job: JobRequisition
) {
  const sorted = [...candidates].sort((a, b) => b.matchScore - a.matchScore);
  const shortlisted = sorted.filter((c) => c.status === 'shortlisted');
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Executive Hiring Summary — ${job.code}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; max-width: 860px; margin: 40px auto; padding: 0 24px; line-height: 1.5; }
  h1 { margin: 0 0 4px; font-size: 24px; }
  .meta { color: #475569; font-size: 13px; margin-bottom: 24px; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 24px; }
  .kpi { border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
  .kpi-label { font-size: 12px; color: #64748b; }
  .kpi-val { font-size: 22px; font-weight: 700; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
  th, td { border-bottom: 1px solid #e2e8f0; padding: 10px 8px; text-align: left; }
  th { background: #f8fafc; font-weight: 600; }
</style>
</head>
<body>
  <h1>Executive Hiring Summary — ${job.code}</h1>
  <div class="meta">${job.title} · ${job.department} · Generated ${new Date().toLocaleDateString()}</div>
  <div class="grid">
    <div class="kpi"><div class="kpi-label">Candidates Evaluated</div><div class="kpi-val">${sorted.length}</div></div>
    <div class="kpi"><div class="kpi-label">Shortlisted for Panel</div><div class="kpi-val">${shortlisted.length}</div></div>
    <div class="kpi"><div class="kpi-label">Top Match Score</div><div class="kpi-val">${sorted[0]?.matchScore ?? 0}%</div></div>
  </div>
  <h2>Ranked Shortlist & Evaluation Matrix</h2>
  <table>
    <thead><tr><th>Rank</th><th>Candidate</th><th>Role</th><th>Match</th><th>Audit</th><th>Status</th></tr></thead>
    <tbody>
      ${sorted
        .map(
          (c, i) =>
            `<tr><td>#${String(i + 1).padStart(2, '0')}</td><td><strong>${c.name}</strong><br/>${c.location}</td><td>${c.title} (${c.yearsExperience} yrs)</td><td>${c.matchScore}%</td><td>${c.auditScore}/100</td><td>${c.status}</td></tr>`
        )
        .join('')}
    </tbody>
  </table>
</body>
</html>`;
  triggerDownload(
    `AetherTalent_${job.code}_Executive_Summary.html`,
    html,
    'text/html;charset=utf-8;'
  );
  return html;
}
