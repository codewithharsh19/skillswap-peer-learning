import assert from 'node:assert/strict';
import {
  bookSession,
  cancelSession,
  completeSession,
  createOffer,
  getAvailableSlots,
  getCurrentBalance,
  getOfferRatingStats,
  getSystemAudit,
  initializeState,
  resetDemoData,
  submitRating,
  switchSelectedMember,
} from '../src/services/skillSwapService.js';
import { filterAndSortOffers } from '../src/utils/marketplaceFilters.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
}

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

const baseNow = new Date('2026-12-14T10:00:00.000Z');

test('TEST 1: Book a 3-credit session with 10 credits -> balance becomes 7', () => {
  const storage = createMemoryStorage();
  let state = initializeState(storage, baseNow);
  assert.equal(getCurrentBalance('mem-harsh', state), 10);

  const res = bookSession(
    state,
    { learnerId: 'mem-harsh', offerId: 'off-4', slotId: 'slot-off4-2' },
    { customStorage: storage, now: baseNow }
  );
  assert.equal(res.ok, true);
  assert.equal(res.newBalance, 7);
  assert.equal(getCurrentBalance('mem-harsh', res.state), 7);
  assert.equal(getSystemAudit(res.state).reconciled, true);
});

test('TEST 2: Attempt 5-credit booking with 4 credits -> rejected', () => {
  const storage = createMemoryStorage();
  let state = initializeState(storage, baseNow);
  // Harsh books 3 credits (bal 7) + 3 credits (bal 4)
  state = bookSession(
    state,
    { learnerId: 'mem-harsh', offerId: 'off-4', slotId: 'slot-off4-2' },
    { customStorage: storage, now: baseNow }
  ).state;
  state = bookSession(
    state,
    { learnerId: 'mem-harsh', offerId: 'off-10', slotId: 'slot-off10-2' },
    { customStorage: storage, now: baseNow }
  ).state;
  assert.equal(getCurrentBalance('mem-harsh', state), 4);

  const res = bookSession(
    state,
    { learnerId: 'mem-harsh', offerId: 'off-11', slotId: 'slot-off11-1' },
    { customStorage: storage, now: baseNow }
  );
  assert.equal(res.ok, false);
  assert.equal(res.error, 'Insufficient credits. Please earn more credits before booking.');
  assert.equal(getCurrentBalance('mem-harsh', res.state), 4);
});

test('TEST 3: Attempt to book own offer -> rejected', () => {
  const storage = createMemoryStorage();
  const state = initializeState(storage, baseNow);
  const res = bookSession(
    state,
    { learnerId: 'mem-harsh', offerId: 'off-1', slotId: 'slot-off1-1' },
    { customStorage: storage, now: baseNow }
  );
  assert.equal(res.ok, false);
  assert.equal(res.error, 'You cannot book your own skill offer.');
});

test('TEST 4: Attempt to book an already occupied slot -> rejected', () => {
  const storage = createMemoryStorage();
  let state = initializeState(storage, baseNow);
  state = bookSession(
    state,
    { learnerId: 'mem-harsh', offerId: 'off-4', slotId: 'slot-off4-2' },
    { customStorage: storage, now: baseNow }
  ).state;

  const res = bookSession(
    state,
    { learnerId: 'mem-aman', offerId: 'off-4', slotId: 'slot-off4-2' },
    { customStorage: storage, now: baseNow }
  );
  assert.equal(res.ok, false);
  assert.equal(res.error, 'This slot is no longer available. Please select another time.');
});

