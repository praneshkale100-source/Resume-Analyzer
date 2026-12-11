import type {
  Candidate,
  HistoryRecord,
  JobRequisition,
  ReportRecord,
  ScoringWeights,
} from '../types';

export const DEFAULT_WEIGHTS: ScoringWeights = {
  skills: 35,
  experience: 25,
  architecture: 20,
  education: 10,
  quality: 10,
};

export const INITIAL_REQUISITIONS: JobRequisition[] = [
  {
    code: 'REQ-2048',
    title: 'Staff ML & Distributed Systems Engineer',
    department: 'Core AI Platform',
    location: 'Zurich / Remote',
    requirements: [
      '6+ years building distributed ML training or inference systems',
      'Production expertise in PyTorch, CUDA / Triton, and NCCL',
      'Kubernetes GPU orchestration at multi-node scale',
      'Systems programming in Rust, Go, or C++',
      'Experience with Ray Serve or Triton Inference Server',
    ],
    description:
      'Lead architecture for multi-node GPU training clusters, high-throughput inference gateways, and resilient model deployment pipelines.',
  },
  {
    code: 'REQ-2041',
    title: 'Principal Data Architect',
    department: 'Data Infrastructure',
    location: 'San Francisco / Hybrid',
    requirements: [
      '8+ years designing petabyte-scale lakehouse and streaming architectures',
      'Deep expertise with Apache Iceberg, Spark, Flink, and Kafka',
      'Multi-region cloud governance across AWS and GCP',
      'Strong SQL query optimization and metadata catalog design',
    ],
    description:
      'Own global data platform strategy, real-time feature stores, and enterprise data lineage.',
  },
  {
    code: 'REQ-2035',
    title: 'Cloud Security Lead',
    department: 'Platform Trust & Security',
    location: 'London / Hybrid',
    requirements: [
      '7+ years securing Kubernetes, multi-cloud IAM, and zero-trust workloads',
      'Hands-on Terraform, eBPF runtime detection, and KMS architecture',
      'SOC2 / ISO 27001 automated compliance controls',
    ],
    description:
      'Lead infrastructure security engineering and cryptographic workload attestation.',
  },
];

