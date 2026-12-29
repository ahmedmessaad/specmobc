/** The interface is black on white; colour belongs to the phones. `tile` sits behind photos, `pale` behind text. */
export interface Tint { tile: string; pale: string }

const TINTS: readonly Tint[] = [
  { tile: '#CFC8F6', pale: '#EBE8FC' },
  { tile: '#FFD0BF', pale: '#FFECE5' },
  { tile: '#C3DFF4', pale: '#E5F1FA' },
  { tile: '#FFC9CC', pale: '#FFE8E9' },
  { tile: '#CBE5D0', pale: '#E7F3E9' },
  { tile: '#F3DDAA', pale: '#FAF0D6' },
]

/** One colour per phone. A phone keeps its own colour unless an earlier phone in the list already took it. */
export function tintsFor(ids: number[]): Tint[] {
  const used = new Set<number>()
  return ids.map(id => {
    let i = id % TINTS.length
    while (used.has(i) && used.size < TINTS.length) i = (i + 1) % TINTS.length
    used.add(i)
    return TINTS[i]
  })
}
