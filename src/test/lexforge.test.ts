import { describe, it, expect } from "vitest";
import { analyze, impactedBy, DEMO_DESCRIPTION } from "@/lib/lexforge";

describe("lexforge engine", () => {
  it("returns nothing without jurisdictions", () => {
    expect(analyze(DEMO_DESCRIPTION, []).conflicts).toHaveLength(0);
  });
  it("finds EU/India erasure vs retention and transfer conflicts for the demo", () => {
    const ids = analyze(DEMO_DESCRIPTION, ["EU", "IN"]).conflicts.map((c) => c.id);
    expect(ids).toEqual(expect.arrayContaining(["c1", "c2", "c3", "c4"]));
    expect(ids).not.toContain("c6");
  });
  it("flags only findings that cite the changed requirement", () => {
    const { conflicts } = analyze(DEMO_DESCRIPTION, ["EU", "IN"]);
    expect(impactedBy("eu-transfer", conflicts).map((c) => c.id)).toEqual(["c3"]);
  });
});
