"use client";

import { startTransition, useActionState } from "react";
import { FieldError } from "@/components/field";
import { RoundField } from "@/components/round-field";
import { subButton } from "@/components/styles";
import type { QuestionDetail } from "@/lib/question-detail";
import { saveRound, type RoundResult } from "./actions";

// S15. 받은 곳 하나의 차수와 차수 메모를 적는 칸이에요.
export function RoundForm({
  source,
  onClose,
}: {
  source: QuestionDetail["sources"][number];
  onClose: () => void;
}) {
  const [{ values, errors }, action, pending] = useActionState(
    async (_prev: RoundResult, formData: FormData): Promise<RoundResult> => {
      try {
        const result = await saveRound(source.id, formData);
        if (Object.keys(result.errors).length === 0) startTransition(onClose);
        return result;
      } catch {
        // 인터넷이 끊겨도 적던 내용은 남겨요.
        return {
          values: {
            round: String(formData.get("round") ?? ""),
            roundNote: String(formData.get("roundNote") ?? ""),
          },
          errors: {
            form: "저장하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.",
          },
        };
      }
    },
    {
      values: {
        round: source.round?.toString() ?? "",
        roundNote: source.roundNote ?? "",
      },
      errors: {},
    },
  );

  return (
    <form action={action} noValidate className="mt-5 flex flex-col gap-6">
      <RoundField
        value={values.round}
        note={values.roundNote}
        error={errors.round}
      />
      <FieldError>{errors.form}</FieldError>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={onClose}
          className={subButton}
        >
          취소
        </button>
        <button type="submit" disabled={pending} className={subButton}>
          {pending ? "저장 중…" : "차수 저장"}
        </button>
      </div>
    </form>
  );
}
