import { getAvailableSlots, getOfferRatingStats } from '../services/skillSwapService.js';

export function filterAndSortOffers(
  offers,
  state,
  { search = '', category = 'All', level = 'All', sortBy = 'rating-desc', now = new Date() }
) {
  const query = search.trim().toLowerCase();
  const memberById = new Map(state.members.map((m) => [m.id, m]));

  const enriched = offers
    .map((offer) => {
      const mentor = memberById.get(offer.mentorId);
      const openSlots = getAvailableSlots(offer.id, state, now);
      const { averageRating, ratingCount } = getOfferRatingStats(offer, state);
      return {
        offer,
        mentor,
        openSlots,
        openSlotCount: openSlots.length,
        averageRating,
        ratingCount,
      };
    })
    .filter((item) => {
      if (category !== 'All' && item.offer.category !== category) return false;
      if (level !== 'All' && item.offer.level !== level) return false;
      if (query) {
        const titleMatch = item.offer.title.toLowerCase().includes(query);
        const mentorMatch = (item.mentor?.name || '').toLowerCase().includes(query);
        if (!titleMatch && !mentorMatch) return false;
      }
      return true;
    });

  enriched.sort((a, b) => {
    switch (sortBy) {
      case 'cost-asc':
        return a.offer.creditCost - b.offer.creditCost || b.averageRating - a.averageRating;
      case 'cost-desc':
        return b.offer.creditCost - a.offer.creditCost || b.averageRating - a.averageRating;
      case 'rating-asc':
        return a.averageRating - b.averageRating || a.offer.creditCost - b.offer.creditCost;
      case 'rating-desc':
      default:
        return b.averageRating - a.averageRating || b.ratingCount - a.ratingCount;
    }
  });

  return enriched;
}
