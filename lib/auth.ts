import "server-only";
import type { AuthError } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { LOGIN_EXPIRED } from "@/lib/messages";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  email: string;
};

// 로그인이 풀린 게 아니라, 로그인 확인 서버에 문제가 있는 경우예요.
function isServerProblem(error: AuthError | null): boolean {
  if (!error) return false;
  return (
    error.name === "AuthRetryableFetchError" ||
    error.status === 429 ||
    (error.status ?? 0) >= 500
  );
}

// 지금 로그인한 사람을 확인해요. 아무도 없으면 /login으로 보내요.
// 데이터를 읽거나 바꾸는 모든 곳에서 이 함수를 먼저 불러요 (decisions.md D1).
export async function getCurrentUser(): Promise<CurrentUser> {
  // 로그인 확인은 미리 그려 두지 않고, 실제 접속이 왔을 때만 해요.
  await connection();

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  // 확인 서버 문제면 로그인 화면으로 보내지 않고 오류 화면(app/error.tsx)을 보여 줘요.
  if (isServerProblem(error)) {
    throw new Error(`로그인을 확인하지 못했어요: ${error?.status}`);
  }
  if (error || !data.user) {
    // 쿠키는 남아 있는데 로그인이 무효일 수 있어요. 이 표시가 있어야
    // proxy.ts가 첫 화면으로 되돌려 보내지 않아요.
    redirect("/login?error=expired");
  }

  return { id: data.user.id, email: data.user.email ?? "" };
}

// 저장하기 전에 로그인을 확인해요. 문제가 있으면 보여 줄 문구를, 없으면 undefined를 돌려줘요.
// 다른 화면으로 보내지 않아서 적던 글이 사라지지 않아요.
export async function checkLogin(): Promise<string | undefined> {
  // 쿠키를 바꾸면 화면이 새로 그려져 적던 글이 사라져서, 읽기만 해요.
  const supabase = await createClient({ readOnly: true });
  const { data, error } = await supabase.auth.getUser();

  if (isServerProblem(error)) {
    return "저장하지 못했어요. 잠시 뒤에 다시 시도해 주세요.";
  }
  return error || !data.user ? LOGIN_EXPIRED : undefined;
}
