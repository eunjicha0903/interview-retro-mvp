"use server";

import { redirect, RedirectType } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// 링크에 담겨 온 로그인 정보를 Supabase에 확인받고, 맞으면 쿠키로 저장해요.
export async function completeLogin(accessToken: string, refreshToken: string) {
  const supabase = await createClient();
  const { error } = await supabase.auth.setSession({
    access_token: String(accessToken),
    refresh_token: String(refreshToken),
  });

  redirect(error ? "/login?error=link" : "/", RedirectType.replace);
}
