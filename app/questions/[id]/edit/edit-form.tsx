"use client";

import { startTransition, useActionState } from "react";
import { CategoryField } from "@/app/projects/[id]/questions/new/category-field";
import { Field } from "@/components/field";
import type { QuestionDetail } from "@/lib/question-detail";
import { saveQuestionEdit, type EditResult } from "./actions";

const inputStyle = "w-full rounded border px-3 py-2";

// 질문 문장, 카테고리, 내가 한 답변을 고치는 칸이에요.
export function EditForm({
  question,
  onCancel,
  onSaved,
}: {
  question: QuestionDetail;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [{ values, errors }, action, pending] = useActionState(
    async (_prev: EditResult, formData: FormData): Promise<EditResult> => {
      try {
        const result = await saveQuestionEdit(question.id, formData);
        if (Object.keys(result.errors).length === 0) startTransition(onSaved);
        return result;
      } catch {
        // 인터넷이 끊겨도 적던 내용은 남겨요.
        return {
          values: {
            text: String(formData.get("text") ?? ""),
            category: String(formData.get("category") ?? ""),
            myAnswer: String(formData.get("myAnswer") ?? ""),
          },
          errors: {
            form: "저장하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.",
          },
        };
      }
    },
    {
      values: {
        text: question.text,
        category: question.category ?? "",
        myAnswer: question.myAnswer ?? "",
      },
      errors: {},
    },
  );

  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">질문 고치기</h1>
      <Field label="질문" required error={errors.text}>
        <textarea
          name="text"
          rows={2}
          defaultValue={values.text}
          className={inputStyle}
        />
      </Field>
      <CategoryField value={values.category} error={errors.category} />
      <Field label="내가 한 답변">
        <textarea
          name="myAnswer"
          rows={5}
          defaultValue={values.myAnswer}
          className={inputStyle}
        />
      </Field>
      {errors.form && (
        <p className="text-sm text-red-600" role="alert">
          {errors.form}
        </p>
      )}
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
          onClick={onCancel}
          className="rounded border px-4 py-2 disabled:opacity-50"
        >
          취소
        </button>
      </div>
    </form>
  );
}
