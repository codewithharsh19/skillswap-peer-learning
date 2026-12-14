import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  Cpu,
  Download,
  Lock,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { getSystemAudit, getWalletSummary } from '../services/skillSwapService.js';
import { exportTransactionsToCsv, formatDateTime } from '../utils/formatters.js';

function getTxBadgeClass(type) {
  switch (type) {
    case 'Session Earning':
      return 'badge-mint';
    case 'Initial Credit':
      return 'badge-indigo';
    case 'Cancellation Refund':
      return 'badge-violet';
    case 'Partial Refund':
      return 'badge-amber';
    case 'Booking Debit':
    default:
      return 'badge-danger';
  }
}

export default function WalletPage({ state, currentMember, onPushToast }) {
  const wallet = getWalletSummary(currentMember.id, state);
  const audit = getSystemAudit(state);
  const forfeitedEntries = (state.forfeitedLedger || []).filter(
    (f) => f.learnerId === currentMember.id
  );

  const handleExportCsv = () => {
    exportTransactionsToCsv(wallet.transactions, currentMember.name);
    onPushToast('success', 'CSV Exported', `Downloaded ledger history for ${currentMember.name}.`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
            My Digital Time-Credit Wallet
          </h2>
          <p className="section-subtitle">
            Every balance is derived directly from signed ledger records for {currentMember.name}.
          </p>
        </div>

        <button type="button" className="btn btn-secondary" onClick={handleExportCsv}>
          <Download size={16} />
          Export CSV Ledger
        </button>
      </div>

      {/* Hero Digital Fintech Wallet Card + Integrity Audit */}
      <div className="grid-2" style={{ alignItems: 'stretch' }}>
        <div className="fintech-wallet-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 40,
                  height: 30,
                  borderRadius: 8,
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.28), rgba(255,255,255,0.08))',
                  border: '1px solid rgba(255,255,255,0.3)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Cpu size={17} color="#67e8f9" />
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#a5b4fc', fontWeight: 700 }}>
                  SkillSwap Time Vault
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{currentMember.name}</div>
              </div>
            </div>
            <span className="badge badge-cyan">Escrow Protected</span>
          </div>

          <div>
            <div style={{ fontSize: '0.8rem', color: '#cbd5e1', letterSpacing: '0.02em' }}>
              Available Credit Balance
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 4 }}>
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '3rem',
                  fontWeight: 800,
                  lineHeight: 1,
                  color: '#ffffff',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {wallet.balance}
              </span>
              <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#34d399' }}>
                CREDITS
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 10,
              paddingTop: 14,
              borderTop: '1px solid rgba(255, 255, 255, 0.16)',
            }}
          >
            <div>
              <div style={{ fontSize: '0.72rem', color: '#cbd5e1' }}>Earned</div>
              <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#34d399' }}>
                +{wallet.totalEarned}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: '#cbd5e1' }}>Spent</div>
              <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#fda4af' }}>
                -{wallet.totalSpent}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: '#cbd5e1' }}>In Escrow</div>
              <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#67e8f9' }}>
                {wallet.heldCredits}
              </div>
            </div>
          </div>
        </div>

        {/* System Credit Integrity Audit Card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={19} color="var(--mint)" />
                System Credit Integrity Audit
              </h3>
              <span className={`badge ${audit.reconciled ? 'badge-mint' : 'badge-danger'}`}>
                <CheckCircle2 size={12} />
                {audit.reconciled ? 'Reconciled' : 'Mismatch'}
              </span>
            </div>

            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
              Invariant: <strong>Initial Credits Granted = Member Balances + Escrow Held + Forfeited Reserve</strong>
            </p>

            <div className="form-grid">
              <div style={{ padding: 12, borderRadius: 'var(--radius-sm)', background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Total Initial Granted</div>
                <div style={{ fontWeight: 800, fontSize: '1.2rem', marginTop: 2 }}>{audit.totalInitialGranted} CR</div>
              </div>
              <div style={{ padding: 12, borderRadius: 'var(--radius-sm)', background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Member Wallets Sum</div>
                <div style={{ fontWeight: 800, fontSize: '1.2rem', marginTop: 2 }}>{audit.totalMemberBalances} CR</div>
              </div>
              <div style={{ padding: 12, borderRadius: 'var(--radius-sm)', background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Held in Active Bookings</div>
                <div style={{ fontWeight: 800, fontSize: '1.2rem', marginTop: 2, color: 'var(--secondary)' }}>
                  {audit.totalHeldCredits} CR
                </div>
              </div>
              <div style={{ padding: 12, borderRadius: 'var(--radius-sm)', background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Platform Reserve</div>
                <div style={{ fontWeight: 800, fontSize: '1.2rem', marginTop: 2, color: 'var(--amber)' }}>
                  {audit.totalForfeitedReserve} CR
                </div>
              </div>
            </div>
          </div>

          {forfeitedEntries.length > 0 ? (
            <div className="alert-box warning">
              <span>
                {forfeitedEntries.length} late-cancellation remainder(s) tracked in platform reserve
                (never paid to mentor).
              </span>
            </div>
          ) : (
            <div className="alert-box info">
              <span>
                Starting Credits: {wallet.initialCredits} · Refunded: {wallet.totalRefunded} CR · Pending
                Mentor Payout: {wallet.pendingMentorEarnings} CR
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Wallet KPI Strip */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Starting Grant</div>
            <div className="stat-value">{wallet.initialCredits}</div>
            <div className="stat-meta">Initial Credit ledger entry</div>
          </div>
          <div className="stat-icon indigo">
            <Coins size={20} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Earned</div>
            <div className="stat-value" style={{ color: 'var(--mint)' }}>
              +{wallet.totalEarned}
            </div>
            <div className="stat-meta">From completed teaching</div>
          </div>
          <div className="stat-icon mint">
            <TrendingUp size={20} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Spent</div>
            <div className="stat-value">{wallet.totalSpent}</div>
            <div className="stat-meta">{wallet.totalRefunded} refunded</div>
          </div>
          <div className="stat-icon violet">
            <ArrowUpRight size={20} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Held in Escrow</div>
            <div className="stat-value" style={{ color: 'var(--secondary)' }}>
              {wallet.heldCredits}
            </div>
            <div className="stat-meta">Active learner bookings</div>
          </div>
          <div className="stat-icon cyan">
            <Lock size={20} />
          </div>
        </div>
      </div>

      {/* Complete Transaction History Table */}
      <div className="card">
        <div className="section-header">
          <div>
            <h3 className="section-title">Complete Transaction Ledger</h3>
            <p className="section-subtitle">
              {wallet.transactions.length} signed ledger entries for {currentMember.name}
            </p>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Type</th>
                <th>Description</th>
                <th>Booking ID</th>
                <th>Date &amp; Time</th>
                <th style={{ textAlign: 'right' }}>Signed Amount</th>
              </tr>
            </thead>
            <tbody>
              {wallet.transactions.map((tx) => {
                const isCredit = tx.signedAmount >= 0;
                return (
                  <tr key={tx.id}>
                    <td className="mono">{tx.id}</td>
                    <td>
                      <span className={`badge ${getTxBadgeClass(tx.type)}`}>{tx.type}</span>
                    </td>
                    <td style={{ maxWidth: 340 }}>{tx.description}</td>
                    <td className="mono">{tx.bookingId || '—'}</td>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                      {formatDateTime(tx.createdAt)}
                    </td>
                    <td
                      style={{
                        textAlign: 'right',
                        fontWeight: 800,
                        color: isCredit ? 'var(--mint)' : 'var(--danger)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        {isCredit ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
                        {isCredit ? `+${tx.signedAmount}` : tx.signedAmount} CR
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
