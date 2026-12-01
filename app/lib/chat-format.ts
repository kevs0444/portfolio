export type ChatContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] };

function cleanInlineMarkdown(value: string) {
  return value
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1 ($2)")
    .replace(/\*\*|__/g, "")
    .replace(/(?<!\w)[*_]([^\n*_]+)[*_](?!\w)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/<((?:https?:\/\/)[^>]+)>/g, "$1")
    .trim();
}

const LEADING_FILLER_PATTERNS = [
  /^(?:certainly|sure thing|sure|of course|absolutely|great question|good question)(?:[!.,:\s-]+)+/i,
  /^(?:i(?:'d| would) be (?:happy|glad) to(?: help(?: you)?(?: with that)?)?|happy to help(?: with that)?)(?:[!.,:\s-]+)+/i,
  /^(?:hello there|hi there)(?:[!.,:\s-]+)+/i,
];

const TRAILING_FILLER_PATTERNS = [
  /(?:\s*(?:let me know if you(?:'d like| have| need).*|feel free to ask.*|hope that helps!?|is there anything else i can help.*?))\s*$/i,
];

/**
 * Strips generic conversational filler openers and closers when substantive
 * content remains, enforcing the Crisp AI Console voice across providers.
 */
function stripVoiceFiller(value: string): string {
  let out = value.trim();
  let changed = true;
  while (changed) {
    changed = false;
    for (const pattern of LEADING_FILLER_PATTERNS) {
      const next = out.replace(pattern, "").trim();
      if (next && next !== out) {
        out = next;
        changed = true;
      }
    }
  }
  changed = true;
  while (changed) {
    changed = false;
    for (const pattern of TRAILING_FILLER_PATTERNS) {
      const next = out.replace(pattern, "").trim();
      if (next && next !== out) {
        out = next;
        changed = true;
      }
    }
  }
  return out;
}

/**
 * Keeps provider output readable even when a model ignores the plain-text rule.
 * The result intentionally supports paragraphs and simple lists, not arbitrary HTML.
 */
export function normalizeChatResponse(value: string) {
  const cleaned = value
    .replace(/\r\n?/g, "\n")
    .replace(/^[ \t]*```[^\n]*\n?/gm, "")
    .replace(/^[ \t]*#{1,6}[ \t]+/gm, "")
    .split("\n")
    .map((line) => {
      const bullet = line.match(/^\s*(?:[-*+]\s+|\d+[.)]\s+)(.+)$/);
      return bullet ? `- ${cleanInlineMarkdown(bullet[1])}` : cleanInlineMarkdown(line);
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return stripVoiceFiller(cleaned);
}

export function chatContentBlocks(value: string): ChatContentBlock[] {
  const normalized = normalizeChatResponse(value);
  if (!normalized) return [];

  const blocks: ChatContentBlock[] = [];
  let paragraph: string[] = [];
  let items: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length) blocks.push({ type: "paragraph", text: paragraph.join(" ") });
    paragraph = [];
  };
  const flushList = () => {
    if (items.length) blocks.push({ type: "list", items });
    items = [];
  };

  for (const line of normalized.split("\n")) {
    if (!line) {
      flushParagraph();
      flushList();
    } else if (line.startsWith("- ")) {
      flushParagraph();
      items.push(line.slice(2));
    } else {
      flushList();
      paragraph.push(line);
    }
  }
  flushParagraph();
  flushList();
  return blocks;
}
