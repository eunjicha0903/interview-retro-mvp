import Link from "next/link";
import { Suspense } from "react";
import { BackLink } from "@/components/back-link";
import { Count } from "@/components/count";
import { EmptyCard, LoadingCard } from "@/components/state-card";
import { card, linkCard, page } from "@/components/styles";
import { getMyQuestion } from "@/lib/question-detail";
import { toPlace } from "@/lib/source-label";
import { BestAnswer } from "./best-answer";
import { QuestionEditor } from "./edit/question-editor";

type Props = PageProps<"/questions/[id]">;

// S10. 질문 하나를 자세히 보고, 적합한 답변을 고치는 화면이에요.
export default function QuestionPage(props: Props) {
  return (
    <main className={page}>
      <Suspense
        fallback={
          <div className="flex flex-col gap-5">
            <BackLink />
            <LoadingCard />
          </div>
        }
      >
        <QuestionArea {...props} />
      </Suspense>
    </main>
  );
}

async function QuestionArea({ params, searchParams }: Props) {
  const { id } = await params;

  const question = await getMyQuestion(id);
  if (!question) {
    return (
      <div className="flex flex-col gap-5">
        <BackLink />
        <EmptyCard
          title="질문을 찾을 수 없어요"
          action={{ href: "/", label: "처음으로" }}
        />
      </div>
    );
  }

  // 프로젝트의 질문 목록에서 들어왔으면 뒤로 가기가 그 프로젝트로 가요.
  const { project: projectId } = await searchParams;
  const from = question.sources.find(
    (source) => source.projectId === projectId,
  );

  return (
    <QuestionEditor
      key={question.id}
      question={question}
      back={
        from && {
          href: `/projects/${from.projectId}`,
          label: `${from.projectName} 프로젝트로 돌아가기`,
        }
      }
    >
      <BestAnswer questionId={question.id} answer={question.bestAnswer}>
        <section className="flex flex-col gap-3">
          <h2 className="font-bold">내가 한 답변</h2>
          <p className={`${card} break-words whitespace-pre-wrap`}>
            {question.myAnswer ?? (
              <span className="text-sub">아직 적지 않았어요.</span>
            )}
          </p>
        </section>
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-bold">받은 곳</h2>
            <Count value={question.sources.length} unit="회" />
          </div>
          <ul className="flex flex-col gap-3">
            {question.sources.map((source) => (
              <li key={source.id}>
                <Link
                  href={`/projects/${source.projectId}`}
                  className={`${linkCard} break-words`}
                >
                  {toPlace(source, " · ")}
                  {source.roundNote && ` (${source.roundNote})`}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </BestAnswer>
    </QuestionEditor>
  );
}
