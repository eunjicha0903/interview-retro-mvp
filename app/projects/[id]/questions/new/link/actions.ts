"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { after } from "next/server";
import { checkLogin } from "@/lib/auth";
import { recordEvent } from "@/lib/events";
import { getMyProject } from "@/lib/projects";
import { checkRound } from "@/lib/round";
import {
  getSimilarQuestions,
  type SimilarQuestion,
} from "@/lib/similar-questions";
import { SAVED_COOKIE } from "@/lib/saved-cookie";
import { toPlace } from "@/lib/source-label";
import { createClient } from "@/lib/supabase/server";

export type LinkValues = { round: string; roundNote: string; myAnswer: string };

export type LinkFormState = {
  // 아직 저장을 눌러 보지 않았으면 없어요.
  values?: LinkValues;
  errors: { round?: string; form?: string };
};

// 입력한 질문과 비슷한 내 예전 질문을 찾아요.
// 회고 내용이 주소 기록에 남지 않게, 주소(GET) 대신 서버 액션(POST)으로 보내요.
export async function findSimilarQuestions(
  text: string,
): Promise<SimilarQuestion[] | null> {
  // 적는 도중에 로그인이 풀려도 다른 화면으로 보내지 않아요.
  if (await checkLogin()) return null;
  return getSimilarQuestions(String(text).slice(0, 500));
}

// 예전 질문에 받은 곳(프로젝트·차수)을 더해요. 새 질문은 만들지 않아요.
export async function linkQuestion(
  projectId: string,
  questionId: string,
  _prev: LinkFormState,
  formData: FormData,
): Promise<LinkFormState> {
  const read = (name: keyof LinkValues) =>
    String(formData.get(name) ?? "").trim();
  const values: LinkValues = {
    round: read("round"),
    roundNote: read("roundNote"),
    myAnswer: read("myAnswer"),
  };

  const round = checkRound(values.round); // S15
  if (round.error) return { values, errors: { round: round.error } };

  const loginError = await checkLogin();
  if (loginError) return { values, errors: { form: loginError } };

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

  // 남의 질문에 연결하려는 경우는 DB가 막아요.
  const supabase = await createClient();
  const { error } = await supabase.rpc("link_question", {
    p_question_id: questionId,
    p_project_id: project.id,
    p_round: round.value,
    p_round_note: values.roundNote || null,
    // 비워 두면 예전 답변을 그대로 둬요.
    p_my_answer: values.myAnswer || null,
  });

  // 23505 = 같은 질문·프로젝트·차수가 이미 있다는 DB 오류 번호
  if (error?.code === "23505") {
    const place = toPlace({ projectName: project.name, round: round.value });
    return {
      values,
      errors: {
        round: `이 질문은 ${place}에 이미 있어요. 차수를 확인해 주세요.`,
      },
    };
  }
  if (error) {
    console.error("질문을 연결하지 못했어요:", error.code);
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
