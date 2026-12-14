import { useCallback, useEffect, useState } from 'react';
import {
  bookSession,
  cancelSession,
  completeSession,
  createOffer,
  initializeState,
  markNotificationsRead,
  resetDemoData,
  submitRating,
  switchSelectedMember,
} from '../services/skillSwapService.js';

const THEME_STORAGE_KEY = 'skillswap_theme_v1';

export function useSkillSwap() {
  const [state, setState] = useState(() => initializeState());
  const [toasts, setToasts] = useState([]);
  const [theme, setTheme] = useState(() => {
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) || 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((type, title, message) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const currentMember =
    state.members.find((m) => m.id === state.selectedMemberId) || state.members[0];

  const handleSwitchMember = useCallback(
    (memberId) => {
      const res = switchSelectedMember(state, memberId);
      if (res.ok) {
        setState(res.state);
        const nextMember = res.state.members.find((m) => m.id === memberId);
        pushToast('info', 'Member Switched', `Active member is now ${nextMember?.name}.`);
      } else {
        pushToast('error', 'Switch Failed', res.error);
      }
      return res;
    },
    [state, pushToast]
  );

  const handleBookSession = useCallback(
    ({ offerId, slotId }) => {
      const res = bookSession(state, {
        learnerId: state.selectedMemberId,
        offerId,
        slotId,
      });
      if (res.ok) {
        setState(res.state);
        pushToast('success', 'Booking Confirmed', res.message);
      } else {
        pushToast('error', 'Booking Rejected', res.error);
      }
      return res;
    },
    [state, pushToast]
  );

  const handleCancelSession = useCallback(
    (bookingId) => {
      const res = cancelSession(state, {
        bookingId,
        actorId: state.selectedMemberId,
      });
      if (res.ok) {
        setState(res.state);
        pushToast('success', 'Session Cancelled', res.message);
      } else {
        pushToast('error', 'Cancellation Failed', res.error);
      }
      return res;
    },
    [state, pushToast]
  );

  const handleCompleteSession = useCallback(
    (bookingId) => {
      const res = completeSession(state, {
        bookingId,
        actorId: state.selectedMemberId,
      });
      if (res.ok) {
        setState(res.state);
        pushToast('success', 'Session Completed', res.message);
      } else {
        pushToast('error', 'Completion Rejected', res.error);
      }
      return res;
    },
    [state, pushToast]
  );

  const handleSubmitRating = useCallback(
    ({ bookingId, rating }) => {
      const res = submitRating(state, {
        bookingId,
        actorId: state.selectedMemberId,
        rating,
      });
      if (res.ok) {
        setState(res.state);
        pushToast('success', 'Rating Submitted', res.message);
      } else {
        pushToast('error', 'Rating Rejected', res.error);
      }
      return res;
    },
    [state, pushToast]
  );

  const handleCreateOffer = useCallback(
    (offerPayload) => {
      const res = createOffer(state, {
        mentorId: state.selectedMemberId,
        ...offerPayload,
      });
      if (res.ok) {
        setState(res.state);
        pushToast('success', 'Offer Published', res.message);
      } else {
        pushToast('error', 'Invalid Offer', res.error);
      }
      return res;
    },
    [state, pushToast]
  );

  const handleResetDemoData = useCallback(() => {
    const res = resetDemoData();
    setState(res.state);
    pushToast('success', 'Demo Data Reset', res.message);
    return res;
  }, [pushToast]);

  const handleMarkNotificationsRead = useCallback(() => {
    const res = markNotificationsRead(state, state.selectedMemberId);
    if (res.ok) {
      setState(res.state);
    }
  }, [state]);

  return {
    state,
    currentMember,
    theme,
    toggleTheme,
    toasts,
    dismissToast,
    pushToast,
    handleSwitchMember,
    handleBookSession,
    handleCancelSession,
    handleCompleteSession,
    handleSubmitRating,
    handleCreateOffer,
    handleResetDemoData,
    handleMarkNotificationsRead,
  };
}