export const INITIAL_CANDIDATES: Candidate[] = [
  {
    id: 'elena',
    initials: 'ER',
    name: 'Elena Rostova',
    title: 'Staff ML Engineer',
    yearsExperience: 8.2,
    location: 'Zurich, Switzerland',
    email: 'elena.rostova@ml-labs.ch',
    phone: '+41 44 580 29 14',
    noticePeriod: '30 Days',
    sourceFile: 'Elena_Rostova_CV.pdf',
    fileSize: '1.4 MB',
    parserConfidence: 99,
    matchScore: 96,
    auditScore: 94,
    status: 'shortlisted',
    matchedCount: 11,
    totalRequiredCount: 12,
    matchedSkills: ['PyTorch', 'Distributed Training', 'Kubernetes', 'CUDA / Triton'],
    missingSkills: ['Ray Serve'],
    coreSkills: [
      { name: 'PyTorch', confidence: 99 },
      { name: 'CUDA / Triton', confidence: 96 },
      { name: 'Distributed Training', confidence: 98 },
      { name: 'Kubernetes', confidence: 94 },
      { name: 'Rust', confidence: 91 },
    ],
    leadershipSkills: [
      'GPU Cluster Scheduling',
      'Technical Mentorship',
      'RFC Authoring',
    ],
    summary:
      'Led multi-node LLM pre-training clusters (512+ H100 GPUs) at DeepScale Labs, cutting checkpoint recovery overhead by 41%.',
    subScores: {
      skills: 98,
      experience: 95,
      architecture: 94,
      education: 96,
    },
    auditBreakdown: {
      completeness: 96,
      formatting: 94,
      clarity: 92,
    },
    auditNotes: [
      {
        category: 'Quantified Impact',
        status: 'pass',
        note: 'All 3 recent roles cite concrete latency, QPS, and cluster scale metrics.',
      },
      {
        category: 'Structured Chronology',
        status: 'pass',
        note: 'Zero employment gaps detected from 2016 through present.',
      },
      {
        category: 'Keyword Coverage',
        status: 'warn',
        note: 'TensorRT inference documented; Ray Serve keyword absent from CV.',
      },
    ],
    workExperience: [
      {
        role: 'Staff Machine Learning Engineer',
        company: 'DeepScale Labs',
        period: '2023 – Present',
        summary:
          'Architected 512-GPU H100 pre-training clusters using PyTorch FSDP and custom NCCL topologies, reducing checkpoint recovery overhead by 41%.',
      },
      {
        role: 'Senior ML Infrastructure Engineer',
        company: 'Helvetia AI',
        period: '2020 – 2023',
        summary:
          'Built low-latency TensorRT and Rust inference microservices serving 45k QPS with automated canary rollbacks on Kubernetes.',
      },
      {
        role: 'Machine Learning Engineer',
        company: 'Zurich Vision Systems',
        period: '2018 – 2020',
        summary:
          'Developed distributed feature pipelines and automated model evaluation suites in Python and Apache Arrow.',
      },
    ],
    education: [
      {
        degree: 'M.Sc. Computer Science',
        institution: 'ETH Zurich · Machine Intelligence Track',
        period: '2016 – 2018',
        details: 'GPA 5.7/6.0',
      },
      {
        degree: 'B.Sc. Software Engineering',
        institution: 'EPFL Lausanne',
        period: '2013 – 2016',
        details: 'Summa Cum Laude',
      },
    ],
    alignmentMatrix: [
      {
        requirement: 'Distributed ML Training (5+ yrs)',
        evidence:
          'Evidence: 8.2 yrs experience; led 512-GPU H100 pre-training clusters at DeepScale Labs.',
        score: 99,
        status: 'exact',
      },
      {
        requirement: 'PyTorch, CUDA / Triton & NCCL',
        evidence:
          'Evidence: Custom NCCL topologies and PyTorch FSDP optimization (-41% recovery overhead).',
        score: 97,
        status: 'exact',
      },
      {
        requirement: 'Kubernetes & Rust Systems',
        evidence:
          'Evidence: Built Rust inference microservices serving 45k QPS on Kubernetes at Helvetia AI.',
        score: 94,
        status: 'exact',
      },
      {
        requirement: 'Ray Serve Orchestration',
        evidence:
          'Gap: TensorRT serving verified, but Ray Serve is not explicitly listed in resume.',
        score: 35,
        status: 'missing',
      },
    ],
    evaluatedDate: 'Dec 11, 2026',
    requisitionCode: 'REQ-2048',
  },
  {
    id: 'marcus',
    initials: 'MV',
    name: 'Marcus Vance',
    title: 'Principal Backend Architect',
    yearsExperience: 10,
    location: 'Austin, US',
    email: 'marcus.vance@cloudscale.io',
    phone: '+1 512 490 8821',
    noticePeriod: '30 Days',
    sourceFile: 'Marcus_Vance_Resume.docx',
    fileSize: '820 KB',
    parserConfidence: 96,
    matchScore: 91,
    auditScore: 91,
    status: 'shortlisted',
    matchedCount: 10,
    totalRequiredCount: 12,
    matchedSkills: ['Go', 'Rust', 'Kubernetes', 'gRPC Mesh'],
    missingSkills: ['PyTorch', 'CUDA / Triton'],
    coreSkills: [
      { name: 'Rust', confidence: 97 },
      { name: 'Go', confidence: 98 },
      { name: 'Kubernetes', confidence: 95 },
      { name: 'gRPC Mesh', confidence: 94 },
      { name: 'C++', confidence: 88 },
    ],
    leadershipSkills: [
      'Platform Reliability',
      'Architecture Review Board',
      'Cross-Org Scaling',
    ],
    summary:
      'Architected high-throughput inference gateways serving 180k req/s with sub-15ms p99 latency at CloudScale.',
    subScores: {
      skills: 90,
      experience: 96,
      architecture: 94,
      education: 85,
    },
    auditBreakdown: {
      completeness: 93,
      formatting: 90,
      clarity: 90,
    },
    auditNotes: [
      {
        category: 'Systems Depth',
        status: 'pass',
        note: 'Strong evidence of production Rust/Go concurrency and Kubernetes networking.',
      },
      {
        category: 'ML Kernel Exposure',
        status: 'gap',
        note: 'Limited hands-on GPU kernel (CUDA/Triton) authoring shown.',
      },
    ],
    workExperience: [
      {
        role: 'Principal Backend Architect',
        company: 'CloudScale Systems',
        period: '2021 – Present',
        summary:
          'Architected multi-region inference gateway in Rust and Go handling 180k req/s at <15ms p99 latency.',
      },
      {
        role: 'Staff Distributed Systems Engineer',
        company: 'AetherNet',
        period: '2017 – 2021',
        summary:
          'Designed Kubernetes custom operators and Envoy gRPC service mesh across 400+ bare-metal nodes.',
      },
    ],
    education: [
      {
        degree: 'B.S. Computer Engineering',
        institution: 'University of Texas at Austin',
        period: '2012 – 2016',
        details: 'Honors Program',
      },
    ],
    alignmentMatrix: [
      {
        requirement: 'Systems programming in Rust, Go, or C++',
        evidence: 'Evidence: 10 yrs production Rust & Go gateway engineering.',
        score: 98,
        status: 'exact',
      },
      {
        requirement: 'Kubernetes GPU orchestration at multi-node scale',
        evidence: 'Evidence: Built custom Kubernetes operators for 400+ node fleets.',
        score: 93,
        status: 'exact',
      },
      {
        requirement: 'PyTorch, CUDA / Triton, and NCCL',
        evidence: 'Gap: Gateway inference integration only; no direct CUDA kernel work.',
        score: 45,
        status: 'missing',
      },
    ],
    evaluatedDate: 'Dec 11, 2026',
    requisitionCode: 'REQ-2048',
  },
  {
    id: 'kenji',
    initials: 'KS',
    name: 'Kenji Sato',
    title: 'ML Platform Lead',
    yearsExperience: 7,
    location: 'Tokyo, Japan',
    email: 'k.sato@sakura-ai.jp',
    phone: '+81 3 5550 1924',
    noticePeriod: '45 Days',
    sourceFile: 'Kenji_Sato_2026.pdf',
    fileSize: '1.1 MB',
    parserConfidence: 97,
    matchScore: 88,
    auditScore: 90,
    status: 'shortlisted',
    matchedCount: 10,
    totalRequiredCount: 12,
    matchedSkills: ['PyTorch', 'Ray Serve', 'Kubernetes', 'Go'],
    missingSkills: ['CUDA / Triton'],
    coreSkills: [
      { name: 'PyTorch', confidence: 95 },
      { name: 'Ray Serve', confidence: 96 },
      { name: 'Kubernetes', confidence: 93 },
      { name: 'Go', confidence: 89 },
    ],
    leadershipSkills: ['MLOps Governance', 'Team Lead (12 Engineers)'],
    summary:
      'Built multi-tenant Ray Serve and PyTorch training orchestration serving 30+ internal research teams.',
    subScores: {
      skills: 91,
      experience: 87,
      architecture: 88,
      education: 89,
    },
    auditBreakdown: {
      completeness: 91,
      formatting: 90,
      clarity: 89,
    },
    auditNotes: [
      {
        category: 'Orchestration Fit',
        status: 'pass',
        note: 'Direct Ray Serve production scale validated across multi-cluster workloads.',
      },
    ],
    workExperience: [
      {
        role: 'ML Platform Lead',
        company: 'Sakura Intelligence',
        period: '2022 – Present',
        summary:
          'Scaled Ray Serve inference and PyTorch distributed job scheduling across 256 A100 GPUs.',
      },
    ],
    education: [
      {
        degree: 'M.Eng. Computer Science',
        institution: 'University of Tokyo',
        period: '2017 – 2019',
        details: 'Distributed Computing Lab',
      },
    ],
    alignmentMatrix: [
      {
        requirement: 'Ray Serve or Triton Inference Server',
        evidence: 'Evidence: Production Ray Serve cluster lead for 30+ ML teams.',
        score: 96,
        status: 'exact',
      },
      {
        requirement: 'Kubernetes GPU orchestration',
        evidence: 'Evidence: Multi-cluster GPU scheduling via Kueue and KubeRay.',
        score: 93,
        status: 'exact',
      },
    ],
    evaluatedDate: 'Dec 11, 2026',
    requisitionCode: 'REQ-2048',
  },
  {
    id: 'priya',
    initials: 'PN',
    name: 'Priya Nair',
    title: 'Senior AI Systems Engineer',
    yearsExperience: 6,
    location: 'Toronto, Canada',
    email: 'priya.nair@vectorworks.ca',
    phone: '+1 416 555 0198',
    noticePeriod: '14 Days',
    sourceFile: 'Priya_Nair_CV.txt',
    fileSize: '48 KB',
    parserConfidence: 94,
    matchScore: 84,
    auditScore: 88,
    status: 'review',
    matchedCount: 9,
    totalRequiredCount: 12,
    matchedSkills: ['PyTorch', 'TensorRT', 'Ray Serve', 'Python'],
    missingSkills: ['Rust', 'Multi-Node NCCL'],
    coreSkills: [
      { name: 'PyTorch', confidence: 93 },
      { name: 'TensorRT', confidence: 92 },
      { name: 'Ray Serve', confidence: 90 },
      { name: 'Python', confidence: 97 },
    ],
    leadershipSkills: ['Evaluation Harnesses', 'Cross-Functional Delivery'],
    summary:
      'Built quantized model serving pipelines and automated evaluation harnesses for enterprise RAG deployments.',
    subScores: {
      skills: 85,
      experience: 82,
      architecture: 84,
      education: 88,
    },
    auditBreakdown: {
      completeness: 90,
      formatting: 87,
      clarity: 87,
    },
    auditNotes: [
      {
        category: 'Plaintext Structure',
        status: 'warn',
        note: 'TXT resume lacks explicit section headers for publications.',
      },
    ],
    workExperience: [
      {
        role: 'Senior AI Systems Engineer',
        company: 'VectorWorks AI',
        period: '2021 – Present',
        summary:
          'Optimized INT8 TensorRT and Ray Serve pipelines reducing GPU inference cost by 34%.',
      },
    ],
    education: [
      {
        degree: 'M.A.Sc. Electrical & Computer Engineering',
        institution: 'University of Toronto',
        period: '2018 – 2020',
        details: 'Thesis in Model Compression',
      },
    ],
    alignmentMatrix: [
      {
        requirement: 'Ray Serve or Triton Inference Server',
        evidence: 'Evidence: Optimized Ray Serve + TensorRT INT8 pipelines (-34% cost).',
        score: 92,
        status: 'exact',
      },
      {
        requirement: 'Systems programming in Rust, Go, or C++',
        evidence: 'Gap: Primarily Python & Cython; Rust/Go not listed.',
        score: 40,
        status: 'missing',
      },
    ],
    evaluatedDate: 'Dec 08, 2026',
    requisitionCode: 'REQ-2048',
  },
  {
    id: 'daniel',
    initials: 'DO',
    name: 'Daniel Okafor',
    title: 'Distributed Infra Engineer',
    yearsExperience: 5,
    location: 'London, UK',
    email: 'daniel.okafor@infra-uk.co.uk',
    phone: '+44 20 7946 0821',
    noticePeriod: '30 Days',
    sourceFile: 'Daniel_Okafor_CV.pdf',
    fileSize: '910 KB',
    parserConfidence: 92,
    matchScore: 79,
    auditScore: 82,
    status: 'review',
    matchedCount: 8,
    totalRequiredCount: 12,
    matchedSkills: ['Kubernetes', 'Terraform', 'Go', 'Prometheus'],
    missingSkills: ['PyTorch', 'CUDA / Triton'],
    coreSkills: [
      { name: 'Kubernetes', confidence: 94 },
      { name: 'Go', confidence: 88 },
      { name: 'Terraform', confidence: 92 },
      { name: 'Prometheus', confidence: 90 },
    ],
    leadershipSkills: ['Incident Command', 'Observability Standards'],
    summary:
      'Managed GPU scheduling and multi-region observability pipelines across AWS EKS and bare-metal clusters.',
    subScores: {
      skills: 76,
      experience: 78,
      architecture: 82,
      education: 84,
    },
    auditBreakdown: {
      completeness: 85,
      formatting: 80,
      clarity: 81,
    },
    auditNotes: [
      {
        category: 'Impact Quantification',
        status: 'warn',
        note: 'Add cluster size or SLA numbers to 2019–2021 experience bullets.',
      },
    ],
    workExperience: [
      {
        role: 'Distributed Infra Engineer',
        company: 'CoreNode UK',
        period: '2021 – Present',
        summary:
          'Automated GPU node provisioning and Prometheus telemetry across 120 EKS nodes.',
      },
    ],
    education: [
      {
        degree: 'B.Sc. Software Engineering',
        institution: 'Imperial College London',
        period: '2017 – 2020',
        details: 'First Class Honours',
      },
    ],
    alignmentMatrix: [
      {
        requirement: 'Kubernetes GPU orchestration',
        evidence: 'Evidence: EKS GPU node provisioning and Karpenter scaling.',
        score: 88,
        status: 'exact',
      },
      {
        requirement: 'PyTorch, CUDA / Triton, and NCCL',
        evidence: 'Gap: Infrastructure support only; no PyTorch/CUDA authoring.',
        score: 30,
        status: 'missing',
      },
    ],
    evaluatedDate: 'Dec 06, 2026',
    requisitionCode: 'REQ-2048',
  },
];

