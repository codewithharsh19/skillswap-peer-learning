import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarPlus,
  CheckCircle2,
  Clock,
  GraduationCap,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ALLOWED_DURATIONS,
  SKILL_CATEGORIES,
  SKILL_LEVELS,
} from '../data/seedData.js';
import {
  getAvailableSlots,
  getMentorBookings,
  getOfferRatingStats,
} from '../services/skillSwapService.js';
import {
  formatDateTime,
  toLocalDateTimeInputValue,
} from '../utils/formatters.js';

export default function MentorDeskPage({
  state,
  currentMember,
  onCreateOffer,
  onCompleteSession,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Programming');
  const [level, setLevel] = useState('Beginner');
  const [duration, setDuration] = useState(60);
  const [creditCost, setCreditCost] = useState(3);
  const [slotInput, setSlotInput] = useState(() => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    tomorrow.setMinutes(0, 0, 0);
    return toLocalDateTimeInputValue(tomorrow);
  });
  const [slots, setSlots] = useState([]);
  const [formError, setFormError] = useState('');

  const mentorOffers = useMemo(
    () => state.offers.filter((o) => o.mentorId === currentMember.id),
    [state.offers, currentMember.id]
  );

  const mentorBookings = useMemo(
    () => getMentorBookings(currentMember.id, state),
    [currentMember.id, state]
  );

  const offerById = useMemo(
    () => new Map(state.offers.map((o) => [o.id, o])),
    [state.offers]
  );
  const memberById = useMemo(
    () => new Map(state.members.map((m) => [m.id, m])),
    [state.members]
  );

  const handleAddSlot = () => {
    setFormError('');
    if (!slotInput) {
      setFormError('Choose a valid date and time before adding a slot.');
      return;
    }
    const parsed = new Date(slotInput);
    if (Number.isNaN(parsed.getTime())) {
      setFormError('Invalid date/time format.');
      return;
    }
    if (parsed.getTime() <= Date.now()) {
      setFormError('Slot time must be in the future.');
      return;
    }
    const iso = parsed.toISOString();
    if (slots.includes(iso)) {
      setFormError('This slot has already been added.');
      return;
    }
    setSlots((prev) => [...prev, iso].sort());
  };

  const handleQuickAddTomorrow = (hoursAhead) => {
    setFormError('');
    const d = new Date(Date.now() + hoursAhead * 60 * 60 * 1000);
    d.setMinutes(0, 0, 0);
    const iso = d.toISOString();
    if (!slots.includes(iso)) {
      setSlots((prev) => [...prev, iso].sort());
    }
  };

  const handleSubmitOffer = (e) => {
    e.preventDefault();
    setFormError('');
    const res = onCreateOffer({
      title,
      description,
      category,
      level,
      duration: Number(duration),
      creditCost: Number(creditCost),
      slots,
    });
    if (res.ok) {
      setTitle('');
      setDescription('');
      setSlots([]);
    } else {
      setFormError(res.error);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
            Mentor Studio &amp; Session Desk
          </h2>
          <p className="section-subtitle">
            Publish skill offers and complete verified peer sessions to earn credits as{' '}
            {currentMember.name}.
          </p>
        </div>
      </div>

      {/* Mentor Bookings Table (Completion Workflow) */}
      <div className="card">
        <div className="section-header">
          <div>
            <h3 className="section-title">Session Management &amp; Completion</h3>
            <p className="section-subtitle">
              Sorted chronologically. Mark a booked session completed once its start time passes
              to transfer credits into your wallet.
            </p>
          </div>
          <span className="badge badge-cyan">{mentorBookings.length} total bookings</span>
        </div>

        {mentorBookings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <GraduationCap size={22} />
            </div>
            <div style={{ fontWeight: 700 }}>No learner bookings on your offers yet</div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', marginTop: 4 }}>
              Switch to another member to book one of your offers, or publish a new offer below.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Skill</th>
                  <th>Learner</th>
                  <th>Start Time</th>
                  <th>Duration</th>
                  <th>Reward</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {mentorBookings.map((b) => {
                  const offer = offerById.get(b.offerId);
                  const learner = memberById.get(b.learnerId);
                  const hasStarted = Date.now() >= new Date(b.startTime).getTime();

                  return (
                    <tr key={b.id}>
                      <td className="mono">{b.id}</td>
                      <td style={{ fontWeight: 600 }}>{offer?.title || 'Skill Session'}</td>
                      <td>{learner?.name || 'Learner'}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(b.startTime)}</td>
                      <td>{offer?.duration || 60} min</td>
                      <td>
                        <strong style={{ color: 'var(--mint)' }}>+{b.creditCost} CR</strong>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            b.status === 'Booked'
                              ? 'badge-cyan'
                              : b.status === 'Completed'
                                ? 'badge-mint'
                                : 'badge-danger'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {b.status === 'Booked' ? (
                          <button
                            type="button"
                            className={`btn btn-sm ${hasStarted ? 'btn-mint' : 'btn-outline'}`}
                            onClick={() => onCompleteSession(b.id)}
                            title={
                              hasStarted
                                ? 'Mark session completed and claim credits'
                                : 'Session has not started yet'
                            }
                          >
                            <CheckCircle2 size={14} />
                            {hasStarted ? 'Complete & Claim Credits' : 'Complete Session'}
                          </button>
                        ) : b.status === 'Completed' ? (
                          <span style={{ fontSize: '0.8rem', color: 'var(--mint)', fontWeight: 600 }}>
                            Credits transferred
                          </span>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            Cancelled
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Offer Form + My Offers */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <form
          className="card"
          onSubmit={handleSubmitOffer}
          style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div>
              <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Sparkles size={18} color="var(--secondary)" />
                Publish a New Skill Offer
              </h3>
              <p className="section-subtitle">
                Add at least one valid future time slot so peers can book you.
              </p>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="offer-title">
              Skill Title *
            </label>
            <input
              id="offer-title"
              type="text"
              className="form-input"
              placeholder="e.g., SQL Query Optimization & Joins"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="offer-desc">
              Description *
            </label>
            <textarea
              id="offer-desc"
              rows={3}
              className="form-textarea"
              placeholder="Describe what learners will practice and build during the session..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="offer-category">
                Category *
              </label>
              <select
                id="offer-category"
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="offer-level">
                Level *
              </label>
              <select
                id="offer-level"
                className="form-select"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                {SKILL_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="offer-duration">
                Duration *
              </label>
              <select
                id="offer-duration"
                className="form-select"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
              >
                {ALLOWED_DURATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d} minutes
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="offer-cost">
                Credit Cost (1–5) *
              </label>
              <select
                id="offer-cost"
                className="form-select"
                value={creditCost}
                onChange={(e) => setCreditCost(Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5].map((c) => (
                  <option key={c} value={c}>
                    {c} {c === 1 ? 'credit' : 'credits'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Dynamic Slot Builder */}
          <div
            style={{
              padding: 14,
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 6,
              }}
            >
              <label className="form-label" htmlFor="slot-datetime">
                Available Time Slots * ({slots.length} added)
              </label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => handleQuickAddTomorrow(26)}
                >
                  + Tomorrow
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => handleQuickAddTomorrow(50)}
                >
                  + In 2 Days
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                id="slot-datetime"
                type="datetime-local"
                className="form-input"
                style={{ flex: '1 1 200px' }}
                value={slotInput}
                onChange={(e) => setSlotInput(e.target.value)}
              />
              <button type="button" className="btn btn-secondary" onClick={handleAddSlot}>
                <CalendarPlus size={16} />
                Add Slot
              </button>
            </div>

            {slots.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                {slots.map((iso) => (
                  <div
                    key={iso}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 11px',
                      borderRadius: 8,
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-color)',
                      fontSize: '0.84rem',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Clock size={14} color="var(--secondary)" />
                      {formatDateTime(iso)} ({duration} min)
                    </span>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => setSlots((prev) => prev.filter((s) => s !== iso))}
                      aria-label="Remove slot"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {formError && (
            <div className="alert-box danger" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{formError}</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary">
            <Plus size={16} />
            Publish Skill Offer
          </button>
        </form>

        {/* Member's Existing Offers */}
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Your Published Offers ({mentorOffers.length})</h3>
              <p className="section-subtitle">Active listings owned by {currentMember.name}</p>
            </div>
          </div>

          {mentorOffers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <GraduationCap size={22} />
              </div>
              <div style={{ fontWeight: 700 }}>No offers published yet</div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', marginTop: 4 }}>
                Use the form on the left to publish your first peer skill offer.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {mentorOffers.map((offer) => {
                const openSlots = getAvailableSlots(offer.id, state);
                const stats = getOfferRatingStats(offer, state);
                return (
                  <div
                    key={offer.id}
                    className="card-interactive"
                    style={{
                      padding: 15,
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ display: 'flex', gap: 6 }}>
                        <span className="badge badge-indigo">{offer.category}</span>
                        <span className="badge badge-violet">{offer.level}</span>
                      </div>
                      <span className="badge badge-mint">{offer.creditCost} CR</span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '1rem', marginTop: 8 }}>
                      {offer.title}
                    </div>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                      {offer.description}
                    </p>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 8 }}>
                      {offer.duration} min · {openSlots.length} open slot(s) · ★{' '}
                      {stats.averageRating.toFixed(1)} ({stats.ratingCount})
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
