"use server";

import { headers } from "next/headers";
import { createClient } from "@supabase/supabase-js";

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

  // 링크를 다른 브라우저나 휴대폰에서 열어도 로그인되게 implicit 방식으로 보내요.
  // (@supabase/ssr의 기본값인 pkce는 메일을 요청한 브라우저에서만 링크가 열려요.)
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: {
        flowType: "implicit",
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );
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
