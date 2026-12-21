"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { CheckCircle, Clock, Star, Target, Trophy, Zap, Heart, Shield, BookOpen, Sword, Play, Pencil, Trash2, Copy } from "lucide-react"
import { cn, renderSafeNode } from "@/lib/utils"
import { useState } from "react"
import { useQuestAudio } from "@/components/audio-provider"
import { playSFX } from "@/lib/sound-manager"
import { hapticLight } from "@/lib/haptics"
import { MarkdownRenderer } from "@/components/ui/markdown-renderer"

interface QuestCardProps {
  title: string
  description: string
  category: string
  difficulty: 'easy' | 'medium' | 'hard' | 'epic'
  progress: number
  maxProgress: number
  reward: {
    experience: number
    gold: number
    items?: string[]
  }
  status: 'not-started' | 'in-progress' | 'completed'
  timeRemaining?: string
  isNew?: boolean
  isFeatured?: boolean
  tags?: string[]
  onClick?: () => void
  onComplete?: () => void
  onKindlingComplete?: (() => void) | undefined
  kindlingText?: string | undefined
  onUndo?: () => void
  onEdit?: () => void
  onDelete?: () => void
  onDuplicate?: () => void
  showEditDelete?: boolean
  isFriendQuest?: boolean
  senderName?: string
}

const difficultyConfig = {
  easy: { color: 'bg-amber-500', icon: Target, label: 'Easy' },
  medium: { color: 'bg-zinc-500', icon: Shield, label: 'Medium' },
  hard: { color: 'bg-amber-600', icon: Sword, label: 'Hard' },
  epic: { color: 'bg-amber-700', icon: Trophy, label: 'Epic' }
}

const categoryConfig = {
  'physical': { icon: Heart, color: 'text-amber-400' },
  'mental': { icon: BookOpen, color: 'text-zinc-400' },
  'social': { icon: Star, color: 'text-amber-500' },
  'creative': { icon: Zap, color: 'text-amber-400' },
  'productivity': { icon: Target, color: 'text-amber-400' }
}

