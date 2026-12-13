import "server-only";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type SimilarQuestion = {
  id: string;
  text: string;
  bestAnswer: string | null;
  myAnswer: string | null;
  sourceCount: number;
};

type SimilarQuestionRow = {
  id: string;
  text: string;
  best_answer: string | null;
  my_answer: string | null;
  source_count: number;
};

// S5. 입력한 말의 단어가 들어간 내 질문을 최대 5개 찾아요.
// 맞은 단어가 많은 순서예요 (D6). 실패하면 null이에요.
export async function getSimilarQuestions(
  text: string,
): Promise<SimilarQuestion[] | null> {
  await getCurrentUser();

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("search_questions", {
    p_query: text,
    p_limit: 5,
  });

  if (error) {
    console.error("비슷한 질문을 찾지 못했어요:", error.code);
    return null;
  }

  return (data as SimilarQuestionRow[]).map((question) => ({
    id: question.id,
    text: question.text,
    bestAnswer: question.best_answer,
    myAnswer: question.my_answer,
    sourceCount: question.source_count,
  }));
}
