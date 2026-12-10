import { Eraser, ExternalLink, Trash2 } from 'lucide-preact';
import type { Account } from '../../../shared/types.js';

interface AccountCardProps {
  account: Account;
  onOpen: (account: Account) => void;
  onClear: (account: Account) => void;
  onRemove: (account: Account) => void;
}

export function accountHost(account: Account): string {
  try {
    return new URL(account.url).host;
  } catch {
    return account.url;
  }
}

export function AccountCard({ account, onOpen, onClear, onRemove }: AccountCardProps) {
  const initial = account.label.trim().charAt(0).toUpperCase() || '?';
  return (
    <article class="card" aria-label={account.label}>
      <div class="avatar" aria-hidden="true">
        {initial}
      </div>
      <div class="card-body">
        <h2 class="card-title" title={account.label}>
          {account.label}
        </h2>
        <p class="muted card-host" title={account.url}>
          {accountHost(account)}
        </p>
      </div>
      <div class="card-actions">
        <button
          type="button"
          class="btn btn-icon"
          title="Open session"
          aria-label={`Open ${account.label}`}
          onClick={() => onOpen(account)}
        >
          <ExternalLink size={15} aria-hidden="true" />
        </button>
        <button
          type="button"
          class="btn btn-icon"
          title="Clear saved session"
          aria-label={`Clear session for ${account.label}`}
          onClick={() => onClear(account)}
        >
          <Eraser size={15} aria-hidden="true" />
        </button>
        <button
          type="button"
          class="btn btn-icon btn-danger"
          title="Remove account"
          aria-label={`Remove ${account.label}`}
          onClick={() => onRemove(account)}
        >
          <Trash2 size={15} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
