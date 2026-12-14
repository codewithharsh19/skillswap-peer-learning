import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Code2,
  Coins,
  Compass,
  Cpu,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Menu,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import {
  getAvailableSlots,
  getOfferRatingStats,
  getTopMentorsLeaderboard,
} from '../services/skillSwapService.js';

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
  onNavigate,
  onSelectOffer,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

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
  const featuredMentors = getTopMentorsLeaderboard(state);

  const openSkillByTitle = (keyword, e) => {
    if (e) e.stopPropagation();
    const match = state.offers.find((o) =>
      o.title.toLowerCase().includes(keyword.toLowerCase())
    );
    if (match) onSelectOffer(match);
  };

  return (
    <div className="landing-wrapper">
      {/* Top Navbar */}
      <header className="landing-nav">
        <div className="landing-container">
          <div className="landing-nav-inner">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 11,
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <div className="brand-mark">
                <ArrowLeftRight size={19} />
              </div>
              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: '1.16rem',
                    color: '#f8fafc',
                    lineHeight: 1.15,
                  }}
                >
                  SkillSwap
                </div>
                <div style={{ fontSize: '0.72rem', color: '#22d3ee', fontWeight: 600 }}>
                  Teach One Hour. Learn One Hour.
                </div>
              </div>
            </button>

            <div className="landing-nav-actions">
              <div className="landing-nav-desktop-links">
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{
                    background: '#141b30',
                    color: '#f8fafc',
                    borderColor: '#293653',
                  }}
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

              <button
                type="button"
                className="hamburger-btn"
                onClick={() => setDrawerOpen((prev) => !prev)}
                aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={drawerOpen}
                aria-controls="landing-nav-drawer"
              >
                {drawerOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <>
          <div
            className="landing-drawer-backdrop"
            onClick={() => setDrawerOpen(false)}
          />
          <aside
            id="landing-nav-drawer"
            className="landing-drawer"
            aria-label="Landing Navigation Drawer"
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: 14,
                borderBottom: '1px solid #293653',
              }}
            >
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: '#f8fafc' }}>
                Navigate SkillSwap
              </span>
              <button
                type="button"
                className="hamburger-btn"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
              >
                <X size={18} />
              </button>
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
              {[
                { id: 'dashboard', label: 'Overview', Icon: LayoutDashboard },
                { id: 'marketplace', label: 'Explore Skills', Icon: Compass },
                { id: 'sessions', label: 'My Sessions', Icon: CalendarCheck },
                { id: 'wallet', label: 'My Wallet', Icon: Wallet },
                { id: 'mentor-desk', label: 'Mentor Desk', Icon: GraduationCap },
              ].map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  className="nav-item"
                  onClick={() => {
                    setDrawerOpen(false);
                    onNavigate(id);
                  }}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </button>
              ))}
            </nav>

            <div className="sidebar-student-card">
              <strong>Harsh Vishwakarma</strong>
              <span>Roll No: 2601070033</span>
            </div>
          </aside>
        </>
      )}

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="landing-container">
          <div className="hero-grid">
            {/* Left Column */}
            <div>
              <span
                className="badge"
                style={{
                  background: 'rgba(139, 92, 246, 0.14)',
                  color: '#c4b5fd',
                  border: '1px solid rgba(139, 92, 246, 0.35)',
                }}
              >
                <Sparkles size={13} /> Peer-to-Peer Time-Credit Platform
              </span>

              <h1 className="hero-title">
                Your Skills Are{' '}
                <span className="hero-title-accent">Your Currency.</span>
              </h1>

              <p className="hero-tagline">Teach One Hour. Learn One Hour.</p>

              <p
                style={{
                  color: '#a5b4cc',
                  fontSize: '1.02rem',
                  marginTop: 14,
                  maxWidth: 530,
                  lineHeight: 1.68,
                }}
              >
                Exchange real expertise with fellow students through an escrow-backed time-credit
                ledger. Mentor peers in coding, design, or communication—and spend earned credits
                to learn any skill on campus.
              </p>

              <div style={{ display: 'flex', gap: 12, marginTop: 26, flexWrap: 'wrap' }}>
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
                  className="btn btn-lg"
                  style={{
                    background: '#141b30',
                    color: '#f8fafc',
                    border: '1px solid rgba(34, 211, 238, 0.38)',
                  }}
                  onClick={() => onNavigate('mentor-desk')}
                >
                  <Zap size={17} color="#22d3ee" />
                  Offer a Skill
                </button>
              </div>

              {/* Student Identity Glass Credential Card */}
              <div
                style={{
                  marginTop: 28,
                  padding: '15px 18px',
                  borderRadius: 14,
                  background: 'rgba(20, 27, 48, 0.9)',
                  border: '1px solid rgba(139, 92, 246, 0.34)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 18,
                  flexWrap: 'wrap',
                  boxShadow: '0 12px 30px rgba(2, 5, 16, 0.55)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      background: 'rgba(139, 92, 246, 0.18)',
                      border: '1px solid rgba(139, 92, 246, 0.38)',
                      color: '#c4b5fd',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <GraduationCap size={18} />
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: '0.7rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        color: '#22d3ee',
                        fontWeight: 700,
                      }}
                    >
                      Student Developer
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.96rem', color: '#f8fafc' }}>
                      Developed by Harsh Vishwakarma
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    paddingLeft: 16,
                    borderLeft: '1px solid rgba(255, 255, 255, 0.12)',
                  }}
                >
                  <div style={{ fontSize: '0.7rem', color: '#a5b4cc', textTransform: 'uppercase' }}>
                    Roll Number
                  </div>
                  <div
                    className="mono"
                    style={{ fontWeight: 800, fontSize: '0.95rem', color: '#34d399' }}
                  >
                    2601070033
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Bounded, Unclipped 3D Skill Exchange Stage */}
            <div className="hero-3d-stage" aria-label="3D Skill Exchange Illustration">
              <div className="hero-aura-orb" />

              {/* Floating Skill Cards (Python, UI/UX, Java, English) */}
              <button
                type="button"
                className="floating-skill-chip float-chip-1"
                onClick={(e) => openSkillByTitle('Python', e)}
              >
                <div className="stat-icon violet" style={{ width: 34, height: 34 }}>
                  <Code2 size={17} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#f8fafc' }}>
                    Python
                  </div>
                  <div style={{ fontSize: '0.73rem', color: '#34d399', fontWeight: 600 }}>
                    3 Credits · 60 min
                  </div>
                </div>
              </button>

              <button
                type="button"
                className="floating-skill-chip float-chip-2"
                onClick={(e) => openSkillByTitle('Figma', e)}
              >
                <div className="stat-icon cyan" style={{ width: 34, height: 34 }}>
                  <Layers size={17} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#f8fafc' }}>
                    UI/UX
                  </div>
                  <div style={{ fontSize: '0.73rem', color: '#22d3ee', fontWeight: 600 }}>
                    3 Credits · Design
                  </div>
                </div>
              </button>

              <button
                type="button"
                className="floating-skill-chip float-chip-3"
                onClick={(e) => openSkillByTitle('Java', e)}
              >
                <div className="stat-icon indigo" style={{ width: 34, height: 34 }}>
                  <Cpu size={17} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#f8fafc' }}>
                    Java
                  </div>
                  <div style={{ fontSize: '0.73rem', color: '#a5b4fc', fontWeight: 600 }}>
                    3 Credits · OOP
                  </div>
                </div>
              </button>

              <button
                type="button"
                className="floating-skill-chip float-chip-4"
                onClick={(e) => openSkillByTitle('English', e)}
              >
                <div className="stat-icon mint" style={{ width: 34, height: 34 }}>
                  <MessageSquare size={17} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#f8fafc' }}>
                    English
                  </div>
                  <div style={{ fontSize: '0.73rem', color: '#34d399', fontWeight: 600 }}>
                    1 Credit · Fluency
                  </div>
                </div>
              </button>

              {/* Central 3D Layered Knowledge Exchange Card */}
              <div className="hero-3d-core">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 14,
                  }}
                >
                  <span
                    className="badge"
                    style={{
                      background: 'rgba(139, 92, 246, 0.2)',
                      color: '#c4b5fd',
                      border: '1px solid rgba(139, 92, 246, 0.38)',
                    }}
                  >
                    Peer Exchange Engine
                  </span>
                  <span className="badge badge-mint">Escrow Active</span>
                </div>

                {/* Rich Layered 3D Isometric-Inspired SVG Illustration */}
                <svg
                  viewBox="0 0 320 185"
                  width="100%"
                  height="176"
                  role="img"
                  aria-label="Two students exchanging knowledge and time credits"
                >
                  <defs>
                    <linearGradient id="lpArc1" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#8B5CF6" />
                      <stop offset="100%" stopColor="#22D3EE" />
                    </linearGradient>
                    <linearGradient id="lpArc2" x1="100%" y1="0%" x2="0%" y2="0%">
                      <stop offset="0%" stopColor="#22D3EE" />
                      <stop offset="100%" stopColor="#34D399" />
                    </linearGradient>
                    <radialGradient id="lpCore" cx="50%" cy="40%" r="60%">
                      <stop offset="0%" stopColor="#22D3EE" />
                      <stop offset="100%" stopColor="#8B5CF6" />
                    </radialGradient>
                    <linearGradient id="lpDeck" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="rgba(139, 92, 246, 0.22)" />
                      <stop offset="100%" stopColor="rgba(34, 211, 238, 0.12)" />
                    </linearGradient>
                  </defs>

                  {/* 3D Isometric Base Platform */}
                  <polygon
                    points="160,136 284,96 160,56 36,96"
                    fill="url(#lpDeck)"
                    stroke="rgba(139, 92, 246, 0.38)"
                    strokeWidth="1.2"
                  />
                  <polygon
                    points="36,96 160,136 160,148 36,108"
                    fill="rgba(139, 92, 246, 0.14)"
                  />
                  <polygon
                    points="284,96 160,136 160,148 284,108"
                    fill="rgba(34, 211, 238, 0.12)"
                  />

                  {/* Orbital rings */}
                  <ellipse
                    cx="160"
                    cy="94"
                    rx="102"
                    ry="34"
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.1)"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />

                  {/* Knowledge Transfer Flows */}
                  <path
                    d="M 68 88 Q 160 20 252 88"
                    fill="none"
                    stroke="url(#lpArc1)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 252 98 Q 160 162 68 98"
                    fill="none"
                    stroke="url(#lpArc2)"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                    strokeLinecap="round"
                  />

                  {/* Left Student Avatar Pedestal (Mentor) */}
                  <circle cx="64" cy="92" r="26" fill="#141B30" stroke="#8B5CF6" strokeWidth="2.2" />
                  <circle cx="64" cy="85" r="8" fill="#F8FAFC" />
                  <path d="M 49 107 C 49 97 79 97 79 107" fill="#C4B5FD" />
                  <rect x="38" y="124" width="52" height="18" rx="9" fill="#141B30" stroke="rgba(139,92,246,0.45)" />
                  <text x="64" y="136" textAnchor="middle" fill="#C4B5FD" fontSize="8.5" fontWeight="700" fontFamily="Inter, sans-serif">
                    MENTOR
                  </text>

                  {/* Center 3D Time-Credit Sphere */}
                  <circle cx="160" cy="92" r="27" fill="rgba(34, 211, 238, 0.14)" />
                  <circle cx="160" cy="92" r="21" fill="url(#lpCore)" />
                  <text x="160" y="90" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
                    1 HR
                  </text>
                  <text x="160" y="102" textAnchor="middle" fill="#E0F2FE" fontSize="7.5" fontWeight="700" fontFamily="Inter, sans-serif">
                    CREDIT
                  </text>

                  {/* Right Student Avatar Pedestal (Learner) */}
                  <circle cx="256" cy="92" r="26" fill="#141B30" stroke="#22D3EE" strokeWidth="2.2" />
                  <circle cx="256" cy="85" r="8" fill="#F8FAFC" />
                  <path d="M 241 107 C 241 97 271 97 271 107" fill="#67E8F9" />
                  <rect x="230" y="124" width="52" height="18" rx="9" fill="#141B30" stroke="rgba(34,211,238,0.45)" />
                  <text x="256" y="136" textAnchor="middle" fill="#67E8F9" fontSize="8.5" fontWeight="700" fontFamily="Inter, sans-serif">
                    LEARNER
                  </text>

                  {/* Top & Bottom Credit Badges */}
                  <rect x="128" y="14" width="64" height="20" rx="10" fill="#141B30" stroke="rgba(52,211,153,0.5)" />
                  <text x="160" y="27" textAnchor="middle" fill="#34D399" fontSize="9" fontWeight="800" fontFamily="Inter, sans-serif">
                    +3 CREDITS
                  </text>
                </svg>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 10,
                    marginTop: 10,
                    paddingTop: 12,
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#a5b4cc' }}>Live Catalog</div>
                    <div style={{ fontWeight: 800, fontSize: '1.15rem', color: '#f8fafc' }}>
                      {state.offers.length} Skills
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#a5b4cc' }}>Open Slots</div>
                    <div style={{ fontWeight: 800, fontSize: '1.15rem', color: '#22d3ee' }}>
                      {totalOpenSlots} Available
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Platform Statistics Band */}
      <section className="lp-stats-band">
        <div className="landing-container">
          <div className="stats-grid">
            <div className="lp-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#a5b4cc', fontWeight: 600 }}>Peer Skill Offers</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', fontWeight: 800, color: '#f8fafc', marginTop: 4 }}>
                  {state.offers.length}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#22d3ee', marginTop: 4 }}>
                  {totalOpenSlots} open slots next 7 days
                </div>
              </div>
              <div className="stat-icon violet">
                <BookOpen size={20} />
              </div>
            </div>

            <div className="lp-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#a5b4cc', fontWeight: 600 }}>Campus Members</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', fontWeight: 800, color: '#f8fafc', marginTop: 4 }}>
                  {state.members.length}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#a5b4cc', marginTop: 4 }}>
                  10 starting credits each
                </div>
              </div>
              <div className="stat-icon cyan">
                <Users size={20} />
              </div>
            </div>

            <div className="lp-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#a5b4cc', fontWeight: 600 }}>Credits Circulating</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', fontWeight: 800, color: '#34d399', marginTop: 4 }}>
                  {totalCreditsInSystem}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#a5b4cc', marginTop: 4 }}>
                  100% ledger reconciled
                </div>
              </div>
              <div className="stat-icon mint">
                <Coins size={20} />
              </div>
            </div>

            <div className="lp-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#a5b4cc', fontWeight: 600 }}>Sessions Tracked</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', fontWeight: 800, color: '#f8fafc', marginTop: 4 }}>
                  {activeBookedCount + completedCount}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#a5b4cc', marginTop: 4 }}>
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

      {/* How SkillSwap Works */}
      <section className="lp-section">
        <div className="landing-container">
          <div style={{ maxWidth: 640, marginBottom: 34 }}>
            <span className="badge badge-violet">How SkillSwap Works</span>
            <h2 style={{ fontSize: '1.95rem', marginTop: 10 }}>
              Three Simple Steps to Exchange Knowledge
            </h2>
            <p style={{ color: '#a5b4cc', marginTop: 6 }}>
              Every session is protected by atomic escrow accounting and verified peer ratings.
            </p>
          </div>

          <div className="grid-3">
            <div className="lp-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div className="stat-icon violet">
                  <BookOpen size={20} />
                </div>
                <span className="mono" style={{ color: '#8b5cf6', fontWeight: 800, fontSize: '0.9rem' }}>
                  01
                </span>
              </div>
              <h3 style={{ fontSize: '1.1rem' }}>Browse &amp; Book a Skill</h3>
              <p style={{ color: '#a5b4cc', fontSize: '0.9rem', marginTop: 8 }}>
                Filter by category, difficulty, and credit cost. Pick an open slot—your wallet is
                debited atomically into escrow with overlap checks.
              </p>
            </div>

            <div className="lp-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div className="stat-icon cyan">
                  <CalendarClock size={20} />
                </div>
                <span className="mono" style={{ color: '#22d3ee', fontWeight: 800, fontSize: '0.9rem' }}>
                  02
                </span>
              </div>
              <h3 style={{ fontSize: '1.1rem' }}>Attend &amp; Complete</h3>
              <p style={{ color: '#a5b4cc', fontSize: '0.9rem', marginTop: 8 }}>
                Meet for a focused 30- or 60-minute 1-on-1 session. Once start time passes, the
                mentor marks completion to unlock held credits.
              </p>
            </div>

            <div className="lp-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div className="stat-icon mint">
                  <Coins size={20} />
                </div>
                <span className="mono" style={{ color: '#34d399', fontWeight: 800, fontSize: '0.9rem' }}>
                  03
                </span>
              </div>
              <h3 style={{ fontSize: '1.1rem' }}>Teach &amp; Earn Credits</h3>
              <p style={{ color: '#a5b4cc', fontSize: '0.9rem', marginTop: 8 }}>
                Publish your own skill offer in Mentor Desk, receive verified ratings, and spend
                earned credits to master new subjects.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Explore Popular Skills */}
      <section className="lp-section-alt">
        <div className="landing-container">
          <div className="section-header" style={{ marginBottom: 28 }}>
            <div>
              <span className="badge badge-cyan" style={{ marginBottom: 8 }}>
                Explore Popular Skills
              </span>
              <h2 style={{ fontSize: '1.85rem' }}>Live Campus Marketplace Offerings</h2>
              <p style={{ color: '#a5b4cc', fontSize: '0.94rem', marginTop: 4 }}>
                Directly sourced from active peer mentors with real-time slot counts.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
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
              const accent = CATEGORY_ACCENTS[offer.category] || CATEGORY_ACCENTS.Programming;

              return (
                <div
                  key={offer.id}
                  className="lp-card"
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
                  <h3 style={{ fontSize: '1.05rem', color: '#f8fafc' }}>{offer.title}</h3>
                  <p style={{ color: '#a5b4cc', fontSize: '0.86rem', flex: 1 }}>
                    {offer.description}
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '0.82rem',
                      color: '#a5b4cc',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Star size={14} color="#fbbf24" fill="#fbbf24" />
                      <strong style={{ color: '#f8fafc' }}>{averageRating.toFixed(1)}</strong> ({ratingCount})
                    </span>
                    <span style={{ color: '#22d3ee', fontWeight: 600 }}>
                      {openSlots.length} open slots
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: 12,
                      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <div className="avatar avatar-sm" style={{ background: mentor?.avatarColor }}>
                        {mentor?.avatar}
                      </div>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f8fafc' }}>
                        {mentor?.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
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

      {/* Featured Mentors */}
      <section className="lp-section">
        <div className="landing-container">
          <div className="section-header" style={{ marginBottom: 28 }}>
            <div>
              <span className="badge badge-violet" style={{ marginBottom: 8 }}>
                Featured Mentors
              </span>
              <h2 style={{ fontSize: '1.85rem' }}>Learn From Verified Campus Peers</h2>
              <p style={{ color: '#a5b4cc', fontSize: '0.94rem', marginTop: 4 }}>
                Switch between any demo member inside the app to explore both learner and mentor
                perspectives.
              </p>
            </div>
          </div>

          <div className="stats-grid">
            {featuredMentors.map(({ member, offerCount, avgRating }) => (
              <div key={member.id} className="lp-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="avatar" style={{ background: member.avatarColor }}>
                    {member.avatar}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.98rem', color: '#f8fafc' }}>
                      {member.name}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: '#22d3ee', fontWeight: 600 }}>
                      {offerCount} active offers · ★ {avgRating.toFixed(1)}
                    </div>
                  </div>
                </div>
                <p style={{ fontSize: '0.84rem', color: '#a5b4cc', flex: 1 }}>{member.bio}</p>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {member.skills.slice(0, 3).map((sk) => (
                    <span
                      key={sk}
                      className="badge"
                      style={{
                        background: 'rgba(255, 255, 255, 0.05)',
                        color: '#cbd5e1',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                      }}
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why SkillSwap? */}
      <section className="lp-section-alt">
        <div className="landing-container">
          <div style={{ maxWidth: 620, marginBottom: 28 }}>
            <span className="badge badge-mint" style={{ marginBottom: 8 }}>
              Why SkillSwap?
            </span>
            <h2 style={{ fontSize: '1.85rem' }}>Engineered for Fairness &amp; Credit Integrity</h2>
          </div>

          <div className="grid-3">
            <div className="lp-card">
              <CheckCircle2 size={22} color="#34d399" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.04rem' }}>Zero Financial Barriers</h3>
              <p style={{ color: '#a5b4cc', fontSize: '0.88rem', marginTop: 6 }}>
                Every member starts with 10 time credits, making 1-on-1 peer tutoring accessible
                without money or subscriptions.
              </p>
            </div>
            <div className="lp-card">
              <ShieldCheck size={22} color="#22d3ee" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.04rem' }}>Escrow &amp; Ledger Precision</h3>
              <p style={{ color: '#a5b4cc', fontSize: '0.88rem', marginTop: 6 }}>
                Signed transactions enforce non-negative balances, overlap detection, and exact
                2-hour cancellation refund policies.
              </p>
            </div>
            <div className="lp-card">
              <Award size={22} color="#8b5cf6" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.04rem' }}>Authentic Peer Ratings</h3>
              <p style={{ color: '#a5b4cc', fontSize: '0.88rem', marginTop: 6 }}>
                Ratings are locked to one verified submission per completed session so marketplace
                scores stay trustworthy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width Premium Dark Footer */}
      <footer className="site-footer">
        <div className="landing-container">
          <div className="footer-grid">
            {/* Brand Column */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 12 }}>
                <div className="brand-mark">
                  <ArrowLeftRight size={19} />
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: '1.2rem',
                      color: '#f8fafc',
                    }}
                  >
                    SkillSwap
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#22d3ee', fontWeight: 600 }}>
                    Teach One Hour. Learn One Hour.
                  </div>
                </div>
              </div>
              <p style={{ fontSize: '0.88rem', color: '#a5b4cc', lineHeight: 1.65, maxWidth: 340 }}>
                A peer-to-peer student skill exchange and time-credit marketplace powered by an
                atomic signed ledger, escrow booking validation, and persistent browser storage.
              </p>
            </div>

            {/* Organized Navigation Links */}
            <div>
              <div className="footer-heading">Platform</div>
              <div className="footer-link-list">
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => onNavigate('dashboard')}
                >
                  Overview
                </button>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => onNavigate('marketplace')}
                >
                  Explore Skills
                </button>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => onNavigate('sessions')}
                >
                  My Sessions
                </button>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => onNavigate('wallet')}
                >
                  My Wallet
                </button>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => onNavigate('mentor-desk')}
                >
                  Mentor Desk
                </button>
              </div>
            </div>

            {/* Core Mechanics */}
            <div>
              <div className="footer-heading">Core Architecture</div>
              <div className="footer-link-list" style={{ fontSize: '0.88rem', color: '#cbd5e1' }}>
                <span>Signed Credit Ledger</span>
                <span>Escrow &amp; 2h Refund Rules</span>
                <span>Max 3 Active Bookings</span>
                <span>Overlap &amp; Self-Book Guards</span>
                <span>1–5 Star Verified Ratings</span>
              </div>
            </div>

            {/* Separate Student Information Card */}
            <div className="footer-student-box">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 10,
                  color: '#22d3ee',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                }}
              >
                <GraduationCap size={15} />
                <span>Student Project Info</span>
              </div>
              <div style={{ fontSize: '0.94rem', fontWeight: 700, color: '#f8fafc' }}>
                Developed by: Harsh Vishwakarma
              </div>
              <div style={{ fontSize: '0.88rem', color: '#cbd5e1', marginTop: 6 }}>
                Roll Number:{' '}
                <strong className="mono" style={{ color: '#34d399', fontSize: '0.94rem' }}>
                  2601070033
                </strong>
              </div>
              <div style={{ fontSize: '0.78rem', color: '#a5b4cc', marginTop: 8 }}>
                React · Vite · Custom CSS3 · LocalStorage
              </div>
            </div>
          </div>

          <div className="footer-bottom-bar">
            <span>© 2026 SkillSwap. Built for Peer-to-Peer Learning.</span>
            <span style={{ color: '#a5b4cc' }}>
              Teach One Hour. Learn One Hour.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
