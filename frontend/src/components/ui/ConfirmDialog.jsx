import { useState } from 'react';
import Icon from './Icon.jsx';
import Modal from './Modal.jsx';

/** Styled replacement for window.confirm(), used before destructive actions. */
export default function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
}) {
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={title} onClose={onCancel} size="sm">
      <div className="confirm-body">
        <span className="confirm-icon">
          <Icon name="trash" size={20} />
        </span>
        <p>{message}</p>
      </div>
      <div className="modal-actions">
        <button type="button" className="btn" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
        <button type="button" className="btn btn-danger" onClick={handleConfirm} disabled={busy} autoFocus>
          {busy ? 'Deleting…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
