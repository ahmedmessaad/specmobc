import { categoryAnswer, categoryQuestion } from '@/lib/categoryCopy'
import type { CategoryDetail } from '@/lib/types'

// Server-rendered quick answer for the ranking's question ("Which phone has the best camera?").
// Uses the classes already defined by CategoryPageClient, so it adds no CSS of its own.
export default function CategoryAnswers({ data, year }: { data: CategoryDetail; year: number }) {
  const question = categoryQuestion(data, year)
  const answer = categoryAnswer(data, year)
  if (!question || !answer) return null

  return (
    <section aria-label="Quick answer" className="cp-section">
      <h2 className="cp-h2">{question}</h2>
      <p className="cp-method-text">{answer}</p>
    </section>
  )
}
