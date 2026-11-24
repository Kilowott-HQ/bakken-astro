/**
 * True when a value should cause an optional section to render.
 * Null, undefined, false, 0, '' and arrays with no non-nullish entries are "empty".
 */
export function hasContent(value: unknown): boolean {
  if (Array.isArray(value)) return value.some((v) => v !== null && v !== undefined);
  return Boolean(value);
}

/** Drop nullish entries from an optional Sanity array. */
export function compact<T>(items: ReadonlyArray<T | null | undefined> | null | undefined): T[] {
  return (items ?? []).filter((v): v is T => v !== null && v !== undefined);
}

/** `tel:` href from a display phone number. */
export function telHref(phone: string): string {
  return 'tel:' + phone.replace(/[^\d+]/g, '');
}

/** Up to two initials from a display name ("Jane Q. Doe" -> "JD"). */
export function initials(name: string | null | undefined): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  const first = parts[0][0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? '') : '';
  return (first + last).toUpperCase();
}
