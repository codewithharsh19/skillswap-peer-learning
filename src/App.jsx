import React, { useCallback, useEffect, useState } from 'react';
import { useSkillSwap } from './hooks/useSkillSwap.js';
import AppLayout from './components/AppLayout.jsx';
import ConfirmModal from './components/ConfirmModal.jsx';
import OfferDetailsModal from './components/OfferDetailsModal.jsx';
import ToastContainer from './components/ToastContainer.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import LandingPage from './pages/LandingPage.jsx';
import MarketplacePage from './pages/MarketplacePage.jsx';
import MentorDeskPage from './pages/MentorDeskPage.jsx';
import SessionsPage from './pages/SessionsPage.jsx';
import WalletPage from './pages/WalletPage.jsx';

const ROUTE_TO_PATH = {
  landing: '/',
  dashboard: '/dashboard',
  marketplace: '/marketplace',
  wallet: '/wallet',
  sessions: '/sessions',
  'mentor-desk': '/mentor-desk',
};

function parsePathToRoute(pathname) {
  const clean = (pathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
  const match = Object.entries(ROUTE_TO_PATH).find(([, path]) => path === clean);
  return match ? match[0] : 'landing';
}

export default function App() {
  const {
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
  } = useSkillSwap();

  const [route, setRoute] = useState(() => parsePathToRoute(window.location.pathname));
  const [selectedOfferId, setSelectedOfferId] = useState(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parsePathToRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute) => {
    const targetPath = ROUTE_TO_PATH[nextRoute] || '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const selectedOffer = selectedOfferId
    ? state.offers.find((o) => o.id === selectedOfferId) || null
    : null;

  const renderPage = () => {
    switch (route) {
      case 'dashboard':
        return (
          <DashboardPage
            state={state}
            currentMember={currentMember}
            onNavigate={navigate}
            onSelectOffer={(offer) => setSelectedOfferId(offer.id)}
          />
        );
      case 'marketplace':
        return (
          <MarketplacePage
            state={state}
            currentMember={currentMember}
            onSelectOffer={(offer) => setSelectedOfferId(offer.id)}
          />
        );
      case 'wallet':
        return (
          <WalletPage
            state={state}
            currentMember={currentMember}
            onPushToast={pushToast}
          />
        );
      case 'sessions':
        return (
          <SessionsPage
            state={state}
            currentMember={currentMember}
            onCancelSession={handleCancelSession}
            onSubmitRating={handleSubmitRating}
            onNavigateMarketplace={() => navigate('marketplace')}
          />
        );
      case 'mentor-desk':
        return (
          <MentorDeskPage
            state={state}
            currentMember={currentMember}
            onCreateOffer={handleCreateOffer}
            onCompleteSession={handleCompleteSession}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      {route === 'landing' ? (
        <LandingPage
          state={state}
          theme={theme}
          onToggleTheme={toggleTheme}
          onNavigate={navigate}
          onSelectOffer={(offer) => setSelectedOfferId(offer.id)}
        />
      ) : (
        <AppLayout
          activeRoute={route}
          onNavigate={navigate}
          state={state}
          currentMember={currentMember}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSwitchMember={handleSwitchMember}
          onOpenResetConfirm={() => setResetConfirmOpen(true)}
          onMarkNotificationsRead={handleMarkNotificationsRead}
        >
          {renderPage()}
        </AppLayout>
      )}

      <OfferDetailsModal
        offer={selectedOffer}
        state={state}
        currentMember={currentMember}
        onClose={() => setSelectedOfferId(null)}
        onConfirmBook={handleBookSession}
        onGoToSessions={() => navigate('sessions')}
      />

      <ConfirmModal
        open={resetConfirmOpen}
        title="Reset Demo Data?"
        message="This will restore all demo members, skill offers, bookings, ratings, and ledger transactions back to the original seed state."
        details="All custom offers, bookings, and wallet changes made during this session will be replaced."
        confirmLabel="Reset Everything"
        confirmVariant="danger"
        onCancel={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          setResetConfirmOpen(false);
          setSelectedOfferId(null);
          handleResetDemoData();
        }}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
