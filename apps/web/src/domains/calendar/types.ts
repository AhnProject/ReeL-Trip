export interface CalendarEvent {
  id: string;
  title: string;
  date: string;        // YYYY-MM-DD
  time?: string;       // HH:MM (optional) — startTime이 있으면 그 값, 하위호환 표시용
  startTime?: string;  // HH:MM (optional) — 블록형 타임라인 뷰 위치 계산용
  endTime?: string;    // HH:MM (optional) — 블록형 타임라인 뷰 길이 계산용
  placeName?: string | null; // 연결된 장소 이름(있으면)
  price?: string;      // 표시용 가격 문자열 ex) "₩35,000"
  color: string;       // hex
  status?: "confirmed" | "pending";
  location?: string;
}
