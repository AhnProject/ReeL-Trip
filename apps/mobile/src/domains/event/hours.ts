// TODO(C5): 선택된 날짜의 요일에 맞는 hoursStructured 항목을 찾아 {open, close}를 반환하는
// 실제 로직은 순차 C의 C5에서 구현 예정. 지금은 항상 null(제한 없음, no-op)을 반환 —
// hoursStructured가 없는 장소와 동일하게 동작하므로 C4 단계에서도 안전하게 동작함.
export function getHoursForDate(
  _hoursStructured: { day: string; open: string; close: string }[] | null,
  _dateStr: string,
): { open: string; close: string } | null {
  return null;
}
