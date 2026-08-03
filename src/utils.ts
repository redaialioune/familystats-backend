export function toNumber(from: string): number | undefined {
  const parsed = Number.parseInt(from, 10);
  if (Number.isNaN(parsed) || String(parsed) != from.trim()) {
    return undefined;
  }

  return parsed;
}