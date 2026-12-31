/** Only what the phone page adds to app/v3.css. */
export const PHONE_CSS = `
.pg-top { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 0 60px; padding-top: 14px; align-items: start; }
.pg-buy { grid-column: 2; grid-row: 1; display: grid; gap: 20px; min-width: 0; padding-top: 10px; }
.pg-gal { grid-column: 1; grid-row: 1; display: grid; gap: 12px; min-width: 0; }
.pg-score { display: flex; align-items: center; gap: 12px; margin-top: 16px; font-weight: 600; }
.pg-price { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 14px 16px; padding-top: 20px; border-top: 1px solid var(--border); }
.pg-price > p { display: grid; gap: 4px; }
.pg-price b { font-size: 40px; line-height: 1; font-stretch: 86%; letter-spacing: -.03em; }
.pg-sizes { display: flex; flex-wrap: wrap; gap: 8px; }
.pg-cta { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.pg-cta.is-single { grid-template-columns: 1fr; }
.pg-fine { display: grid; gap: 6px; font-size: 15px; line-height: 1.45; color: var(--text-2); }
.pg-stores a { display: inline-block; padding: 4px 0; color: var(--text-1); font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }

.pg-stage { position: relative; aspect-ratio: 1 / .94; border-radius: 22px; overflow: hidden; }
.pg-stage img { width: 100%; height: 100%; padding: 34px; object-fit: contain; mix-blend-mode: multiply; }
.pg-arrow { position: absolute; top: 50%; width: 52px; height: 52px; margin-top: -26px; display: grid; place-items: center; border-radius: 50%; background: #fff; }
.pg-arrow:hover { outline: 2px solid var(--text-1); }
.pg-arrow.is-prev { left: 14px; }
.pg-arrow.is-next { right: 14px; }
.pg-count { position: absolute; left: 14px; bottom: 14px; padding: 4px 10px; border-radius: 9px; background: #fff; font-size: 15px; font-weight: 600; }
.pg-thumbs { display: flex; gap: 8px; scrollbar-width: none; }
.pg-thumbs::-webkit-scrollbar { display: none; }
.pg-thumbs .v3-tile { flex: 1 1 0; min-width: 0; max-width: 110px; height: 88px; padding: 7px; border: 2px solid transparent; }
.pg-thumbs .v3-tile[aria-pressed="true"] { border-color: var(--text-1); }

.pg-newer { font-weight: 600; }
.pg-newer a { text-decoration: underline; text-underline-offset: 3px; }
.pg-nolink { font-weight: 600; }
.pg-how { margin-top: 12px; }
.pg-bar { display: none; }

.pg-jump { display: flex; gap: 28px; margin-top: 40px; border-block: 1px solid var(--border); }
.pg-jump a { display: flex; align-items: center; min-height: 56px; font-weight: 600; }
.pg-jump a:hover { text-decoration: underline; text-underline-offset: 3px; }

.pg-first { padding-top: 56px; }
.pg-yn { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 400px), 1fr)); gap: 28px; }
.pg-yn > div { padding: 30px 32px; border-radius: 20px; background: var(--surface); }
.pg-yn h3 { margin-bottom: 16px; font-size: 24px; line-height: 1.25; font-weight: 650; }

.pg-marks { --unit: 16px; display: grid; gap: 8px; align-items: end; }
.pg-marks li { display: flex; flex-direction: column; justify-content: flex-end; gap: 2px; min-height: 66px; padding: 14px 18px; border-radius: 16px; }
.pg-marks b { font-size: 34px; line-height: 1; font-stretch: 86%; letter-spacing: -.03em; }
.pg-marks span { font-weight: 600; }
.pg-facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 40px; margin-top: 36px; }
.pg-facts div { padding: 18px 0 24px; border-top: 1px solid var(--border); }
.pg-facts dt { color: var(--text-2); }
.pg-facts dd { margin: 4px 0; font-size: 24px; line-height: 1.2; font-weight: 700; font-stretch: 88%; letter-spacing: -.02em; }
.pg-facts dd + dd { font-size: 16px; line-height: 1.45; font-weight: 400; font-stretch: 100%; letter-spacing: 0; }

.pg-vs { width: 100%; table-layout: fixed; border-collapse: separate; border-spacing: 0 8px; }
.pg-vs thead th { padding: 14px 16px 16px; font-size: 18px; line-height: 1.2; font-weight: 700; text-align: left; vertical-align: bottom; border-radius: 16px; border: 4px solid var(--bg); border-width: 0 4px; background-clip: padding-box; }
.pg-vs thead .v3-tile { height: 120px; margin-bottom: 12px; }
.pg-vs thead a { text-decoration: underline; text-underline-offset: 3px; text-decoration-thickness: 1px; }
.pg-vs tbody td { padding: 13px 16px; background: var(--surface); border-radius: 14px; border: 4px solid var(--bg); border-width: 0 4px; background-clip: padding-box; }
.pg-vs thead small { display: block; margin-top: 4px; font-size: 13px; font-weight: 500; color: var(--text-2); }
.pg-vs tbody td svg { display: inline-block; margin-left: 6px; vertical-align: -2px; }
.pg-vs tbody th { font-weight: 500; text-align: left; color: var(--text-2); }
.pg-links { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }

.pg-next { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); gap: 56px; }
.pg-next .is-text a { min-height: 64px; }

@media (max-width: 820px) {
  .pg-top { display: flex; flex-direction: column; gap: 18px; padding-top: 4px; }
  .pg-buy, .pg-gal { width: 100%; }
  .pg-buy { gap: 14px; padding-top: 0; }
  .pg-title { display: grid; grid-template-columns: minmax(0, 1fr) 104px; gap: 14px; align-items: center; }
  .pg-title > :only-child { grid-column: 1 / -1; }
  .pg-score { gap: 10px; margin-top: 12px; font-size: 15px; line-height: 1.25; }
  .pg-mini { width: 104px; }
  .pg-mini .v3-tile { height: 122px; padding: 9px; border-radius: 16px; }
  .pg-mini em { display: block; margin-top: 5px; font-size: 14px; font-style: normal; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
  .pg-price { gap: 10px; padding-top: 0; border-top: 0; }
  .pg-price b { font-size: 32px; }
  .pg-price .v3-small { font-size: 14px; }
  .pg-sizes .v3-chip { padding: 0 12px; }
  .pg-fine { font-size: 14px; }
  .pg-stage { display: none; aspect-ratio: 1 / 1.02; }
  .pg-gal.is-open .pg-stage { display: block; }
  .pg-stage img { padding: 26px; }
  .pg-shut { position: absolute; top: 10px; right: 10px; width: 44px; height: 44px; display: grid; place-items: center; border-radius: 50%; background: #fff; }
  .pg-thumbs { margin: 0 calc(-1 * var(--page-px)); padding: 0 var(--page-px) 4px; overflow-x: auto; }
  .pg-thumbs .v3-tile { flex: 0 0 104px; height: 120px; border-radius: 14px; }
  .pg-jump { justify-content: space-between; gap: 0; margin-top: 22px; }
  .pg-jump a { min-height: 50px; font-size: 15px; }
  .pg-yn { gap: 10px; }
  .pg-yn > div { padding: 22px 20px; border-radius: 16px; }
  .pg-yn h3 { margin-bottom: 12px; font-size: 21px; }
  .pg-marks { --unit: 13px; gap: 4px; }
  .pg-marks li { align-items: center; min-height: 52px; padding: 8px 4px; border-radius: 10px; }
  .pg-marks b { font-size: 21px; }
  .pg-marks span { font-size: 13px; font-stretch: 88%; }
  .pg-facts { grid-template-columns: 1fr 1fr; gap: 0 18px; margin-top: 24px; }
  .pg-facts div { padding: 12px 0 16px; }
  .pg-facts dd { font-size: 19px; }
  .pg-facts dd + dd { font-size: 14.5px; }
  .pg-vs { border-spacing: 0 4px; }
  .pg-vs tr.v3-only-m { display: table-row; }
  .pg-vs thead th { padding: 10px 8px 12px; font-size: 15px; border-width: 0 2px; border-radius: 14px; overflow-wrap: anywhere; }
  .pg-vs thead .v3-tile { height: 84px; margin-bottom: 8px; }
  .pg-vs tbody th { padding-top: 8px; font-size: 14px; }
  .pg-vs tbody td { padding: 10px 10px; border-width: 0 2px; border-radius: 11px; font-size: 15px; }
  .pg-links { display: grid; }
  .pg-next { gap: 56px; }
  .pg { padding-bottom: 76px; }
  .pg-bar { position: fixed; z-index: 40; left: 0; right: 0; bottom: 0; display: flex; align-items: center; gap: 12px; padding: 10px var(--page-px) calc(10px + env(safe-area-inset-bottom)); border-top: 1px solid var(--border); background: #fff; }
  .pg-bar p { flex: 1; min-width: 0; display: grid; line-height: 1.25; font-size: 15px; }
  .pg-bar b { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .pg-bar .v3-btn { flex: none; min-height: 48px; padding: 0 18px; }
}
@media (prefers-reduced-motion: reduce) { .v3-fold summary svg { transition: none; } }
`