test('TEST 5: Hold 3 active bookings and attempt a fourth -> rejected', () => {
  const storage = createMemoryStorage();
  let state = initializeState(storage, baseNow);
  // Priya books 3 low-cost non-overlapping sessions
  state = bookSession(
    state,
    { learnerId: 'mem-priya', offerId: 'off-7', slotId: 'slot-off7-1' },
    { customStorage: storage, now: baseNow }
  ).state;
  state = bookSession(
    state,
    { learnerId: 'mem-priya', offerId: 'off-12', slotId: 'slot-off12-1' },
    { customStorage: storage, now: baseNow }
  ).state;
  state = bookSession(
    state,
    { learnerId: 'mem-priya', offerId: 'off-9', slotId: 'slot-off9-1' },
    { customStorage: storage, now: baseNow }
  ).state;

  const res = bookSession(
    state,
    { learnerId: 'mem-priya', offerId: 'off-3', slotId: 'slot-off3-2' },
    { customStorage: storage, now: baseNow }
  );
  assert.equal(res.ok, false);
  assert.equal(res.error, 'You have reached the maximum limit of 3 active bookings.');
});

test('TEST 6: Attempt to book overlapping sessions -> rejected', () => {
  const storage = createMemoryStorage();
  let state = initializeState(storage, baseNow);
  // off-4 slot-off4-2 and off-10 slot-off10-1 are both Day +1 at 15:00
  state = bookSession(
    state,
    { learnerId: 'mem-harsh', offerId: 'off-4', slotId: 'slot-off4-2' },
    { customStorage: storage, now: baseNow }
  ).state;

  const res = bookSession(
    state,
    { learnerId: 'mem-harsh', offerId: 'off-10', slotId: 'slot-off10-1' },
    { customStorage: storage, now: baseNow }
  );
  assert.equal(res.ok, false);
  assert.equal(res.error, 'You already have another session scheduled during this time.');
});

test('TEST 7: Cancel a 3-credit booking 5 hours before start -> refund 3 credits', () => {
  const storage = createMemoryStorage();
  let state = initializeState(storage, baseNow);
  const booked = bookSession(
    state,
    { learnerId: 'mem-harsh', offerId: 'off-4', slotId: 'slot-off4-2' },
    { customStorage: storage, now: baseNow }
  );
  state = booked.state;
  const startMs = new Date(booked.booking.startTime).getTime();
  const fiveHoursBefore = new Date(startMs - 5 * 60 * 60 * 1000);

  const cancelled = cancelSession(
    state,
    { bookingId: booked.booking.id, actorId: 'mem-harsh' },
    { customStorage: storage, now: fiveHoursBefore }
  );
  assert.equal(cancelled.ok, true);
  assert.equal(cancelled.refundAmount, 3);
  assert.equal(cancelled.refundType, 'Cancellation Refund');
  assert.equal(cancelled.newBalance, 10);
  assert.equal(getSystemAudit(cancelled.state).reconciled, true);
});

test('TEST 8: Cancel a 3-credit booking 1 hour before start -> refund 1 credit', () => {
  const storage = createMemoryStorage();
  let state = initializeState(storage, baseNow);
  const booked = bookSession(
    state,
    { learnerId: 'mem-harsh', offerId: 'off-4', slotId: 'slot-off4-2' },
    { customStorage: storage, now: baseNow }
  );
  state = booked.state;
  const startMs = new Date(booked.booking.startTime).getTime();
  const oneHourBefore = new Date(startMs - 1 * 60 * 60 * 1000);

  const cancelled = cancelSession(
    state,
    { bookingId: booked.booking.id, actorId: 'mem-harsh' },
    { customStorage: storage, now: oneHourBefore }
  );
  assert.equal(cancelled.ok, true);
  assert.equal(cancelled.refundAmount, 1);
  assert.equal(cancelled.remainder, 2);
  assert.equal(cancelled.refundType, 'Partial Refund');
  assert.equal(cancelled.newBalance, 8);
  assert.equal(getCurrentBalance('mem-priya', cancelled.state), 10); // Mentor never receives remainder
  assert.equal(getSystemAudit(cancelled.state).reconciled, true);
});

