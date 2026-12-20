import { CategoryFilter } from "@/components/category-filter";
import { Count } from "@/components/count";
import { ListArea, ListPendingProvider } from "@/components/list-pending";
import { EmptyCard } from "@/components/state-card";
import type { Category } from "@/lib/categories";
import type { QuestionListItem } from "@/lib/questions";
import { FoldCard } from "./fold-card";

// 프로젝트의 질문을 답변이 있는 것과 없는 것으로 나눠 보여 줘요.
export function ProjectQuestions({
  projectId,
  questions,
  category,
}: {
  projectId: string;
  questions: QuestionListItem[];
  category: Category | null;
}) {
  const groups = [
    { title: "답변이 있는 질문", items: questions.filter((q) => q.bestAnswer) },
    {
      title: "답변이 없는 질문",
      items: questions.filter((q) => !q.bestAnswer),
    },
  ].filter((group) => group.items.length > 0);

  return (
    <ListPendingProvider>
      <div className="flex flex-col gap-3">
        <CategoryFilter
          pathname={`/projects/${projectId}`}
          selected={category}
        />
        <ListArea area="category">
          {groups.length === 0 ? (
            <EmptyCard
              title={`'${category}' 질문이 아직 없어요`}
              description="다른 카테고리도 골라 보세요"
            />
          ) : (
            <div className="mt-3 flex flex-col gap-10">
              {groups.map((group) => (
                <section key={group.title} className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-bold">{group.title}</h2>
                    <Count value={group.items.length} />
                  </div>
                  <ul className="flex flex-col gap-3">
                    {group.items.map((question) => (
                      <li key={question.id}>
                        <FoldCard question={question} projectId={projectId} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </ListArea>
      </div>
    </ListPendingProvider>
  );
}
