import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// 서버(페이지, 서버 액션, 라우트)에서 Supabase에 접속할 때 쓰는 도우미예요.
// 주소와 키는 .env.local(배포에서는 Vercel 환경 변수)에서만 읽어요.
// 요청마다 새로 만들어야 해서 함수로 둬요.
// readOnly면 쿠키를 바꾸지 않고 읽기만 해요.
export async function createClient({ readOnly = false } = {}) {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          if (readOnly) return;
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // 페이지를 그리는 중에는 쿠키를 쓸 수 없어요.
            // 로그인 상태 새로 고침은 proxy.ts가 맡으므로 여기서는 무시해요.
          }
        },
      },
    },
  );
}
