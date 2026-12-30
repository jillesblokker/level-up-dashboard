import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-all duration-150 ease-out active:scale-[0.97] active:brightness-95 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:cursor-not-allowed select-none",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-b from-amber-600 via-amber-700 to-amber-800 hover:from-amber-500 hover:via-amber-600 hover:to-amber-700 text-white border border-amber-500/70 hover:border-amber-400 shadow-[0_3px_10px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.18)] hover:shadow-[0_4px_14px_rgba(245,158,11,0.28),inset_0_1px_0_rgba(255,255,255,0.22)] font-serif font-bold disabled:opacity-100 disabled:grayscale-0 disabled:bg-none disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80 disabled:shadow-none",
        destructive:
          "bg-gradient-to-b from-[#881337] via-[#4c0519] to-[#20020b] hover:from-[#9f1239] hover:via-[#5c0720] hover:to-[#2b030e] text-[#fecdd3] hover:text-white border border-[#991b1b] hover:border-[#ef4444] shadow-[0_3px_10px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(254,205,211,0.35),inset_0_-2px_4px_rgba(0,0,0,0.6)] font-serif font-bold disabled:opacity-100 disabled:grayscale-0 disabled:bg-none disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80 disabled:shadow-none",
        outline:
          "border border-amber-500/40 bg-zinc-950/60 text-amber-300 hover:bg-amber-950/35 hover:text-amber-100 hover:border-amber-400/80 active:scale-[0.98] font-serif font-medium shadow-xs disabled:opacity-100 disabled:bg-zinc-900/70 disabled:text-zinc-300 disabled:border-zinc-700/70 disabled:shadow-none",
        secondary:
          "bg-zinc-900 hover:bg-zinc-800 text-zinc-100 hover:text-white border border-zinc-700 hover:border-amber-500/50 shadow-sm font-serif font-semibold disabled:opacity-100 disabled:grayscale-0 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80 disabled:shadow-none",
        ghost:
          "text-amber-300/85 hover:text-amber-100 hover:bg-amber-950/35 active:bg-amber-950/50 active:scale-[0.98] font-serif disabled:opacity-100 disabled:bg-transparent disabled:text-zinc-400",
        link:
          "text-amber-400 underline-offset-4 hover:underline hover:text-amber-300 font-serif disabled:opacity-100 disabled:text-zinc-400",
        gold:
          "bg-gradient-to-b from-amber-600 via-amber-700 to-amber-800 hover:from-amber-500 hover:via-amber-600 hover:to-amber-700 text-white border border-amber-500/70 hover:border-amber-400 shadow-[0_3px_10px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.18)] hover:shadow-[0_4px_14px_rgba(245,158,11,0.28),inset_0_1px_0_rgba(255,255,255,0.22)] font-serif font-bold disabled:opacity-100 disabled:grayscale-0 disabled:bg-none disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80 disabled:shadow-none",
        medieval:
          "border border-amber-500/40 bg-zinc-950/60 text-amber-300 hover:bg-amber-950/35 hover:text-amber-100 hover:border-amber-400/80 active:scale-[0.98] font-serif font-medium shadow-xs disabled:opacity-100 disabled:bg-zinc-900/70 disabled:text-zinc-300 disabled:border-zinc-700/70 disabled:shadow-none",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

interface ButtonVariantProps extends VariantProps<typeof buttonVariants> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link" | "gold" | "medieval"
  size?: "default" | "sm" | "lg" | "icon"
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonVariantProps {
  asChild?: boolean
  isLoading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, isLoading = false, children, disabled, ...props }, ref) => {
    if (asChild) {
      return (
        <Slot
          className={cn(buttonVariants({ variant, size, className }))}
          ref={ref}
          {...props}
        >
          {children}
        </Slot>
      )
    }

    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0 mx-auto" />
        ) : (
          children
        )}
      </button>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
