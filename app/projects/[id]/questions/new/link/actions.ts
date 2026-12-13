"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { recordEvent } from "@/lib/events";
import { getMyProject } from "@/lib/projects";
import {
  getSimilarQuestions,
  type SimilarQuestion,
} from "@/lib/similar-questions";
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
  await getCurrentUser();
  return getSimilarQuestions(String(text).slice(0, 500));
}

// 예전 질문에 받은 곳(프로젝트·차수)을 더해요. 새 질문은 만들지 않아요.
export async function linkQuestion(
  projectId: string,
  questionId: string,
  _prev: LinkFormState,
  formData: FormData,
): Promise<LinkFormState> {
  await getCurrentUser();

  const read = (name: keyof LinkValues) =>
    String(formData.get(name) ?? "").trim();
  const values: LinkValues = {
    round: read("round"),
    roundNote: read("roundNote"),
    myAnswer: read("myAnswer"),
  };

  if (!values.round) return { values, errors: { round: "꼭 적어야 해요." } };
  if (!/^[1-9]\d?$/.test(values.round)) {
    return { values, errors: { round: "1, 2, 3처럼 숫자로 적어 주세요." } };
  }

  const project = await getMyProject(projectId);
  if (!project) {
    return { values, errors: { form: "프로젝트를 찾을 수 없어요." } };
  }

  // 남의 질문에 연결하려는 경우는 DB가 막아요.
  const supabase = await createClient();
  const { error } = await supabase.rpc("link_question", {
    p_question_id: questionId,
    p_project_id: project.id,
    p_round: Number(values.round),
    p_round_note: values.roundNote || null,
    // 비워 두면 예전 답변을 그대로 둬요.
    p_my_answer: values.myAnswer || null,
  });

  // 23505 = 같은 질문·프로젝트·차수가 이미 있다는 DB 오류 번호
  if (error?.code === "23505") {
    return {
      values,
      errors: {
        round: `이 질문은 ${project.name} ${values.round}차에 이미 있어요. 차수를 확인해 주세요.`,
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
  revalidatePath("/");
  revalidatePath(`/projects/${project.id}`);
  redirect(`/projects/${project.id}`);
}
