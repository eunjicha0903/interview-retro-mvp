import { Suspense } from "react";
import { LoadingCard } from "@/components/state-card";
import { page } from "@/components/styles";
import { LoginForm } from "./login-form";

// 주소의 ?error= 값에 따라 로그인 화면 위에 보여 줄 안내예요.
const NOTICES = new Map([
  [
    "link",
    "로그인 링크가 만료됐거나 올바르지 않아요. 이메일을 다시 보내 주세요.",
  ],
  ["expired", "로그인이 풀렸어요. 이메일로 다시 로그인해 주세요."],
]);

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
  return (
    <LoginForm
      notice={typeof error === "string" ? NOTICES.get(error) : undefined}
    />
  );
}
