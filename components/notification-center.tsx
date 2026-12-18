"use client"

import { logger } from "@/lib/logger";

import { useEffect, useState } from "react"
import Image from "next/image"
import { Bell, Trophy, CheckCheck, Check, Trash2, ScrollText, Swords, Sparkles, Shield, Compass, Package, Users, Settings, ChevronDown, ArrowRight } from "lucide-react"
import { MedievalOrbIcon } from "@/components/ui/medieval-orb-icon"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { notificationService, NotificationData } from "@/lib/notification-service"

interface NotificationCenterProps {
  children?: React.ReactNode
}

interface ExtendedNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  timestamp: string | Date;
  read: boolean;
  isServer: boolean;
  original?: any;
  action?: { href: string; label: string };
}

export function NotificationCenter({ children }: NotificationCenterProps = {}) {
  const [notifications, setNotifications] = useState<NotificationData[]>([])
  const [open, setOpen] = useState(false)
  const [serverNotifications, setServerNotifications] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchServerNotifications = async () => {
    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setIsLoading(false);
        return;
      }
      const res = await fetch('/api/notifications');
      if (!res.ok) return;
      const contentType = res.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) return;
      const data = await res.json();
      setServerNotifications(data.notifications || []);
    } catch (error: any) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;
      if (error?.name === 'TypeError' && (error?.message?.includes('Load failed') || error?.message?.includes('Failed to fetch'))) {
        return; // Silent bypass on brief network interruption
      }
      logger.error("Error fetching notifications:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setNotifications(notificationService.getNotifications())
    fetchServerNotifications();

    // Listen for new notifications
    const handleNewNotification = () => {
      setNotifications(notificationService.getNotifications())
      fetchServerNotifications();
    }

    window.addEventListener('newNotification', handleNewNotification)
    // Also listen for friend updates to refresh notifications
    window.addEventListener('friend-update', fetchServerNotifications)

    const handleOpenExternal = () => setOpen(true)
    window.addEventListener('open-notification-center', handleOpenExternal)

    return () => {
      window.removeEventListener('newNotification', handleNewNotification)
      window.removeEventListener('friend-update', fetchServerNotifications)
      window.removeEventListener('open-notification-center', handleOpenExternal)
    }
  }, [])

  // Add a function to delete a notification by id
  const handleDelete = (id: string) => {
    notificationService.deleteNotification(id)
    setNotifications(notificationService.getNotifications())
  };

  // Add a function to mark notification as read
  const handleMarkAsRead = async (id: string, isServer = false) => {
    if (isServer) {
      try {
        await fetch('/api/notifications', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ notificationIds: [id] })
        });
        fetchServerNotifications();
      } catch (error) {
        logger.error("Error marking as read:", error);
      }
    } else {
      notificationService.markAsRead(id)
      setNotifications(notificationService.getNotifications())
    }
  };

  const handleMarkAllRead = async () => {
    try {
      // Server
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationIds: 'all' })
      });
      fetchServerNotifications();

      // Local
      notificationService.markAllAsRead();
      setNotifications(notificationService.getNotifications());
    } catch (error) {
      logger.error("Error marking all as read:", error);
    }
  };

  const handleDeleteAll = async () => {
    try {
      // Server
      await fetch('/api/notifications', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationIds: 'all' })
      });
      fetchServerNotifications();

      // Local
      notificationService.clearAll();
      setNotifications([]);
    } catch (error) {
      logger.error("Error deleting all notifications:", error);
    }
  };

  const handleFriendAction = async (notification: any, action: 'accept' | 'reject') => {
    try {
      const friendshipId = notification.data.friendshipId;
      const res = await fetch(`/api/friends/${friendshipId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });

      if (res.ok) {
        // Mark notification as read
        handleMarkAsRead(notification.id, true);
        // Refresh notifications
        fetchServerNotifications();
        // Dispatch event to update friend list if needed
        window.dispatchEvent(new Event('friend-update'));
      }
    } catch (error) {
      logger.error("Error responding to friend request:", error);
    }
  };

  const handleQuestAction = async (notification: any, action: 'accept' | 'reject') => {
    try {
      const res = await fetch('/api/quests/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationId: notification.id, action })
      });

      if (res.ok) {
        // Mark notification as read
        handleMarkAsRead(notification.id, true);
        // Refresh notifications
        fetchServerNotifications();
        // Trigger quest update
        window.dispatchEvent(new Event('quest-update'));
      }
    } catch (error) {
      logger.error("Error responding to quest:", error);
    }
  };

  const handleChallengeAction = async (notification: any, action: 'accept' | 'reject') => {
    try {
      const res = await fetch('/api/challenges/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationId: notification.id, action })
      });

      if (res.ok) {
        handleMarkAsRead(notification.id, true);
        fetchServerNotifications();
        window.dispatchEvent(new Event('challenge-update'));
      }
    } catch (error) {
      logger.error("Error responding to challenge:", error);
    }
  };

  // Priority Filter: Keep high-value action items (Dares, Level Ups, Achievements, Raid Chests, Streaks)
  // Auto-Archive: Filter out read notifications older than 24 hours
  const nowMs = Date.now();
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;

  const HIGH_PRIORITY_TYPES = new Set(['social', 'achievement', 'levelup', 'alliance', 'streak', 'quest', 'friend_challenge_received', 'friend_quest_received', 'friend_request']);

  const allNotifications: any[] = [
    ...serverNotifications.map(n => ({
      id: n.id,
      title: n.type === 'friend_request' ? 'New Friend Request' :
        n.type === 'friend_quest_received' ? 'New Quest Received' :
        n.type === 'friend_challenge_received' ? 'New Duel Challenge! ⚔️' :
          n.type === 'friend_request_accepted' ? 'Friend Request Accepted' : 'Notification',
      message: n.type === 'friend_request' ? `${n.data.senderName} wants to be your friend!` :
        n.type === 'friend_quest_received' ? `${n.data.senderName} sent you a quest: "${n.data.questTitle}"` :
        n.type === 'friend_challenge_received' ? `${n.data.senderName} challenged you: "${n.data.challengeName}" (Base: ${n.data.baseGoal})` :
          n.type === 'friend_request_accepted' ? `${n.data.accepterName} is now your friend!` : '',
      type: 'social',
      priority: 'high',
      timestamp: n.created_at,
      read: n.is_read,
      isServer: true,
      original: n
    })),
    ...notifications.map(n => ({ ...n, isServer: false }))
  ]
    // Strictly keep high-value action items only (Dares, Level Ups, Achievements, Raid Chests, Streaks)
    .filter(n => {
      // Suppress minor routine logs
      if (n.priority === 'low' || n.type === 'system' || n.type === 'discovery' || n.type === 'event') {
        return false;
      }
      // Auto-archive read notifications older than 24 hours
      const timeMs = new Date(n.timestamp).getTime();
      const isExpired = n.read && (nowMs - timeMs > ONE_DAY_MS);
      return !isExpired;
    })
    // High-value prioritization sort
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // Count unread high-priority notifications only
  const unreadCount = allNotifications.filter(n => !n.read && (HIGH_PRIORITY_TYPES.has(n.type) || n.isServer)).length;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'social': return '👥'
      case 'achievement': return '🏆'
      case 'quest': return '📜'
      case 'levelup': return '⭐'
      case 'success': return '✅'
      case 'event': return '🎉'
      case 'discovery': return '🔍'
      case 'monster': return '👹'
      case 'system': return '⚙️'
      default: return '📢'
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'social': return 'text-blue-400'
      case 'achievement': return 'text-amber-400'
      case 'quest': return 'text-amber-400'
      case 'levelup': return 'text-amber-500'
      case 'success': return 'text-amber-400'
      case 'event': return 'text-zinc-400'
      case 'discovery': return 'text-amber-500'
      case 'monster': return 'text-red-600'
      case 'system': return 'text-zinc-400'
      default: return 'text-amber-400'
    }
  }

  // ... (keep existing helper functions)

  const EmptyState = () => (
    <div className="flex-1 flex flex-col justify-between items-center h-full w-full bg-black text-white relative overflow-y-auto">
      {/* Full-width Image Banner directly under header (no spacing above, left, or right) */}
      <div className="w-full relative aspect-[4/5] overflow-hidden shrink-0 border-b border-amber-900/30">
        <Image
          src="/images/Notifications/no-mail.webp"
          alt="No mail"
          fill
          className="object-cover object-center"
          priority
        />
      </div>

      {/* Main text & button content on solid black background */}
      <div className="flex-1 flex flex-col justify-center items-center text-center p-6 space-y-4 bg-black z-10 w-full">
        <div className="space-y-2">
          <h3 className="text-xl sm:text-2xl font-bold text-amber-400 font-serif tracking-wide">
            No messages await
          </h3>
          <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-amber-500 to-transparent mx-auto" />
        </div>

        <div className="space-y-2 max-w-xs">
          <p className="text-zinc-200 text-sm font-medium leading-relaxed">
            The courier has not yet arrived with news from your kingdom.
          </p>
          <p className="text-zinc-400 text-xs leading-relaxed">
            Complete quests and explore your realm to receive notifications from your loyal subjects.
          </p>
        </div>

        <Button
          onClick={() => {
            setOpen(false)
            window.location.href = '/quests'
          }}
          className="btn-primary-cta px-6 py-2.5 rounded-xl text-sm mt-2 inline-flex items-center gap-2"
        >
          <ScrollText className="w-4 h-4" />
          <span>Go to quests</span>
        </Button>
      </div>
    </div>
  )

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {children || (
          <Button variant="ghost" size="icon" aria-label="Open notification center" className="relative overflow-visible">
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-amber-500 text-zinc-950 text-[10px] rounded-full h-4 w-4 flex items-center justify-center font-bold tabular-nums shadow">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
            <span className="sr-only">Notifications</span>
          </Button>
        )}
      </SheetTrigger>
      <SheetContent side="right" aria-label="notification-center-sidepanel" className="w-[95vw] md:w-[420px] !bg-[#0c0907] border-l border-amber-700/35 !p-0 !gap-0 flex flex-col h-full overflow-hidden shadow-2xl" aria-modal="true">
        {/* Medieval Dispatch Header */}
        <div className="relative p-5 pt-[max(1.5rem,env(safe-area-inset-top))] pt-safe border-b border-amber-800/35 bg-gradient-to-b from-[#1c140d] via-[#130e09] to-[#0e0a07] shrink-0">
          <div className="flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-3 pr-7">
              <div className="flex items-center gap-3 min-w-0">
                <MedievalOrbIcon color="gold" size="sm">
                  <ScrollText className="w-4 h-4 text-amber-100" />
                </MedievalOrbIcon>
                <div className="min-w-0">
                  <SheetTitle className="text-lg font-bold text-amber-300 font-serif leading-tight">
                    Royal dispatches
                  </SheetTitle>
                  <p className="text-zinc-400 text-xs font-sans truncate mt-0.5">
                    Kingdom messages & updates
                  </p>
                </div>
              </div>

              {unreadCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-200 text-[11px] font-mono tabular-nums font-bold shrink-0">
                  {unreadCount > 9 ? '9+' : unreadCount} unread
                </span>
              )}
            </div>

            {(unreadCount > 0 || allNotifications.length > 0) && (
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-amber-900/25">
                {unreadCount > 0 ? (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200 px-2.5 py-1.5 rounded-lg bg-amber-950/40 hover:bg-amber-900/40 border border-amber-500/25 transition-colors"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Mark all read</span>
                  </button>
                ) : (
                  <span className="text-[11px] text-zinc-500 font-sans">All dispatches read</span>
                )}

                {allNotifications.length > 0 && (
                  <button
                    type="button"
                    onClick={handleDeleteAll}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-red-300 px-2.5 py-1.5 rounded-lg hover:bg-red-950/30 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear all</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col overflow-y-auto bg-gradient-to-b from-[#0e0a07] via-[#0c0907] to-[#080604] min-h-0">
          {isLoading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex gap-3 p-3.5 rounded-xl bg-zinc-900/50 border border-amber-900/20">
                  <Skeleton className="h-9 w-9 rounded-xl bg-zinc-800" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4 bg-zinc-800" />
                    <Skeleton className="h-3 w-1/2 bg-zinc-800/50" />
                  </div>
                </div>
              ))}
            </div>
          ) : allNotifications.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="p-3.5 space-y-2.5">
              {(() => {
                // Group notifications
                const groupedNotifications = allNotifications.reduce((acc: any[], current) => {
                  const date = new Date(current.timestamp);
                  const isToday = date.toDateString() === new Date().toDateString();
                  const isYesterday = date.toDateString() === new Date(Date.now() - 86400000).toDateString();
                  const dayString = isToday ? 'Today' : isYesterday ? 'Yesterday' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
                  
                  const titleLower = (current.title || '').toLowerCase();
                  const messageLower = (current.message || '').toLowerCase();
                  
                  // Check if this notification is special and must stay individual:
                  // level up, new title unlocked, meditation complete, dungeon completed, mystery event rewards.
                  const isKeptSpecial = 
                    titleLower.includes('level up') ||
                    titleLower.includes('title earned') ||
                    titleLower.includes('meditation') ||
                    titleLower.includes('dungeon') ||
                    titleLower.includes('shrine') || 
                    titleLower.includes('discovery') ||
                    titleLower.includes('scroll') ||
                    messageLower.includes('meditation') ||
                    messageLower.includes('dungeon') ||
                    current.type === 'levelup' ||
                    current.type === 'monster' ||
                    current.type === 'social';

                  if (isKeptSpecial) {
                    acc.push(current);
                    return acc;
                  }

                  // Check if it's achievement
                  if (current.type === 'achievement') {
                    const achievementGroup = acc.find(n => n.type === 'achievement_group');
                    if (achievementGroup) {
                      achievementGroup.items.push(current);
                      if (new Date(current.timestamp) > new Date(achievementGroup.timestamp)) {
                        achievementGroup.timestamp = current.timestamp;
                      }
                      current.read = true;
                    } else {
                      acc.push({
                        type: 'achievement_group',
                        id: 'achievement-group',
                        title: 'Achievements unlocked',
                        timestamp: current.timestamp,
                        items: [current]
                      });
                    }
                    return acc;
                  }

                  // Check for gold candidates
                  const isGold = messageLower.includes('gold') || titleLower.includes('gold');
                  if (isGold) {
                    const goldGroupKey = `gold-group-${dayString}`;
                    const goldGroup = acc.find(n => n.id === goldGroupKey);
                    
                    // Parse gold amount
                    const goldMatch = current.message.match(/(\d+)\s*gold/i) || current.title.match(/(\d+)\s*gold/i);
                    const amount = goldMatch ? parseInt(goldMatch[1]) : 0;

                    if (goldGroup) {
                      goldGroup.items.push(current);
                      goldGroup.totalGold += amount;
                      goldGroup.message = `Earned a total of +${goldGroup.totalGold} gold.`;
                      if (new Date(current.timestamp) > new Date(goldGroup.timestamp)) {
                        goldGroup.timestamp = current.timestamp;
                      }
                    } else {
                      acc.push({
                        type: 'gold_group',
                        id: goldGroupKey,
                        title: `Gold gained (${dayString.toLowerCase()})`,
                        message: `Earned +${amount} gold.`,
                        timestamp: current.timestamp,
                        totalGold: amount,
                        items: [current]
                      });
                    }
                    return acc;
                  }

                  // Check for item candidates
                  const isItem = messageLower.includes('item') || messageLower.includes('items:') || messageLower.includes('artifact') || messageLower.includes('scroll');
                  if (isItem) {
                    const itemGroupKey = `item-group-${dayString}`;
                    const itemGroup = acc.find(n => n.id === itemGroupKey);
                    
                    // Parse items
                    const parsedItems = extractItems(current.message);

                    if (itemGroup) {
                      itemGroup.items.push(current);
                      parsedItems.forEach(pItem => {
                        const existing = itemGroup.itemsList.find((i: any) => i.name === pItem.name);
                        if (existing) {
                          existing.quantity += pItem.quantity;
                        } else {
                          itemGroup.itemsList.push(pItem);
                        }
                      });
                      
                      itemGroup.message = `Gained items:\n${itemGroup.itemsList.map((it: any) => `- ${it.name} (x${it.quantity})`).join('\n')}`;
                      if (new Date(current.timestamp) > new Date(itemGroup.timestamp)) {
                        itemGroup.timestamp = current.timestamp;
                      }
                    } else {
                      acc.push({
                        type: 'item_group',
                        id: itemGroupKey,
                        title: `Items gained (${dayString.toLowerCase()})`,
                        message: parsedItems.length > 0 
                          ? `Gained items:\n${parsedItems.map(it => `- ${it.name} (x${it.quantity})`).join('\n')}`
                          : `Gained items from your adventures.`,
                        timestamp: current.timestamp,
                        itemsList: parsedItems,
                        items: [current]
                      });
                    }
                    return acc;
                  }

                  // Fallback: individual notification
                  acc.push(current);
                  return acc;
                }, []);

                return groupedNotifications.map((notification) => {
                  if (notification.type === 'achievement_group') {
                    return (
                      <AchievementGroup
                        key={notification.id}
                        notification={notification}
                        handleDelete={handleDelete}
                      />
                    );
                  }

                  if (notification.type === 'gold_group') {
                    return (
                      <GoldGroup
                        key={notification.id}
                        notification={notification}
                        handleMarkAsRead={handleMarkAsRead}
                        handleDelete={handleDelete}
                      />
                    );
                  }

                  if (notification.type === 'item_group') {
                    return (
                      <ItemGroup
                        key={notification.id}
                        notification={notification}
                        handleMarkAsRead={handleMarkAsRead}
                        handleDelete={handleDelete}
                      />
                    );
                  }

                  return (
                    <NotificationItem
                      key={notification.id}
                      notification={notification}
                      handleMarkAsRead={handleMarkAsRead}
                      handleDelete={handleDelete}
                      handleFriendAction={handleFriendAction}
                      handleQuestAction={handleQuestAction}
                      handleChallengeAction={handleChallengeAction}
                    />
                  );
                })
              })()}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

// Sub-components to avoid Rule of Hooks violations in loops

function extractItems(message: string): { name: string; quantity: number }[] {
  const items: { name: string; quantity: number }[] = [];
  
  if (!message) return items;

  // 1. Check for "Items: <item1>, <item2>, ..."
  const itemsMatch = message.match(/Items:\s*(.+)/i);
  if (itemsMatch && itemsMatch[1]) {
    const list = itemsMatch[1].split(',').map(s => s.trim());
    list.forEach(itemName => {
      if (itemName) {
        items.push({ name: itemName, quantity: 1 });
      }
    });
    return items;
  }
  
  // 2. Check for "You found the ancient scroll "<name>""
  const scrollMatch = message.match(/ancient scroll "([^"]+)"/i);
  if (scrollMatch && scrollMatch[1]) {
    items.push({ name: `Ancient Scroll: ${scrollMatch[1]}`, quantity: 1 });
    return items;
  }
  
  // 3. Check for "You found a mysterious artifact"
  if (message.includes('mysterious artifact')) {
    items.push({ name: 'Mysterious Artifact', quantity: 1 });
    return items;
  }
  
  // 4. Check for "You found an ancient artifact"
  if (message.includes('ancient artifact')) {
    items.push({ name: 'Ancient Artifact', quantity: 1 });
    return items;
  }

  // 5. Check for "You discovered <CreatureName>"
  const discoverMatch = message.match(/You've discovered ([^!]+)/i);
  if (discoverMatch && discoverMatch[1]) {
    items.push({ name: `${discoverMatch[1]} (Creature Card)`, quantity: 1 });
    return items;
  }
  
  return items;
}

// Strip OS emojis so medieval notices render cleanly without modern pictographs
function stripEmojis(text: string): string {
  if (!text) return "";
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0E}\u{FE0F}\u{200D}]/gu, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function formatDispatchTime(timestamp: string | Date): { relative: string; full: string } {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return { relative: "", full: "" };
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const full = date.toLocaleString();

  if (diffMins < 1) return { relative: "Just now", full };
  if (diffMins < 60) return { relative: `${diffMins}m ago`, full };
  if (diffHours < 24 && date.toDateString() === new Date().toDateString()) {
    return { relative: `${diffHours}h ago`, full };
  }
  const yesterday = new Date(Date.now() - 86400000);
  if (date.toDateString() === yesterday.toDateString()) {
    return { relative: "Yesterday", full };
  }
  return {
    relative: date.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    full,
  };
}

function GoldGroup({ notification, handleMarkAsRead, handleDelete }: { notification: any, handleMarkAsRead: (id: string, isServer?: boolean) => void, handleDelete: (id: string) => void }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const unreadCount = notification.items.filter((n: any) => !n.read).length;

  const handleMarkGroupRead = (e: React.MouseEvent) => {
    e.stopPropagation();
    notification.items.forEach((item: any) => {
      if (!item.read) {
        handleMarkAsRead(item.id, item.isServer);
      }
    });
  };

  const handleGroupDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    notification.items.forEach((item: any) => {
      handleDelete(item.id);
    });
  };

  return (
    <div
      className={cn(
        "rounded-xl border overflow-hidden transition-all",
        unreadCount > 0
          ? "bg-gradient-to-br from-amber-950/35 via-[#15100c] to-zinc-950 border-amber-500/30 shadow-sm"
          : "bg-[#120e0a]/90 border-amber-900/20 opacity-85"
      )}
    >
      <div
        className="p-3.5 hover:bg-amber-950/20 transition-colors cursor-pointer flex items-start justify-between gap-3"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-950/60 border border-amber-500/35 flex items-center justify-center shrink-0 overflow-hidden mt-0.5">
            <Image src="/images/items/materials/royal-token.webp" alt="Gold" width={22} height={22} className="object-contain" />
          </div>
          <div className="min-w-0">
            <h4 className="font-serif font-bold text-sm text-amber-200 leading-snug">
              {stripEmojis(notification.title)}
            </h4>
            <p className="text-xs text-zinc-300 mt-0.5 leading-relaxed">
              {stripEmojis(notification.message)}
            </p>
            <span className="text-[11px] text-zinc-500 font-mono tabular-nums mt-1 block">
              {notification.items.length} treasury {notification.items.length === 1 ? 'entry' : 'entries'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkGroupRead}
              title="Mark group as read"
              className="p-1.5 rounded-lg text-amber-300 hover:bg-amber-900/40 border border-amber-500/25 transition-colors"
            >
              <CheckCheck className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleGroupDelete}
            title="Delete group"
            className="p-1.5 rounded-lg text-zinc-500 hover:text-red-300 hover:bg-red-950/30 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            aria-label={isExpanded ? "Collapse group" : "Expand group"}
            className="p-1.5 rounded-lg text-amber-400/80 hover:text-amber-300 transition-colors"
          >
            <ChevronDown className={cn("w-4 h-4 transition-transform duration-200", isExpanded && "rotate-180")} />
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="bg-black/30 border-t border-amber-900/20 divide-y divide-amber-900/15">
          {notification.items.map((item: any) => {
            const time = formatDispatchTime(item.timestamp);
            return (
              <div key={item.id} className="p-3 pl-12 flex justify-between items-start gap-2 hover:bg-amber-950/15 transition-colors">
                <div className="min-w-0">
                  <h5 className="font-medium text-amber-100 text-xs">{stripEmojis(item.title)}</h5>
                  <p className="text-xs text-zinc-400 mt-0.5">{stripEmojis(item.message)}</p>
                  <span className="text-[10px] text-zinc-500 font-mono mt-1 block" title={time.full}>{time.relative}</span>
                </div>
                <div className="flex gap-1 items-center shrink-0">
                  {!item.read && (
                    <button
                      type="button"
                      onClick={() => handleMarkAsRead(item.id, item.isServer)}
                      title="Mark as read"
                      className="p-1 rounded text-amber-300 hover:bg-amber-900/40"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {!item.isServer && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(item.id);
                      }}
                      title="Delete"
                      className="p-1 rounded text-zinc-500 hover:text-red-300"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ItemGroup({ notification, handleMarkAsRead, handleDelete }: { notification: any, handleMarkAsRead: (id: string, isServer?: boolean) => void, handleDelete: (id: string) => void }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const unreadCount = notification.items.filter((n: any) => !n.read).length;

  const handleMarkGroupRead = (e: React.MouseEvent) => {
    e.stopPropagation();
    notification.items.forEach((item: any) => {
      if (!item.read) {
        handleMarkAsRead(item.id, item.isServer);
      }
    });
  };

  const handleGroupDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    notification.items.forEach((item: any) => {
      handleDelete(item.id);
    });
  };

  return (
    <div
      className={cn(
        "rounded-xl border overflow-hidden transition-all",
        unreadCount > 0
          ? "bg-gradient-to-br from-amber-950/35 via-[#15100c] to-zinc-950 border-amber-500/30 shadow-sm"
          : "bg-[#120e0a]/90 border-amber-900/20 opacity-85"
      )}
    >
      <div
        className="p-3.5 hover:bg-amber-950/20 transition-colors cursor-pointer flex items-start justify-between gap-3"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-950/60 border border-amber-500/35 flex items-center justify-center shrink-0 mt-0.5">
            <Package className="w-4 h-4 text-amber-300" />
          </div>
          <div className="min-w-0">
            <h4 className="font-serif font-bold text-sm text-amber-200 leading-snug">
              {stripEmojis(notification.title)}
            </h4>
            <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-line mt-0.5">
              {stripEmojis(notification.message)}
            </p>
            <span className="text-[11px] text-zinc-500 font-mono tabular-nums mt-1 block">
              {notification.items.length} item {notification.items.length === 1 ? 'event' : 'events'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkGroupRead}
              title="Mark group as read"
              className="p-1.5 rounded-lg text-amber-300 hover:bg-amber-900/40 border border-amber-500/25 transition-colors"
            >
              <CheckCheck className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleGroupDelete}
            title="Delete group"
            className="p-1.5 rounded-lg text-zinc-500 hover:text-red-300 hover:bg-red-950/30 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            aria-label={isExpanded ? "Collapse group" : "Expand group"}
            className="p-1.5 rounded-lg text-amber-400/80 hover:text-amber-300 transition-colors"
          >
            <ChevronDown className={cn("w-4 h-4 transition-transform duration-200", isExpanded && "rotate-180")} />
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="bg-black/30 border-t border-amber-900/20 divide-y divide-amber-900/15">
          {notification.items.map((item: any) => {
            const time = formatDispatchTime(item.timestamp);
            return (
              <div key={item.id} className="p-3 pl-12 flex justify-between items-start gap-2 hover:bg-amber-950/15 transition-colors">
                <div className="min-w-0">
                  <h5 className="font-medium text-amber-100 text-xs">{stripEmojis(item.title)}</h5>
                  <p className="text-xs text-zinc-400 mt-0.5">{stripEmojis(item.message)}</p>
                  <span className="text-[10px] text-zinc-500 font-mono mt-1 block" title={time.full}>{time.relative}</span>
                </div>
                <div className="flex gap-1 items-center shrink-0">
                  {!item.read && (
                    <button
                      type="button"
                      onClick={() => handleMarkAsRead(item.id, item.isServer)}
                      title="Mark as read"
                      className="p-1 rounded text-amber-300 hover:bg-amber-900/40"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {!item.isServer && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(item.id);
                      }}
                      title="Delete"
                      className="p-1 rounded text-zinc-500 hover:text-red-300"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AchievementGroup({ notification, handleDelete }: { notification: any, handleDelete: (id: string) => void }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const unreadCount = notification.items.filter((n: any) => !n.read).length;

  return (
    <div
      className={cn(
        "rounded-xl border overflow-hidden transition-all",
        unreadCount > 0
          ? "bg-gradient-to-br from-amber-950/35 via-[#15100c] to-zinc-950 border-amber-500/30 shadow-sm"
          : "bg-[#120e0a]/90 border-amber-900/20 opacity-85"
      )}
    >
      <div
        className="p-3.5 hover:bg-amber-950/20 transition-colors cursor-pointer flex items-center justify-between gap-3"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-950/60 border border-amber-500/35 flex items-center justify-center shrink-0">
            <Trophy className="w-4 h-4 text-amber-300" />
          </div>
          <div className="min-w-0">
            <h4 className="font-serif font-bold text-sm text-amber-200 leading-snug">Achievements</h4>
            <p className="text-xs text-zinc-400">
              {notification.items.length} new {notification.items.length === 1 ? 'achievement' : 'achievements'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }}
          aria-label={isExpanded ? "Collapse group" : "Expand group"}
          className="p-1.5 rounded-lg text-amber-400/80 hover:text-amber-300 transition-colors shrink-0"
        >
          <ChevronDown className={cn("w-4 h-4 transition-transform duration-200", isExpanded && "rotate-180")} />
        </button>
      </div>

      {isExpanded && (
        <div className="bg-black/30 border-t border-amber-900/20 divide-y divide-amber-900/15">
          {notification.items.map((item: any) => {
            const time = formatDispatchTime(item.timestamp);
            return (
              <div key={item.id} className="p-3 pl-12 flex justify-between items-start gap-2 hover:bg-amber-950/15 transition-colors">
                <div className="min-w-0">
                  <h5 className="font-medium text-amber-200 text-xs">{stripEmojis(item.title)}</h5>
                  <p className="text-xs text-zinc-400 mt-0.5">{stripEmojis(item.message)}</p>
                  <span className="text-[10px] text-zinc-500 font-mono mt-1 block" title={time.full}>{time.relative}</span>
                </div>
                {!item.isServer && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(item.id);
                    }}
                    title="Delete"
                    className="p-1 rounded text-zinc-500 hover:text-red-300 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function NotificationItem({
  notification,
  handleMarkAsRead,
  handleDelete,
  handleFriendAction,
  handleQuestAction,
  handleChallengeAction
}: {
  notification: any,
  handleMarkAsRead: (id: string, isServer?: boolean) => void,
  handleDelete: (id: string) => void,
  handleFriendAction: (notification: any, action: 'accept' | 'reject') => void,
  handleQuestAction: (notification: any, action: 'accept' | 'reject') => void,
  handleChallengeAction: (notification: any, action: 'accept' | 'reject') => void
}) {
  const cleanTitle = stripEmojis(notification.title || "Notice");
  const cleanMessage = stripEmojis(notification.message || "");
  const lowerTitle = cleanTitle.toLowerCase();
  const time = formatDispatchTime(notification.timestamp);

  const getCrest = () => {
    if (lowerTitle.includes('defeat') || lowerTitle.includes('ended')) {
      return {
        icon: <Swords className="w-4 h-4 text-red-300" />,
        box: "bg-red-950/60 border-red-500/35",
      };
    }
    if (lowerTitle.includes('completed') || lowerTitle.includes('victory') || notification.type === 'achievement') {
      return {
        icon: <Trophy className="w-4 h-4 text-amber-300" />,
        box: "bg-amber-950/60 border-amber-500/40",
      };
    }
    switch (notification.type) {
      case 'social':
        return { icon: <Users className="w-4 h-4 text-sky-300" />, box: "bg-sky-950/60 border-sky-500/35" };
      case 'quest':
        return { icon: <ScrollText className="w-4 h-4 text-amber-300" />, box: "bg-amber-950/60 border-amber-500/35" };
      case 'levelup':
      case 'success':
        return { icon: <Sparkles className="w-4 h-4 text-emerald-300" />, box: "bg-emerald-950/60 border-emerald-500/35" };
      case 'discovery':
        return { icon: <Compass className="w-4 h-4 text-amber-300" />, box: "bg-amber-950/60 border-amber-500/35" };
      case 'monster':
        return { icon: <Swords className="w-4 h-4 text-red-300" />, box: "bg-red-950/60 border-red-500/35" };
      case 'system':
        return { icon: <Settings className="w-4 h-4 text-zinc-300" />, box: "bg-zinc-900 border-zinc-700/60" };
      default:
        return { icon: <Shield className="w-4 h-4 text-amber-300" />, box: "bg-amber-950/60 border-amber-500/35" };
    }
  };

  const crest = getCrest();

  return (
    <div
      className={cn(
        "p-3.5 rounded-xl border relative transition-all duration-200",
        !notification.read
          ? "bg-gradient-to-br from-amber-950/35 via-[#15100c] to-zinc-950 border-amber-500/30 shadow-sm"
          : "bg-[#120e0a]/85 border-amber-900/20 opacity-80 hover:opacity-100"
      )}
    >
      {!notification.read && (
        <div className="absolute left-0 top-3 bottom-3 w-0.5 rounded-full bg-amber-400" />
      )}
      <div className="flex items-start gap-3">
        <div className={cn("w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5", crest.box)}>
          {crest.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-serif font-bold text-sm text-amber-200 leading-snug">
              {cleanTitle}
            </h4>
            <span className="text-[10px] text-zinc-500 font-mono tabular-nums shrink-0 mt-0.5" title={time.full}>
              {time.relative}
            </span>
          </div>
          <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-line mt-1">
            {cleanMessage}
          </p>

          {/* Action Buttons for Friend Requests */}
          {notification.isServer && notification.original.type === 'friend_request' && !notification.read && (
            <div className="flex gap-2 mt-3">
              <Button size="sm" onClick={() => handleFriendAction(notification.original, 'accept')} className="btn-primary-cta h-8 text-xs px-3">Accept</Button>
              <Button size="sm" variant="outline" onClick={() => handleFriendAction(notification.original, 'reject')} className="h-8 text-xs px-3 border-amber-800/40 text-zinc-300 hover:bg-zinc-900">Decline</Button>
            </div>
          )}

          {/* Action Buttons for Quest Requests */}
          {notification.isServer && notification.original.type === 'friend_quest_received' && !notification.read && (
            <div className="flex gap-2 mt-3">
              <Button size="sm" onClick={() => handleQuestAction(notification.original, 'accept')} className="btn-primary-cta h-8 text-xs px-3">Accept quest</Button>
              <Button size="sm" variant="outline" onClick={() => handleQuestAction(notification.original, 'reject')} className="h-8 text-xs px-3 border-amber-800/40 text-zinc-300 hover:bg-zinc-900">Decline</Button>
            </div>
          )}

          {/* Action Buttons for Challenge Requests */}
          {notification.isServer && notification.original.type === 'friend_challenge_received' && !notification.read && (
            <div className="flex gap-2 mt-3">
              <Button size="sm" onClick={() => handleChallengeAction(notification.original, 'accept')} className="btn-primary-cta h-8 text-xs px-3">Accept challenge</Button>
              <Button size="sm" variant="outline" onClick={() => handleChallengeAction(notification.original, 'reject')} className="h-8 text-xs px-3 border-amber-800/40 text-zinc-300 hover:bg-zinc-900">Decline</Button>
            </div>
          )}

          {(notification.action || !notification.read || !notification.isServer) && (
            <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-amber-900/20">
              <div>
                {notification.action && (
                  <button
                    type="button"
                    onClick={() => {
                      window.location.href = notification.action!.href
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-amber-300 hover:text-amber-200 transition-colors"
                  >
                    <span>View details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1">
                {!notification.read && (
                  <button
                    type="button"
                    onClick={() => handleMarkAsRead(notification.id, notification.isServer)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 hover:text-amber-200 px-2 py-1 rounded-md hover:bg-amber-950/40 transition-colors"
                    title="Mark as read"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Read</span>
                  </button>
                )}
                {!notification.isServer && (
                  <button
                    type="button"
                    onClick={() => handleDelete(notification.id)}
                    className="p-1.5 rounded-md text-zinc-500 hover:text-red-300 hover:bg-red-950/30 transition-colors"
                    aria-label="Delete notification"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}





