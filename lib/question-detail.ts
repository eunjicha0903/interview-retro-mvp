import "server-only";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type QuestionDetail = {
  id: string;
  text: string;
  category: string | null; // S11
  bestAnswer: string | null;
  myAnswer: string | null;
  sources: {
    id: string;
    projectId: string;
    projectName: string;
    round: number | null;
    roundNote: string | null;
  }[];
};

type QuestionDetailRow = {
  id: string;
  text: string;
  category: string | null;
  best_answer: string | null;
  my_answer: string | null;
  question_sources: {
    id: string;
    round: number | null;
    round_note: string | null;
    projects: { id: string; name: string };
  }[];
};

// S10. 내 질문 하나를 불러와요. 없거나 남의 것이면 null이에요.
export async function getMyQuestion(
  id: string,
): Promise<QuestionDetail | null> {
  await getCurrentUser();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("questions")
    .select(
      "id, text, category, best_answer, my_answer, question_sources(id, round, round_note, projects(id, name))",
    )
    .eq("id", id)
    .order("created_at", { referencedTable: "question_sources" })
    .maybeSingle()
    .overrideTypes<QuestionDetailRow, { merge: false }>();

  // 22P02 = 주소의 id가 올바른 모양이 아니라는 DB 오류 번호
  if (error?.code === "22P02") return null;
  if (error) throw new Error(`질문을 불러오지 못했어요: ${error.code}`);
  if (!data) return null;

  return {
    id: data.id,
    text: data.text,
    category: data.category,
    bestAnswer: data.best_answer,
    myAnswer: data.my_answer,
    sources: data.question_sources.map((source) => ({
      id: source.id,
      projectId: source.projects.id,
      projectName: source.projects.name,
      round: source.round,
      roundNote: source.round_note,
    })),
  };
}
