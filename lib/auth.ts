import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  email: string;
};

// 지금 로그인한 사람을 확인해요. 아무도 없으면 /login으로 보내요.
// 데이터를 읽거나 바꾸는 모든 곳에서 이 함수를 먼저 불러요 (decisions.md D1).
export async function getCurrentUser(): Promise<CurrentUser> {
  // 로그인 확인은 미리 그려 두지 않고, 실제 접속이 왔을 때만 해요.
  await connection();

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect("/login");
  }

  return { id: data.user.id, email: data.user.email ?? "" };
}
