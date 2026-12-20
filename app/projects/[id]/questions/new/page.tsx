import { Suspense } from "react";
import { BackLink } from "@/components/back-link";
import { EmptyCard, LoadingCard } from "@/components/state-card";
import { page } from "@/components/styles";
import { getMyProject } from "@/lib/projects";
import { LinkableQuestionForm } from "./link/linkable-question-form";

type Props = PageProps<"/projects/[id]/questions/new">;

export default function NewQuestionPage(props: Props) {
  return (
    <main className={page}>
      <Suspense
        fallback={
          <>
            <h1 className="flex min-h-11 items-center text-xl font-bold">
              질문 적기
            </h1>
            <LoadingCard />
          </>
        }
      >
        <FormArea {...props} />
      </Suspense>
    </main>
  );
}

async function FormArea({ params }: Props) {
  const project = await getMyProject((await params).id);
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

  return (
    <>
      <header className="flex items-center gap-2">
        <BackLink
          href={`/projects/${project.id}`}
          label={`${project.name} 프로젝트로 돌아가기`}
        />
        <div className="min-w-0">
          <h1 className="text-xl font-bold">질문 적기</h1>
          <p className="text-sm break-words text-sub">{project.name}</p>
        </div>
      </header>
      <LinkableQuestionForm key={project.id} projectId={project.id} />
    </>
  );
}
