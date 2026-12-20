import "server-only";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// 결과가 너무 길어지지 않게, 많이 맞은 순서로 50개까지만 보여요.
export const MAX_RESULTS = 50;

export type SearchResult = {
  id: string;
  text: string;
  bestAnswer: string | null;
  sources: { projectName: string; round: number | null }[];
};

type MatchRow = { id: string; text: string; best_answer: string | null };
type SourceRow = {
  question_id: string;
  round: number | null;
  projects: { name: string };
};

// S6. 입력한 말의 단어가 질문이나 답변에 들어간 내 질문을 찾아요 (D6).
// 순서(맞은 단어가 많은 순 → 최근에 고친 순)는 DB 함수가 정해요.
// 남의 질문은 DB 권한(RLS)이 걸러 내요. 실패하면 null이에요.
export async function searchMyQuestions(
  query: string,
): Promise<SearchResult[] | null> {
  await getCurrentUser();

  const supabase = await createClient();
  const found = await supabase.rpc("search_questions", {
    p_query: query,
    p_limit: MAX_RESULTS,
  });
  if (found.error) {
    console.error("질문을 찾지 못했어요:", found.error.code);
    return null;
  }

  const matches = found.data as MatchRow[];
  if (matches.length === 0) return [];

  // 찾은 질문들을 받은 곳(회사·차수)을 받은 순서대로 불러와요.
  const received = await supabase
    .from("question_sources")
    .select("question_id, round, projects(name)")
    .in(
      "question_id",
      matches.map((match) => match.id),
    )
    .order("created_at")
    .overrideTypes<SourceRow[], { merge: false }>();
  if (received.error) {
    console.error("받은 곳을 불러오지 못했어요:", received.error.code);
    return null;
  }

  return matches.map((match) => ({
    id: match.id,
    text: match.text,
    bestAnswer: match.best_answer,
    sources: received.data
      .filter((source) => source.question_id === match.id)
      .map((source) => ({
        projectName: source.projects.name,
        round: source.round,
      })),
  }));
}
