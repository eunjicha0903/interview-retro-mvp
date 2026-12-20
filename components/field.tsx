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
    <label
      data-invalid={error ? true : undefined}
      className="group flex flex-col gap-2"
    >
      <FieldLabel required={required}>{label}</FieldLabel>
      {children}
      <FieldError>{error}</FieldError>
    </label>
  );
}

export function FieldLabel({
  required = false,
  children,
}: {
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <span className="font-semibold">
      {children}
      {required && (
        <span className="ml-2 text-sm font-normal text-sub">필수</span>
      )}
    </span>
  );
}

export function FieldError({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <span className="text-sm text-error" role="alert">
      {children}
    </span>
  );
}
