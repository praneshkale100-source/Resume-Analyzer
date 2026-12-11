import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import JSZip from 'jszip';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '25mb' }));

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function extractDocxText(base64Data: string): Promise<string> {
  const buffer = Buffer.from(base64Data, 'base64');
  const zip = await JSZip.loadAsync(buffer);
  const docXmlFile = zip.file('word/document.xml');
  if (!docXmlFile) {
    throw new Error('Invalid DOCX archive: missing word/document.xml');
  }
  const xml = await docXmlFile.async('string');
  return xml
    .replace(/<\/w:p>/g, '\n')
    .replace(/<\/w:tr>/g, '\n')
    .replace(/<w:tab\/>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n/g, '\n')
    .trim();
}

const candidateAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    initials: { type: Type.STRING },
    title: { type: Type.STRING },
    yearsExperience: { type: Type.NUMBER },
    location: { type: Type.STRING },
    email: { type: Type.STRING },
    phone: { type: Type.STRING },
    noticePeriod: { type: Type.STRING },
    matchScore: { type: Type.INTEGER },
    auditScore: { type: Type.INTEGER },
    parserConfidence: { type: Type.INTEGER },
    matchedCount: { type: Type.INTEGER },
    totalRequiredCount: { type: Type.INTEGER },
    matchedSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    missingSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    coreSkills: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          confidence: { type: Type.INTEGER },
        },
        required: ['name', 'confidence'],
      },
    },
    leadershipSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    summary: { type: Type.STRING },
    subScores: {
      type: Type.OBJECT,
      properties: {
        skills: { type: Type.INTEGER },
        experience: { type: Type.INTEGER },
        architecture: { type: Type.INTEGER },
        education: { type: Type.INTEGER },
      },
      required: ['skills', 'experience', 'architecture', 'education'],
    },
    auditBreakdown: {
      type: Type.OBJECT,
      properties: {
        completeness: { type: Type.INTEGER },
        formatting: { type: Type.INTEGER },
        clarity: { type: Type.INTEGER },
      },
      required: ['completeness', 'formatting', 'clarity'],
    },
    auditNotes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          status: { type: Type.STRING },
          note: { type: Type.STRING },
        },
        required: ['category', 'status', 'note'],
      },
    },
    workExperience: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          role: { type: Type.STRING },
          company: { type: Type.STRING },
          period: { type: Type.STRING },
          summary: { type: Type.STRING },
        },
        required: ['role', 'company', 'period', 'summary'],
      },
    },
    education: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          degree: { type: Type.STRING },
          institution: { type: Type.STRING },
          period: { type: Type.STRING },
          details: { type: Type.STRING },
        },
        required: ['degree', 'institution', 'period', 'details'],
      },
    },
    alignmentMatrix: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          requirement: { type: Type.STRING },
          evidence: { type: Type.STRING },
          score: { type: Type.INTEGER },
          status: { type: Type.STRING },
        },
        required: ['requirement', 'evidence', 'score', 'status'],
      },
    },
  },
  required: [
    'name',
    'initials',
    'title',
    'yearsExperience',
    'location',
    'email',
    'phone',
    'noticePeriod',
    'matchScore',
    'auditScore',
    'parserConfidence',
    'matchedCount',
    'totalRequiredCount',
    'matchedSkills',
    'missingSkills',
    'coreSkills',
    'leadershipSkills',
    'summary',
    'subScores',
    'auditBreakdown',
    'auditNotes',
    'workExperience',
    'education',
    'alignmentMatrix',
  ],
};

interface ScoringWeightsInput {
  skills: number;
  experience: number;
  architecture: number;
  education: number;
  quality: number;
}

interface JobInput {
  code: string;
  title: string;
  requirements: string[];
  description?: string;
}

