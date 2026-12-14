import {
  ALLOWED_DURATIONS,
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  STARTING_CREDITS,
} from '../data/seedData.js';
import {
  clearAndResetState,
  loadOrInitializeState,
  persistState,
} from './storageService.js';

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

function nextBookingId(state) {
  const seq = state.bookingSeq || 1000 + state.bookings.length + 1;
  state.bookingSeq = seq + 1;
  return `BK-${seq}`;
}

function nextTxId(state) {
  const seq = state.txSeq || state.ledger.length + 1;
  state.txSeq = seq + 1;
  return `TX-${String(seq).padStart(4, '0')}`;
}

function nextOfferId(state) {
  const seq = state.offerSeq || state.offers.length + 1;
  state.offerSeq = seq + 1;
  return `off-${seq}`;
}

function addNotification(state, memberId, title, message, now) {
  if (!Array.isArray(state.notifications)) state.notifications = [];
  state.notifications.unshift({
    id: `NOTIF-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    memberId,
    title,
    message,
    createdAt: now.toISOString(),
    read: false,
  });
  state.notifications = state.notifications.slice(0, 30);
}

// ---------- READ / DERIVED SELECTORS ----------

export function getLedger(memberId, state) {
  return state.ledger
    .filter((tx) => tx.memberId === memberId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getCurrentBalance(memberId, state) {
  return state.ledger
    .filter((tx) => tx.memberId === memberId)
    .reduce((sum, tx) => sum + Number(tx.signedAmount || 0), 0);
}

export function getWalletSummary(memberId, state) {
  const memberLedger = getLedger(memberId, state);
  const balance = memberLedger.reduce((sum, tx) => sum + Number(tx.signedAmount || 0), 0);

  const initialCredits = memberLedger
    .filter((tx) => tx.type === 'Initial Credit')
    .reduce((sum, tx) => sum + tx.signedAmount, 0);

  const totalEarned = memberLedger
    .filter((tx) => tx.type === 'Session Earning')
    .reduce((sum, tx) => sum + tx.signedAmount, 0);

  const totalSpent = memberLedger
    .filter((tx) => tx.type === 'Booking Debit')
    .reduce((sum, tx) => sum + Math.abs(tx.signedAmount), 0);

  const totalRefunded = memberLedger
    .filter((tx) => tx.type === 'Cancellation Refund' || tx.type === 'Partial Refund')
    .reduce((sum, tx) => sum + tx.signedAmount, 0);

  const heldCredits = state.bookings
    .filter((b) => b.learnerId === memberId && b.status === 'Booked')
    .reduce((sum, b) => sum + b.creditCost, 0);

  const pendingMentorEarnings = state.bookings
    .filter((b) => b.mentorId === memberId && b.status === 'Booked')
    .reduce((sum, b) => sum + b.creditCost, 0);

  return {
    balance,
    initialCredits,
    totalEarned,
    totalSpent,
    totalRefunded,
    heldCredits,
    pendingMentorEarnings,
    transactions: memberLedger,
  };
}

export function getSystemAudit(state) {
  const memberChecks = state.members.map((m) => {
    const balance = getCurrentBalance(m.id, state);
    return {
      memberId: m.id,
      name: m.name,
      balance,
      nonNegative: balance >= 0,
    };
  });

  const totalMemberBalances = memberChecks.reduce((sum, c) => sum + c.balance, 0);
  const totalHeldCredits = state.bookings
    .filter((b) => b.status === 'Booked')
    .reduce((sum, b) => sum + b.creditCost, 0);
  const totalForfeitedReserve = (state.forfeitedLedger || []).reduce(
    (sum, f) => sum + f.amount,
    0
  );
  const totalInitialGranted = state.ledger
    .filter((tx) => tx.type === 'Initial Credit')
    .reduce((sum, tx) => sum + tx.signedAmount, 0);

  const reconciled =
    memberChecks.every((c) => c.nonNegative) &&
    totalInitialGranted === totalMemberBalances + totalHeldCredits + totalForfeitedReserve;

  return {
    reconciled,
    totalInitialGranted,
    totalMemberBalances,
    totalHeldCredits,
    totalForfeitedReserve,
    memberChecks,
  };
}

export function isSlotOccupied(slotId, state) {
  return state.bookings.some(
    (b) => b.slotId === slotId && (b.status === 'Booked' || b.status === 'Completed')
  );
}

export function getAvailableSlots(offerId, state, now = new Date()) {
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer || !Array.isArray(offer.slots)) return [];

  const nowMs = now.getTime();
  return offer.slots
    .filter((slot) => {
      const startMs = new Date(slot.startTime).getTime();
      if (Number.isNaN(startMs) || startMs <= nowMs) return false;
      return !isSlotOccupied(slot.id, state);
    })
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}

export function getOfferRatingStats(offer, state) {
  const initial = Array.isArray(offer.initialRatings) ? offer.initialRatings : [];
  const submitted = (state.ratings || [])
    .filter((r) => r.offerId === offer.id)
    .map((r) => r.rating);
  const all = [...initial, ...submitted];
  if (all.length === 0) {
    return { averageRating: 0, ratingCount: 0 };
  }
  const sum = all.reduce((acc, val) => acc + Number(val), 0);
  return {
    averageRating: Number((sum / all.length).toFixed(2)),
    ratingCount: all.length,
  };
}

export function getMemberBookings(memberId, state) {
  return state.bookings
    .filter((b) => b.learnerId === memberId)
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}

export function getMentorBookings(mentorId, state) {
  return state.bookings
    .filter((b) => b.mentorId === mentorId)
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}

export function getRecommendedOffers(memberId, state, now = new Date()) {
  const memberBookings = state.bookings.filter((b) => b.learnerId === memberId);
  const bookedOfferIds = new Set(memberBookings.map((b) => b.offerId));
  const preferredCategories = new Set(
    memberBookings
      .map((b) => state.offers.find((o) => o.id === b.offerId)?.category)
      .filter(Boolean)
  );

  const candidates = state.offers
    .filter((o) => o.mentorId !== memberId)
    .map((offer) => {
      const openSlots = getAvailableSlots(offer.id, state, now);
      const stats = getOfferRatingStats(offer, state);
      const categoryMatch = preferredCategories.has(offer.category);
      const alreadyBookedOffer = bookedOfferIds.has(offer.id);
      const score =
        (openSlots.length > 0 ? 10 : -50) +
        (categoryMatch ? 5 : 0) +
        (!alreadyBookedOffer ? 2 : 0) +
        stats.averageRating;
      return { offer, openSlots, ...stats, categoryMatch, score };
    })
    .filter((item) => item.openSlots.length > 0)
    .sort((a, b) => b.score - a.score);

  return candidates.slice(0, 3);
}

export function getTopMentorsLeaderboard(state) {
  return state.members
    .map((member) => {
      const completedCount = state.bookings.filter(
        (b) => b.mentorId === member.id && b.status === 'Completed'
      ).length;
      const memberOffers = state.offers.filter((o) => o.mentorId === member.id);
      const allRatings = memberOffers.flatMap((offer) => {
        const init = offer.initialRatings || [];
        const sub = (state.ratings || [])
          .filter((r) => r.offerId === offer.id)
          .map((r) => r.rating);
        return [...init, ...sub];
      });
      const avgRating =
        allRatings.length > 0
          ? Number((allRatings.reduce((s, r) => s + r, 0) / allRatings.length).toFixed(2))
          : 0;
      return {
        member,
        completedCount,
        offerCount: memberOffers.length,
        avgRating,
      };
    })
    .sort((a, b) => b.completedCount - a.completedCount || b.avgRating - a.avgRating);
}

// ---------- STATE MUTATION COMMANDS (ATOMIC SERVICE OPERATIONS) ----------

export function initializeState(customStorage, now = new Date()) {
  return loadOrInitializeState(customStorage, now);
}

export function switchSelectedMember(state, memberId, customStorage) {
  const exists = state.members.some((m) => m.id === memberId);
  if (!exists) {
    return { ok: false, error: 'Selected member does not exist.', state };
  }
  const next = cloneState(state);
  next.selectedMemberId = memberId;
  persistState(next, customStorage);
  return { ok: true, state: next };
}

export function markNotificationsRead(state, memberId, customStorage) {
  const next = cloneState(state);
  next.notifications = (next.notifications || []).map((n) =>
    n.memberId === memberId ? { ...n, read: true } : n
  );
  persistState(next, customStorage);
  return { ok: true, state: next };
}

export function resetDemoData(customStorage, now = new Date()) {
  const fresh = clearAndResetState(customStorage, now);
  return {
    ok: true,
    state: fresh,
    message: 'Demo data has been reset to its initial state.',
  };
}

export function createOffer(
  state,
  { mentorId, title, description, category, level, duration, creditCost, slots },
  { customStorage, now = new Date() } = {}
) {
  const mentor = state.members.find((m) => m.id === mentorId);
  if (!mentor) {
    return { ok: false, error: 'Invalid mentor account.', state };
  }

  const cleanTitle = String(title || '').trim();
  const cleanDescription = String(description || '').trim();
  const numDuration = Number(duration);
  const numCost = Number(creditCost);

  if (!cleanTitle) {
    return { ok: false, error: 'Skill title cannot be empty.', state };
  }
  if (!cleanDescription) {
    return { ok: false, error: 'Skill description cannot be empty.', state };
  }
  if (!SKILL_CATEGORIES.includes(category)) {
    return { ok: false, error: 'Please select a valid skill category.', state };
  }
  if (!SKILL_LEVELS.includes(level)) {
    return { ok: false, error: 'Please select a valid difficulty level.', state };
  }
  if (!ALLOWED_DURATIONS.includes(numDuration)) {
    return { ok: false, error: 'Session duration must be 30 or 60 minutes.', state };
  }
  if (!Number.isInteger(numCost) || numCost < 1 || numCost > 5) {
    return { ok: false, error: 'Credit cost must be a whole number between 1 and 5.', state };
  }
  if (!Array.isArray(slots) || slots.length === 0) {
    return { ok: false, error: 'At least one valid future time slot is required.', state };
  }

  const nowMs = now.getTime();
  const seenStartMs = new Set();
  const normalizedSlots = [];

  for (let i = 0; i < slots.length; i += 1) {
    const rawStart = typeof slots[i] === 'string' ? slots[i] : slots[i]?.startTime;
    const startDate = new Date(rawStart);
    const startMs = startDate.getTime();

    if (!rawStart || Number.isNaN(startMs)) {
      return { ok: false, error: 'One or more time slots have an invalid date/time.', state };
    }
    if (startMs <= nowMs) {
      return { ok: false, error: 'All time slots must be in the future.', state };
    }
    if (seenStartMs.has(startMs)) {
      return { ok: false, error: 'Duplicate time slots are not allowed for the same offer.', state };
    }
    seenStartMs.add(startMs);
    normalizedSlots.push({
      id: `slot-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      startTime: startDate.toISOString(),
      endTime: new Date(startMs + numDuration * 60 * 1000).toISOString(),
    });
  }

  normalizedSlots.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

  const next = cloneState(state);
  const newOffer = {
    id: nextOfferId(next),
    mentorId: mentor.id,
    title: cleanTitle,
    description: cleanDescription,
    category,
    level,
    duration: numDuration,
    creditCost: numCost,
    initialRatings: [],
    createdAt: now.toISOString(),
    slots: normalizedSlots,
  };

  next.offers.unshift(newOffer);
  addNotification(
    next,
    mentor.id,
    'Skill Offer Published',
    `Your offer "${cleanTitle}" is now live in the Skill Marketplace with ${normalizedSlots.length} open slot(s).`,
    now
  );

  persistState(next, customStorage);
  return {
    ok: true,
    offer: newOffer,
    state: next,
    message: `Offer "${cleanTitle}" published successfully.`,
  };
}

