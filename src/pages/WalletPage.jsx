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
    <div
      className="wallet-dark-scope"
      style={{
        '--bg-page': '#080b18',
        '--bg-secondary': '#0d1224',
        '--bg-surface': '#141b30',
        '--bg-subtle': '#0d1224',
        '--border-color': '#293653',
        '--border-strong': '#37486f',
        '--text-primary': '#f8fafc',
        '--text-secondary': '#a5b4cc',
        '--text-muted': '#8a9bb8',
        color: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        gap: 22,
      }}
    >
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="section-title" style={{ fontSize: '1.35rem', color: '#f8fafc' }}>
            My Digital Time-Credit Wallet
          </h2>
          <p className="section-subtitle" style={{ color: '#a5b4cc' }}>
            Every balance is derived directly from signed ledger records for {currentMember.name}.
          </p>
        </div>

        <button
          type="button"
          className="btn"
          style={{
            background: '#141b30',
            color: '#f8fafc',
            border: '1px solid #293653',
            boxShadow: '0 4px 14px rgba(2, 5, 16, 0.45)',
          }}
          onClick={handleExportCsv}
        >
          <Download size={16} color="#22d3ee" />
          Export CSV Ledger
        </button>
      </div>

      {/* Hero Digital Fintech Wallet Card + Integrity Audit */}
      <div className="grid-2" style={{ alignItems: 'stretch' }}>
        <div
          className="fintech-wallet-card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 22,
            border: '1px solid rgba(139, 92, 246, 0.42)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 40,
                  height: 30,
                  borderRadius: 8,
                  background: 'rgba(13, 18, 36, 0.65)',
                  border: '1px solid rgba(165, 180, 204, 0.3)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Cpu size={17} color="#22d3ee" />
              </div>
              <div>
                <div
                  style={{
                    fontSize: '0.72rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    color: '#c4b5fd',
                    fontWeight: 700,
                  }}
                >
                  SkillSwap Time Vault
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.98rem', color: '#f8fafc' }}>
                  {currentMember.name}
                </div>
              </div>
            </div>
            <span
              className="badge"
              style={{
                background: 'rgba(8, 11, 24, 0.78)',
                color: '#67e8f9',
                border: '1px solid rgba(34, 211, 238, 0.55)',
              }}
            >
              Escrow Protected
            </span>
          </div>

          <div>
            <div style={{ fontSize: '0.82rem', color: '#cbd5e1', letterSpacing: '0.02em' }}>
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
              <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#fb7185' }}>
                -{wallet.totalSpent}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: '#cbd5e1' }}>In Escrow</div>
              <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#22d3ee' }}>
                {wallet.heldCredits}
              </div>
            </div>
          </div>
        </div>

        {/* System Credit Integrity Audit Card */}
        <div
          className="card"
          style={{
            background: '#141b30',
            borderColor: '#293653',
            color: '#f8fafc',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <h3
                className="section-title"
                style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#f8fafc' }}
              >
                <ShieldCheck size={19} color="#34d399" />
                System Credit Integrity Audit
              </h3>
              <span
                className="badge"
                style={{
                  background: audit.reconciled ? 'rgba(52, 211, 153, 0.15)' : 'rgba(251, 113, 133, 0.15)',
                  color: audit.reconciled ? '#34d399' : '#fb7185',
                  border: `1px solid ${audit.reconciled ? 'rgba(52, 211, 153, 0.4)' : 'rgba(251, 113, 133, 0.4)'}`,
                }}
              >
                <CheckCircle2 size={12} />
                {audit.reconciled ? 'Reconciled' : 'Mismatch'}
              </span>
            </div>

            <p style={{ fontSize: '0.86rem', color: '#a5b4cc', marginBottom: 14 }}>
              Invariant:{' '}
              <strong style={{ color: '#f8fafc' }}>
                Initial Credits Granted = Member Balances + Escrow Held + Forfeited Reserve
              </strong>
            </p>

            <div className="form-grid">
              <div style={{ padding: 12, borderRadius: 'var(--radius-sm)', background: '#0d1224', border: '1px solid #293653' }}>
                <div style={{ fontSize: '0.74rem', color: '#a5b4cc' }}>Total Initial Granted</div>
                <div style={{ fontWeight: 800, fontSize: '1.2rem', marginTop: 2, color: '#f8fafc' }}>
                  {audit.totalInitialGranted} CR
                </div>
              </div>
              <div style={{ padding: 12, borderRadius: 'var(--radius-sm)', background: '#0d1224', border: '1px solid #293653' }}>
                <div style={{ fontSize: '0.74rem', color: '#a5b4cc' }}>Member Wallets Sum</div>
                <div style={{ fontWeight: 800, fontSize: '1.2rem', marginTop: 2, color: '#f8fafc' }}>
                  {audit.totalMemberBalances} CR
                </div>
              </div>
              <div style={{ padding: 12, borderRadius: 'var(--radius-sm)', background: '#0d1224', border: '1px solid #293653' }}>
                <div style={{ fontSize: '0.74rem', color: '#a5b4cc' }}>Held in Active Bookings</div>
                <div style={{ fontWeight: 800, fontSize: '1.2rem', marginTop: 2, color: '#22d3ee' }}>
                  {audit.totalHeldCredits} CR
                </div>
              </div>
              <div style={{ padding: 12, borderRadius: 'var(--radius-sm)', background: '#0d1224', border: '1px solid #293653' }}>
                <div style={{ fontSize: '0.74rem', color: '#a5b4cc' }}>Platform Reserve</div>
                <div style={{ fontWeight: 800, fontSize: '1.2rem', marginTop: 2, color: '#fbbf24' }}>
                  {audit.totalForfeitedReserve} CR
                </div>
              </div>
            </div>
          </div>

          {forfeitedEntries.length > 0 ? (
            <div
              className="alert-box"
              style={{
                background: '#0d1224',
                border: '1px solid rgba(251, 191, 36, 0.4)',
                color: '#fbbf24',
              }}
            >
              <span>
                {forfeitedEntries.length} late-cancellation remainder(s) tracked in platform reserve
                (never paid to mentor).
              </span>
            </div>
          ) : (
            <div
              className="alert-box"
              style={{
                background: '#0d1224',
                border: '1px solid #293653',
                color: '#a5b4cc',
              }}
            >
              <span>
                Starting Credits: <strong style={{ color: '#f8fafc' }}>{wallet.initialCredits}</strong> ·
                Refunded: <strong style={{ color: '#34d399' }}>{wallet.totalRefunded} CR</strong> ·
                Pending Mentor Payout:{' '}
                <strong style={{ color: '#22d3ee' }}>{wallet.pendingMentorEarnings} CR</strong>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Wallet KPI Strip */}
      <div className="stats-grid">
        <div className="stat-card" style={{ background: '#141b30', borderColor: '#293653' }}>
          <div>
            <div className="stat-label" style={{ color: '#a5b4cc' }}>Starting Grant</div>
            <div className="stat-value" style={{ color: '#f8fafc' }}>{wallet.initialCredits}</div>
            <div className="stat-meta" style={{ color: '#8a9bb8' }}>Initial Credit ledger entry</div>
          </div>
          <div className="stat-icon indigo">
            <Coins size={20} />
          </div>
        </div>
        <div className="stat-card" style={{ background: '#141b30', borderColor: '#293653' }}>
          <div>
            <div className="stat-label" style={{ color: '#a5b4cc' }}>Total Earned</div>
            <div className="stat-value" style={{ color: '#34d399' }}>
              +{wallet.totalEarned}
            </div>
            <div className="stat-meta" style={{ color: '#8a9bb8' }}>From completed teaching</div>
          </div>
          <div className="stat-icon mint">
            <TrendingUp size={20} />
          </div>
        </div>
        <div className="stat-card" style={{ background: '#141b30', borderColor: '#293653' }}>
          <div>
            <div className="stat-label" style={{ color: '#a5b4cc' }}>Total Spent</div>
            <div className="stat-value" style={{ color: '#fb7185' }}>{wallet.totalSpent}</div>
            <div className="stat-meta" style={{ color: '#8a9bb8' }}>{wallet.totalRefunded} refunded</div>
          </div>
          <div className="stat-icon violet">
            <ArrowUpRight size={20} />
          </div>
        </div>
        <div className="stat-card" style={{ background: '#141b30', borderColor: '#293653' }}>
          <div>
            <div className="stat-label" style={{ color: '#a5b4cc' }}>Held in Escrow</div>
            <div className="stat-value" style={{ color: '#22d3ee' }}>
              {wallet.heldCredits}
            </div>
            <div className="stat-meta" style={{ color: '#8a9bb8' }}>Active learner bookings</div>
          </div>
          <div className="stat-icon cyan">
            <Lock size={20} />
          </div>
        </div>
      </div>

      {/* Complete Transaction History Table */}
      <div className="card" style={{ background: '#141b30', borderColor: '#293653' }}>
        <div className="section-header">
          <div>
            <h3 className="section-title" style={{ color: '#f8fafc' }}>
              Complete Transaction Ledger
            </h3>
            <p className="section-subtitle" style={{ color: '#a5b4cc' }}>
              {wallet.transactions.length} signed ledger entries for {currentMember.name}
            </p>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ background: '#0d1224', color: '#a5b4cc', borderColor: '#293653' }}>Transaction ID</th>
                <th style={{ background: '#0d1224', color: '#a5b4cc', borderColor: '#293653' }}>Type</th>
                <th style={{ background: '#0d1224', color: '#a5b4cc', borderColor: '#293653' }}>Description</th>
                <th style={{ background: '#0d1224', color: '#a5b4cc', borderColor: '#293653' }}>Booking ID</th>
                <th style={{ background: '#0d1224', color: '#a5b4cc', borderColor: '#293653' }}>Date &amp; Time</th>
                <th style={{ background: '#0d1224', color: '#a5b4cc', borderColor: '#293653', textAlign: 'right' }}>Signed Amount</th>
              </tr>
            </thead>
            <tbody>
              {wallet.transactions.map((tx) => {
                const isCredit = tx.signedAmount >= 0;
                return (
                  <tr key={tx.id}>
                    <td className="mono" style={{ color: '#cbd5e1', borderColor: '#293653' }}>
                      {tx.id}
                    </td>
                    <td style={{ borderColor: '#293653' }}>
                      <span className={`badge ${getTxBadgeClass(tx.type)}`}>{tx.type}</span>
                    </td>
                    <td style={{ maxWidth: 340, color: '#f8fafc', borderColor: '#293653' }}>
                      {tx.description}
                    </td>
                    <td className="mono" style={{ color: '#a5b4cc', borderColor: '#293653' }}>
                      {tx.bookingId || '—'}
                    </td>
                    <td style={{ whiteSpace: 'nowrap', color: '#a5b4cc', borderColor: '#293653' }}>
                      {formatDateTime(tx.createdAt)}
                    </td>
                    <td
                      style={{
                        textAlign: 'right',
                        fontWeight: 800,
                        color: isCredit ? '#34d399' : '#fb7185',
                        whiteSpace: 'nowrap',
                        borderColor: '#293653',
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
