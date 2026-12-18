"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// 로그아웃하고 로그인 화면으로 보내요.
// 이 기기에서만 로그아웃해요. 다른 기기(휴대폰, PC)의 로그인은 그대로 둬요.
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
