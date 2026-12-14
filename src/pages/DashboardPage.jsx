import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck,
  Coins,
  Compass,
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
  getSystemAudit,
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
  const audit = getSystemAudit(state);
  const learnerBookings = getMemberBookings(currentMember.id, state);
  const mentorBookings = getMentorBookings(currentMember.id, state);

  const upcomingSessions = learnerBookings.filter((b) => b.status === 'Booked');
  const completedLearnerSessions = learnerBookings.filter((b) => b.status === 'Completed');
  const completedMentorSessions = mentorBookings.filter((b) => b.status === 'Completed');
  const totalCompleted = completedLearnerSessions.length + completedMentorSessions.length;

  const totalOpenSlots = state.offers.reduce(
    (sum, o) => sum + getAvailableSlots(o.id, state).length,
    0
  );
  const memberOffers = state.offers.filter((o) => o.mentorId === currentMember.id);
  const recommendations = getRecommendedOffers(currentMember.id, state);
  const leaderboard = getTopMentorsLeaderboard(state);

  const offerById = new Map(state.offers.map((o) => [o.id, o]));
  const memberById = new Map(state.members.map((m) => [m.id, m]));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Welcome Banner + Compact Gradient Wallet Card */}
      <div className="grid-2" style={{ alignItems: 'stretch' }}>
        <div
          className="card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 16,
            borderColor: 'var(--border-color)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 15, minWidth: 0 }}>
            <div
              className="avatar avatar-lg"
              style={{
                background: currentMember.avatarColor,
                border: '2px solid rgba(34, 211, 238, 0.5)',
              }}
            >
              {currentMember.avatar}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '1.3rem' }}>Welcome back, {currentMember.name}</h2>
                <span className="badge badge-cyan">Active Member</span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 4 }}>
                {currentMember.bio}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {currentMember.skills.map((sk) => (
                <span key={sk} className="badge badge-violet">
                  {sk}
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onNavigate('marketplace')}
              >
                Explore Skills
                <ArrowRight size={14} />
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate('mentor-desk')}
              >
                Mentor Desk
              </button>
            </div>
          </div>
        </div>

        {/* Premium Gradient Wallet Snapshot Card */}
        <div
          className="fintech-wallet-card"
          style={{
            padding: 22,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <div>
              <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#a5b4fc', fontWeight: 700 }}>
                SkillSwap Time Vault
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', marginTop: 2 }}>
                {currentMember.name}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-sm"
              style={{
                background: 'rgba(255, 255, 255, 0.12)',
                color: '#f8fafc',
                border: '1px solid rgba(255, 255, 255, 0.22)',
              }}
              onClick={() => onNavigate('wallet')}
            >
              Open Wallet
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2.35rem',
                fontWeight: 800,
                lineHeight: 1,
                color: '#ffffff',
              }}
            >
              {wallet.balance}
            </span>
            <span style={{ fontSize: '0.92rem', fontWeight: 700, color: '#34d399' }}>
              AVAILABLE CREDITS
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              gap: 18,
              flexWrap: 'wrap',
              paddingTop: 10,
              borderTop: '1px solid rgba(255, 255, 255, 0.16)',
              fontSize: '0.82rem',
            }}
          >
            <span>
              Earned: <strong style={{ color: '#34d399' }}>+{wallet.totalEarned}</strong>
            </span>
            <span>
              Spent: <strong style={{ color: '#fda4af' }}>-{wallet.totalSpent}</strong>
            </span>
            <span>
              In Escrow: <strong style={{ color: '#67e8f9' }}>{wallet.heldCredits}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Fintech Metric Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Wallet Balance</div>
            <div className="stat-value" style={{ color: 'var(--mint)' }}>
              {wallet.balance} <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>CR</span>
            </div>
            <div className="stat-meta">
              {wallet.heldCredits > 0
                ? `${wallet.heldCredits} CR held in escrow`
                : 'Available for instant booking'}
            </div>
          </div>
          <div className="stat-icon mint">
            <Coins size={21} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Available Skills</div>
            <div className="stat-value">{state.offers.length}</div>
            <div className="stat-meta" style={{ color: 'var(--secondary)' }}>
              {totalOpenSlots} open slots across peers
            </div>
          </div>
          <div className="stat-icon cyan">
            <Compass size={21} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Active Sessions</div>
            <div className="stat-value">{upcomingSessions.length}</div>
            <div className="stat-meta">
              {totalCompleted} completed ({memberOffers.length} skills offered)
            </div>
          </div>
          <div className="stat-icon violet">
            <CalendarCheck size={21} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Credits Circulating</div>
            <div className="stat-value">{audit.totalInitialGranted}</div>
            <div className="stat-meta">
              {audit.reconciled ? '100% ledger reconciled' : 'Check audit'}
            </div>
          </div>
          <div className="stat-icon indigo">
            <TrendingUp size={21} />
          </div>
        </div>
      </div>

      {/* Upcoming Sessions + Recent Ledger Activity */}
      <div className="grid-2">
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Upcoming Sessions</h3>
              <p className="section-subtitle">Active booked sessions as learner</p>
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
                Explore peer skills to book a 30- or 60-minute mentoring session.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ marginTop: 14 }}
                onClick={() => onNavigate('marketplace')}
              >
                Explore Skills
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
                      padding: 13,
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>
                        {offer?.title || 'Skill Session'}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 3 }}>
                        Mentor: {mentor?.name} · {formatDateTime(b.startTime)}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className="badge badge-cyan">{formatTimeRemaining(b.startTime)}</span>
                      <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 4 }}>
                        {b.id} · {b.creditCost} CR
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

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
              Open Wallet
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {wallet.transactions.slice(0, 5).map((tx) => {
              const isPositive = tx.signedAmount >= 0;
              return (
                <div
                  key={tx.id}
                  style={{
                    padding: 12,
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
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
                      fontSize: '0.94rem',
                      color: isPositive ? 'var(--mint)' : 'var(--danger)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {isPositive ? `+${tx.signedAmount}` : tx.signedAmount} CR
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recommendations + Top Mentors Leaderboard */}
      <div className="grid-2">
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Sparkles size={18} color="var(--secondary)" />
                Recommended For You
              </h3>
              <p className="section-subtitle">
                Matched from your booking history and top-rated open slots
              </p>
            </div>
          </div>

          {recommendations.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <BookOpen size={20} />
              </div>
              <div>No external recommendations available right now.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recommendations.map(({ offer, openSlots, averageRating, categoryMatch }) => {
                const mentor = memberById.get(offer.mentorId);
                return (
                  <div
                    key={offer.id}
                    className="card-interactive"
                    style={{
                      padding: 13,
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-subtle)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 5 }}>
                        <span className="badge badge-indigo">{offer.category}</span>
                        {categoryMatch && (
                          <span className="badge badge-cyan">Matches History</span>
                        )}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{offer.title}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 3 }}>
                        {mentor?.name} · {offer.creditCost} CR · ★ {averageRating.toFixed(1)} ·{' '}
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

        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Award size={18} color="var(--mint)" />
                Top Mentors Leaderboard
              </h3>
              <p className="section-subtitle">
                Ranked by completed sessions and peer ratings
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {leaderboard.map((entry, idx) => (
              <div
                key={entry.member.id}
                style={{
                  padding: 12,
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    className={`badge ${idx === 0 ? 'badge-cyan' : 'badge-neutral'}`}
                    style={{ width: 30, justifyContent: 'center', fontWeight: 800 }}
                  >
                    #{idx + 1}
                  </span>
                  <div className="avatar avatar-sm" style={{ background: entry.member.avatarColor }}>
                    {entry.member.avatar}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{entry.member.name}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {entry.offerCount} skill offers
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontWeight: 700,
                      fontSize: '0.86rem',
                      color: 'var(--mint)',
                    }}
                  >
                    {entry.completedCount} completed
                  </div>
                  <div
                    style={{
                      fontSize: '0.76rem',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: 4,
                    }}
                  >
                    <Star size={12} color="#fbbf24" fill="#fbbf24" />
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
              Teaching listings owned by {currentMember.name}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onNavigate('mentor-desk')}
          >
            Manage in Mentor Desk
          </button>
        </div>

        {memberOffers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <GraduationCap size={22} />
            </div>
            <div style={{ fontWeight: 700 }}>No skill offers published yet</div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', marginTop: 4 }}>
              Share what you know in Mentor Desk to earn time credits.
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
                    padding: 15,
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span className="badge badge-indigo">{offer.category}</span>
                    <span className="badge badge-mint">{offer.creditCost} CR</span>
                  </div>
                  <div style={{ fontWeight: 700, marginTop: 9 }}>{offer.title}</div>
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
