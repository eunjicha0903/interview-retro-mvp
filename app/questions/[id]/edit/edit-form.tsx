"use client";

import {
  startTransition,
  useActionState,
  useId,
  type ReactNode,
} from "react";
import { CategoryField } from "@/app/projects/[id]/questions/new/category-field";
import { BottomBar } from "@/components/bottom-bar";
import { Field, FieldError } from "@/components/field";
import { card, field, mainButton, subButton } from "@/components/styles";
import type { QuestionDetail } from "@/lib/question-detail";
import { saveQuestionEdit, type EditResult } from "./actions";

// 질문 문장, 내가 한 답변, 카테고리를 고치는 칸이에요. children은 저장 버튼 위에 보여요.
export function EditForm({
  question,
  onCancel,
  onSaved,
  children,
}: {
  question: QuestionDetail;
  onCancel: () => void;
  onSaved: () => void;
  children: ReactNode;
}) {
  const formId = useId();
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
    <>
      <h1 className="flex min-h-11 items-center text-xl font-bold">
        질문 고치기
      </h1>
      <form
        id={formId}
        action={action}
        noValidate
        className={`${card} flex flex-col gap-6`}
      >
        <Field label="질문" required error={errors.text}>
          <textarea
            name="text"
            rows={2}
            defaultValue={values.text}
            className={field}
          />
        </Field>
        <Field label="내가 한 답변">
          <textarea
            name="myAnswer"
            rows={5}
            defaultValue={values.myAnswer}
            className={field}
          />
        </Field>
        <CategoryField value={values.category} error={errors.category} />
        <FieldError>{errors.form}</FieldError>
      </form>
      {children}
      <BottomBar>
        <button
          type="button"
          disabled={pending}
          onClick={onCancel}
          className={subButton}
        >
          취소
        </button>
        <button
          type="submit"
          form={formId}
          disabled={pending}
          className={`${mainButton} flex-1`}
        >
          {pending ? "저장 중…" : "저장"}
        </button>
      </BottomBar>
    </>
  );
}
