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
        <p class="muted" title={account.url}>
          {accountHost(account)}
        </p>
      </div>
      <div class="card-actions">
        <button type="button" class="btn" onClick={() => onOpen(account)}>
          Open
        </button>
        <button type="button" class="btn" onClick={() => onClear(account)}>
          Clear
        </button>
        <button type="button" class="btn btn-danger" onClick={() => onRemove(account)}>
          Remove
        </button>
      </div>
    </article>
  );
}
