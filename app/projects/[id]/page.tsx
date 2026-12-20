import Link from "next/link";
import { Suspense } from "react";
import { BackLink } from "@/components/back-link";
import { Count } from "@/components/count";
import { EmptyCard, ErrorCard, LoadingCard } from "@/components/state-card";
import { mainButton, page } from "@/components/styles";
import { toCategory } from "@/lib/categories";
import { getMyProject } from "@/lib/projects";
import { getMyQuestions } from "@/lib/questions";
import { ProjectQuestions } from "./project-questions";

type Props = PageProps<"/projects/[id]">;

export default function ProjectPage(props: Props) {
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
        <ProjectArea {...props} />
      </Suspense>
    </main>
  );
}

async function ProjectArea({ params, searchParams }: Props) {
  const { id } = await params;

  const project = await getMyProject(id);
  if (!project) {
    return (
      <div className="flex flex-col gap-5">
        <BackLink />
        <EmptyCard
          title="프로젝트를 찾을 수 없어요"
          action={{ href: "/", label: "처음으로" }}
        />
      </div>
    );
  }

  // 전체 개수도 보여 주려고 모두 불러온 다음, 고른 카테고리만 골라내요.
  const category = toCategory((await searchParams).category);
  const questions = await getMyQuestions({
    projectId: project.id,
    category: null,
  });
  const writeHref = `/projects/${project.id}/questions/new`;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex min-h-13 items-center gap-2">
        <BackLink />
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold break-words">{project.name}</h1>
          {questions && <Count label="질문" value={questions.length} />}
        </div>
        {questions?.length !== 0 && (
          <Link href={writeHref} className={`${mainButton} shrink-0`}>
            질문 적기
          </Link>
        )}
      </header>
      {!questions ? (
        <ErrorCard text="질문을 불러오지 못했어요. 잠시 뒤에 새로고침해 주세요." />
      ) : questions.length === 0 ? (
        <EmptyCard
          title="아직 적은 질문이 없어요"
          description="기억나는 질문 하나부터 적어 보세요"
          action={{ href: writeHref, label: "첫 질문 적기" }}
        />
      ) : (
        <ProjectQuestions
          pathname={`/projects/${project.id}`}
          questions={questions.filter(
            (question) => !category || question.category === category,
          )}
          category={category}
        />
      )}
    </div>
  );
}
