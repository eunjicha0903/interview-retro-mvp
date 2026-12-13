"use client";

import { startTransition, useState, useTransition } from "react";
import type { QuestionDetail } from "@/lib/question-detail";
import { removeSource } from "./actions";

type Source = QuestionDetail["sources"][number];

// 잘못 넣은 받은 곳을 빼는 목록이에요. 누르면 저장 버튼과 상관없이 바로 빠져요.
export function SourceEditor({ sources }: { sources: Source[] }) {
  const [error, setError] = useState<string>();
  const [pending, startRemoving] = useTransition();
  const isLast = sources.length <= 1;

  function remove(source: Source) {
    const place = `${source.projectName} ${source.round}차`;
    if (!confirm(`받은 곳에서 ${place}를 뺄까요? 되돌릴 수 없어요.`)) return;

    setError(undefined);
    startRemoving(async () => {
      const result = await removeSource(source.id).catch(() => ({
        error: "빼지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.",
      }));
      startTransition(() => setError(result.error));
    });
  }

  return (
    <section>
      <h2 className="font-semibold">받은 곳 · {sources.length}회</h2>
      <p className="mt-1 text-sm">
        {isLast
          ? "받은 곳은 하나 이상 있어야 해서 뺄 수 없어요."
          : "빼기를 누르면 바로 빠져요."}
      </p>
      <ul className="mt-2 flex flex-col gap-2">
        {sources.map((source) => (
          <li
            key={source.id}
            className="flex items-center justify-between gap-3 rounded border p-3"
          >
            <span className="min-w-0 break-words">
              {source.projectName} · {source.round}차
              {source.roundNote && ` (${source.roundNote})`}
            </span>
            <button
              type="button"
              disabled={isLast || pending}
              aria-label={`${source.projectName} ${source.round}차 빼기`}
              onClick={() => remove(source)}
              className="shrink-0 rounded border px-3 py-1 text-sm disabled:opacity-50"
            >
              빼기
            </button>
          </li>
        ))}
      </ul>
      {error && (
        <p className="mt-2 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
