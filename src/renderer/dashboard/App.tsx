import { useEffect } from 'preact/hooks';
import { ApiError, api } from './api.js';
import { AccountCard } from './components/AccountCard.js';
import { AddAccountModal, type AddAccountValues } from './components/AddAccountModal.js';
import { EmptyState } from './components/EmptyState.js';
import { Header } from './components/Header.js';
import { Toast } from './components/Toast.js';
import { accountCount, accounts, addModalOpen, showToast } from './state.js';
import type { Account } from '../../shared/types.js';

export function App() {
  useEffect(() => {
    api.accounts
      .list()
      .then((list) => {
        accounts.value = list;
      })
      .catch((error: unknown) => {
        showToast('error', error instanceof ApiError ? error.message : 'Could not load accounts.');
      });

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.ctrlKey && event.key.toLowerCase() === 'n') {
        event.preventDefault();
        addModalOpen.value = true;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  async function handleAdd(values: AddAccountValues): Promise<void> {
    const account = await api.accounts.add(values);
    accounts.value = [...accounts.value, account];
    addModalOpen.value = false;
    showToast('info', 'Account added.');
  }

  async function handleRemove(account: Account): Promise<void> {
    // In-app confirm dialog replaces this in Phase 7 (plan Phase 5).
    if (!window.confirm(`Remove "${account.label}"?`)) return;
    try {
      await api.accounts.remove(account.id);
      accounts.value = accounts.value.filter((a) => a.id !== account.id);
      showToast('info', 'Account removed.');
    } catch (error) {
      showToast('error', error instanceof ApiError ? error.message : 'Could not remove account.');
    }
  }

  function handleOpen(account: Account): void {
    showToast('info', `Opening sessions arrives in Phase 6 (${account.label}).`);
  }

  return (
    <div class="app">
      <Header count={accountCount.value} onAdd={() => (addModalOpen.value = true)} />
      {accounts.value.length === 0 ? (
        <EmptyState onAdd={() => (addModalOpen.value = true)} />
      ) : (
        <main class="grid">
          {accounts.value.map((account) => (
            <AccountCard
              key={account.id}
              account={account}
              onOpen={handleOpen}
              onRemove={(a) => void handleRemove(a)}
            />
          ))}
        </main>
      )}
      <AddAccountModal
        open={addModalOpen.value}
        onClose={() => (addModalOpen.value = false)}
        onSubmit={handleAdd}
      />
      <Toast />
    </div>
  );
}
