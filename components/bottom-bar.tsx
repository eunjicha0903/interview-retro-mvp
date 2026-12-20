import type { ReactNode } from "react";

// 화면 아래에 고정되는 버튼 자리예요. data-bottom-bar가 있으면 토스트가 이 위에 떠요.
export function BottomBar({ children }: { children: ReactNode }) {
  return (
    <div
      data-bottom-bar
      className="sticky bottom-0 z-10 -mx-5 mt-auto flex items-stretch gap-2 bg-background px-5 pt-3 pb-5"
    >
      {children}
    </div>
  );
}
