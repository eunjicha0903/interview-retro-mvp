import Link from "next/link";
import type { ReactNode } from "react";
import { TrackResultOpen } from "@/components/events/track";
import { MAX_RESULTS, searchMyQuestions } from "@/lib/search";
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
    <section className="mt-6">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="min-w-0 font-semibold break-words">
          &lsquo;{query}&rsquo; 찾은 결과
        </h2>
        <Link href="/" className="shrink-0 text-sm underline">
          전체 보기
        </Link>
      </div>
      <ResultList query={query} />
    </section>
  );
}

async function ResultList({ query }: { query: string }) {
  const results = await searchMyQuestions(query);

  if (!results) {
    return (
      <p className="text-sm text-red-600" role="alert">
        질문을 찾지 못했어요. 잠시 뒤에 다시 시도해 주세요.
      </p>
    );
  }
  if (results.length === 0) {
    return <p className="text-sm">찾는 질문이 없어요.</p>;
  }

  return (
    <>
      <TrackResultOpen>
        <ul className="flex flex-col gap-2">
          {results.map((question) => (
            <li key={question.id}>
              <Link
                href={`/questions/${question.id}`}
                className="block rounded border p-3"
              >
                <p className="font-semibold break-words whitespace-pre-wrap">
                  {question.text}
                </p>
                <p className="mt-1 text-sm break-words">
                  {question.sources.length}회 ·{" "}
                  {question.sources
                    .map((source) => `${source.projectName} ${source.round}차`)
                    .join(", ")}
                </p>
                {question.bestAnswer && (
                  <p className="mt-1 line-clamp-2 text-sm break-words">
                    {question.bestAnswer}
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </TrackResultOpen>
      {results.length === MAX_RESULTS && (
        <p className="mt-2 text-sm">
          많이 맞은 {MAX_RESULTS}개까지만 보여요. 단어를 더 적어 보세요.
        </p>
      )}
    </>
  );
}