export const INITIAL_HISTORY: HistoryRecord[] = [
  {
    id: 'hist-1',
    candidateName: 'Elena Rostova',
    role: 'Staff ML Engineer',
    requisition: 'REQ-2048',
    evaluatedDate: 'Dec 11, 2026',
    matchScore: 96,
    auditScore: 94,
    outcome: 'Shortlisted',
    cycleFilter: 'shortlisted',
  },
  {
    id: 'hist-2',
    candidateName: 'Sofia Alvarez',
    role: 'Principal Data Architect',
    requisition: 'REQ-2041',
    evaluatedDate: 'Dec 09, 2026',
    matchScore: 93,
    auditScore: 92,
    outcome: 'Offer Extended',
    cycleFilter: 'hired',
  },
  {
    id: 'hist-3',
    candidateName: 'Priya Nair',
    role: 'Senior AI Systems',
    requisition: 'REQ-2048',
    evaluatedDate: 'Dec 08, 2026',
    matchScore: 84,
    auditScore: 88,
    outcome: 'Needs Review',
    cycleFilter: 'review',
  },
  {
    id: 'hist-4',
    candidateName: 'Liam Kowalski',
    role: 'Cloud Security Lead',
    requisition: 'REQ-2035',
    evaluatedDate: 'Dec 05, 2026',
    matchScore: 58,
    auditScore: 71,
    outcome: 'Below Threshold',
    cycleFilter: 'archived',
  },
];

