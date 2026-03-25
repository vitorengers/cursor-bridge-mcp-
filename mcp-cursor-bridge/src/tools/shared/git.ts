import { execFile } from "node:child_process";

function execFileAsync(command: string, args: string[], cwd: string): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    execFile(command, args, { cwd }, (error, stdout, stderr) => {
      if (error) {
        reject(new Error(stderr || error.message));
        return;
      }
      resolve({ stdout, stderr });
    });
  });
}

export async function getChangedFiles(repoPath: string): Promise<string[]> {
  const { stdout } = await execFileAsync("git", ["status", "--porcelain"], repoPath);
  return stdout
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.slice(3).trim())
    .filter(Boolean);
}

export async function getDiffStats(repoPath: string): Promise<{ filesChanged: number; linesAdded: number; linesDeleted: number }> {
  const { stdout } = await execFileAsync("git", ["diff", "--shortstat"], repoPath);
  const text = stdout.trim();
  if (!text) {
    return { filesChanged: 0, linesAdded: 0, linesDeleted: 0 };
  }

  const fileMatch = text.match(/(\d+)\s+files?\s+changed/);
  const addMatch = text.match(/(\d+)\s+insertions?\(\+\)/);
  const delMatch = text.match(/(\d+)\s+deletions?\(-\)/);
  return {
    filesChanged: fileMatch ? Number(fileMatch[1]) : 0,
    linesAdded: addMatch ? Number(addMatch[1]) : 0,
    linesDeleted: delMatch ? Number(delMatch[1]) : 0
  };
}

export async function getHeadSha(repoPath: string): Promise<string> {
  const { stdout } = await execFileAsync("git", ["rev-parse", "HEAD"], repoPath);
  return stdout.trim();
}
