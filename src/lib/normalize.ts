/** Quita acentos y pasa a minúsculas para buscar de forma flexible. */
export function norm(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function matches(haystack: string, query: string): boolean {
  if (!query.trim()) return true;
  return norm(haystack).includes(norm(query));
}
