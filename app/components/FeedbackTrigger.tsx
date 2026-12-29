'use client'

import { feedbackStore } from '@/lib/feedback-store'
import { c } from '@/lib/tokens'

export default function FeedbackTrigger({
  variant = 'nav',
}: {
  variant?: 'nav' | 'footer'
}) {
  if (variant === 'footer') {
    return (
      <button
        onClick={() => feedbackStore.open()}
        style={{
          height: 44,
          padding: '0 18px',
          fontSize: 16,
          fontWeight: 600,
          color: c.text1,
          background: '#fff',
          border: '1.5px solid #8B919A',
          borderRadius: 12,
          cursor: 'pointer',
        }}
      >
        Send feedback
      </button>
    )
  }

  // Nav variant: reads as a normal nav item, same visual weight as your
  // other links — deliberately not a button, not an icon-only bubble.
  return (
    <button
      onClick={() => feedbackStore.open()}
      style={{
        fontFamily: 'var(--font-serif)',
        fontSize: 15.5,
        fontWeight: 600,
        color: c.text2,
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        padding: 0,
        transition: 'color 0.15s',
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = c.text1 }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = c.text2 }}
    >
      Feedback
    </button>
  )
}
