"use client"

import { useState, useEffect, useCallback } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { toast } from '@/components/ui/use-toast'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  Activity,
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  HelpCircle,
  Loader2,
  Search,
  Send,
  Sprout,
  User,
  Users,
  Save,
  Map,
  ScrollText,
  Database,
  BarChart3,
  ShieldAlert,
  PlusCircle,
  Sword,
  BookOpen,
  Crown,
  Trees,
  Mountain,
  Waves,
  Flower2,
  Settings2,
  Trash2,
  RefreshCw,
  AlertTriangle,
  Volume2,
  Moon,
  Zap,
  Leaf,
  Coins,
  Megaphone,
  TrendingUp,
  Package,
  X
} from 'lucide-react'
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
} from "@/components/ui/alert-dialog"
import { TEXT_CONTENT } from "@/lib/text-content"
import { AdminFaqManagerTab } from "@/components/admin/AdminFaqManagerTab"

const PAGE_SIZE = 25;

function formatRelativeTime(timestamp: number | null | undefined): string {
  if (!timestamp) return 'Never';
  const diffMs = Date.now() - timestamp;
  if (diffMs < 60_000) return 'Just now';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

function formatShortDate(timestamp: number | null | undefined): string {
  if (!timestamp) return 'Unknown';
  return new Date(timestamp).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function AdminPage() {
  const [selectedTab, setSelectedTab] = useState('stats')
  const [seedingChallenges, setSeedingChallenges] = useState(false)
  const { getToken, isLoaded } = useAuth()
  const { user } = useUser();

  // Player Directory & Editor State
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [foundUsers, setFoundUsers] = useState<any[]>([])
  const [totalDirectoryCount, setTotalDirectoryCount] = useState<number>(0)
  const [directoryPage, setDirectoryPage] = useState<number>(0)
  const [editingUser, setEditingUser] = useState<any>(null)

  const [statsForm, setStatsForm] = useState({ gold: 0, experience: 0, level: 1 })
  const [preferencesForm, setPreferencesForm] = useState<Record<string, any>>({})

  const [isSaving, setIsSaving] = useState(false)
  const [isProcessingAction, setIsProcessingAction] = useState(false)
  const [isUpdatingBan, setIsUpdatingBan] = useState(false)

  // Danger Zone State
  const [actionType, setActionType] = useState<'reset' | 'delete_data' | 'delete' | 'reset_map' | 'reset_kingdom' | null>(null)

  // Quest Manager State
  const [questForm, setQuestForm] = useState({
    title: '',
    description: '',
    category: 'might',
    difficulty: 'medium',
    xp: 50,
    gold: 25,
    isGlobal: false
  })
  const [isCreatingQuest, setIsCreatingQuest] = useState(false)

  // Realm / Tile Logic
  const [tileForm, setTileForm] = useState({ tileId: '', userId: '' })
  const [isAssigningTile, setIsAssigningTile] = useState(false)

  // Map Seeds / Blueprints State
  const [mapSeeds, setMapSeeds] = useState<any[]>([])
  const [isLoadingSeeds, setIsLoadingSeeds] = useState(false)
  const [isCreatingSeed, setIsCreatingSeed] = useState(false)
  const [isApplyingSeed, setIsApplyingSeed] = useState(false)
  const [seedForm, setSeedForm] = useState({
    name: '',
    customCode: '',
    scope: 'both' as 'both' | 'kingdom' | 'realm',
    usageMode: 'multi' as 'multi' | 'single' | 'custom',
    customMaxUses: 5,
    sourceUserId: '',
  })
  const [selectedSeedCode, setSelectedSeedCode] = useState('')
  const [applySeedScope, setApplySeedScope] = useState<'both' | 'kingdom' | 'realm'>('both')

  // Inventory State
  const [userInventory, setUserInventory] = useState<any[]>([])
  const [isLoadingInventory, setIsLoadingInventory] = useState(false)

  // Economy & Announcements State
  const [analyticsData, setAnalyticsData] = useState<any>(null)
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false)
  const [announcementForm, setAnnouncementForm] = useState({ message: '', type: 'info', expiresAt: '' })
  const [isPostingAnnouncement, setIsPostingAnnouncement] = useState(false)
  const [openFaqQuestionsCount, setOpenFaqQuestionsCount] = useState<number>(0)

  const isAdmin =
    (user?.publicMetadata as Record<string, unknown> | undefined)?.['role'] === 'admin' ||
    user?.primaryEmailAddress?.emailAddress?.toLowerCase() === 'jillesblokker@gmail.com';

  // Authenticated fetch helper that always attaches the live Clerk Bearer token
  const adminFetch = useCallback(async (url: string, init: RequestInit = {}) => {
    const token = await getToken();
    const headers = new Headers(init.headers || {});
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return fetchWithAuth(url, { ...init, headers });
  }, [getToken]);

  // --- ANALYTICS FUNCTIONS ---
  const fetchAnalytics = useCallback(async () => {
    setIsLoadingAnalytics(true);
    try {
      const res = await adminFetch('/api/admin/analytics');
      const data = await res.json();
      if (res.ok) {
        setAnalyticsData(data);
      } else {
        toast({ title: "Analytics error", description: data.error || `HTTP ${res.status}`, variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Failed to fetch analytics", variant: "destructive" });
    } finally {
      setIsLoadingAnalytics(false);
    }
  }, [adminFetch]);

  const fetchPlayers = useCallback(async (page = 0, query = '') => {
    setIsSearching(true);
    try {
      const trimmed = query.trim();
      const params = new URLSearchParams({
        limit: String(PAGE_SIZE),
        offset: String(page * PAGE_SIZE),
      });
      if (trimmed.length >= 2) {
        params.set('query', trimmed);
      } else {
        params.set('list', 'true');
      }

      const res = await adminFetch(`/api/admin/users?${params.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setFoundUsers(data.users || []);
        setTotalDirectoryCount(data.totalCount ?? (data.users?.length || 0));
        setDirectoryPage(page);
      } else {
        toast({ title: "Error", description: data.error || "Failed to load players", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Failed to load players", variant: "destructive" });
    } finally {
      setIsSearching(false);
    }
  }, [adminFetch]);

  const fetchMapSeeds = useCallback(async () => {
    setIsLoadingSeeds(true);
    try {
      const res = await adminFetch('/api/admin/map-seeds');
      const data = await res.json();
      if (res.ok) {
        const list = data.seeds || [];
        setMapSeeds(list);
        if (list.length > 0 && !selectedSeedCode) {
          setSelectedSeedCode(list[0].code);
        }
      }
    } catch {
      toast({ title: "Error", description: "Failed to load map seeds", variant: "destructive" });
    } finally {
      setIsLoadingSeeds(false);
    }
  }, [adminFetch, selectedSeedCode]);

  useEffect(() => {
    if (isLoaded && isAdmin) {
      fetchAnalytics();
      fetchPlayers(0, '');
      fetchMapSeeds();
    }
  }, [isLoaded, isAdmin, fetchAnalytics, fetchPlayers, fetchMapSeeds]);

  // Security Check
  if (!isLoaded) return <div className="flex h-screen items-center justify-center bg-zinc-950"><Loader2 className="animate-spin text-amber-500 w-8 h-8" /></div>

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center p-4 space-y-4 bg-zinc-950 text-white">
        <ShieldAlert className="w-16 h-16 text-red-500 mb-4" />
        <h1 className="text-3xl font-bold text-red-500 tracking-tight">Access denied</h1>
        <p className="text-muted-foreground text-lg max-w-md">You do not have the required clearance to view the Royal Administration panel.</p>
        <Button onClick={() => window.location.href = '/'} variant="outline" className="mt-4">Return home</Button>
      </div>
    );
  }

  const postAnnouncement = async () => {
    setIsPostingAnnouncement(true);
    try {
      const res = await adminFetch('/api/admin/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(announcementForm)
      });
      if (res.ok) {
        toast({ title: "Announcement Posted", description: "All users will see this now." });
        setAnnouncementForm({ message: '', type: 'info', expiresAt: '' });
        fetchAnalytics(); // Refresh list
      } else {
        toast({ title: "Error", description: "Failed to post", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Network error", variant: "destructive" });
    } finally {
      setIsPostingAnnouncement(false);
    }
  }

  const deleteAnnouncement = async (id: string) => {
    try {
      await adminFetch(`/api/admin/analytics?id=${id}`, { method: 'DELETE' });
      fetchAnalytics();
      toast({ title: "Announcement Removed" });
    } catch {
      toast({ title: "Error", description: "Failed to delete" });
    }
  }

  // --- SEEDING ---
  const seedChallenges = async () => {
    setSeedingChallenges(true)
    try {
      const token = await getToken()
      const response = await fetch('/api/seed-challenges?key=seed123', {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` },
      })
      const data = await response.json()
      if (response.ok) {
        toast({ title: TEXT_CONTENT.admin.toasts.seedingSuccess.title, description: data.message })
      } else {
        toast({ title: TEXT_CONTENT.admin.toasts.seedingError.title, description: data.error, variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: "Network Error", description: "Failed to connect", variant: 'destructive' })
    } finally {
      setSeedingChallenges(false)
    }
  }

  // --- USER MANAGEMENT ---
  const handleSearchUsers = async () => {
    await fetchPlayers(0, searchQuery);
  }

  const handleClearSearch = async () => {
    setSearchQuery('');
    await fetchPlayers(0, '');
  }

  const selectUser = async (u: any) => {
    setEditingUser(u);
    setTileForm(prev => ({ ...prev, userId: u.user_id }));
    setUserInventory([]);

    try {
      const res = await adminFetch(`/api/admin/users?userId=${u.user_id}`);
      const data = await res.json();

      if (res.ok && data.user) {
        const detailedUser = data.user;
        setEditingUser((prev: any) => ({
          ...prev,
          banned: detailedUser.banned,
          created_at: detailedUser.created_at ?? prev?.created_at,
          last_active_at: detailedUser.last_active_at ?? prev?.last_active_at,
          is_self: detailedUser.is_self ?? prev?.is_self,
        }));
        setStatsForm({
          gold: detailedUser.gold || 0,
          experience: detailedUser.experience || 0,
          level: detailedUser.level || 1
        });
        setPreferencesForm(detailedUser.preferences || {});
      }
    } catch {
      toast({ title: "Warning", description: "Failed to load detailed preferences", variant: "destructive" });
    }
  }

  const toggleBanUser = async () => {
    if (!editingUser) return;
    setIsUpdatingBan(true);
    const nextAction = editingUser.banned ? 'unban' : 'ban';
    try {
      const res = await adminFetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: nextAction,
          userId: editingUser.user_id,
        })
      });
      const data = await res.json();
      if (res.ok) {
        toast({
          title: nextAction === 'ban' ? 'Account banned' : 'Account unbanned',
          description: data.message,
        });
        setEditingUser((prev: any) => prev ? { ...prev, banned: data.banned } : prev);
        setFoundUsers((prev) =>
          prev.map((u) => (u.user_id === editingUser.user_id ? { ...u, banned: data.banned } : u))
        );
        fetchAnalytics();
      } else {
        toast({ title: "Error", description: data.error || "Action failed", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Failed to update account status", variant: "destructive" });
    } finally {
      setIsUpdatingBan(false);
    }
  }

  const saveStats = async () => {
    if (!editingUser) return;
    setIsSaving(true);
    try {
      const res = await adminFetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'stats',
          userId: editingUser.user_id,
          updates: statsForm
        })
      });
      const data = await res.json();
      if (res.ok) {
        toast({ title: "Stats Updated", description: `Updated stats for ${editingUser.display_name}` });
      } else {
        toast({ title: "Error", description: data.error, variant: "destructive" });
      }
    } catch (e) {
      toast({ title: "Error", description: "Save failed", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  }

  const togglePreference = async (key: string, value: any) => {
    // Optimistic update
    setPreferencesForm(prev => ({ ...prev, [key]: value }));

    try {
      await adminFetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'preference',
          userId: editingUser.user_id,
          updates: { [key]: value }
        })
      });
    } catch (e) {
      toast({ title: "Error", description: "Failed to sync preference", variant: "destructive" });
    }
  }

  const performDangerAction = async () => {
    if (!editingUser || !actionType) return;
    setIsProcessingAction(true);

    try {
      const res = await adminFetch(`/api/admin/users?userId=${editingUser.user_id}&action=${actionType}`, {
        method: 'DELETE'
      });
      const data = await res.json();

      if (res.ok) {
        toast({ title: "Done", description: data.message });
        if (actionType === 'delete') {
          const deletedId = editingUser.user_id;
          setEditingUser(null);
          setStatsForm({ gold: 0, experience: 0, level: 1 });
          setPreferencesForm({});
          setFoundUsers((prev) => prev.filter((u) => u.user_id !== deletedId));
          setTotalDirectoryCount((prev) => Math.max(0, prev - 1));
          fetchAnalytics();
        } else if (actionType === 'delete_data' || actionType === 'reset') {
          setStatsForm({ gold: 0, experience: 0, level: 1 });
          fetchAnalytics();
        }
      } else {
        toast({ title: "Error", description: data.error, variant: "destructive" });
      }
    } catch (e) {
      toast({ title: "Error", description: "Action failed", variant: "destructive" });
    } finally {
      setIsProcessingAction(false);
      setActionType(null);
    }
  }

  // --- QUESTS ---
  const createQuest = async () => {
    setIsCreatingQuest(true);
    try {
      const res = await adminFetch('/api/admin/quests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(questForm)
      });
      if (res.ok) {
        toast({ title: "Quest Created", description: `Created quest "${questForm.title}"` });
        setQuestForm({
          title: '',
          description: '',
          category: 'might',
          difficulty: 'medium',
          xp: 50,
          gold: 25,
          isGlobal: false
        });
      } else {
        const err = await res.json();
        toast({ title: "Error", description: err.error || "Failed", variant: "destructive" });
      }
    } catch (e) {
      toast({ title: "Error", description: "Network error", variant: "destructive" });
    } finally {
      setIsCreatingQuest(false);
    }
  }

  // --- REALM & INVENTORY ---
  const assignTile = async () => {
    if (!tileForm.userId || !tileForm.tileId) {
      toast({ title: "Validation Error", description: "Please select a user and tile ID", variant: "destructive" });
      return;
    }
    setIsAssigningTile(true);
    try {
      const res = await adminFetch('/api/admin/tile-assignment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tileForm)
      });
      if (res.ok) {
        toast({ title: "Tile Assigned", description: `Gave ${tileForm.tileId} to user` });
        fetchUserInventory(tileForm.userId); // Refresh inventory view
      } else {
        toast({ title: "Error", description: "Failed to assign", variant: "destructive" });
      }
    } catch (e) {
      toast({ title: "Error", description: "Network error", variant: "destructive" });
    } finally {
      setIsAssigningTile(false);
    }
  }

  const fetchUserInventory = async (userId: string) => {
    setIsLoadingInventory(true);
    try {
      const res = await adminFetch(`/api/admin/inventory?userId=${userId}`);
      const data = await res.json();
      if (res.ok) {
        setUserInventory(data.inventory || []);
      }
    } catch {
      toast({ title: "Error", description: "Failed to load inventory" });
    } finally {
      setIsLoadingInventory(false);
    }
  }

  const deleteInventoryItem = async (itemId: string) => {
    try {
      await adminFetch(`/api/admin/inventory?itemId=${itemId}`, { method: 'DELETE' });
      if (tileForm.userId) fetchUserInventory(tileForm.userId);
      toast({ title: "Item Removed" });
    } catch {
      toast({ title: "Error", description: "Failed to remove item" });
    }
  }

  // --- MAP SEEDS ---
  const createMapSeedSnapshot = async () => {
    setIsCreatingSeed(true);
    try {
      const maxUses =
        seedForm.usageMode === 'single'
          ? 1
          : seedForm.usageMode === 'custom'
            ? Math.max(1, seedForm.customMaxUses || 1)
            : null;

      const res = await adminFetch('/api/admin/map-seeds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          name: seedForm.name || 'Starter realm',
          customCode: seedForm.customCode.trim() || undefined,
          scope: seedForm.scope,
          maxUses,
          sourceUserId: seedForm.sourceUserId.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.seed) {
        toast({
          title: 'Map seed saved',
          description: `Code ${data.seed.code} (${data.seed.kingdomTileCount} kingdom · ${data.seed.realmTileCount} realm tiles).`,
        });
        setSeedForm((prev) => ({ ...prev, name: '', customCode: '' }));
        setSelectedSeedCode(data.seed.code);
        fetchMapSeeds();
      } else {
        toast({ title: 'Could not save seed', description: data.error || 'Failed', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Network error', description: 'Could not save seed', variant: 'destructive' });
    } finally {
      setIsCreatingSeed(false);
    }
  }

  const applySeedToTarget = async (targetUserId: string, code: string, scope: 'both' | 'kingdom' | 'realm') => {
    if (!targetUserId || !code) {
      toast({ title: 'Missing details', description: 'Select both a seed and a target player.', variant: 'destructive' });
      return;
    }
    setIsApplyingSeed(true);
    try {
      const res = await adminFetch('/api/admin/map-seeds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'apply',
          code,
          targetUserId,
          scope,
        }),
      });
      const data = await res.json();
      if (res.ok && data.result) {
        toast({
          title: 'Map seed applied',
          description: `Applied ${data.result.name} (${data.result.code}) to player.`,
        });
        fetchMapSeeds();
      } else {
        toast({ title: 'Apply failed', description: data.error || 'Could not apply seed', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Network error', description: 'Could not apply seed', variant: 'destructive' });
    } finally {
      setIsApplyingSeed(false);
    }
  }

  const deleteSavedSeed = async (code: string) => {
    try {
      const res = await adminFetch(`/api/admin/map-seeds?code=${encodeURIComponent(code)}`, { method: 'DELETE' });
      if (res.ok) {
        toast({ title: 'Seed removed', description: `Deleted ${code}.` });
        fetchMapSeeds();
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to delete seed', variant: 'destructive' });
    }
  }

  const copySeedCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast({ title: 'Code copied', description: `${code} copied. Players can redeem it in Settings → Gameplay.` });
    } catch {
      toast({ title: 'Seed code', description: code });
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="container mx-auto p-6 max-w-7xl">

        {/* Header */}
        <header className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-zinc-800 pb-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-1">Master admin</h1>
            <p className="text-sm text-zinc-400">Player counts, account security, economy, and game content.</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                fetchAnalytics();
                fetchPlayers(directoryPage, searchQuery);
              }}
              disabled={isLoadingAnalytics || isSearching}
            >
              <RefreshCw className={`w-4 h-4 ${isLoadingAnalytics || isSearching ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <div className="flex items-center gap-2.5 bg-zinc-900 px-4 py-2 rounded-full border border-zinc-800">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-medium text-zinc-300">{user?.primaryEmailAddress?.emailAddress}</span>
            </div>
          </div>
        </header>

        {/* Always-Visible Server & Player Health Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="bg-zinc-900/40 border-zinc-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-zinc-400 flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-400" /> Registered players
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">
                {analyticsData?.stats?.totalUsers?.toLocaleString() ?? (isLoadingAnalytics ? '…' : '0')}
              </div>
              <p className="text-xs text-zinc-400 mt-1">
                {analyticsData?.stats?.gameProfiles?.toLocaleString() ?? '0'} active game profiles
              </p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900/40 border-zinc-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-zinc-400 flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" /> Active players
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">
                {analyticsData?.stats?.activeLast24h?.toLocaleString() ?? (isLoadingAnalytics ? '…' : '0')}
              </div>
              <p className="text-xs text-zinc-400 mt-1">
                Last 24h · {analyticsData?.stats?.activeLast7d?.toLocaleString() ?? '0'} in last 7 days
              </p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900/40 border-zinc-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-zinc-400 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-400" /> Growth and security
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">
                +{analyticsData?.stats?.newLast7d?.toLocaleString() ?? (isLoadingAnalytics ? '…' : '0')}
              </div>
              <p className="text-xs text-zinc-400 mt-1">
                New in 7d · {analyticsData?.stats?.bannedUsers ?? 0} banned
              </p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900/40 border-zinc-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-zinc-400 flex items-center gap-2">
                <Coins className="w-4 h-4 text-amber-400" /> Realm activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">
                {analyticsData?.stats?.totalQuestsCompleted?.toLocaleString() ?? (isLoadingAnalytics ? '…' : '0')}
              </div>
              <p className="text-xs text-zinc-400 mt-1">
                Quests done · {analyticsData?.stats?.totalGold?.toLocaleString() ?? '0'}g total
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-8">

          {/* Navigation */}
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-6 h-auto p-1 bg-zinc-900 border border-zinc-800 rounded-lg gap-2">
            <TabsTrigger value="stats" className="h-12 data-[state=active]:bg-amber-600 data-[state=active]:text-white transition-all text-zinc-400 gap-2">
              <Users className="w-4 h-4" /> Players
            </TabsTrigger>
            <TabsTrigger value="economy" className="h-12 data-[state=active]:bg-amber-600 data-[state=active]:text-white transition-all text-zinc-400 gap-2" onClick={fetchAnalytics}>
              <TrendingUp className="w-4 h-4" /> Economy
            </TabsTrigger>
            <TabsTrigger value="quests" className="h-12 data-[state=active]:bg-amber-600 data-[state=active]:text-white transition-all text-zinc-400 gap-2">
              <ScrollText className="w-4 h-4" /> Quests
            </TabsTrigger>
            <TabsTrigger value="realm" className="h-12 data-[state=active]:bg-amber-600 data-[state=active]:text-white transition-all text-zinc-400 gap-2">
              <Map className="w-4 h-4" /> Maps & seeds
            </TabsTrigger>
            <TabsTrigger value="faq" className="h-12 data-[state=active]:bg-amber-600 data-[state=active]:text-white transition-all text-zinc-400 gap-2">
              <HelpCircle className="w-4 h-4" /> FAQ
              {openFaqQuestionsCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-zinc-950 font-mono text-[10px] font-bold">
                  {openFaqQuestionsCount}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="export" className="h-12 data-[state=active]:bg-amber-600 data-[state=active]:text-white transition-all text-zinc-400 gap-2">
              <Database className="w-4 h-4" /> Database
            </TabsTrigger>
          </TabsList>

          {/* STATS / PLAYERS TAB */}
          <TabsContent value="stats" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Directory & Search Panel */}
              <Card className="bg-zinc-900/30 border-zinc-800 shadow-xl h-fit">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <Users className="w-5 h-5 text-amber-500" /> Player directory
                    </CardTitle>
                    <span className="text-xs font-mono text-zinc-400">
                      {totalDirectoryCount.toLocaleString()} total
                    </span>
                  </div>
                  <CardDescription>Browse all accounts or filter by name or email.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Search name or email..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearchUsers()}
                      className="bg-zinc-950 border-zinc-700 focus:border-amber-500"
                    />
                    {searchQuery && (
                      <Button variant="ghost" size="icon" onClick={handleClearSearch} aria-label="Clear search">
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                    <Button variant="secondary" onClick={handleSearchUsers} disabled={isSearching} aria-label="Search players">
                      {isSearching ? <Loader2 className="animate-spin w-4 h-4" /> : <Search className="w-4 h-4" />}
                    </Button>
                  </div>

                  <div className="border border-zinc-800 rounded-md bg-zinc-950 min-h-[320px] max-h-[520px] overflow-y-auto p-2 space-y-2">
                    {isSearching && foundUsers.length === 0 ? (
                      <div className="flex items-center justify-center h-40">
                        <Loader2 className="animate-spin w-6 h-6 text-amber-500" />
                      </div>
                    ) : foundUsers.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-40 text-zinc-400 gap-2">
                        <User className="w-8 h-8 opacity-30" />
                        <span className="text-sm">No players matched.</span>
                      </div>
                    ) : (
                      foundUsers.map(u => (
                        <button
                          key={u.user_id}
                          type="button"
                          className={`w-full text-left p-3 rounded-lg border transition-all flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${editingUser?.user_id === u.user_id ? 'bg-amber-500/10 border-amber-500/60' : 'bg-zinc-900 border-zinc-800 hover:bg-zinc-800/80'}`}
                          onClick={() => selectUser(u)}
                        >
                          <div className="w-9 h-9 shrink-0 rounded-full bg-zinc-800 flex items-center justify-center text-amber-400 font-bold border border-zinc-700">
                            {u.display_name?.[0]?.toUpperCase() || '?'}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-medium text-sm text-zinc-100 truncate">{u.display_name || "Unknown"}</p>
                              {u.banned ? (
                                <span className="text-xs px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-700/60 shrink-0">
                                  Banned
                                </span>
                              ) : (
                                <span className="text-xs text-zinc-400 shrink-0">Lvl {u.level || 1}</span>
                              )}
                            </div>
                            <p className="text-xs text-zinc-400 truncate">{u.email || u.user_id}</p>
                            <p className="text-xs text-zinc-500 mt-0.5">
                              Seen {formatRelativeTime(u.last_active_at)}
                            </p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>

                  {totalDirectoryCount > PAGE_SIZE && (
                    <div className="flex items-center justify-between pt-1">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={directoryPage === 0 || isSearching}
                        onClick={() => fetchPlayers(directoryPage - 1, searchQuery)}
                      >
                        <ChevronLeft className="w-4 h-4" /> Prev
                      </Button>
                      <span className="text-xs text-zinc-400">
                        Page {directoryPage + 1} of {Math.max(1, Math.ceil(totalDirectoryCount / PAGE_SIZE))}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={(directoryPage + 1) * PAGE_SIZE >= totalDirectoryCount || isSearching}
                        onClick={() => fetchPlayers(directoryPage + 1, searchQuery)}
                      >
                        Next <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Editor Panel */}
              <Card className="lg:col-span-2 bg-zinc-900/30 border-zinc-800 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-xl flex items-center gap-2"><User className="w-5 h-5 text-amber-500" /> Player editor</CardTitle>
                  <CardDescription>Inspect account activity, adjust stats, or ban and delete accounts.</CardDescription>
                </CardHeader>
                <CardContent>
                  {editingUser ? (
                    <div className="space-y-8">
                      {/* User Badge */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-950 p-5 rounded-xl border border-zinc-800">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-14 h-14 shrink-0 bg-gradient-to-br from-amber-600 to-amber-800 rounded-2xl flex items-center justify-center text-2xl font-bold text-white shadow-lg">
                            {editingUser.display_name?.[0]?.toUpperCase() || <User />}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-xl font-bold text-white truncate">{editingUser.display_name}</h3>
                              {editingUser.banned ? (
                                <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-red-950 text-red-200 border border-red-700/70">
                                  <Ban className="w-3 h-3" /> Banned
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-emerald-950 text-emerald-200 border border-emerald-700/60">
                                  <CheckCircle2 className="w-3 h-3" /> Active
                                </span>
                              )}
                            </div>
                            {editingUser.email && (
                              <p className="text-xs text-zinc-300 truncate mt-0.5">{editingUser.email}</p>
                            )}
                            <p className="text-xs text-zinc-500 font-mono truncate mt-0.5">{editingUser.user_id}</p>
                            <p className="text-xs text-zinc-400 mt-1.5">
                              Joined {formatShortDate(editingUser.created_at)} · Last active {formatRelativeTime(editingUser.last_active_at)}
                            </p>
                          </div>
                        </div>

                        {!editingUser.is_self && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant={editingUser.banned ? 'outline' : 'destructive'}
                                disabled={isUpdatingBan}
                                className="shrink-0"
                              >
                                {isUpdatingBan ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Ban className="w-4 h-4" />
                                )}
                                {editingUser.banned ? 'Unban' : 'Ban'}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="bg-zinc-900 border-zinc-800 text-white">
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  {editingUser.banned ? 'Unban this account?' : 'Ban this account?'}
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  {editingUser.banned
                                    ? `${editingUser.display_name} will be able to sign in again.`
                                    : `${editingUser.display_name} will be signed out immediately and blocked from logging in via Clerk.`}
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="bg-zinc-800 border-zinc-700 hover:bg-zinc-700 text-white">Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-red-600 hover:bg-red-700 text-white border-0"
                                  onClick={toggleBanUser}
                                >
                                  {editingUser.banned ? 'Unban' : 'Ban'}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>

                      {/* Stats Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label className="text-zinc-400">Gold Coins</Label>
                          <div className="relative">
                            <div className="absolute left-3 top-2.5 text-amber-500 font-bold">G</div>
                            <Input
                              type="number"
                              value={statsForm.gold}
                              onChange={(e) => setStatsForm(prev => ({ ...prev, gold: parseInt(e.target.value) || 0 }))}
                              className="pl-8 bg-zinc-950 border-zinc-700 text-lg"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-zinc-400">Experience Points (XP)</Label>
                          <div className="relative">
                            <span className="absolute left-3 top-2.5 text-blue-500 font-bold">XP</span>
                            <Input
                              type="number"
                              value={statsForm.experience}
                              onChange={(e) => setStatsForm(prev => ({ ...prev, experience: parseInt(e.target.value) || 0 }))}
                              className="pl-10 bg-zinc-950 border-zinc-700 text-lg"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-zinc-400">Character Level</Label>
                          <Input
                            type="number"
                            value={statsForm.level}
                            onChange={(e) => setStatsForm(prev => ({ ...prev, level: parseInt(e.target.value) || 1 }))}
                            className="bg-zinc-950 border-zinc-700 text-lg"
                          />
                        </div>
                      </div>

                      {/* Settings/Preferences Toggles */}
                      <div className="space-y-4 pt-4 border-t border-zinc-800">
                        <h4 className="text-lg font-bold flex items-center gap-2"><Settings2 className="w-5 h-5 text-zinc-400" /> Player Settings</h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex items-center justify-between p-4 bg-zinc-950 rounded-lg border border-zinc-800">
                            <div className="flex items-center gap-3">
                              <Leaf className="w-5 h-5 text-green-500" />
                              <Label>Zen Mode</Label>
                            </div>
                            <Switch
                              checked={preferencesForm['zenMode'] || false}
                              onCheckedChange={(val) => togglePreference('zenMode', val)}
                            />
                          </div>

                          <div className="flex items-center justify-between p-4 bg-zinc-950 rounded-lg border border-zinc-800">
                            <div className="flex items-center gap-3">
                              <Volume2 className="w-5 h-5 text-purple-500" />
                              <Label>Sound Effects</Label>
                            </div>
                            <Switch
                              checked={preferencesForm['soundEnabled'] !== false}
                              onCheckedChange={(val) => togglePreference('soundEnabled', val)}
                            />
                          </div>
                          <div className="flex items-center justify-between p-4 bg-zinc-950 rounded-lg border border-zinc-800">
                            <div className="flex items-center gap-3">
                              <Moon className="w-5 h-5 text-blue-500" />
                              <Label>Day/Night Cycle</Label>
                            </div>
                            <Switch
                              checked={preferencesForm['dayNightEnabled'] !== false}
                              onCheckedChange={(val) => togglePreference('dayNightEnabled', val)}
                            />
                          </div>
                          <div className="flex items-center justify-between p-4 bg-zinc-950 rounded-lg border border-zinc-800">
                            <div className="flex items-center gap-3">
                              <Zap className="w-5 h-5 text-amber-500" />
                              <Label>High Quality Anim</Label>
                            </div>
                            <Switch
                              checked={preferencesForm['animationQuality'] !== 'low'}
                              onCheckedChange={(val) => togglePreference('animationQuality', val ? 'high' : 'low')}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Quick Map Seed Gift */}
                      {mapSeeds.length > 0 && (
                        <div className="space-y-3 pt-4 border-t border-zinc-800">
                          <h4 className="text-lg font-bold flex items-center gap-2 text-amber-300">
                            <Map className="w-5 h-5 text-amber-400" /> Gift map seed
                          </h4>
                          <div className="flex flex-col sm:flex-row gap-3">
                            <Select value={selectedSeedCode} onValueChange={setSelectedSeedCode}>
                              <SelectTrigger className="bg-zinc-950 border-zinc-700 flex-1">
                                <SelectValue placeholder="Choose saved seed..." />
                              </SelectTrigger>
                              <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-200">
                                {mapSeeds.map((s) => (
                                  <SelectItem key={s.code} value={s.code}>
                                    {s.name} ({s.code})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Select value={applySeedScope} onValueChange={(v) => setApplySeedScope(v as any)}>
                              <SelectTrigger className="bg-zinc-950 border-zinc-700 sm:w-40">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-200">
                                <SelectItem value="both">Both maps</SelectItem>
                                <SelectItem value="kingdom">Kingdom only</SelectItem>
                                <SelectItem value="realm">Realm only</SelectItem>
                              </SelectContent>
                            </Select>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="secondary" disabled={!selectedSeedCode || isApplyingSeed} className="shrink-0">
                                  {isApplyingSeed ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                  Apply
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent className="bg-zinc-900 border-zinc-800 text-white">
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Apply map seed to {editingUser.display_name}?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This copies seed <span className="font-mono text-amber-300">{selectedSeedCode}</span> ({applySeedScope}) onto their account. Their gold, XP, and quests stay untouched.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel className="bg-zinc-800 border-zinc-700 hover:bg-zinc-700 text-white">Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => applySeedToTarget(editingUser.user_id, selectedSeedCode, applySeedScope)}>
                                    Apply
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      )}

                      {/* Danger Zone */}
                      <div className="space-y-4 pt-4 border-t border-zinc-800">
                        <h4 className="text-lg font-bold flex items-center gap-2 text-red-400"><AlertTriangle className="w-5 h-5" /> Security and danger zone</h4>
                        <div className="flex gap-3 flex-wrap">
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" className="border-red-900/50 bg-red-950/20 text-red-300 hover:bg-red-950 hover:text-red-200" onClick={() => setActionType('reset')}>
                                <RefreshCw className="w-4 h-4" /> Reset stats
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="bg-zinc-900 border-zinc-800 text-white">
                              <AlertDialogHeader>
                                <AlertDialogTitle>Reset player stats?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This resets level, gold, XP, and tile inventory. This cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="bg-zinc-800 border-zinc-700 hover:bg-zinc-700 text-white">Cancel</AlertDialogCancel>
                                <AlertDialogAction className="bg-red-600 hover:bg-red-700 text-white border-0" onClick={performDangerAction}>Reset</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" className="border-red-900/50 bg-red-950/20 text-red-300 hover:bg-red-950 hover:text-red-200" onClick={() => setActionType('reset_map')}>
                                <Map className="w-4 h-4" /> Reset map
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="bg-zinc-900 border-zinc-800 text-white">
                              <AlertDialogHeader>
                                <AlertDialogTitle>Reset realm map?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This wipes the player&apos;s map exploration and placed tiles.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="bg-zinc-800 border-zinc-700 hover:bg-zinc-700 text-white">Cancel</AlertDialogCancel>
                                <AlertDialogAction className="bg-red-600 hover:bg-red-700 text-white border-0" onClick={performDangerAction}>Reset</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" className="border-red-900/50 bg-red-950/20 text-red-300 hover:bg-red-950 hover:text-red-200" onClick={() => setActionType('reset_kingdom')}>
                                <Crown className="w-4 h-4" /> Reset kingdom
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="bg-zinc-900 border-zinc-800 text-white">
                              <AlertDialogHeader>
                                <AlertDialogTitle>Reset kingdom stats?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This resets kingdom expansion levels to 0.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="bg-zinc-800 border-zinc-700 hover:bg-zinc-700 text-white">Cancel</AlertDialogCancel>
                                <AlertDialogAction className="bg-red-600 hover:bg-red-700 text-white border-0" onClick={performDangerAction}>Reset</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" className="border-red-900/60 bg-red-950/30 text-red-200 hover:bg-red-950" onClick={() => setActionType('delete_data')}>
                                <Trash2 className="w-4 h-4" /> Wipe data
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="bg-zinc-900 border-zinc-800 text-white">
                              <AlertDialogHeader>
                                <AlertDialogTitle>Wipe game data only?</AlertDialogTitle>
                                <AlertDialogDescription className="text-zinc-300">
                                  Clears all Supabase game tables for this player, while keeping their Clerk login intact so they can start fresh.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="bg-zinc-800 border-zinc-700 hover:bg-zinc-700 text-white">Cancel</AlertDialogCancel>
                                <AlertDialogAction className="bg-red-700 hover:bg-red-800 text-white border-0" onClick={performDangerAction}>Wipe data</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>

                          {!editingUser.is_self && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="destructive" disabled={isProcessingAction} onClick={() => setActionType('delete')}>
                                  <Trash2 className="w-4 h-4" /> Delete account
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent className="bg-zinc-900 border-zinc-800 text-white">
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Permanently delete account?</AlertDialogTitle>
                                  <AlertDialogDescription className="text-red-200">
                                    This permanently deletes {editingUser.display_name}&apos;s Clerk login AND all Supabase game data. They will be locked out immediately and cannot recover the account.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel className="bg-zinc-800 border-zinc-700 hover:bg-zinc-700 text-white">Cancel</AlertDialogCancel>
                                  <AlertDialogAction className="bg-red-900 hover:bg-red-800 text-white border border-red-700" onClick={performDangerAction}>Delete account</AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </div>
                      </div>

                      <div className="flex justify-end pt-4 border-t border-zinc-800">
                        <Button onClick={saveStats} disabled={isSaving} size="lg">
                          {isSaving ? <Loader2 className="animate-spin w-4 h-4" /> : <Save className="w-4 h-4" />}
                          Save
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-[400px] text-zinc-400 border-2 border-dashed border-zinc-800 rounded-xl bg-zinc-950/30">
                      <User className="w-16 h-16 mb-4 opacity-15" />
                      <p className="text-base">Select a player from the directory to inspect or manage.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ECONOMY TAB */}
          <TabsContent value="economy" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="bg-zinc-900/30 border-zinc-800">
                  <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-zinc-400">Total Players</CardTitle></CardHeader>
                  <CardContent><div className="text-3xl font-bold flex items-center gap-2 text-white"><User className="w-5 h-5" /> {analyticsData?.stats?.totalUsers || '-'}</div></CardContent>
                </Card>
                <Card className="bg-zinc-900/30 border-zinc-800">
                  <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-amber-500">Gold Circulation</CardTitle></CardHeader>
                  <CardContent><div className="text-3xl font-bold flex items-center gap-2 text-white"><Coins className="w-5 h-5 text-amber-500" /> {analyticsData?.stats?.totalGold?.toLocaleString() || '-'}</div></CardContent>
                </Card>
                <Card className="bg-zinc-900/30 border-zinc-800">
                  <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-blue-500">Avg Level</CardTitle></CardHeader>
                  <CardContent><div className="text-3xl font-bold text-white">{analyticsData?.stats?.averageLevel || '-'}</div></CardContent>
                </Card>
                <Card className="bg-zinc-900/30 border-zinc-800">
                  <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-green-500">Quests Completed</CardTitle></CardHeader>
                  <CardContent><div className="text-3xl font-bold text-white">{analyticsData?.stats?.totalQuestsCompleted || '-'}</div></CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-zinc-900/30 border-zinc-800">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Megaphone className="w-5 h-5 text-purple-500" /> System Announcements</CardTitle>
                    <CardDescription>Broadcast messages to all active players.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Textarea
                      placeholder="Message to broadcast..."
                      value={announcementForm.message}
                      onChange={e => setAnnouncementForm(p => ({ ...p, message: e.target.value }))}
                      className="bg-zinc-950 border-zinc-700"
                    />
                    <div className="flex justify-end">
                      <Button onClick={postAnnouncement} disabled={isPostingAnnouncement}>
                        {isPostingAnnouncement ? <Loader2 className="animate-spin mr-2" /> : "Broadcast"}
                      </Button>
                    </div>

                    <div className="space-y-2 mt-4">
                      <h4 className="text-sm font-bold text-zinc-400">Active Announcements</h4>
                      {analyticsData?.announcements?.map((a: any) => (
                        <div key={a.id} className="flex justify-between items-center p-3 bg-zinc-950 rounded border border-zinc-800">
                          <p className="text-sm">{a.message}</p>
                          <Button variant="ghost" size="sm" onClick={() => deleteAnnouncement(a.id)} className="text-red-500 hover:text-red-400"><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      ))}
                      {(!analyticsData?.announcements || analyticsData.announcements.length === 0) && (
                        <p className="text-sm text-zinc-600">No active announcements.</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* QUESTS TAB */}
          <TabsContent value="quests" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Card className="bg-zinc-900/30 border-zinc-800 shadow-xl max-w-4xl mx-auto">
              <CardHeader className="border-b border-zinc-800 pb-6 mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-500/10 rounded-lg"><ScrollText className="w-6 h-6 text-amber-500" /></div>
                  <div>
                    <CardTitle className="text-2xl">Quest Creator</CardTitle>
                    <CardDescription className="text-base">Design new global quests for all adventurers.</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Left Column */}
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <Label className="text-base font-medium">Quest Title</Label>
                      <Input
                        value={questForm.title}
                        onChange={e => setQuestForm(p => ({ ...p, title: e.target.value }))}
                        placeholder="e.g. Slay the Dragon"
                        className="h-12 bg-zinc-950 border-zinc-700"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-base font-medium">Category</Label>
                      <Select value={questForm.category} onValueChange={(val) => setQuestForm(p => ({ ...p, category: val }))}>
                        <SelectTrigger className="h-12 bg-zinc-950 border-zinc-700">
                          <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-200">
                          <SelectItem value="might"><div className="flex items-center gap-2"><Sword className="w-4 h-4 text-red-500" /> Might</div></SelectItem>
                          <SelectItem value="knowledge"><div className="flex items-center gap-2"><BookOpen className="w-4 h-4 text-blue-500" /> Knowledge</div></SelectItem>
                          <SelectItem value="honor"><div className="flex items-center gap-2"><Crown className="w-4 h-4 text-amber-500" /> Honor</div></SelectItem>
                          <SelectItem value="castle"><div className="flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-zinc-500" /> Castle</div></SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-base font-medium text-blue-400">XP Reward</Label>
                        <Input type="number" value={questForm.xp} onChange={e => setQuestForm(p => ({ ...p, xp: parseInt(e.target.value) }))} className="bg-zinc-950 border-zinc-700 font-mono" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-base font-medium text-amber-400">Gold Reward</Label>
                        <Input type="number" value={questForm.gold} onChange={e => setQuestForm(p => ({ ...p, gold: parseInt(e.target.value) }))} className="bg-zinc-950 border-zinc-700 font-mono" />
                      </div>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-6">
                    <div className="space-y-2 h-full flex flex-col">
                      <Label className="text-base font-medium">Description</Label>
                      <div className="flex items-center space-x-2 pt-2 pb-2">
                        <Switch
                          checked={questForm.isGlobal}
                          onCheckedChange={(checked) => setQuestForm(prev => ({ ...prev, isGlobal: checked }))}
                        />
                        <Label>Global Quest (Auto-assign to all players)</Label>
                      </div>
                      <Textarea
                        value={questForm.description}
                        onChange={e => setQuestForm(p => ({ ...p, description: e.target.value }))}
                        placeholder="Describe the task in detail..."
                        className="flex-1 min-h-[120px] bg-zinc-950 border-zinc-700 resize-none p-4 mt-2"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-zinc-950 p-6 flex justify-end border-t border-zinc-800">
                <Button onClick={createQuest} disabled={isCreatingQuest} size="lg" className="bg-amber-600 hover:bg-amber-500 text-white font-bold w-full md:w-auto px-10">
                  {isCreatingQuest ? <Loader2 className="animate-spin mr-2" /> : <PlusCircle className="w-5 h-5" />}
                  Create Quest
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* REALM & MAP SEEDS TAB */}
          <TabsContent value="realm" className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Map Seeds & Blueprints */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Snapshot / Create Seed */}
              <Card className="bg-zinc-900/30 border-zinc-800 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-2xl flex items-center gap-3">
                    <Map className="w-6 h-6 text-amber-400" /> Save map seed
                  </CardTitle>
                  <CardDescription>
                    Snapshot your current Kingdom and Realm layouts into a shareable headstart code. Timers reset fresh for recipients.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Seed name</Label>
                    <Input
                      placeholder="e.g. Starter kingdom & realm"
                      value={seedForm.name}
                      onChange={(e) => setSeedForm((p) => ({ ...p, name: e.target.value }))}
                      className="bg-zinc-950 border-zinc-700"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Custom code (optional)</Label>
                      <Input
                        placeholder="Auto e.g. VAL-8K3P2Q"
                        value={seedForm.customCode}
                        onChange={(e) => setSeedForm((p) => ({ ...p, customCode: e.target.value.toUpperCase() }))}
                        className="bg-zinc-950 border-zinc-700 font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Maps included</Label>
                      <Select
                        value={seedForm.scope}
                        onValueChange={(v) => setSeedForm((p) => ({ ...p, scope: v as any }))}
                      >
                        <SelectTrigger className="bg-zinc-950 border-zinc-700">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-200">
                          <SelectItem value="both">Both (Kingdom + Realm)</SelectItem>
                          <SelectItem value="kingdom">Kingdom only</SelectItem>
                          <SelectItem value="realm">Realm only</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Redemption limit</Label>
                      <Select
                        value={seedForm.usageMode}
                        onValueChange={(v) => setSeedForm((p) => ({ ...p, usageMode: v as any }))}
                      >
                        <SelectTrigger className="bg-zinc-950 border-zinc-700">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-200">
                          <SelectItem value="multi">Multi-use (unlimited)</SelectItem>
                          <SelectItem value="single">Single-use (1 player)</SelectItem>
                          <SelectItem value="custom">Custom limit</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {seedForm.usageMode === 'custom' && (
                      <div className="space-y-2">
                        <Label>Max redemptions</Label>
                        <Input
                          type="number"
                          min={1}
                          value={seedForm.customMaxUses}
                          onChange={(e) => setSeedForm((p) => ({ ...p, customMaxUses: parseInt(e.target.value, 10) || 1 }))}
                          className="bg-zinc-950 border-zinc-700"
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="pt-4 border-t border-zinc-800">
                  <Button onClick={createMapSeedSnapshot} disabled={isCreatingSeed} className="w-full">
                    {isCreatingSeed ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save seed
                  </Button>
                </CardFooter>
              </Card>

              {/* Saved Seeds Library */}
              <Card className="bg-zinc-900/30 border-zinc-800 shadow-xl">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <ScrollText className="w-5 h-5 text-amber-400" /> Saved seeds
                    </CardTitle>
                    <Button variant="ghost" size="sm" onClick={fetchMapSeeds} disabled={isLoadingSeeds}>
                      <RefreshCw className={`w-4 h-4 ${isLoadingSeeds ? 'animate-spin' : ''}`} />
                    </Button>
                  </div>
                  <CardDescription>
                    Share a code for players to redeem in Settings → Gameplay, or apply it directly from a player&apos;s profile.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoadingSeeds && mapSeeds.length === 0 ? (
                    <div className="flex justify-center p-8">
                      <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
                    </div>
                  ) : mapSeeds.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-44 text-zinc-400 border-2 border-dashed border-zinc-800 rounded-lg p-4 text-center">
                      <Map className="w-8 h-8 opacity-25 mb-2" />
                      <p className="text-sm">No saved seeds yet. Save your current maps on the left to generate a code.</p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                      {mapSeeds.map((seed) => (
                        <div
                          key={seed.code}
                          className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-semibold text-sm text-white truncate">{seed.name}</p>
                              <span className="font-mono text-xs px-2 py-0.5 rounded bg-amber-950/60 text-amber-200 border border-amber-500/30">
                                {seed.code}
                              </span>
                            </div>
                            <p className="text-xs text-zinc-400 mt-1">
                              Kingdom: {seed.kingdomTileCount} tiles · Realm: {seed.realmTileCount} tiles · Uses: {seed.useCount} / {seed.maxUses ?? '∞'}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Button variant="outline" size="sm" onClick={() => copySeedCode(seed.code)}>
                              <Copy className="w-3.5 h-3.5" /> Copy
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteSavedSeed(seed.code)}
                              aria-label={`Delete seed ${seed.code}`}
                              className="text-red-400 hover:text-red-300 hover:bg-red-950/40"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Tile Assigner */}
              <Card className="bg-zinc-900/30 border-zinc-800 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-2xl flex items-center gap-3"><Map className="w-6 h-6 text-green-500" /> Tile Assigner</CardTitle>
                  <CardDescription>Grant special tiles directly to a player&apos;s inventory.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="p-4 bg-blue-900/10 border border-blue-500/20 rounded-lg flex items-start gap-3">
                    <div className="mt-1"><ShieldAlert className="w-5 h-5 text-blue-400" /></div>
                    <p className="text-sm text-blue-200">
                      <strong>Admin Tip:</strong> Ensure you have the correct User ID. You can also paste it here.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-base">Target User ID</Label>
                    <div className="flex gap-2">
                      <Input value={tileForm.userId} onChange={e => setTileForm(p => ({ ...p, userId: e.target.value }))} placeholder="Paste User ID here..." className="bg-zinc-950 border-zinc-700 font-mono" />
                      <Button variant="secondary" onClick={() => fetchUserInventory(tileForm.userId)}><Search className="w-4 h-4" /></Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-base">Tile Type</Label>
                    <Select value={tileForm.tileId} onValueChange={(val) => setTileForm(p => ({ ...p, tileId: val }))}>
                      <SelectTrigger className="h-12 bg-zinc-950 border-zinc-700">
                        <SelectValue placeholder="Select a Tile..." />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-200">
                        <SelectItem value="grass-1"><div className="flex items-center gap-2"><Trees className="w-4 h-4 text-green-500" /> Grass Tile</div></SelectItem>
                        <SelectItem value="forest-1"><div className="flex items-center gap-2"><Trees className="w-4 h-4 text-emerald-700" /> Forest Tile</div></SelectItem>
                        <SelectItem value="water-1"><div className="flex items-center gap-2"><Waves className="w-4 h-4 text-blue-500" /> Water Tile</div></SelectItem>
                        <SelectItem value="mountain-1"><div className="flex items-center gap-2"><Mountain className="w-4 h-4 text-zinc-500" /> Mountain Tile</div></SelectItem>
                        <SelectItem value="zen-garden-1"><div className="flex items-center gap-2"><Flower2 className="w-4 h-4 text-pink-500" /> Zen Garden (Rare)</div></SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
                <CardFooter className="pt-6 border-t border-zinc-800">
                  <Button onClick={assignTile} disabled={isAssigningTile} size="lg" className="w-full bg-green-600 hover:bg-green-500 text-white font-bold">
                    {isAssigningTile ? <Loader2 className="animate-spin mr-2" /> : "Grant Tile to Player"}
                  </Button>
                </CardFooter>
              </Card>

              {/* Inventory Viewer */}
              <Card className="bg-zinc-900/30 border-zinc-800 shadow-xl h-fit">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Package className="w-5 h-5 text-amber-500" /> Player Inventory</CardTitle>
                  <CardDescription>View and manage {tileForm.userId ? 'selected user' : 'user'} items.</CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoadingInventory ? (
                    <div className="flex justify-center p-8"><Loader2 className="animate-spin w-8 h-8 text-amber-500" /></div>
                  ) : userInventory.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto p-1">
                      {userInventory.map((item: any) => (
                        <div key={item.id} className="p-3 bg-zinc-950 border border-zinc-800 rounded flex justify-between items-center group hover:border-zinc-600 transition-colors">
                          <div>
                            <p className="font-bold text-sm text-zinc-200">{item.tile_type}</p>
                            <p className="text-xs text-zinc-500 font-mono truncate w-24">{item.id}</p>
                          </div>
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-red-900 hover:text-red-500 hover:bg-red-950" onClick={() => deleteInventoryItem(item.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-40 text-muted-foreground border-2 border-dashed border-zinc-800 rounded-lg">
                      <Package className="w-8 h-8 opacity-20 mb-2" />
                      <p className="text-sm">{tileForm.userId ? 'Inventory empty.' : 'Select a user to view items.'}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* FAQ & PLAYER QUESTIONS TAB */}
          <TabsContent value="faq" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <AdminFaqManagerTab
              adminFetch={adminFetch}
              onOpenCountChange={setOpenFaqQuestionsCount}
            />
          </TabsContent>

          {/* SEEDING TAB */}
          <TabsContent value="export" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Card className="bg-zinc-900/30 border-zinc-800 shadow-xl max-w-3xl mx-auto">
              <CardHeader>
                <CardTitle className="flex items-center gap-3"><Database className="w-6 h-6 text-purple-500" /> System Maintenance</CardTitle>
                <CardDescription>Database utilities and seeding operations.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">

                <div className="grid grid-cols-1 gap-6">
                  <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-700 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-amber-500/50 transition-colors group">
                    <div className="space-y-1">
                      <h4 className="text-lg font-bold text-white group-hover:text-amber-500 transition-colors">Seed Challenges</h4>
                      <p className="text-zinc-400 text-sm max-w-md">Populates the global challenge database with the default set of workout and mindset challenges. Safe to run multiple times (upsert).</p>
                    </div>
                    <Button
                      size="lg"
                      variant="outline"
                      onClick={seedChallenges}
                      disabled={seedingChallenges}
                    >
                      {seedingChallenges ? <Loader2 className="animate-spin w-4 h-4" /> : <Sprout className="w-4 h-4 text-emerald-400" />}
                      {seedingChallenges ? "Seeding..." : "Seed challenges"}
                    </Button>
                  </div>
                </div>

              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}