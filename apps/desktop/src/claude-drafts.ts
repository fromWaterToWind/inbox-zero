// Fork: writes reply drafts with Claude through the user's own Claude
// subscription (the `claude` command line tool on this Mac). The web app says
// which mails need a draft and what to send Claude (setting "Claude drafts");
// this only runs Claude and hands the text back. Claude gets no tools.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

const POLL_MS = 3 * 60_000;
const CLAUDE_TIMEOUT_MS = 3 * 60_000;
const JOBS_PATH = "/api/user/claude-drafts/jobs";

type ClaudeDraftJob = {
  executedRuleId: string;
  systemPrompt: string;
  prompt: string;
};
type ClaudeResult = { text: string } | { error: string };
type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

export function findClaudeCli(exists: (file: string) => boolean = existsSync) {
  const candidates = [
    path.join(homedir(), ".local/bin/claude"),
    "/opt/homebrew/bin/claude",
    "/usr/local/bin/claude",
  ];
  return candidates.find((file) => exists(file)) ?? null;
}

export function claudeArgs(systemPrompt: string): string[] {
  return [
    "--print",
    "--output-format",
    "json",
    "--tools",
    "",
    "--strict-mcp-config",
    "--setting-sources",
    "",
    "--no-session-persistence",
    "--system-prompt",
    systemPrompt,
  ];
}

export function parseClaudeOutput(stdout: string): ClaudeResult {
  try {
    const output = JSON.parse(stdout) as {
      result?: unknown;
      is_error?: unknown;
    };
    if (output.is_error || typeof output.result !== "string")
      return { error: `Claude: ${String(output.result ?? "no answer")}` };
    const text = output.result.trim();
    return text ? { text } : { error: "Claude: empty answer" };
  } catch {
    return { error: "Claude: unreadable answer" };
  }
}

function runClaude(cli: string, job: ClaudeDraftJob): Promise<ClaudeResult> {
  return new Promise((resolve) => {
    const child = spawn(cli, claudeArgs(job.systemPrompt), {
      stdio: ["pipe", "pipe", "pipe"],
      timeout: CLAUDE_TIMEOUT_MS,
    });
    let stdout = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.on("error", (error) =>
      resolve({ error: `Claude: ${error.message}` }),
    );
    child.on("close", (code) =>
      resolve(
        code === 0
          ? parseClaudeOutput(stdout)
          : { error: `Claude stopped (exit ${code ?? "timeout"})` },
      ),
    );
    child.stdin.end(job.prompt);
  });
}

async function draftNextJobs(fetch: Fetch, appOrigin: string, cli: string) {
  const url = new URL(JOBS_PATH, appOrigin).toString();
  const response = await fetch(url);
  // Signed out or turned off: nothing to do until the next round.
  if (!response.ok) return;
  const jobs = (await response.json()) as ClaudeDraftJob[];

  for (const job of jobs) {
    const result = await runClaude(cli, job);
    await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ executedRuleId: job.executedRuleId, result }),
    });
  }
}

/** Asks the web app for draft jobs every few minutes while the app is open. */
export function startClaudeDrafts({
  fetch,
  appOrigin,
}: {
  fetch: Fetch;
  appOrigin: string;
}): () => void {
  let running = false;
  const tick = async () => {
    const cli = findClaudeCli();
    if (running || !cli) return;
    running = true;
    try {
      await draftNextJobs(fetch, appOrigin, cli);
    } catch (error) {
      console.warn("Claude drafts round failed", error);
    } finally {
      running = false;
    }
  };

  const timer = setInterval(tick, POLL_MS);
  setTimeout(tick, 30_000);
  return () => clearInterval(timer);
}
