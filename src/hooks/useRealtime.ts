import { useEffect, useRef } from 'react';
import { getSupabase, isSupabaseConfigured } from '../supabase';

/**
 * Subscribe to Supabase Realtime postgres_changes for a table filtered by user_id.
 * On any INSERT/UPDATE/DELETE, calls onPayload so the screen can refetch or merge state.
 * Unsubscribes on unmount.
 */
export function useRealtimeTable(
  table: string,
  userId: string | null,
  onPayload: () => void
): void {
  const onPayloadRef = useRef(onPayload);
  onPayloadRef.current = onPayload;

  useEffect(() => {
    if (!userId || !isSupabaseConfigured()) return;

    const supabase = getSupabase();
    const channelName = `realtime-${table}-${userId}`;
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table,
          filter: `user_id=eq.${userId}`,
        },
        () => {
          onPayloadRef.current();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, userId]);
}
