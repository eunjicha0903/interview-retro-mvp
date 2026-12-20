"use client";

import { unstable_rethrow } from "next/navigation";
import { useActionState } from "react";
import { BottomBar } from "@/components/bottom-bar";
import { Count } from "@/components/count";
import { Field, FieldError, FieldLabel } from "@/components/field";
import { RoundField } from "@/components/round-field";
import { card, field, mainButton, subButton } from "@/components/styles";
import type { SimilarQuestion } from "@/lib/similar-questions";
import { SAVE_OFFLINE } from "@/lib/messages";
import { linkQuestion, type LinkFormState } from "./actions";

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
    async (prev: LinkFormState, formData: FormData): Promise<LinkFormState> => {
      try {
        return await linkQuestion(projectId, question.id, prev, formData);
      } catch (error) {
        unstable_rethrow(error); // 저장한 뒤 화면 옮기기는 그대로 둬요.
        // 인터넷이 끊겨도 적던 내용은 남겨요.
        const read = (name: string) => String(formData.get(name) ?? "");
        return {
          values: {
            round: read("round"),
            roundNote: read("roundNote"),
            myAnswer: read("myAnswer"),
          },
          errors: { form: SAVE_OFFLINE },
        };
      }
    },
    { errors: {} },
  );

  return (
    <form action={action} noValidate className="flex flex-1 flex-col gap-10">
      <div className={`${card} flex flex-col gap-6`}>
        <div>
          <p className="text-sm text-sub">이 질문에 받은 곳을 더해요.</p>
          <p className="mt-2 font-semibold break-words whitespace-pre-wrap">
            {question.text}
          </p>
          <p className="mt-2">
            <Count label="받은 곳" value={question.sourceCount} unit="회" />
          </p>
          <button
            type="button"
            onClick={onCancel}
            className={`${subButton} mt-5 w-full`}
          >
            고르지 않고 새로 적기
          </button>
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel>적합한 답변</FieldLabel>
          <p className="break-words whitespace-pre-wrap">
            {question.bestAnswer ?? "아직 답변이 없어요."}
          </p>
        </div>
        <Field label="내가 한 답변">
          <textarea
            name="myAnswer"
            rows={3}
            defaultValue={values?.myAnswer ?? question.myAnswer ?? ""}
            className={field}
          />
          <span className="text-sm text-sub">
            고치면 예전 답변을 덮어써요. 비워 두면 예전 답변이 그대로 남아요.
          </span>
        </Field>
        <RoundField
          value={values?.round}
          note={values?.roundNote}
          error={errors.round}
        />
        <FieldError>{errors.form}</FieldError>
      </div>
      <BottomBar>
        <button
          type="submit"
          disabled={pending}
          className={`${mainButton} flex-1`}
        >
          {pending ? "저장 중…" : "이 질문에 더하기"}
        </button>
      </BottomBar>
    </form>
  );
}
