import type { AppDataState, UserAccount } from '../types';

/**
 * Future Integration Contracts
 * ----------------------------
 * Phase 1 uses the LocalStorage adapter below so Campus Connect runs completely
 * client-side with zero required keys or servers.
 *
 * When moving to Phase 2 (Supabase backend & optional Gemini AI assistance),
 * implement these interfaces in dedicated provider files (e.g. supabaseAdapter.ts)
 * and swap the active export without rewriting page components.
 */

export type DataBackendMode = 'local' | 'supabase';

export interface AuthServiceAdapter {
  readonly mode: DataBackendMode;
  signIn(email: string, password: string): Promise<{ user: UserAccount | null; error?: string }>;
  signOut(): Promise<void>;
  getCurrentSession(): Promise<UserAccount | null>;
}

export interface CampusRepositoryAdapter {
  readonly mode: DataBackendMode;
  loadWorkspace(userId: string): Promise<AppDataState | null>;
  saveWorkspace(userId: string, state: AppDataState): Promise<void>;
}

export interface FutureAssistantContract {
  readonly enabled: boolean;
  summarizeNotes(content: string): Promise<string>;
  reviewResumeDraft(summary: string): Promise<string>;
}

export const ACTIVE_BACKEND_CONFIG = {
  dataMode: 'local' as DataBackendMode,
  supabaseReady: false,
  assistantEnabled: false,
} as const;

export function createLocalStorageRepository(storageKey: string): CampusRepositoryAdapter {
  return {
    mode: 'local',
    async loadWorkspace() {
      try {
        const raw = window.localStorage.getItem(storageKey);
        return raw ? (JSON.parse(raw) as AppDataState) : null;
      } catch {
        return null;
      }
    },
    async saveWorkspace(_userId, state) {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(state));
      } catch {
        // Ignore storage quota exceptions
      }
    },
  };
}
