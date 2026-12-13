import { CategoryFilter } from "@/components/category-filter";
import { QuestionList } from "@/components/question-list";
import { toCategory } from "@/lib/categories";
import { getMyQuestions } from "@/lib/questions";

// S8. 카테고리 거르기 버튼과, 고른 카테고리의 질문 목록이에요.
// projectId를 주면 그 프로젝트의 질문만, 없으면 모든 질문이 나와요.
export async function CategoryQuestions({
  pathname,
  projectId,
  searchParams,
}: {
  pathname: string;
  projectId?: string;
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const category = toCategory((await searchParams).category);
  const questions = await getMyQuestions({ projectId, category });

  return (
    <>
      <CategoryFilter pathname={pathname} selected={category} />
      <QuestionList
        questions={questions}
        showProject={!projectId}
        emptyText={category ? `'${category}' 질문이 아직 없어요.` : undefined}
      />
    </>
  );
}
