"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export type LoginState =
  | { status: "idle" }
  | { status: "sent"; email: string }
  | { status: "error"; message: string; email: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 이메일로 로그인 링크를 보내요. 비밀번호는 없어요 (decisions.md D1).
export async function sendLoginLink(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();

  if (!EMAIL_PATTERN.test(email)) {
    return { status: "error", message: "이메일 형식을 확인해 주세요.", email };
  }

  // 링크를 누르면 돌아올 주소: 지금 접속한 사이트 주소 + /auth/callback
  const origin = (await headers()).get("origin") ?? "";

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });

  if (error) {
    const message =
      error.status === 429
        ? "메일을 너무 자주 보냈어요. 잠시 뒤에 다시 시도해 주세요."
        : "메일을 보내지 못했어요. 잠시 뒤에 다시 시도해 주세요.";
    return { status: "error", message, email };
  }

  return { status: "sent", email };
}
