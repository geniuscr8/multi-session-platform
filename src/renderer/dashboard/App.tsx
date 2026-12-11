import { useEffect, useState } from 'preact/hooks';
import { ApiError, api } from './api.js';
import { AccountCard } from './components/AccountCard.js';
import { AccountSettingsModal } from './components/AccountSettingsModal.js';
import { AddAccountModal, type AddAccountValues } from './components/AddAccountModal.js';
import { ConfirmDialog } from './components/ConfirmDialog.js';
import { DashboardSummary } from './components/DashboardSummary.js';
import { EmptyState } from './components/EmptyState.js';
import { Header } from './components/Header.js';
import { Toast } from './components/Toast.js';
import { accountCount, accounts, addModalOpen, groups, openSessionCount, showToast } from './state.js';
import type { Account, AccountPatch } from '../../shared/types.js';

export function App() {
  const [pendingRemove, setPendingRemove] = useState<Account | null>(null);
  const [alsoDeleteSession, setAlsoDeleteSession] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [settingsAccount, setSettingsAccount] = useState<Account | null>(null);

  useEffect(() => {
    api.accounts
      .list()
      .then((list) => {
        accounts.value = list;
      })
      .catch((error: unknown) => {
        showToast('error', error instanceof ApiError ? error.message : 'Could not load accounts.');
      });

    api.groups
      .list()
      .then((list) => {
        groups.value = list;
      })
      .catch(() => undefined);
    api.sessions
      .listOpen()
      .then((ids) => {
        openSessionCount.value = ids.length;
      })
      .catch(() => undefined);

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

  function requestRemove(account: Account): void {
    setAlsoDeleteSession(false);
    setPendingRemove(account);
  }

  async function confirmRemove(): Promise<void> {
    if (pendingRemove === null) return;
    const target = pendingRemove;
    setRemoving(true);
    try {
      await api.accounts.remove(target.id, alsoDeleteSession);
      accounts.value = accounts.value.filter((a) => a.id !== target.id);
      showToast('info', 'Account removed.');
      setPendingRemove(null);
    } catch (error) {
      showToast('error', error instanceof ApiError ? error.message : 'Could not remove account.');
    } finally {
      setRemoving(false);
    }
  }

  async function handleClear(account: Account): Promise<void> {
    try {
      await api.sessions.clear(account.id);
      accounts.value = accounts.value.map((a) =>
        a.id === account.id ? { ...a, healthStatus: 'unknown' as const } : a,
      );
      showToast('info', 'Saved session cleared.');
    } catch (error) {
      showToast('error', error instanceof ApiError ? error.message : 'Could not clear session.');
    }
  }

  async function handleOpenExternal(account: Account): Promise<void> {
    try {
      await api.accounts.openExternal(account.id);
      showToast('info', 'Opened in your system browser. This session is not kept by the app.');
    } catch (error) {
      showToast('error', error instanceof ApiError ? error.message : 'Could not open in system browser.');
    }
  }

  async function handleSaveSettings(id: string, patch: AccountPatch): Promise<void> {
    const updated = await api.accounts.update(id, patch);
    accounts.value = accounts.value.map((a) => (a.id === id ? updated : a));
    showToast('info', 'Account settings saved.');
  }

  async function handleCopyEmail(account: Account): Promise<void> {
    try {
      await api.accounts.copyEmail(account.id);
      showToast('info', 'Email copied. It will clear from the clipboard automatically.');
    } catch (error) {
      showToast('error', error instanceof ApiError ? error.message : 'Could not copy email.');
    }
  }

  async function handleOpen(account: Account): Promise<void> {
    try {
      await api.accounts.open(account.id);
      showToast('info', `Opened ${account.label}.`);
    } catch (error) {
      showToast('error', error instanceof ApiError ? error.message : 'Could not open account.');
    }
  }

  return (
    <div class="app">
      <Header count={accountCount.value} onAdd={() => (addModalOpen.value = true)} />
      {accounts.value.length > 0 ? (
        <DashboardSummary
          accounts={accounts.value}
          groups={groups.value}
          openSessions={openSessionCount.value}
        />
      ) : null}
      {accounts.value.length === 0 ? (
        <EmptyState onAdd={() => (addModalOpen.value = true)} />
      ) : (
        <main class="grid">
          {accounts.value.map((account) => (
            <AccountCard
              key={account.id}
              account={account}
              onOpen={(a) => void handleOpen(a)}
              onClear={(a) => void handleClear(a)}
              onCopyEmail={(a) => void handleCopyEmail(a)}
              onSettings={(a) => setSettingsAccount(accounts.value.find((x) => x.id === a.id) ?? a)}
              onOpenExternal={(a) => void handleOpenExternal(a)}
              onRemove={requestRemove}
            />
          ))}
        </main>
      )}
      <AddAccountModal
        open={addModalOpen.value}
        onClose={() => (addModalOpen.value = false)}
        onSubmit={handleAdd}
      />
      <AccountSettingsModal
        account={settingsAccount}
        groups={groups.value}
        onClose={() => setSettingsAccount(null)}
        onSave={handleSaveSettings}
      />
      <ConfirmDialog
        open={pendingRemove !== null}
        title="Remove account"
        message={`Remove "${pendingRemove?.label ?? ''}"? This cannot be undone.`}
        confirmLabel="Remove"
        danger
        busy={removing}
        checkbox={{
          label: 'Also delete saved session',
          checked: alsoDeleteSession,
          onChange: setAlsoDeleteSession,
        }}
        onCancel={() => setPendingRemove(null)}
        onConfirm={() => void confirmRemove()}
      />
      <Toast />
    </div>
  );
}
