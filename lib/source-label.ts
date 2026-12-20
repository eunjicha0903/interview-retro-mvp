type Source = { projectName: string; round: number | null };

// S15. 받은 곳 하나를 글로 바꿔요. 차수가 없으면 회사 이름만 보여 줘요.
export function toPlace(source: Source, separator = " "): string {
  if (source.round === null) return source.projectName;
  return `${source.projectName}${separator}${source.round}차`;
}

// S5. 질문을 받은 곳을 한 줄로 보여 줘요.
// 한 번 받았으면 "A회사 · 1차", 여러 번이면 "2회 · A회사 1차, B회사 2차"
export function toSourceLabel(sources: Source[]): string {
  if (sources.length === 1) return toPlace(sources[0], " · ");
  const places = sources.map((source) => toPlace(source));
  return `${sources.length}회 · ${places.join(", ")}`;
}

// 프로젝트 화면처럼 회사가 정해진 곳에서는 차수만 보여 줘요. 예: "1차, 2차"
export function toRounds(sources: Pick<Source, "round">[]): string {
  return sources
    .filter((source) => source.round !== null)
    .map((source) => `${source.round}차`)
    .join(", ");
}
