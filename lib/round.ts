// S15. 차수는 선택이에요. 비워 두면 null, 적었으면 1~99 숫자인지 확인해요 (D4).
export function checkRound(input: string): {
  value: number | null;
  error?: string;
} {
  if (!input) return { value: null };
  if (!/^[1-9]\d?$/.test(input)) {
    return { value: null, error: "1, 2, 3처럼 숫자로 적어 주세요." };
  }
  return { value: Number(input) };
}
