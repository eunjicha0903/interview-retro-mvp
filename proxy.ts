import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// 로그인하지 않아도 들어갈 수 있는 주소
const PUBLIC_PATHS = ["/login", "/auth/callback"];
// 소개 화면 파일의 자리예요. 사람들에게는 항상 / 주소로만 보여요.
const LANDING_PATH = "/landing";

// 모든 요청 앞에서 실행돼요.
// 1) Supabase 로그인 상태(쿠키)를 새로 고치고
// 2) 로그인 안 한 사람은 /에서 소개 화면을 보고, 다른 화면에서는 /login으로 가요.
//    로그인한 사람이 /login에 오면 /로 보내요.
// 진짜 권한 확인은 데이터 가까운 곳(lib/auth.ts, DB의 RLS)에서 한 번 더 해요.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  // 응답을 만들기 전에 꼭 먼저 불러야 로그인 상태가 새로 고쳐져요.
  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = Boolean(data?.claims?.sub);

  const path = request.nextUrl.pathname;
  const isPublic = PUBLIC_PATHS.some(
    (p) => path === p || path.startsWith(`${p}/`),
  );

  // 저장 같은 서버 액션은 보내지 않고 통과시켜요. 액션이 스스로 로그인을 확인하고,
  // 적던 글을 지우지 않은 채 안내를 보여 줘요 (lib/auth.ts의 checkLogin).
  const isAction =
    request.method === "POST" && request.headers.has("next-action");

  // 소개 화면은 / 주소 하나로만 열어요.
  if (path === LANDING_PATH) {
    return redirectKeepingCookies(request, response, "/");
  }
  if (!isLoggedIn && path === "/" && !isAction) {
    const url = request.nextUrl.clone();
    url.pathname = LANDING_PATH;
    return keepCookies(response, NextResponse.rewrite(url, { request }));
  }

  if (!isLoggedIn && !isPublic && !isAction) {
    return redirectKeepingCookies(request, response, "/login");
  }
  // error=expired는 쿠키는 있지만 로그인이 무효라는 표시예요. 되돌려 보내면 끝없이 돌아요.
  const isExpired = request.nextUrl.searchParams.get("error") === "expired";
  if (isLoggedIn && path === "/login" && !isExpired) {
    return redirectKeepingCookies(request, response, "/");
  }

  return response;
}

// 새로 고친 로그인 쿠키를 잃지 않도록 옮겨 담아서 다른 주소로 보내요.
function redirectKeepingCookies(
  request: NextRequest,
  from: NextResponse,
  to: string,
) {
  const url = request.nextUrl.clone();
  url.pathname = to;
  url.search = "";
  return keepCookies(from, NextResponse.redirect(url));
}

function keepCookies(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach((cookie) => to.cookies.set(cookie));
  return to;
}

export const config = {
  // 이미지, 정적 파일 등은 건너뛰어요.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
