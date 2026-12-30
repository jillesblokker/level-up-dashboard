'use client';

import React, { useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Loader2, Map } from 'lucide-react';

export function RedeemMapSeedCard() {
  const { getToken } = useAuth();
  const { toast } = useToast();
  const [code, setCode] = useState('');
  const [isRedeeming, setIsRedeeming] = useState(false);

  const handleRedeem = async () => {
    const trimmed = code.trim();
    if (!trimmed) return;

    setIsRedeeming(true);
    try {
      const token = await getToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetchWithAuth('/api/map-seeds/redeem', {
        method: 'POST',
        headers,
        body: JSON.stringify({ code: trimmed }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        const appliedParts: string[] = [];
        if (data.result?.appliedKingdom) appliedParts.push(`Kingdom (${data.result.kingdomTileCount} tiles)`);
        if (data.result?.appliedRealm) appliedParts.push(`Realm (${data.result.realmTileCount} tiles)`);
        toast({
          title: 'Map seed applied',
          description: `${data.result?.name || trimmed}: ${appliedParts.join(' & ')}. Reload Kingdom or Realm to view.`,
        });
        setCode('');
      } else {
        toast({
          title: 'Could not redeem',
          description: data.error || 'Invalid or expired seed code.',
          variant: 'destructive',
        });
      }
    } catch {
      toast({
        title: 'Network error',
        description: 'Could not reach the server.',
        variant: 'destructive',
      });
    } finally {
      setIsRedeeming(false);
    }
  };

  return (
    <Card className="bg-zinc-950/90 border-amber-800/30 text-white">
      <CardHeader>
        <CardTitle className="font-serif text-white flex items-center gap-2.5 text-lg">
          <Map className="w-5 h-5 text-amber-400 shrink-0" />
          Redeem map seed
        </CardTitle>
        <CardDescription className="text-zinc-400">
          Apply a shared Kingdom or Realm blueprint code. Your gold, XP, and quests stay untouched.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            placeholder="e.g. VAL-STARTER-1"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="bg-zinc-900 border-amber-800/30 text-white font-mono"
          />
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button disabled={!code.trim() || isRedeeming} className="shrink-0">
                {isRedeeming ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Redeem'}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-zinc-900 border-zinc-800 text-white">
              <AlertDialogHeader>
                <AlertDialogTitle>Apply map seed {code.trim()}?</AlertDialogTitle>
                <AlertDialogDescription className="text-zinc-300">
                  This replaces your current Kingdom and/or Realm map layout with the blueprint from this seed. Your gold, XP, level, and quests stay safe.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="bg-zinc-800 border-zinc-700 hover:bg-zinc-700 text-white">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction onClick={handleRedeem}>Apply</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
}
