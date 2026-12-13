"use client";

import { useActionState } from "react";
import { Field } from "@/components/field";
import { saveQuestion, type QuestionFormState } from "./actions";
import { CategoryField } from "./category-field";

const initialState: QuestionFormState = {
  values: {
    text: "",
    bestAnswer: "",
    round: "",
    category: "",
    myAnswer: "",
    roundNote: "",
  },
  errors: {},
};

const inputStyle = "w-full rounded border px-3 py-2";

export function QuestionForm({ projectId }: { projectId: string }) {
  const [state, action, pending] = useActionState(
    saveQuestion.bind(null, projectId),
    initialState,
  );
  const { values, errors } = state;

  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <Field label="질문" required error={errors.text}>
        <textarea
          name="text"
          rows={2}
          defaultValue={values.text}
          className={inputStyle}
        />
      </Field>
      <Field label="차수" required error={errors.round}>
        <input
          name="round"
          type="number"
          inputMode="numeric"
          min={1}
          max={99}
          placeholder="1"
          defaultValue={values.round}
          className={inputStyle}
        />
      </Field>
      <CategoryField value={values.category} error={errors.category} />
      <Field label="적합한 답변">
        <textarea
          name="bestAnswer"
          rows={5}
          placeholder="나중에 채워도 돼요"
          defaultValue={values.bestAnswer}
          className={inputStyle}
        />
      </Field>
      <Field label="내가 한 답변">
        <textarea
          name="myAnswer"
          rows={3}
          defaultValue={values.myAnswer}
          className={inputStyle}
        />
      </Field>
      <Field label="차수 메모">
        <input
          name="roundNote"
          placeholder="예: 직무 면접, 임원 면접"
          defaultValue={values.roundNote}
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
        {pending ? "저장 중…" : "저장"}
      </button>
    </form>
  );
}
