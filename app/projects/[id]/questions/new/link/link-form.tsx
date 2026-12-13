"use client";

import { useActionState } from "react";
import { Field } from "@/components/field";
import type { SimilarQuestion } from "@/lib/similar-questions";
import { linkQuestion } from "./actions";

const inputStyle = "w-full rounded border px-3 py-2";

// 후보를 고른 상태예요. 예전 질문에 받은 곳만 더해요.
export function LinkForm({
  projectId,
  question,
  onCancel,
}: {
  projectId: string;
  question: SimilarQuestion;
  onCancel: () => void;
}) {
  const [{ values, errors }, action, pending] = useActionState(
    linkQuestion.bind(null, projectId, question.id),
    { errors: {} },
  );

  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <div className="rounded border p-3">
        <p className="text-sm">이 질문에 받은 곳을 더해요.</p>
        <p className="mt-1 font-semibold break-words whitespace-pre-wrap">
          {question.text} · {question.sourceCount}회
        </p>
        <p className="mt-3 text-sm">적합한 답변</p>
        <p className="text-sm break-words whitespace-pre-wrap">
          {question.bestAnswer ?? "아직 답변이 없어요."}
        </p>
        <button
          type="button"
          onClick={onCancel}
          className="mt-3 rounded border px-3 py-1 text-sm"
        >
          고르지 않고 새로 적기
        </button>
      </div>
      <Field label="차수" required error={errors.round}>
        <input
          name="round"
          type="number"
          inputMode="numeric"
          min={1}
          max={99}
          placeholder="1"
          defaultValue={values?.round}
          className={inputStyle}
        />
      </Field>
      <Field label="내가 한 답변">
        <textarea
          name="myAnswer"
          rows={3}
          defaultValue={values?.myAnswer ?? question.myAnswer ?? ""}
          className={inputStyle}
        />
        <span className="text-xs">
          고치면 예전 답변을 덮어써요. 비워 두면 예전 답변이 그대로 남아요.
        </span>
      </Field>
      <Field label="차수 메모">
        <input
          name="roundNote"
          placeholder="예: 직무 면접, 임원 면접"
          defaultValue={values?.roundNote}
          className={inputStyle}
        />
      </Field>
      {errors.form && (
        <p className="text-sm text-red-600" role="alert">
          {errors.form}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-3 py-2 text-white disabled:opacity-50"
      >
        {pending ? "저장 중…" : "이 질문에 더하기"}
      </button>
    </form>
  );
}
