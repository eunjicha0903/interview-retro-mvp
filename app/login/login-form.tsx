"use client";

import { useActionState } from "react";
import { Field } from "@/components/field";
import { ErrorCard } from "@/components/state-card";
import { card, field, mainButton } from "@/components/styles";
import { sendLoginLink, type LoginState } from "./actions";

const initialState: LoginState = { status: "idle" };

export function LoginForm({ linkError }: { linkError: boolean }) {
  const [state, action, pending] = useActionState(sendLoginLink, initialState);

  if (state.status === "sent") {
    return (
      <div className={`${card} py-10 text-center`} role="status">
        <p className="font-semibold">메일을 보냈어요</p>
        <p className="mt-2 text-sm break-words text-sub">
          {state.email} 받은편지함에서 가장 최근에 온 로그인 링크를 눌러 주세요.
          링크는 한 번만 쓸 수 있어요.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-3">
      {linkError && state.status === "idle" && (
        <ErrorCard text="로그인 링크가 만료됐거나 올바르지 않아요. 이메일을 다시 보내 주세요." />
      )}
      <div className={card}>
        <Field
          label="이메일"
          required
          error={state.status === "error" ? state.message : undefined}
        >
          <input
            type="email"
            name="email"
            required
            defaultValue={state.status === "error" ? state.email : ""}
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
