import type { Metadata } from "next";
import { BackLink } from "@/components/back-link";
import { EmptyCard } from "@/components/state-card";
import { page } from "@/components/styles";

export const metadata: Metadata = { title: "화면을 찾을 수 없어요" };

// 없는 주소로 들어왔을 때 보여 주는 화면이에요.
export default function NotFoundPage() {
  return (
    <main className={page}>
      <div className="flex flex-col gap-5">
        <BackLink />
        <EmptyCard
          title="화면을 찾을 수 없어요"
          description="주소가 바뀌었거나 없는 화면이에요"
          action={{ href: "/", label: "처음으로" }}
        />
      </div>
    </main>
  );
}
