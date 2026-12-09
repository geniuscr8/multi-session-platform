interface EmptyStateProps {
  onAdd: () => void;
}

export function EmptyState({ onAdd }: EmptyStateProps) {
  return (
    <section class="empty">
      <h2>No accounts yet</h2>
      <p class="muted">
        Add your first account to keep an isolated, persistent session for it.
      </p>
      <button type="button" class="btn btn-accent" onClick={onAdd}>
        Add account
      </button>
    </section>
  );
}
