/**
 * Careers — open roles, departments and global regions.
 *
 * Roles are a typed dataset so the role board, the role pages, the
 * application form and the JobPosting structured data all read from one place.
 * `service` links a role to the catalogue item it feeds (null for
 * company-wide roles).
 */

export type WorkType = "full-time" | "contract" | "part-time";

export const workTypes: ReadonlyArray<{ id: WorkType; label: string }> = [
  { id: "full-time", label: "Full-time" },
  { id: "contract", label: "Contract" },
  { id: "part-time", label: "Part-time" },
];

export type DepartmentId = "expert-network" | "quality-evaluation" | "engineering" | "delivery" | "commercial";

export const departments: ReadonlyArray<{ id: DepartmentId; name: string; summary: string }> = [
  {
    id: "expert-network",
    name: "Expert Network",
    summary: "Domain experts and native-language contributors who create, review and evaluate AI data.",
  },
  {
    id: "quality-evaluation",
    name: "Quality & Evaluation",
    summary: "Leads who design rubrics, run evaluations and keep quality consistent across projects.",
  },
  {
    id: "engineering",
    name: "Engineering & Data Operations",
    summary: "Engineers and analysts who move, version, secure and document data.",
  },
  {
    id: "delivery",
    name: "Delivery & Programmes",
    summary: "Programme managers who run engagements end to end with clients and contributors.",
  },
  {
    id: "commercial",
    name: "Commercial & Partnerships",
    summary: "Partnerships and commercial roles that connect client requirements to the catalogue.",
  },
];

export type RegionId = "global" | "americas" | "europe" | "africa-me" | "apac";

export const regions: ReadonlyArray<{ id: RegionId; label: string; hint: string }> = [
  { id: "global", label: "Remote — Global", hint: "Open to candidates in any region" },
  { id: "americas", label: "Remote — Americas", hint: "UTC−8 to UTC−3" },
  { id: "europe", label: "Remote — Europe & UK", hint: "UTC to UTC+3" },
  { id: "africa-me", label: "Remote — Africa & Middle East", hint: "UTC to UTC+4" },
  { id: "apac", label: "Remote — Asia-Pacific", hint: "UTC+5 to UTC+10" },
];

export interface Role {
  slug: string;
  title: string;
  department: DepartmentId;
  workType: WorkType;
  regions: RegionId[];
  /** Catalogue slug this role feeds, or null for company-wide roles. */
  service: string | null;
  /** One-line positioning shown on cards. */
  summary: string;
  responsibilities: string[];
  requirements: string[];
  niceToHave: string[];
  /** ISO date the role opened; shown on the role page. */
  posted: string;
}

