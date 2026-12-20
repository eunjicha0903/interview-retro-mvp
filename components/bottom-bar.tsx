import type { ReactNode } from "react";
import { FieldError } from "@/components/field";

// 화면 아래에 고정되는 버튼 자리예요. data-bottom-bar가 있으면 토스트가 이 위에 떠요.
// 저장하지 못한 이유(error)는 버튼에 가리지 않게 버튼 바로 위에 함께 고정해요.
export function BottomBar({
  error,
  children,
}: {
  error?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-bottom-bar
      className="sticky bottom-0 z-10 -mx-5 mt-auto flex flex-col gap-3 bg-background px-5 pt-3 pb-5"
    >
      <FieldError>{error}</FieldError>
      <div className="flex items-stretch gap-2">{children}</div>
    </div>
  );
}
