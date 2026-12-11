import { tryJsonParse } from "$ts/util/json";

const OPENERS: Record<string, string> = { "(": ")", "[": "]", "{": "}" };
const CLOSERS = new Set(Object.values(OPENERS));

export function splitArgsRaw(input: string): any[] {
  if (!input || !input.includes(",")) return [input ?? ""];

  const segments: any[] = [];
  let depth = 0;
  let inString = false;
  let start = 0;

  for (let i = 0; i < input.length; i++) {
    const c = input[i];

    if (inString) {
      if (c === "\\") i++;
      else if (c === '"') inString = false;
      continue;
    }

    if (c === '"') inString = true;
    else if (c in OPENERS) depth++;
    else if (CLOSERS.has(c)) depth = Math.max(0, depth - 1);
    else if (c === "," && depth === 0) {
      segments.push(input.slice(start, i));
      start = i + 1;
    }
  }

  segments.push(input.slice(start));

  return segments;
}

export function splitArgs(input: string): string[] {
  if (!input || !input.trim()) return [];

  return splitArgsRaw(input).map((s) => tryJsonParse(s.trim()));
}
