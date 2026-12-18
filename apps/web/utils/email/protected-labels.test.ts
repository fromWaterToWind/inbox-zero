import { describe, expect, it, vi } from "vitest";
import {
  excludeProtectedLabelsQuery,
  findProtectedLabelIds,
} from "@/utils/email/protected-labels";

vi.mock("@/utils/prisma");

describe("excludeProtectedLabelsQuery", () => {
  it("leaves out each protected label", () => {
    expect(excludeProtectedLabelsQuery(["Receipt", "Lexware", " "])).toBe(
      '-label:"Receipt" -label:"Lexware"',
    );
  });

  it("is empty without protected labels", () => {
    expect(excludeProtectedLabelsQuery(undefined)).toBe("");
  });
});

describe("findProtectedLabelIds", () => {
  it("matches label names without case", () => {
    expect(
      findProtectedLabelIds(
        [
          { id: "Label_13", name: "Receipt" },
          { id: "Label_99", name: "Marketing" },
        ],
        ["receipt"],
      ),
    ).toEqual(new Set(["Label_13"]));
  });
});
