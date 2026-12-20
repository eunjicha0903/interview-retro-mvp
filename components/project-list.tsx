import Link from "next/link";
import { Count } from "@/components/count";
import { linkCard, mainButton } from "@/components/styles";
import type { ProjectListItem } from "@/lib/projects";

// 첫 화면의 프로젝트 목록이에요. 누르면 그 프로젝트에서 받은 질문만 모아 보여요.
export function ProjectList({ projects }: { projects: ProjectListItem[] }) {
  return (
    <section className="mt-7 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-bold">프로젝트</h2>
          <Count value={projects.length} />
        </div>
        <Link href="/projects/new" className={`${mainButton} shrink-0`}>
          프로젝트 만들기
        </Link>
      </div>
      <ul className="flex flex-col gap-3">
        {projects.map((project) => (
          <li key={project.id}>
            <Link
              href={`/projects/${project.id}`}
              className={`${linkCard} flex items-center justify-between gap-3`}
            >
              <span className="min-w-0 font-semibold break-words">
                {project.name}
              </span>
              <span className="shrink-0">
                <Count label="질문" value={project.questionCount} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
