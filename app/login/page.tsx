import { Suspense } from "react";
import { LoadingCard } from "@/components/state-card";
import { page } from "@/components/styles";
import { LoginForm } from "./login-form";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className={page}>
      <header>
        <p className="text-sm text-sub">면접 회고 질문 찾기</p>
        <h1 className="mt-2 text-xl font-bold">로그인</h1>
        <p className="mt-2 text-sm text-sub">
          이메일로 받은 링크를 누르면 로그인돼요. 비밀번호는 없어요.
        </p>
      </header>
      <Suspense fallback={<LoadingCard />}>
        <LoginArea searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function LoginArea({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const { error } = await searchParams;
  return <LoginForm linkError={error === "link"} />;
}
