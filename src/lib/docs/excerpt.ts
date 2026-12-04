/**
 * The lines of `source` starting at the first line that contains `marker`. A line
 * ending in `{` runs to the `}` at the same indent; any other line stands alone.
 * Null when the marker is gone, so a docs snippet disappears instead of lying.
 */
export function excerpt(source: string, marker: string): string | null {
  const lines = source.split('\n');
  const start = lines.findIndex((line) => line.includes(marker));
  if (start < 0) return null;
  const first = lines[start]!;
  if (!first.trimEnd().endsWith('{')) return first.trim();
  const indent = first.length - first.trimStart().length;
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i]!;
    if (line.trimStart().startsWith('}') && line.length - line.trimStart().length === indent) {
      return lines
        .slice(start, i + 1)
        .map((l) => l.slice(indent))
        .join('\n');
    }
  }
  return null;
}
