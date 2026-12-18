import { describe, expect, it } from "vitest";
import { claudeArgs, findClaudeCli, parseClaudeOutput } from "./claude-drafts";

describe("findClaudeCli", () => {
  it("takes the first install that exists", () => {
    expect(findClaudeCli((file) => file === "/opt/homebrew/bin/claude")).toBe(
      "/opt/homebrew/bin/claude",
    );
  });

  it("is null without Claude", () => {
    expect(findClaudeCli(() => false)).toBeNull();
  });
});

describe("claudeArgs", () => {
  it("gives Claude no tools, servers or saved session", () => {
    const args = claudeArgs("system");
    expect(args[args.indexOf("--tools") + 1]).toBe("");
    expect(args).toContain("--strict-mcp-config");
    expect(args).toContain("--no-session-persistence");
    expect(args.at(-1)).toBe("system");
  });
});

describe("parseClaudeOutput", () => {
  it("reads the answer", () => {
    expect(parseClaudeOutput('{"result":" Moin! ","is_error":false}')).toEqual({
      text: "Moin!",
    });
  });

  it("reports errors and broken output", () => {
    expect(
      parseClaudeOutput('{"result":"Not logged in","is_error":true}'),
    ).toEqual({ error: "Claude: Not logged in" });
    expect(parseClaudeOutput("oops")).toEqual({
      error: "Claude: unreadable answer",
    });
  });
});
