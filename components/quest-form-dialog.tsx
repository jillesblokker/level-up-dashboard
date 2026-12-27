"use client"

import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export type QuestCategory = 'might' | 'knowledge' | 'honor' | 'castle' | 'craft' | 'vitality'

interface QuestFormDialogProps {
    category: QuestCategory
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    questName: string
    onQuestNameChange: (name: string) => void
    questIcon: string
    onQuestIconChange: (icon: string) => void
    questFrequency: string
    onQuestFrequencyChange: (frequency: string) => void
    questExperience: number
    onQuestExperienceChange: (xp: number) => void
    questGold: number
    onQuestGoldChange: (gold: number) => void
    onSubmit: () => void
}

// Category-specific configuration
const categoryConfig: Record<QuestCategory, {
    color: string
    bgColor: string
    borderColor: string
    focusColor: string
    title: string
    subtitle: string
    scrollName: string
    placeholder: string
    iconPlaceholder: string
}> = {
    might: {
        color: 'text-red-500',
        bgColor: 'bg-red-500/10',
        borderColor: 'border-red-500/20',
        focusColor: 'focus:border-red-500/50',
        title: 'New might quest',
        subtitle: 'Strength and physical endurance.',
        scrollName: "Warrior's scroll",
        placeholder: 'e.g., 100 push-ups...',
        iconPlaceholder: '🏋️'
    },
    knowledge: {
        color: 'text-blue-500',
        bgColor: 'bg-blue-500/10',
        borderColor: 'border-blue-500/20',
        focusColor: 'focus:border-blue-500/50',
        title: 'New knowledge quest',
        subtitle: 'Wisdom and learning.',
        scrollName: "Scholar's ledger",
        placeholder: 'e.g., Read 20 pages...',
        iconPlaceholder: '📚'
    },
    honor: {
        color: 'text-purple-500',
        bgColor: 'bg-purple-500/10',
        borderColor: 'border-purple-500/20',
        focusColor: 'focus:border-purple-500/50',
        title: 'New honor quest',
        subtitle: 'Discipline and daily integrity.',
        scrollName: "Knight's code",
        placeholder: 'e.g., Wake up before 7am...',
        iconPlaceholder: '🛡️'
    },
    castle: {
        color: 'text-emerald-500',
        bgColor: 'bg-emerald-500/10',
        borderColor: 'border-emerald-500/20',
        focusColor: 'focus:border-emerald-500/50',
        title: 'New castle quest',
        subtitle: 'Home care and order.',
        scrollName: "Steward's decree",
        placeholder: 'e.g., Tidy living room...',
        iconPlaceholder: '🏰'
    },
    craft: {
        color: 'text-orange-500',
        bgColor: 'bg-orange-500/10',
        borderColor: 'border-orange-500/20',
        focusColor: 'focus:border-orange-500/50',
        title: 'New craft quest',
        subtitle: 'Creative practice and making.',
        scrollName: "Artisan's parchment",
        placeholder: 'e.g., 30m drawing...',
        iconPlaceholder: '🎨'
    },
    vitality: {
        color: 'text-green-500',
        bgColor: 'bg-green-500/10',
        borderColor: 'border-green-500/20',
        focusColor: 'focus:border-green-500/50',
        title: 'New vitality quest',
        subtitle: 'Health, rest, and recovery.',
        scrollName: "Healer's journal",
        placeholder: 'e.g., 10m meditation...',
        iconPlaceholder: '💚'
    }
}

// Button color mapping for submit buttons
const buttonColors: Record<QuestCategory, string> = {
    might: 'bg-red-600 hover:bg-red-500',
    knowledge: 'bg-blue-600 hover:bg-blue-500',
    honor: 'bg-purple-600 hover:bg-purple-500',
    castle: 'bg-emerald-600 hover:bg-emerald-500',
    craft: 'bg-orange-600 hover:bg-orange-500',
    vitality: 'bg-green-600 hover:bg-green-500'
}

