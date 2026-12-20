"use client";

import { startTransition, useState, useTransition } from "react";
import { Count } from "@/components/count";
import { card, subButton } from "@/components/styles";
import type { QuestionDetail } from "@/lib/question-detail";
import { toPlace } from "@/lib/source-label";
import { removeSource } from "./actions";
import { RoundForm } from "./round-form";

type Source = QuestionDetail["sources"][number];

// 받은 곳의 차수를 고치거나, 잘못 넣은 받은 곳을 빼는 목록이에요.
// 위쪽 질문 고치기의 저장 버튼과 상관없이 하나씩 바로 바뀌어요.
export function SourceEditor({ sources }: { sources: Source[] }) {
  const [error, setError] = useState<string>();
  const [editingId, setEditingId] = useState<string>(); // S15
  const [pending, startRemoving] = useTransition();
  const isLast = sources.length <= 1;

  function remove(source: Source) {
    const place = toPlace(source);
    if (!confirm(`받은 곳에서 ‘${place}’을(를) 뺄까요? 되돌릴 수 없어요.`)) return;

    setError(undefined);
    startRemoving(async () => {
      const result = await removeSource(source.id).catch(() => ({
        error: "빼지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.",
      }));
      startTransition(() => setError(result.error));
    });
  }

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-bold">받은 곳</h2>
        <Count value={sources.length} unit="회" />
      </div>
      <p className="text-sm text-sub">
        {isLast
          ? "받은 곳은 하나 이상 있어야 해서 뺄 수 없어요."
          : "빼기를 누르면 바로 빠져요."}
      </p>
      <ul className="flex flex-col gap-3">
        {sources.map((source) => (
          <li key={source.id} className={card}>
            <p className="break-words">
              {toPlace(source, " · ")}
              {source.roundNote && ` (${source.roundNote})`}
            </p>
            {editingId === source.id ? (
              <RoundForm
                source={source}
                onClose={() =>
                  setEditingId((id) => (id === source.id ? undefined : id))
                }
              />
            ) : (
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  disabled={pending}
                  aria-label={`${toPlace(source)} 차수 ${source.round === null ? "적기" : "고치기"}`}
                  onClick={() => setEditingId(source.id)}
                  className={subButton}
                >
                  {source.round === null ? "차수 적기" : "차수 고치기"}
                </button>
                <button
                  type="button"
                  disabled={isLast || pending}
                  aria-label={`${toPlace(source)} 빼기`}
                  onClick={() => remove(source)}
                  className={subButton}
                >
                  빼기
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {error && (
        <p className="text-sm text-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
