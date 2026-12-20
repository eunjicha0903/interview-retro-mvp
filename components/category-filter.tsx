"use client";

import { ListLink, useSelectedHref } from "@/components/list-pending";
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
  const toHref = (category: Category | null) =>
    category ? `${pathname}?${new URLSearchParams({ category })}` : pathname;
  const selectedHref = useSelectedHref(toHref(selected));

  return (
    <nav aria-label="카테고리" className="flex flex-wrap gap-2">
      {[null, ...CATEGORIES].map((category) => {
        const href = toHref(category);
        const isSelected = href === selectedHref;
        return (
          <ListLink
            key={category ?? "전체"}
            area="category"
            href={href}
            aria-current={isSelected ? "page" : undefined}
            className={`${chip} px-3 ${isSelected ? chipSelected : "bg-card"}`}
          >
            {category ?? "전체"}
          </ListLink>
        );
      })}
    </nav>
  );
}
