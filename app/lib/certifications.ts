export const CERTIFICATION_CATEGORY_ORDER = [
  "Data Analytics",
  "Programming & Engineering",
] as const;

const ANALYTICS_TITLE_PATTERN =
  /\b(sql|excel|power\s*bi|tableau|analytics|visualization|data\s*prep|statistics|dashboard|bi)\b/i;

/**
 * Classifies a credential into a concise domain group based on its title.
 */
export function inferCertificationCategory(title: string, _issuer = ""): string {
  if (ANALYTICS_TITLE_PATTERN.test(title)) {
    return "Data Analytics";
  }
  return "Programming & Engineering";
}

/**
 * Groups certifications by domain in deterministic order, omitting empty groups.
 */
export function groupCertificationsByCategory<
  T extends { title: string; issuer?: string; category?: string },
>(items: readonly T[]): Array<{ category: string; items: T[] }> {
  const buckets = new Map<string, T[]>();

  for (const item of items) {
    const category =
      item.category?.trim() || inferCertificationCategory(item.title, item.issuer);
    const list = buckets.get(category);
    if (list) {
      list.push(item);
    } else {
      buckets.set(category, [item]);
    }
  }

  const orderedCategories: string[] = [];
  for (const known of CERTIFICATION_CATEGORY_ORDER) {
    if (buckets.has(known)) {
      orderedCategories.push(known);
    }
  }

  const extraCategories = Array.from(buckets.keys())
    .filter((cat) => !(CERTIFICATION_CATEGORY_ORDER as readonly string[]).includes(cat))
    .sort((a, b) => a.localeCompare(b));

  orderedCategories.push(...extraCategories);

  return orderedCategories.map((category) => ({
    category,
    items: buckets.get(category) ?? [],
  }));
}

/**
 * Maps an issuer display name to a monochromatic vector mark key.
 */
export function getIssuerMarkKey(issuer: string): "datacamp" | "cisco" | "default" {
  const normalized = issuer.toLowerCase();
  if (normalized.includes("datacamp")) return "datacamp";
  if (normalized.includes("cisco")) return "cisco";
  return "default";
}