test('TEST 9 & 10 & 11 & 12: Completion rules and rating rules (TEST 13 & 14)', () => {
  const storage = createMemoryStorage();
  let state = initializeState(storage, baseNow);

  // TEST 10: Attempt completion before session start -> rejected
  const futureBooked = bookSession(
    state,
    { learnerId: 'mem-harsh', offerId: 'off-4', slotId: 'slot-off4-2' },
    { customStorage: storage, now: baseNow }
  );
  state = futureBooked.state;
  const earlyComplete = completeSession(
    state,
    { bookingId: futureBooked.booking.id, actorId: 'mem-priya' },
    { customStorage: storage, now: baseNow }
  );
  assert.equal(earlyComplete.ok, false);
  assert.equal(earlyComplete.error, 'Session cannot be completed before its scheduled start time.');

  // TEST 11: Mentor completes seeded historical booking BK-1001 after start time
  const completedRes = completeSession(
    state,
    { bookingId: 'BK-1001', actorId: 'mem-harsh' },
    { customStorage: storage, now: baseNow }
  );
  assert.equal(completedRes.ok, true);
  assert.equal(completedRes.earned, 2);
  state = completedRes.state;
  // Harsh had 10 - 3 (futureBooked) + 2 (earned) = 9
  assert.equal(getCurrentBalance('mem-harsh', state), 9);

  // Duplicate completion rejected
  const dupComplete = completeSession(
    state,
    { bookingId: 'BK-1001', actorId: 'mem-harsh' },
    { customStorage: storage, now: baseNow }
  );
  assert.equal(dupComplete.ok, false);

  // TEST 9: Attempt to cancel completed session -> rejected
  const cancelCompleted = cancelSession(
    state,
    { bookingId: 'BK-1001', actorId: 'mem-rahul' },
    { customStorage: storage, now: baseNow }
  );
  assert.equal(cancelCompleted.ok, false);
  assert.equal(cancelCompleted.error, 'Completed sessions cannot be cancelled.');

  // TEST 12: Attempt to complete a cancelled session -> rejected
  const cancelFuture = cancelSession(
    state,
    { bookingId: futureBooked.booking.id, actorId: 'mem-harsh' },
    { customStorage: storage, now: baseNow }
  );
  state = cancelFuture.state;
  const completeCancelled = completeSession(
    state,
    { bookingId: futureBooked.booking.id, actorId: 'mem-priya' },
    {
      customStorage: storage,
      now: new Date(new Date(futureBooked.booking.startTime).getTime() + 60000),
    }
  );
  assert.equal(completeCancelled.ok, false);
  assert.equal(completeCancelled.error, 'Cancelled sessions cannot be completed.');

  // TEST 13: Rate completed session BK-1001 as learner Rahul
  const offerBefore = state.offers.find((o) => o.id === 'off-3');
  const statsBefore = getOfferRatingStats(offerBefore, state);
  const rateRes = submitRating(
    state,
    { bookingId: 'BK-1001', actorId: 'mem-rahul', rating: 4 },
    { customStorage: storage, now: baseNow }
  );
  assert.equal(rateRes.ok, true);
  state = rateRes.state;
  const statsAfter = getOfferRatingStats(offerBefore, state);
  assert.equal(statsAfter.ratingCount, statsBefore.ratingCount + 1);

  // TEST 14: Second rating for same session -> rejected
  const secondRate = submitRating(
    state,
    { bookingId: 'BK-1001', actorId: 'mem-rahul', rating: 5 },
    { customStorage: storage, now: baseNow }
  );
  assert.equal(secondRate.ok, false);
  assert.equal(secondRate.error, 'You have already rated this completed session.');
});

