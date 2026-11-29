"use client";

import { useEffect, useId } from "react";
import { sb } from "@/lib/supabase";

/** Re-read through RLS after changes, and reconcile on reconnect or when the tab returns. */
export function useLiveSheetUpdates(target: "session_id" | "character_id", id: string | undefined, reload: () => Promise<unknown>, interval: number) {
  const instance = useId();
  useEffect(() => {
    if (!id) return;
    const client = sb();
    let active = true;
    let running = false;
    let pending = false;

    async function refresh() {
      if (!active) return;
      if (running) {
        pending = true;
        return;
      }
      running = true;
      try {
        do {
          pending = false;
          await reload();
        } while (active && pending);
      } finally {
        running = false;
      }
    }

    const channel = client.channel(`live-sheet:${target}:${id}:${instance}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "live_sheets", filter: `${target}=eq.${id}` }, refresh)
      .subscribe((status) => { if (status === "SUBSCRIBED") void refresh(); });
    const timer = window.setInterval(() => { if (!document.hidden) void refresh(); }, interval);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      void client.removeChannel(channel);
    };
  }, [id, instance, interval, reload, target]);
}
