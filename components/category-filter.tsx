import Link from "next/link";
import { chip, chipSelected } from "@/components/styles";
import { CATEGORIES, type Category } from "@/lib/categories";

// S8. 목록 위의 거르기 칩이에요. 누르면 주소에 ?category=가 붙어요.
export function CategoryFilter({
  pathname,
  selected,
}: {
  pathname: string;
  selected: Category | null;
}) {
  return (
    <nav aria-label="카테고리" className="flex flex-wrap gap-2">
      {[null, ...CATEGORIES].map((category) => (
        <Link
          key={category ?? "전체"}
          href={category ? { pathname, query: { category } } : pathname}
          aria-current={category === selected ? "page" : undefined}
          className={`${chip} px-3 ${
            category === selected ? chipSelected : "bg-card"
          }`}
        >
          {category ?? "전체"}
        </Link>
      ))}
    </nav>
  );
}