export const roles: readonly Role[] = [
  {
    slug: "domain-expert-medicine",
    title: "Domain Expert — Medicine",
    department: "expert-network",
    workType: "contract",
    regions: ["global"],
    service: "human-intelligence",
    summary:
      "Review clinical and biomedical content, write expert corrections and evaluate model responses against medical accuracy.",
    responsibilities: [
      "Review AI-generated medical text for factual accuracy, completeness and appropriate caution.",
      "Write expert corrections and demonstrations that explain the correct reasoning.",
      "Classify model errors by type: factual, reasoning, omission, unsafe or poorly framed.",
      "Take part in consensus review and document disagreement where it carries signal.",
      "Follow written project guidelines and flag where they need clarification.",
    ],
    requirements: [
      "Medical degree (MD, MBBS or equivalent) or a clinical specialty qualification.",
      "Active or recent clinical, research or teaching experience.",
      "Ability to explain clinical reasoning clearly in written English.",
      "Reliable availability for scoped, project-based engagements.",
      "Completion of our domain assessment and calibration tasks.",
    ],
    niceToHave: [
      "Experience with clinical guidelines, systematic reviews or medical writing.",
      "Familiarity with evaluating language model outputs.",
      "Additional languages relevant to your practice.",
    ],
    posted: "2026-11-02",
  },
  {
    slug: "domain-expert-law",
    title: "Domain Expert — Law",
    department: "expert-network",
    workType: "contract",
    regions: ["global"],
    service: "human-intelligence",
    summary:
      "Evaluate legal reasoning in model outputs, write corrections and build preference data across your jurisdiction.",
    responsibilities: [
      "Assess model answers to legal questions for accuracy and appropriate jurisdictional nuance.",
      "Draft corrections that distinguish settled law from contested or jurisdiction-specific points.",
      "Rank alternative responses and explain your preference.",
      "Identify hallucinated citations, statutes or case references.",
      "Record disagreement and edge cases for adjudication.",
    ],
    requirements: [
      "Qualified lawyer (LLB, JD, LLM or equivalent) in at least one jurisdiction.",
      "Three or more years of practice, research or legal teaching.",
      "Clear written reasoning in English.",
      "Availability for project-based engagements.",
      "Completion of our domain assessment and calibration tasks.",
    ],
    niceToHave: [
      "Practice across more than one jurisdiction.",
      "Experience with legal-tech or regulatory analysis.",
      "Knowledge of legal-attribute taxonomies (citation, precedent, statute).",
    ],
    posted: "2026-11-02",
  },
  {
    slug: "domain-expert-finance",
    title: "Domain Expert — Finance & Accounting",
    department: "expert-network",
    workType: "contract",
    regions: ["global"],
    service: "human-intelligence",
    summary:
      "Evaluate financial and accounting reasoning, check calculations and build expert-reviewed training data.",
    responsibilities: [
      "Verify model calculations, financial reasoning and accounting treatment.",
      "Write corrections that show the working, not just the answer.",
      "Evaluate responses against IFRS or local reporting standards where relevant.",
      "Classify errors and rank alternative responses.",
      "Maintain confidentiality of any client material under NDA.",
    ],
    requirements: [
      "Professional qualification (CPA, ACA, ACCA, CFA or equivalent) or a degree in finance or accounting.",
      "Three or more years in practice, industry or research.",
      "Precision with numbers and the ability to explain methods in writing.",
      "Availability for project-based engagements.",
      "Completion of our domain assessment and calibration tasks.",
    ],
    niceToHave: [
      "Experience in audit, valuation or regulatory reporting.",
      "Familiarity with financial document extraction.",
      "Additional languages used in commercial reporting.",
    ],
    posted: "2026-11-09",
  },
  {
    slug: "native-language-contributor",
    title: "Native-Language Contributor",
    department: "expert-network",
    workType: "contract",
    regions: ["global"],
    service: "voice-speech",
    summary:
      "Record, transcribe and review speech and text in your native language for multilingual AI datasets.",
    responsibilities: [
      "Record read speech and conversational speech to a specified audio specification.",
      "Transcribe recordings accurately, including pauses and mixed-language phrasing.",
      "Review translations and model outputs for naturalness in your language.",
      "Judge whether synthetic speech sounds natural to a native listener.",
      "Keep contributor agreements and consent records current.",
    ],
    requirements: [
      "Native-level fluency in at least one of our priority languages.",
      "Ability to follow written transcription and review guidelines.",
      "A quiet recording environment and a reliable internet connection.",
      "Availability for batch-based engagements.",
      "Completion of screening and a calibration task.",
    ],
    niceToHave: [
      "Linguistics or translation training.",
      "Experience with audio recording or transcription tools.",
      "Fluency in a second language.",
    ],
    posted: "2026-10-20",
  },
  {
    slug: "ai-evaluation-lead",
    title: "Senior AI Evaluation Lead",
    department: "quality-evaluation",
    workType: "full-time",
    regions: ["global"],
    service: "ai-evaluation",
    summary:
      "Design evaluation programmes, rubrics and benchmarks for foundation-model teams, and lead the reviewers who run them.",
    responsibilities: [
      "Turn client requirements into evaluation plans: dimensions, rubrics, sample sizes and acceptance thresholds.",
      "Design and maintain benchmarks and regression suites.",
      "Lead and calibrate a panel of expert reviewers.",
      "Analyse results, write findings and present them clearly to technical and non-technical stakeholders.",
      "Improve our evaluation methods and quality gates.",
    ],
    requirements: [
      "Five or more years in ML evaluation, data quality, research or a related analytical field.",
      "Experience designing rubrics and running human evaluation at scale.",
      "Strong written communication and stakeholder management.",
      "Comfort with structured data (spreadsheets, SQL or Python).",
      "Experience working with distributed, remote teams.",
    ],
    niceToHave: [
      "Background in NLP, speech or computer vision research.",
      "Familiarity with LLM evaluation frameworks and agentic benchmarks.",
      "Experience in a data or annotation services organisation.",
    ],
    posted: "2026-10-27",
  },
  {
    slug: "post-training-data-curator",
    title: "Post-Training Data Curator",
    department: "quality-evaluation",
    workType: "full-time",
    regions: ["global"],
    service: "post-training",
    summary:
      "Curate supervised fine-tuning, preference and demonstration datasets that make models more helpful, accurate and safe.",
    responsibilities: [
      "Write and review demonstrations, preference pairs and instruction-following examples.",
      "Audit datasets for quality, consistency, leakage and alignment with guidelines.",
      "Work with domain experts to turn their corrections into structured training data.",
      "Document dataset decisions, versions and known limitations.",
      "Collaborate with evaluation leads to close the loop between findings and data.",
    ],
    requirements: [
      "Three or more years in data curation, annotation quality, technical writing or a related field.",
      "Excellent writing and careful judgement about what makes a response good.",
      "Experience with annotation guidelines and quality review.",
      "Understanding of how post-training data affects model behaviour.",
      "Strong attention to detail and documentation habits.",
    ],
    niceToHave: [
      "Experience with RLHF or preference data collection.",
      "Coding or scripting skills for dataset inspection.",
      "Domain depth in a specialist area (medicine, law, finance, engineering).",
    ],
    posted: "2026-10-27",
  },
  {
    slug: "annotation-quality-lead",
    title: "Annotation Quality Lead",
    department: "quality-evaluation",
    workType: "full-time",
    regions: ["global"],
    service: "data-annotation",
    summary:
      "Own annotation quality across text, image, audio and video projects — from guidelines to sampled review and recalibration.",
    responsibilities: [
      "Write clear annotation guidelines and keep them current as edge cases emerge.",
      "Run sampled quality review and calculate agreement and accuracy metrics.",
      "Design calibration tasks and retrain contributors when drift appears.",
      "Investigate root causes of quality failures and prevent recurrence.",
      "Report quality status to clients in a form they can audit.",
    ],
    requirements: [
      "Three or more years in annotation, labelling quality or data operations.",
      "Hands-on experience with at least two modalities (text, image, audio, video).",
      "Familiarity with inter-annotator agreement and sampling methods.",
      "Experience training and supporting distributed contributors.",
      "Clear documentation and communication skills.",
    ],
    niceToHave: [
      "Experience with annotation tooling and automation.",
      "Knowledge of 3D, sensor or trajectory annotation.",
      "Statistics or quality-engineering background.",
    ],
    posted: "2026-11-09",
  },
  {
    slug: "data-pipeline-engineer",
    title: "Data Pipeline Engineer",
    department: "engineering",
    workType: "full-time",
    regions: ["global"],
    service: "managed-operations",
    summary:
      "Build the pipelines that move, transform, version and validate datasets from collection to documented delivery.",
    responsibilities: [
      "Design and operate batch and streaming pipelines for multimodal data.",
      "Implement deduplication, validation, schema checks and provenance capture.",
      "Version datasets and keep change histories auditable.",
      "Build tooling for contributors, reviewers and QA teams.",
      "Apply security and privacy controls to every stage.",
    ],
    requirements: [
      "Four or more years of software or data engineering experience.",
      "Strong Python (or TypeScript) and SQL.",
      "Experience with workflow orchestration and processing large files (audio, video, images).",
      "Understanding of data quality, schema design and testing.",
      "Experience working remotely with cross-functional teams.",
    ],
    niceToHave: [
      "Experience with cloud data platforms and infrastructure as code.",
      "Familiarity with media processing (FFmpeg, codecs, transcription).",
      "Interest in ML data formats and tooling.",
    ],
    posted: "2026-11-16",
  },
  {
    slug: "data-rights-analyst",
    title: "Data Rights & Licensing Analyst",
    department: "engineering",
    workType: "full-time",
    regions: ["global"],
    service: "data-sourcing",
    summary:
      "Verify ownership, consent and licence terms for every data source and maintain the provenance record that travels with each dataset.",
    responsibilities: [
      "Review source licences, terms of use and consent bases.",
      "Record provenance and permitted-use scope for every dataset.",
      "Flag sources that cannot be used for the intended model training purpose.",
      "Keep rights records current, including review dates.",
      "Advise project teams on rights questions before work begins.",
    ],
    requirements: [
      "Three or more years in data governance, licensing, privacy or legal operations.",
      "Solid understanding of copyright, database rights and consent frameworks (e.g. GDPR).",
      "Meticulous documentation and record keeping.",
      "Ability to explain rights positions plainly to non-specialists.",
      "A degree in law, information management or a related field, or equivalent experience.",
    ],
    niceToHave: [
      "Privacy certification (CIPP/E, CIPM or equivalent).",
      "Experience with data catalogues or provenance tooling.",
      "Multilingual ability to review non-English licences.",
    ],
    posted: "2026-11-16",
  },
  {
    slug: "contributor-operations-manager",
    title: "Contributor Operations Manager",
    department: "delivery",
    workType: "full-time",
    regions: ["global"],
    service: "managed-operations",
    summary:
      "Recruit, onboard, schedule and support a global contributor network so every project has qualified, calibrated people.",
    responsibilities: [
      "Plan workforce capacity against the project pipeline.",
      "Run recruitment, screening, assessment and onboarding.",
      "Schedule and allocate tasks, monitor throughput and resolve blockers.",
      "Support contributors across time zones with clear communication.",
      "Track contributor quality scores and coordinate retraining.",
    ],
    requirements: [
      "Four or more years in workforce or operations management, ideally with distributed teams.",
      "Experience with vendor or freelancer management at scale.",
      "Strong organisation and communication skills.",
      "Comfort with operational metrics and dashboards.",
      "Experience working across cultures and time zones.",
    ],
    niceToHave: [
      "Experience in data operations or BPO delivery.",
      "Knowledge of contractor compliance across jurisdictions.",
      "Familiarity with contributor platforms and tooling.",
    ],
    posted: "2026-09-29",
  },
  {
    slug: "improvement-programme-manager",
    title: "Continuous Improvement Programme Manager",
    department: "delivery",
    workType: "full-time",
    regions: ["global"],
    service: "continuous-improvement",
    summary:
      "Run multi-round improvement cycles with model teams: test, identify errors, build data, re-evaluate and report.",
    responsibilities: [
      "Plan and run improvement cycles with client model teams.",
      "Coordinate experts, data teams and evaluation leads across each round.",
      "Track findings to actions and measure before-and-after results.",
      "Write clear cycle reports for client stakeholders.",
      "Improve the cycle itself: templates, metrics and handovers.",
    ],
    requirements: [
      "Five or more years in programme or project management in AI, data or technology delivery.",
      "Experience working with ML or research teams.",
      "Strong analytical reporting and stakeholder communication.",
      "Familiarity with agile or iterative delivery methods.",
      "Comfort operating across time zones.",
    ],
    niceToHave: [
      "Background in data science or ML engineering.",
      "Experience with evaluation or red-teaming programmes.",
      "Formal programme management certification.",
    ],
    posted: "2026-09-29",
  },
  {
    slug: "speech-data-specialist",
    title: "Speech Data Specialist",
    department: "engineering",
    workType: "contract",
    regions: ["global"],
    service: "voice-speech",
    summary:
      "Specify, collect and quality-check multilingual speech datasets for speech-to-text, text-to-speech and speech generation.",
    responsibilities: [
      "Define recording specifications: microphones, environments, durations and speaker criteria.",
      "Validate audio quality and transcript alignment.",
      "Evaluate speech-to-text and text-to-speech outputs with native reviewers.",
      "Document accents, dialects and recording conditions.",
      "Package audio–transcript pairs with metadata.",
    ],
    requirements: [
      "Two or more years in speech data collection, transcription QA or audio production.",
      "Familiarity with audio formats, sample rates and transcription conventions.",
      "Experience with at least one language beyond English.",
      "Careful documentation habits.",
      "Availability for batch-based engagements.",
    ],
    niceToHave: [
      "Linguistics or phonetics training.",
      "Experience with speech annotation tools.",
      "Knowledge of privacy considerations for voice data.",
    ],
    posted: "2026-11-23",
  },
  {
    slug: "video-annotation-specialist",
    title: "Video Annotation Specialist",
    department: "engineering",
    workType: "contract",
    regions: ["global"],
    service: "video-intelligence",
    summary:
      "Annotate temporal events, actions and object tracks in video, and review model understanding frame by frame.",
    responsibilities: [
      "Annotate events, actions and activities with accurate start and end times.",
      "Track objects across frames and resolve occlusions.",
      "Review model outputs for temporal and spatial accuracy.",
      "Follow guidelines for ambiguous or partially visible events.",
      "Maintain throughput and accuracy targets.",
    ],
    requirements: [
      "One or more years of video annotation or QA experience.",
      "Strong attention to detail and consistency.",
      "Ability to interpret written guidelines for edge cases.",
      "A workstation able to play high-resolution video smoothly.",
      "Availability for batch-based engagements.",
    ],
    niceToHave: [
      "Experience with 3D or multi-camera annotation.",
      "Familiarity with sports, surveillance or autonomous-driving data.",
      "Interest in computer vision.",
    ],
    posted: "2026-11-23",
  },
  {
    slug: "robotics-data-specialist",
    title: "Robotics Data Specialist",
    department: "engineering",
    workType: "contract",
    regions: ["global"],
    service: "physical-ai",
    summary:
      "Collect and annotate robot demonstration, sensor and trajectory data for manipulation and navigation tasks.",
    responsibilities: [
      "Coordinate and record robot and human-to-robot demonstrations.",
      "Annotate trajectories, grasp points and task outcomes.",
      "Validate sensor calibration and synchronisation.",
      "Evaluate task success against defined criteria.",
      "Document hardware, environments and failures.",
    ],
    requirements: [
      "Background in robotics, mechatronics or a related engineering field.",
      "Familiarity with sensor data (RGB-D, LiDAR, IMU) and coordinate frames.",
      "Hands-on experience with robot systems or data collection.",
      "Methodical documentation.",
      "Ability to work on site where a project requires it.",
    ],
    niceToHave: [
      "Experience with teleoperation or imitation learning.",
      "Programming in Python or ROS.",
      "Experience annotating 3D data.",
    ],
    posted: "2026-12-01",
  },
  {
    slug: "agentic-ai-evaluator",
    title: "Agentic AI Evaluator",
    department: "quality-evaluation",
    workType: "contract",
    regions: ["global"],
    service: "agentic-ai",
    summary:
      "Judge whether agents actually complete tasks — across browser, computer and tool use — and write trajectories that show how.",
    responsibilities: [
      "Execute multi-step tasks and record complete action trajectories.",
      "Evaluate agent trajectories for correctness, efficiency and safety.",
      "Distinguish a correct final state from a correct procedure.",
      "Write corrections and demonstrations for failed steps.",
      "Report tool and environment failures separately from agent failures.",
    ],
    requirements: [
      "Strong practical familiarity with web applications, office software and APIs.",
      "Ability to reason step by step and document reasoning.",
      "Careful, reproducible working habits.",
      "Good written English.",
      "Availability for project-based engagements.",
    ],
    niceToHave: [
      "Experience with browser automation or scripting.",
      "Background in QA or software testing.",
      "Familiarity with tool-calling or function-calling concepts.",
    ],
    posted: "2026-12-01",
  },
  {
    slug: "enterprise-partnerships-lead",
    title: "Enterprise Partnerships Lead",
    department: "commercial",
    workType: "full-time",
    regions: ["global"],
    service: null,
    summary:
      "Build relationships with AI teams and enterprises, understand their data and evaluation needs and shape the engagement.",
    responsibilities: [
      "Develop relationships with AI labs, enterprises and research groups.",
      "Understand requirements and map them to the service catalogue.",
      "Prepare proposals, statements of work and delivery plans with the delivery team.",
      "Manage ongoing partnerships and renewals.",
      "Feed market insight back into service design.",
    ],
    requirements: [
      "Five or more years in business development, partnerships or solutions consulting.",
      "Experience selling data, evaluation or AI services to technical buyers.",
      "Strong written proposals and presentation skills.",
      "Comfort with technical conversations about machine learning.",
      "Experience building a pipeline from scratch.",
    ],
    niceToHave: [
      "An existing network in the AI or data-services ecosystem.",
      "Experience in an early-stage company.",
      "Additional major business languages.",
    ],
    posted: "2026-12-08",
  },
];

