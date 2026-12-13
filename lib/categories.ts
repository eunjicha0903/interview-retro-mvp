// 정해진 카테고리 목록이에요 (decisions.md D5). DB의 확인 규칙과 똑같아야 해요.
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
