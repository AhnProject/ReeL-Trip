const DAY_BY_INDEX = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;

/**
 * 선택된 날짜(dateStr, "YYYY-MM-DD")의 요일에 맞는 hoursStructured 항목을 찾아
 * {open, close}를 반환 — 아래 경우엔 전부 null(제한 없음, no-op):
 *   - hoursStructured 자체가 없는 장소(B3에서 확정된 기존 장소 대부분)
 *   - hoursStructured는 있지만 그 요일 데이터가 없는 경우(영업시간 배열은
 *     "영업하는 요일만" 포함하므로 항목이 없다는 것 자체가 정보 부족에 가까워
 *     여기서는 적극적으로 막기보다 제한 없음으로 처리하기로 판단 — 완전히
 *     막으려면 "휴무" 상태를 UI가 별도로 표현해야 하는데, 이번 범위에서는
 *     과한 설계로 보임)
 */
export function getHoursForDate(
  hoursStructured: { day: string; open: string; close: string }[] | null,
  dateStr: string,
): { open: string; close: string } | null {
  if (!hoursStructured || hoursStructured.length === 0 || !dateStr) return null;

  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;

  const day = DAY_BY_INDEX[date.getDay()];
  const entry = hoursStructured.find((h) => h.day === day);
  return entry ? { open: entry.open, close: entry.close } : null;
}
