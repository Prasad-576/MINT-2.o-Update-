/** Appends a snippet to existing text with a space, or uses it as-is. */
export const appendSnippet = (current: string | undefined, snippet: string): string =>
  current && current.trim() ? `${current.trimEnd()} ${snippet}` : snippet;
