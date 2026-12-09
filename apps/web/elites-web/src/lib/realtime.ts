"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

type RealtimeOpts = {
  table: string;
  schema?: string;
  filter?: string;
  event?: "INSERT" | "UPDATE" | "DELETE" | "*";
  initial?: any[];
};

/**
 * Subscribe to Supabase Realtime changes on a table.
 * Returns live rows (or null if Supabase isn't configured). No mock data.
 */
export function useRealtimeList<T extends { id?: string }>(opts: RealtimeOpts): { rows: T[] | null; live: boolean } {
  const [rows, setRows] = useState<T[] | null>(opts.initial ?? null);
  const [live, setLive] = useState(false);

  useEffect(() => { setRows(opts.initial ?? null); }, [JSON.stringify(opts.initial)]);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return;

    const supabase = createBrowserClient(url, key);
    const channel = supabase
      .channel(`rt-${opts.table}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: opts.event || "*", schema: opts.schema || "public", table: opts.table, filter: opts.filter }, (payload: any) => {
        setLive(true);
        setRows((prev) => {
          const list = Array.isArray(prev) ? [...prev] : [];
          if (payload.eventType === "INSERT") {
            const n = payload.new as T;
            if (!list.find((r: any) => r.id && r.id === (n as any).id)) list.unshift(n);
            return list;
          }
          if (payload.eventType === "UPDATE") {
            const n = payload.new as T;
            return list.map((r: any) => (r.id && r.id === (n as any).id ? { ...r, ...n } : r));
          }
          if (payload.eventType === "DELETE") {
            const old = payload.old as any;
            return list.filter((r: any) => !(r.id && old?.id && r.id === old.id));
          }
          return list;
        });
      })
      .subscribe((status) => { if (status === "SUBSCRIBED") setLive(true); });

    return () => { supabase.removeChannel(channel); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.table, opts.schema, opts.filter, opts.event]);

  return { rows, live };
}
