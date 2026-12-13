"use client";

import { startTransition, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { completeLogin } from "./actions";

// 로그인 정보는 주소의 # 뒤에 담겨 와요. # 뒤는 서버로 전달되지 않아서
// 브라우저에서 읽은 다음 서버 액션으로 넘겨요.
export function FinishLogin() {
  const router = useRouter();
  const started = useRef(false);

  useEffect(() => {
    // 개발 모드에서는 effect가 두 번 실행돼서, 한 번만 처리하게 막아요.
    if (started.current) return;
    started.current = true;

    const params = new URLSearchParams(window.location.hash.slice(1));
    const accessToken = params.get("access_token");
    const refreshToken = params.get("refresh_token");

    // 로그인 정보가 주소창과 방문 기록에 남지 않게 바로 지워요.
    window.history.replaceState(null, "", window.location.pathname);

    if (!accessToken || !refreshToken) {
      router.replace("/login?error=link");
      return;
    }

    startTransition(() => completeLogin(accessToken, refreshToken));
  }, [router]);

  return null;
}
