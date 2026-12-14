import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  Coins,
  RotateCcw,
  Search,
  Star,
  UserX,
} from 'lucide-react';
import { SKILL_CATEGORIES, SKILL_LEVELS } from '../data/seedData.js';
import { filterAndSortOffers } from '../utils/marketplaceFilters.js';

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="section-title" style={{ fontSize: '1.3rem' }}>
            Skill Marketplace
          </h2>
          <p className="section-subtitle">
            Browse peer-led 1-on-1 sessions. Showing {filteredOffers.length} of {state.offers.length}{' '}
            offers.
          </p>
        </div>
      </div>

      {/* Search, Filters & Sort Bar */}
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
          <div style={{ fontWeight: 700, fontSize: '1rem' }}>No matching skill offers found</div>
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

              return (
                <article
                  key={offer.id}
                  className="card card-interactive"
                  style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span className="badge badge-indigo">{offer.category}</span>
                      <span className="badge badge-violet">{offer.level}</span>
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
                    <h3 style={{ fontSize: '1.04rem', lineHeight: 1.35 }}>{offer.title}</h3>
                    <p
                      style={{
                        color: 'var(--text-secondary)',
                        fontSize: '0.85rem',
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

                  {/* Metadata */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '0.82rem',
                      color: 'var(--text-secondary)',
                      padding: '8px 10px',
                      background: 'var(--bg-subtle)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Clock size={14} /> {offer.duration} min
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Star size={14} color="#f59e0b" fill="#f59e0b" />
                      <strong>{ratingCount > 0 ? averageRating.toFixed(1) : 'New'}</strong>
                      <span style={{ color: 'var(--text-muted)' }}>({ratingCount})</span>
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        color: isFullyBooked ? 'var(--danger)' : 'var(--mint)',
                        fontWeight: 600,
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
                        padding: '6px 10px',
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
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
                            fontSize: '0.85rem',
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
