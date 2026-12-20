import { Suspense } from "react";
import { TrackSearch } from "@/components/events/track";
import { Icon } from "@/components/icon";
import { ListSearchForm } from "@/components/list-pending";
import { focusRing } from "@/components/styles";
import { readQuery, type SearchParams } from "./search-query";

// S6. 첫 화면 맨 위 검색바예요. Enter나 휴대폰 키보드의 검색 버튼을 누르면
// 주소가 /?q=검색어로 바뀌어요.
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
    <ListSearchForm>
      <span className="pointer-events-none absolute inset-y-0 left-5 flex items-center">
        <Icon name="search" />
      </span>
      {/* key가 바뀌면 새로 그려서, 칸의 글자가 늘 지금 검색어와 같아요. */}
      <input
        key={query}
        type="search"
        name="q"
        enterKeyHint="search"
        aria-label="질문 찾기"
        placeholder="기억나는 단어로 찾기"
        maxLength={200}
        defaultValue={query}
        className={`min-h-13 w-full rounded-control bg-card pr-5 pl-13 placeholder:text-sub ${focusRing}`}
      />
    </ListSearchForm>
  );
}
