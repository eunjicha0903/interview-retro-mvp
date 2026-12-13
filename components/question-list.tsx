import type { Category } from "@/lib/categories";
import type { QuestionListItem } from "@/lib/questions";

export function QuestionList({
  questions,
  category,
  showProject,
}: {
  questions: QuestionListItem[] | null;
  category: Category | null;
  showProject: boolean;
}) {
  if (!questions) {
    return (
      <p className="text-sm text-red-600" role="alert">
        질문을 불러오지 못했어요. 잠시 뒤에 새로고침해 주세요.
      </p>
    );
  }
  if (questions.length === 0) {
    return (
      <p className="text-sm">
        {category
          ? `'${category}' 질문이 아직 없어요.`
          : "아직 적은 질문이 없어요."}
      </p>
    );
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
            {question.category && (
              <span className="ml-2 rounded border px-2 py-0.5 text-xs">
                {question.category}
              </span>
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}
