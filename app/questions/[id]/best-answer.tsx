"use client";

import { startTransition, useLayoutEffect, useState, useTransition } from "react";
import { Field } from "@/components/field";
import { saveBestAnswer } from "./actions";

// 적합한 답변을 보여 주고, 그 자리에서 적거나 고쳐요.
export function BestAnswer({
  questionId,
  answer,
}: {
  questionId: string;
  answer: string | null;
}) {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string>();
  const [pending, startSaving] = useTransition();

  function save() {
    setError(undefined);
    startSaving(async () => {
      const result = await saveBestAnswer(questionId, draft).catch(() => ({
        error: "저장하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.",
      }));
      startTransition(() => {
        setError(result.error);
        if (!result.error) {
          setEditing(false);
          setSaved(true);
        }
      });
    });
  }

  // 다른 화면에 다녀오면 "저장했어요"가 남아 있지 않게 지워요.
  useLayoutEffect(() => () => setSaved(false), []);

  if (editing) {
    return (
      <form action={save} className="flex flex-col gap-2">
        <Field label="적합한 답변" error={error}>
          <textarea
            name="bestAnswer"
            rows={8}
            autoFocus
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="w-full rounded border px-3 py-2"
          />
          <span className="text-xs">비우고 저장하면 답변 없음으로 바뀌어요.</span>
        </Field>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={pending}
            className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
          >
            {pending ? "저장 중…" : "저장"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => setEditing(false)}
            className="rounded border px-4 py-2 disabled:opacity-50"
          >
            취소
          </button>
        </div>
      </form>
    );
  }

  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">적합한 답변</h2>
        <button
          type="button"
          onClick={() => {
            setDraft(answer ?? "");
            setError(undefined);
            setSaved(false);
            setEditing(true);
          }}
          className="shrink-0 rounded border px-3 py-1 text-sm"
        >
          {answer ? "고치기" : "적기"}
        </button>
      </div>
      <p className="mt-1 break-words whitespace-pre-wrap">
        {answer ?? "아직 답변이 없어요."}
      </p>
      {saved && (
        <p className="mt-2 text-sm" role="status">
          저장했어요. 이 질문이 들어간 모든 곳에 반영됐어요.
        </p>
      )}
    </section>
  );
}
