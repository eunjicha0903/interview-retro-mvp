"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkLogin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type ProjectFormState = { name: string; error?: string };

// 프로젝트(지원한 회사 하나)를 만들어요 (decisions.md D10).
export async function createProject(
  _prev: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  // "A 회사"와 "A  회사"가 다른 프로젝트가 되지 않게 띄어쓰기를 하나로 맞춰요.
  const name = String(formData.get("name") ?? "")
    .trim()
    .replace(/\s+/g, " ");
  if (!name) return { name, error: "꼭 적어야 해요." };

  const loginError = await checkLogin();
  if (loginError) return { name, error: loginError };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .insert({ name })
    .select("id")
    .single()
    .overrideTypes<{ id: string }, { merge: false }>();

  if (error) {
    // 23505 = 같은 이름이 이미 있다는 DB 오류 번호
    if (error.code === "23505") {
      return { name, error: "이미 있는 프로젝트예요. 목록에서 열어 주세요." };
    }
    console.error("프로젝트를 만들지 못했어요:", error.code);
    return {
      name,
      error: "만들지 못했어요. 잠시 뒤에 다시 시도해 주세요.",
    };
  }

  revalidatePath("/");
  redirect(`/projects/${data.id}`);
}
