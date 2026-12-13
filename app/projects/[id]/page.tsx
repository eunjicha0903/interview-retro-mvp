import Link from "next/link";
import { Suspense } from "react";
import { CategoryFilter } from "@/components/category-filter";
import { QuestionList } from "@/components/question-list";
import { toCategory } from "@/lib/categories";
import { getMyProject } from "@/lib/projects";
import { getMyQuestions } from "@/lib/questions";

type Props = PageProps<"/projects/[id]">;

export default function ProjectPage(props: Props) {
  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <Link href="/" className="text-sm underline">
        처음으로
      </Link>
      <Suspense fallback={<p className="my-4 text-sm">불러오는 중…</p>}>
        <ProjectArea {...props} />
      </Suspense>
    </main>
  );
}

async function ProjectArea({ params, searchParams }: Props) {
  const { id } = await params;
  const category = toCategory((await searchParams).category);

  const project = await getMyProject(id);
  if (!project) return <p className="my-4">프로젝트를 찾을 수 없어요.</p>;

  const questions = await getMyQuestions({ projectId: project.id, category });

  return (
    <>
      <div className="my-4 flex items-center justify-between gap-3">
        <h1 className="min-w-0 text-xl font-semibold break-words">
          {project.name}
        </h1>
        <Link
          href={`/projects/${project.id}/questions/new`}
          className="shrink-0 rounded bg-black px-3 py-2 text-sm text-white"
        >
          질문 적기
        </Link>
      </div>
      <CategoryFilter pathname={`/projects/${project.id}`} selected={category} />
      <QuestionList
        questions={questions}
        category={category}
        showProject={false}
      />
    </>
  );
}
