// 숫자와 단위는 같은 크기이고 숫자만 굵게 써요. 예: 질문 12개
export function Count({
  label,
  value,
  unit = "개",
}: {
  label?: string;
  value: number;
  unit?: string;
}) {
  return (
    <span className="shrink-0 text-sm text-sub">
      {label && `${label} `}
      <span className="font-semibold text-foreground">{value}</span>
      {unit}
    </span>
  );
}
