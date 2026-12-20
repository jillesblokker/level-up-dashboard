"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export function ConsistencyChart() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const [chartData, setChartData] = useState<{ name: string; quests: number }[]>([]);

  useEffect(() => {
    setIsMounted(true);
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const now = new Date();
    const last7Days: { name: string; quests: number }[] = [];

    const questHistoryRaw = localStorage.getItem('completed-quests-history') || '{}';
    let questHistory: Record<string, number> = {};
    try {
      questHistory = JSON.parse(questHistoryRaw);
    } catch {
      questHistory = {};
    }

    const currentCompletedCount = (JSON.parse(localStorage.getItem('completedQuests') || '[]') as string[]).length;

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0]!;
      const dayName = dayNames[d.getDay()]!;
      let count = questHistory[dateStr] || 0;
      if (i === 0 && count === 0) {
        count = currentCompletedCount;
      }
      last7Days.push({ name: dayName, quests: count });
    }

    setChartData(last7Days);
  }, []);

  const data = chartData.length > 0 ? chartData : [
    { name: 'Mon', quests: 2 },
    { name: 'Tue', quests: 3 },
    { name: 'Wed', quests: 2 },
    { name: 'Thu', quests: 4 },
    { name: 'Fri', quests: 5 },
    { name: 'Sat', quests: 4 },
    { name: 'Sun', quests: 6 },
  ];

  if (!isMounted) {
    return (
      <Card className="rounded-2xl border-amber-900/35 bg-zinc-950/95 overflow-hidden shadow-xl">
        <CardHeader className="pb-2 pt-5 px-5 border-b border-amber-900/20">
          <CardTitle className="text-base font-bold text-amber-300 font-serif">7-day consistency</CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          <div className="h-[200px] w-full flex items-center justify-center text-zinc-600 text-xs">
            Loading...
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="rounded-2xl border-amber-900/35 bg-zinc-950/95 overflow-hidden shadow-xl">
      <CardHeader className="pb-2 pt-5 px-5 border-b border-amber-900/20">
        <CardTitle className="text-base font-bold text-amber-300 font-serif">7-day consistency</CardTitle>
      </CardHeader>
      <CardContent className="p-5">
        <div className="h-[200px] w-full" style={{ minHeight: '200px' }}>
          <ResponsiveContainer width="99%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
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
                tickFormatter={(value) => `${value}`}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#09090b', border: '1px solid #78350f', borderRadius: '8px' }}
                itemStyle={{ color: '#fbbf24' }}
              />
              <Line 
                type="monotone" 
                dataKey="quests" 
                stroke="#f59e0b" 
                strokeWidth={3}
                dot={{ r: 4, fill: '#f59e0b', strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#fbbf24', stroke: '#78350f', strokeWidth: 2 }}
                animationDuration={1500}
                animationEasing="ease-out"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
