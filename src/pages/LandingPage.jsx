import React from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Coins,
  GraduationCap,
  Moon,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Users,
} from 'lucide-react';
import { getAvailableSlots, getOfferRatingStats } from '../services/skillSwapService.js';

export default function LandingPage({
  state,
  theme,
  onToggleTheme,
  onNavigate,
  onSelectOffer,
}) {
  const totalOpenSlots = state.offers.reduce(
    (sum, o) => sum + getAvailableSlots(o.id, state).length,
    0
  );
  const totalCreditsInSystem = state.ledger
    .filter((tx) => tx.type === 'Initial Credit')
    .reduce((sum, tx) => sum + tx.signedAmount, 0);
  const completedCount = state.bookings.filter((b) => b.status === 'Completed').length;
  const activeBookedCount = state.bookings.filter((b) => b.status === 'Booked').length;

  const featuredOffers = state.offers.slice(0, 6);

  return (
    <div className="landing-wrapper">
      {/* Top Navbar */}
      <header className="landing-nav">
        <div
          className="landing-container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 68,
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-mark">
              <ArrowLeftRight size={19} />
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.15rem' }}>
                SkillSwap
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                Peer Skill Exchange
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="icon-btn"
              onClick={onToggleTheme}
              aria-label="Toggle dark mode"
            >
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => onNavigate('dashboard')}
            >
              Open Dashboard
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('marketplace')}
            >
              Explore Skills
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="landing-container">
          <div className="hero-grid">
            <div>
              <span className="badge badge-violet">
                <Sparkles size={13} /> Campus Peer-to-Peer Learning Economy
              </span>
              <h1 className="hero-title">
                Exchange Real Skills with Fellow Students — Without Spending Money.
              </h1>
              <p className="hero-tagline">Teach One Hour. Learn One Hour.</p>
              <p
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: '1rem',
                  marginTop: 14,
                  maxWidth: 560,
                  lineHeight: 1.65,
                }}
              >
                SkillSwap replaces expensive tutoring fees with a transparent time-credit ledger.
                Share what you already know—Python, Figma, Java, English, or study systems—and
                spend your earned credits to learn directly from peers.
              </p>

              <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => onNavigate('marketplace')}
                >
                  Explore Skills
                  <ArrowRight size={18} />
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-lg"
                  onClick={() => onNavigate('mentor-desk')}
                >
                  Offer a Skill
                </button>
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: 20,
                  marginTop: 24,
                  flexWrap: 'wrap',
                  fontSize: '0.84rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={16} color="var(--mint)" /> Instant member switching
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={16} color="var(--mint)" /> Ledger-backed credits
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={16} color="var(--mint)" /> Zero login friction
                </span>
              </div>
            </div>

            {/* Live Platform Snapshot Card */}
            <div className="card" style={{ padding: 24, boxShadow: 'var(--shadow-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div>
                  <div className="stat-label">Live Platform Snapshot</div>
                  <h3 style={{ fontSize: '1.1rem', marginTop: 2 }}>Real Demo Data Metrics</h3>
                </div>
                <span className="badge badge-mint">Ledger Active</span>
              </div>

              <div className="form-grid">
                <div className="card" style={{ background: 'var(--bg-subtle)', padding: 14 }}>
                  <div className="stat-label">Skill Offers</div>
                  <div className="stat-value" style={{ fontSize: '1.45rem' }}>
                    {state.offers.length}
                  </div>
                  <div className="stat-meta">{totalOpenSlots} open bookable slots</div>
                </div>
                <div className="card" style={{ background: 'var(--bg-subtle)', padding: 14 }}>
                  <div className="stat-label">Peer Members</div>
                  <div className="stat-value" style={{ fontSize: '1.45rem' }}>
                    {state.members.length}
                  </div>
                  <div className="stat-meta">10 starting credits each</div>
                </div>
                <div className="card" style={{ background: 'var(--bg-subtle)', padding: 14 }}>
                  <div className="stat-label">Credits Circulating</div>
                  <div className="stat-value" style={{ fontSize: '1.45rem' }}>
                    {totalCreditsInSystem}
                  </div>
                  <div className="stat-meta">100% ledger reconciled</div>
                </div>
                <div className="card" style={{ background: 'var(--bg-subtle)', padding: 14 }}>
                  <div className="stat-label">Sessions Tracked</div>
                  <div className="stat-value" style={{ fontSize: '1.45rem' }}>
                    {activeBookedCount + completedCount}
                  </div>
                  <div className="stat-meta">
                    {activeBookedCount} active · {completedCount} completed
                  </div>
                </div>
              </div>

              {/* Mandatory Student Attribution Card right in view */}
              <div
                style={{
                  marginTop: 16,
                  padding: 14,
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--primary-soft)',
                  border: '1px solid rgba(99, 102, 241, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary-text)' }}>
                    Student Project · Developed By
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.98rem', marginTop: 2 }}>
                    Harsh Vishwakarma
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    College Roll Number
                  </div>
                  <div className="mono" style={{ fontWeight: 800, fontSize: '0.96rem', color: 'var(--primary-text)' }}>
                    2601070033
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works in 3 Steps */}
      <section className="landing-section" style={{ background: 'var(--bg-surface)', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div className="landing-container">
          <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto 32px' }}>
            <span className="badge badge-indigo">How SkillSwap Works</span>
            <h2 style={{ fontSize: '1.75rem', marginTop: 10 }}>
              Three Simple Steps to Start Exchanging Knowledge
            </h2>
          </div>

          <div className="grid-3">
            <div className="card">
              <div className="stat-icon indigo" style={{ marginBottom: 14 }}>
                <BookOpen size={20} />
              </div>
              <h3 style={{ fontSize: '1.05rem' }}>1. Browse &amp; Book a Skill</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 8 }}>
                Filter peer offers by category, difficulty, and credit cost. Pick an open slot and
                confirm—your wallet is debited atomically into escrow.
              </p>
            </div>
            <div className="card">
              <div className="stat-icon violet" style={{ marginBottom: 14 }}>
                <CalendarClock size={20} />
              </div>
              <h3 style={{ fontSize: '1.05rem' }}>2. Attend &amp; Complete</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 8 }}>
                Meet for a focused 30- or 60-minute session. Once the session start time passes, the
                mentor marks it completed and receives the held credits.
              </p>
            </div>
            <div className="card">
              <div className="stat-icon mint" style={{ marginBottom: 14 }}>
                <Coins size={20} />
              </div>
              <h3 style={{ fontSize: '1.05rem' }}>3. Teach &amp; Earn Credits</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 8 }}>
                Publish your own skill offer in the Mentor Desk, teach fellow students, earn time
                credits, and reinvest them into learning new subjects.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Skills */}
      <section className="landing-section">
        <div className="landing-container">
          <div className="section-header">
            <div>
              <h2 style={{ fontSize: '1.6rem' }}>Featured Peer Skill Offers</h2>
              <p className="section-subtitle">
                Pulled live from the SkillSwap marketplace catalog.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => onNavigate('marketplace')}
            >
              View All {state.offers.length} Offers
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="cards-grid">
            {featuredOffers.map((offer) => {
              const mentor = state.members.find((m) => m.id === offer.mentorId);
              const openSlots = getAvailableSlots(offer.id, state);
              const { averageRating, ratingCount } = getOfferRatingStats(offer, state);

              return (
                <div key={offer.id} className="card card-interactive" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                    <span className="badge badge-indigo">{offer.category}</span>
                    <span className="badge badge-mint">{offer.creditCost} Credits</span>
                  </div>
                  <h3 style={{ fontSize: '1.02rem' }}>{offer.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', flex: 1 }}>
                    {offer.description}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Star size={14} color="#f59e0b" fill="#f59e0b" />
                      {averageRating.toFixed(1)} ({ratingCount})
                    </span>
                    <span>{openSlots.length} open slots</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="avatar avatar-sm" style={{ background: mentor?.avatarColor }}>
                        {mentor?.avatar}
                      </div>
                      <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>{mentor?.name}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        onNavigate('marketplace');
                        onSelectOffer(offer);
                      }}
                    >
                      Book
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits of Time-Credit Learning */}
      <section className="landing-section" style={{ background: 'var(--bg-surface)', borderTop: '1px solid var(--border-color)' }}>
        <div className="landing-container">
          <div style={{ maxWidth: 640, marginBottom: 28 }}>
            <h2 style={{ fontSize: '1.6rem' }}>Why Time-Credit Learning Works</h2>
            <p className="section-subtitle">
              Built for fairness, accountability, and zero financial barriers on campus.
            </p>
          </div>
          <div className="grid-3">
            <div className="card">
              <Users size={22} color="var(--primary)" style={{ marginBottom: 10 }} />
              <h3 style={{ fontSize: '1rem' }}>Equal Value for Every Hour</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 6 }}>
                Whether you teach Python debugging or conversational English, every member starts
                with 10 credits and earns by helping peers.
              </p>
            </div>
            <div className="card">
              <ShieldCheck size={22} color="var(--mint)" style={{ marginBottom: 10 }} />
              <h3 style={{ fontSize: '1rem' }}>Strict Escrow &amp; Ledger Integrity</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 6 }}>
                Credits are held on booking, released only on verified completion, and transparently
                refunded under fair 2-hour cancellation rules.
              </p>
            </div>
            <div className="card">
              <Award size={22} color="var(--secondary)" style={{ marginBottom: 10 }} />
              <h3 style={{ fontSize: '1rem' }}>Verified Peer Ratings</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 6 }}>
                Learners submit one verified 1–5 star rating per completed session, keeping
                marketplace quality authentic and trustworthy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Student Project / Developed By Section */}
      <section className="landing-section" style={{ paddingTop: 32, paddingBottom: 32 }}>
        <div className="landing-container">
          <div
            className="card"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
              flexWrap: 'wrap',
              borderColor: 'var(--primary)',
              background: 'var(--primary-soft)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div className="stat-icon indigo">
                <GraduationCap size={22} />
              </div>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary-text)' }}>
                  Student Project · Developed By
                </div>
                <div style={{ fontSize: '1.12rem', fontWeight: 800, marginTop: 2 }}>
                  Harsh Vishwakarma
                </div>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Roll Number: <strong className="mono">2601070033</strong>
                </div>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('dashboard')}
            >
              Launch Interactive App
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          marginTop: 'auto',
          borderTop: '1px solid var(--border-color)',
          background: 'var(--bg-surface)',
          padding: '22px 0',
        }}
      >
        <div
          className="landing-container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: '0.84rem',
            color: 'var(--text-muted)',
          }}
        >
          <div>
            <strong>SkillSwap</strong> — Teach One Hour. Learn One Hour. · Developed by{' '}
            <strong>Harsh Vishwakarma</strong> (Roll No: <span className="mono">2601070033</span>)
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <button
              type="button"
              onClick={() => onNavigate('marketplace')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary-text)', fontWeight: 600 }}
            >
              Marketplace
            </button>
            <button
              type="button"
              onClick={() => onNavigate('wallet')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary-text)', fontWeight: 600 }}
            >
              Credit Wallet
            </button>
            <button
              type="button"
              onClick={() => onNavigate('mentor-desk')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary-text)', fontWeight: 600 }}
            >
              Mentor Desk
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
