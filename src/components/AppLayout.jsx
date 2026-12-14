import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  CalendarCheck,
  Coins,
  Compass,
  GraduationCap,
  Home,
  LayoutDashboard,
  Menu,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Wallet,
  X,
} from 'lucide-react';
import { getCurrentBalance } from '../services/skillSwapService.js';
import { formatDateTime } from '../utils/formatters.js';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'marketplace', label: 'Explore Skills', icon: Compass },
  { id: 'sessions', label: 'My Sessions', icon: CalendarCheck },
  { id: 'wallet', label: 'My Wallet', icon: Wallet },
  { id: 'mentor-desk', label: 'Mentor Desk', icon: GraduationCap },
];

export default function AppLayout({
  activeRoute,
  onNavigate,
  state,
  currentMember,
  theme,
  onToggleTheme,
  onSwitchMember,
  onOpenResetConfirm,
  onMarkNotificationsRead,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const balance = getCurrentBalance(currentMember.id, state);
  const activeLearnerBookingsCount = state.bookings.filter(
    (b) => b.learnerId === currentMember.id && b.status === 'Booked'
  ).length;
  const pendingMentorCompletionsCount = state.bookings.filter(
    (b) =>
      b.mentorId === currentMember.id &&
      b.status === 'Booked' &&
      new Date(b.startTime).getTime() <= Date.now()
  ).length;

  const memberNotifications = (state.notifications || []).filter(
    (n) => n.memberId === currentMember.id
  );
  const unreadCount = memberNotifications.filter((n) => !n.read).length;

  const currentNav = NAV_ITEMS.find((item) => item.id === activeRoute);

  const handleNavClick = (id) => {
    onNavigate(id);
    setSidebarOpen(false);
  };

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Primary Navigation">
        <div
          className="sidebar-brand"
          onClick={() => handleNavClick('landing')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleNavClick('landing');
          }}
        >
          <div className="brand-mark">
            <ArrowLeftRight size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="brand-title">SkillSwap</div>
            <div className="brand-sub">Teach 1h · Learn 1h</div>
          </div>
          {sidebarOpen && (
            <button
              type="button"
              className="mobile-menu-btn"
              style={{
                display: 'inline-flex',
                background: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.15)',
                color: '#fff',
              }}
              onClick={(e) => {
                e.stopPropagation();
                setSidebarOpen(false);
              }}
              aria-label="Close sidebar"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeRoute === item.id;
            const badgeValue =
              item.id === 'sessions' && activeLearnerBookingsCount > 0
                ? activeLearnerBookingsCount
                : item.id === 'mentor-desk' && pendingMentorCompletionsCount > 0
                  ? pendingMentorCompletionsCount
                  : null;

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {badgeValue !== null && <span className="nav-badge">{badgeValue}</span>}
              </button>
            );
          })}

          <div
            style={{
              marginTop: 14,
              paddingTop: 14,
              borderTop: '1px solid rgba(165, 180, 204, 0.12)',
            }}
          >
            <button
              type="button"
              className="nav-item"
              onClick={() => handleNavClick('landing')}
            >
              <Home size={18} />
              <span>Landing Showcase</span>
            </button>
          </div>
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="nav-item"
            style={{ color: '#fda4af' }}
            onClick={onOpenResetConfirm}
          >
            <RotateCcw size={17} />
            <span>Reset Demo Data</span>
          </button>

          <div className="sidebar-student-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <Sparkles size={13} color="#22d3ee" />
              <span style={{ fontSize: '0.7rem', color: '#22d3ee', fontWeight: 700, textTransform: 'uppercase' }}>
                Student Project
              </span>
            </div>
            <strong>Harsh Vishwakarma</strong>
            <span>Roll No: 2601070033</span>
          </div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={19} />
            </button>
            <div>
              <h1 className="topbar-page-title">{currentNav?.label || 'SkillSwap'}</h1>
            </div>
          </div>

          <div className="topbar-controls">
            <div className="member-switcher">
              <div
                className="avatar avatar-sm"
                style={{ background: currentMember.avatarColor }}
              >
                {currentMember.avatar}
              </div>
              <label htmlFor="member-select">Member:</label>
              <select
                id="member-select"
                value={currentMember.id}
                onChange={(e) => onSwitchMember(e.target.value)}
              >
                {state.members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="balance-pill"
              onClick={() => handleNavClick('wallet')}
              title="Open My Wallet"
            >
              <Coins size={16} />
              <span>{balance} Credits</span>
            </button>

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="icon-btn"
                aria-label="Notifications"
                onClick={() => {
                  const nextOpen = !notifOpen;
                  setNotifOpen(nextOpen);
                  if (nextOpen && unreadCount > 0) {
                    onMarkNotificationsRead();
                  }
                }}
              >
                <Bell size={17} />
                {unreadCount > 0 && <span className="notif-dot" />}
              </button>

              {notifOpen && (
                <div className="notif-dropdown">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingBottom: 10,
                      marginBottom: 10,
                      borderBottom: '1px solid var(--border-color)',
                    }}
                  >
                    <strong style={{ fontSize: '0.88rem' }}>
                      Activity ({currentMember.name.split(' ')[0]})
                    </strong>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setNotifOpen(false)}
                    >
                      Close
                    </button>
                  </div>
                  {memberNotifications.length === 0 ? (
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', padding: '8px 4px' }}>
                      No notifications yet for this member.
                    </p>
                  ) : (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                        maxHeight: 280,
                        overflowY: 'auto',
                      }}
                    >
                      {memberNotifications.slice(0, 8).map((n) => (
                        <div
                          key={n.id}
                          style={{
                            padding: 10,
                            borderRadius: 'var(--radius-sm)',
                            background: 'var(--bg-subtle)',
                            border: '1px solid var(--border-color)',
                            fontSize: '0.8rem',
                          }}
                        >
                          <div style={{ fontWeight: 700 }}>{n.title}</div>
                          <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>
                            {n.message}
                          </div>
                          <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem', marginTop: 4 }}>
                            {formatDateTime(n.createdAt)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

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
              className="btn btn-outline btn-sm"
              onClick={onOpenResetConfirm}
              title="Reset Demo Data"
            >
              <RotateCcw size={14} />
              <span className="hide-xs">Reset</span>
            </button>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
