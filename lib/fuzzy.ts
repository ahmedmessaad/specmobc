/** Edits between two words, where swapping two neighbouring letters counts as one. */
function distance(a: string, b: string): number {
  const rows = [Array.from({ length: b.length + 1 }, (_, i) => i)]
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      let d = Math.min(rows[i - 1][j] + 1, row[j - 1] + 1, rows[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, rows[i - 2][j - 2] + 1)
      row.push(d)
    }
    rows.push(row)
  }
  return rows[a.length][b.length]
}

/** The closest known word to a mistyped one, or null when nothing is near enough. */
export function nearest(word: string, known: Iterable<string>): string | null {
  const allowed = word.length >= 7 ? 2 : 1
  let best: string | null = null
  let at = allowed + 1
  for (const k of known) {
    if (k === word) return word
    if (Math.abs(k.length - word.length) > allowed) continue
    const d = distance(word, k)
    if (d < at) { at = d; best = k }
  }
  return best
}
