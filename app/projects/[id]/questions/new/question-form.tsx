"use client";

import { unstable_rethrow } from "next/navigation";
import { useActionState, useState, type ReactNode } from "react";
import { BottomBar } from "@/components/bottom-bar";
import { Field, FieldError } from "@/components/field";
import { RoundField } from "@/components/round-field";
import { card, field, mainButton, subButton } from "@/components/styles";
import { SAVE_OFFLINE } from "@/lib/messages";
import {
  saveQuestion,
  type QuestionFormState,
  type QuestionValues,
} from "./actions";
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

export function QuestionForm({
  projectId,
  onTextChange,
  children,
}: {
  projectId: string;
  // S5. 질문 칸의 글자가 바뀔 때 알려 주고, 질문 칸 아래에 children을 보여 줘요.
  onTextChange?: (text: string) => void;
  children?: ReactNode;
}) {
  const [state, action, pending] = useActionState(
    async (prev: QuestionFormState, formData: FormData) => {
      try {
        return await saveQuestion(projectId, prev, formData);
      } catch (error) {
        unstable_rethrow(error); // 저장한 뒤 화면 옮기기는 그대로 둬요.
        // 인터넷이 끊겨도 적던 내용은 남겨요.
        const read = (name: keyof QuestionValues) =>
          String(formData.get(name) ?? "");
        return {
          values: {
            text: read("text"),
            bestAnswer: read("bestAnswer"),
            round: read("round"),
            category: read("category"),
            myAnswer: read("myAnswer"),
            roundNote: read("roundNote"),
          },
          errors: { form: SAVE_OFFLINE },
        };
      }
    },
    initialState,
  );
  // 꼭 필요한 칸만 먼저 보여 주고, 나머지는 눌러서 펼쳐요.
  const [open, setOpen] = useState(false);
  const { values, errors } = state;

  return (
    <form action={action} noValidate className="flex flex-1 flex-col gap-10">
      <div className={`${card} flex flex-col gap-6`}>
        <div className="flex flex-col gap-3">
          <Field label="질문" required error={errors.text}>
            <textarea
              name="text"
              rows={2}
              placeholder="면접에서 받은 질문을 적어 주세요"
              defaultValue={values.text}
              onChange={(event) => onTextChange?.(event.target.value)}
              className={field}
            />
          </Field>
          {children}
        </div>
        <Field label="적합한 답변">
          <textarea
            name="bestAnswer"
            rows={4}
            placeholder="나중에 채워도 돼요"
            defaultValue={values.bestAnswer}
            className={field}
          />
        </Field>
        {open ? (
          <>
            <Field label="내가 한 답변">
              <textarea
                name="myAnswer"
                rows={3}
                defaultValue={values.myAnswer}
                className={field}
              />
            </Field>
            <CategoryField value={values.category} error={errors.category} />
            <RoundField
              value={values.round}
              note={values.roundNote}
              error={errors.round}
            />
          </>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className={`${subButton} w-full`}
          >
            더 적기
          </button>
        )}
        <FieldError>{errors.form}</FieldError>
      </div>
      <BottomBar>
        <button
          type="submit"
          disabled={pending}
          className={`${mainButton} flex-1`}
        >
          {pending ? "저장 중…" : "저장"}
        </button>
      </BottomBar>
    </form>
  );
}
