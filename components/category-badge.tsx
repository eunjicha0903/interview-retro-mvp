// S3. 질문 목록에 붙는 카테고리 표시예요. 고르지 않았으면 아무것도 안 보여요.
export function CategoryBadge({ category }: { category: string | null }) {
  if (!category) return null;

  return (
    <span className="ml-2 rounded border px-2 py-0.5 text-xs">{category}</span>
  );
}
