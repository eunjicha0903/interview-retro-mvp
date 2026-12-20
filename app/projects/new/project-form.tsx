"use client";

import { useActionState } from "react";
import { Field } from "@/components/field";
import { card, field, mainButton } from "@/components/styles";
import { createProject, type ProjectFormState } from "./actions";

const initialState: ProjectFormState = { name: "" };

export function ProjectForm() {
  const [state, action, pending] = useActionState(createProject, initialState);

  return (
    <form action={action} noValidate className="flex flex-col gap-3">
      <div className={card}>
        <Field label="지원한 회사" required error={state.error}>
          <input
            name="name"
            autoComplete="off"
            placeholder="예: A회사"
            defaultValue={state.name}
            className={field}
          />
        </Field>
      </div>
      <button type="submit" disabled={pending} className={mainButton}>
        {pending ? "만드는 중…" : "프로젝트 만들기"}
      </button>
    </form>
  );
}
