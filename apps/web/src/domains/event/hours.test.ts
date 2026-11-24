import { describe, it, expect } from "vitest";
import { getHoursForDate } from "./hours";

describe("getHoursForDate", () => {
  it("returns null when hoursStructured is null (no-op for places without structured hours)", () => {
    expect(getHoursForDate(null, "2026-01-05")).toBeNull();
  });

  it("returns null when hoursStructured is an empty array", () => {
    expect(getHoursForDate([], "2026-01-05")).toBeNull();
  });

  it("returns the matching day's hours", () => {
    // 2026-01-05 is a Monday
    const hours = [
      { day: "MON", open: "09:00", close: "18:00" },
      { day: "TUE", open: "09:00", close: "18:00" },
    ];
    expect(getHoursForDate(hours, "2026-01-05")).toEqual({ open: "09:00", close: "18:00" });
  });

  it("returns null when there is no entry for that day (treated as no restriction, not an error)", () => {
    // 2026-01-04 is a Sunday — not in the list below
    const hours = [{ day: "MON", open: "09:00", close: "18:00" }];
    expect(getHoursForDate(hours, "2026-01-04")).toBeNull();
  });

  it("returns null for an invalid date string", () => {
    const hours = [{ day: "MON", open: "09:00", close: "18:00" }];
    expect(getHoursForDate(hours, "not-a-date")).toBeNull();
  });

  it("returns null for an empty date string", () => {
    const hours = [{ day: "MON", open: "09:00", close: "18:00" }];
    expect(getHoursForDate(hours, "")).toBeNull();
  });
});