async function analyzeSingleResume(params: {
  fileName: string;
  mimeType?: string;
  base64Data?: string;
  textContent?: string;
  job: JobInput;
  weights: ScoringWeightsInput;
}) {
  const ai = getGeminiClient();
  const { fileName, mimeType = '', base64Data, textContent, job, weights } = params;
  const lowerName = fileName.toLowerCase();

  let extractedText = textContent || '';
  let usePdfInline = false;

  if (base64Data) {
    if (lowerName.endsWith('.pdf') || mimeType === 'application/pdf') {
      usePdfInline = true;
    } else if (
      lowerName.endsWith('.docx') ||
      mimeType.includes('wordprocessingml')
    ) {
      extractedText = await extractDocxText(base64Data);
    } else if (!extractedText) {
      extractedText = Buffer.from(base64Data, 'base64').toString('utf-8');
    }
  }

  if (!usePdfInline && !extractedText.trim()) {
    throw new Error(`No readable text found in ${fileName}`);
  }

  const prompt = `Analyze the attached candidate resume (${fileName}) against the following target requisition and weighted evaluation rubric.

Target Requisition: ${job.code} — ${job.title}
Requirements:
${job.requirements.map((r, i) => `${i + 1}. ${r}`).join('\n')}
${job.description ? `\nAdditional Context:\n${job.description}` : ''}

Scoring Rubric Weights (must total 100%):
- Technical Skills & Stack Alignment: ${weights.skills}%
- Domain Experience & Seniority: ${weights.experience}%
- System Architecture & Impact: ${weights.architecture}%
- Education & Certifications: ${weights.education}%
- Resume Quality & Completeness: ${weights.quality}%

Instructions:
1. Extract factual candidate profile fields (name, 2-letter initials, current role title, total years of experience as number, city/country location, email, phone, notice period or "30 Days" if unspecified).
2. Extract core technical skills with confidence percentages (70-99) and leadership/architecture skills.
3. Extract work experience entries (role, company, period, 1-2 sentence impact summary) and education entries (degree, institution, period, details).
4. Evaluate against every requisition requirement in alignmentMatrix (status must be "exact", "partial", or "missing"; score 0-100; evidence citing concrete facts or noting the gap).
5. Compute matchedSkills, missingSkills, matchedCount, totalRequiredCount, subScores (skills, experience, architecture, education from 0-100), auditScore (0-100), auditBreakdown (completeness, formatting, clarity 0-100), auditNotes (3 concise diagnostic notes with status "pass", "warn", or "gap"), and weighted matchScore (0-100).
6. Keep summary concise (1-2 sentences highlighting measurable engineering impact).`;

  const contents = usePdfInline
    ? {
        parts: [
          {
            inlineData: {
              mimeType: 'application/pdf',
              data: base64Data!,
            },
          },
          { text: prompt },
        ],
      }
    : `${prompt}\n\n--- RESUME CONTENT ---\n${extractedText}`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents,
    config: {
      systemInstruction:
        'You are AetherTalent AI, an enterprise technical recruitment intelligence parser and rubric evaluator. Always extract accurate, evidence-backed candidate facts without fabrication. Output strictly valid JSON matching the schema.',
      responseMimeType: 'application/json',
      responseSchema: candidateAnalysisSchema,
    },
  });

  const raw = (response.text ?? '{}').trim();
  const parsed = JSON.parse(raw);

  const matchScore = Math.max(0, Math.min(100, Number(parsed.matchScore) || 0));
  const status =
    matchScore >= 85 ? 'shortlisted' : matchScore >= 65 ? 'review' : 'below';

  return {
    ...parsed,
    status,
    sourceFile: fileName,
  };
}

app.post('/api/analyze-resume', async (req, res) => {
  try {
    const start = Date.now();
    const { fileName, mimeType, base64Data, textContent, job, weights } = req.body;
    if (!fileName || (!base64Data && !textContent)) {
      res.status(400).json({ error: 'Resume file or text content is required.' });
      return;
    }
    const result = await analyzeSingleResume({
      fileName,
      mimeType,
      base64Data,
      textContent,
      job,
      weights,
    });
    const latencySec = Number(((Date.now() - start) / 1000).toFixed(1));
    res.json({ candidate: result, latencySec });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to analyze resume.';
    console.error('Analyze resume error:', err);
    res.status(500).json({ error: message });
  }
});