export function bookSession(
  state,
  { learnerId, offerId, slotId },
  { customStorage, now = new Date() } = {}
) {
  const learner = state.members.find((m) => m.id === learnerId);
  const offer = state.offers.find((o) => o.id === offerId);

  if (!learner || !offer) {
    return { ok: false, error: 'Invalid member or skill offer.', state };
  }

  // VALIDATION 5 — Own Offer
  if (offer.mentorId === learnerId) {
    return {
      ok: false,
      error: 'You cannot book your own skill offer.',
      state,
    };
  }

  // VALIDATION 2 — Unavailable Slot (missing, occupied, or in the past)
  const slot = (offer.slots || []).find((s) => s.id === slotId);
  if (!slot) {
    return {
      ok: false,
      error: 'This slot is no longer available. Please select another time.',
      state,
    };
  }
  const slotStartMs = new Date(slot.startTime).getTime();
  const slotEndMs = new Date(slot.endTime).getTime();
  if (Number.isNaN(slotStartMs) || slotStartMs <= now.getTime() || isSlotOccupied(slot.id, state)) {
    return {
      ok: false,
      error: 'This slot is no longer available. Please select another time.',
      state,
    };
  }

  // VALIDATION 1 — Insufficient Credits
  const currentBalance = getCurrentBalance(learnerId, state);
  if (currentBalance < offer.creditCost) {
    return {
      ok: false,
      error: 'Insufficient credits. Please earn more credits before booking.',
      state,
    };
  }

  // VALIDATION 3 — Three Active Bookings
  const activeLearnerBookings = state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  );
  if (activeLearnerBookings.length >= 3) {
    return {
      ok: false,
      error: 'You have reached the maximum limit of 3 active bookings.',
      state,
    };
  }

  // VALIDATION 4 — Overlapping Sessions (compare actual start & end times)
  const hasOverlap = activeLearnerBookings.some((existing) => {
    const existingStart = new Date(existing.startTime).getTime();
    const existingEnd = new Date(existing.endTime).getTime();
    return slotStartMs < existingEnd && existingStart < slotEndMs;
  });
  if (hasOverlap) {
    return {
      ok: false,
      error: 'You already have another session scheduled during this time.',
      state,
    };
  }

  // Atomic state mutation: booking + ledger debit together
  const next = cloneState(state);
  const mentor = next.members.find((m) => m.id === offer.mentorId);
  const bookingId = nextBookingId(next);
  const txId = nextTxId(next);

  const newBooking = {
    id: bookingId,
    offerId: offer.id,
    learnerId,
    mentorId: offer.mentorId,
    slotId: slot.id,
    startTime: slot.startTime,
    endTime: slot.endTime,
    creditCost: offer.creditCost,
    status: 'Booked',
    createdAt: now.toISOString(),
    rated: false,
  };

  const debitEntry = {
    id: txId,
    memberId: learnerId,
    type: 'Booking Debit',
    signedAmount: -offer.creditCost,
    bookingId,
    description: `Booked "${offer.title}" with ${mentor ? mentor.name : 'Mentor'}`,
    createdAt: now.toISOString(),
  };

  next.bookings.push(newBooking);
  next.ledger.push(debitEntry);

  const newBalance = getCurrentBalance(learnerId, next);
  if (newBalance < 0) {
    return { ok: false, error: 'Transaction rejected: negative wallet balance is not allowed.', state };
  }

  addNotification(
    next,
    learnerId,
    'Session Booked',
    `Booking ${bookingId} confirmed for "${offer.title}". ${offer.creditCost} credit(s) held from your wallet.`,
    now
  );
  addNotification(
    next,
    offer.mentorId,
    'New Learner Booking',
    `${learner.name} booked "${offer.title}" (${bookingId}).`,
    now
  );

  persistState(next, customStorage);
  return {
    ok: true,
    booking: newBooking,
    ledgerEntry: debitEntry,
    newBalance,
    state: next,
    message: `Booking ${bookingId} confirmed! ${offer.creditCost} credit(s) debited.`,
  };
}

