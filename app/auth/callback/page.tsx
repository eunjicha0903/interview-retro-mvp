import { LoadingCard } from "@/components/state-card";
import { page } from "@/components/styles";
import { FinishLogin } from "./finish-login";

// 메일의 로그인 링크를 누르면 도착하는 화면이에요.
export default function AuthCallbackPage() {
  return (
    <main className={page}>
      <LoadingCard text="로그인하는 중이에요…" />
      <FinishLogin />
    </main>
  );
}
