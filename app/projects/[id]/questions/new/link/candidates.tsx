import type { SimilarQuestion } from "@/lib/similar-questions";

// 질문 칸 아래에 나오는 비슷한 예전 질문 후보예요.
// undefined = 아직 찾지 않음, null = 찾기 실패
export function Candidates({
  questions,
  onSelect,
}: {
  questions: SimilarQuestion[] | null | undefined;
  onSelect: (question: SimilarQuestion) => void;
}) {
  if (questions === undefined) return null;
  if (questions === null) {
    return (
      <p className="text-sm text-red-600" role="alert">
        비슷한 질문을 찾지 못했어요. 새 질문으로는 저장할 수 있어요.
      </p>
    );
  }
  if (questions.length === 0) {
    return <p className="text-sm">비슷한 예전 질문이 없어요.</p>;
  }

  return (
    <div className="rounded border p-3">
      <p className="text-sm">
        같은 질문이 있으면 골라 주세요. 없으면 그대로 적으면 돼요.
      </p>
      <ul className="mt-2 flex flex-col gap-2">
        {questions.map((question) => (
          <li key={question.id}>
            <button
              type="button"
              onClick={() => onSelect(question)}
              className="w-full rounded border px-3 py-2 text-left text-sm break-words"
            >
              {question.text} · {question.sourceCount}회
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
