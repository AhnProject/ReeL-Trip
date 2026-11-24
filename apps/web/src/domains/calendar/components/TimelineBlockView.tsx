"use client";

import type { CalendarEvent } from "../types";
import { assignLanes } from "../timeline";

const HOUR_HEIGHT = 48; // px per hour
const TOTAL_HEIGHT = 24 * HOUR_HEIGHT;

interface Props {
  events: CalendarEvent[];
  onToggleStatus: (eventId: string) => void;
}

/** 선택된 날짜의 일정을 시간축 블록으로 정적 표시(재배치 없음) — startTime/endTime이 있는 이벤트만 배치 */
export function TimelineBlockView({ events, onToggleStatus }: Props) {
  const untimed = events.filter((e) => !e.startTime);
  const { assignments, laneCount } = assignLanes(events);

  return (
    <div className="flex flex-col gap-3">
      {untimed.length > 0 && (
        <div className="flex flex-col gap-2">
          {untimed.map((evt) => (
            <div
              key={evt.id}
              className="flex items-center justify-between rounded-xl px-3 py-2"
              style={{ background: "#FAFBFF", border: "1px solid #EAEDF3", borderLeft: `4px solid ${evt.color}` }}
            >
              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold text-slate-800">{evt.title}</div>
                <div className="mt-0.5 text-[11px] text-slate-400">시간 미정</div>
              </div>
              <button
                onClick={() => onToggleStatus(evt.id)}
                className="ml-2 flex-shrink-0 cursor-pointer rounded-full border-none px-2.5 py-1 text-[11px] font-semibold"
                style={{
                  background: evt.status === "confirmed" ? "#4A6CF7" : "transparent",
                  border: evt.status === "confirmed" ? "none" : "1px solid #E2E6F0",
                  color: evt.status === "confirmed" ? "#FFFFFF" : "#94A3B8",
                }}
              >
                {evt.status === "confirmed" ? "확정" : "대기"}
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="relative flex" style={{ height: TOTAL_HEIGHT }}>
        {/* 시간 눈금 */}
        <div className="flex-shrink-0" style={{ width: 40 }}>
          {Array.from({ length: 24 }, (_, h) => (
            <div
              key={h}
              className="text-right text-[10px] text-slate-300"
              style={{ height: HOUR_HEIGHT, paddingRight: 6, borderTop: "1px solid #F1F5F9" }}
            >
              {String(h).padStart(2, "0")}:00
            </div>
          ))}
        </div>

        {/* 블록 트랙 */}
        <div className="relative flex-1" style={{ height: TOTAL_HEIGHT }}>
          {Array.from({ length: 24 }, (_, h) => (
            <div key={h} style={{ position: "absolute", top: h * HOUR_HEIGHT, left: 0, right: 0, borderTop: "1px solid #F1F5F9" }} />
          ))}

          {assignments.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-[12px] text-slate-300">
              시간이 지정된 일정이 없습니다
            </div>
          )}

          {assignments.map(({ event, lane, startMinutes, endMinutes }) => {
            const top = (startMinutes / 60) * HOUR_HEIGHT;
            const height = Math.max(((endMinutes - startMinutes) / 60) * HOUR_HEIGHT, 20);
            const widthPct = 100 / laneCount;

            return (
              <button
                key={event.id}
                onClick={() => onToggleStatus(event.id)}
                className="absolute cursor-pointer overflow-hidden rounded-lg border-none px-2 py-1 text-left"
                style={{
                  top,
                  height,
                  left: `${lane * widthPct}%`,
                  width: `calc(${widthPct}% - 4px)`,
                  background: event.color + "22",
                  borderLeft: `3px solid ${event.color}`,
                }}
                title={`${event.title}${event.startTime ? ` · ${event.startTime}` : ""}`}
              >
                <div className="truncate text-[11px] font-semibold" style={{ color: event.color }}>
                  {event.title}
                </div>
                {height >= 36 && (
                  <div className="truncate text-[10px] text-slate-500">
                    {event.startTime}
                    {event.endTime && ` ~ ${event.endTime}`}
                    {event.placeName && ` · ${event.placeName}`}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
