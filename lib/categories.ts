// S3. 정해진 카테고리 목록이에요 (decisions.md D5). DB의 확인 규칙과 똑같아야 해요.
export const CATEGORIES = [
  "직무",
  "인성",
  "경험",
  "회사·지원동기",
  "기타",
] as const;

export type Category = (typeof CATEGORIES)[number];

// 목록에 있는 값이면 카테고리로, 아니면 null로 바꿔요.
export function toCategory(value: unknown): Category | null {
  return CATEGORIES.find((category) => category === value) ?? null;
}

// 질문을 저장하기 전에 카테고리를 확인해요. 고르지 않은 것은 괜찮아요.
export function checkCategory(input: string): {
  value: Category | null;
  error?: string;
} {
  const value = toCategory(input);
  if (input && !value) {
    return { value, error: "목록에 있는 카테고리를 골라 주세요." };
  }
  return { value };
}
