import { describe, it, expect } from "vitest";
import { cn, getInitials, formatDate, formatNumberWithDots, parseFormattedNumber } from "../utils";

describe("utils library", () => {
  it("combines classes properly with cn", () => {
    expect(cn("px-2 py-1", "bg-red-500")).toBe("px-2 py-1 bg-red-500");
    expect(cn("p-4", "p-2")).toBe("p-2");
  });

  it("extracts initials properly", () => {
    expect(getInitials("John", "Doe")).toBe("JD");
    expect(getInitials("Jane")).toBe("J");
    expect(getInitials("Carlos Alberto")).toBe("CA");
  });

  it("formats dates properly", () => {
    expect(formatDate("2026-10-05")).toBe("05/10/2026");
    expect(formatDate(null)).toBe("-");
  });

  it("formats numbers with dots and parses them back", () => {
    expect(formatNumberWithDots(3000000)).toBe("3.000.000");
    expect(parseFormattedNumber("3.000.000")).toBe(3000000);
  });
});