app.post('/api/match-job', async (req, res) => {
  try {
    const { candidate, job, weights } = req.body;
    if (!candidate || !job) {
      res.status(400).json({ error: 'Candidate and job details are required.' });
      return;
    }

    const ai = getGeminiClient();
    const matchSchema = {
      type: Type.OBJECT,
      properties: {
        matchScore: { type: Type.INTEGER },
        matchedCount: { type: Type.INTEGER },
        totalRequiredCount: { type: Type.INTEGER },
        matchedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
        missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
        subScores: {
          type: Type.OBJECT,
          properties: {
            skills: { type: Type.INTEGER },
            experience: { type: Type.INTEGER },
            architecture: { type: Type.INTEGER },
            education: { type: Type.INTEGER },
          },
          required: ['skills', 'experience', 'architecture', 'education'],
        },
        alignmentMatrix: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              requirement: { type: Type.STRING },
              evidence: { type: Type.STRING },
              score: { type: Type.INTEGER },
              status: { type: Type.STRING },
            },
            required: ['requirement', 'evidence', 'score', 'status'],
          },
        },
        recommendation: { type: Type.STRING },
      },
      required: [
        'matchScore',
        'matchedCount',
        'totalRequiredCount',
        'matchedSkills',
        'missingSkills',
        'subScores',
        'alignmentMatrix',
        'recommendation',
      ],
    };

    const prompt = `Evaluate this candidate profile against the target job description using the weighted rubric.

Candidate: ${candidate.name} (${candidate.title}, ${candidate.yearsExperience} yrs)
Summary: ${candidate.summary}
Skills: ${(candidate.coreSkills || []).map((s: { name: string }) => s.name).join(', ')}, ${(candidate.leadershipSkills || []).join(', ')}
Experience: ${(candidate.workExperience || []).map((w: { role: string; company: string; period: string; summary: string }) => `${w.role} at ${w.company} (${w.period}): ${w.summary}`).join(' | ')}
Education: ${(candidate.education || []).map((e: { degree: string; institution: string }) => `${e.degree}, ${e.institution}`).join(' | ')}

Target Job: ${job.code} — ${job.title}
Requirements:
${(job.requirements || []).map((r: string, i: number) => `${i + 1}. ${r}`).join('\n')}
${job.description ? `\nJob Description Notes:\n${job.description}` : ''}

Weights: Skills ${weights.skills}%, Experience ${weights.experience}%, Architecture ${weights.architecture}%, Education ${weights.education}%, Quality ${weights.quality}%.

Return requirement-by-requirement alignment (status: "exact", "partial", or "missing"), updated subScores, matched/missing skills, and overall weighted matchScore.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are AetherTalent AI job-matching engine. Provide objective, evidence-grounded alignment scores.',
        responseMimeType: 'application/json',
        responseSchema: matchSchema,
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({ match: parsed });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to match candidate to job.';
    console.error('Match job error:', err);
    res.status(500).json({ error: message });
  }
});

app.post('/api/batch-screen', async (req, res) => {
  try {
    const start = Date.now();
    const { files, job, weights } = req.body;
    if (!Array.isArray(files) || files.length === 0) {
      res.status(400).json({ error: 'At least one resume file is required.' });
      return;
    }

    // Expand any .zip archives into individual supported files
    const expandedFiles: Array<{
      fileName: string;
      mimeType?: string;
      base64Data?: string;
      textContent?: string;
    }> = [];

    for (const f of files) {
      const lower = (f.fileName || '').toLowerCase();
      if (lower.endsWith('.zip') && f.base64Data) {
        const zip = await JSZip.loadAsync(Buffer.from(f.base64Data, 'base64'));
        for (const [entryName, entry] of Object.entries(zip.files)) {
          if (entry.dir || entryName.startsWith('__MACOSX')) continue;
          const baseName = path.basename(entryName);
          const lEntry = baseName.toLowerCase();
          if (
            lEntry.endsWith('.pdf') ||
            lEntry.endsWith('.docx') ||
            lEntry.endsWith('.txt')
          ) {
            const buf = await entry.async('nodebuffer');
            expandedFiles.push({
              fileName: baseName,
              mimeType: lEntry.endsWith('.pdf')
                ? 'application/pdf'
                : lEntry.endsWith('.docx')
                  ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
                  : 'text/plain',
              base64Data: buf.toString('base64'),
            });
          }
        }
      } else {
        expandedFiles.push(f);
      }
    }

    if (expandedFiles.length === 0) {
      res.status(400).json({
        error: 'No supported PDF, DOCX, or TXT resumes found in batch upload.',
      });
      return;
    }

    const results = [];
    const errors: Array<{ fileName: string; error: string }> = [];

    for (const file of expandedFiles) {
      try {
        const evaluated = await analyzeSingleResume({
          ...file,
          job,
          weights,
        });
        results.push(evaluated);
      } catch (fileErr: unknown) {
        errors.push({
          fileName: file.fileName,
          error:
            fileErr instanceof Error ? fileErr.message : 'Failed to parse file',
        });
      }
    }

    if (results.length === 0 && errors.length > 0) {
      res.status(500).json({ error: errors[0].error, errors });
      return;
    }

    const totalSec = (Date.now() - start) / 1000;
    const avgLatencySec = Number(
      (totalSec / Math.max(1, results.length)).toFixed(1)
    );

    res.json({
      candidates: results,
      errors,
      avgLatencySec,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Batch screening failed.';
    console.error('Batch screen error:', err);
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AetherTalent AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
