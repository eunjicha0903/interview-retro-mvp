export type SearchParams = Promise<{ q?: string | string[] }>;

// 주소의 ?q= 값을 검색어로 바꿔요. 띄어쓰기만 있으면 검색하지 않은 것으로 봐요.
export async function readQuery(searchParams: SearchParams): Promise<string> {
  const { q } = await searchParams;
  return (Array.isArray(q) ? q[0] : (q ?? "")).trim().slice(0, 200);
}
