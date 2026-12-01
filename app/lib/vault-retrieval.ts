import type { VaultNote } from "../data/generated-knowledge";
import type { ChatMessage, QuestionKind } from "./groq";

export type RetrievedVaultContext = {
  contextText: string;
  sources: string[];
  sourceLabel: string;
  mode: "hybrid" | "full";
};

type TopicKey =
  | "certification"
  | "projects"
  | "experience"
  | "skills"
  | "profile"
  | "education"
  | "gear"
  | "portfolio";

const SINGLE_TOPIC_LABELS: Record<TopicKey, string> = {
  certification: "His Certifications",
  projects: "His Projects",
  experience: "Work Experience",
  skills: "Technical Skills",
  profile: "Profile & Contact",
  education: "Education",
  gear: "Work Setup",
  portfolio: "From His Portfolio",
};

const SHORT_TOPIC_LABELS: Record<TopicKey, string> = {
  certification: "Certifications",
  projects: "Projects",
  experience: "Experience",
  skills: "Skills",
  profile: "Profile",
  education: "Education",
  gear: "Setup",
  portfolio: "Portfolio",
};

function normalizeTopicKey(note: VaultNote): TopicKey {
  if (note.category === "certification" || (note.category === "moc" && note.id.toLowerCase().includes("cert"))) {
    return "certification";
  }
  if (note.category === "projects") return "projects";
  if (note.category === "experience") return "experience";
  if (note.category === "skills") return "skills";
  if (note.category === "profile") return "profile";
  if (note.category === "education") return "education";
  if (note.category === "gear") return "gear";
  return "portfolio";
}

function deriveSourceLabel(uiNotes: VaultNote[], mode: "hybrid" | "full"): string {
  if (mode === "full" || !uiNotes.length) {
    return "From His Portfolio";
  }

  const counts = new Map<TopicKey, { count: number; firstIndex: number }>();
  uiNotes.forEach((note, index) => {
    const key = normalizeTopicKey(note);
    if (key === "portfolio") return;
    const existing = counts.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(key, { count: 1, firstIndex: index });
    }
  });

  if (!counts.size) {
    return "From His Portfolio";
  }

  const ranked = [...counts.entries()].sort((a, b) =>
    b[1].count !== a[1].count ? b[1].count - a[1].count : a[1].firstIndex - b[1].firstIndex,
  );

  const [topKey, topMeta] = ranked[0];
  if (ranked.length === 1 || topMeta.count / uiNotes.length >= 0.75) {
    return SINGLE_TOPIC_LABELS[topKey];
  }

  const [secondKey] = ranked[1];
  return `${SHORT_TOPIC_LABELS[topKey]} & ${SHORT_TOPIC_LABELS[secondKey]}`;
}

const STOPWORDS = new Set([
  "the", "is", "are", "was", "were", "a", "an", "of", "to", "in", "for",
  "and", "or", "about", "what", "which", "who", "how", "when", "where",
  "his", "him", "he", "her", "she", "they", "their", "did", "do", "does",
  "with", "on", "at", "from", "by", "as", "can", "could", "would", "should",
  "tell", "me", "more", "you", "your", "kevin", "mar", "alcantara",
  "ang", "ng", "sa", "ni", "si", "siya", "yung", "mga", "ba", "na", "po",
]);

const BROAD_QUERY_PATTERN = /\b(all projects|every project|full overview|compare|comparison|summary|summarize|resume|everything|lahat|buong)\b/i;
const FOLLOWUP_PATTERN = /^(tell me more|why|how|explain|what about|and |paano|bakit|more detail|the second|the first)/i;
const GREETING_ONLY_PATTERN = /^(?:hi|hello|hey|yo|kumusta|kamusta|good (?:morning|afternoon|evening)|thanks|thank you|salamat|bye|goodbye)[!.,?\s]*$/i;
const CERT_INTENT_PATTERN = /\b(certif\w*|badges?|datacamp|cisco|credly|credentials?|courses?|scholar\w*|accomplishment|python essentials|data analytics essentials|data preparation in excel|data visualization in excel|introduction to sql|introduction to excel)\b/i;

