import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/auth/actions";
import { CategoryFilter } from "@/components/category-filter";
import { QuestionList } from "@/components/question-list";
import { getCurrentUser } from "@/lib/auth";
import { toCategory } from "@/lib/categories";
import { getMyProjects } from "@/lib/projects";
import { getMyQuestions } from "@/lib/questions";

type Props = PageProps<"/">;

export default function Home({ searchParams }: Props) {
  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <h1 className="mb-4 text-xl font-semibold">면접 회고 질문 찾기</h1>
      {/* 로그인 정보는 요청 때마다 읽어야 해서 불러오는 중 경계 안에 둬요 */}
      <Suspense fallback={<p className="text-sm">불러오는 중…</p>}>
        <UserArea />
      </Suspense>

      <div className="mt-6 mb-3 flex items-center justify-between">
        <h2 className="font-semibold">내 프로젝트</h2>
        <Link
          href="/projects/new"
          className="rounded bg-black px-3 py-2 text-sm text-white"
        >
          프로젝트 만들기
        </Link>
      </div>
      <Suspense fallback={<p className="text-sm">불러오는 중…</p>}>
        <ProjectList />
      </Suspense>

      <h2 className="mt-6 mb-3 font-semibold">모든 질문</h2>
      <Suspense fallback={<p className="text-sm">불러오는 중…</p>}>
        <AllQuestions searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function UserArea() {
  const user = await getCurrentUser();

  return (
    <div className="flex items-center justify-between gap-3 rounded border p-3">
      <p className="min-w-0 text-sm break-words">
        <span className="font-semibold">{user.email}</span>로 로그인했어요.
      </p>
      <form action={signOut} className="shrink-0">
        <button type="submit" className="rounded border px-3 py-1 text-sm">
          로그아웃
        </button>
      </form>
    </div>
  );
}

async function ProjectList() {
  const projects = await getMyProjects();

  if (!projects) {
    return (
      <p className="text-sm text-red-600" role="alert">
        프로젝트를 불러오지 못했어요. 잠시 뒤에 새로고침해 주세요.
      </p>
    );
  }
  if (projects.length === 0) {
    return (
      <p className="text-sm">
        아직 프로젝트가 없어요. 지원한 회사로 프로젝트를 먼저 만들어 주세요.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {projects.map((project) => (
        <li key={project.id}>
          <Link
            href={`/projects/${project.id}`}
            className="flex items-center justify-between gap-3 rounded border p-3"
          >
            <span className="min-w-0 font-semibold break-words">
              {project.name}
            </span>
            <span className="shrink-0 text-sm">
              질문 {project.questionCount}개
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function AllQuestions({ searchParams }: Pick<Props, "searchParams">) {
  const category = toCategory((await searchParams).category);
  const questions = await getMyQuestions({ category });

  return (
    <>
      <CategoryFilter pathname="/" selected={category} />
      <QuestionList questions={questions} category={category} showProject />
    </>
  );
}
