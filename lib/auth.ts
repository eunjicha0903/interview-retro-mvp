import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  email: string;
};

// 지금 로그인한 사람을 확인해요. 아무도 없으면 /login으로 보내요.
// 데이터를 읽거나 바꾸는 모든 곳에서 이 함수를 먼저 불러요 (decisions.md D1).
export async function getCurrentUser(): Promise<CurrentUser> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect("/login");
  }

  return { id: data.user.id, email: data.user.email ?? "" };
}
