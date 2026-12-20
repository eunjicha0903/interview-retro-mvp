import Link from "next/link";
import { CategoryBadge } from "@/components/category-badge";
import { linkCard } from "@/components/styles";
import type { QuestionListItem } from "@/lib/questions";
import { toSourceLabel } from "@/lib/source-label";

export function QuestionList({ questions }: { questions: QuestionListItem[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {questions.map((question) => (
        <li key={question.id}>
          {/* S10. 누르면 질문 상세가 열려요. */}
          <Link href={`/questions/${question.id}`} className={linkCard}>
            <p className="font-semibold break-words whitespace-pre-wrap">
              {question.text}
            </p>
            <p className="mt-2 text-sm break-words text-sub">
              {toSourceLabel(question.sources)}
            </p>
            {question.category && (
              <p className="mt-3">
                <CategoryBadge category={question.category} />
              </p>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
