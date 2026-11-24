"use client";

import { useEffect, useState } from "react";
import { createEvent } from "@/domains/event/api";
import type { EventResponse } from "@/domains/event/api";
import { listPlaces } from "@/domains/place/api";
import type { PlaceResponse } from "@/domains/place/api";
import { getHoursForDate } from "@/domains/event/hours";

const COLOR_OPTIONS = [
  "#4A6CF7", "#7C3AED", "#DB2777", "#DC2626",
  "#D97706", "#16A34A", "#0891B2", "#64748B",
];

/** 장소 선택 드롭다운의 특수값 — 저장된 장소 대신 자유 텍스트로 직접 입력 */
const FREE_TEXT_OPTION = "__free_text__";

interface Props {
  spaceId: number;
  token: string;
  defaultDate: string;
  onClose: () => void;
  onCreated: (event: EventResponse) => void;
}

export function CreateEventModal({ spaceId, token, defaultDate, onClose, onCreated }: Props) {
  const [title, setTitle]       = useState("");
  const [startDate, setStartDate] = useState(defaultDate);
  const [endDate, setEndDate]   = useState(defaultDate);
  const [places, setPlaces]     = useState<PlaceResponse[]>([]);
  const [placeId, setPlaceId]   = useState<number | null>(null);
  const [location, setLocation] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime]   = useState("");
  const [price, setPrice]       = useState("");
  const [color, setColor]       = useState("#4A6CF7");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");

  useEffect(() => {
    listPlaces(spaceId, token).then((res) => {
      if (res.success && res.data) setPlaces(res.data);
    }).catch(() => {});
  }, [spaceId, token]);

  const selectedPlace = places.find((p) => p.id === placeId) ?? null;
  // 선택된 장소의 운영시간(hoursStructured) 기준으로 시작일의 영업시간 범위를 구함 —
  // hoursStructured가 없거나 그 요일 데이터가 없으면 null(제한 없음, no-op)
  const hoursRange = selectedPlace ? getHoursForDate(selectedPlace.hoursStructured, startDate) : null;

  const handleSelectPlace = (value: string) => {
    if (value === FREE_TEXT_OPTION || value === "") {
      setPlaceId(null);
      return;
    }
    const id = Number(value);
    setPlaceId(id);
    const place = places.find((p) => p.id === id);
    if (place) setLocation(place.name);
  };

  const handleSubmit = async () => {
    if (!title.trim()) { setError("제목을 입력해주세요."); return; }
    if (startTime && endTime && endTime <= startTime) {
      setError("종료 시간은 시작 시간보다 늦어야 합니다.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await createEvent({
        spaceId,
        title: title.trim(),
        startDate,
        endDate,
        placeId: placeId ?? undefined,
        startTime: startTime || undefined,
        endTime: endTime || undefined,
        location: location.trim() || undefined,
        price: price.trim() || undefined,
        color,
        status: "pending",
      }, token);
      if (res.success && res.data) {
        onCreated(res.data);
      } else {
        setError(res.message || "일정 생성에 실패했습니다.");
      }
    } catch {
      setError("서버 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.45)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <h2 className="mb-4 text-lg font-bold text-slate-900">일정 추가</h2>

        <label className="mb-1 block text-[12px] font-semibold text-slate-600">제목 *</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="예: 성수 재즈 페스티벌"
          maxLength={50}
          autoFocus
          className="mb-4 w-full rounded-xl border px-3 py-2 text-[13px] text-slate-800 outline-none focus:border-[#4A6CF7]"
          style={{ borderColor: "#E2E6F0" }}
          onKeyDown={(e) => { if (e.key === "Enter") handleSubmit(); }}
        />

        <div className="mb-4 flex gap-3">
          <div className="flex-1">
            <label className="mb-1 block text-[12px] font-semibold text-slate-600">시작일</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                if (e.target.value > endDate) setEndDate(e.target.value);
              }}
              className="w-full rounded-xl border px-3 py-2 text-[13px] text-slate-800 outline-none focus:border-[#4A6CF7]"
              style={{ borderColor: "#E2E6F0" }}
            />
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-[12px] font-semibold text-slate-600">종료일</label>
            <input
              type="date"
              value={endDate}
              min={startDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-[13px] text-slate-800 outline-none focus:border-[#4A6CF7]"
              style={{ borderColor: "#E2E6F0" }}
            />
          </div>
        </div>

        <label className="mb-1 block text-[12px] font-semibold text-slate-600">장소</label>
        {places.length > 0 && (
          <select
            value={placeId !== null ? String(placeId) : FREE_TEXT_OPTION}
            onChange={(e) => handleSelectPlace(e.target.value)}
            className="mb-2 w-full rounded-xl border px-3 py-2 text-[13px] text-slate-800 outline-none focus:border-[#4A6CF7]"
            style={{ borderColor: "#E2E6F0" }}
          >
            <option value={FREE_TEXT_OPTION}>직접 입력(기타 장소)</option>
            {places.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        )}
        {placeId === null && (
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="예: 서울 성동구"
            className="mb-1 w-full rounded-xl border px-3 py-2 text-[13px] text-slate-800 outline-none focus:border-[#4A6CF7]"
            style={{ borderColor: "#E2E6F0" }}
          />
        )}
        <p className="mb-4 text-[11px] text-slate-400">
          {placeId !== null
            ? "선택한 장소 정보가 일정에 연결됩니다."
            : "저장된 장소가 아니면 직접 입력해주세요."}
        </p>

        <div className="mb-4 flex gap-3">
          <div className="flex-1">
            <label className="mb-1 block text-[12px] font-semibold text-slate-600">시작 시간</label>
            <input
              type="time"
              value={startTime}
              min={hoursRange?.open}
              max={hoursRange?.close}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-[13px] text-slate-800 outline-none focus:border-[#4A6CF7]"
              style={{ borderColor: "#E2E6F0" }}
            />
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-[12px] font-semibold text-slate-600">종료 시간</label>
            <input
              type="time"
              value={endTime}
              min={hoursRange?.open ?? (startTime || undefined)}
              max={hoursRange?.close}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-[13px] text-slate-800 outline-none focus:border-[#4A6CF7]"
              style={{ borderColor: "#E2E6F0" }}
            />
          </div>
        </div>
        {hoursRange && (
          <p className="-mt-3 mb-4 text-[11px] text-slate-400">
            영업시간 {hoursRange.open} ~ {hoursRange.close} 기준으로 시간을 제한했어요.
          </p>
        )}

        <label className="mb-1 block text-[12px] font-semibold text-slate-600">가격</label>
        <input
          type="text"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="예: ₩35,000"
          className="mb-4 w-full rounded-xl border px-3 py-2 text-[13px] text-slate-800 outline-none focus:border-[#4A6CF7]"
          style={{ borderColor: "#E2E6F0" }}
        />

        <label className="mb-1 block text-[12px] font-semibold text-slate-600">색상</label>
        <div className="mb-5 flex gap-2">
          {COLOR_OPTIONS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className="h-7 w-7 cursor-pointer rounded-full border-2 transition-all"
              style={{
                background: c,
                borderColor: color === c ? "#1e293b" : "transparent",
                transform: color === c ? "scale(1.15)" : "scale(1)",
              }}
            />
          ))}
        </div>

        {error && <p className="mb-3 text-[12px] text-red-500">{error}</p>}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 cursor-pointer rounded-xl border border-slate-200 bg-white py-2.5 text-[13px] font-semibold text-slate-600 hover:bg-slate-50"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading || !title.trim()}
            className="flex-1 cursor-pointer rounded-xl border-none py-2.5 text-[13px] font-semibold text-white disabled:opacity-50"
            style={{ background: "#4A6CF7" }}
          >
            {loading ? "추가 중…" : "추가"}
          </button>
        </div>
      </div>
    </div>
  );
}
