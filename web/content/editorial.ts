/**
 * Shared editorial content: operating capabilities, principles, the project
 * lifecycle, the improvement cycle and expert qualification. These appear on
 * several pages and are kept here so every page renders the same text.
 */

/* ------------------------------------------------------------------ */
/* Layer 4 — operating capabilities                                     */
/* ------------------------------------------------------------------ */

export interface CapabilityGroup {
  name: string;
  items: { name: string; purpose: string }[];
}

export const capabilityGroups: readonly CapabilityGroup[] = [
  {
    name: "Rights & provenance",
    items: [
      { name: "Data governance", purpose: "Manage data rights, permissions and use." },
      { name: "Data provenance", purpose: "Track where data comes from." },
      { name: "Privacy operations", purpose: "Protect sensitive information." },
      { name: "Data security", purpose: "Control access to customer data." },
    ],
  },
  {
    name: "People & quality",
    items: [
      { name: "Contributor governance", purpose: "Verify and manage human contributors." },
      { name: "Quality management", purpose: "Maintain consistent quality." },
    ],
  },
  {
    name: "Engineering & delivery",
    items: [
      { name: "Dataset versioning", purpose: "Track changes across datasets." },
      { name: "Data pipeline engineering", purpose: "Move and transform data reliably." },
      { name: "Synthetic data operations", purpose: "Generate artificial training data." },
    ],
  },
  {
    name: "Model oversight",
    items: [
      { name: "AI safety operations", purpose: "Assess model risks." },
      { name: "Continuous evaluation", purpose: "Track model performance over time." },
      { name: "Agentic data operations", purpose: "Support agent training and testing." },
    ],
  },
];

export const capabilityCount = capabilityGroups.reduce((n, g) => n + g.items.length, 0);

export const capabilityNames = new Set(capabilityGroups.flatMap((g) => g.items.map((i) => i.name)));

/* ------------------------------------------------------------------ */
/* Principles                                                           */
/* ------------------------------------------------------------------ */

export interface Principle {
  number: string;
  title: string;
  text: string;
}

export const principles: readonly Principle[] = [
  { number: "01", title: "Provenance & transparency", text: "Know where data comes from and how it is used." },
  { number: "02", title: "Quality by design", text: "Build confidence through process, not promises." },
  { number: "03", title: "Responsible AI operations", text: "Operate with integrity and accountability." },
  { number: "04", title: "Long-term partnership", text: "Grow together for a more capable AI future." },
];

export const principlesBand = {
  eyebrow: "Quality & trust",
  heading: ["Built for reliability.", "Designed for trust."],
  lead: "A rigorous approach to quality, transparency and responsible AI — because the systems our clients build have to work in the real world.",
  image: "principles_plaza",
  imageAlt: "Monochrome photograph of a lone figure crossing a vast concrete plaza",
} as const;

/* ------------------------------------------------------------------ */
/* Steps                                                                */
/* ------------------------------------------------------------------ */

export interface Step {
  number: string;
  title: string;
  text: string;
}

export const lifecycleSteps: readonly Step[] = [
  { number: "01", title: "Share Requirements", text: "Outline your AI data, language, annotation or evaluation goals clearly." },
  { number: "02", title: "Confirm Sourcing & People", text: "Align data sources, native contributors or domain reviewers to the brief." },
  { number: "03", title: "Verify Rights & Permissions", text: "Confirm ownership, provenance, consent and written permissions upfront." },
  { number: "04", title: "Prepare & Annotate Data", text: "Execute structured preparation, labelling and guideline-driven processing." },
  { number: "05", title: "Review & Evaluate Quality", text: "Run human quality review and structured evaluation against agreed checks." },
  { number: "06", title: "Deliver & Iterate", text: "Provide documented handover and fold feedback into future data cycles." },
];

