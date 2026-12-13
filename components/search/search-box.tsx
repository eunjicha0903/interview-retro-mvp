import Form from "next/form";
import { Suspense } from "react";
import { TrackSearch } from "@/components/events/track";
import { readQuery, type SearchParams } from "./search-query";

// S6. 첫 화면 맨 위 검색창이에요. 찾기를 누르면 주소가 /?q=검색어로 바뀌어요.
export function SearchBox({ searchParams }: { searchParams: SearchParams }) {
  return (
    <TrackSearch>
      <Suspense fallback={<SearchForm query="" />}>
        <CurrentSearchForm searchParams={searchParams} />
      </Suspense>
    </TrackSearch>
  );
}

async function CurrentSearchForm({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return <SearchForm query={await readQuery(searchParams)} />;
}

function SearchForm({ query }: { query: string }) {
  return (
    <Form action="/" role="search" className="mb-4 flex gap-2">
      {/* key가 바뀌면 새로 그려서, 칸의 글자가 늘 지금 검색어와 같아요. */}
      <input
        key={query}
        type="search"
        name="q"
        aria-label="질문 찾기"
        placeholder="기억나는 단어로 찾기 (예: 프로젝트 어려웠)"
        maxLength={200}
        defaultValue={query}
        className="min-w-0 flex-1 rounded border px-3 py-2"
      />
      <button
        type="submit"
        className="shrink-0 rounded bg-black px-4 py-2 text-white"
      >
        찾기
      </button>
    </Form>
  );
}
