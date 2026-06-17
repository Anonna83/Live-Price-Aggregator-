"use client";

import { useEffect, useState } from "react";
import { getAdminHeaders } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

export interface DaySnapshot {
  date: string;
  generated_at: string;
  total_clusters: number;
  spike_count: number;
  dead_count: number;
  regret_count: number;
  intent_distribution: Record<string, number>;
  top_queries: {
    query: string;
    cluster_size: number;
    is_spike: boolean;
    quality_label: string;
    intent: string;
    velocity: number;
  }[];
}

export function useWeeklyData() {
  const [data, setData] = useState<DaySnapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/admin/weekly-snapshot`, {
      headers: getAdminHeaders(),
    })
      .then((r) => r.json())
      .then((d: DaySnapshot[]) => {
        const today = new Date();
        today.setHours(23, 59, 59, 999);

        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        sevenDaysAgo.setHours(0, 0, 0, 0);

        const filtered = d
          .filter((snap) => {
            const snapDate = new Date(snap.date);
            return snapDate >= sevenDaysAgo && snapDate <= today;
          })
          .sort(
            (a, b) =>
              new Date(a.date).getTime() - new Date(b.date).getTime()
          );

        setData(filtered);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, []);

  return { data, loading, error };
}