import type { Guide } from '../types'

export const smartScoreGuide: Guide = {
  slug: 'what-a-smart-score-means',
  title: 'What a Smart Score means, and how to use it',
  metaTitle: 'What a Smart Score Means and How to Use It',
  description:
    'A Smart Score rates every phone on one ten-point scale. What goes into it, what it cannot tell you, and five common ways to misread it.',
  lede: `A Smart Score is one number out of ten, on the same scale for every phone. Here is what goes into it, what it does not tell you, and the mistakes people make when they read it.`,
  field: 's',
  published: '2026-11-29',
  updated: '2026-12-29',
  takeaways: [
    `A Smart Score combines five parts: camera, performance, battery, display, and build and support.`,
    `Every phone is on the same scale, so scores can be compared directly. Price is not included.`,
    `Use the components and the price, not just the total.`,
  ],
  blocks: [
    { t: 'h2', id: 'parts', text: `What goes into the number` },
    {
      t: 'p',
      text: `The Smart Score combines five scores. Each one covers a part of the phone that buyers care about, and some count more than others.`,
    },
    {
      t: 'ul',
      items: [
        `**Camera (25%).** Light reaching the main sensor, stabilisation, zoom, ultrawide, video and selfie camera. Main camera megapixels are not used.`,
        `**Performance (25%).** The class of the chip, with a small adjustment for memory on Android.`,
        `**Battery (22%).** Official EU energy label hours where a phone has them, otherwise an estimate from battery and screen size, plus charging speed.`,
        `**Display (16%).** Panel type, refresh rate, brightness and sharpness.`,
        `**Build and support (12%).** Water and dust rating, EU drop and repair classes, and promised software updates.`,
      ],
    },

    { t: 'h2', id: 'how', text: `How the scores are produced` },
    {
      t: 'p',
      text: `Specs come from public manufacturer listings and phone databases. An AI model turns them into the five scores by following one fixed written rubric, and the best-of rankings are ordered from those scores. It is not given prices. Specmob does not run hands-on lab tests, and it does not accept payment for placement. Every brand is scored by the same rules. The [how we score](/methodology) page has the details.`,
    },
    {
      t: 'p',
      text: `That is a spec-based rating, and it has limits. It cannot measure shutter lag, software polish or how a battery behaves in your day. Treat the score as a well-organised starting point, not a verdict.`,
    },

    { t: 'h2', id: 'tiers', text: `Why every phone is on one scale` },
    {
      t: 'p',
      text: `A score that changes meaning with the price is hard to use, because you cannot compare two phones without knowing the group each was judged in. Specmob uses one scale instead. A flagship will usually score higher than a budget phone, because its hardware is better. To find a good deal, look for the highest score at the price you can pay.`,
    },

    { t: 'h2', id: 'mistakes', text: `Five ways to misread a score` },
    {
      t: 'ul',
      items: [
        `**Expecting a cheap phone to match a flagship.** A 6.5 can be a very good budget phone. Compare it with phones at the same price before you call it weak.`,
        `**Treating tiny gaps as meaningful.** A difference of a tenth of a point is noise. On the compare page, a gap under 0.3 is labelled close for this reason.`,
        `**Ignoring the components.** Two phones can share nearly the same total and be strong in different places. Look at the part you care about.`,
        `**Ignoring price.** A high score at a price you cannot reach is not an option. Check the current price in the store.`,
        `**Ignoring the edition.** A score applies to a specific edition. Our guide to [China and global versions](/guides/china-version-vs-global-version) shows how editions can differ.`,
      ],
    },

    { t: 'h2', id: 'example', text: `Similar totals, different phones` },
    {
      t: 'p',
      text: `Here is an invented example to show why components matter. Both phones score close to 8, but they get there differently.`,
    },
    {
      t: 'table',
      head: [`Component`, `Phone A`, `Phone B`],
      rows: [
        [`Camera`, `9`, `7`],
        [`Performance`, `8`, `9`],
        [`Battery`, `7`, `9`],
        [`Display`, `8`, `8`],
        [`Build`, `8`, `7`],
        [`Smart Score`, `8.0`, `8.1`],
      ],
    },
    {
      t: 'p',
      text: `A buyer who shoots a lot of photos should look at Phone A. A buyer who games and wants a long battery should look at Phone B. The total hides that difference, and the [compare page](/compare) shows it.`,
    },

    { t: 'h2', id: 'colours', text: `What the colours mean` },
    {
      t: 'p',
      text: `Scores use one colour scale across the site. Blue is 9.0 and above, dark green is 8.0 and above, light green is 7.0 and above, amber is 6.5 and above, and red is anything lower. The scale is the same on every page so you can scan a list quickly.`,
    },

    { t: 'h2', id: 'questions', text: `Questions people ask` },
    {
      t: 'p',
      text: `**Why is price not in the score?** Prices change every week and differ between countries. The score describes the phone, and you weigh it against the price in your own store.`,
    },
    {
      t: 'p',
      text: `**Can a score change?** Yes. Scores can change when a specification is corrected, when a new official figure is published, or when we update the rubric. If a score looks wrong to you, [tell us](/contact) and include the phone name and what looks off.`,
    },
    {
      t: 'p',
      text: `**Do affiliate links or ads affect scores?** No. Affiliate links never change a ranking or a score, and scores are produced the same way for every brand. See [Fund Specmob](/fund) for how the site pays its bills.`,
    },
    {
      t: 'p',
      text: `**Is a Smart Score a review?** No. A review reports what someone found after weeks of use. A Smart Score organises what a phone’s specifications say. Use it to build a shortlist, then read hands-on reviews for the finalists, especially on camera quality and software.`,
    },

    { t: 'h2', id: 'use', text: `How to use it well` },
    {
      t: 'ul',
      items: [
        `Decide your budget first.`,
        `Choose up to three priorities and let the [Phone Finder](/phone-finder) rank by them.`,
        `Open two or three finalists on the [compare page](/compare) and look at the components.`,
        `Check the current price in the store before you buy.`,
        `If you keep phones a long time, read [how long a phone lasts](/guides/how-long-will-a-phone-last) and weigh updates alongside the score.`,
      ],
    },
  ],
  related: ['how-long-will-a-phone-last', 'choose-a-phone-camera-by-what-you-shoot', 'last-years-flagship-or-this-years-phone'],
}
