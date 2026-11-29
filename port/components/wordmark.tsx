import { cn } from "@/lib/utils"

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      translate="no"
      dir="ltr"
      className={cn("inline-flex items-baseline text-xl leading-none", className)}
    >
      {/* CoaLwiX: this app's own name on the CoaLwiX site */}
      <span className="font-extrabold tracking-tight">GTA VI</span>
      <span className="ml-1.5 font-script text-[1.3em] text-primary">on PC</span>
    </span>
  )
}
