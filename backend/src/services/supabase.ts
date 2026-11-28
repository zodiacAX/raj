import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AppConfig } from '../config/env.js';

export interface SupabaseClients {
  getPublicClient: () => SupabaseClient | null;
  getAuthenticatedClient: (accessToken: string) => SupabaseClient | null;
  getServiceClient: () => SupabaseClient | null;
}

/**
 * Creates server-side Supabase client factories without persisting keys in frontend code.
 */
export function createSupabaseClients(config: AppConfig): SupabaseClients {
  const hasPublicConfig =
    config.supabaseUrl.startsWith('https://') && config.supabaseAnonKey.length > 0;

  let publicClient: SupabaseClient | null = null;
  let serviceClient: SupabaseClient | null = null;

  return {
    getPublicClient(): SupabaseClient | null {
      if (!hasPublicConfig) return null;
      if (!publicClient) {
        publicClient = createClient(config.supabaseUrl, config.supabaseAnonKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
      }
      return publicClient;
    },

    getAuthenticatedClient(accessToken: string): SupabaseClient | null {
      if (!hasPublicConfig || !accessToken.trim()) return null;
      return createClient(config.supabaseUrl, config.supabaseAnonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
        global: {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      });
    },

    getServiceClient(): SupabaseClient | null {
      if (!config.supabaseUrl.startsWith('https://') || !config.supabaseServiceRoleKey) {
        return null;
      }
      if (!serviceClient) {
        serviceClient = createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
      }
      return serviceClient;
    },
  };
}
