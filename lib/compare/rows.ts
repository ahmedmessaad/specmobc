import type { ComparedPhone } from '@/lib/catalog'
import { formatStorage } from '@/app/components/phone-detail/PhoneSpecs'
import { promisedUpdates, sheetValue } from '@/lib/phoneFit'
import { formatUsd } from '@/lib/price'

export interface CompareRow {
  label: string
  /** The number that decides the row. Rows without it are never marked: megapixels and mAh do not say which phone is better. */
  rank?: (p: ComparedPhone) => number | null | undefined
  low?: boolean
  text: (p: ComparedPhone) => string | null | undefined
  big?: boolean
}

const unit = (v: number | null | undefined, u: string) => (v == null ? null : `${v}${u}`)
const ten = (v: number | null | undefined) => (v == null ? null : v.toFixed(1))
const yes = (v: boolean | null | undefined) => (v == null ? null : v ? 'Yes' : 'No')
const marks = (label: string, get: (p: ComparedPhone) => number | null | undefined): CompareRow => ({ label, rank: get, text: p => ten(get(p)), big: true })

export const COMPARE_GROUPS: { title: string; rows: CompareRow[] }[] = [
  {
    title: 'Scores out of 10',
    rows: [
      marks('Overall', p => p.phone.overall_score), marks('Camera', p => p.phone.camera_score), marks('Battery', p => p.phone.battery_score),
      marks('Speed', p => p.phone.performance_score), marks('Screen', p => p.phone.display_score), marks('Build', p => p.phone.build_score),
    ],
  },
  {
    title: 'Price and size',
    rows: [
      { label: 'Price', rank: p => p.phone.price_usd, low: true, text: p => (p.phone.price_usd != null ? formatUsd(p.phone.price_usd) : null), big: true },
      { label: 'Storage choices', text: p => p.phone.storage_options?.map(formatStorage).filter(Boolean).join(', ') },
      { label: 'Screen size', text: p => unit(p.phone.screen_size, ' in') },
      { label: 'Weight', rank: p => p.phone.weight_g, low: true, text: p => unit(p.phone.weight_g, ' g') },
      { label: 'Thickness', rank: p => p.phone.thickness_mm, low: true, text: p => unit(p.phone.thickness_mm, ' mm') },
    ],
  },
  {
    title: 'Camera',
    rows: [
      { label: 'Main camera', text: p => sheetValue(p.specs, 'Main Camera', 'Main') ?? unit(p.phone.main_camera_mp, ' MP') },
      { label: 'Zoom camera', rank: p => p.phone.optical_zoom_x, text: p => unit(p.phone.optical_zoom_x, 'x optical') ?? (p.phone.has_telephoto === false ? 'None listed' : null) },
      { label: 'Ultrawide camera', text: p => unit(p.phone.ultrawide_mp, ' MP') },
      { label: 'Selfie camera', text: p => unit(p.phone.selfie_mp, ' MP') },
      { label: '4K video', rank: p => p.phone.video_max_4k_fps, text: p => unit(p.phone.video_max_4k_fps, ' fps') },
    ],
  },
  {
    title: 'Battery',
    rows: [
      { label: 'EU label battery life', rank: p => p.phone.eu_battery_hours, text: p => unit(p.phone.eu_battery_hours, ' hours') },
      { label: 'Battery size', text: p => (p.phone.battery_capacity ? `${p.phone.battery_capacity.toLocaleString('en-US')} mAh` : null) },
      { label: 'Wired charging', rank: p => p.phone.fast_charging_w, text: p => unit(p.phone.fast_charging_w, ' W') },
      { label: 'Wireless charging', rank: p => p.phone.wireless_charging_w, text: p => unit(p.phone.wireless_charging_w, ' W') ?? (p.phone.has_wireless_charging ? 'Yes' : p.phone.has_wireless_charging === false ? 'None listed' : null) },
    ],
  },
  {
    title: 'Speed and software',
    rows: [
      { label: 'Chip', text: p => p.phone.chipset },
      { label: 'Memory', text: p => p.phone.ram_options?.map(r => `${r} GB`).join(', ') || unit(p.phone.ram_max_gb, ' GB') },
      { label: 'Refresh rate', rank: p => p.phone.refresh_rate_hz, text: p => unit(p.phone.refresh_rate_hz, ' Hz') },
      { label: 'Major updates promised', rank: p => promisedUpdates(p.specs), text: p => unit(promisedUpdates(p.specs), '') },
    ],
  },
  {
    title: 'Toughness and extras',
    rows: [
      { label: 'Water and dust', text: p => p.phone.water_resistance ?? sheetValue(p.specs, 'Body', 'Water and dust rating') },
      { label: 'EU drop class', text: p => sheetValue(p.specs, 'EU energy label', 'Drop resistance class') },
      { label: 'EU repair class', text: p => sheetValue(p.specs, 'EU energy label', 'Repair class') },
      { label: 'Tap to pay (NFC)', text: p => yes(p.phone.has_nfc) },
      { label: 'Headphone jack', text: p => yes(p.phone.has_headphone_jack) },
    ],
  },
]

/** Every phone that is best in a row. Empty when all are equal or a value is missing. */
export function bestIn(row: CompareRow, phones: ComparedPhone[]): number[] {
  if (!row.rank || phones.length < 2) return []
  const values = phones.map(row.rank)
  if (values.some(v => v == null)) return []
  const top = row.low ? Math.min(...(values as number[])) : Math.max(...(values as number[]))
  const best = values.flatMap((v, i) => (v === top ? [i] : []))
  return best.length < values.length ? best : []
}
