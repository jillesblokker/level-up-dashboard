'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { InteractiveSceneFrame, InteractiveSceneOrb } from '@/components/ui/interactive-scene-frame';
import { CollectorCard } from '@/components/achievements/CollectorCard';
import { MasteryTierCrest } from '@/components/mastery/MasteryTrophyShelf';
import { Award, Compass, Crown, Shield, Sparkles, Sword, Trophy } from 'lucide-react';

const SURFACE_TOKENS = [
  { name: 'Canvas', token: 'bg-zinc-950', hex: '#09090b', usage: 'Page backdrop & base layer' },
  { name: 'Card / panel', token: 'bg-zinc-950/90 border-amber-900/35', hex: '#09090b / 90%', usage: 'Primary content cards & modals' },
  { name: 'Elevated well', token: 'bg-zinc-900/80 border-amber-500/20', hex: '#18181b / 80%', usage: 'Nested stat rows & recessed inputs' },
  { name: 'Royal amber', token: 'bg-amber-500 text-zinc-950', hex: '#f59e0b', usage: 'Primary CTA, active focus, and mastery crests' },
  { name: 'Emerald vitality', token: 'bg-emerald-500/20 border-emerald-500/40', hex: '#10b981', usage: 'Success, completion, and wellness accents' },
  { name: 'Crimson danger', token: 'bg-rose-950/60 border-rose-500/40', hex: '#881337', usage: 'Destructive actions and combat warnings' },
];