export const INITIAL_REPORTS: ReportRecord[] = [
  {
    id: 'rep-1',
    name: 'REQ-2048 Executive Shortlist Packet',
    requisition: 'REQ-2048',
    format: 'PDF',
    generatedDate: 'Dec 11, 2026',
    status: 'Ready',
  },
  {
    id: 'rep-2',
    name: 'Batch #B-409 Full Ranking Export',
    requisition: 'REQ-2048',
    format: 'CSV',
    generatedDate: 'Dec 10, 2026',
    status: 'Ready',
  },
  {
    id: 'rep-3',
    name: 'Q4 Talent Pipeline Skill Gap Audit',
    requisition: 'ALL-REQ',
    format: 'XLSX',
    generatedDate: 'Dec 07, 2026',
    status: 'Ready',
  },
];

export const SAMPLE_RESUME_TEXT = `Dr. Maya Lin
Principal Distributed AI Architect | San Francisco, CA
Email: maya.lin@tensorgrid.dev | Phone: +1 415 891 4402 | Notice Period: 30 Days

SUMMARY
9 years building distributed ML training frameworks, Triton inference pipelines, and Rust/Go control planes across 1,000+ GPU clusters.

EXPERIENCE
Principal AI Infrastructure Engineer — TensorGrid Systems (2022 – Present)
- Architected multi-node PyTorch FSDP and Megatron-LM training fabric across 1,024 H100 GPUs with custom NCCL ring topologies, improving MFU from 39% to 54%.
- Designed Ray Serve + Triton Inference Server autoscaling engine on Kubernetes serving 92k QPS at 18ms p99 latency.

Senior Systems Engineer — Nimbus Compute (2019 – 2022)
- Built high-throughput Rust and Go telemetry collectors and GPU bin-packing Kubernetes scheduler plugins.
- Authored CUDA / Triton fused attention kernels delivering 2.1x throughput speedup on A100 clusters.

Software Engineer — Palo Alto Research Labs (2017 – 2019)
- Implemented C++ distributed parameter servers and automated benchmark regression suites.

EDUCATION
Ph.D. Computer Science (Distributed Systems) — Stanford University (2013 – 2017)
B.S. EECS — UC Berkeley (2009 – 2013), Highest Honours

SKILLS
PyTorch, CUDA, Triton, NCCL, Ray Serve, Kubernetes, Rust, Go, C++, Distributed Training, TensorRT`;
