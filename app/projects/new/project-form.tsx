"use client";

import { useActionState } from "react";
import { Field } from "@/components/field";
import { createProject, type ProjectFormState } from "./actions";

const initialState: ProjectFormState = { name: "" };

export function ProjectForm() {
  const [state, action, pending] = useActionState(createProject, initialState);

  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <Field label="지원한 회사" required error={state.error}>
        <input
          name="name"
          autoComplete="off"
          placeholder="예: A회사"
          defaultValue={state.name}
          className="w-full rounded border px-3 py-2"
        />
      </Field>
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-3 py-2 text-white disabled:opacity-50"
      >
        {pending ? "만드는 중…" : "프로젝트 만들기"}
      </button>
    </form>
  );
}
