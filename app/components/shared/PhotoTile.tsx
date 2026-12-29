import type { Phone } from '@/lib/types'

/** A phone photo on its colour. The name is always written next to it, so the photo needs no alt text. */
export default function PhotoTile({ phone, color, first }: { phone: Pick<Phone, 'main_image_url'>; color: string; first?: boolean }) {
  return (
    <span className="v3-tile" style={{ background: color }}>
      {phone.main_image_url && <img src={phone.main_image_url} alt="" width={120} height={150} loading={first ? 'eager' : 'lazy'} decoding="async" />}
    </span>
  )
}
