import { resolve } from "node:path";

function isSubPath(targetPath: string, allowedPath: string): boolean {
  const normalizedTarget = resolve(targetPath);
  const normalizedAllowed = resolve(allowedPath);
  return normalizedTarget === normalizedAllowed || normalizedTarget.startsWith(`${normalizedAllowed}/`);
}

export function isPathAllowed(targetPath: string, allowedPaths: string[]): boolean {
  return allowedPaths.some((allowed) => isSubPath(targetPath, allowed));
}
