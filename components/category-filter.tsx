import Link from "next/link";
import { CATEGORIES, type Category } from "@/lib/categories";

// S8. 목록 위의 거르기 버튼이에요. 누르면 주소에 ?category=가 붙어요.
export function CategoryFilter({
  pathname,
  selected,
}: {
  pathname: string;
  selected: Category | null;
}) {
  return (
    <nav aria-label="카테고리" className="mb-3 flex flex-wrap gap-2">
      {[null, ...CATEGORIES].map((category) => (
        <Link
          key={category ?? "전체"}
          href={category ? { pathname, query: { category } } : pathname}
          aria-current={category === selected ? "page" : undefined}
          className={`rounded border px-3 py-1 text-sm ${
            category === selected ? "bg-black text-white" : ""
          }`}
        >
          {category ?? "전체"}
        </Link>
      ))}
    </nav>
  );
}
