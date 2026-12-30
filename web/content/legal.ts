/**
 * Legal pages. Structured content rendered by `app/legal/[slug]/page.tsx`.
 *
 * NOTE: This text is a starting draft for the site owner. Have counsel review
 * it (and fill in the governing-law and retention specifics) before launch.
 * Nothing here claims certifications, registrations or offices the company
 * does not yet hold.
 */

export type LegalSlug = "privacy" | "terms" | "security";

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  /** Optional bulleted list rendered after the paragraphs. */
  list?: string[];
}

export interface LegalDoc {
  slug: LegalSlug;
  title: string;
  shortTitle: string;
  description: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

export const legalDocs: readonly LegalDoc[] = [
  {
    slug: "privacy",
    title: "Privacy policy",
    shortTitle: "Privacy policy",
    description:
      "How Noventra Technologies collects, uses, stores and protects personal information submitted through this website.",
    updated: "2026-12-29",
    intro:
      "This policy explains what personal information we collect through noventra.com and our web forms, why we collect it, how long we keep it and the choices you have. It applies to enquiries, expert-network applications, job applications and anyone who browses the site.",
    sections: [
      {
        heading: "Who we are",
        paragraphs: [
          "Noventra Technologies (\u201cNoventra\u201d, \u201cwe\u201d) provides AI data, human intelligence, evaluation and managed data operations to AI companies. For questions about this policy or your personal information, use the contact form on this site and select \u201cPrivacy request\u201d as the subject.",
        ],
      },
      {
        heading: "Information we collect",
        paragraphs: ["We collect only the information you choose to give us through our forms, and limited technical information needed to operate the site."],
        list: [
          "Contact enquiries: your name, work email, company, the service you are interested in and your description of the project.",
          "Expert-network applications: your name, email, area of expertise, working languages and a description of your experience.",
          "Job applications: your name, email, optional phone number, country and time zone, optional link to a professional profile, a cover note and the r\u00e9sum\u00e9 file you upload.",
          "Technical information: the IP address of the device submitting a form is used only to limit repeated submissions and prevent abuse, and is not stored. What we keep with a submission is a salted, irreversible hash of that address, which lets us recognise repeat requests without knowing the address itself, together with a server log of the submission time, form type and reference number.",
        ],
      },
      {
        heading: "How we use information",
        list: [
          "To respond to your enquiry and, where relevant, to prepare a proposal or scope of work.",
          "To assess expert-network and job applications, including scheduling assessments and calibration tasks.",
          "To operate the website securely: preventing spam, abuse and automated submissions.",
          "To meet legal obligations, such as record keeping and responding to lawful requests.",
        ],
        paragraphs: ["We do not sell personal information. We do not use it for advertising."],
      },
      {
        heading: "Legal bases",
        paragraphs: [
          "Where the EU or UK General Data Protection Regulation applies, we rely on: legitimate interests (responding to business enquiries, protecting the site from abuse), steps taken before entering a contract (assessing applications and preparing engagements), consent (where you have given it) and legal obligation (record keeping). You may withdraw consent at any time.",
        ],
      },
      {
        heading: "Sharing and processors",
        paragraphs: [
          "We share personal information only with service providers who help us operate the website and our internal operations — for example email and file-storage providers — under contracts that restrict their use of the data. We do not otherwise disclose personal information unless required by law.",
          "Client data that we handle in the course of delivery is governed by the agreement with each client and is not covered by this policy.",
        ],
      },
      {
        heading: "Retention",
        list: [
          "Enquiries are kept for up to 24 months from the last contact, after which they are deleted.",
          "Unsuccessful applications are kept for 12 months from the decision, unless you ask us to keep your details on file for future roles.",
          "Uploaded r\u00e9sum\u00e9s are deleted on the same schedule as the application they belong to.",
          "Server logs and rate-limit records are kept for a maximum of 30 days.",
        ],
      },
      {
        heading: "Cookies and analytics",
        paragraphs: [
          "This website does not use advertising or analytics cookies and does not load third-party trackers. The only value stored in your browser is your light/dark theme preference, which is strictly necessary for the display you choose and is never sent to our servers.",
        ],
      },
      {
        heading: "Your rights",
        paragraphs: [
          "Depending on where you live, you may have the right to access, correct, delete or export your personal information, to object to or restrict certain processing, and to lodge a complaint with a supervisory authority. To exercise any of these rights, contact us through the form on this site.",
          "We respond to requests within 30 days.",
        ],
      },
      {
        heading: "Security and transfers",
        paragraphs: [
          "Information is encrypted in transit and access is limited to the people who need it. Where information is transferred outside your region, we use appropriate safeguards such as standard contractual clauses with our providers.",
          "See our Security & data handling page for how we protect data more broadly.",
        ],
      },
      {
        heading: "Changes",
        paragraphs: ["We update this policy when our practices change. The date at the top of the page shows the latest revision."],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of service",
    shortTitle: "Terms of service",
    description:
      "The terms that govern use of the Noventra Technologies website and the information published on it.",
    updated: "2026-12-01",
    intro:
      "These terms govern your use of this website. They are not the terms under which we deliver services — those are set out in a separate written agreement with each client or contributor. By using the site, you agree to these terms.",
    sections: [
      {
        heading: "Use of the website",
        paragraphs: [
          "You may use the website for lawful purposes only. You must not attempt to disrupt it, gain unauthorised access, scrape it at a volume that imposes unreasonable load, or use it to distribute malware or unlawful content.",
        ],
      },
      {
        heading: "Information on the site",
        paragraphs: [
          "The site describes our services, operating model and capabilities. It is provided for general information. Service descriptions, scope and availability may change, and specialist services are offered within a defined twelve-month scope as described on the site.",
          "Examples presented on the site are illustrative and do not describe actual client engagements unless explicitly stated.",
        ],
      },
      {
        heading: "No professional advice",
        paragraphs: ["Content on the site is not legal, financial or other professional advice."],
      },
      {
        heading: "Intellectual property",
        paragraphs: [
          "The website, its design, text, diagrams and images are owned by or licensed to Noventra Technologies and are protected by intellectual-property law. You may view and print pages for your own use. You may not reproduce, republish or commercially exploit the content without written permission.",
          "Trademarks, logos and service names shown on the site belong to their respective owners.",
        ],
      },
      {
        heading: "Forms and submissions",
        paragraphs: [
          "By submitting a form, you confirm that the information is accurate and that you are entitled to share it. Do not include confidential client material or special-category personal data in the free-text fields. We treat submissions in line with our privacy policy.",
        ],
      },
      {
        heading: "Third-party links",
        paragraphs: ["The site may link to third-party websites. We are not responsible for their content or practices."],
      },
      {
        heading: "Availability and disclaimer",
        paragraphs: [
          "The website is provided \u201cas is\u201d and \u201cas available\u201d. To the extent permitted by law, we disclaim warranties of any kind and do not guarantee that the site will be uninterrupted or error-free.",
        ],
      },
      {
        heading: "Limitation of liability",
        paragraphs: [
          "To the extent permitted by law, Noventra Technologies shall not be liable for any indirect or consequential loss arising from use of the website. Nothing in these terms excludes liability that cannot be excluded by law.",
        ],
      },
      {
        heading: "Changes and governing law",
        paragraphs: [
          "We may update these terms at any time; the date at the top of the page shows the latest revision. These terms are governed by the laws of the jurisdiction in which Noventra Technologies is established, and the courts of that jurisdiction have exclusive jurisdiction, unless mandatory law provides otherwise.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: ["Questions about these terms can be sent through the contact form on this site."],
      },
    ],
  },
  {
    slug: "security",
    title: "Security & data handling",
    shortTitle: "Security & data handling",
    description:
      "How Noventra Technologies handles client data, contributor data and website data: access, encryption, retention and incident response.",
    updated: "2026-12-01",
    intro:
      "Our clients entrust us with datasets, model outputs and evaluation material. This page sets out how we handle that material and the personal information around it. It describes practices and principles; it does not claim certifications we do not hold.",
    sections: [
      {
        heading: "Principles",
        list: [
          "Rights before work: ownership, consent and licensing are verified before any data is collected or used.",
          "Least privilege: people can access only the material they need for their assigned work.",
          "Documented handovers: every dataset carries a provenance record and every delivery is reviewed against agreed gates.",
          "Honest disclosure: we tell clients what we do and do not operate, and we do not claim controls or certifications that are not in place.",
        ],
      },
      {
        heading: "Data handling",
        list: [
          "Encryption in transit for all data moving between clients, contributors and our systems.",
          "Segmentation by client and project; material is never mixed across engagements.",
          "Dataset versioning so that changes are traceable and reproducible.",
          "Deletion on request or at the end of an engagement, in line with the client agreement.",
        ],
      },
      {
        heading: "People and access",
        list: [
          "Contributors are screened, assessed and bound by written confidentiality agreements before receiving tasks.",
          "Access to client material is granted per project and revoked when the work ends.",
          "Staff and contributors receive guideline training that includes data-handling rules.",
        ],
      },
      {
        heading: "Quality gates",
        paragraphs: [
          "Deliverables pass documented gates — consent and rights, provenance, annotation accuracy and rubric-scored review — before acceptance. Failed items return to the responsible stage.",
        ],
      },
      {
        heading: "Website security",
        list: [
          "Forms are validated on the server and rate-limited to prevent abuse and automated submissions.",
          "Uploaded files are type- and size-checked and stored under generated names.",
          "The site sets strict browser security headers and loads no third-party scripts.",
          "Infrastructure is hosted with a managed cloud provider.",
        ],
      },
      {
        heading: "Incident response",
        paragraphs: [
          "We maintain an incident-response process that covers containment, assessment, notification and post-incident review. Affected clients are notified without undue delay where a breach is likely to affect their data, and we cooperate with any regulatory obligations.",
        ],
      },
      {
        heading: "Responsible disclosure",
        paragraphs: [
          "If you believe you have found a security vulnerability in this website, please tell us through the contact form with enough detail to reproduce it. Please do not test in a way that affects other users or data. We acknowledge reports within five working days.",
        ],
      },
      {
        heading: "Questions and assessments",
        paragraphs: [
          "For security questionnaires, due-diligence requests or specific contractual requirements, contact us and we will respond with the information relevant to your engagement.",
        ],
      },
    ],
  },
];

export function getLegalDoc(slug: string): LegalDoc | undefined {
  return legalDocs.find((d) => d.slug === slug);
}
