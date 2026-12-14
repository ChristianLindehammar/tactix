import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { API_BASE_URL } from '@/constants/api';

/** The steps towards buying, in the order a coach meets them. The server accepts only these. */
export type FunnelEvent =
  | 'salesPageShown'
  | 'freeExerciseOpened'
  | 'buyTapped'
  | 'signInShown'
  | 'signedIn'
  | 'purchased'
  | 'purchaseCancelled'
  | 'purchaseFailed';

interface FunnelOptions {
  baseUrl: string;
  fetch: typeof globalThis.fetch;
  platform: string;
  version: string;
  enabled?: boolean;
}

/**
 * Anonymous counts of how far coaches get towards buying. Only the step, the platform and the app
 * version are sent: no account, token or device id, and the server keeps a total per day.
 */
export function createFunnel({ baseUrl, fetch, platform, version, enabled = true }: FunnelOptions) {
  return {
    count: (event: FunnelEvent) => {
      if (!enabled) return;
      // A lost count doesn't matter, so there are no retries and nothing is kept on the phone
      void fetch(`${baseUrl}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event, platform, version }),
      }).catch(() => undefined);
    },
  };
}

export const funnel = createFunnel({
  baseUrl: API_BASE_URL,
  fetch: (...args) => fetch(...args),
  platform: Platform.OS,
  version: Constants.expoConfig?.version ?? '0.0.0',
  // Testing on a development build mustn't add to the real numbers
  enabled: !__DEV__,
});
