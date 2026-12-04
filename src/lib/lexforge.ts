// LexForge rule engine + sample regulation data. All summaries are paraphrased, never quotes.
export type JurisdictionId = "EU" | "IN" | "US-CA";
export type Topic = "erasure" | "retention" | "transfer" | "breach" | "consent" | "storage";
export type SourceStatus = "linked" | "needs-research" | "mock";

export interface Jurisdiction { id: JurisdictionId; name: string; law: string }
export interface Requirement {
  id: string;
  jurisdiction: JurisdictionId | "SAMPLE";
  topic: Topic;
  title: string;
  summary: string;
  status: SourceStatus;
  sourceUrl?: string;
  sourceLabel?: string;
}
export interface Conflict {
  id: string;
  a: string;
  b: string;
  severity: "high" | "medium" | "low";
  why: string;
  decisions: string[];
  workaround: string[];
  questions: string[];
}

export const JURISDICTIONS: Jurisdiction[] = [
  { id: "EU", name: "European Union", law: "GDPR (Regulation (EU) 2016/679)" },
  { id: "IN", name: "India", law: "Digital Personal Data Protection Act, 2023" },
  { id: "US-CA", name: "California, US", law: "CCPA / CPRA" },
];

const GDPR_URL = "https://eur-lex.europa.eu/eli/reg/2016/679/oj";
const MEITY_URL = "https://www.meity.gov.in/";
const CCPA_URL = "https://oag.ca.gov/privacy/ccpa";

export const REQUIREMENTS: Requirement[] = [
  { id: "eu-erasure", jurisdiction: "EU", topic: "erasure", title: "Right to erasure",
    summary: "Data subjects may request deletion of their personal data; controllers must act without undue delay when a listed ground applies (see Art. 17 for grounds and exceptions).",
    status: "linked", sourceUrl: GDPR_URL, sourceLabel: "GDPR official text, Art. 17" },
  { id: "eu-transfer", jurisdiction: "EU", topic: "transfer", title: "Restricted transfers outside the EU",
    summary: "Transfers of personal data to third countries need a lawful mechanism such as an adequacy decision or appropriate safeguards (see Chapter V).",
    status: "linked", sourceUrl: GDPR_URL, sourceLabel: "GDPR official text, Chapter V (Art. 44–49)" },
  { id: "eu-breach", jurisdiction: "EU", topic: "breach", title: "Breach notification to authority",
    summary: "Controllers notify the supervisory authority of qualifying personal data breaches, generally within 72 hours of becoming aware (see Art. 33).",
    status: "linked", sourceUrl: GDPR_URL, sourceLabel: "GDPR official text, Art. 33" },
  { id: "eu-storage", jurisdiction: "EU", topic: "storage", title: "Storage limitation",
    summary: "Personal data should be kept in identifiable form no longer than necessary for its purpose (see Art. 5(1)(e)).",
    status: "linked", sourceUrl: GDPR_URL, sourceLabel: "GDPR official text, Art. 5" },
  { id: "in-erasure", jurisdiction: "IN", topic: "erasure", title: "Right to correction and erasure",
    summary: "Data principals can request erasure of personal data; exact timelines and exceptions depend on the Act and its implementing rules.",
    status: "needs-research", sourceUrl: MEITY_URL, sourceLabel: "MeitY (find DPDP Act + Rules text)" },
  { id: "in-transfer", jurisdiction: "IN", topic: "transfer", title: "Cross-border transfer restrictions",
    summary: "Government may restrict transfers to notified countries; sector regulators may impose stricter localisation. Current list of restrictions unverified.",
    status: "needs-research", sourceUrl: MEITY_URL, sourceLabel: "MeitY (verify notifications)" },
  { id: "in-breach", jurisdiction: "IN", topic: "breach", title: "Breach intimation to Board and principals",
    summary: "Personal data breaches must be intimated to the Data Protection Board and affected data principals; form and timing set by rules.",
    status: "needs-research", sourceUrl: MEITY_URL, sourceLabel: "MeitY (verify DPDP Rules)" },
  { id: "in-retention", jurisdiction: "IN", topic: "retention", title: "Erase once purpose is served",
    summary: "Fiduciaries should erase data when the purpose is no longer served unless retention is required by law. Sector-specific retention periods need research.",
    status: "needs-research", sourceUrl: MEITY_URL, sourceLabel: "MeitY (verify)" },
  { id: "ca-deletion", jurisdiction: "US-CA", topic: "erasure", title: "Right to delete",
    summary: "Consumers may request deletion of personal information, subject to statutory exceptions.",
    status: "linked", sourceUrl: CCPA_URL, sourceLabel: "California AG — CCPA overview" },
  { id: "mock-fin-retention", jurisdiction: "SAMPLE", topic: "retention", title: "[MOCK] Financial record retention",
    summary: "Sample rule for demo: transaction records linked to a user must be retained for 8 years. Not a real regulation.",
    status: "mock" },
  { id: "mock-backup", jurisdiction: "SAMPLE", topic: "storage", title: "[MOCK] Immutable backup policy",
    summary: "Sample internal policy: backups are immutable for 35 days. Not a real regulation.",
    status: "mock" },
];

