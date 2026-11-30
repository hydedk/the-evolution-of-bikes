import { promotionIsDue, promotionLanguages } from './storyPromotion.mjs';

// The common release includes the reviewed translations. Scheduled stories keep
// their original approval, date and time; a translation alone never releases one.
export function releasedGermanStorySlugs(translations, plan, now = new Date()) {
  const entries = new Map(plan.entries.map(entry => [entry.slug, entry]));
  return new Set(Object.keys(translations).filter(slug => {
    const entry = entries.get(slug);
    return !entry || (promotionIsDue(entry, plan, now) && promotionLanguages(entry).includes('de'));
  }));
}
