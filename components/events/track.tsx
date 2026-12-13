"use client";

import type { ReactNode } from "react";
import type { EventType } from "@/lib/events";

// 화면이 바뀌는 중에도 보내지고, 화면을 기다리게 하지 않는 방식이에요.
function send(type: EventType) {
  navigator.sendBeacon("/api/events", type);
}

// S14. 안에 있는 검색창에서 찾기를 누르면 "검색함"을 남겨요. 검색어는 보내지 않아요.
export function TrackSearch({ children }: { children: ReactNode }) {
  return (
    <div
      onSubmit={(event) => {
        const query = new FormData(event.target as HTMLFormElement).get("q");
        if (String(query ?? "").trim()) send("검색함");
      }}
    >
      {children}
    </div>
  );
}

// S14. 안에 있는 검색 결과를 누르면 "결과 열기"를 남겨요.
export function TrackResultOpen({ children }: { children: ReactNode }) {
  return (
    <div
      onClick={(event) => {
        if ((event.target as Element).closest("a")) send("결과 열기");
      }}
    >
      {children}
    </div>
  );
}
