import Link from "next/link";
import { CategoryBadge } from "@/components/category-badge";
import type { QuestionListItem } from "@/lib/questions";
import { toSourceLabel } from "@/lib/source-label";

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
        <li key={question.id}>
          {/* S10. 누르면 질문 상세가 열려요. */}
          <Link
            href={`/questions/${question.id}`}
            className="block rounded border p-3"
          >
            <p className="font-semibold break-words whitespace-pre-wrap">
              {question.text}
            </p>
            <p className="mt-1 text-sm break-words">
              {showProject
                ? toSourceLabel(question.sources)
                : question.sources.map((source) => `${source.round}차`).join(", ")}
              <CategoryBadge category={question.category} />
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
