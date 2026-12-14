import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({
  open,
  title,
  message,
  details,
  confirmLabel = 'Confirm',
  confirmVariant = 'danger',
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="modal-card" style={{ maxWidth: 460 }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: confirmVariant === 'danger' ? 'var(--danger-soft)' : 'var(--amber-soft)',
                color: confirmVariant === 'danger' ? 'var(--danger)' : 'var(--amber)',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <AlertTriangle size={20} />
            </div>
            <h3 id="confirm-title" style={{ fontSize: '1.1rem' }}>
              {title}
            </h3>
          </div>
          <button type="button" className="icon-btn" onClick={onCancel} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>{message}</p>

        {details && (
          <div className="alert-box info" style={{ marginTop: 14 }}>
            <span>{details}</span>
          </div>
        )}

        <div className="modal-footer">
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Keep / Go Back
          </button>
          <button
            type="button"
            className={`btn ${confirmVariant === 'danger' ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
