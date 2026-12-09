// Turns a name into a URL-safe slug. Non-Latin names (e.g. Arabic) fall back
// to the numeric id so every coach always has a working, unique address.
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function coachSlug(name: string, id: number | string): string {
  const base = slugify(name || "");
  return base ? `${base}-${id}` : `coach-${id}`;
}
