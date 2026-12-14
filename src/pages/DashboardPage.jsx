import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Coins,
  GraduationCap,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import {
  getAvailableSlots,
  getMemberBookings,
  getMentorBookings,
  getOfferRatingStats,
  getRecommendedOffers,
  getTopMentorsLeaderboard,
  getWalletSummary,
} from '../services/skillSwapService.js';
import { formatDateTime, formatTimeRemaining } from '../utils/formatters.js';

export default function DashboardPage({
  state,
  currentMember,
  onNavigate,
  onSelectOffer,
}) {
  const wallet = getWalletSummary(currentMember.id, state);
  const learnerBookings = getMemberBookings(currentMember.id, state);
  const mentorBookings = getMentorBookings(currentMember.id, state);

  const upcomingSessions = learnerBookings.filter((b) => b.status === 'Booked');
  const completedLearnerSessions = learnerBookings.filter((b) => b.status === 'Completed');
  const completedMentorSessions = mentorBookings.filter((b) => b.status === 'Completed');
  const totalCompleted = completedLearnerSessions.length + completedMentorSessions.length;

  const memberOffers = state.offers.filter((o) => o.mentorId === currentMember.id);
  const learnedOfferIds = new Set(completedLearnerSessions.map((b) => b.offerId));
  const recommendations = getRecommendedOffers(currentMember.id, state);
  const leaderboard = getTopMentorsLeaderboard(state);

  const offerById = new Map(state.offers.map((o) => [o.id, o]));
  const memberById = new Map(state.members.map((m) => [m.id, m]));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Welcome Banner */}
      <div
        className="card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
          background: 'linear-gradient(135deg, var(--primary-soft), var(--secondary-soft))',
          borderColor: 'rgba(99, 102, 241, 0.22)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
          <div className="avatar avatar-lg" style={{ background: currentMember.avatarColor }}>
            {currentMember.avatar}
          </div>
          <div>
            <h2 style={{ fontSize: '1.3rem' }}>
              Welcome back, {currentMember.name}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 3 }}>
              {currentMember.bio}
            </p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
              {currentMember.skills.map((sk) => (
                <span key={sk} className="badge badge-indigo">
                  {sk}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('marketplace')}
          >
            Explore Skills
            <ArrowRight size={15} />
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => onNavigate('mentor-desk')}
          >
            Mentor Desk
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Current Credit Balance</div>
            <div className="stat-value" style={{ color: 'var(--mint)' }}>
              {wallet.balance}
            </div>
            <div className="stat-meta">
              {wallet.heldCredits > 0
                ? `${wallet.heldCredits} held in active bookings`
                : 'Ready to book sessions'}
            </div>
          </div>
          <div className="stat-icon mint">
            <Coins size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Upcoming Sessions</div>
            <div className="stat-value">{upcomingSessions.length}</div>
            <div className="stat-meta">Max 3 active learner bookings</div>
          </div>
          <div className="stat-icon indigo">
            <CalendarCheck size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Completed Sessions</div>
            <div className="stat-value">{totalCompleted}</div>
            <div className="stat-meta">
              {learnedOfferIds.size} skills learned · {completedMentorSessions.length} taught
            </div>
          </div>
          <div className="stat-icon violet">
            <CheckCircle2 size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Skills Offered</div>
            <div className="stat-value">{memberOffers.length}</div>
            <div className="stat-meta">
              {wallet.totalEarned} credits earned teaching
            </div>
          </div>
          <div className="stat-icon amber">
            <GraduationCap size={20} />
          </div>
        </div>
      </div>

      {/* Middle Split: Upcoming Sessions + Recent Transactions */}
      <div className="grid-2">
        {/* Upcoming Sessions */}
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Upcoming Sessions (As Learner)</h3>
              <p className="section-subtitle">Your active booked sessions</p>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate('sessions')}
            >
              Manage All
            </button>
          </div>

          {upcomingSessions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <CalendarCheck size={22} />
              </div>
              <div style={{ fontWeight: 700 }}>No upcoming sessions booked</div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', marginTop: 4 }}>
                Browse the Skill Marketplace to spend credits and schedule a peer session.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ marginTop: 12 }}
                onClick={() => onNavigate('marketplace')}
              >
                Browse Marketplace
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {upcomingSessions.map((b) => {
                const offer = offerById.get(b.offerId);
                const mentor = memberById.get(b.mentorId);
                return (
                  <div
                    key={b.id}
                    style={{
                      padding: 12,
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                        {offer?.title || 'Skill Session'}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                        Mentor: {mentor?.name} · {formatDateTime(b.startTime)}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className="badge badge-indigo">{formatTimeRemaining(b.startTime)}</span>
                      <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 4 }}>
                        {b.id} · {b.creditCost} cr
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Recent Ledger Activity</h3>
              <p className="section-subtitle">Latest credit movements for {currentMember.name}</p>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate('wallet')}
            >
              Full Ledger
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {wallet.transactions.slice(0, 5).map((tx) => {
              const isPositive = tx.signedAmount >= 0;
              return (
                <div
                  key={tx.id}
                  style={{
                    padding: 11,
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{tx.type}</div>
                    <div
                      style={{
                        fontSize: '0.78rem',
                        color: 'var(--text-secondary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {tx.description}
                    </div>
                  </div>
                  <div
                    style={{
                      fontWeight: 800,
                      fontSize: '0.92rem',
                      color: isPositive ? 'var(--mint)' : 'var(--danger)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {isPositive ? `+${tx.signedAmount}` : tx.signedAmount} cr
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recommendations + Leaderboard */}
      <div className="grid-2">
        {/* Recommended Skills */}
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Sparkles size={18} color="var(--secondary)" />
                Recommended For You
              </h3>
              <p className="section-subtitle">
                Personalized from your booking history and top-rated open slots
              </p>
            </div>
          </div>

          {recommendations.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <BookOpen size={20} />
              </div>
              <div>No open external recommendations right now.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recommendations.map(({ offer, openSlots, averageRating, categoryMatch }) => {
                const mentor = memberById.get(offer.mentorId);
                return (
                  <div
                    key={offer.id}
                    style={{
                      padding: 12,
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-sm)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                        <span className="badge badge-indigo">{offer.category}</span>
                        {categoryMatch && (
                          <span className="badge badge-violet">Matches History</span>
                        )}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{offer.title}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                        {mentor?.name} · {offer.creditCost} cr · ★ {averageRating.toFixed(1)} ·{' '}
                        {openSlots.length} open
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onSelectOffer(offer)}
                    >
                      Book
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Mentors Leaderboard */}
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <TrendingUp size={18} color="var(--mint)" />
                Top Mentors Leaderboard
              </h3>
              <p className="section-subtitle">
                Ranked by completed teaching sessions and peer ratings
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {leaderboard.map((entry, idx) => (
              <div
                key={entry.member.id}
                style={{
                  padding: 11,
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    className="badge badge-neutral"
                    style={{ width: 26, justifyContent: 'center', fontWeight: 800 }}
                  >
                    #{idx + 1}
                  </span>
                  <div className="avatar avatar-sm" style={{ background: entry.member.avatarColor }}>
                    {entry.member.avatar}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{entry.member.name}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {entry.offerCount} skill offers
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700, fontSize: '0.86rem' }}>
                    <Award size={14} color="var(--mint)" />
                    {entry.completedCount} completed
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
                    <Star size={12} color="#f59e0b" fill="#f59e0b" />
                    {entry.avgRating.toFixed(1)} avg
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Published Offers Overview */}
      <div className="card">
        <div className="section-header">
          <div>
            <h3 className="section-title">Your Published Skill Offers</h3>
            <p className="section-subtitle">
              Offers you teach as {currentMember.name}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onNavigate('mentor-desk')}
          >
            Create / Manage Offers
          </button>
        </div>

        {memberOffers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <GraduationCap size={22} />
            </div>
            <div style={{ fontWeight: 700 }}>You have not published any skill offers yet</div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', marginTop: 4 }}>
              Share a skill in the Mentor Desk to start earning time credits.
            </p>
          </div>
        ) : (
          <div className="grid-3">
            {memberOffers.map((offer) => {
              const openCount = getAvailableSlots(offer.id, state).length;
              const stats = getOfferRatingStats(offer, state);
              return (
                <div
                  key={offer.id}
                  style={{
                    padding: 14,
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span className="badge badge-indigo">{offer.category}</span>
                    <span className="badge badge-mint">{offer.creditCost} cr</span>
                  </div>
                  <div style={{ fontWeight: 700, marginTop: 8 }}>{offer.title}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 6 }}>
                    {openCount} open slots · ★ {stats.averageRating.toFixed(1)} ({stats.ratingCount})
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
