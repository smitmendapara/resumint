import { describe, it, expect } from "vitest";
import {
  CATEGORY_WEIGHTS,
  TOTAL_POSSIBLE_SCORE,
  getScoreBand,
} from "./scoring-weights";

describe("scoring weights config", () => {
  it("weights sum to the total possible score", () => {
    const sum = Object.values(CATEGORY_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(sum).toBe(TOTAL_POSSIBLE_SCORE);
  });

  it("resolves score bands at boundaries", () => {
    expect(getScoreBand(100).label).toBe("Excellent");
    expect(getScoreBand(90).label).toBe("Excellent");
    expect(getScoreBand(89).label).toBe("Good");
    expect(getScoreBand(60).label).toBe("Needs Improvement");
    expect(getScoreBand(40).label).toBe("Weak");
    expect(getScoreBand(0).label).toBe("Poor");
  });

  it("clamps out-of-range scores", () => {
    expect(getScoreBand(150).label).toBe("Excellent");
    expect(getScoreBand(-20).label).toBe("Poor");
  });
});