export const improvementSteps: readonly Step[] = [
  { number: "01", title: "Customer provides an AI model", text: "We receive an agreed model endpoint, outputs or evaluation environment." },
  { number: "02", title: "Experts test the model", text: "Qualified experts examine its responses against agreed criteria." },
  { number: "03", title: "We identify mistakes", text: "We classify incorrect, incomplete, unsafe or poor-quality responses." },
  { number: "04", title: "We create improvement data", text: "Experts write corrections, demonstrations and preference examples." },
  { number: "05", title: "We prepare training data", text: "Our data team structures, validates and quality-checks the material." },
  { number: "06", title: "The customer improves the model", text: "The AI company uses the prepared data in its own training or post-training process." },
  { number: "07", title: "We evaluate it again", text: "We test the updated model and compare its results with the earlier version." },
  { number: "08", title: "The cycle repeats", text: "We continue identifying weaknesses and measuring improvements." },
];

export const qualificationSteps: readonly Step[] = [
  { number: "01", title: "Screening", text: "Identity, availability and agreements are confirmed before any task is assigned." },
  { number: "02", title: "Domain assessment", text: "Qualifications are reviewed and practical tests establish where an expert can contribute." },
  { number: "03", title: "Calibration", text: "Candidates are scored against reference tasks so that judgements are consistent across the network." },
  { number: "04", title: "Guideline training", text: "Every project has written instructions. Contributors are trained on them before starting." },
  { number: "05", title: "Active pool", text: "Qualified contributors are matched to live tasks that fit their domain and language." },
  { number: "06", title: "Ongoing quality review", text: "Work is sampled and scored; feedback is used to re-calibrate and to guide further training." },
];

export const importantDistinction = {
  label: "Important distinction",
  text: "Noventra can supply the evaluation, expert feedback and training data. Actual model training or deployment is performed by the customer unless separately contracted and technically supported by Noventra.",
} as const;

/* ------------------------------------------------------------------ */
/* Human intelligence                                                   */
/* ------------------------------------------------------------------ */

export const expertDomains: readonly string[] = [
  "Medicine — doctors and specialists",
  "Law — legal professionals",
  "Engineering — technical experts",
  "Finance and accounting professionals",
  "Research and academia",
  "Language — native-language experts and linguists",
];

export const contributorRoles: readonly string[] = [
  "Native-language contributors",
  "Medical doctors and specialists",
  "Legal professionals",
  "Engineers and technical experts",
  "Finance and accounting professionals",
  "Researchers and academics",
];

export const illustrativeExample = {
  disclaimer: "Illustrative example — not a completed customer project",
  heading: "Coordinating an end-to-end Nepali speech dataset request rather than supplying isolated tasks.",
  meta: "Voice AI product · Germany · Nepali-language speech",
  disclosure:
    "This example illustrates how Noventra plans to manage a complete requirement end to end. It is not an active client engagement or a completed case study.",
  steps: [
    "Scope voice product goals, dialect expectations, audio specs and timeline.",
    "Confirm speaker consent, recording ownership and permitted AI usage rights.",
    "Coordinate native Nepali speakers to contribute authorised recordings.",
    "Transcribe speech accurately, with rules for pauses and mixed-language phrasing.",
    "Run human quality review checking audio clarity and transcript accuracy.",
    "Package validated audio–transcript pairs with clear documentation.",
    "Share structured delivery reporting and capture feedback for future batches.",
  ],
} as const;

/* ------------------------------------------------------------------ */
/* AI-native, honestly stated                                           */
/* ------------------------------------------------------------------ */

export const aiNative = {
  heading: ["Human intelligence paired with", "practical AI-assisted workflows."],
  means: {
    title: "What AI-native means here",
    text: "AI-assisted research, workflow preparation, structured quality checks and organised knowledge systems.",
  },
  doesNotMean: {
    title: "What it does not mean",
    text: "It does not mean removing humans, automating everything, or claiming live internal infrastructure that is not yet built.",
  },
} as const;
