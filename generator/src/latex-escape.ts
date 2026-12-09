/**
 * Escapes special LaTeX characters in user-supplied plain text while
 * preserving Persian characters, ZWNJ (\u200c), and readable spacing.
 */
export function escapeLatex(input: string): string {
  if (!input) return '';
  return input
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/([&%$#_{}])/g, '\\$1')
    .replace(/~/g, '\\textasciitilde{}')
    .replace(/\^/g, '\\textasciicircum{}')
    .replace(/\r\n/g, '\n')
    .replace(/\n{2,}/g, '\n\n');
}

/**
 * Escapes multi-line prose (like abstract or dedication) so blank lines
 * remain paragraph breaks in LaTeX.
 */
export function escapeLatexProse(input: string): string {
  if (!input) return '';
  return input
    .split(/\r?\n/)
    .map((line) => escapeLatex(line.trim()))
    .join('\n');
}

/**
 * Normalizes Persian digits/characters minimally without destroying user intent.
 */
export function trimOrEmpty(value?: string): string {
  return (value ?? '').trim();
}
