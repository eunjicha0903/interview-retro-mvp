import Link from "next/link";
import { Suspense } from "react";
import { CategoryBadge } from "@/components/category-badge";
import { getMyQuestion } from "@/lib/question-detail";
import { BestAnswer } from "./best-answer";
import { QuestionEditor } from "./edit/question-editor";

type Props = PageProps<"/questions/[id]">;

// S10. 질문 하나를 자세히 보고, 적합한 답변을 고치는 화면이에요.
export default function QuestionPage({ params }: Props) {
  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <Link href="/" className="text-sm underline">
        처음으로
      </Link>
      <Suspense fallback={<p className="my-4 text-sm">불러오는 중…</p>}>
        <QuestionArea params={params} />
      </Suspense>
    </main>
  );
}

async function QuestionArea({ params }: Pick<Props, "params">) {
  const { id } = await params;

  const question = await getMyQuestion(id);
  if (!question) return <p className="my-4">질문을 찾을 수 없어요.</p>;

  return (
    <QuestionEditor key={question.id} question={question}>
      <div className="my-4 flex flex-col gap-6">
        <h1 className="text-xl font-semibold break-words whitespace-pre-wrap">
          {question.text}
          <CategoryBadge category={question.category} />
        </h1>
        <BestAnswer
          questionId={question.id}
          answer={question.bestAnswer}
        />
        <section>
          <h2 className="font-semibold">내가 한 답변</h2>
          <p className="mt-1 break-words whitespace-pre-wrap">
            {question.myAnswer ?? "아직 적지 않았어요."}
          </p>
        </section>
        <section>
          <h2 className="font-semibold">받은 곳 · {question.sources.length}회</h2>
          <ul className="mt-1 flex flex-col gap-1">
            {question.sources.map((source) => (
              <li key={source.id} className="break-words">
                <Link
                  href={`/projects/${source.projectId}`}
                  className="underline"
                >
                  {source.projectName}
                </Link>{" "}
                · {source.round}차
                {source.roundNote && ` (${source.roundNote})`}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </QuestionEditor>
  );
}
