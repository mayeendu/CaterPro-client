import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export function initialsOf(name?: string | null) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

export function UserAvatar({ name, image, className }: { name?: string | null; image?: string | null; className?: string }) {
  return (
    <Avatar className={cn("size-9 ring-2 ring-brass/40", className)}>
      {image ? <AvatarImage src={image} alt="" /> : null}
      <AvatarFallback className="bg-mist font-medium text-leaf">{initialsOf(name)}</AvatarFallback>
    </Avatar>
  );
}
