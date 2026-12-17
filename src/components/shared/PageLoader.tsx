import { LogoMark } from "./Logo";

// Shown while a public page loads.
export function PageLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="flex flex-1 flex-col items-center justify-center gap-3 py-24 text-leaf">
      <LogoMark className="size-10 animate-pulse motion-reduce:animate-none" />
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  );
}
