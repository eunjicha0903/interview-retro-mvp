import "server-only";
import { getCurrentUser } from "@/lib/auth";
import type { Category } from "@/lib/categories";
import { createClient } from "@/lib/supabase/server";

export type QuestionListItem = {
  id: string;
  text: string;
  category: string | null;
  bestAnswer: string | null;
  sources: { id: string; projectName: string; round: number | null }[];
};

type QuestionRow = {
  id: string;
  text: string;
  category: string | null;
  best_answer: string | null;
  question_sources: {
    id: string;
    round: number | null;
    projects: { name: string };
  }[];
};

// 내 질문을 최근에 적은 순서로 불러와요. 실패하면 null이에요.
// projectId를 주면 그 프로젝트의 질문만, category를 주면 그 카테고리만 나와요.
// 남의 질문은 DB 권한(RLS)이 걸러 내요.
export async function getMyQuestions({
  projectId,
  category,
}: {
  projectId?: string;
  category: Category | null;
}): Promise<QuestionListItem[] | null> {
  await getCurrentUser();

  const supabase = await createClient();
  let query = supabase
    .from("questions")
    .select(
      "id, text, category, best_answer, question_sources!inner(id, round, projects(name))",
    );
  if (projectId) query = query.eq("question_sources.project_id", projectId);
  if (category) query = query.eq("category", category); // S8

  const { data, error } = await query
    .order("created_at", { ascending: false })
    .order("created_at", { referencedTable: "question_sources" }) // S5: 받은 순서
    .overrideTypes<QuestionRow[], { merge: false }>();

  if (error) {
    console.error("질문 목록을 불러오지 못했어요:", error.code, error.message);
    return null;
  }

  return data.map((question) => ({
    id: question.id,
    text: question.text,
    category: question.category,
    bestAnswer: question.best_answer,
    sources: question.question_sources.map((source) => ({
      id: source.id,
      projectName: source.projects.name,
      round: source.round,
    })),
  }));
}
