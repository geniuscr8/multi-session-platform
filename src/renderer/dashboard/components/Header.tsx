interface HeaderProps {
  count: number;
  onAdd: () => void;
}

export function Header({ count, onAdd }: HeaderProps) {
  return (
    <header class="header">
      <div>
        <h1>Multi-Session Platform</h1>
        <p class="muted">
          {count} {count === 1 ? 'account' : 'accounts'}
        </p>
      </div>
      <button type="button" class="btn btn-accent" onClick={onAdd}>
        Add account
      </button>
    </header>
  );
}
