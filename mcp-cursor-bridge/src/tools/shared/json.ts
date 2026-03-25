export function stableStringify(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

export function safeParseJson(text: string): unknown | undefined {
  const trimmed = text.trim();
  if (!trimmed) {
    return undefined;
  }
  try {
    return JSON.parse(trimmed);
  } catch {
    return extractFirstJsonObject(trimmed);
  }
}

function extractFirstJsonObject(text: string): unknown | undefined {
  let depth = 0;
  let start = -1;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === "{") {
      if (depth === 0) {
        start = index;
      }
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0 && start >= 0) {
        const snippet = text.slice(start, index + 1);
        try {
          return JSON.parse(snippet);
        } catch {
          // Continue searching.
        }
        start = -1;
      }
    }
  }
  return undefined;
}

export function stringOrJson(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }
  return stableStringify(value);
}
