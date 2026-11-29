import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-none border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider transition-colors focus:outline-none",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[#18392f] text-white",
        secondary:
          "border-transparent bg-stone-100 text-stone-800",
        destructive:
          "border-transparent bg-red-100 text-red-800",
        outline:
          "border-stone-200 text-stone-700",
        gold:
          "border-[#c4a35a]/40 bg-[#c4a35a]/10 text-[#9b7b34]",
        emerald:
          "border-[#18392f]/30 bg-[#18392f]/10 text-[#18392f]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
