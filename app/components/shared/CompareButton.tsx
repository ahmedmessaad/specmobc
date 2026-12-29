'use client'

import type { CardPhone } from '@/lib/catalogRow'
import { useCompare } from '@/lib/compareStore'
import { MAX_COMPARE } from '@/lib/routing'

/** Adds a phone to the comparison, or takes it out again. The count in the header is the confirmation. */
export default function CompareButton({ phone, className = 'v3-btn is-line' }: { phone: CardPhone; className?: string }) {
  const { phones, add, remove } = useCompare()
  const added = phones.some(p => p.id === phone.id)
  const full = !added && phones.length >= MAX_COMPARE
  return (
    <button
      type="button"
      className={className}
      aria-pressed={added}
      disabled={full}
      aria-label={full ? `You already have ${MAX_COMPARE} phones to compare` : added ? `Remove ${phone.display_name} from compare` : `Add ${phone.display_name} to compare`}
      onClick={() => (added ? remove(phone.id) : add(phone))}
    >
      {added ? 'Added' : full ? `${MAX_COMPARE} added` : 'Compare'}
    </button>
  )
}
