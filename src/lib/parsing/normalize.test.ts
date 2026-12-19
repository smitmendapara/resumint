import { describe, it, expect } from "vitest";
import { normalizeText, meaningfulCharCount } from "./normalize";

describe("normalizeText", () => {
  it("normalizes bullets, dashes, and whitespace", () => {
    const { lines } = normalizeText([
      "John   Doe",
      "• Did   a thing",
      "2019 – 2021",
    ]);
    expect(lines).toEqual(["John Doe", "• Did a thing", "2019 - 2021"]);
  });

  it("collapses consecutive blank lines and trims ends", () => {
    const { lines } = normalizeText(["", "", "A", "", "", "B", "", ""]);
    expect(lines).toEqual(["A", "", "B"]);
  });

  it("strips control and zero-width characters", () => {
    const { lines } = normalizeText(["He​llo\u0007"]);
    expect(lines).toEqual(["Hello"]);
  });
});

describe("meaningfulCharCount", () => {
  it("counts non-whitespace characters", () => {
    expect(meaningfulCharCount(["ab c", " d\n"])).toBe(4);
  });
});
