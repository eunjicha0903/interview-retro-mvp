import { Suspense } from "react";
import { signOut } from "@/app/auth/actions";
import { CategoryQuestions } from "@/components/category-questions";
import { ListArea, ListPendingProvider } from "@/components/list-pending";
import { ProjectMenu } from "@/components/project-menu";
import { SearchBox } from "@/components/search/search-box";
import { SearchResults } from "@/components/search/search-results";
import { EmptyCard, ErrorCard, LoadingCard } from "@/components/state-card";
import { page, subButton } from "@/components/styles";
import { getCurrentUser } from "@/lib/auth";
import { getMyProjects } from "@/lib/projects";

type Props = PageProps<"/">;

export default function Home({ searchParams }: Props) {
  return (
    <main className={page}>
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold">면접 회고 질문 찾기</h1>
          {/* 로그인 정보는 요청 때마다 읽어야 해서 불러오는 중 경계 안에 둬요 */}
          <p className="min-h-5 text-sm break-words text-sub">
            <Suspense>
              <UserEmail />
            </Suspense>
          </p>
        </div>
        <form action={signOut} className="shrink-0">
          <button type="submit" className={subButton}>
            로그아웃
          </button>
        </form>
      </header>

      <ListPendingProvider>
        <div className="flex flex-col gap-3">
          <SearchBox searchParams={searchParams} />
          <ListArea area="search">
            <Suspense fallback={<LoadingCard />}>
              <SearchResults searchParams={searchParams}>
                <MyQuestions searchParams={searchParams} />
              </SearchResults>
            </Suspense>
          </ListArea>
        </div>
      </ListPendingProvider>
    </main>
  );
}

async function UserEmail() {
  const user = await getCurrentUser();
  return user.email;
}

// 프로젝트 고르기와 모든 질문이에요. 프로젝트가 없으면 만들기부터 안내해요.
async function MyQuestions({ searchParams }: Pick<Props, "searchParams">) {
  const projects = await getMyProjects();

  if (projects?.length === 0) {
    return (
      <EmptyCard
        title="아직 프로젝트가 없어요"
        description="지원한 회사로 프로젝트를 먼저 만들어 주세요"
        action={{ href: "/projects/new", label: "프로젝트 만들기" }}
      />
    );
  }

  return (
    <>
      {projects ? (
        <ProjectMenu projects={projects} />
      ) : (
        <ErrorCard text="프로젝트를 불러오지 못했어요. 잠시 뒤에 새로고침해 주세요." />
      )}
      <Suspense fallback={<LoadingCard />}>
        <CategoryQuestions
          searchParams={searchParams}
          // 프로젝트가 하나뿐이면 첫 질문을 바로 적게 안내해요.
          onlyProjectId={projects?.length === 1 ? projects[0].id : undefined}
        />
      </Suspense>
    </>
  );
}