export const CONFLICTS: Conflict[] = [
  { id: "c1", a: "eu-erasure", b: "mock-fin-retention", severity: "high",
    why: "An erasure request asks to delete the user's data, while the (mock) retention rule requires keeping transaction records. Deleting everything could break the retention duty; keeping everything could ignore a valid erasure request.",
    decisions: ["Which tables are deleted vs. retained on erasure", "Schema separation of identity vs. ledger data", "User-facing response to erasure request"],
    workaround: ["Split identity data from transaction ledger; link via a surrogate ID.", "On erasure: delete identity/profile data; restrict ledger rows to legally-required processing only.", "Record the legal basis for any retained data and tell the user what was kept and why.", "Schedule automatic deletion of retained rows when the retention period ends."],
    questions: ["Does a real legal-obligation exception apply to these records? (needs counsel)", "What is the actual retention period per jurisdiction?", "Can retained records be pseudonymised?"] },
  { id: "c2", a: "in-erasure", b: "mock-fin-retention", severity: "high",
    why: "Same tension as the EU case for Indian users: erasure vs. the mock retention rule. Exceptions under Indian law are unverified.",
    decisions: ["Region-aware erasure workflow", "Retention schedule per jurisdiction"],
    workaround: ["Reuse the identity/ledger split.", "Drive erasure behaviour from a per-jurisdiction policy table rather than hard-coded logic.", "Flag Indian-user erasures for review until rules are verified."],
    questions: ["What retention does Indian law actually require for this data? (needs research)", "Are there sector regulator rules (e.g. finance) that apply?"] },
  { id: "c3", a: "eu-transfer", b: "in-transfer", severity: "medium",
    why: "Storing EU and Indian data together may require an EU transfer mechanism if stored in India, while Indian restrictions may limit where Indian data goes. One global region may satisfy neither.",
    decisions: ["Data residency / storage regions", "Replication and support-access paths"],
    workaround: ["Partition storage by user region (EU region, India region).", "Keep cross-region access to minimum, logged, and under documented safeguards.", "Make region a first-class column used by routing and backups."],
    questions: ["Which transfer mechanism covers EU→India access (if any)?", "Has India notified any restricted countries relevant to us? (needs research)"] },
  { id: "c4", a: "eu-erasure", b: "mock-backup", severity: "medium",
    why: "Immutable backups can't be edited to remove one user, so erased data may persist in backups for up to 35 days.",
    decisions: ["Backup design", "Restore procedures"],
    workaround: ["Keep a suppression list of erased IDs and re-apply erasure after any restore.", "Let backups expire on schedule; document the window.", "Consider per-user encryption keys so deleting the key makes backup copies unreadable."],
    questions: ["Is a documented backup expiry window acceptable to counsel?", "How fast are restores re-scrubbed?"] },
  { id: "c5", a: "eu-breach", b: "in-breach", severity: "low",
    why: "Both require notifying authorities, but recipients, contents and timing differ. Not a contradiction—an operational risk if one playbook is used for both.",
    decisions: ["Incident response runbook", "Alerting and on-call timelines"],
    workaround: ["Build one incident pipeline with per-jurisdiction notification steps.", "Use the strictest known deadline as an internal target; never skip a required notification."],
    questions: ["What are the exact Indian timelines under the Rules? (needs research)"] },
  { id: "c6", a: "ca-deletion", b: "mock-fin-retention", severity: "medium",
    why: "California deletion requests vs. the mock retention rule; CCPA exceptions may apply but must be verified.",
    decisions: ["Deletion workflow for California consumers"],
    workaround: ["Reuse identity/ledger split and policy table."],
    questions: ["Which CCPA exception, if any, applies to these records?"] },
];

const TOPIC_KEYWORDS: Record<Topic, string[]> = {
  erasure: ["erase", "erasure", "delete", "deletion", "forget", "removal"],
  retention: ["retain", "retention", "keep", "record", "transaction", "payment", "invoice", "archive"],
  transfer: ["store", "storage", "region", "transfer", "cross-border", "host", "server", "cloud", "replicat"],
  breach: ["breach", "incident", "security", "leak"],
  consent: ["consent", "marketing", "opt-in"],
  storage: ["backup", "store", "storage", "database", "log"],
};

export function detectTopics(description: string): Topic[] {
  const text = description.toLowerCase();
  return (Object.keys(TOPIC_KEYWORDS) as Topic[]).filter((t) =>
    TOPIC_KEYWORDS[t].some((k) => text.includes(k)),
  );
}

export interface Analysis { topics: Topic[]; requirements: Requirement[]; conflicts: Conflict[] }

export function analyze(description: string, jurisdictions: JurisdictionId[]): Analysis {
  const topics = detectTopics(description);
  if (!description.trim() || jurisdictions.length === 0 || topics.length === 0) {
    return { topics, requirements: [], conflicts: [] };
  }
  const requirements = REQUIREMENTS.filter(
    (r) => topics.includes(r.topic) && (r.jurisdiction === "SAMPLE" || jurisdictions.includes(r.jurisdiction)),
  );
  const ids = new Set(requirements.map((r) => r.id));
  const conflicts = CONFLICTS.filter((c) => ids.has(c.a) && ids.has(c.b));
  return { topics, requirements, conflicts };
}

/** Findings that must be re-reviewed when a requirement changes. */
export function impactedBy(requirementId: string, conflicts: Conflict[]): Conflict[] {
  return conflicts.filter((c) => c.a === requirementId || c.b === requirementId);
}

export function getRequirement(id: string): Requirement | undefined {
  return REQUIREMENTS.find((r) => r.id === id);
}

export const DEMO_DESCRIPTION =
  "Store EU and India user profiles and payment transaction records in our cloud database, and respond to user data-erasure requests. Nightly backups are kept.";
