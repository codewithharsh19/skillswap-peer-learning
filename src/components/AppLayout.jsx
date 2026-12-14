import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  BookOpen,
  CalendarCheck,
  Coins,
  GraduationCap,
  Home,
  LayoutDashboard,
  Menu,
  Moon,
  RotateCcw,
  Store,
  Sun,
  Wallet,
  X,
} from 'lucide-react';
import { getCurrentBalance } from '../services/skillSwapService.js';
import { formatDateTime } from '../utils/formatters.js';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'marketplace', label: 'Skill Marketplace', icon: Store },
  { id: 'wallet', label: 'Credit Wallet', icon: Wallet },
  { id: 'sessions', label: 'My Sessions', icon: CalendarCheck },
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
            <ArrowLeftRight size={19} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="brand-title">SkillSwap</div>
            <div className="brand-sub">Teach 1h · Learn 1h</div>
          </div>
          {sidebarOpen && (
            <button
              type="button"
              className="mobile-menu-btn"
              style={{ display: 'inline-flex', background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff' }}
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

          <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <button
              type="button"
              className="nav-item"
              onClick={() => handleNavClick('landing')}
            >
              <Home size={18} />
              <span>Landing Page</span>
            </button>
          </div>
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="nav-item"
            style={{ color: '#fca5a5' }}
            onClick={onOpenResetConfirm}
          >
            <RotateCcw size={17} />
            <span>Reset Demo Data</span>
          </button>

          <div className="sidebar-student-card">
            <strong>Harsh Vishwakarma</strong>
            <span>Roll No: 2601070033</span>
            <div style={{ color: '#94a3b8', marginTop: 3 }}>Demo Mode · LocalStorage</div>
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
              <label htmlFor="member-select">Active Member:</label>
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
              title="View Credit Wallet"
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
                      paddingBottom: 8,
                      marginBottom: 8,
                      borderBottom: '1px solid var(--border-color)',
                    }}
                  >
                    <strong style={{ fontSize: '0.88rem' }}>
                      Notifications ({currentMember.name.split(' ')[0]})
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
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 280, overflowY: 'auto' }}>
                      {memberNotifications.slice(0, 8).map((n) => (
                        <div
                          key={n.id}
                          style={{
                            padding: 9,
                            borderRadius: 'var(--radius-sm)',
                            background: 'var(--bg-subtle)',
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
              aria-label="Toggle dark mode"
              title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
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