const TOPIC_BOOST_RULES: Array<{ pattern: RegExp; boosts: Partial<Record<TopicKey, number>> }> = [
  {
    pattern: /\b(skills?|tools?|stack|tech|sql|python|power bi|excel|vba|xgboost|database|tableau|mysql|programming)\b/i,
    boosts: { skills: 4.0, projects: 1.2, experience: 1.0 },
  },
  {
    pattern: /\b(projects?|thesis|fovb|kilo|locker|curesecure|automation|automated|forecaster|built|build|systems?)\b/i,
    boosts: { projects: 3.5, experience: 1.2 },
  },
  {
    pattern: /\b(experience|intern\w*|luxasia|phoenix|denso|work|job|roles?|company|companies|career)\b/i,
    boosts: { experience: 3.5, projects: 1.2 },
  },
  {
    pattern: /\b(contact|email|phone|linkedin|github|facebook|tiktok|hire|reach|available|availability|location|where|nickname|bop|who is)\b/i,
    boosts: { profile: 4.0 },
  },
  {
    pattern: /\b(education|school|college|rtu|university|degree|gwa|graduat\w*|bscpe)\b/i,
    boosts: { education: 4.5 },
  },
  {
    pattern: /\b(gear|setup|laptop|keyboard|monitor|iphone|hardware|asus|aula|aoc)\b/i,
    boosts: { gear: 4.5 },
  },
];

/** Tokenizes text while preserving tech identifiers such as `c#` and `c++`. */
export function tokenize(text: string): string[] {
  const matches = text.toLowerCase().match(/[a-z0-9][a-z0-9#+.\/-]*/g) ?? [];
  const tokens: string[] = [];
  for (const raw of matches) {
    const token = raw.replace(/[.\-\/]+$/g, "");
    if (!token || STOPWORDS.has(token)) continue;
    tokens.push(token);
  }
  return tokens;
}

function buildQueryParts(messages: ChatMessage[]): { latest: string; query: string } {
  const userMessages = messages.filter((m) => m.role === "user").map((m) => m.content.trim()).filter(Boolean);
  const latest = userMessages.at(-1) ?? "";
  if (!latest) return { latest: "", query: "" };
  if (latest.length <= 60 || FOLLOWUP_PATTERN.test(latest)) {
    return { latest, query: userMessages.slice(-3).join(" ") };
  }
  return { latest, query: latest };
}

function formatNoteBlock(note: VaultNote): string {
  const linksMeta = note.links.length ? ` | links: ${note.links.join(", ")}` : "";
  return `[NOTE: ${note.title} | category: ${note.category}${linksMeta}]\n${note.content}`;
}

function termFrequencies(tokens: string[]): Map<string, number> {
  const freq = new Map<string, number>();
  for (const token of tokens) {
    freq.set(token, (freq.get(token) ?? 0) + 1);
  }
  return freq;
}

function bm25TermScore(tf: number, docLen: number, avgLen: number, idf: number): number {
  if (tf <= 0 || avgLen <= 0) return 0;
  const k1 = 1.2;
  const b = 0.75;
  return idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (docLen / avgLen))));
}

function formatFullVault(notes: VaultNote[], includeSources = true): RetrievedVaultContext {
  const ordered = [...notes].sort((a, b) => a.order - b.order);
  return {
    contextText: ordered.map(formatNoteBlock).join("\n\n"),
    sources: includeSources ? ordered.slice(0, 4).map((note) => note.title) : [],
    sourceLabel: "From His Portfolio",
    mode: "full",
  };
}

/**
 * Retrieves the most relevant Obsidian notes using BM25 fielded scoring
 * plus 1-hop `[[wikilink]]` graph expansion, falling back to full-vault
 * context for broad analysis/comparison queries or zero-hit queries.
 */
