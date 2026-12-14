import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CalendarCheck,
  Clock,
  List,
  Star,
  XCircle,
} from 'lucide-react';
import { getMemberBookings } from '../services/skillSwapService.js';
import {
  formatDateOnly,
  formatDateTime,
  formatTimeOnly,
  formatTimeRemaining,
} from '../utils/formatters.js';
import ConfirmModal from '../components/ConfirmModal.jsx';

const SESSION_TABS = [
  { id: 'Upcoming', label: 'Upcoming' },
  { id: 'Completed', label: 'Completed' },
  { id: 'Cancelled', label: 'Cancelled' },
  { id: 'All', label: 'All Sessions' },
];

function getStatusBadge(status) {
  if (status === 'Booked') return 'badge-indigo';
  if (status === 'Completed') return 'badge-mint';
  return 'badge-danger';
}

export default function SessionsPage({
  state,
  currentMember,
  onCancelSession,
  onSubmitRating,
  onNavigateMarketplace,
}) {
  const [activeTab, setActiveTab] = useState('Upcoming');
  const [viewMode, setViewMode] = useState('list');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [draftRatings, setDraftRatings] = useState({});

  const allMemberBookings = useMemo(
    () => getMemberBookings(currentMember.id, state),
    [currentMember.id, state]
  );

  const counts = useMemo(
    () => ({
      Upcoming: allMemberBookings.filter((b) => b.status === 'Booked').length,
      Completed: allMemberBookings.filter((b) => b.status === 'Completed').length,
      Cancelled: allMemberBookings.filter((b) => b.status === 'Cancelled').length,
      All: allMemberBookings.length,
    }),
    [allMemberBookings]
  );

  const visibleBookings = useMemo(() => {
    if (activeTab === 'Upcoming') return allMemberBookings.filter((b) => b.status === 'Booked');
    if (activeTab === 'Completed') return allMemberBookings.filter((b) => b.status === 'Completed');
    if (activeTab === 'Cancelled') return allMemberBookings.filter((b) => b.status === 'Cancelled');
    return allMemberBookings;
  }, [allMemberBookings, activeTab]);

  const offerById = useMemo(
    () => new Map(state.offers.map((o) => [o.id, o])),
    [state.offers]
  );
  const memberById = useMemo(
    () => new Map(state.members.map((m) => [m.id, m])),
    [state.members]
  );

  const calendarGrouped = useMemo(() => {
    const groups = new Map();
    visibleBookings.forEach((b) => {
      const key = formatDateOnly(b.startTime);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(b);
    });
    return Array.from(groups.entries());
  }, [visibleBookings]);

  const getRefundPreview = (booking) => {
    if (!booking) return '';
    const msLeft = new Date(booking.startTime).getTime() - Date.now();
    const twoHours = 2 * 60 * 60 * 1000;
    if (msLeft >= twoHours) {
      return `Cancellation is 2+ hours before start time. Full refund of ${booking.creditCost} credit(s) will be returned to your wallet and the slot will be released immediately.`;
    }
    const partial = Math.floor(booking.creditCost / 2);
    const remainder = booking.creditCost - partial;
    return `Cancellation is less than 2 hours before start time. Partial 50% floor refund of ${partial} credit(s) will be returned (${remainder} credit(s) forfeited to platform reserve, never paid to the mentor).`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="section-title" style={{ fontSize: '1.3rem' }}>
            My Sessions
          </h2>
          <p className="section-subtitle">
            Manage your booked, completed, and cancelled learning sessions as {currentMember.name}.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setViewMode('list')}
          >
            <List size={15} /> List View
          </button>
          <button
            type="button"
            className={`btn btn-sm ${viewMode === 'calendar' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setViewMode('calendar')}
          >
            <Calendar size={15} /> Calendar View
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div>
        <div className="tabs" role="tablist">
          {SESSION_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.label}</span>
              <span className="badge badge-neutral" style={{ fontSize: '0.7rem' }}>
                {counts[tab.id]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {visibleBookings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <CalendarCheck size={22} />
          </div>
          <div style={{ fontWeight: 700 }}>
            No {activeTab === 'All' ? '' : activeTab.toLowerCase()} sessions found
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', marginTop: 4 }}>
            Book a peer session from the Skill Marketplace to get started.
          </p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ marginTop: 12 }}
            onClick={onNavigateMarketplace}
          >
            Explore Skill Marketplace
          </button>
        </div>
      ) : viewMode === 'calendar' ? (
        <div className="calendar-grid">
          {calendarGrouped.map(([dayLabel, dayBookings]) => (
            <div key={dayLabel} className="calendar-day-card">
              <div
                style={{
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  paddingBottom: 10,
                  marginBottom: 10,
                  borderBottom: '1px solid var(--border-color)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Calendar size={16} color="var(--primary)" />
                <span>{dayLabel}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {dayBookings.map((b) => {
                  const offer = offerById.get(b.offerId);
                  const mentor = memberById.get(b.mentorId);
                  return (
                    <div
                      key={b.id}
                      style={{
                        padding: 10,
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--bg-subtle)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                        <span className="mono" style={{ fontSize: '0.75rem', fontWeight: 700 }}>
                          {b.id}
                        </span>
                        <span className={`badge ${getStatusBadge(b.status)}`}>{b.status}</span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', marginTop: 4 }}>
                        {offer?.title}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 3 }}>
                        {formatTimeOnly(b.startTime)} – {formatTimeOnly(b.endTime)} · {mentor?.name}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {visibleBookings.map((b) => {
            const offer = offerById.get(b.offerId);
            const mentor = memberById.get(b.mentorId);
            const learner = memberById.get(b.learnerId);
            const selectedStar = draftRatings[b.id] || 5;

            return (
              <div
                key={b.id}
                className="card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className="mono badge badge-neutral">{b.id}</span>
                      <span className={`badge ${getStatusBadge(b.status)}`}>{b.status}</span>
                      {b.status === 'Booked' && (
                        <span className="badge badge-violet">
                          {formatTimeRemaining(b.startTime)}
                        </span>
                      )}
                    </div>
                    <h3 style={{ fontSize: '1.08rem', marginTop: 8 }}>
                      {offer?.title || 'Skill Session'}
                    </h3>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, fontSize: '1rem' }}>
                      {b.creditCost} {b.creditCost === 1 ? 'Credit' : 'Credits'}
                    </div>
                    {b.status === 'Cancelled' && typeof b.refundAmount === 'number' && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--mint)', fontWeight: 600 }}>
                        Refunded: {b.refundAmount} cr
                      </div>
                    )}
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                    gap: 10,
                    padding: 12,
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-subtle)',
                    fontSize: '0.84rem',
                  }}
                >
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Mentor:</span>{' '}
                    <strong>{mentor?.name}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Learner:</span>{' '}
                    <strong>{learner?.name}</strong>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Calendar size={14} color="var(--text-muted)" />
                    <span>{formatDateTime(b.startTime)}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Clock size={14} color="var(--text-muted)" />
                    <span>{offer?.duration || 60} mins</span>
                  </div>
                </div>

                {/* Actions Row */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  {b.status === 'Booked' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', width: '100%', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Full refund ≥2h before start; 50% floor refund &lt;2h before start.
                      </span>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => setCancelTarget(b)}
                      >
                        <XCircle size={15} />
                        Cancel Session
                      </button>
                    </div>
                  )}

                  {b.status === 'Completed' && !b.rated && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        flexWrap: 'wrap',
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--amber-soft)',
                        border: '1px solid var(--amber-border)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.86rem' }}>
                          Rate this session:
                        </span>
                        <div style={{ display: 'inline-flex', alignItems: 'center' }}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              className={`star-btn ${star <= selectedStar ? 'filled' : ''}`}
                              onClick={() =>
                                setDraftRatings((prev) => ({ ...prev, [b.id]: star }))
                              }
                              aria-label={`Rate ${star} stars`}
                            >
                              <Star
                                size={18}
                                fill={star <= selectedStar ? '#f59e0b' : 'none'}
                                color={star <= selectedStar ? '#f59e0b' : 'currentColor'}
                              />
                            </button>
                          ))}
                        </div>
                        <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                          {selectedStar}/5
                        </span>
                      </div>

                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => onSubmitRating({ bookingId: b.id, rating: selectedStar })}
                      >
                        Submit Rating
                      </button>
                    </div>
                  )}

                  {b.status === 'Completed' && b.rated && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span className="badge badge-mint">
                        <Star size={13} fill="currentColor" /> Rated {b.ratingValue}/5
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Rating locked (one rating per completed booking)
                      </span>
                    </div>
                  )}

                  {b.status === 'Cancelled' && (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Cancelled on {formatDateTime(b.cancelledAt)} · Time slot released
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title={`Cancel Booking ${cancelTarget?.id || ''}?`}
        message="Are you sure you want to cancel this booked session? Its time slot will immediately become available to other students."
        details={getRefundPreview(cancelTarget)}
        confirmLabel="Confirm Cancellation"
        confirmVariant="danger"
        onCancel={() => setCancelTarget(null)}
        onConfirm={() => {
          const targetId = cancelTarget.id;
          setCancelTarget(null);
          onCancelSession(targetId);
        }}
      />
    </div>
  );
}
