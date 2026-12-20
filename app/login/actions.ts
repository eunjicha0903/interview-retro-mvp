"use server";

import { headers } from "next/headers";
import { createClient, type AuthError } from "@supabase/supabase-js";

export type LoginState =
  | { status: "idle" }
  | { status: "sent"; email: string }
  | { status: "error"; message: string; email: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 메일을 못 보낸 이유에 따라 얼마나 기다려야 하는지 알려 줘요.
function toMessage(error: AuthError): string {
  // 같은 이메일로는 60초에 한 번만 보낼 수 있어요. 남은 초가 오류 문구에 들어 있어요.
  const seconds = error.message.match(/after (\d+) seconds?/)?.[1];
  if (seconds) {
    return `방금 메일을 보냈어요. ${seconds}초 뒤에 다시 시도해 주세요.`;
  }

  // Supabase 기본 메일은 모든 사용자를 합쳐 1시간에 2통까지만 보내요.
  if (error.code === "over_email_send_rate_limit") {
    return "지금은 메일을 더 보낼 수 없어요. 이미 받은 메일이 있으면 가장 최근 링크를 눌러 보고, 안 되면 1시간 뒤에 다시 시도해 주세요.";
  }

  if (error.status === 429) {
    return "요청이 너무 많았어요. 5분 뒤에 다시 시도해 주세요.";
  }

  // Supabase 기본 메일은 프로젝트 팀원의 이메일로만 보내요.
  if (error.code === "email_address_not_authorized") {
    return "아직 이 이메일로는 로그인 메일을 보낼 수 없어요.";
  }

  return "메일을 보내지 못했어요. 잠시 뒤에 다시 시도해 주세요.";
}

// 이메일로 로그인 링크를 보내요. 비밀번호는 없어요 (decisions.md D1).
export async function sendLoginLink(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();

  if (!email) {
    return { status: "error", message: "꼭 적어야 해요.", email };
  }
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
    return { status: "error", message: toMessage(error), email };
  }

  return { status: "sent", email };
}
