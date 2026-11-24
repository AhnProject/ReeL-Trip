import { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Modal, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { createEvent } from "@/domains/event/api";
import { listPlaces } from "@/domains/place/api";
import type { PlaceResponse } from "@/domains/place/api";
import { getHoursForDate } from "@/domains/event/hours";
import { useAuthStore } from "@/store/auth";
import { useInvalidateEvents } from "@/hooks/useEvents";
import { toast } from "@/store/toast";
import { FormInput } from "@/components/ui/FormInput";
import { Button } from "@/components/ui/Button";
import { C } from "@/lib/colors";
import { modalHeader, row, radius, sp } from "@/lib/styles";

const EVENT_COLORS = ["#4A6CF7", "#7C3AED", "#DB2777", "#DC2626", "#D97706", "#16A34A", "#0891B2", "#64748B"];

interface CreateEventModalProps {
  visible:     boolean;
  spaceId:     number;
  defaultDate: string;
  onClose:     () => void;
}

export function CreateEventModal({ visible, spaceId, defaultDate, onClose }: CreateEventModalProps) {
  const token           = useAuthStore((s) => s.token);
  const invalidateEvents = useInvalidateEvents();

  const [title,    setTitle]    = useState("");
  const [start,    setStart]    = useState(defaultDate);
  const [end,      setEnd]      = useState(defaultDate);
  const [places,   setPlaces]   = useState<PlaceResponse[]>([]);
  const [placeId,  setPlaceId]  = useState<number | null>(null);
  const [location, setLocation] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime,  setEndTime]  = useState("");
  const [price,    setPrice]    = useState("");
  const [color,    setColor]    = useState("#4A6CF7");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  useEffect(() => { setStart(defaultDate); setEnd(defaultDate); }, [defaultDate]);

  useEffect(() => {
    if (!visible || !token) return;
    listPlaces(spaceId, token).then((res) => {
      if (res.success && res.data) setPlaces(res.data);
    }).catch(() => {});
  }, [visible, spaceId, token]);

  const selectedPlace = places.find((p) => p.id === placeId) ?? null;
  // 선택된 장소의 hoursStructured 기준 영업시간 범위 — 없으면 null(제한 없음, no-op)
  const hoursRange = selectedPlace ? getHoursForDate(selectedPlace.hoursStructured, start) : null;

  const handleSelectPlace = (id: number | null) => {
    setPlaceId(id);
    if (id === null) return;
    const place = places.find((p) => p.id === id);
    if (place) setLocation(place.name);
  };

  const submit = async () => {
    if (!title.trim()) { setError("제목을 입력해주세요."); return; }
    if (!token) { setError("로그인이 필요합니다."); return; }
    if (startTime && endTime && endTime <= startTime) {
      setError("종료 시간은 시작 시간보다 늦어야 합니다.");
      return;
    }
    setLoading(true); setError("");
    try {
      const res = await createEvent({
        spaceId, title: title.trim(), startDate: start, endDate: end,
        placeId: placeId ?? undefined,
        startTime: startTime || undefined, endTime: endTime || undefined,
        location: location || undefined, price: price || undefined, color, status: "pending",
      }, token);
      if (res.success) {
        toast.success(`"${title.trim()}" 일정 추가됨`);
        invalidateEvents(spaceId);
        setTitle(""); setLocation(""); setPrice(""); setPlaceId(null); setStartTime(""); setEndTime("");
        onClose();
      } else {
        setError(res.message || "생성에 실패했습니다.");
      }
    } catch {
      setError("서버 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <View style={s.header}>
          <Text style={s.headerTitle}>일정 추가</Text>
          <TouchableOpacity onPress={onClose}><Ionicons name="close" size={24} color={C.t2} /></TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
          <FormInput label="제목 *" placeholder="예: 성수 재즈 페스티벌" value={title} onChangeText={setTitle} autoFocus />

          <View style={{ flexDirection: "row", gap: sp.md }}>
            <View style={{ flex: 1 }}>
              <FormInput label="시작일" placeholder="YYYY-MM-DD" value={start} onChangeText={setStart} keyboardType="numbers-and-punctuation" />
            </View>
            <View style={{ flex: 1 }}>
              <FormInput label="종료일" placeholder="YYYY-MM-DD" value={end} onChangeText={setEnd} keyboardType="numbers-and-punctuation" />
            </View>
          </View>

          {places.length > 0 && (
            <>
              <Text style={s.label}>저장된 장소</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.placeRow} contentContainerStyle={{ gap: sp.sm }}>
                <TouchableOpacity
                  style={[s.placeChip, placeId === null && s.placeChipActive]}
                  onPress={() => handleSelectPlace(null)}
                >
                  <Text style={[s.placeChipText, placeId === null && s.placeChipTextActive]}>직접입력</Text>
                </TouchableOpacity>
                {places.map((p) => (
                  <TouchableOpacity
                    key={p.id}
                    style={[s.placeChip, placeId === p.id && s.placeChipActive]}
                    onPress={() => handleSelectPlace(p.id)}
                  >
                    <Text style={[s.placeChipText, placeId === p.id && s.placeChipTextActive]} numberOfLines={1}>
                      {p.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>
          )}
          {placeId === null && (
            <FormInput label="장소"  placeholder="예: 서울 성동구" value={location} onChangeText={setLocation} />
          )}

          <View style={{ flexDirection: "row", gap: sp.md }}>
            <View style={{ flex: 1 }}>
              <FormInput
                label="시작 시간" placeholder={hoursRange?.open ?? "19:00"}
                value={startTime} onChangeText={setStartTime} keyboardType="numbers-and-punctuation" maxLength={5}
              />
            </View>
            <View style={{ flex: 1 }}>
              <FormInput
                label="종료 시간" placeholder={hoursRange?.close ?? "21:00"}
                value={endTime} onChangeText={setEndTime} keyboardType="numbers-and-punctuation" maxLength={5}
              />
            </View>
          </View>
          {hoursRange && (
            <Text style={s.hoursHint}>영업시간 {hoursRange.open} ~ {hoursRange.close} 참고해서 입력해주세요.</Text>
          )}

          <FormInput label="가격"  placeholder="예: ₩35,000"    value={price}    onChangeText={setPrice} />

          <Text style={s.label}>색상</Text>
          <View style={s.colorRow}>
            {EVENT_COLORS.map((c) => (
              <TouchableOpacity key={c} onPress={() => setColor(c)} style={[s.colorBtn, { backgroundColor: c }, color === c && s.colorBtnActive]} />
            ))}
          </View>

          {error ? <Text style={s.error}>{error}</Text> : null}

          <Button label="추가하기" onPress={submit} loading={loading} disabled={!title.trim()} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const s = StyleSheet.create({
  header:         modalHeader,
  headerTitle:    { fontSize: 18, fontWeight: "700", color: C.t1 },
  body:           { padding: sp.xl },
  label:          { fontSize: 12, fontWeight: "600", color: C.t3, marginBottom: sp.sm - 2 },
  colorRow:       { flexDirection: "row", gap: sp.sm + 2, flexWrap: "wrap", marginBottom: sp.xxl },
  colorBtn:       { width: 30, height: 30, borderRadius: 15, borderWidth: 3, borderColor: "transparent" },
  colorBtnActive: { borderColor: C.t1 },
  error:          { fontSize: 13, color: C.red, marginBottom: sp.md, textAlign: "center" },
  placeRow:       { marginBottom: sp.md },
  placeChip:      { paddingHorizontal: sp.md, paddingVertical: sp.sm - 2, borderRadius: radius.full, borderWidth: 1, borderColor: C.borderLight, backgroundColor: C.white, maxWidth: 140 },
  placeChipActive:{ backgroundColor: C.primary, borderColor: C.primary },
  placeChipText:  { fontSize: 12, fontWeight: "600", color: C.t3 },
  placeChipTextActive: { color: C.white },
  hoursHint:      { fontSize: 11, color: C.t4, marginTop: -sp.sm, marginBottom: sp.md },
});
