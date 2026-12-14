import { createSeedState, STATE_VERSION, STORAGE_KEY } from '../data/seedData.js';

function getStorage(customStorage) {
  if (customStorage) return customStorage;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

export function isValidStateShape(candidate) {
  if (!candidate || typeof candidate !== 'object') return false;
  if (candidate.version !== STATE_VERSION) return false;
  if (!Array.isArray(candidate.members) || candidate.members.length === 0) return false;
  if (!Array.isArray(candidate.offers)) return false;
  if (!Array.isArray(candidate.bookings)) return false;
  if (!Array.isArray(candidate.ledger)) return false;
  if (!Array.isArray(candidate.ratings)) return false;
  if (!Array.isArray(candidate.forfeitedLedger)) return false;
  const memberExists = candidate.members.some((m) => m.id === candidate.selectedMemberId);
  if (!memberExists) return false;
  return true;
}

export function loadOrInitializeState(customStorage, referenceNow = new Date()) {
  const storage = getStorage(customStorage);
  if (!storage) {
    return createSeedState(referenceNow);
  }

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState(referenceNow);
      storage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!isValidStateShape(parsed)) {
      const seed = createSeedState(referenceNow);
      storage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return parsed;
  } catch {
    const seed = createSeedState(referenceNow);
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(seed));
    } catch {
      // Ignore quota/storage errors in restricted environments
    }
    return seed;
  }
}

export function persistState(nextState, customStorage) {
  const storage = getStorage(customStorage);
  if (!storage) return nextState;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignore storage write failure
  }
  return nextState;
}

export function clearAndResetState(customStorage, referenceNow = new Date()) {
  const seed = createSeedState(referenceNow);
  persistState(seed, customStorage);
  return seed;
}
