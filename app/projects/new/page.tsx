import { BackLink } from "@/components/back-link";
import { page } from "@/components/styles";
import { ProjectForm } from "./project-form";

export default function NewProjectPage() {
  return (
    <main className={page}>
      <header className="flex items-center gap-2">
        <BackLink />
        <h1 className="text-xl font-bold">프로젝트 만들기</h1>
      </header>
      <ProjectForm />
    </main>
  );
}
