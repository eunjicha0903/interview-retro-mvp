"use client";

import { useEffect } from "react";
import { BackLink } from "@/components/back-link";
import { ErrorCard } from "@/components/state-card";
import { mainButton, page } from "@/components/styles";

// 화면을 불러오다 실패했을 때 어느 화면에서나 나오는 오류 화면이에요.
export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className={page}>
      <div className="flex flex-col gap-5">
        <BackLink />
        <ErrorCard text="화면을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요." />
        <button type="button" onClick={() => retry()} className={mainButton}>
          다시 시도
        </button>
      </div>
    </main>
  );
}
