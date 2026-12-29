import type { Guide } from '../types'

export const realPhoneDeal: Guide = {
  slug: 'how-to-spot-a-real-phone-deal',
  title: 'How to spot a real phone deal',
  metaTitle: 'How to Spot a Real Phone Deal: 5 Checks',
  description:
    'How to tell a real phone deal from a fake discount: check the usual price, the exact version, and the costs hidden inside carrier and trade-in offers.',
  lede: `A real phone deal is a price below what the phone usually sells for, on the exact version you want. The crossed-out price proves nothing. Here is how to check any offer in five minutes.`,
  field: 'd',
  published: '2026-11-29',
  updated: '2026-12-29',
  takeaways: [
    `A discount is real only against what the phone usually sells for, not against the crossed-out list price.`,
    `Compare the same storage size and the same regional edition, then count the true cost: bill credits, trade-in conditions and locked phones.`,
    `Set your own target price before you open the store, and walk away if it is not met.`,
  ],
  blocks: [
    { t: 'h2', id: 'real', text: `What a real deal looks like` },
    {
      t: 'p',
      text: `Stores show a crossed-out “was” price. That number is often the launch price from a year ago, which almost nobody has paid for months. A real deal is a price lower than what the phone sells for in other weeks. To test it, open the same version in two or three stores. If they all ask about the same, the sale is just the price. If one is clearly lower, check why: another edition, a locked phone or a marketplace seller.`,
    },
    {
      t: 'p',
      text: `Prices also move during a sale, so the first discount you see is not always the last. Waiting a day can help or hurt. That is the reason to decide on a number, not a feeling.`,
    },

    { t: 'h2', id: 'target', text: `Set your target price before you shop` },
    {
      t: 'p',
      text: `Take the lowest price you found for the version you want and decide what you would be happy to pay. As an example, if three stores ask 780, 800 and 830, a target of 760 is a fair test of a “big sale”. If the deal is at or below your target, buy. If it is above, close the tab. This turns “is this a good deal?” into a yes or no question, and it stops countdown timers from making the decision for you.`,
    },
    {
      t: 'p',
      text: `If the phone is new and every store asks the launch price, there is no way to prove a discount. In that case judge the phone against its closest rival at the same price, and read our guide on [whether to buy now or wait](/guides/buy-now-or-wait-galaxy-s27) for new flagships.`,
    },

    { t: 'h2', id: 'same', text: `Check you are comparing the same phone` },
    {
      t: 'ul',
      items: [
        `**Storage and memory.** A headline discount may apply to the smallest version. Prices step up with storage, so compare the version you would buy.`,
        `**Edition.** A US model, a European model and an imported China edition are not the same phone. Our guide to [China and global editions](/guides/china-version-vs-global-version) explains what can differ.`,
        `**New, open-box or refurbished.** A refurbished phone at a low price is a different purchase from a new one. See our guide to [buying a refurbished phone](/guides/buying-a-refurbished-phone).`,
        `**Locked or unlocked.** A carrier-locked phone is cheaper because it ties you to a network. An unlocked one works with any SIM.`,
      ],
    },

    { t: 'h2', id: 'hidden', text: `The costs hidden inside a deal` },
    {
      t: 'table',
      head: [`Deal type`, `How it works`, `What to check`],
      rows: [
        [`Straight discount`, `You pay less up front.`, `The return window, and whether the price includes tax. Shelf prices in the UK and EU include VAT. In the US, sales tax is usually added at checkout.`],
        [`Carrier bill credits`, `The discount arrives as monthly credits over 24 to 36 months.`, `Credits usually stop if you leave early, and the phone can stay locked until it is paid off.`],
        [`Trade-in offer`, `The price assumes your old phone in good condition.`, `The offer can drop if the phone fails inspection. Check your phone’s value in the [trade-in estimator](/tradein-estimate) first.`],
        [`Gift card bundle`, `You get store credit, not a lower price.`, `Credit helps only if you would shop at that store anyway.`],
        [`Open-box or refurbished`, `A cheaper unit with some history.`, `Battery health, warranty length and whether the phone is unlocked.`],
      ],
    },

    { t: 'h2', id: 'returns', text: `Your rights if you change your mind` },
    {
      t: 'ul',
      items: [
        `**UK and EU.** Buying online from a business usually gives you a 14-day right to cancel and return the item. Check the seller’s terms for details and for exceptions.`,
        `**United States and Canada.** There is generally no automatic right to return a phone. It depends on the store’s policy, so read it before you pay. Look for restocking fees and for rules about opened packaging.`,
        `**Marketplace sellers.** A third-party seller on a big store can have a different policy from the store itself. Check who is selling and shipping the phone.`,
      ],
    },

    { t: 'h2', id: 'when', text: `Where big discounts come from` },
    {
      t: 'p',
      text: `Phones tend to get cheaper at predictable moments: Black Friday and Cyber Monday, when a successor is announced, and during retailer sale events. In 2026 the pattern is less certain, because memory chips cost more and makers have been passing some of that on. A deep cut on a current model is worth taking seriously when it appears. Waiting for a deeper one is a gamble.`,
    },
    {
      t: 'best',
      title: `Highest-scoring phones up to $800`,
      budget: 800,
      limit: 3,
      note: `Check the current price in the store before you buy.`,
    },

    { t: 'h2', id: 'routine', text: `A five-step routine` },
    {
      t: 'ul',
      items: [
        `Write down your target price before you open any store.`,
        `Check the same version in two or three stores.`,
        `Confirm the exact version: storage, edition and lock status.`,
        `Add up the true cost, including credits, trade-in conditions and tax.`,
        `Read the return policy, then decide. If a deal fails any step, skip it.`,
      ],
    },
    {
      t: 'p',
      text: `Still undecided between two phones? [Compare](/compare) them side by side, or [find a phone](/phone-finder) with your budget and priorities and let the ranking narrow the list. If you plan to keep the phone for years, [how long a phone lasts](/guides/how-long-will-a-phone-last) shows why cost per year of support matters more than the sticker price.`,
    },
  ],
  related: ['buy-now-or-wait-galaxy-s27', 'buying-a-refurbished-phone', 'last-years-flagship-or-this-years-phone'],
}
