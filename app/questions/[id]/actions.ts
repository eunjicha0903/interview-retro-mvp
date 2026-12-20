"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { checkLogin } from "@/lib/auth";
import { recordEvent } from "@/lib/events";
import { createClient } from "@/lib/supabase/server";

// 적합한 답변을 저장해요. 비우면 "답변 없음"으로 저장해요.
// 답변은 질문 한 곳에만 있어서, 한 번 고치면 모든 회사·차수·검색에 반영돼요.
// 실패하면 화면에 보여 줄 문구를 돌려줘요.
export async function saveBestAnswer(
  questionId: string,
  answer: string,
): Promise<{ error?: string }> {
  const loginError = await checkLogin();
  if (loginError) return { error: loginError };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("questions")
    .update({
      best_answer: String(answer).trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", questionId)
    .select("id");

  if (error) {
    console.error("적합한 답변을 저장하지 못했어요:", error.code);
    return { error: "저장하지 못했어요. 잠시 뒤에 다시 시도해 주세요." };
  }
  // 없는 질문이거나 남의 질문이면 DB 권한(RLS)이 막아서 고쳐진 것이 없어요.
  if (data.length === 0) return { error: "질문을 찾을 수 없어요." };

  after(() => recordEvent("적합한 답변 고침")); // S14
  // 이미 열어 본 프로젝트·검색 화면에도 고친 답변이 보이게 해요.
  revalidatePath("/", "layout");
  return {};
}