export default function DesignSystemPage() {
  const [flippedDemo, setFlippedDemo] = useState(false);
  const [demoTier, setDemoTier] = useState(1);
  const [activeOrb, setActiveOrb] = useState<'creatures' | 'mastery' | 'progress'>('mastery');

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-10 pb-20">
        {/* Page header */}
        <header className="space-y-2 border-b border-amber-900/35 pb-6">
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-amber-200">
            Thrivehaven design system
          </h1>
          <p className="text-sm text-zinc-400 max-w-2xl">
            Live component and token reference for Thrivehaven: warm charcoal surfaces, royal amber accents,
            strict sentence case, 4-tier button hierarchy, and 16:9 interactive painted headers.
          </p>
        </header>

        {/* 1. Surfaces & color tokens */}
        <section className="space-y-4">
          <h2 className="text-xl font-serif font-bold text-amber-300">Surfaces &amp; color tokens</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SURFACE_TOKENS.map((item) => (
              <Card key={item.name}>
                <CardContent className="p-4 space-y-3">
                  <div className={`h-12 w-full rounded-xl border ${item.token}`} />
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif font-bold text-sm text-amber-100">{item.name}</span>
                      <span className="text-[11px] font-mono text-zinc-400">{item.hex}</span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5">{item.usage}</p>
                    <p className="text-[11px] font-mono text-amber-300/80 mt-1">{item.token}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* 2. Typography & sentence case */}
        <section className="space-y-4">
          <h2 className="text-xl font-serif font-bold text-amber-300">Typography &amp; sentence case</h2>
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-mono text-zinc-500">Heading — font-serif font-bold</p>
                <p className="text-2xl sm:text-3xl font-serif font-bold text-amber-200">
                  Castle of Valoreth
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-mono text-zinc-500">Body — font-sans (sentence case only)</p>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Build daily habits to strengthen your hero, unlock Mastery tier creatures, and restore the realm.
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-mono text-zinc-500">Stats &amp; metrics — font-mono tabular-nums</p>
                <div className="flex flex-wrap gap-3 text-sm font-mono tabular-nums text-amber-300">
                  <span>100 / 100 reps</span>
                  <span>+250 gold</span>
                  <span>14 day streak</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* 3. Button hierarchy */}
        <section className="space-y-4">
          <h2 className="text-xl font-serif font-bold text-amber-300">4-tier button hierarchy</h2>
          <Card>
            <CardContent className="p-6 space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="default">Primary action</Button>
                <Button variant="secondary">Secondary action</Button>
                <Button variant="outline">Tertiary outline</Button>
                <Button variant="ghost">Ghost link</Button>
                <Button variant="destructive">Destructive</Button>
                <Button variant="default" isLoading>Loading</Button>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-amber-900/25">
                <Button size="sm">Small</Button>
                <Button size="default">Default</Button>
                <Button size="lg">Large</Button>
                <Button size="icon" aria-label="Crown icon">
                  <Crown className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* 4. Interactive 16:9 scene header */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-serif font-bold text-amber-300">Interactive 16:9 scene frame</h2>
            <span className="text-xs font-mono text-zinc-400">Active orb: {activeOrb}</span>
          </div>
          <InteractiveSceneFrame
            imageSrc="/images/locations/achievements-hall-interior.webp"
            imageAlt="Hall of Deeds interactive scene preview"
            priority={false}
          >
            <InteractiveSceneOrb
              x={15}
              y={52}
              label="Creatures"
              icon={Compass}
              active={activeOrb === 'creatures'}
              onClick={() => setActiveOrb('creatures')}
            />
            <InteractiveSceneOrb
              x={71}
              y={60}
              label="Masteries"
              icon={Award}
              active={activeOrb === 'mastery'}
              onClick={() => setActiveOrb('mastery')}
            />
            <InteractiveSceneOrb
              x={90}
              y={74}
              label="Progress"
              icon={Trophy}
              active={activeOrb === 'progress'}
              onClick={() => setActiveOrb('progress')}
            />
          </InteractiveSceneFrame>
        </section>

        {/* 5. Signature RPG components: CollectorCard + Roman Numeral Crests */}
        <section className="space-y-4">
          <h2 className="text-xl font-serif font-bold text-amber-300">
            Collector card &amp; swappable Roman numeral crests
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-4 max-w-[260px] w-full">
              <CollectorCard
                id="demo-mighty"
                title={`Mighty · Tier ${demoTier}`}
                imageSrc="/images/achievements/mastery-might.webp"
                unlocked={true}
                isFlipped={flippedDemo}
                accent="amber"
                conditionLabel="Mastery ascended"
                conditionText="100 reps @ 10 kg completed"
                description="Good form first, heavy stone second."
                topOverlay={<MasteryTierCrest tier={demoTier} />}
                onFlip={() => setFlippedDemo((p) => !p)}
              />
            </div>

            <Card className="md:col-span-8">
              <CardHeader>
                <CardTitle className="font-serif text-amber-200">Tier crest preview</CardTitle>
                <CardDescription>
                  Click a tier to swap the live Roman numeral medallion on top of the card, or click the card to flip it.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  {[1, 2, 3, 4, 5].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setDemoTier(t)}
                      className="rounded-full p-1 transition-transform hover:scale-105 focus:outline-none"
                    >
                      <MasteryTierCrest tier={t} />
                    </button>
                  ))}
                </div>

                <div className="space-y-3 pt-3 border-t border-amber-900/25">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-300">Mastery track progress</span>
                    <span className="font-mono text-amber-300">75 / 100</span>
                  </div>
                  <Progress value={75} className="h-2.5 bg-zinc-900" />
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Badge variant="outline" className="border-amber-500/40 text-amber-200">
                      <Sword className="w-3 h-3 mr-1" />
                      Might
                    </Badge>
                    <Badge variant="outline" className="border-sky-500/40 text-sky-200">
                      <Sparkles className="w-3 h-3 mr-1" />
                      Knowledge
                    </Badge>
                    <Badge variant="outline" className="border-emerald-500/40 text-emerald-200">
                      <Shield className="w-3 h-3 mr-1" />
                      Wellness
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 6. Forms & Tabs */}
        <section className="space-y-4">
          <h2 className="text-xl font-serif font-bold text-amber-300">Inputs &amp; tabs</h2>
          <Card>
            <CardContent className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="ds-track">Mastery track name</Label>
                  <Input id="ds-track" placeholder="Arm strength (bicep curls)" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ds-target">Tier target</Label>
                  <Input id="ds-target" type="number" defaultValue={100} />
                </div>
              </div>

              <Tabs defaultValue="overview" className="w-full">
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="masteries">Masteries</TabsTrigger>
                  <TabsTrigger value="history">History</TabsTrigger>
                </TabsList>
                <TabsContent value="overview" className="pt-3 text-sm text-zinc-400">
                  Standard tabs use crisp serif labels with a warm amber active border.
                </TabsContent>
                <TabsContent value="masteries" className="pt-3 text-sm text-zinc-400">
                  Active tracks display 0–100 progress bars and Roman numeral tier badges.
                </TabsContent>
                <TabsContent value="history" className="pt-3 text-sm text-zinc-400">
                  Completed ascensions are permanently archived in the Hall of Deeds.
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
