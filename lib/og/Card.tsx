import { ImageResponse } from 'next/og'
import { tintsFor } from '@/lib/tints'
import { COLORS, OG_SIZE, TEXT, Wordmark, fetchImageDataUri, fitImage, homepageOgFallback, loadOgFonts } from './shared'

export interface CardData {
  title: string
  /** One short line under the title. */
  line: string
  phones: { id: number; main_image_url?: string | null }[]
}

const PAD = 56
const BOX_H = 400

/** Every share card: the name on the left, up to three phones on their colours on the right. */
export async function shareCard(load: () => Promise<CardData | null>): Promise<Response> {
  try {
    const data = await load()
    if (!data) return homepageOgFallback()
    const phones = data.phones.slice(0, 3)
    const boxW = phones.length > 2 ? 178 : phones.length > 1 ? 230 : 380
    const inner = { w: boxW - 32, h: BOX_H - 32 }
    const [fonts, images] = await Promise.all([loadOgFonts(), Promise.all(phones.map(p => fetchImageDataUri(p.main_image_url, 640)))])
    const tints = tintsFor(phones.map(p => p.id))
    const longest = Math.max(...data.title.split(/\s+/).map(w => w.length))
    const size = Math.min(data.title.length <= 16 ? 84 : data.title.length <= 30 ? 68 : data.title.length <= 48 ? 54 : 44, Math.floor(480 / (longest * 0.58)))

    return new ImageResponse(
      (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: PAD, background: COLORS.bg, fontFamily: TEXT, fontWeight: 700, color: COLORS.ink }}>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 490, height: '100%' }}>
            <Wordmark size={50} />
            <div style={{ display: 'flex', flexDirection: 'column', paddingBottom: 50 }}>
              <div style={{ display: 'flex', fontSize: size, lineHeight: 1.04, letterSpacing: size * -0.03 }}>{data.title}</div>
              <div style={{ display: 'flex', marginTop: 22, fontSize: 30, lineHeight: 1.3, color: COLORS.soft }}>{data.line}</div>
            </div>
          </div>
          <div style={{ display: 'flex' }}>
            {phones.map((p, i) => {
              const img = images[i]
              const at = fitImage(img, inner.w - 28, inner.h - 28)
              return (
                <div key={p.id} style={{ display: 'flex', width: boxW, height: BOX_H, marginLeft: i ? 14 : 0, padding: 16, borderRadius: 32, background: tints[i].tile }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: inner.w, height: inner.h, borderRadius: 20, background: '#FFFFFF' }}>
                    {img && at ? <img src={img.uri} alt="" width={at.w} height={at.h} /> : null}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ),
      { ...OG_SIZE, fonts },
    )
  } catch (err) {
    console.error('Share card failed:', err)
    return homepageOgFallback()
  }
}
