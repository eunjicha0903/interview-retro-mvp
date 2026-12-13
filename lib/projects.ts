import "server-only";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type Project = { id: string; name: string };
export type ProjectListItem = Project & { questionCount: number };

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 내 프로젝트(지원한 회사)를 최근에 만든 순서로 불러와요. 실패하면 null이에요.
export async function getMyProjects(): Promise<ProjectListItem[] | null> {
  await getCurrentUser();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("id, name, question_sources(question_id)")
    .order("created_at", { ascending: false })
    .overrideTypes<
      (Project & { question_sources: { question_id: string }[] })[],
      { merge: false }
    >();

  if (error) {
    console.error("프로젝트를 불러오지 못했어요:", error.code, error.message);
    return null;
  }

  return data.map((project) => ({
    id: project.id,
    name: project.name,
    // 같은 질문을 1차와 2차에서 받아도 질문은 1개로 세요.
    questionCount: new Set(
      project.question_sources.map((source) => source.question_id),
    ).size,
  }));
}

// 내 프로젝트 하나를 불러와요. 없거나 남의 것이면 null이에요.
export async function getMyProject(id: string): Promise<Project | null> {
  await getCurrentUser();
  if (!UUID_PATTERN.test(id)) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("id, name")
    .eq("id", id)
    .maybeSingle()
    .overrideTypes<Project, { merge: false }>();

  if (error) {
    throw new Error(`프로젝트를 불러오지 못했어요: ${error.code}`);
  }
  return data;
}
