import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Clock,
  Code2,
  Coins,
  Globe,
  MessageSquare,
  Palette,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  UserX,
  Zap,
} from 'lucide-react';
import { SKILL_CATEGORIES, SKILL_LEVELS } from '../data/seedData.js';
import { filterAndSortOffers } from '../utils/marketplaceFilters.js';

const CATEGORY_THEME = {
  Programming: {
    color: '#a78bfa',
    bg: 'rgba(139, 92, 246, 0.16)',
    border: 'rgba(139, 92, 246, 0.36)',
    gradient: 'linear-gradient(90deg, #8b5cf6, #6366f1)',
    Icon: Code2,
  },
  Design: {
    color: '#22d3ee',
    bg: 'rgba(34, 211, 238, 0.15)',
    border: 'rgba(34, 211, 238, 0.36)',
    gradient: 'linear-gradient(90deg, #22d3ee, #3b82f6)',
    Icon: Palette,
  },
  Communication: {
    color: '#34d399',
    bg: 'rgba(52, 211, 153, 0.15)',
    border: 'rgba(52, 211, 153, 0.36)',
    gradient: 'linear-gradient(90deg, #34d399, #22d3ee)',
    Icon: MessageSquare,
  },
  Languages: {
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.15)',
    border: 'rgba(56, 189, 248, 0.36)',
    gradient: 'linear-gradient(90deg, #38bdf8, #818cf8)',
    Icon: Globe,
  },
  Academics: {
    color: '#fbbf24',
    bg: 'rgba(251, 191, 36, 0.15)',
    border: 'rgba(251, 191, 36, 0.36)',
    gradient: 'linear-gradient(90deg, #fbbf24, #f97316)',
    Icon: BookOpen,
  },
  Productivity: {
    color: '#818cf8',
    bg: 'rgba(129, 140, 248, 0.16)',
    border: 'rgba(129, 140, 248, 0.36)',
    gradient: 'linear-gradient(90deg, #818cf8, #22d3ee)',
    Icon: Zap,
  },
  'Creative Skills': {
    color: '#f472b6',
    bg: 'rgba(244, 114, 182, 0.15)',
    border: 'rgba(244, 114, 182, 0.36)',
    gradient: 'linear-gradient(90deg, #f472b6, #8b5cf6)',
    Icon: Sparkles,
  },
};

export default function MarketplacePage({ state, currentMember, onSelectOffer }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [sortBy, setSortBy] = useState('rating-desc');

  const filteredOffers = useMemo(
    () =>
      filterAndSortOffers(state.offers, state, {
        search,
        category,
        level,
        sortBy,
      }),
    [state, search, category, level, sortBy]
  );

  const hasActiveFilters = search.trim() !== '' || category !== 'All' || level !== 'All';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
            Explore Skills Marketplace
          </h2>
          <p className="section-subtitle">
            Book 1-on-1 peer sessions with verified time credits. Showing {filteredOffers.length} of{' '}
            {state.offers.length} skill offers.
          </p>
        </div>
      </div>

      {/* Glass Search, Filters & Sort Bar */}
      <div className="filter-bar">
        <div className="search-input-wrap">
          <Search size={16} />
          <input
            type="text"
            className="form-input"
            placeholder="Search by skill title or mentor name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search skills or mentors"
          />
        </div>

        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 165 }}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="All">All Categories</option>
          {SKILL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 145 }}
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          aria-label="Filter by difficulty level"
        >
          <option value="All">All Levels</option>
          {SKILL_LEVELS.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>

        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 185 }}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort offers"
        >
          <option value="rating-desc">Highest Rating</option>
          <option value="rating-asc">Lowest Rating</option>
          <option value="cost-asc">Lowest Credit Cost</option>
          <option value="cost-desc">Highest Credit Cost</option>
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setLevel('All');
            }}
          >
            <RotateCcw size={14} />
            Clear
          </button>
        )}
      </div>

      {/* Offer Cards Grid */}
      {filteredOffers.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Search size={22} />
          </div>
          <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>No matching skill offers found</div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', marginTop: 4 }}>
            Try adjusting your search query, category, or difficulty level filter.
          </p>
        </div>
      ) : (
        <div className="cards-grid">
          {filteredOffers.map(
            ({ offer, mentor, openSlotCount, averageRating, ratingCount }) => {
              const isOwnOffer = offer.mentorId === currentMember.id;
              const isFullyBooked = openSlotCount === 0;
              const catStyle = CATEGORY_THEME[offer.category] || CATEGORY_THEME.Programming;
              const CategoryIcon = catStyle.Icon;

              return (
                <article
                  key={offer.id}
                  className="card card-interactive"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 13,
                    overflow: 'hidden',
                  }}
                >
                  {/* Colored Category Accent Bar */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 3,
                      background: catStyle.gradient,
                    }}
                  />

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span
                        className="badge"
                        style={{
                          background: catStyle.bg,
                          color: catStyle.color,
                          border: `1px solid ${catStyle.border}`,
                        }}
                      >
                        <CategoryIcon size={12} />
                        {offer.category}
                      </span>
                      <span className="badge badge-neutral">{offer.level}</span>
                    </div>

                    {isFullyBooked ? (
                      <span className="badge badge-danger">Fully Booked</span>
                    ) : (
                      <span className="badge badge-mint">
                        <Coins size={12} /> {offer.creditCost}{' '}
                        {offer.creditCost === 1 ? 'Credit' : 'Credits'}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 style={{ fontSize: '1.08rem', lineHeight: 1.35 }}>{offer.title}</h3>
                    <p
                      style={{
                        color: 'var(--text-secondary)',
                        fontSize: '0.86rem',
                        marginTop: 6,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {offer.description}
                    </p>
                  </div>

                  {/* Metadata Strip */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '0.82rem',
                      color: 'var(--text-secondary)',
                      padding: '9px 12px',
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Clock size={14} color="var(--secondary)" /> {offer.duration} min
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Star size={14} color="#fbbf24" fill="#fbbf24" />
                      <strong>{ratingCount > 0 ? averageRating.toFixed(1) : 'New'}</strong>
                      <span style={{ color: 'var(--text-muted)' }}>({ratingCount})</span>
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        color: isFullyBooked ? 'var(--danger)' : 'var(--mint)',
                        fontWeight: 700,
                      }}
                    >
                      <Calendar size={14} />
                      {isFullyBooked ? '0 slots' : `${openSlotCount} open`}
                    </span>
                  </div>

                  {isOwnOffer && (
                    <div
                      style={{
                        fontSize: '0.78rem',
                        color: 'var(--amber)',
                        background: 'var(--amber-soft)',
                        border: '1px solid var(--amber-border)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '7px 10px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <UserX size={14} style={{ flexShrink: 0 }} />
                      <span>Your own offer — cannot self-book</span>
                    </div>
                  )}

                  {/* Footer */}
                  <div
                    style={{
                      marginTop: 'auto',
                      paddingTop: 12,
                      borderTop: '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <div
                        className="avatar avatar-sm"
                        style={{ background: mentor?.avatarColor }}
                      >
                        {mentor?.avatar}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontWeight: 600,
                            fontSize: '0.86rem',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {mentor?.name}
                        </div>
                        <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                          {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className={`btn btn-sm ${isFullyBooked ? 'btn-outline' : 'btn-primary'}`}
                      onClick={() => onSelectOffer(offer)}
                    >
                      {isFullyBooked ? 'View Details' : isOwnOffer ? 'View Offer' : 'Book Session'}
                    </button>
                  </div>
                </article>
              );
            }
          )}
        </div>
      )}
    </div>
  );
}
