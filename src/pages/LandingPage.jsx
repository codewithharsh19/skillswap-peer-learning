import React from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Code2,
  Coins,
  Cpu,
  GraduationCap,
  Layers,
  MessageSquare,
  Moon,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Users,
  Zap,
} from 'lucide-react';
import { getAvailableSlots, getOfferRatingStats } from '../services/skillSwapService.js';

const CATEGORY_ACCENTS = {
  Programming: { color: '#a78bfa', bg: 'rgba(139, 92, 246, 0.16)', border: 'rgba(139, 92, 246, 0.35)' },
  Design: { color: '#22d3ee', bg: 'rgba(34, 211, 238, 0.14)', border: 'rgba(34, 211, 238, 0.35)' },
  Communication: { color: '#34d399', bg: 'rgba(52, 211, 153, 0.14)', border: 'rgba(52, 211, 153, 0.35)' },
  Languages: { color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.14)', border: 'rgba(56, 189, 248, 0.35)' },
  Academics: { color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.14)', border: 'rgba(251, 191, 36, 0.35)' },
  Productivity: { color: '#818cf8', bg: 'rgba(129, 140, 248, 0.15)', border: 'rgba(129, 140, 248, 0.35)' },
  'Creative Skills': { color: '#f472b6', bg: 'rgba(244, 114, 182, 0.14)', border: 'rgba(244, 114, 182, 0.35)' },
};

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

  const openSkillByTitle = (keyword) => {
    const match = state.offers.find((o) =>
      o.title.toLowerCase().includes(keyword.toLowerCase())
    );
    onNavigate('marketplace');
    if (match) onSelectOffer(match);
  };

  return (
    <div className="landing-wrapper">
      {/* Glass Navbar */}
      <header className="landing-nav">
        <div
          className="landing-container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 72,
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="brand-mark">
              <ArrowLeftRight size={20} />
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem' }}>
                SkillSwap
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--secondary)', fontWeight: 600 }}>
                Time-Credit Peer Economy
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="icon-btn"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => onNavigate('dashboard')}
            >
              Overview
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
              <span className="badge badge-cyan">
                <Sparkles size={13} /> Futuristic Peer-to-Peer EdTech &amp; Time-Credit Fintech
              </span>

              <h1 className="hero-title gradient-text-animated">
                Your Skills Are Your Currency.
              </h1>

              <p className="hero-tagline">Teach One Hour. Learn One Hour.</p>

              <p
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: '1.03rem',
                  marginTop: 16,
                  maxWidth: 560,
                  lineHeight: 1.68,
                }}
              >
                Trade real expertise directly with fellow students on an escrow-backed time-credit
                ledger. Mentor peers in Python, UI/UX, Java, or Communication—and invest earned
                credits into mastering your next skill.
              </p>

              <div style={{ display: 'flex', gap: 14, marginTop: 28, flexWrap: 'wrap' }}>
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
                  className="btn btn-secondary btn-lg"
                  onClick={() => onNavigate('mentor-desk')}
                >
                  <Zap size={17} />
                  Offer a Skill
                </button>
              </div>

              {/* Student Identity Credential Pill */}
              <div
                style={{
                  marginTop: 28,
                  padding: '14px 18px',
                  borderRadius: 16,
                  background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.18), rgba(34, 211, 238, 0.1))',
                  border: '1px solid rgba(139, 92, 246, 0.36)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 18,
                  flexWrap: 'wrap',
                  boxShadow: '0 10px 28px rgba(4, 7, 19, 0.4)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="stat-icon violet" style={{ width: 38, height: 38 }}>
                    <GraduationCap size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--secondary)', fontWeight: 700 }}>
                      Student Project · Developed By
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '1rem' }}>Harsh Vishwakarma</div>
                  </div>
                </div>
                <div
                  style={{
                    paddingLeft: 14,
                    borderLeft: '1px solid var(--border-strong)',
                  }}
                >
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Roll No
                  </div>
                  <div className="mono" style={{ fontWeight: 800, fontSize: '0.96rem', color: 'var(--mint)' }}>
                    2601070033
                  </div>
                </div>
              </div>
            </div>

            {/* 3D Interactive Knowledge Exchange Visual */}
            <div className="hero-3d-stage" aria-label="Interactive 3D Skill Exchange Preview">
              <div className="hero-aura-orb" />

              {/* Floating Skill Cards: Python, UI/UX, Java, English */}
              <button
                type="button"
                className="floating-skill-chip float-chip-1"
                onClick={() => openSkillByTitle('Python')}
              >
                <div className="stat-icon violet" style={{ width: 36, height: 36 }}>
                  <Code2 size={18} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Python</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--mint)' }}>3 Credits · 60m</div>
                </div>
              </button>

              <button
                type="button"
                className="floating-skill-chip float-chip-2"
                onClick={() => openSkillByTitle('Figma')}
              >
                <div className="stat-icon cyan" style={{ width: 36, height: 36 }}>
                  <Layers size={18} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>UI/UX</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--secondary)' }}>3 Credits · Design</div>
                </div>
              </button>

              <button
                type="button"
                className="floating-skill-chip float-chip-3"
                onClick={() => openSkillByTitle('Java')}
              >
                <div className="stat-icon indigo" style={{ width: 36, height: 36 }}>
                  <Cpu size={18} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Java</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--primary-text)' }}>3 Credits · OOP</div>
                </div>
              </button>

              <button
                type="button"
                className="floating-skill-chip float-chip-4"
                onClick={() => openSkillByTitle('English')}
              >
                <div className="stat-icon mint" style={{ width: 36, height: 36 }}>
                  <MessageSquare size={18} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>English</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--mint)' }}>1 Credit · Fluency</div>
                </div>
              </button>

              <div className="floating-coin" style={{ top: '46%', left: -14 }}>
                <Coins size={13} /> +3 CR
              </div>
              <div className="floating-coin" style={{ top: '42%', right: -14 }}>
                <ShieldCheck size={13} /> Escrow
              </div>

              {/* 3D Tilted Centerpiece Knowledge Exchange Core */}
              <div className="hero-3d-core">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span className="badge badge-violet">Live Exchange Node</span>
                  <span className="badge badge-mint">100% Reconciled</span>
                </div>

                {/* Custom 3D-inspired SVG Illustration of Peer Knowledge Exchange */}
                <svg
                  viewBox="0 0 280 150"
                  width="100%"
                  height="140"
                  role="img"
                  aria-label="Illustration of two students exchanging skills via time credits"
                >
                  <defs>
                    <linearGradient id="bridgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#8B5CF6" />
                      <stop offset="50%" stopColor="#22D3EE" />
                      <stop offset="100%" stopColor="#34D399" />
                    </linearGradient>
                    <linearGradient id="orbGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#8B5CF6" />
                      <stop offset="100%" stopColor="#22D3EE" />
                    </linearGradient>
                  </defs>

                  {/* Orbital rings */}
                  <ellipse cx="140" cy="76" rx="108" ry="40" fill="none" stroke="rgba(139,92,246,0.28)" strokeWidth="1.5" strokeDasharray="4 4" />
                  <ellipse cx="140" cy="76" rx="76" ry="26" fill="none" stroke="rgba(34,211,238,0.3)" strokeWidth="1.5" />

                  {/* Exchange arc */}
                  <path d="M 52 74 Q 140 18 228 74" fill="none" stroke="url(#bridgeGrad)" strokeWidth="3" strokeLinecap="round" />
                  <path d="M 228 80 Q 140 136 52 80" fill="none" stroke="url(#bridgeGrad)" strokeWidth="2.5" strokeDasharray="5 4" strokeLinecap="round" />

                  {/* Left Student Node (Mentor) */}
                  <circle cx="48" cy="76" r="24" fill="rgba(139,92,246,0.22)" stroke="#8B5CF6" strokeWidth="2" />
                  <circle cx="48" cy="70" r="7" fill="#F8FAFC" />
                  <path d="M 35 90 C 35 81 61 81 61 90" fill="#C4B5FD" />

                  {/* Center Time-Credit Core */}
                  <circle cx="140" cy="76" r="22" fill="url(#orbGrad)" opacity="0.95" />
                  <text x="140" y="81" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
                    1 HR
                  </text>

                  {/* Right Student Node (Learner) */}
                  <circle cx="232" cy="76" r="24" fill="rgba(34,211,238,0.2)" stroke="#22D3EE" strokeWidth="2" />
                  <circle cx="232" cy="70" r="7" fill="#F8FAFC" />
                  <path d="M 219 90 C 219 81 245 81 245 90" fill="#67E8F9" />
                </svg>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 10,
                    marginTop: 10,
                    paddingTop: 12,
                    borderTop: '1px solid var(--border-color)',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Active Offers</div>
                    <div style={{ fontWeight: 800, fontSize: '1.18rem' }}>{state.offers.length} Skills</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Bookable Slots</div>
                    <div style={{ fontWeight: 800, fontSize: '1.18rem', color: 'var(--secondary)' }}>
                      {totalOpenSlots} Open
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Telemetry Bar */}
      <section style={{ padding: '12px 0 42px' }}>
        <div className="landing-container">
          <div className="stats-grid">
            <div className="stat-card">
              <div>
                <div className="stat-label">Peer Skill Offers</div>
                <div className="stat-value">{state.offers.length}</div>
                <div className="stat-meta">{totalOpenSlots} open slots next 7 days</div>
              </div>
              <div className="stat-icon violet">
                <BookOpen size={20} />
              </div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Active Campus Members</div>
                <div className="stat-value">{state.members.length}</div>
                <div className="stat-meta">Instant member switcher</div>
              </div>
              <div className="stat-icon cyan">
                <Users size={20} />
              </div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Credits Circulating</div>
                <div className="stat-value" style={{ color: 'var(--mint)' }}>
                  {totalCreditsInSystem}
                </div>
                <div className="stat-meta">100% ledger reconciled</div>
              </div>
              <div className="stat-icon mint">
                <Coins size={20} />
              </div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Sessions Tracked</div>
                <div className="stat-value">{activeBookedCount + completedCount}</div>
                <div className="stat-meta">
                  {activeBookedCount} active · {completedCount} completed
                </div>
              </div>
              <div className="stat-icon indigo">
                <CalendarClock size={20} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="landing-section" style={{ borderTop: '1px solid var(--border-color)' }}>
        <div className="landing-container">
          <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto 36px' }}>
            <span className="badge badge-violet">How SkillSwap Works</span>
            <h2 style={{ fontSize: '2rem', marginTop: 10 }}>
              Built Like a Fintech. Designed for Peer Learning.
            </h2>
          </div>

          <div className="grid-3">
            <div className="card card-interactive">
              <div className="stat-icon violet" style={{ marginBottom: 16 }}>
                <BookOpen size={20} />
              </div>
              <h3 style={{ fontSize: '1.1rem' }}>1. Discover &amp; Reserve</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 8 }}>
                Filter by category, difficulty, and cost. Selecting an open slot locks your seat
                and places credits securely into escrow.
              </p>
            </div>
            <div className="card card-interactive">
              <div className="stat-icon cyan" style={{ marginBottom: 16 }}>
                <CalendarClock size={20} />
              </div>
              <h3 style={{ fontSize: '1.1rem' }}>2. Learn &amp; Verify</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 8 }}>
                Attend your 30- or 60-minute session. Once start time passes, the mentor completes
                the session to unlock earned credits.
              </p>
            </div>
            <div className="card card-interactive">
              <div className="stat-icon mint" style={{ marginBottom: 16 }}>
                <Coins size={20} />
              </div>
              <h3 style={{ fontSize: '1.1rem' }}>3. Teach &amp; Multiply</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 8 }}>
                Publish your own offers in Mentor Desk, earn verified peer ratings, and turn your
                knowledge into continuous learning credits.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Skills Showcase */}
      <section className="landing-section" style={{ borderTop: '1px solid var(--border-color)' }}>
        <div className="landing-container">
          <div className="section-header">
            <div>
              <h2 style={{ fontSize: '1.75rem' }}>Featured Peer Skill Offers</h2>
              <p className="section-subtitle">
                Live offerings from our campus mentors, ready for instant booking.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => onNavigate('marketplace')}
            >
              Explore All {state.offers.length} Skills
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="cards-grid">
            {featuredOffers.map((offer) => {
              const mentor = state.members.find((m) => m.id === offer.mentorId);
              const openSlots = getAvailableSlots(offer.id, state);
              const { averageRating, ratingCount } = getOfferRatingStats(offer, state);
              const accent = CATEGORY_ACCENTS[offer.category] || CATEGORY_ACCENTS.Programming;

              return (
                <div
                  key={offer.id}
                  className="card card-interactive"
                  style={{ display: 'flex', flexDirection: 'column', gap: 12, overflow: 'hidden' }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 3,
                      background: accent.color,
                    }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                    <span
                      className="badge"
                      style={{
                        background: accent.bg,
                        color: accent.color,
                        border: `1px solid ${accent.border}`,
                      }}
                    >
                      {offer.category}
                    </span>
                    <span className="badge badge-mint">{offer.creditCost} Credits</span>
                  </div>
                  <h3 style={{ fontSize: '1.05rem' }}>{offer.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', flex: 1 }}>
                    {offer.description}
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '0.82rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Star size={14} color="#fbbf24" fill="#fbbf24" />
                      {averageRating.toFixed(1)} ({ratingCount})
                    </span>
                    <span>{openSlots.length} open slots</span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: 12,
                      borderTop: '1px solid var(--border-color)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <div className="avatar avatar-sm" style={{ background: mentor?.avatarColor }}>
                        {mentor?.avatar}
                      </div>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{mentor?.name}</span>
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

      {/* Benefits Section */}
      <section className="landing-section" style={{ borderTop: '1px solid var(--border-color)' }}>
        <div className="landing-container">
          <div className="grid-3">
            <div className="card">
              <CheckCircle2 size={22} color="var(--mint)" style={{ marginBottom: 10 }} />
              <h3 style={{ fontSize: '1.02rem' }}>Zero Financial Friction</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 6 }}>
                Every member starts with 10 time credits so anyone can learn immediately and pay it
                forward by teaching.
              </p>
            </div>
            <div className="card">
              <ShieldCheck size={22} color="var(--secondary)" style={{ marginBottom: 10 }} />
              <h3 style={{ fontSize: '1.02rem' }}>Atomic Escrow Accounting</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 6 }}>
                Signed ledger entries enforce zero negative balances, overlap protection, and
                exact 2-hour cancellation refund math.
              </p>
            </div>
            <div className="card">
              <Award size={22} color="var(--primary)" style={{ marginBottom: 10 }} />
              <h3 style={{ fontSize: '1.02rem' }}>Verified Peer Reputation</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 6 }}>
                Only learners who complete a booked session can submit a 1–5 star rating for that
                mentor offer.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          marginTop: 'auto',
          borderTop: '1px solid var(--border-color)',
          background: 'rgba(8, 11, 24, 0.72)',
          backdropFilter: 'blur(16px)',
          padding: '24px 0',
        }}
      >
        <div
          className="landing-container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 14,
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
          }}
        >
          <div>
            <strong style={{ color: 'var(--text-primary)' }}>SkillSwap</strong> — Teach One Hour.
            Learn One Hour. · Created by{' '}
            <strong style={{ color: 'var(--text-primary)' }}>Harsh Vishwakarma</strong> · Roll No:{' '}
            <span className="mono" style={{ color: 'var(--secondary)', fontWeight: 700 }}>
              2601070033
            </span>
          </div>
          <div style={{ display: 'flex', gap: 18 }}>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary-text)', fontWeight: 600 }}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => onNavigate('marketplace')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--secondary)', fontWeight: 600 }}
            >
              Explore Skills
            </button>
            <button
              type="button"
              onClick={() => onNavigate('wallet')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--mint)', fontWeight: 600 }}
            >
              My Wallet
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
