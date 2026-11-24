import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import type { EventResponse } from "@/domains/event/api";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { assignLanes } from "../timeline";
import { C } from "@/lib/colors";
import { card, sp } from "@/lib/styles";

const HOUR_HEIGHT = 40; // px per hour
const TOTAL_HEIGHT = 24 * HOUR_HEIGHT;

interface TimelineBlockViewProps {
  events:    EventResponse[];
  onToggle:  (event: EventResponse) => void;
}

/** 선택된 날짜의 일정을 시간축 블록으로 정적 표시(재배치 없음) — startTime/endTime이 있는 이벤트만 배치 */
export function TimelineBlockView({ events, onToggle }: TimelineBlockViewProps) {
  const untimed = events.filter((e) => !e.startTime);
  const { assignments, laneCount } = assignLanes(events);

  return (
    <View>
      {untimed.length > 0 && (
        <View style={{ marginBottom: sp.md, gap: sp.sm }}>
          {untimed.map((evt) => (
            <View key={evt.id} style={[s.untimedCard, { borderLeftColor: evt.color }]}>
              <View style={{ flex: 1 }}>
                <Text style={s.untimedTitle} numberOfLines={1}>{evt.title}</Text>
                <Text style={s.untimedMeta}>시간 미정</Text>
              </View>
              <StatusBadge status={evt.status} onToggle={() => onToggle(evt)} />
            </View>
          ))}
        </View>
      )}

      <View style={{ flexDirection: "row", height: TOTAL_HEIGHT }}>
        {/* 시간 눈금 */}
        <View style={{ width: 36 }}>
          {Array.from({ length: 24 }, (_, h) => (
            <View key={h} style={[s.hourRow, { height: HOUR_HEIGHT }]}>
              <Text style={s.hourLabel}>{String(h).padStart(2, "0")}</Text>
            </View>
          ))}
        </View>

        {/* 블록 트랙 */}
        <View style={{ flex: 1, position: "relative", height: TOTAL_HEIGHT }}>
          {Array.from({ length: 24 }, (_, h) => (
            <View key={h} style={[s.hourLine, { top: h * HOUR_HEIGHT }]} />
          ))}

          {assignments.length === 0 && (
            <View style={StyleSheet.absoluteFillObject}>
              <Text style={s.emptyText}>시간이 지정된 일정이 없습니다</Text>
            </View>
          )}

          {assignments.map(({ event, lane, startMinutes, endMinutes }) => {
            const top = (startMinutes / 60) * HOUR_HEIGHT;
            const height = Math.max(((endMinutes - startMinutes) / 60) * HOUR_HEIGHT, 18);
            const widthPct = 100 / laneCount;

            return (
              <TouchableOpacity
                key={event.id}
                onPress={() => onToggle(event)}
                style={[
                  s.block,
                  {
                    top,
                    height,
                    left: `${lane * widthPct}%`,
                    width: `${widthPct}%`,
                    backgroundColor: event.color + "22",
                    borderLeftColor: event.color,
                  },
                ]}
              >
                <Text style={[s.blockTitle, { color: event.color }]} numberOfLines={1}>{event.title}</Text>
                {height >= 32 && (
                  <Text style={s.blockMeta} numberOfLines={1}>
                    {event.startTime?.slice(0, 5)}
                    {event.endTime && ` ~ ${event.endTime.slice(0, 5)}`}
                    {event.place?.name && ` · ${event.place.name}`}
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  untimedCard: { ...card, flexDirection: "row", alignItems: "center", padding: sp.md, borderLeftWidth: 4 },
  untimedTitle: { fontSize: 13, fontWeight: "700", color: C.t1 },
  untimedMeta: { fontSize: 11, color: C.t4, marginTop: 2 },
  hourRow:    { borderTopWidth: 1, borderTopColor: C.borderLight, paddingRight: 6, alignItems: "flex-end" },
  hourLabel:  { fontSize: 9, color: C.t4 },
  hourLine:   { position: "absolute", left: 0, right: 0, height: 1, backgroundColor: C.borderLight },
  emptyText:  { fontSize: 12, color: C.t4, textAlign: "center", marginTop: sp.xxl },
  block:      { position: "absolute", borderRadius: 8, borderLeftWidth: 3, paddingHorizontal: 6, paddingVertical: 4, overflow: "hidden" },
  blockTitle: { fontSize: 11, fontWeight: "700" },
  blockMeta:  { fontSize: 10, color: C.t3 },
});
