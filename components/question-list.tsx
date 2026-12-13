import { CategoryBadge } from "@/components/category-badge";
import type { QuestionListItem } from "@/lib/questions";

export function QuestionList({
  questions,
  showProject,
  emptyText = "아직 적은 질문이 없어요.",
}: {
  questions: QuestionListItem[] | null;
  showProject: boolean;
  emptyText?: string;
}) {
  if (!questions) {
    return (
      <p className="text-sm text-red-600" role="alert">
        질문을 불러오지 못했어요. 잠시 뒤에 새로고침해 주세요.
      </p>
    );
  }
  if (questions.length === 0) {
    return <p className="text-sm">{emptyText}</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {questions.map((question) => (
        <li key={question.id} className="rounded border p-3">
          <p className="font-semibold break-words whitespace-pre-wrap">
            {question.text}
          </p>
          <p className="mt-1 text-sm break-words">
            {question.sources
              .map((source) =>
                showProject
                  ? `${source.projectName} · ${source.round}차`
                  : `${source.round}차`,
              )
              .join(", ")}
            <CategoryBadge category={question.category} />
          </p>
        </li>
      ))}
    </ul>
  );
}
