'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, CheckCircle2 } from 'lucide-react';
import { useNotifications } from '@/hooks/use-notifications';
import { getUserPreference, setUserPreference } from '@/lib/user-preferences-manager';
import { toast } from '@/components/ui/use-toast';

interface ReminderConfig {
  enabled: boolean;
  time: string;
}

const STORAGE_KEY = 'thrivehaven_daily_reminder';

export function DailyReminderCard() {
  const { permission, requestPermission } = useNotifications();
  const isSupported = typeof window !== 'undefined' && 'Notification' in window;
  const [config, setConfig] = useState<ReminderConfig>({ enabled: false, time: '09:00' });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const local = localStorage.getItem(STORAGE_KEY);
      if (local) setConfig(JSON.parse(local));
    } catch {}
    getUserPreference('daily_focus_reminder')
      .then((remote) => {
        if (remote && typeof remote === 'object') {
          setConfig(remote as ReminderConfig);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(remote));
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  const saveConfig = (next: ReminderConfig) => {
    setConfig(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
    setUserPreference('daily_focus_reminder', next).catch(() => {});
  };

  const handleToggle = async () => {
    if (!config.enabled) {
      if (isSupported && permission !== 'granted') {
        const granted = await requestPermission();
        if (!granted) {
          toast({
            title: 'Notification permission needed',
            description: 'Enable browser notifications to receive calm daily focus reminders.',
            variant: 'destructive',
          });
          return;
        }
      }
      saveConfig({ ...config, enabled: true });
      toast({
        title: 'Daily focus reminder enabled',
        description: `We will nudge you gently around ${config.time} when you open the app.`,
      });
    } else {
      saveConfig({ ...config, enabled: false });
      toast({ title: 'Daily focus reminder paused' });
    }
  };

  return (
    <Card className="bg-zinc-950/90 border-amber-900/40 text-white">
      <CardHeader className="pb-3">
        <CardTitle className="font-serif text-amber-200 text-base flex items-center gap-2">
          <Bell className="w-4 h-4 text-amber-400 shrink-0" />
          Daily focus reminder
        </CardTitle>
        <CardDescription className="text-xs text-zinc-400">
          Opt into a calm morning or evening nudge to keep your habit rhythm steady.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <label htmlFor="daily-reminder-time" className="text-xs text-zinc-300">
            Preferred time
          </label>
          <input
            id="daily-reminder-time"
            type="time"
            value={config.time}
            onChange={(e) => saveConfig({ ...config, time: e.target.value })}
            className="bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-amber-200 focus:outline-none focus:border-amber-400"
          />
        </div>
        <Button
          type="button"
          size="sm"
          onClick={handleToggle}
          variant={config.enabled ? 'outline' : 'default'}
          className={
            config.enabled
              ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300 hover:bg-emerald-900/40 text-xs h-9'
              : 'bg-amber-600 hover:bg-amber-500 text-white font-serif font-bold text-xs h-9'
          }
        >
          {config.enabled ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
              Reminder active ({config.time})
            </>
          ) : (
            'Enable reminder'
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
