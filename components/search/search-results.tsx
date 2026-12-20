import Link from "next/link";
import type { ReactNode } from "react";
import { Count } from "@/components/count";
import { TrackResultOpen } from "@/components/events/track";
import { ListLink } from "@/components/list-pending";
import { EmptyCard, ErrorCard } from "@/components/state-card";
import { linkCard, subButton } from "@/components/styles";
import { MAX_RESULTS, searchMyQuestions } from "@/lib/search";
import { toPlace } from "@/lib/source-label";
import { readQuery, type SearchParams } from "./search-query";

// S6. 검색어가 있으면 찾은 질문을, 없으면 원래 화면(children)을 보여 줘요.
export async function SearchResults({
  searchParams,
  children,
}: {
  searchParams: SearchParams;
  children: ReactNode;
}) {
  const query = await readQuery(searchParams);
  if (!query) return children;

  return (
    <section className="mt-7 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="min-w-0 font-bold break-words">
          &lsquo;{query}&rsquo; 찾은 결과
        </h2>
        <ListLink area="search" href="/" className={`${subButton} shrink-0`}>
          전체 보기
        </ListLink>
      </div>
      <ResultList query={query} />
    </section>
  );
}

async function ResultList({ query }: { query: string }) {
  const results = await searchMyQuestions(query);

  if (!results) {
    return (
      <ErrorCard text="질문을 찾지 못했어요. 잠시 뒤에 다시 시도해 주세요." />
    );
  }
  if (results.length === 0) {
    return (
      <EmptyCard
        title="찾는 질문이 없어요"
        description="다른 단어로 찾아 보세요"
      />
    );
  }

  return (
    <>
      <TrackResultOpen>
        <ul className="flex flex-col gap-3">
          {results.map((question) => (
            <li key={question.id}>
              <Link href={`/questions/${question.id}`} className={linkCard}>
                <p className="font-semibold break-words whitespace-pre-wrap">
                  {question.text}
                </p>
                <p className="mt-2 text-sm break-words text-sub">
                  <Count value={question.sources.length} unit="회" /> ·{" "}
                  {question.sources.map((source) => toPlace(source)).join(", ")}
                </p>
                {question.bestAnswer && (
                  <p className="mt-3 line-clamp-2 text-sm break-words">
                    {question.bestAnswer}
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </TrackResultOpen>
      {results.length === MAX_RESULTS && (
        <p className="text-sm text-sub">
          많이 맞은 {MAX_RESULTS}개까지만 보여요. 단어를 더 적어 보세요.
        </p>
      )}
    </>
  );
}
