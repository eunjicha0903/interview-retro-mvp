// docs/design.md의 버튼, 카드, 입력 칸 모양이에요. 여러 화면에서 함께 써요.

export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

// 화면 전체 틀: 휴대폰은 한 줄, PC에서도 최대 672px
export const page =
  "mx-auto flex w-full max-w-2xl flex-1 flex-col gap-10 px-5 pt-6 pb-10 has-data-bottom-bar:pb-0";

const button = `inline-flex items-center justify-center rounded-control px-5 font-semibold disabled:bg-disabled disabled:text-on-disabled ${focusRing}`;

// 메인 버튼: 한 화면에 하나만 써요.
export const mainButton = `${button} min-h-13 bg-primary text-on-primary`;
export const subButton = `${button} min-h-11 bg-secondary text-on-secondary`;

export const card = "rounded-card bg-card p-5";
// 누르면 열리는 카드
export const linkCard = `${card} block ${focusRing}`;

// 눌러서 고르는 칩. 바탕색은 쓰는 곳에서 정해요(카드 밖 bg-card, 카드 안 bg-background).
export const chip = `inline-flex min-h-11 items-center rounded-control text-sm ${focusRing}`;
export const chipSelected = "bg-selected font-semibold text-on-selected";

// 카드 안의 입력 칸. 오류가 있으면 Field가 빨간 테두리를 켜요.
export const field = `block min-h-13 w-full rounded-control bg-background px-5 py-3 placeholder:text-sub group-data-invalid:outline-2 group-data-invalid:outline-error ${focusRing}`;
