'use client'

import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { PhoneDetail } from '@/lib/types'

/** Gallery photos in order. The small card photo is used only when a phone has nothing else. */
export function galleryUrls(phone: Pick<PhoneDetail, 'images' | 'main_image_url'>): string[] {
  const sorted = [...(phone.images ?? [])].sort((a, b) => a.sort_order - b.sort_order).map(i => i.url)
  const gallery = [...new Set(sorted)].filter(url => url && url !== phone.main_image_url)
  if (gallery.length) return gallery
  return phone.main_image_url ? [phone.main_image_url] : []
}

const SWIPE_PX = 40

interface Props {
  name: string
  photos: string[]
  color: string
  /** Phones only: the big photo stays closed until a thumbnail is tapped, so it never fills the first screen. */
  open: boolean
  onOpen: (open: boolean) => void
}

export default function PhoneGallery({ name, photos, color, open, onOpen }: Props) {
  const [index, setIndex] = useState(0)
  const touchX = useRef<number | null>(null)
  if (!photos.length) return null

  const many = photos.length > 1
  const move = (by: number) => setIndex(i => (i + by + photos.length) % photos.length)

  return (
    <section className={`pg-gal${open ? ' is-open' : ''}`} aria-label={`Photos of the ${name}`}>
      <div
        className="pg-stage"
        style={{ background: color }}
        onTouchStart={e => { touchX.current = e.touches[0].clientX }}
        onTouchEnd={e => {
          const by = e.changedTouches[0].clientX - (touchX.current ?? e.changedTouches[0].clientX)
          if (many && Math.abs(by) > SWIPE_PX) move(by < 0 ? 1 : -1)
        }}
      >
        <img src={photos[index]} alt={many ? `${name}, photo ${index + 1}` : name} width={600} height={600} decoding="async" />
        {many && (
          <>
            <button type="button" className="pg-arrow is-prev" aria-label="Previous photo" onClick={() => move(-1)}><ChevronLeft size={24} aria-hidden="true" /></button>
            <button type="button" className="pg-arrow is-next" aria-label="Next photo" onClick={() => move(1)}><ChevronRight size={24} aria-hidden="true" /></button>
            <p className="pg-count" aria-live="polite">{index + 1} of {photos.length}</p>
          </>
        )}
        <button type="button" className="pg-shut v3-only-m" aria-label="Close photo" onClick={() => onOpen(false)}><X size={20} aria-hidden="true" /></button>
      </div>

      <div className={`pg-thumbs scrollbar-none${many ? '' : ' v3-only-m'}`} role="group" aria-label="Choose a photo">
        {photos.map((url, i) => (
          <button
            key={url}
            type="button"
            className="v3-tile"
            style={{ background: color }}
            aria-label={`Photo ${i + 1}`}
            aria-pressed={i === index}
            onClick={() => { setIndex(i); onOpen(true) }}
          >
            <img src={url} alt="" width={120} height={120} loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
    </section>
  )
}
