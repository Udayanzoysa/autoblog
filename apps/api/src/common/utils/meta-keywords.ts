/** Normalize admin keyword input: trim, drop empties, cap length/count. */
export function normalizeMetaKeywords(
  keywords: string[] | undefined,
  max = 10,
): string[] | undefined {
  if (keywords === undefined) {
    return undefined;
  }

  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of keywords) {
    const value = raw.trim().slice(0, 50);
    if (!value) continue;
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(value);
    if (result.length >= max) break;
  }

  return result;
}