export default function QuestCard({
  title,
  description,
  category,
  difficulty,
  progress,
  maxProgress,
  reward,
  status,
  timeRemaining,
  isNew = false,
  isFeatured = false,
  tags = [],
  onClick,
  onComplete,
  onKindlingComplete,
  kindlingText,
  onUndo,
  onEdit,
  onDelete,
  onDuplicate,
  showEditDelete = false,
  isFriendQuest,
  senderName
}: QuestCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isPressed, setIsPressed] = useState(false)
  const [showRewardAnim, setShowRewardAnim] = useState(false)
  const [clickPos, setClickPos] = useState({ x: 0, y: 0 })
  const [isBursting, setIsBursting] = useState(false)
  const { onQuestComplete } = useQuestAudio()

  const handleComplete = (e: React.MouseEvent) => {
    e.stopPropagation()

    if (status === 'completed') {
      if (onUndo) {
        onUndo()
      } else if (onComplete) {
        onComplete()
      }
      return
    }

    onQuestComplete()
    playSFX('waxSeal')
    hapticLight()
    setIsBursting(true)
    setShowRewardAnim(true)
    setTimeout(() => setIsBursting(false), 380)
    setTimeout(() => setShowRewardAnim(false), 750)
    onComplete?.()
  }

  const difficultyInfo = difficultyConfig[difficulty]
  const categoryInfo = categoryConfig[category as keyof typeof categoryConfig] || { icon: Target, color: 'text-zinc-400' }
  const CategoryIcon = categoryInfo.icon
  const DifficultyIcon = difficultyInfo.icon

  const progressPercentage = (progress / maxProgress) * 100

  return (
    <>
      <Card
        className={cn(
          "relative overflow-hidden transition-all duration-500 ease-in-out cursor-pointer group rounded-2xl",
          status === 'completed'
            ? "bg-gradient-to-br from-emerald-950/90 via-zinc-950 to-emerald-900/70 border-2 border-emerald-500/70 shadow-lg shadow-emerald-950/50 text-emerald-50"
            : "bg-gradient-to-br from-zinc-900 via-zinc-950 to-amber-950/30 border-2 border-amber-800/40 hover:border-amber-400/60 hover:shadow-xl hover:shadow-amber-500/10",
          "transform hover:-translate-y-0.5 hover:scale-[1.01] active:scale-95 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none",
          isFeatured && "ring-2 ring-amber-500/50",
          isNew && "ring-2 ring-emerald-500/50"
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onMouseDown={() => setIsPressed(true)}
        onMouseUp={() => setIsPressed(false)}
        onClick={onClick}
        tabIndex={0}
        aria-label={`Quest card: ${title}`}
      >
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

        {/* Interactive Checkbox - Accessible 44x44px Touch Target */}
        <div
          className="absolute top-2 right-2 z-10 cursor-pointer min-w-[44px] min-h-[44px] p-2 flex items-center justify-center rounded-xl focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none"
          onClick={handleComplete}
          aria-label={`Mark quest "${title}" as completed`}
          role="checkbox"
          aria-checked={status === 'completed'}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleComplete(e as unknown as React.MouseEvent);
            }
          }}
        >
          <div className={cn(
            "w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-200 relative shadow-md shrink-0",
            "hover:scale-110",
            isBursting && "scale-125",
            status === 'completed'
              ? "bg-radial from-red-600 via-rose-700 to-red-950 border-amber-300 text-amber-100 font-bold shadow-[0_0_12px_rgba(239,68,68,0.55),inset_0_2px_4px_rgba(255,255,255,0.4)]"
              : "bg-zinc-950/90 border-amber-500/60 text-transparent hover:border-amber-300"
          )}>
            {/* Floating +gold / +XP ledger drift (fast, non-blocking) */}
            {showRewardAnim && (reward.gold > 0 || reward.experience > 0) && (
              <span className="pointer-events-none absolute -top-7 right-0 whitespace-nowrap rounded-full bg-zinc-950/95 border border-amber-500/50 px-2 py-0.5 text-[10px] font-mono font-bold text-amber-300 shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-300">
                {reward.gold > 0 ? `+${reward.gold}g` : ''}{reward.gold > 0 && reward.experience > 0 ? ' · ' : ''}{reward.experience > 0 ? `+${reward.experience} XP` : ''}
              </span>
            )}
            {status === 'completed' ? (
              <CheckCircle className="h-4.5 w-4.5 stroke-[3] text-amber-200 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]" />
            ) : (
              <div className="w-2.5 h-2.5 rounded-full border border-amber-500/40" />
            )}
            
            {/* Particle Burst Spans */}
            {isBursting && Array.from({ length: 8 }).map((_, i) => {
              const angle = (i * 360) / 8;
              const rad = (angle * Math.PI) / 180;
              const tx = `${Math.round(Math.cos(rad) * 20)}px`;
              const ty = `${Math.round(Math.sin(rad) * 20)}px`;
              return (
                <span
                  key={i}
                  className="absolute w-1.5 h-1.5 rounded-full bg-amber-400 pointer-events-none z-50"
                  style={{
                    left: '50%',
                    top: '50%',
                    marginLeft: '-3px',
                    marginTop: '-3px',
                    animation: 'particle-burst-fly 0.4s cubic-bezier(0.25, 1, 0.5, 1) forwards',
                    '--x': tx,
                    '--y': ty,
                  } as React.CSSProperties}
                />
              );
            })}
          </div>
        </div>

        {/* Edit and Delete Buttons */}
        {showEditDelete && (
          <div className="absolute top-3 right-12 z-10 flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-blue-400 hover:text-blue-300 bg-zinc-950 hover:bg-zinc-950 rounded-full"
              aria-label={`Duplicate quest: ${title}`}
              onClick={(e) => {
                e.stopPropagation();
                onDuplicate?.();
              }}
              tabIndex={-1}
              title="Duplicate Task"
            >
              <Copy className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-zinc-500 hover:text-amber-500 bg-zinc-950 hover:bg-zinc-950 rounded-full"
              aria-label={`Edit quest: ${title}`}
              onClick={(e) => {
                e.stopPropagation();
                onEdit?.();
              }}
              tabIndex={-1}
            >
              <Pencil className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-red-500 hover:text-red-400 bg-zinc-950 hover:bg-zinc-950 rounded-full"
              aria-label={`Delete quest: ${title}`}
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.();
              }}
              tabIndex={-1}
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        )}

        {/* Featured/New/Friend Badge */}
        {(isFeatured || isNew || isFriendQuest) && (
          <div className="absolute top-3 left-3 z-10 flex gap-1">
            {isFriendQuest && (
              <Badge className="bg-blue-600 text-white text-xs font-bold px-2 py-1 flex items-center gap-1">
                <Star className="w-3 h-3" />
                Friend quest
              </Badge>
            )}
            {(isFeatured || isNew) && !isFriendQuest && (
              <Badge
                className={cn(
                  "text-xs font-bold px-2 py-1",
                  isFeatured ? "bg-amber-500 text-white" : "bg-green-500 text-white"
                )}
              >
                {isFeatured ? "Featured" : "New"}
              </Badge>
            )}
          </div>
        )}

        {/* Card Header */}
        <CardHeader className="pb-3 pt-8"> {/* Added pt-8 to make room for badges */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg font-bold text-white line-clamp-2 leading-tight">
                {title}
              </CardTitle>
              {isFriendQuest && senderName && (
                <p className="text-xs text-blue-400 font-medium mt-0.5 mb-1">
                  Sent by {senderName}
                </p>
              )}
              <div className="text-zinc-400 mt-1 text-sm leading-relaxed h-[3em] overflow-hidden relative">
                <MarkdownRenderer content={description} />
                <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-black to-transparent" />
              </div>
            </div>
            <div className="flex flex-col items-end gap-2 flex-shrink-0">
              {/* Status Badge - Only show for completed and in-progress */}
              {(status === 'completed' || status === 'in-progress') && (
                <Badge
                  className={cn(
                    "text-xs font-semibold",
                    status === 'completed' && "bg-green-600 text-white",
                    status === 'in-progress' && "bg-amber-600 text-white"
                  )}
                >
                  {status === 'completed' && 'Completed'}
                  {status === 'in-progress' && 'In Progress'}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Difficulty Tag - Moved to content area */}
          <div className="flex items-center gap-2">
            <Badge className={cn("text-xs", difficultyInfo.color, "text-white")}>
              {renderSafeNode(DifficultyIcon, { className: "w-3 h-3 mr-1" })}
              {difficultyInfo.label}
            </Badge>
          </div>

          {/* Progress Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-400">Progress</span>
              <span className="text-amber-400 font-semibold">
                {progress} / {maxProgress}
              </span>
            </div>
            <Progress
              value={progressPercentage}
              className="h-2 bg-zinc-700"
            />
          </div>

          {/* Time Remaining */}
          {timeRemaining && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 text-xs text-zinc-400">
                <Clock className="h-3 w-3" />
                <span>{timeRemaining}</span>
              </div>
            </div>
          )}

          {/* Rewards */}
          <div className="space-y-2">
            <div className="text-sm text-zinc-400">Rewards</div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="h-4 w-4" />
                <span className="text-sm font-semibold">{reward.experience} XP</span>
              </div>
              <div className="flex items-center gap-1 text-yellow-400">
                <Trophy className="h-4 w-4" />
                <span className="text-sm font-semibold">{reward.gold} Gold</span>
              </div>
              {reward.items && reward.items.length > 0 && (
                <div className="flex items-center gap-1 text-purple-400">
                  <Zap className="h-4 w-4" />
                  <span className="text-sm font-semibold">{reward.items.length} Items</span>
                </div>
              )}
            </div>

            {/* Enhanced Reward Display */}
            <div className="mt-2 p-2 bg-amber-900/20 border border-amber-800/30 rounded-lg">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-amber-300">
                  <Trophy className="h-3 w-3" />
                  <span>Complete → Earn {reward.gold} Gold → Buy Kingdom Tiles</span>
                </div>
                <div className="flex items-center gap-1">
                  {reward.gold > 0 && (
                    <Badge variant="outline" className="text-amber-400 border-amber-400 text-xs">
                      {reward.gold} Gold
                    </Badge>
                  )}
                  {reward.experience > 0 && (
                    <Badge variant="outline" className="text-blue-400 border-blue-400 text-xs">
                      {reward.experience} XP
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            {kindlingText && status !== 'completed' && (
              <p className="text-xs text-amber-300/80 pl-1">
                🕯️ 2-min: {kindlingText}
              </p>
            )}
          </div>

          {/* Action Button */}
          <div className="pt-2 flex flex-col sm:flex-row w-full gap-2">
            <Button
              className={cn(
                "flex-1 transition-all duration-300",
                status === 'completed'
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : status === 'in-progress'
                    ? "bg-amber-600 hover:bg-amber-700 text-white"
                    : "bg-zinc-700 hover:bg-zinc-600 text-white"
              )}
              onClick={(e) => {
                e.stopPropagation()
                onComplete?.()
              }}
              disabled={status === 'completed'}
              aria-label={status === 'completed' ? 'Quest completed' : status === 'in-progress' ? 'Continue quest' : 'Start quest'}
            >
              {status === 'completed' && <CheckCircle className="h-4 w-4" />}
              {status === 'in-progress' && <Target className="h-4 w-4" />}
              {status === 'not-started' && <Play className="h-4 w-4" />}
              {status === 'completed' ? 'Completed' : status === 'in-progress' ? 'Continue' : 'Start Quest'}
            </Button>
            {onKindlingComplete && status !== 'completed' && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                title={kindlingText ? `Two-minute kindling: ${kindlingText}` : 'Two-minute kindling (keeps streak ember lit)'}
                className="shrink-0 h-10 px-3 border-amber-500/40 bg-amber-950/30 hover:bg-amber-900/50 text-amber-200 text-xs"
                onClick={(e) => {
                  e.stopPropagation()
                  onQuestComplete()
                  onKindlingComplete()
                }}
              >
                🕯️ 2m
              </Button>
            )}
          </div>
        </CardContent>

        {/* Hover Effects */}
        {isHovered && (
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-transparent pointer-events-none" />
        )}
      </Card>
    </>
  )
}