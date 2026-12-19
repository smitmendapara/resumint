import { describe, it, expect } from "vitest";
import {
  startsWithActionVerb,
  hasQuantification,
  containsWeakPhrase,
  hasInconsistentDates,
} from "./text-signals";

describe("text signals", () => {
  it("detects leading action verbs", () => {
    expect(startsWithActionVerb("Led a team of 5")).toBe(true);
    expect(startsWithActionVerb("Responsible for things")).toBe(false);
  });

  it("detects quantification", () => {
    expect(hasQuantification("improved conversion by 18%")).toBe(true);
    expect(hasQuantification("saved $40k")).toBe(true);
    expect(hasQuantification("served 2M requests")).toBe(true);
    expect(hasQuantification("did some work")).toBe(false);
  });

  it("detects weak phrases", () => {
    expect(containsWeakPhrase("Responsible for the backend")).toBe(true);
    expect(containsWeakPhrase("Built the backend")).toBe(false);
  });

  it("detects inconsistent date formatting", () => {
    expect(hasInconsistentDates(["Jan 2020", "03/2021"])).toBe(true);
    expect(hasInconsistentDates(["2019", "2021"])).toBe(false);
    expect(hasInconsistentDates(["Jan 2020", null])).toBe(false);
  });
});