test('TEST 15: Create offer without a time slot -> rejected; valid offer succeeds', () => {
  const storage = createMemoryStorage();
  const state = initializeState(storage, baseNow);

  const noSlotRes = createOffer(
    state,
    {
      mentorId: 'mem-harsh',
      title: 'SQL Basics',
      description: 'Learn joins and aggregations.',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      slots: [],
    },
    { customStorage: storage, now: baseNow }
  );
  assert.equal(noSlotRes.ok, false);
  assert.equal(noSlotRes.error, 'At least one valid future time slot is required.');

  const validSlot = new Date(baseNow.getTime() + 24 * 60 * 60 * 1000).toISOString();
  const okRes = createOffer(
    state,
    {
      mentorId: 'mem-harsh',
      title: 'SQL Basics',
      description: 'Learn joins and aggregations.',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      slots: [validSlot],
    },
    { customStorage: storage, now: baseNow }
  );
  assert.equal(okRes.ok, true);
  assert.equal(okRes.state.offers.length, 14);
});

test('TEST 16 & 17: Persistence across reload & member switching', () => {
  const storage = createMemoryStorage();
  let state = initializeState(storage, baseNow);
  state = bookSession(
    state,
    { learnerId: 'mem-harsh', offerId: 'off-4', slotId: 'slot-off4-2' },
    { customStorage: storage, now: baseNow }
  ).state;
  state = switchSelectedMember(state, 'mem-priya', storage).state;

  // Simulate page reload
  const reloaded = initializeState(storage, baseNow);
  assert.equal(reloaded.selectedMemberId, 'mem-priya');
  assert.equal(getCurrentBalance('mem-harsh', reloaded), 7);
  assert.equal(getCurrentBalance('mem-priya', reloaded), 10);

  // Corrupted storage recovers gracefully
  storage.setItem('skillswap_app_state_v1', '{invalid-json');
  const recovered = initializeState(storage, baseNow);
  assert.equal(recovered.members.length, 4);
  assert.equal(getCurrentBalance('mem-harsh', recovered), 10);

  const reset = resetDemoData(storage, baseNow);
  assert.equal(reset.ok, true);
});

test('TEST 18: Combined marketplace search, category, level, and sorting', () => {
  const storage = createMemoryStorage();
  const state = initializeState(storage, baseNow);

  const results = filterAndSortOffers(state.offers, state, {
    search: 'harsh',
    category: 'Programming',
    level: 'Intermediate',
    sortBy: 'cost-desc',
    now: baseNow,
  });
  assert.equal(results.length, 1);
  assert.equal(results[0].offer.id, 'off-2');

  const sortedByCostAsc = filterAndSortOffers(state.offers, state, {
    category: 'All',
    level: 'All',
    sortBy: 'cost-asc',
    now: baseNow,
  });
  for (let i = 1; i < sortedByCostAsc.length; i += 1) {
    assert.ok(sortedByCostAsc[i].offer.creditCost >= sortedByCostAsc[i - 1].offer.creditCost);
  }
});

test('TEST 19 & 20: Wallet reconciliation & cancel then re-book released slot', () => {
  const storage = createMemoryStorage();
  let state = initializeState(storage, baseNow);

  // off-13 starts fully booked by BK-1002 (learner: mem-rahul)
  assert.equal(getAvailableSlots('off-13', state, baseNow).length, 0);

  // Cancel BK-1002 -> slot released immediately!
  const cancelRes = cancelSession(
    state,
    { bookingId: 'BK-1002', actorId: 'mem-rahul' },
    { customStorage: storage, now: baseNow }
  );
  assert.equal(cancelRes.ok, true);
  state = cancelRes.state;
  assert.equal(getAvailableSlots('off-13', state, baseNow).length, 1);

  // Now Harsh books that released slot
  const rebookRes = bookSession(
    state,
    { learnerId: 'mem-harsh', offerId: 'off-13', slotId: 'slot-off13-1' },
    { customStorage: storage, now: baseNow }
  );
  assert.equal(rebookRes.ok, true);
  assert.equal(getAvailableSlots('off-13', rebookRes.state, baseNow).length, 0);
  assert.equal(getSystemAudit(rebookRes.state).reconciled, true);
});

console.log(`\nAll ${passed} automated service test suites passed.`);
