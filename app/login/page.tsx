import { Suspense } from "react";
import { LoginForm } from "./login-form";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="mx-auto w-full max-w-sm p-6">
      <h1 className="mb-4 text-xl font-semibold">로그인</h1>
      <p className="mb-4 text-sm">
        이메일로 받은 링크를 누르면 로그인돼요. 비밀번호는 없어요.
      </p>
      <Suspense fallback={<p className="text-sm">불러오는 중…</p>}>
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
