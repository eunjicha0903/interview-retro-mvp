import { FinishLogin } from "./finish-login";

// 메일의 로그인 링크를 누르면 도착하는 화면이에요.
export default function AuthCallbackPage() {
  return (
    <main className="mx-auto w-full max-w-sm p-6">
      <p className="text-sm" role="status">
        로그인하는 중이에요…
      </p>
      <FinishLogin />
    </main>
  );
}
