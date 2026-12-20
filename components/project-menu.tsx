"use client";

import Link from "next/link";
import { useState } from "react";
import { Count } from "@/components/count";
import { Icon } from "@/components/icon";
import { card, focusRing, subButton } from "@/components/styles";
import type { ProjectListItem } from "@/lib/projects";

// 첫 화면의 프로젝트 고르기예요. 펼쳐서 고르면 그 프로젝트 화면이 열려요.
export function ProjectMenu({ projects }: { projects: ProjectListItem[] }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex gap-2">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={`flex min-h-11 min-w-0 flex-1 items-center justify-between gap-2 rounded-control bg-card pr-3 pl-5 ${focusRing}`}
        >
          내 프로젝트
          <Icon name={open ? "up" : "down"} />
        </button>
        <Link href="/projects/new" className={`${subButton} shrink-0`}>
          프로젝트 만들기
        </Link>
      </div>
      {open && (
        <ul className={`${card} flex flex-col gap-2`}>
          {projects.map((project) => (
            <li key={project.id}>
              <Link
                href={`/projects/${project.id}`}
                onClick={() => setOpen(false)}
                className={`flex min-h-11 items-center justify-between gap-3 rounded-control bg-background px-5 py-2 ${focusRing}`}
              >
                <span className="min-w-0 font-semibold break-words">
                  {project.name}
                </span>
                <Count label="질문" value={project.questionCount} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
