import Link from "next/link";
import type { ReactNode } from "react";
import { BottomBar } from "@/components/bottom-bar";
import { mainButton, page } from "@/components/styles";
import { EditScene, SearchScene, WriteScene } from "./scenes";

// 처음 들어오는 사람을 위한 소개 화면이에요.
// 로그인하지 않은 사람이 /로 들어오면 proxy.ts가 주소는 그대로 두고 이 화면을 보여 줘요.
// 기능 순서는 docs/slices.md의 핵심 흐름(적기 → 찾기 → 고치기)이에요.
const FEATURES: {
  who: string;
  title: string;
  lines: [string, string];
  scene: ReactNode;
}[] = [
  {
    who: "면접을 막 끝낸 취준생",
    title: "받은 질문은 한 번만 적어요",
    lines: [
      "회사별로 질문과 답변을 적어 둬요.",
      "질문만 먼저 적어도 괜찮아요.",
    ],
    scene: <WriteScene />,
  },
  {
    who: "다음 면접을 준비하는 취준생",
    title: "기억나는 단어로 바로 찾아요",
    lines: ["기록을 처음부터 훑지 않아요.", "단어 몇 개로 예전 답변을 찾아요."],
    scene: <SearchScene />,
  },
  {
    who: "답변에 피드백을 받은 취준생",
    title: "답변은 한 번만 고쳐요",
    lines: ["같은 질문을 받은 회사 모두에서", "고친 답변이 똑같이 보여요."],
    scene: <EditScene />,
  },
];

export default function LandingPage() {
  return (
    <main className={page}>
      <header className="flex flex-col gap-5 py-10">
        <div>
          <p className="font-semibold">면접 회고 질문 찾기</p>
          <h1 className="mt-3 text-hero font-bold break-keep">
            받은 질문, 한 번만 적고 바로 찾아요
          </h1>
          <p className="mt-3 text-sub">
            면접을 여러 번 보는 취준생을 위한 서비스
          </p>
        </div>
        {/* 시작하기는 하나만 보여요. PC는 여기, 휴대폰은 화면 아래에 고정해요. */}
        <div className="hidden md:block">
          <StartButton />
        </div>
      </header>

      {FEATURES.map((feature) => (
        <section
          key={feature.title}
          className="grid items-center gap-5 pt-10 md:grid-cols-2 md:gap-10 md:last-of-type:pb-10"
        >
          <div>
            <p className="text-sm text-sub">{feature.who}</p>
            <h2 className="mt-2 text-xl font-bold break-keep">
              {feature.title}
            </h2>
            <p className="mt-3 break-keep">
              {feature.lines[0]}
              <br />
              {feature.lines[1]}
            </p>
          </div>
          {feature.scene}
        </section>
      ))}

      <div className="contents md:hidden">
        <p className="pt-10 font-bold">
          오늘 본 면접 질문 하나부터 적어 보세요
        </p>
        <BottomBar>
          <StartButton />
        </BottomBar>
      </div>
    </main>
  );
}

function StartButton() {
  return (
    <Link href="/login" className={`${mainButton} w-full md:w-fit md:px-10`}>
      시작하기
    </Link>
  );
}
