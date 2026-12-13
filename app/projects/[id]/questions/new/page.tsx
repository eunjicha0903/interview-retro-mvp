import Link from "next/link";
import { Suspense } from "react";
import { getMyProject } from "@/lib/projects";
import { LinkableQuestionForm } from "./link/linkable-question-form";

type Props = PageProps<"/projects/[id]/questions/new">;

export default function NewQuestionPage(props: Props) {
  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <Suspense fallback={<p className="text-sm">불러오는 중…</p>}>
        <FormArea {...props} />
      </Suspense>
    </main>
  );
}

async function FormArea({ params }: Props) {
  const project = await getMyProject((await params).id);
  if (!project) {
    return (
      <>
        <Link href="/" className="text-sm underline">
          처음으로
        </Link>
        <p className="my-4">프로젝트를 찾을 수 없어요.</p>
      </>
    );
  }

  return (
    <>
      <Link
        href={`/projects/${project.id}`}
        className="text-sm break-words underline"
      >
        {project.name}
      </Link>
      <h1 className="my-4 text-xl font-semibold">질문 적기</h1>
      <LinkableQuestionForm key={project.id} projectId={project.id} />
    </>
  );
}
