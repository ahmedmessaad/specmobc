import Link from 'next/link'
import type { CardPhone } from '@/lib/catalogRow'
import CompareButton from './CompareButton'
import PhotoTile from './PhotoTile'
import Price from './Price'

export default function PhoneCard({ phone, color }: { phone: CardPhone; color: string }) {
  return (
    <li className="pc">
      <Link href={phone.path} prefetch={false}>
        <PhotoTile phone={phone} color={color} />
        <b>{phone.display_name}</b>
      </Link>
      <p>{phone.overall_score != null && <span className="v3-score">{phone.overall_score.toFixed(1)}</span>}<Price usd={phone.price_usd} /></p>
      <CompareButton phone={phone} className="v3-btn is-line is-small" />
    </li>
  )
}
