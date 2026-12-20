"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

// 실제 휴대폰 크기(375×812)로 화면을 그린 뒤 줄여서 보여 줘요.
const SCREEN = { width: 375, height: 812 };
const BORDER = 12;
const SCALE = 0.75;
const OUTER = {
  width: SCREEN.width + BORDER * 2,
  height: SCREEN.height + BORDER * 2,
};
// 아래 1/3은 잘라서 위 2/3만 보여요.
const VISIBLE = (OUTER.height * 2) / 3;

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeReduced(onChange: () => void) {
  const media = window.matchMedia(REDUCED);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

// 아이폰 그림이에요. times는 장면마다 머무는 시간(ms)이고, 화면에 보일 때만 차례로 넘어가요.
// 움직임 줄이기 설정이면 still번째 장면 하나로 멈춰 있어요.
// 그림이라서 화면 읽기 프로그램과 키보드는 건너뛰어요.
export function Phone({
  times,
  still,
  children,
}: {
  times: number[];
  still: number;
  children: (step: number) => ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => true,
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.5 },
    );
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || reduced) return;
    const timer = setTimeout(
      () => setStep((step + 1) % times.length),
      times[step],
    );
    return () => clearTimeout(timer);
  }, [visible, reduced, step, times]);

  return (
    <div
      ref={box}
      aria-hidden
      inert
      data-step={reduced ? still : step}
      className="mx-auto overflow-hidden select-none"
      style={{ width: OUTER.width * SCALE, height: VISIBLE * SCALE }}
    >
      <div
        className="origin-top-left bg-foreground"
        style={{
          ...OUTER,
          padding: BORDER,
          borderRadius: 56,
          transform: `scale(${SCALE})`,
        }}
      >
        <div
          className="relative overflow-hidden bg-background"
          style={{ ...SCREEN, borderRadius: 56 - BORDER }}
        >
          {/* 잘리지 않는 곳까지만 화면으로 써서, 아래 버튼과 토스트가 보이게 해요. */}
          <div
            className="absolute inset-x-0 top-0"
            style={{ height: VISIBLE - BORDER }}
          >
            {children(reduced ? still : step)}
          </div>
          <div className="absolute inset-x-0 top-3 mx-auto h-8 w-28 rounded-full bg-foreground" />
        </div>
      </div>
    </div>
  );
}

// 목업 안의 화면 한 장이에요. 다음 화면은 0.3초 동안 오른쪽에서 밀려 들어와 앞 화면을 덮어요.
export function Screen({
  show,
  children,
}: {
  show: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`absolute inset-0 flex flex-col gap-5 bg-background px-5 pt-16 transition duration-300 ${
        show ? "translate-x-0" : "translate-x-full"
      }`}
    >
      {children}
    </div>
  );
}

// 손가락으로 누르는 표시예요. 누를 곳 안에 넣어요.
export function Tap({ on }: { on: boolean }) {
  return (
    <span
      className={`absolute top-1/2 left-1/2 -mt-6 -ml-6 size-12 rounded-full bg-foreground transition duration-300 ${
        on ? "scale-100 opacity-30" : "scale-150 opacity-0"
      }`}
    />
  );
}

// 실제 토스트처럼, 고정 버튼이 있으면 그 위에 떠요.
export function MockToast({
  show,
  text,
  aboveBar = false,
}: {
  show: boolean;
  text: string;
  aboveBar?: boolean;
}) {
  return (
    <p
      className={`absolute inset-x-5 ${aboveBar ? "bottom-21" : "bottom-5"} flex min-h-14 items-center rounded-control bg-selected px-5 py-3 font-semibold text-on-selected transition duration-300 ${
        show ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
      }`}
    >
      {text}
    </p>
  );
}
