"use client";

import Form from "next/form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createContext,
  use,
  useState,
  useTransition,
  type ComponentProps,
  type ReactNode,
} from "react";
import { LoadingCard } from "@/components/state-card";

// 검색하거나 카테고리를 바꾸는 동안 목록 자리에 "불러오는 중…"을 보여 줘요.
// search = 검색 결과 자리 전체, category = 카테고리 칩 아래 목록
type Area = "search" | "category";

const ListPending = createContext<{
  pending: { area: Area; href: string } | null;
  go: (area: Area, href: string) => void;
}>({ pending: null, go: () => {} });

export function ListPendingProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [target, setTarget] = useState<{ area: Area; href: string } | null>(
    null,
  );

  function go(area: Area, href: string) {
    setTarget({ area, href });
    startTransition(() => router.push(href));
  }

  return (
    <ListPending value={{ pending: isPending ? target : null, go }}>
      {children}
    </ListPending>
  );
}

export function ListArea({
  area,
  children,
}: {
  area: Area;
  children: ReactNode;
}) {
  const { pending } = use(ListPending);
  return pending?.area === area ? <LoadingCard /> : children;
}

// 누르면 목록 자리가 바로 "불러오는 중…"으로 바뀌는 링크예요.
export function ListLink({
  area,
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & { area: Area; href: string }) {
  const { go } = use(ListPending);
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        event.preventDefault();
        go(area, href);
      }}
    />
  );
}

// 지금 고른 칩이에요. 기다리는 동안에는 방금 누른 칩을 고른 것으로 보여 줘요.
export function useSelectedHref(current: string): string {
  const { pending } = use(ListPending);
  return pending?.area === "category" ? pending.href : current;
}

export function ListSearchForm({ children }: { children: ReactNode }) {
  const { go } = use(ListPending);
  return (
    <Form
      action="/"
      role="search"
      className="relative"
      onSubmit={(event) => {
        event.preventDefault();
        const query = String(new FormData(event.currentTarget).get("q") ?? "");
        go("search", `/?${new URLSearchParams({ q: query })}`);
      }}
    >
      {children}
    </Form>
  );
}
