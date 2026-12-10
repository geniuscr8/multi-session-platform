import { computed, signal } from '@preact/signals';
import type { Account, Group } from '../../shared/types.js';

/** Dashboard UI state (plan Phase 5). */
export const accounts = signal<Account[]>([]);
export const groups = signal<Group[]>([]);
export const openSessionCount = signal(0);
export const addModalOpen = signal(false);
export const busy = signal(false);
export const toast = signal<{ kind: 'info' | 'error'; message: string } | null>(null);
export const accountCount = computed(() => accounts.value.length);

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export function showToast(kind: 'info' | 'error', message: string, ms = 3000): void {
  toast.value = { kind, message };
  if (toastTimer !== null) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    if (toast.value?.message === message) toast.value = null;
    toastTimer = null;
  }, ms);
}
