/** Only trim edges and uppercase ASCII letters. Do not repair identifiers. */
export function normalizeIdentifier(input: string): string {
  return input.trim().replace(/[a-z]/g, (letter) => letter.toUpperCase());
}
