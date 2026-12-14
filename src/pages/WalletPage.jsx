import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Coins,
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="section-title" style={{ fontSize: '1.3rem' }}>
            Credit Wallet &amp; Ledger
          </h2>
          <p className="section-subtitle">
            Every balance is computed directly from signed ledger entries for {currentMember.name}.
          </p>
        </div>

        <button type="button" className="btn btn-outline" onClick={handleExportCsv}>
          <Download size={16} />
          Export CSV
        </button>
      </div>

      {/* Wallet KPI Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Current Balance</div>
            <div className="stat-value" style={{ color: 'var(--mint)' }}>
              {wallet.balance}
            </div>
            <div className="stat-meta">Initial {wallet.initialCredits} + net ledger activity</div>
          </div>
          <div className="stat-icon mint">
            <Coins size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Total Credits Earned</div>
            <div className="stat-value">{wallet.totalEarned}</div>
            <div className="stat-meta">
              {wallet.pendingMentorEarnings > 0
                ? `+${wallet.pendingMentorEarnings} pending mentor completion`
                : 'From completed teaching sessions'}
            </div>
          </div>
          <div className="stat-icon indigo">
            <TrendingUp size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Total Credits Spent</div>
            <div className="stat-value">{wallet.totalSpent}</div>
            <div className="stat-meta">{wallet.totalRefunded} refunded via cancellations</div>
          </div>
          <div className="stat-icon violet">
            <ArrowUpRight size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Held in Active Bookings</div>
            <div className="stat-value">{wallet.heldCredits}</div>
            <div className="stat-meta">Released to mentor on completion</div>
          </div>
          <div className="stat-icon amber">
            <Lock size={20} />
          </div>
        </div>
      </div>

      {/* Recent Transactions Quick Strip + Reconciliation Status */}
      <div className="grid-2">
        <div className="card">
          <h3 className="section-title" style={{ marginBottom: 12 }}>
            Recent Transactions
          </h3>
          {wallet.transactions.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No ledger transactions recorded.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {wallet.transactions.slice(0, 4).map((tx) => {
                const isCredit = tx.signedAmount >= 0;
                return (
                  <div
                    key={tx.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: 10,
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          display: 'grid',
                          placeItems: 'center',
                          background: isCredit ? 'var(--mint-soft)' : 'var(--danger-soft)',
                          color: isCredit ? 'var(--mint)' : 'var(--danger)',
                          flexShrink: 0,
                        }}
                      >
                        {isCredit ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{tx.type}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {formatDateTime(tx.createdAt)}
                        </div>
                      </div>
                    </div>
                    <strong style={{ color: isCredit ? 'var(--mint)' : 'var(--danger)' }}>
                      {isCredit ? `+${tx.signedAmount}` : tx.signedAmount}
                    </strong>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Ledger Reconciliation Audit Card */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={18} color="var(--mint)" />
              System Credit Integrity Audit
            </h3>
            <span className={`badge ${audit.reconciled ? 'badge-mint' : 'badge-danger'}`}>
              <CheckCircle2 size={12} />
              {audit.reconciled ? 'Reconciled' : 'Mismatch'}
            </span>
          </div>

          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
            Formula: <strong>Initial Credits Granted = Member Balances + Escrow Held + Forfeited Reserve</strong>
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 10,
              padding: 12,
              background: 'var(--bg-subtle)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.84rem',
            }}
          >
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Total Initial Granted:</span>{' '}
              <strong>{audit.totalInitialGranted}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Sum of Member Wallets:</span>{' '}
              <strong>{audit.totalMemberBalances}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Held in Active Bookings:</span>{' '}
              <strong>{audit.totalHeldCredits}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Platform Forfeited Reserve:</span>{' '}
              <strong>{audit.totalForfeitedReserve}</strong>
            </div>
          </div>

          {forfeitedEntries.length > 0 && (
            <div style={{ marginTop: 12, fontSize: '0.8rem', color: 'var(--amber)' }}>
              {forfeitedEntries.length} late-cancellation remainder(s) logged in platform reserve
              (never paid to mentor).
            </div>
          )}
        </div>
      </div>

      {/* Complete Transaction History Table */}
      <div className="card">
        <div className="section-header">
          <div>
            <h3 className="section-title">Complete Transaction History</h3>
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
                <th style={{ textAlign: 'right' }}>Amount</th>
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
                        fontWeight: 700,
                        color: isCredit ? 'var(--mint)' : 'var(--danger)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {isCredit ? `+${tx.signedAmount}` : tx.signedAmount} cr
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