export const roleCount = roles.length;

export function getRole(slug: string): Role | undefined {
  return roles.find((r) => r.slug === slug);
}

export function departmentOf(role: Role) {
  const dept = departments.find((d) => d.id === role.department);
  if (!dept) throw new Error(`Unknown department ${role.department}`);
  return dept;
}

export function regionsOf(role: Role) {
  return role.regions.map((id) => {
    const region = regions.find((r) => r.id === id);
    if (!region) throw new Error(`Unknown region ${id}`);
    return region;
  });
}

export function workTypeLabel(id: WorkType): string {
  const wt = workTypes.find((w) => w.id === id);
  if (!wt) throw new Error(`Unknown work type ${id}`);
  return wt.label;
}

/* ------------------------------------------------------------------ */
/* Careers page editorial                                               */
/* ------------------------------------------------------------------ */

export const careersPage = {
  eyebrow: "Careers · Global talent · Remote-first",
  heading: ["Build the intelligence", "behind tomorrow — from anywhere."],
  lead: "We recruit domain experts, engineers, evaluators and operators across every region. What matters is your judgement, your craft and the care you bring to the work — not where you sit.",
  hiringProcessTitle: "How we hire",
  hiringProcessLead:
    "Every role follows the same qualified pipeline we use for our expert network, so you always know where you stand and what comes next.",
  hiringSteps: [
    { number: "01", title: "Application review", text: "We read every application and reply with a decision or a next step." },
    { number: "02", title: "Intro conversation", text: "A short call to understand your background, availability and expectations." },
    { number: "03", title: "Domain assessment", text: "A practical task in your field that shows where you can contribute." },
    { number: "04", title: "Calibration", text: "Your work is scored against reference tasks so judgements stay consistent across the team." },
    { number: "05", title: "Guidelines & alignment", text: "Written guidelines for your role or project, with time to ask questions." },
    { number: "06", title: "Offer & onboarding", text: "A clear agreement, then your first live task with support close at hand." },
  ],
  valuesTitle: ["Why people", "work with us."],
  values: [
    {
      title: "Remote-first, global by design",
      text: "Work from anywhere with the hours that fit your region. We coordinate across time zones rather than centralising in one.",
    },
    {
      title: "Serious work, clearly specified",
      text: "Every project has written guidelines, agreed quality criteria and documented handovers. You always know what good looks like.",
    },
    {
      title: "Judgement over volume",
      text: "We value careful, calibrated judgement over raw throughput. Disagreement is recorded as signal, not smoothed away.",
    },
    {
      title: "Grow with the frontier",
      text: "Work on evaluation and data problems that AI teams are solving right now, alongside specialists from many fields.",
    },
  ],
  equalOpportunity:
    "Noventra Technologies is an equal-opportunity organisation. We evaluate applicants on domain ability, judgement and craft, and we do not discriminate on the basis of race, colour, religion, sex, sexual orientation, gender identity, national origin, age, disability or any other characteristic protected by law. Reasonable adjustments are available at every stage of the hiring process — tell us what you need in your application.",
  generalApplication: {
    title: "Don't see your role?",
    text: "We are always interested in qualified people. Send an open application and we will keep it on file for upcoming projects.",
    cta: "Send an open application",
  },
} as const;
