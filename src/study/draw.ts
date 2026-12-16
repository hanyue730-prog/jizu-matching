export const groups = [
  ['C19', 'C20'],
  ['C21', 'C22'],
  ['C23', 'C24', 'C25', 'C26', 'C27'],
];
export function selectGroups<T extends { id: string; tags: string[]; verified: boolean; kind: string }>(
  items: T[],
  shuffle: (s: string[]) => string[],
) {
  const available = items.filter((m) => m.verified && m.kind === 'calc');
  return groups.map((g) => {
    const k = shuffle(g.filter((k) => available.some((q) => q.tags[0] === k)))[0];
    if (!k) throw Error('本组暂无合格原题');
    const id = shuffle(available.filter((q) => q.tags[0] === k).map((q) => q.id))[0];
    return available.find((q) => q.id === id)!;
  });
}
