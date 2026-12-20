// S3. 목록의 카드 안에 붙는 카테고리 표시예요. 고르지 않았으면 아무것도 안 보여요.
export function CategoryBadge({ category }: { category: string | null }) {
  if (!category) return null;

  return (
    <span className="inline-block rounded-badge bg-background px-2 text-sm leading-6">
      {category}
    </span>
  );
}
