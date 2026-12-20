"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SAVED_COOKIE } from "@/lib/saved-cookie";

const EVENT = "app-toast";

// 잘 된 일을 아래에 잠깐 알려요. 오류는 사라지면 안 되므로 토스트로 알리지 않아요.
export function showToast(text: string) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: text }));
}

// 숨겨 둔 화면의 버튼은 빼고, 지금 보이는 고정 버튼이 있는지 봐요.
function hasBottomBar() {
  return [...document.querySelectorAll("[data-bottom-bar]")].some(
    (bar) => bar.getClientRects().length > 0,
  );
}

export function Toaster() {
  const pathname = usePathname();
  const [toast, setToast] = useState<{ text: string; aboveBar: boolean } | null>(
    null,
  );

  useEffect(() => {
    const show = (event: Event) =>
      setToast({
        text: (event as CustomEvent<string>).detail,
        aboveBar: hasBottomBar(),
      });
    window.addEventListener(EVENT, show);
    return () => window.removeEventListener(EVENT, show);
  }, []);

  // 저장한 뒤 다른 화면으로 옮겨 왔으면, 서버가 남긴 표시를 보고 한 번만 알려요.
  useEffect(() => {
    if (!document.cookie.includes(`${SAVED_COOKIE}=1`)) return;
    document.cookie = `${SAVED_COOKIE}=; path=/; max-age=0`;
    showToast("질문을 저장했어요");
  }, [pathname]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div
      role="status"
      className={`pointer-events-none fixed inset-x-0 z-20 mx-auto w-full max-w-2xl px-5 ${
        toast?.aboveBar ? "bottom-21" : "bottom-5"
      }`}
    >
      {toast && (
        <p className="flex min-h-14 items-center rounded-control bg-selected px-5 py-3 font-semibold text-on-selected">
          {toast.text}
        </p>
      )}
    </div>
  );
}
