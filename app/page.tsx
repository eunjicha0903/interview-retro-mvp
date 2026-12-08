import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { signOut } from "@/app/auth/actions";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <h1 className="mb-4 text-xl font-semibold">면접 회고 질문 찾기</h1>
      {/* 로그인 정보는 요청 때마다 읽어야 해서 불러오는 중 경계 안에 둬요 */}
      <Suspense fallback={<p className="text-sm">불러오는 중…</p>}>
        <UserArea />
      </Suspense>
    </main>
  );
}

async function UserArea() {
  const user = await getCurrentUser();

  return (
    <div className="flex items-center justify-between rounded border p-3">
      <p className="text-sm">
        <span className="font-semibold">{user.email}</span>로 로그인했어요.
      </p>
      <form action={signOut}>
        <button type="submit" className="rounded border px-3 py-1 text-sm">
          로그아웃
        </button>
      </form>
    </div>
  );
}
