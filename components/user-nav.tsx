'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useUser } from '@clerk/nextjs';
import {
  Database,
  HelpCircle,
  Keyboard,
  LogOut,
  Palette,
  Settings,
  Shield,
  ShieldAlert,
  User,
  Vault,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { KeyboardShortcutsHelp } from '@/components/keyboard-shortcuts';
import { useAudioContext } from '@/components/audio-provider';
import { soundManager } from '@/lib/sound-manager';
import { logout } from '@/app/actions/auth';
import { HeroStatusHud, useHeroHudData } from '@/components/hero-status-hud';

export function UserNav() {
  const { user } = useUser();
  const [isClient, setIsClient] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { settings, setSettings, toggleMusic } = useAudioContext();
  const hud = useHeroHudData(isOpen);

  const isAdmin =
    (user?.publicMetadata as Record<string, unknown> | undefined)?.['role'] === 'admin' ||
    user?.primaryEmailAddress?.emailAddress?.toLowerCase() === 'jillesblokker@gmail.com';

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient || !user) {
    return null;
  }

  const displayName =
    (user?.unsafeMetadata?.['user_name'] as string) ||
    user?.username ||
    user?.emailAddresses?.[0]?.emailAddress ||
    'Hero';
  const avatarInitial = displayName.charAt(0).toUpperCase() || 'H';
  const audioOn = Boolean(settings.musicEnabled || settings.sfxEnabled);

  const handleToggleAudio = () => {
    const nextState = !audioOn;
    toggleMusic();
    setSettings((prev: any) => ({
      ...prev,
      musicEnabled: nextState,
      sfxEnabled: nextState,
    }));
    localStorage.setItem('medieval-sounds-enabled', String(nextState));
    soundManager.setEnabled(nextState);
    window.dispatchEvent(new CustomEvent('sound-settings-changed', { detail: { enabled: nextState } }));
  };

  return (
    <div className="relative z-50">
      <DropdownMenu
        open={isOpen}
        onOpenChange={(open) => {
          if (open) (window as any).__userNavLastOpen = Date.now();
          setIsOpen(open);
        }}
      >
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            aria-label="Open hero menu"
            className="relative h-10 w-10 md:h-9 md:w-9 rounded-full touch-manipulation min-h-[44px] hover:bg-amber-500/10 focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <Avatar className="h-9 w-9 border border-amber-500/40 overflow-hidden">
              {user?.imageUrl ? (
                <AvatarImage
                  src={user.imageUrl}
                  alt={displayName}
                  style={{ objectFit: 'cover', objectPosition: 'center' }}
                />
              ) : (
                <AvatarFallback
                  style={{
                    backgroundColor: (user?.unsafeMetadata?.['avatar_bg_color'] as string) || '#1f2937',
                    color: (user?.unsafeMetadata?.['avatar_text_color'] as string) || '#ffffff',
                  }}
                >
                  {avatarInitial}
                </AvatarFallback>
              )}
            </Avatar>
            {hud.buffs.length > 0 && (
              <span
                aria-label={`${hud.buffs.length} active buffs`}
                className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-zinc-950 shadow-[0_0_8px_rgba(245,158,11,0.85)]"
              />
            )}
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          className="w-80 max-h-[85vh] z-[100] bg-zinc-950 text-zinc-100 border border-amber-500/35 shadow-[0_20px_50px_rgba(0,0,0,0.9)] p-2 overflow-y-auto"
          align="end"
          sideOffset={8}
          onInteractOutside={(e) => {
            const now = Date.now();
            const lastOpenTime = (window as any).__userNavLastOpen || 0;
            if (now - lastOpenTime < 100) {
              e.preventDefault();
            }
          }}
        >
          {/* On-Demand Hero HUD + Swipeable Active Buffs Carousel */}
          <HeroStatusHud hud={hud} onNavigate={() => setIsOpen(false)} />

          <DropdownMenuSeparator className="bg-amber-800/20 my-2" />

          {/* Group 1: Hero & Vault */}
          <DropdownMenuGroup className="space-y-0.5">
            <Link href="/character" onClick={() => setIsOpen(false)}>
              <DropdownMenuItem className="cursor-pointer rounded-lg hover:bg-amber-500/10 focus:bg-amber-500/10 min-h-[40px] flex items-center gap-3 px-3">
                <Shield className="h-4 w-4 text-amber-400 shrink-0" />
                <span className="text-sm font-medium text-zinc-100">Character</span>
              </DropdownMenuItem>
            </Link>
            <Link href="/inventory" onClick={() => setIsOpen(false)}>
              <DropdownMenuItem className="cursor-pointer rounded-lg hover:bg-amber-500/10 focus:bg-amber-500/10 min-h-[40px] flex items-center gap-3 px-3">
                <Vault className="h-4 w-4 text-amber-400 shrink-0" />
                <span className="text-sm font-medium text-zinc-100">Royal vault</span>
              </DropdownMenuItem>
            </Link>
          </DropdownMenuGroup>

          <DropdownMenuSeparator className="bg-amber-800/20 my-2" />

          {/* Group 2: Controls & Preferences */}
          <DropdownMenuGroup className="space-y-0.5">
            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault();
                handleToggleAudio();
              }}
              className="cursor-pointer rounded-lg hover:bg-amber-500/10 focus:bg-amber-500/10 min-h-[40px] flex items-center justify-between gap-3 px-3"
            >
              <span className="flex items-center gap-3">
                {audioOn ? (
                  <Volume2 className="h-4 w-4 text-amber-400 shrink-0" />
                ) : (
                  <VolumeX className="h-4 w-4 text-zinc-400 shrink-0" />
                )}
                <span className="text-sm font-medium text-zinc-100">Audio</span>
              </span>
              <span className="text-xs font-mono text-zinc-400">{audioOn ? 'On' : 'Off'}</span>
            </DropdownMenuItem>

            <KeyboardShortcutsHelp
              trigger={
                <DropdownMenuItem
                  onSelect={(e) => e.preventDefault()}
                  className="hidden md:flex cursor-pointer rounded-lg hover:bg-amber-500/10 focus:bg-amber-500/10 min-h-[40px] items-center gap-3 px-3"
                >
                  <Keyboard className="h-4 w-4 text-amber-400 shrink-0" />
                  <span className="text-sm font-medium text-zinc-100">Shortcuts</span>
                </DropdownMenuItem>
              }
            />

            <Link href="/faq" onClick={() => setIsOpen(false)}>
              <DropdownMenuItem className="cursor-pointer rounded-lg hover:bg-amber-500/10 focus:bg-amber-500/10 min-h-[40px] flex items-center gap-3 px-3">
                <HelpCircle className="h-4 w-4 text-amber-400 shrink-0" />
                <span className="text-sm font-medium text-zinc-100">Help &amp; FAQ</span>
              </DropdownMenuItem>
            </Link>

            <Link href="/settings" onClick={() => setIsOpen(false)}>
              <DropdownMenuItem className="cursor-pointer rounded-lg hover:bg-amber-500/10 focus:bg-amber-500/10 min-h-[40px] flex items-center gap-3 px-3">
                <Settings className="h-4 w-4 text-amber-400 shrink-0" />
                <span className="text-sm font-medium text-zinc-100">Settings</span>
              </DropdownMenuItem>
            </Link>
          </DropdownMenuGroup>

          {/* Group 3: Master Admin */}
          {isAdmin && (
            <>
              <DropdownMenuSeparator className="bg-amber-800/20 my-2" />
              <DropdownMenuGroup className="space-y-0.5">
                <Link href="/admin" onClick={() => setIsOpen(false)}>
                  <DropdownMenuItem className="cursor-pointer rounded-lg hover:bg-amber-500/10 focus:bg-amber-500/10 min-h-[40px] flex items-center gap-3 px-3">
                    <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0" />
                    <span className="text-sm font-medium text-zinc-100">Master admin</span>
                  </DropdownMenuItem>
                </Link>
                <Link href="/admin/stored-data" onClick={() => setIsOpen(false)}>
                  <DropdownMenuItem className="cursor-pointer rounded-lg hover:bg-amber-500/10 focus:bg-amber-500/10 min-h-[40px] flex items-center gap-3 px-3">
                    <Database className="h-4 w-4 text-amber-400 shrink-0" />
                    <span className="text-sm font-medium text-zinc-100">Stored data</span>
                  </DropdownMenuItem>
                </Link>
                <Link href="/design-system" onClick={() => setIsOpen(false)}>
                  <DropdownMenuItem className="cursor-pointer rounded-lg hover:bg-amber-500/10 focus:bg-amber-500/10 min-h-[40px] flex items-center gap-3 px-3">
                    <Palette className="h-4 w-4 text-amber-400 shrink-0" />
                    <span className="text-sm font-medium text-zinc-100">Design system</span>
                  </DropdownMenuItem>
                </Link>
              </DropdownMenuGroup>
            </>
          )}

          <DropdownMenuSeparator className="bg-amber-800/20 my-2" />

          {/* Group 4: Account */}
          <form action={logout}>
            <DropdownMenuItem
              asChild
              className="rounded-lg hover:bg-red-500/10 focus:bg-red-500/10 min-h-[40px] flex items-center gap-3 px-3"
            >
              <button type="submit" className="w-full text-left cursor-pointer flex items-center gap-3">
                <LogOut className="h-4 w-4 text-red-400 shrink-0" />
                <span className="text-sm font-medium text-red-200">Log out</span>
              </button>
            </DropdownMenuItem>
          </form>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
