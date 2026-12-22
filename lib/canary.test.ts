import { describe, expect, it } from "vitest";

import { check, measure, release, STABLE } from "./canary";

describe("canary rules", () => {
  it("promotes a healthy release through 20, 60 and 100%", () => {
    let s = release();
    const weights = [s.weight];
    while (s.phase === "running") weights.push((s = check(s, 0)).weight);
    expect(weights).toEqual([20, 60, 100, 100]);
    expect(s.phase).toBe("promoted");
  });

  it("aborts after two failed checks in a row, back to version 1", () => {
    const first = check(release(), 0.41);
    expect(first).toMatchObject({ phase: "running", weight: 20, failedChecks: 1 });
    expect(check(first, 0.38)).toMatchObject({ phase: "aborted", weight: 0, measured: 0.38 });
  });

  it("forgives a single failed check", () => {
    const s = check(check(release(), 0.2), 0.01);
    expect(s).toMatchObject({ phase: "running", weight: 60, failedChecks: 0 });
  });

  it("accepts exactly 5%", () => {
    expect(check(release(), 0.05).weight).toBe(60);
  });

  it("ignores checks when nothing is being released", () => {
    expect(check(STABLE, 1)).toBe(STABLE);
  });

  it("measures the share of failed requests", () => {
    let i = 0;
    expect(measure(0.5, 4, () => [0.1, 0.9, 0.2, 0.8][i++]!)).toBe(0.5);
    expect(measure(0)).toBe(0);
  });
});
