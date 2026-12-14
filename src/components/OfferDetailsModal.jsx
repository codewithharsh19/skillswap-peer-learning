import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Star,
  UserCheck,
  X,
} from 'lucide-react';
import { getAvailableSlots, getCurrentBalance, getOfferRatingStats } from '../services/skillSwapService.js';
import { formatDateOnly, formatTimeOnly, formatTimeRemaining } from '../utils/formatters.js';

export default function OfferDetailsModal({
  offer,
  state,
  currentMember,
  onClose,
  onConfirmBook,
  onGoToSessions,
}) {
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [bookingResult, setBookingResult] = useState(null);
  const [inlineError, setInlineError] = useState('');

  useEffect(() => {
    setSelectedSlotId('');
    setBookingResult(null);
    setInlineError('');
  }, [offer?.id, currentMember?.id]);

  useEffect(() => {
    if (!offer) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [offer, onClose]);

  if (!offer) return null;

  const mentor = state.members.find((m) => m.id === offer.mentorId);
  const openSlots = getAvailableSlots(offer.id, state);
  const { averageRating, ratingCount } = getOfferRatingStats(offer, state);
  const currentBalance = getCurrentBalance(currentMember.id, state);
  const isOwnOffer = offer.mentorId === currentMember.id;
  const isFullyBooked = openSlots.length === 0;
  const selectedSlot = openSlots.find((s) => s.id === selectedSlotId);

  const handleBookClick = () => {
    setInlineError('');
    if (!selectedSlotId && !isOwnOffer && !isFullyBooked) {
      setInlineError('Please select an available time slot first.');
      return;
    }
    const res = onConfirmBook({
      offerId: offer.id,
      slotId: selectedSlotId || openSlots[0]?.id,
    });
    if (res.ok) {
      setBookingResult(res);
    } else {
      setInlineError(res.error);
    }
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="offer-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="modal-card"
        style={{ maxWidth: 660 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
              <span className="badge badge-indigo">{offer.category}</span>
              <span className="badge badge-violet">{offer.level}</span>
              {isFullyBooked && <span className="badge badge-danger">Fully Booked</span>}
            </div>
            <h2 id="offer-modal-title" style={{ fontSize: '1.28rem' }}>
              {offer.title}
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close details"
          >
            <X size={18} />
          </button>
        </div>

        {bookingResult ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="alert-box success">
              <CheckCircle2 size={20} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                  Session Booked Successfully!
                </div>
                <div style={{ marginTop: 4 }}>
                  Booking ID: <strong className="mono">{bookingResult.booking.id}</strong>
                </div>
              </div>
            </div>

            <div className="card" style={{ background: 'var(--bg-subtle)' }}>
              <div className="form-grid">
                <div>
                  <div className="stat-label">Mentor</div>
                  <div style={{ fontWeight: 600 }}>{mentor?.name}</div>
                </div>
                <div>
                  <div className="stat-label">Scheduled Time</div>
                  <div style={{ fontWeight: 600 }}>
                    {formatDateOnly(bookingResult.booking.startTime)} at{' '}
                    {formatTimeOnly(bookingResult.booking.startTime)}
                  </div>
                </div>
                <div>
                  <div className="stat-label">Credits Debited</div>
                  <div style={{ fontWeight: 700, color: 'var(--danger)' }}>
                    -{bookingResult.booking.creditCost} credits
                  </div>
                </div>
                <div>
                  <div className="stat-label">Updated Wallet Balance</div>
                  <div style={{ fontWeight: 700, color: 'var(--mint)' }}>
                    {bookingResult.newBalance} credits
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-outline" onClick={onClose}>
                Continue Browsing
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onClose();
                  onGoToSessions();
                }}
              >
                View in My Sessions
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', lineHeight: 1.6 }}>
              {offer.description}
            </p>

            {/* Quick Facts */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                gap: 10,
                padding: 12,
                background: 'var(--bg-subtle)',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={16} color="var(--primary-text)" />
                <div>
                  <div className="stat-label">Duration</div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{offer.duration} mins</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Coins size={16} color="var(--mint)" />
                <div>
                  <div className="stat-label">Cost</div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                    {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Star size={16} color="#f59e0b" fill="#f59e0b" />
                <div>
                  <div className="stat-label">Rating</div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                    {ratingCount > 0 ? `${averageRating.toFixed(1)} (${ratingCount})` : 'New'}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Calendar size={16} color="var(--secondary)" />
                <div>
                  <div className="stat-label">Open Slots</div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{openSlots.length}</div>
                </div>
              </div>
            </div>

            {/* Mentor Card */}
            {mentor && (
              <div
                style={{
                  display: 'flex',
                  gap: 12,
                  alignItems: 'flex-start',
                  padding: 14,
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                <div className="avatar" style={{ background: mentor.avatarColor }}>
                  {mentor.avatar}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong>{mentor.name}</strong>
                    <span className="badge badge-neutral">
                      <UserCheck size={12} /> Peer Mentor
                    </span>
                  </div>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    {mentor.bio}
                  </p>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                    {mentor.skills.map((skill) => (
                      <span key={skill} className="badge badge-indigo">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Self-booking or Fully Booked Notices */}
            {isOwnOffer && (
              <div className="alert-box warning">
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Self-Booking Not Allowed:</strong> You published this skill offer. Switch
                  to another demo member in the top bar to book it, or manage incoming bookings in
                  Mentor Desk.
                </div>
              </div>
            )}

            {isFullyBooked && !isOwnOffer && (
              <div className="alert-box danger">
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Fully Booked:</strong> All scheduled time slots for this offer are
                  currently occupied. Check back later or explore another skill offer.
                </div>
              </div>
            )}

            {/* Available Time Slots */}
            <div>
              <h4 style={{ fontSize: '0.94rem', marginBottom: 10 }}>
                Select an Available Time Slot
              </h4>
              {openSlots.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                  No future open slots available.
                </p>
              ) : (
                <div className="slot-list">
                  {openSlots.map((slot) => {
                    const isSelected = selectedSlotId === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={isOwnOffer}
                        className={`slot-chip ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          setSelectedSlotId(slot.id);
                          setInlineError('');
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>
                          {formatDateOnly(slot.startTime)}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                          {formatTimeOnly(slot.startTime)} – {formatTimeOnly(slot.endTime)}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--secondary)', marginTop: 4, fontWeight: 600 }}>
                          {formatTimeRemaining(slot.startTime)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Booking Preview */}
            {selectedSlot && !isOwnOffer && (
              <div
                className="card"
                style={{
                  background: 'var(--bg-subtle)',
                  borderColor: 'var(--primary)',
                  padding: 14,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 6 }}>
                  Booking Summary for {currentMember.name}
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', display: 'grid', gap: 4 }}>
                  <div>
                    <strong>Session:</strong> {offer.title} ({offer.duration} mins) with {mentor?.name}
                  </div>
                  <div>
                    <strong>Slot:</strong> {formatDateOnly(selectedSlot.startTime)} •{' '}
                    {formatTimeOnly(selectedSlot.startTime)} – {formatTimeOnly(selectedSlot.endTime)}
                  </div>
                  <div>
                    <strong>Credit Balance Impact:</strong> {currentBalance} →{' '}
                    <strong style={{ color: currentBalance >= offer.creditCost ? 'var(--mint)' : 'var(--danger)' }}>
                      {currentBalance - offer.creditCost} credits
                    </strong>
                  </div>
                </div>
              </div>
            )}

            {inlineError && (
              <div className="alert-box danger" role="alert">
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{inlineError}</span>
              </div>
            )}

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={isOwnOffer || isFullyBooked}
                onClick={handleBookClick}
              >
                Confirm Booking ({offer.creditCost} {offer.creditCost === 1 ? 'Credit' : 'Credits'})
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
