"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Users, Flame, Sparkles, Check, LogOut, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { unwrapApiResponse } from "@/lib/api-response-unwrapper";
import { playSFX, SOUNDS } from "@/lib/sound-manager";
import { hapticMedium } from "@/lib/haptics";
import { toast } from "sonner";

type FellowshipCadence = "gentle" | "steady" | "ambitious";

interface FellowshipMember {
  id: string;
  name: string;
  avatar: string;
  level: number;
  habitsToday: number;
  streakDays: number;
  cheeredToday: boolean;
}

interface FellowshipData {
  joined: boolean;
  cadence: FellowshipCadence;
  cadenceMeta: { label: string; target: number; subtitle: string };
  members: FellowshipMember[];
  tableHabitsToday: number;
}

const CADENCE_OPTIONS: { id: FellowshipCadence; label: string; detail: string }[] = [
  { id: "gentle", label: "Gentle pace", detail: "3 habits/day" },
  { id: "steady", label: "Steady builders", detail: "5 habits/day" },
  { id: "ambitious", label: "High momentum", detail: "10 habits/day" },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FT";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[1]![0]}`.toUpperCase();
}

export function FellowshipTableCard() {
  const [data, setData] = useState<FellowshipData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCadence, setSelectedCadence] = useState<FellowshipCadence>("steady");
  const [submitting, setSubmitting] = useState(false);
  const [cheeringId, setCheeringId] = useState<string | null>(null);

  const loadFellowship = useCallback(async () => {
    try {
      const res = await fetchWithAuth("/api/social/fellowship");
      if (!res.ok) return;
      const raw = await res.json();
      const unwrapped = unwrapApiResponse<FellowshipData>(raw);
      if (unwrapped) {
        setData(unwrapped);
        setSelectedCadence(unwrapped.cadence);
      }
    } catch {
      // Fail quietly
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFellowship();
  }, [loadFellowship]);

  const handleJoin = async () => {
    setSubmitting(true);
    try {
      const res = await fetchWithAuth("/api/social/fellowship", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "join", cadence: selectedCadence }),
      });
      if (res.ok) {
        toast.success("Seated at a fellowship table!");
        await loadFellowship();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleLeave = async () => {
    setSubmitting(true);
    try {
      const res = await fetchWithAuth("/api/social/fellowship", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "leave" }),
      });
      if (res.ok) {
        toast.success("Left fellowship table.");
        await loadFellowship();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheer = async (peer: FellowshipMember) => {
    setCheeringId(peer.id);
    try {
      const res = await fetchWithAuth("/api/social/fellowship", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cheer", peerId: peer.id }),
      });
      if (res.ok) {
        playSFX(SOUNDS.SUCCESS);
        hapticMedium();
        toast.success(`Cheered ${peer.name} (+15 gold)`);
        setData((prev) =>
          prev
            ? {
                ...prev,
                members: prev.members.map((m) =>
                  m.id === peer.id ? { ...m, cheeredToday: true } : m
                ),
              }
            : prev
        );
      }
    } finally {
      setCheeringId(null);
    }
  };

  if (loading) {
    return (
      <Card className="border border-amber-900/40 bg-zinc-950/80 rounded-2xl">
        <CardContent className="p-6 flex items-center justify-center text-zinc-400 text-xs gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
          Loading fellowship table...
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border border-amber-900/40 bg-zinc-950/85 rounded-2xl shadow-xl overflow-hidden">
      <CardHeader className="pb-3 border-b border-amber-950/30 bg-gradient-to-r from-amber-950/20 via-zinc-950/40 to-transparent">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
              <Users className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <CardTitle className="text-base sm:text-lg font-bold text-amber-300 font-serif">
                Fellowship table
              </CardTitle>
              <CardDescription className="text-xs text-zinc-400">
                {data?.joined
                  ? `${data.cadenceMeta.label} · ${data.cadenceMeta.subtitle}`
                  : "Playing solo? Opt into a quiet 6-seat table of real builders at your pace."}
              </CardDescription>
            </div>
          </div>

          {data?.joined && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-amber-300 bg-amber-950/40 border border-amber-800/40 px-2.5 py-1 rounded-lg">
                {data.tableHabitsToday} table habits today
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleLeave}
                disabled={submitting}
                className="text-xs text-zinc-400 hover:text-red-300 h-8 px-2.5"
              >
                <LogOut className="w-3.5 h-3.5 mr-1" />
                Leave
              </Button>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-5">
        {!data?.joined ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {CADENCE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedCadence(opt.id)}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    selectedCadence === opt.id
                      ? "bg-amber-950/35 border-amber-500/60 text-amber-200"
                      : "bg-zinc-900/70 border-zinc-800 text-zinc-300 hover:border-amber-800/50"
                  }`}
                >
                  <div className="text-xs font-bold font-serif">{opt.label}</div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">{opt.detail}</div>
                </button>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-zinc-400">
                No chat pressure—just real peers, shared daily momentum, and one-tap cheers (+15 gold).
              </p>
              <Button
                type="button"
                onClick={handleJoin}
                disabled={submitting}
                className="bg-amber-700 hover:bg-amber-600 text-amber-50 font-medium text-xs shrink-0"
              >
                {submitting ? "Joining..." : "Join fellowship table"}
              </Button>
            </div>
          </div>
        ) : data.members.length === 0 ? (
          <p className="text-xs text-zinc-400 py-2">
            You&apos;re seated at the table. Other builders at this cadence will appear here as they check in.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.members.map((member) => (
              <div
                key={member.id}
                className="rounded-xl border border-amber-900/30 bg-zinc-900/80 p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {member.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="w-9 h-9 rounded-full object-cover border border-amber-700/50 shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-amber-950/60 border border-amber-700/50 flex items-center justify-center text-xs font-bold text-amber-300 shrink-0">
                      {getInitials(member.name)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-zinc-100 truncate">
                      {member.name}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-zinc-400 font-mono">
                      <span>Lv.{member.level}</span>
                      <span>·</span>
                      <span>{member.habitsToday} today</span>
                      {member.streakDays > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-orange-400">
                          <Flame className="w-3 h-3" />
                          {member.streakDays}d
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant={member.cheeredToday ? "ghost" : "outline"}
                  disabled={member.cheeredToday || cheeringId === member.id}
                  onClick={() => handleCheer(member)}
                  className={`h-8 px-2.5 text-[11px] shrink-0 ${
                    member.cheeredToday
                      ? "text-emerald-400 border-transparent"
                      : "border-amber-700/50 text-amber-300 hover:bg-amber-950/40"
                  }`}
                >
                  {member.cheeredToday ? (
                    <>
                      <Check className="w-3.5 h-3.5 mr-1" />
                      Cheered
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 mr-1" />
                      Cheer
                    </>
                  )}
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
