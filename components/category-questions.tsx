import { CategoryFilter } from "@/components/category-filter";
import { Count } from "@/components/count";
import { ListArea } from "@/components/list-pending";
import { QuestionList } from "@/components/question-list";
import { EmptyCard, ErrorCard } from "@/components/state-card";
import { toCategory } from "@/lib/categories";
import { getMyQuestions } from "@/lib/questions";

// S8. 첫 화면의 카테고리 칩과, 고른 카테고리의 질문 목록이에요.
export async function CategoryQuestions({
  searchParams,
  onlyProjectId,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
  onlyProjectId?: string;
}) {
  const category = toCategory((await searchParams).category);
  const questions = await getMyQuestions({ category });

  if (!questions) {
    return (
      <ErrorCard text="질문을 불러오지 못했어요. 잠시 뒤에 새로고침해 주세요." />
    );
  }
  if (questions.length === 0 && !category) {
    return (
      <EmptyCard
        title="아직 적은 질문이 없어요"
        description={
          onlyProjectId
            ? "기억나는 질문 하나부터 적어 보세요"
            : "내 프로젝트를 골라 기억나는 질문부터 적어 보세요"
        }
        action={
          onlyProjectId
            ? {
                href: `/projects/${onlyProjectId}/questions/new`,
                label: "첫 질문 적기",
              }
            : undefined
        }
      />
    );
  }

  return (
    <>
      <CategoryFilter pathname="/" selected={category} />
      <ListArea area="category">
        <section className="mt-7 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-bold">모든 질문</h2>
            <Count value={questions.length} />
          </div>
          {questions.length > 0 ? (
            <QuestionList questions={questions} />
          ) : (
            <EmptyCard
              title={`'${category}' 질문이 아직 없어요`}
              description="다른 카테고리도 골라 보세요"
            />
          )}
        </section>
      </ListArea>
    </>
  );
}
