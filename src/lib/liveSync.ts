/**
 * Client-side live synchronization helper connecting Owner Portal changes
 * and Customer Website actions across tabs and views in real time.
 */

export type LiveSyncScope =
  | 'all'
  | 'artists'
  | 'shop'
  | 'homepage'
  | 'contact_settings'
  | 'payment_settings'
  | 'orders'
  | 'project_requests'
  | 'inquiries'
  | 'issues'
  | 'reviews'
  | 'applications';

const CHANNEL_NAME = 'artisteviva_live_sync';
const STORAGE_KEY = 'artisteviva_live_sync_signal';
const CUSTOM_EVENT_NAME = 'artisteviva:live-sync';

export function emitLiveSync(scopes: LiveSyncScope | LiveSyncScope[] = 'all') {
  if (typeof window === 'undefined') return;
  const scopeList = Array.isArray(scopes) ? scopes : [scopes];
  const payload = {
    scopes: scopeList,
    ts: Date.now(),
    nonce: Math.random().toString(36).slice(2, 8),
  };

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage(payload);
      ch.close();
    }
  } catch {}

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {}

  try {
    window.dispatchEvent(new CustomEvent(CUSTOM_EVENT_NAME, { detail: payload }));
  } catch {}
}

export function subscribeLiveSync(
  watchScopes: LiveSyncScope[],
  onSync: () => void,
  options: { refreshOnFocus?: boolean; debounceMs?: number } = {}
): () => void {
  if (typeof window === 'undefined') return () => {};

  const { refreshOnFocus = true, debounceMs = 150 } = options;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const scheduleTrigger = (incomingScopes?: LiveSyncScope[]) => {
    if (incomingScopes && incomingScopes.length > 0) {
      const matched =
        incomingScopes.includes('all') ||
        watchScopes.includes('all') ||
        incomingScopes.some((s) => watchScopes.includes(s));
      if (!matched) return;
    }

    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      onSync();
    }, debounceMs);
  };

  let bc: BroadcastChannel | null = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(CHANNEL_NAME);
      bc.onmessage = (ev) => {
        scheduleTrigger(ev?.data?.scopes);
      };
    }
  } catch {}

  const handleStorage = (ev: StorageEvent) => {
    if (ev.key !== STORAGE_KEY || !ev.newValue) return;
    try {
      const parsed = JSON.parse(ev.newValue);
      scheduleTrigger(parsed?.scopes);
    } catch {
      scheduleTrigger();
    }
  };

  const handleCustomEvent = (ev: Event) => {
    const detail = (ev as CustomEvent)?.detail;
    scheduleTrigger(detail?.scopes);
  };

  const handleFocusOrVisible = () => {
    if (document.visibilityState === 'hidden') return;
    scheduleTrigger();
  };

  window.addEventListener('storage', handleStorage);
  window.addEventListener(CUSTOM_EVENT_NAME, handleCustomEvent);
  if (refreshOnFocus) {
    window.addEventListener('focus', handleFocusOrVisible);
    document.addEventListener('visibilitychange', handleFocusOrVisible);
  }

  return () => {
    if (timer) clearTimeout(timer);
    try {
      bc?.close();
    } catch {}
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(CUSTOM_EVENT_NAME, handleCustomEvent);
    if (refreshOnFocus) {
      window.removeEventListener('focus', handleFocusOrVisible);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
    }
  };
}
