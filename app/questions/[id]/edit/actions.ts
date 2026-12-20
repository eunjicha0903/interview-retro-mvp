"use server";

import { revalidatePath } from "next/cache";
import { checkLogin } from "@/lib/auth";
import { checkCategory } from "@/lib/categories";
import { checkRound } from "@/lib/round";
import { createClient } from "@/lib/supabase/server";

export type EditValues = { text: string; category: string; myAnswer: string };

export type EditResult = {
  values: EditValues;
  errors: { text?: string; category?: string; form?: string };
};

// 질문 문장, 카테고리, 내가 한 답변을 저장해요. errors가 비어 있으면 저장된 거예요.
export async function saveQuestionEdit(
  questionId: string,
  formData: FormData,
): Promise<EditResult> {
  const read = (name: keyof EditValues) =>
    String(formData.get(name) ?? "").trim();
  const values: EditValues = {
    text: read("text"),
    category: read("category"),
    myAnswer: read("myAnswer"),
  };

  const errors: EditResult["errors"] = {};
  if (!values.text) errors.text = "꼭 적어야 해요.";
  const category = checkCategory(values.category);
  if (category.error) errors.category = category.error;
  if (Object.keys(errors).length > 0) return { values, errors };

  const loginError = await checkLogin();
  if (loginError) return { values, errors: { form: loginError } };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("questions")
    .update({
      text: values.text,
      category: category.value,
      my_answer: values.myAnswer || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", questionId)
    .select("id");

  if (error) {
    console.error("질문을 고치지 못했어요:", error.code);
    return {
      values,
      errors: { form: "저장하지 못했어요. 잠시 뒤에 다시 시도해 주세요." },
    };
  }
  // 없는 질문이거나 남의 질문이면 DB 권한(RLS)이 막아서 고쳐진 것이 없어요.
  if (data.length === 0) {
    return { values, errors: { form: "질문을 찾을 수 없어요." } };
  }

  revalidatePath("/", "layout");
  return { values, errors: {} };
}

export type RoundValues = { round: string; roundNote: string };

export type RoundResult = {
  values: RoundValues;
  errors: { round?: string; form?: string };
};

// S15. 받은 곳의 차수와 차수 메모를 적거나 고쳐요. 비우면 차수 없음이 돼요.
export async function saveRound(
  sourceId: string,
  formData: FormData,
): Promise<RoundResult> {
  const read = (name: keyof RoundValues) =>
    String(formData.get(name) ?? "").trim();
  const values: RoundValues = {
    round: read("round"),
    roundNote: read("roundNote"),
  };

  const round = checkRound(values.round);
  if (round.error) return { values, errors: { round: round.error } };

  const loginError = await checkLogin();
  if (loginError) return { values, errors: { form: loginError } };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("question_sources")
    .update({ round: round.value, round_note: values.roundNote || null })
    .eq("id", sourceId)
    .select("id");

  // 23505 = 같은 질문·프로젝트·차수가 이미 있다는 DB 오류 번호
  if (error?.code === "23505") {
    return {
      values,
      errors: {
        round: "같은 회사와 차수가 이미 있어요. 차수를 확인해 주세요.",
      },
    };
  }
  if (error) {
    console.error("차수를 고치지 못했어요:", error.code);
    return {
      values,
      errors: { form: "저장하지 못했어요. 잠시 뒤에 다시 시도해 주세요." },
    };
  }
  // 없거나 남의 것이면 DB 권한(RLS)이 막아서 고쳐진 것이 없어요.
  if (data.length === 0) {
    return { values, errors: { form: "받은 곳을 찾을 수 없어요." } };
  }

  revalidatePath("/", "layout");
  return { values, errors: {} };
}

// 잘못 넣은 받은 곳 하나를 빼요. 질문마다 최소 1개는 남겨요.
export async function removeSource(
  sourceId: string,
): Promise<{ error?: string }> {
  const loginError = await checkLogin();
  if (loginError) return { error: loginError };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("remove_question_source", {
    p_source_id: sourceId,
  });

  if (error) {
    console.error("받은 곳을 빼지 못했어요:", error.code);
    return { error: "빼지 못했어요. 잠시 뒤에 다시 시도해 주세요." };
  }

  // 다른 화면에서 먼저 뺐을 수도 있어서, 어떤 결과든 화면을 새로 맞춰요.
  revalidatePath("/", "layout");
  if (data === "last") {
    return { error: "받은 곳은 하나 이상 있어야 해서 뺄 수 없어요." };
  }
  if (data !== "removed") return { error: "이미 뺐거나 없는 받은 곳이에요." };
  return {};
}
