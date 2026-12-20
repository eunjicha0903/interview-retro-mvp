import type { Metadata } from "next";
import { Suspense } from "react";
import { Toaster } from "@/components/toast";
import "./globals.css";

const title = "면접 회고 질문 찾기";
const description =
  "면접에서 받은 질문과 답변을 한 번만 적어 두고, 다음 면접 때 기억나는 단어로 바로 찾아요.";

// 링크를 공유할 때 보이는 제목과 설명이에요. 미리보기 이미지는 app/opengraph-image.png예요.
export const metadata: Metadata = {
  metadataBase: new URL("https://interview-retro-mvp.vercel.app"),
  title,
  description,
  openGraph: {
    title,
    description,
    siteName: title,
    locale: "ko_KR",
    type: "website",
    url: "/",
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="antialiased">
      <body className="flex min-h-dvh flex-col">
        {/* 글꼴 Pretendard. 화면에 쓰인 글자만 나눠 받아요. */}
        <link
          rel="stylesheet"
          precedence="default"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        {children}
        <Suspense>
          <Toaster />
        </Suspense>
      </body>
    </html>
  );
}
