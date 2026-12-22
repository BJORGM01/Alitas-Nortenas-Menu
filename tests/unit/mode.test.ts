import { describe, expect, it } from "vitest";
import { resolveMode } from "../../src/config/mode";

describe("resolveMode", () => {
  it.each([undefined, "", "demo", "ACTIVE", "produccion"])("usa demo con %s", (value) => {
    expect(resolveMode(value)).toBe("demo");
  });

  it("solo activa con el valor exacto", () => {
    expect(resolveMode("active")).toBe("active");
  });
});
