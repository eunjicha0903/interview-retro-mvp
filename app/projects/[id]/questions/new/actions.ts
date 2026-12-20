"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { after } from "next/server";
import { checkLogin } from "@/lib/auth";
import { checkCategory } from "@/lib/categories";
import { recordEvent } from "@/lib/events";
import { getMyProject } from "@/lib/projects";
import { checkRound } from "@/lib/round";
import { SAVED_COOKIE } from "@/lib/saved-cookie";
import { createClient } from "@/lib/supabase/server";

export type QuestionValues = {
  text: string;
  bestAnswer: string;
  round: string;
  category: string;
  myAnswer: string;
  roundNote: string;
};

export type QuestionFormState = {
  values: QuestionValues;
  errors: Partial<Record<keyof QuestionValues | "form", string>>;
};

// 새 질문 1개와 받은 곳(프로젝트·차수) 1개를 함께 저장해요.
export async function saveQuestion(
  projectId: string,
  _prev: QuestionFormState,
  formData: FormData,
): Promise<QuestionFormState> {
  const read = (name: keyof QuestionValues) =>
    String(formData.get(name) ?? "").trim();
  const values: QuestionValues = {
    text: read("text"),
    bestAnswer: read("bestAnswer"),
    round: read("round"),
    category: read("category"),
    myAnswer: read("myAnswer"),
    roundNote: read("roundNote"),
  };

  const errors: QuestionFormState["errors"] = {};
  if (!values.text) errors.text = "꼭 적어야 해요.";
  const round = checkRound(values.round); // S15
  if (round.error) errors.round = round.error;
  const category = checkCategory(values.category); // S3
  if (category.error) errors.category = category.error;
  if (Object.keys(errors).length > 0) return { values, errors };

  const loginError = await checkLogin();
  if (loginError) return { values, errors: { form: loginError } };

  // 주소만 바꿔 남의 프로젝트에 저장하려는 경우를 막아요. DB에서도 한 번 더 막아요.
  let project;
  try {
    project = await getMyProject(projectId);
  } catch (error) {
    unstable_rethrow(error);
    console.error("프로젝트를 확인하지 못했어요:", error);
    return {
      values,
      errors: { form: "저장하지 못했어요. 잠시 뒤에 다시 시도해 주세요." },
    };
  }
  if (!project) {
    return { values, errors: { form: "프로젝트를 찾을 수 없어요." } };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_question", {
    p_project_id: project.id,
    p_text: values.text,
    p_best_answer: values.bestAnswer || null,
    p_my_answer: values.myAnswer || null,
    p_category: category.value,
    p_round: round.value,
    p_round_note: values.roundNote || null,
  });

  if (error) {
    console.error("질문을 저장하지 못했어요:", error.code);
    return {
      values,
      errors: { form: "저장하지 못했어요. 잠시 뒤에 다시 시도해 주세요." },
    };
  }

  after(() => recordEvent("질문 저장")); // S14
  (await cookies()).set(SAVED_COOKIE, "1", { maxAge: 30, sameSite: "lax" });
  revalidatePath("/");
  revalidatePath(`/projects/${project.id}`);
  redirect(`/projects/${project.id}`);
}
