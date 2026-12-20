"use client";

import { unstable_rethrow } from "next/navigation";
import { useActionState, useState } from "react";
import { Field } from "@/components/field";
import { ErrorCard } from "@/components/state-card";
import { card, field, mainButton, subButton } from "@/components/styles";
import { sendLoginLink, type LoginState } from "./actions";

const initialState: LoginState = { status: "idle" };

export function LoginForm({ notice }: { notice?: string }) {
  const [state, action, pending] = useActionState(
    async (prev: LoginState, formData: FormData): Promise<LoginState> => {
      try {
        return await sendLoginLink(prev, formData);
      } catch (error) {
        unstable_rethrow(error);
        return {
          status: "error",
          message:
            "메일을 보내지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.",
          email: String(formData.get("email") ?? ""),
        };
      }
    },
    initialState,
  );
  // 메일을 보낸 뒤 "이메일 다시 적기"를 누르면, 적었던 이메일 그대로 입력 칸으로 돌아가요.
  const [closedState, setClosedState] = useState<LoginState>();

  if (state.status === "sent" && state !== closedState) {
    return (
      <div className={`${card} py-10 text-center`} role="status">
        <p className="font-semibold">메일을 보냈어요</p>
        <p className="mt-2 text-sm break-words text-sub">
          {state.email} 받은편지함에서 가장 최근에 온 로그인 링크를 눌러 주세요.
          링크는 한 번만 쓸 수 있어요.
        </p>
        <p className="mt-6 text-sm text-sub">
          메일이 오지 않았거나 주소가 틀렸나요?
        </p>
        <button
          type="button"
          onClick={() => setClosedState(state)}
          className={`${subButton} mt-2`}
        >
          이메일 다시 적기
        </button>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="flex flex-col gap-3">
      {notice && state.status === "idle" && <ErrorCard text={notice} />}
      <div className={card}>
        <Field
          label="이메일"
          required
          error={state.status === "error" ? state.message : undefined}
        >
          <input
            type="email"
            name="email"
            defaultValue={state.status === "idle" ? "" : state.email}
            placeholder="you@example.com"
            className={field}
          />
        </Field>
      </div>
      <button type="submit" disabled={pending} className={mainButton}>
        {pending ? "보내는 중…" : "로그인 링크 받기"}
      </button>
    </form>
  );
}