export function QuestFormDialog({
    category,
    isOpen,
    onOpenChange,
    questName,
    onQuestNameChange,
    questIcon,
    onQuestIconChange,
    questFrequency,
    onQuestFrequencyChange,
    questExperience,
    onQuestExperienceChange,
    questGold,
    onQuestGoldChange,
    onSubmit
}: QuestFormDialogProps) {
    const config = categoryConfig[category]
    const buttonColor = buttonColors[category]

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogTrigger asChild>
                <Button variant="outline" className="border-dashed border-zinc-700 justify-start h-auto py-2 px-3">
                    <Plus className="h-4 w-4" />
                    <span>Add {category} quest</span>
                </Button>
            </DialogTrigger>
            <DialogContent
                className="w-[94vw] sm:max-w-md max-h-[88dvh] bg-zinc-950 border-zinc-800 text-zinc-100 p-0 overflow-hidden flex flex-col shadow-2xl rounded-2xl"
                role="dialog"
                aria-label={`${category}-quest-form-dialog`}
            >
                {/* Compact Header */}
                <div className="px-5 py-4 border-b border-zinc-800/80 shrink-0 pr-12">
                    <DialogHeader className="text-left space-y-0.5">
                        <div className="flex items-center gap-2">
                            <span className={`inline-flex items-center justify-center w-7 h-7 rounded-lg ${config.bgColor} ${config.borderColor} border ${config.color} shrink-0`}>
                                <Plus className="w-3.5 h-3.5" />
                            </span>
                            <DialogTitle className="text-lg font-serif text-white tracking-tight">
                                {config.title}
                            </DialogTitle>
                        </div>
                        <DialogDescription className="text-xs text-zinc-400">
                            {config.subtitle}
                        </DialogDescription>
                    </DialogHeader>
                </div>

                {/* Scrollable Form Body */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                    <div className="space-y-1.5">
                        <Label htmlFor={`quest-name-${category}`} className="text-xs font-medium text-zinc-400">
                            Quest title
                        </Label>
                        <Input
                            id={`quest-name-${category}`}
                            value={questName}
                            onChange={(e) => onQuestNameChange(e.target.value)}
                            placeholder={config.placeholder}
                            className={`bg-zinc-900 border-white/10 ${config.focusColor} h-11 rounded-xl px-3.5 text-zinc-200 placeholder:text-zinc-600 transition-all`}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label htmlFor={`quest-icon-${category}`} className="text-xs font-medium text-zinc-400">
                                Icon (emoji)
                            </Label>
                            <Input
                                id={`quest-icon-${category}`}
                                value={questIcon}
                                onChange={(e) => onQuestIconChange(e.target.value)}
                                className={`bg-zinc-900 border-white/10 ${config.focusColor} h-11 rounded-xl px-3.5 text-zinc-200`}
                                placeholder={config.iconPlaceholder}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor={`quest-frequency-${category}`} className="text-xs font-medium text-zinc-400">
                                Frequency
                            </Label>
                            <Input
                                id={`quest-frequency-${category}`}
                                value={questFrequency}
                                onChange={(e) => onQuestFrequencyChange(e.target.value)}
                                className={`bg-zinc-900 border-white/10 ${config.focusColor} h-11 rounded-xl px-3.5 text-zinc-200`}
                                placeholder="Daily"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label htmlFor={`quest-experience-${category}`} className="text-xs font-medium text-zinc-400">
                                XP reward
                            </Label>
                            <Input
                                id={`quest-experience-${category}`}
                                type="number"
                                value={questExperience}
                                onChange={(e) => onQuestExperienceChange(Number(e.target.value))}
                                className={`bg-zinc-900 border-white/10 ${config.focusColor} h-11 rounded-xl px-3.5 text-zinc-200`}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor={`quest-gold-${category}`} className="text-xs font-medium text-zinc-400">
                                Gold reward
                            </Label>
                            <Input
                                id={`quest-gold-${category}`}
                                type="number"
                                value={questGold}
                                onChange={(e) => onQuestGoldChange(Number(e.target.value))}
                                className={`bg-zinc-900 border-white/10 ${config.focusColor} h-11 rounded-xl px-3.5 text-zinc-200`}
                            />
                        </div>
                    </div>
                </div>

                {/* Sticky Footer */}
                <div className="px-5 py-3.5 bg-zinc-950 border-t border-zinc-800/80 flex flex-col sm:flex-row gap-2.5 shrink-0">
                    <Button
                        variant="ghost"
                        onClick={() => onOpenChange(false)}
                        className="w-full sm:flex-1 h-10 rounded-xl text-zinc-400 hover:text-zinc-200"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={onSubmit}
                        className={`w-full sm:flex-[2] h-10 ${buttonColor} text-white font-bold rounded-xl shadow-lg border-t border-white/10`}
                        aria-label="Add new quest"
                    >
                        Save quest
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
