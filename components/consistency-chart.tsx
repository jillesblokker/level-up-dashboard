'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { getLocalDateKey } from '@/lib/castle-service';
import { unwrapApiResponse } from '@/lib/api-response-unwrapper';

interface DayPoint {
  name: string;
  dateKey: string;
  quests: number;
}

function buildEmptyLast7Days(): DayPoint[] {
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const now = new Date();
  const points: DayPoint[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    points.push({
      name: dayNames[d.getDay()] || '',
      dateKey: getLocalDateKey(d),
      quests: 0,
    });
  }
  return points;
}

export function ConsistencyChart() {
  const [isMounted, setIsMounted] = useState(false);
  const [chartData, setChartData] = useState<DayPoint[]>(() => buildEmptyLast7Days());

  useEffect(() => {
    setIsMounted(true);
    let cancelled = false;

    async function loadRealHistory() {
      const points = buildEmptyLast7Days();
      const countsByDate = new Map<string, number>();

      try {
        const res = await fetchWithAuth('/api/quests/history?days=8');
        if (res.ok) {
          const raw = await res.json();
          const parsed = unwrapApiResponse<any>(raw);
          const completions: any[] = Array.isArray(parsed?.completions)
            ? parsed.completions
            : Array.isArray(raw?.completions)
              ? raw.completions
              : [];

          for (const row of completions) {
            const ts = row?.completed_at || row?.created_at;
            if (!ts) continue;
            const localKey = getLocalDateKey(new Date(ts));
            countsByDate.set(localKey, (countsByDate.get(localKey) || 0) + 1);
          }
        }
      } catch {
        // Fallback to /api/quests for today's count if history fails
      }

      if (cancelled) return;

      const merged = points.map((p) => ({
        ...p,
        quests: countsByDate.get(p.dateKey) || 0,
      }));
      setChartData(merged);
    }

    loadRealHistory();
    window.addEventListener('quest-completed', loadRealHistory);
    window.addEventListener('character-stats-update', loadRealHistory);
    return () => {
      cancelled = true;
      window.removeEventListener('quest-completed', loadRealHistory);
      window.removeEventListener('character-stats-update', loadRealHistory);
    };
  }, []);

  if (!isMounted) {
    return (
      <Card className="rounded-2xl border-amber-900/35 bg-zinc-950/95 overflow-hidden shadow-xl">
        <CardHeader className="pb-2 pt-5 px-5 border-b border-amber-900/20">
          <CardTitle className="text-base font-bold text-amber-300 font-serif">
            7-day consistency
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          <div className="h-[200px] w-full flex items-center justify-center text-zinc-500 text-xs">
            Loading...
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl border-amber-900/35 bg-zinc-950/95 overflow-hidden shadow-xl">
      <CardHeader className="pb-2 pt-5 px-5 border-b border-amber-900/20">
        <CardTitle className="text-base font-bold text-amber-300 font-serif">
          7-day consistency
        </CardTitle>
      </CardHeader>
      <CardContent className="p-5">
        <div className="h-[200px] w-full" style={{ minHeight: '200px' }}>
          <ResponsiveContainer width="99%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" vertical={false} />
              <XAxis
                dataKey="name"
                stroke="#a1a1aa"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#a1a1aa"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                tickFormatter={(value) => `${value}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#09090b',
                  border: '1px solid #78350f',
                  borderRadius: '8px',
                }}
                itemStyle={{ color: '#fbbf24' }}
              />
              <Line
                type="monotone"
                dataKey="quests"
                stroke="#f59e0b"
                strokeWidth={3}
                dot={{ r: 4, fill: '#f59e0b', strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#fbbf24', stroke: '#78350f', strokeWidth: 2 }}
                animationDuration={800}
                animationEasing="ease-out"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
