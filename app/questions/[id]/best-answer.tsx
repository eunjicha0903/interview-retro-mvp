"use client";

import {
  startTransition,
  useId,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { BottomBar } from "@/components/bottom-bar";
import { FieldError } from "@/components/field";
import { card, field, mainButton, subButton } from "@/components/styles";
import { showToast } from "@/components/toast";
import { saveBestAnswer } from "./actions";

// 적합한 답변을 보여 주고, 그 자리에서 적거나 고쳐요.
// 고정된 버튼이 화면 맨 아래에 오도록, 나머지 내용(children)을 사이에 둬요.
export function BestAnswer({
  questionId,
  answer,
  children,
}: {
  questionId: string;
  answer: string | null;
  children: ReactNode;
}) {
  const formId = useId();
  const [editing, setEditing] = useState(false);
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
          showToast("저장했어요. 이 질문이 들어간 모든 곳에 반영됐어요");
        }
      });
    });
  }

  return (
    <>
      <section className="flex flex-col gap-3">
        <h2 className="font-bold">적합한 답변</h2>
        <div className={card}>
          {editing ? (
            <form
              id={formId}
              action={save}
              data-invalid={error ? true : undefined}
              className="group flex flex-col gap-2"
            >
              <textarea
                name="bestAnswer"
                aria-label="적합한 답변"
                rows={8}
                autoFocus
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                className={field}
              />
              <span className="text-sm text-sub">
                비우고 저장하면 답변 없음으로 바뀌어요.
              </span>
              <FieldError>{error}</FieldError>
            </form>
          ) : answer ? (
            <p className="break-words whitespace-pre-wrap">{answer}</p>
          ) : (
            <div className="py-5 text-center">
              <p className="font-semibold">아직 답변이 없어요</p>
              <p className="mt-2 text-sm text-sub">
                다음에는 어떻게 답하고 싶은지 적어 보세요
              </p>
            </div>
          )}
        </div>
      </section>
      {children}
      <BottomBar>
        {editing ? (
          <>
            <button
              key="cancel"
              type="button"
              disabled={pending}
              onClick={() => setEditing(false)}
              className={subButton}
            >
              취소
            </button>
            <button
              key="save"
              type="submit"
              form={formId}
              disabled={pending}
              className={`${mainButton} flex-1`}
            >
              {pending ? "저장 중…" : "저장"}
            </button>
          </>
        ) : (
          <button
            key="edit"
            type="button"
            onClick={() => {
              setDraft(answer ?? "");
              setError(undefined);
              setEditing(true);
            }}
            className={`${mainButton} flex-1`}
          >
            {answer ? "답변 고치기" : "답변 적기"}
          </button>
        )}
      </BottomBar>
    </>
  );
}
