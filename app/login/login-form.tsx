"use client";

import { useActionState } from "react";
import { sendLoginLink, type LoginState } from "./actions";

const initialState: LoginState = { status: "idle" };

export function LoginForm({ linkError }: { linkError: boolean }) {
  const [state, action, pending] = useActionState(sendLoginLink, initialState);

  if (state.status === "sent") {
    return (
      <div className="rounded border border-green-600 p-4" role="status">
        <p className="font-semibold">메일을 보냈어요.</p>
        <p className="mt-1 text-sm">
          {state.email} 받은편지함에서 로그인 링크를 눌러 주세요. 링크는 이
          메일을 요청한 같은 브라우저에서 열어야 해요.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-3">
      {linkError && state.status === "idle" && (
        <p className="rounded border border-red-600 p-3 text-sm" role="alert">
          로그인 링크가 만료됐거나 올바르지 않아요. 이메일을 다시 보내 주세요.
        </p>
      )}
      <label className="flex flex-col gap-1">
        <span className="text-sm">이메일</span>
        <input
          type="email"
          name="email"
          required
          defaultValue={state.status === "error" ? state.email : ""}
          placeholder="you@example.com"
          className="rounded border px-3 py-2"
        />
      </label>
      {state.status === "error" && (
        <p className="text-sm text-red-600" role="alert">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-3 py-2 text-white disabled:opacity-50"
      >
        {pending ? "보내는 중…" : "로그인 링크 받기"}
      </button>
    </form>
  );
}
