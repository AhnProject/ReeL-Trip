import { timeToMinutes, addMinutesClamped, assignLanes } from "./timeline";
import type { EventResponse } from "@/domains/event/api";

function makeEvent(overrides: Partial<EventResponse>): EventResponse {
  return {
    id: 1,
    spaceId: 1,
    title: "이벤트",
    description: null,
    startDate: "2026-01-05",
    endDate: "2026-01-05",
    placeId: null,
    startTime: null,
    endTime: null,
    place: null,
    location: null,
    price: null,
    color: "#4A6CF7",
    status: "pending",
    createdBy: 1,
    createdAt: "2026-01-01T00:00:00",
    updatedAt: "2026-01-01T00:00:00",
    ...overrides,
  };
}

describe("timeToMinutes", () => {
  it("converts HH:MM to minutes since midnight", () => {
    expect(timeToMinutes("00:00")).toBe(0);
    expect(timeToMinutes("09:30")).toBe(570);
    expect(timeToMinutes("23:59")).toBe(1439);
  });

  it("handles HH:MM:SS input from the backend", () => {
    expect(timeToMinutes("09:30:00")).toBe(570);
  });
});

describe("addMinutesClamped", () => {
  it("adds minutes normally", () => {
    expect(addMinutesClamped("19:00", 60)).toBe("20:00");
  });

  it("clamps at the end of the day instead of wrapping to the next day", () => {
    expect(addMinutesClamped("23:30", 120)).toBe("23:59");
  });
});

describe("assignLanes", () => {
  it("ignores events without a startTime", () => {
    const events = [makeEvent({ id: 1 }), makeEvent({ id: 2, startTime: "10:00", endTime: "11:00" })];
    const { assignments, laneCount } = assignLanes(events);
    expect(assignments).toHaveLength(1);
    expect(laneCount).toBe(1);
  });

  it("places non-overlapping events in the same lane", () => {
    const events = [
      makeEvent({ id: 1, startTime: "09:00", endTime: "10:00" }),
      makeEvent({ id: 2, startTime: "10:00", endTime: "11:00" }),
    ];
    const { assignments, laneCount } = assignLanes(events);
    expect(laneCount).toBe(1);
    expect(assignments.every((a) => a.lane === 0)).toBe(true);
  });

  it("places overlapping events in different lanes", () => {
    const events = [
      makeEvent({ id: 1, startTime: "09:00", endTime: "11:00" }),
      makeEvent({ id: 2, startTime: "10:00", endTime: "12:00" }),
    ];
    const { assignments, laneCount } = assignLanes(events);
    expect(laneCount).toBe(2);
    const lanes = assignments.map((a) => a.lane).sort();
    expect(lanes).toEqual([0, 1]);
  });

  it("defaults to a 1-hour block when endTime is missing", () => {
    const events = [makeEvent({ id: 1, startTime: "19:00" })];
    const { assignments } = assignLanes(events);
    expect(assignments[0].endMinutes - assignments[0].startMinutes).toBe(60);
  });
});