export function retrieveVaultContext(
  notes: VaultNote[],
  messages: ChatMessage[],
  kind: QuestionKind,
): RetrievedVaultContext {
  if (!notes.length) {
    return { contextText: "", sources: [], sourceLabel: "From His Portfolio", mode: "full" };
  }

  const { latest, query } = buildQueryParts(messages);
  if (GREETING_ONLY_PATTERN.test(latest)) {
    return formatFullVault(notes, false);
  }
  if (kind === "analysis" || BROAD_QUERY_PATTERN.test(query)) {
    return formatFullVault(notes, true);
  }

  const queryTokens = [...new Set(tokenize(query))];
  if (!queryTokens.length) {
    return formatFullVault(notes, false);
  }

  const hasCertIntent = CERT_INTENT_PATTERN.test(query);
  const activeTopicBoosts: Partial<Record<TopicKey, number>> = {};
  for (const rule of TOPIC_BOOST_RULES) {
    if (!rule.pattern.test(query)) continue;
    for (const [key, boost] of Object.entries(rule.boosts) as Array<[TopicKey, number]>) {
      activeTopicBoosts[key] = (activeTopicBoosts[key] ?? 0) + boost;
    }
  }

  const indexed = notes.map((note) => {
    const titleTokens = tokenize(`${note.title} ${note.id.replace(/-/g, " ")} ${note.category}`);
    const bodyTokens = tokenize(note.content);
    const allTokenSet = new Set([...titleTokens, ...bodyTokens]);
    return {
      note,
      titleFreq: termFrequencies(titleTokens),
      titleLen: Math.max(titleTokens.length, 1),
      bodyFreq: termFrequencies(bodyTokens),
      bodyLen: Math.max(bodyTokens.length, 1),
      allTokenSet,
      titleText: `${note.title} ${note.id}`.toLowerCase(),
    };
  });

  const avgTitleLen = indexed.reduce((sum, doc) => sum + doc.titleLen, 0) / indexed.length;
  const avgBodyLen = indexed.reduce((sum, doc) => sum + doc.bodyLen, 0) / indexed.length;
  const totalDocs = indexed.length;

  const idfMap = new Map<string, number>();
  for (const term of queryTokens) {
    const df = indexed.reduce((count, doc) => count + (doc.allTokenSet.has(term) ? 1 : 0), 0);
    idfMap.set(term, Math.log(1 + (totalDocs - df + 0.5) / (df + 0.5)));
  }

  const scored = indexed
    .map((doc) => {
      let score = 0;
      for (const term of queryTokens) {
        const idf = idfMap.get(term) ?? 0;
        const titleScore = bm25TermScore(doc.titleFreq.get(term) ?? 0, doc.titleLen, avgTitleLen, idf);
        const bodyScore = bm25TermScore(doc.bodyFreq.get(term) ?? 0, doc.bodyLen, avgBodyLen, idf);
        score += titleScore * 3.0 + bodyScore;
        if (term.length >= 4 && doc.titleText.includes(term)) {
          score += 2.5;
        }
      }
      if (score > 0) {
        const topicKey = normalizeTopicKey(doc.note);
        if (topicKey === "certification") {
          if (hasCertIntent) {
            score += 4.5;
          } else if (doc.note.category === "certification") {
            score *= 0.2;
          }
        }
        const topicBoost = activeTopicBoosts[topicKey];
        if (topicBoost) {
          score += topicBoost;
        }
      }
      return { note: doc.note, score };
    })
    .sort((a, b) => (b.score !== a.score ? b.score - a.score : a.note.order - b.note.order));

  const primaryHits = scored.filter((item) => item.score > 0).slice(0, 4);
  if (!primaryHits.length) {
    return formatFullVault(notes, false);
  }

  const byLowerId = new Map(notes.map((note) => [note.id.toLowerCase(), note]));
  const selected = new Map<string, VaultNote>();
  for (const hit of primaryHits) {
    selected.set(hit.note.id, hit.note);
  }

  const maxNotes = 7;
  // Expand 1-hop outgoing and incoming [[wikilinks]] across compiled notes.
  for (const hit of primaryHits) {
    if (selected.size >= maxNotes) break;
    for (const target of hit.note.links) {
      if (selected.size >= maxNotes) break;
      const neighbor = byLowerId.get(target.toLowerCase());
      if (neighbor && !selected.has(neighbor.id)) {
        selected.set(neighbor.id, neighbor);
      }
    }
    const hitIdLower = hit.note.id.toLowerCase();
    for (const candidate of notes) {
      if (selected.size >= maxNotes) break;
      if (selected.has(candidate.id)) continue;
      if (candidate.links.some((link) => link.toLowerCase() === hitIdLower)) {
        selected.set(candidate.id, candidate);
      }
    }
  }

  const candidateUiNotes = [...selected.values()];
  const filteredUiNotes = hasCertIntent
    ? candidateUiNotes
    : candidateUiNotes.filter((note) => note.category !== "certification");
  const uiNotes = (filteredUiNotes.length ? filteredUiNotes : candidateUiNotes).slice(0, 4);
  const uiSources = uiNotes.map((note) => note.title);
  const sourceLabel = deriveSourceLabel(uiNotes, "hybrid");

  // Attach project accuracy guardrails whenever project or experience notes are in context.
  const hasProjectOrExp = [...selected.values()].some(
    (note) => note.category === "projects" || note.category === "experience" || note.id.toLowerCase().includes("project"),
  );
  if (hasProjectOrExp) {
    const guardrailNote = notes.find((note) => note.content.includes("Project accuracy and links:"));
    if (guardrailNote && !selected.has(guardrailNote.id)) {
      selected.set(guardrailNote.id, guardrailNote);
    }
  }

  const orderedContextNotes = [...selected.values()].sort((a, b) => a.order - b.order);
  return {
    contextText: orderedContextNotes.map(formatNoteBlock).join("\n\n"),
    sources: uiSources,
    sourceLabel,
    mode: "hybrid",
  };
}
