type Source = { projectName: string; round: number };

// S5. 질문을 받은 곳을 한 줄로 보여 줘요.
// 한 번 받았으면 "A회사 · 1차", 여러 번이면 "2회 · A회사 1차, B회사 2차"
export function toSourceLabel(sources: Source[]): string {
  if (sources.length === 1) {
    return `${sources[0].projectName} · ${sources[0].round}차`;
  }
  const places = sources.map(
    (source) => `${source.projectName} ${source.round}차`,
  );
  return `${sources.length}회 · ${places.join(", ")}`;
}