export function cancelSession(
  state,
  { bookingId, actorId },
  { customStorage, now = new Date() } = {}
) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.', state };
  }
  if (booking.learnerId !== actorId) {
    return { ok: false, error: 'Only the learner who booked this session can cancel it.', state };
  }
  if (booking.status === 'Completed') {
    return { ok: false, error: 'Completed sessions cannot be cancelled.', state };
  }
  if (booking.status === 'Cancelled') {
    return { ok: false, error: 'Cancelled sessions cannot be cancelled again.', state };
  }

  // Prevent duplicate refund transactions
  const alreadyRefunded = state.ledger.some(
    (tx) =>
      tx.bookingId === bookingId &&
      (tx.type === 'Cancellation Refund' || tx.type === 'Partial Refund')
  );
  if (alreadyRefunded) {
    return { ok: false, error: 'A refund has already been processed for this booking.', state };
  }

  const msUntilStart = new Date(booking.startTime).getTime() - now.getTime();
  const isFullRefund = msUntilStart >= TWO_HOURS_MS;
  const refundAmount = isFullRefund
    ? booking.creditCost
    : Math.floor(booking.creditCost / 2);
  const refundType = isFullRefund ? 'Cancellation Refund' : 'Partial Refund';
  const remainder = booking.creditCost - refundAmount;

  const next = cloneState(state);
  const targetBooking = next.bookings.find((b) => b.id === bookingId);
  const offer = next.offers.find((o) => o.id === booking.offerId);

  targetBooking.status = 'Cancelled';
  targetBooking.cancelledAt = now.toISOString();
  targetBooking.refundAmount = refundAmount;

  const refundTx = {
    id: nextTxId(next),
    memberId: booking.learnerId,
    type: refundType,
    signedAmount: refundAmount,
    bookingId,
    description: isFullRefund
      ? `Full cancellation refund for "${offer?.title || bookingId}" (>= 2h before start)`
      : `Partial 50% floor refund for late cancellation of "${offer?.title || bookingId}" (< 2h before start)`,
    createdAt: now.toISOString(),
  };
  next.ledger.push(refundTx);

  if (remainder > 0) {
    if (!Array.isArray(next.forfeitedLedger)) next.forfeitedLedger = [];
    next.forfeitedLedger.push({
      id: `FRF-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      bookingId,
      learnerId: booking.learnerId,
      amount: remainder,
      description: `Non-refundable late cancellation remainder for ${bookingId} (held in platform reserve, not paid to mentor)`,
      createdAt: now.toISOString(),
    });
  }

  const newBalance = getCurrentBalance(booking.learnerId, next);
  addNotification(
    next,
    booking.learnerId,
    'Session Cancelled',
    `Booking ${bookingId} cancelled. ${refundAmount} credit(s) refunded to your wallet.`,
    now
  );

  persistState(next, customStorage);
  return {
    ok: true,
    booking: targetBooking,
    refundAmount,
    remainder,
    refundType,
    newBalance,
    state: next,
    message: `Booking ${bookingId} cancelled. Refunded ${refundAmount} credit(s) (${refundType}).`,
  };
}

export function completeSession(
  state,
  { bookingId, actorId },
  { customStorage, now = new Date() } = {}
) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.', state };
  }
  if (booking.mentorId !== actorId) {
    return {
      ok: false,
      error: 'Only the mentor who owns this offer can complete the session.',
      state,
    };
  }
  if (booking.status === 'Cancelled') {
    return { ok: false, error: 'Cancelled sessions cannot be completed.', state };
  }
  if (booking.status === 'Completed') {
    return { ok: false, error: 'Completed sessions cannot be completed again.', state };
  }

  const startMs = new Date(booking.startTime).getTime();
  if (now.getTime() < startMs) {
    return {
      ok: false,
      error: 'Session cannot be completed before its scheduled start time.',
      state,
    };
  }

  // Prevent duplicate earning transactions
  const alreadyCredited = state.ledger.some(
    (tx) => tx.bookingId === bookingId && tx.type === 'Session Earning'
  );
  if (alreadyCredited) {
    return { ok: false, error: 'Mentor credits have already been transferred for this session.', state };
  }

  const next = cloneState(state);
  const targetBooking = next.bookings.find((b) => b.id === bookingId);
  const offer = next.offers.find((o) => o.id === booking.offerId);
  const learner = next.members.find((m) => m.id === booking.learnerId);

  targetBooking.status = 'Completed';
  targetBooking.completedAt = now.toISOString();

  const earningTx = {
    id: nextTxId(next),
    memberId: booking.mentorId,
    type: 'Session Earning',
    signedAmount: booking.creditCost,
    bookingId,
    description: `Earned for teaching "${offer?.title || bookingId}" to ${learner?.name || 'Learner'}`,
    createdAt: now.toISOString(),
  };
  next.ledger.push(earningTx);

  const newBalance = getCurrentBalance(booking.mentorId, next);
  addNotification(
    next,
    booking.mentorId,
    'Credits Earned',
    `Completed ${bookingId} ("${offer?.title || 'Session'}"). +${booking.creditCost} credit(s) added to your wallet.`,
    now
  );
  addNotification(
    next,
    booking.learnerId,
    'Session Completed — Rate Your Mentor',
    `Your session "${offer?.title || bookingId}" is complete. You can now submit a 1–5 star rating in My Sessions.`,
    now
  );

  persistState(next, customStorage);
  return {
    ok: true,
    booking: targetBooking,
    earned: booking.creditCost,
    newBalance,
    state: next,
    message: `Session ${bookingId} completed! +${booking.creditCost} credit(s) added to your balance.`,
  };
}

export function submitRating(
  state,
  { bookingId, actorId, rating },
  { customStorage, now = new Date() } = {}
) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.', state };
  }
  if (booking.learnerId !== actorId) {
    return { ok: false, error: 'Only the learner who booked this session can rate it.', state };
  }
  if (booking.status !== 'Completed') {
    return { ok: false, error: 'Only completed sessions can be rated.', state };
  }
  const alreadyRated =
    booking.rated || (state.ratings || []).some((r) => r.bookingId === bookingId);
  if (alreadyRated) {
    return { ok: false, error: 'You have already rated this completed session.', state };
  }

  const numericRating = Number(rating);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return { ok: false, error: 'Please select a valid rating between 1 and 5.', state };
  }

  const next = cloneState(state);
  const targetBooking = next.bookings.find((b) => b.id === bookingId);
  const offer = next.offers.find((o) => o.id === booking.offerId);

  targetBooking.rated = true;
  targetBooking.ratingValue = numericRating;

  const newRating = {
    id: `RAT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    bookingId,
    offerId: booking.offerId,
    learnerId: actorId,
    rating: numericRating,
    createdAt: now.toISOString(),
  };

  next.ratings.push(newRating);
  const updatedStats = offer ? getOfferRatingStats(offer, next) : { averageRating: numericRating, ratingCount: 1 };

  persistState(next, customStorage);
  return {
    ok: true,
    rating: newRating,
    averageRating: updatedStats.averageRating,
    ratingCount: updatedStats.ratingCount,
    state: next,
    message: `Thank you! Rated ${numericRating}/5 stars. Offer average is now ${updatedStats.averageRating.toFixed(1)}.`,
  };
}

export const SYSTEM_CONSTANTS = {
  STARTING_CREDITS,
  TWO_HOURS_MS,
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  ALLOWED_DURATIONS,
};
