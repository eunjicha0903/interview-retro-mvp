import "server-only";
import { createClient } from "@/lib/supabase/server";

// S14. 기록하는 행동 네 가지예요 (decisions.md D9). DB의 확인 규칙과 똑같아야 해요.
const EVENT_TYPES = [
  "질문 저장",
  "검색함",
  "결과 열기",
  "적합한 답변 고침",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export function isEventType(value: unknown): value is EventType {
  return EVENT_TYPES.some((type) => type === value);
}

// 누가, 언제, 무엇을 했는지 한 줄 남겨요. 검색어나 회고 내용은 받지 않아요.
// 기록에 실패해도 사용자가 하던 일은 그대로 되게, 오류를 밖으로 내보내지 않아요.
export async function recordEvent(type: EventType): Promise<void> {
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("events").insert({ type });
    if (error) console.error("행동을 기록하지 못했어요:", error.code);
  } catch {
    console.error("행동을 기록하지 못했어요: DB에 연결하지 못함");
  }
}
