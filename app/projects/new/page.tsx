import Link from "next/link";
import { ProjectForm } from "./project-form";

export default function NewProjectPage() {
  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <Link href="/" className="text-sm underline">
        처음으로
      </Link>
      <h1 className="my-4 text-xl font-semibold">프로젝트 만들기</h1>
      <ProjectForm />
    </main>
  );
}
