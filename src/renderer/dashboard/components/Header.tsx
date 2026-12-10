import { Plus } from 'lucide-preact';

interface HeaderProps {
  count: number;
  onAdd: () => void;
}

export function Header({ count, onAdd }: HeaderProps) {
  return (
    <header class="header">
      <div class="header-brand">
        <div class="brand-mark" aria-hidden="true">
          <span />
        </div>
        <div>
          <h1>Multi-Session Platform</h1>
          <p class="muted">
            {count} {count === 1 ? 'account' : 'accounts'} · isolated sessions
          </p>
        </div>
      </div>
      <button type="button" class="btn btn-accent" onClick={onAdd}>
        <Plus size={16} aria-hidden="true" />
        Add account
      </button>
    </header>
  );
}
