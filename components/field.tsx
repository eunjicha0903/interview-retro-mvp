import type { ReactNode } from "react";

// 이름표, 입력 칸, 오류 문구를 한 묶음으로 보여 줘요.
export function Field({
  label,
  required = false,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm">
        {label} {required ? "(필수)" : "(선택)"}
      </span>
      {children}
      {error && (
        <span className="text-sm text-red-600" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}
