import * as React from "react"
import { cn } from "cn"

interface SwitchProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
}

const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ className, checked = false, onCheckedChange, disabled, ...props }, ref) => {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        ref={ref}
        disabled={disabled}
        onClick={() => onCheckedChange?.(!checked)}
        className={cn(
          "peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-none border border-stone-300 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-stone-950 disabled:cursor-not-allowed disabled:opacity-50",
          checked ? "bg-[#18392f] border-[#18392f]" : "bg-stone-200",
          className
        )}
        {...props}
      >
        <span
          className={cn(
            "pointer-events-none block h-3.5 w-3.5 rounded-none bg-white transition-transform shadow-none",
            checked ? "translate-x-4 bg-white" : "translate-x-0.5 bg-stone-600"
          )}
        />
      </button>
    )
  }
)
Switch.displayName = "Switch"

export { Switch }
