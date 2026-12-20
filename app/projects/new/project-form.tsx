"use client";

import { unstable_rethrow } from "next/navigation";
import { useActionState } from "react";
import { Field } from "@/components/field";
import { card, field, mainButton } from "@/components/styles";
import { SAVE_OFFLINE } from "@/lib/messages";
import { createProject, type ProjectFormState } from "./actions";

const initialState: ProjectFormState = { name: "" };

export function ProjectForm() {
  const [state, action, pending] = useActionState(
    async (prev: ProjectFormState, formData: FormData) => {
      try {
        return await createProject(prev, formData);
      } catch (error) {
        unstable_rethrow(error); // 만든 뒤 화면 옮기기는 그대로 둬요.
        // 인터넷이 끊겨도 적던 이름은 남겨요.
        return {
          name: String(formData.get("name") ?? ""),
          error: SAVE_OFFLINE,
        };
      }
    },
    initialState,
  );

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
