import type { FullSpecificationsResponse, PhoneDetail } from './types'

export interface FitPoint { lead: string; text: string }

type FullSpecs = FullSpecificationsResponse['full_specifications']

/** One value from the spec sheet, for facts that have no field of their own. */
export function sheetValue(specs: FullSpecs, group: string, key: string): string | null {
  return specs?.specifications?.[group]?.[key] ?? null
}

/** Android or iOS version updates the maker promises, counted from launch. */
export function promisedUpdates(specs: FullSpecs): number | null {
  const raw = sheetValue(specs, 'Platform', 'Promised Android updates') ?? sheetValue(specs, 'Platform', 'Promised iOS updates')
  return raw != null && /^\d+$/.test(raw) ? Number(raw) : null
}

export function scoreWord(score: number): string {
  if (score >= 8.5) return 'Excellent'
  if (score >= 7.5) return 'Very good'
  if (score >= 6.5) return 'Good'
  if (score >= 5.5) return 'Fair'
  return 'Basic'
}

/**
 * Reasons to buy and to skip, each with the fact behind it. A missing spec never counts as
 * a bad one: a feature we have no record of is described as "not listed".
 */
export function buildFit(phone: PhoneDetail, specs: FullSpecs): { yes: FitPoint[]; no: FitPoint[] } {
  const yes: FitPoint[] = []
  const no: FitPoint[] = []
  const updates = promisedUpdates(specs)
  const hours = phone.eu_battery_hours
  const wired = phone.fast_charging_w
  const zoom = phone.optical_zoom_x
  const { weight_g: weight, screen_size: screen, battery_score: battery, performance_score: speed, display_score: display } = phone

  if (updates != null && updates >= 5) yes.push({ lead: 'Keep phones for years.', text: `The maker promises ${updates} major updates from launch.` })
  if (hours != null && hours >= 60) yes.push({ lead: 'Want long battery life.', text: `It lasts ${hours} hours per charge on the EU label.` })
  if (zoom != null && zoom >= 3) yes.push({ lead: 'Zoom in on things.', text: `It has a ${zoom}x optical zoom camera.` })
  if (speed != null && speed >= 8.5 && phone.chipset) yes.push({ lead: 'Play heavy games.', text: `The ${phone.chipset} scores ${speed.toFixed(1)} out of 10 for speed.` })
  if (screen != null && screen <= 6.3 && !phone.is_foldable) yes.push({ lead: 'Want a smaller phone.', text: `The screen is ${screen} inches${weight && weight <= 190 ? ` and it weighs ${weight} g` : ''}.` })
  else if (weight != null && weight <= 175) yes.push({ lead: 'Want a light phone.', text: `It weighs ${weight} g.` })
  if (wired != null && wired >= 60) yes.push({ lead: 'Charge in a hurry.', text: `Wired charging goes up to ${wired} W.` })
  if (sheetValue(specs, 'EU energy label', 'Drop resistance class') === 'A') yes.push({ lead: 'Drop phones.', text: 'It is class A for drops on the EU label.' })
  if (display != null && display >= 9) yes.push({ lead: 'Care about the screen.', text: `It scores ${display.toFixed(1)} out of 10 for its screen.` })

  const giveUp = phone.analysis?.weaknesses.find(w => w.trim())
  if (giveUp) no.push({ lead: '', text: giveUp })
  if (hours != null && hours <= 45) no.push({ lead: 'Need long battery life.', text: `It lasts ${hours} hours per charge on the EU label.` })
  else if (hours == null && battery != null && battery <= 5.5) no.push({ lead: 'Need long battery life.', text: `It scores ${battery.toFixed(1)} out of 10 for battery.` })
  if (phone.has_telephoto === false) no.push({ lead: 'Zoom a lot.', text: 'No zoom camera is listed in its specs.' })
  if (wired != null && wired <= 25) no.push({ lead: 'Charge in a hurry.', text: `Wired charging tops out at ${wired} W.` })
  if (updates != null && updates <= 3) no.push({ lead: 'Keep phones for years.', text: `The maker promises ${updates} major update${updates === 1 ? '' : 's'} from launch.` })
  if (speed != null && speed <= 5.5) no.push({ lead: 'Play heavy games.', text: `It scores ${speed.toFixed(1)} out of 10 for speed.` })
  if (screen != null && screen >= 6.8 && !phone.is_foldable) no.push({ lead: 'Want a small phone.', text: `The screen is ${screen} inches${weight ? ` and it weighs ${weight} g` : ''}.` })
  else if (weight != null && weight >= 205) no.push({ lead: 'Want a light phone.', text: `It weighs ${weight} g.` })
  if (phone.has_wireless_charging === false) no.push({ lead: 'Charge without a cable.', text: 'No wireless charging is listed in its specs.' })

  return { yes: yes.slice(0, 4), no: no.slice(0, 4) }
}
