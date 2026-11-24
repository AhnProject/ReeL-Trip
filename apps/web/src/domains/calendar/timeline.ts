import type { CalendarEvent } from "./types";

const DEFAULT_DURATION_MIN = 60;
const MINUTES_PER_DAY = 24 * 60;

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function addMinutesClamped(hhmm: string, minutes: number): string {
  const total = Math.min(timeToMinutes(hhmm) + minutes, MINUTES_PER_DAY - 1);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export interface LaneAssignment {
  event: CalendarEvent;
  lane: number;
  startMinutes: number;
  endMinutes: number;
}

/**
 * 시간이 있는 이벤트들을 겹치지 않는 "레인(열)"으로 정적 배치 — 재배치 인터랙션
 * 없이, 겹치는 이벤트를 나란히 보여주기 위한 단순 그리디 배치. endTime이
 * 없으면 1시간짜리로 간주.
 */
export function assignLanes(events: CalendarEvent[]): { assignments: LaneAssignment[]; laneCount: number } {
  const timed = events.filter((e): e is CalendarEvent & { startTime: string } => !!e.startTime);

  const withRange = timed.map((e) => {
    const startMinutes = timeToMinutes(e.startTime);
    const endMinutes = e.endTime ? timeToMinutes(e.endTime) : timeToMinutes(addMinutesClamped(e.startTime, DEFAULT_DURATION_MIN));
    return { event: e, startMinutes, endMinutes: Math.max(endMinutes, startMinutes + 1) };
  });

  const sorted = [...withRange].sort((a, b) => a.startMinutes - b.startMinutes);

  const laneEndTimes: number[] = [];
  const assignments: LaneAssignment[] = [];
  for (const item of sorted) {
    let lane = laneEndTimes.findIndex((end) => end <= item.startMinutes);
    if (lane === -1) {
      lane = laneEndTimes.length;
      laneEndTimes.push(item.endMinutes);
    } else {
      laneEndTimes[lane] = item.endMinutes;
    }
    assignments.push({ event: item.event, lane, startMinutes: item.startMinutes, endMinutes: item.endMinutes });
  }

  return { assignments, laneCount: Math.max(laneEndTimes.length, 1) };
}
