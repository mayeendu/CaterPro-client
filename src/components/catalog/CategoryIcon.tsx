import {
  Baby,
  Briefcase,
  Cake,
  Coffee,
  GraduationCap,
  Heart,
  MoonStar,
  PartyPopper,
  Sparkles,
  Trees,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import type { CategoryIconName } from "@/types/catalog";

export const CATEGORY_ICON_MAP: Record<CategoryIconName, LucideIcon> = {
  utensils: UtensilsCrossed,
  heart: Heart,
  briefcase: Briefcase,
  cake: Cake,
  trees: Trees,
  users: Users,
  "party-popper": PartyPopper,
  "graduation-cap": GraduationCap,
  baby: Baby,
  "moon-star": MoonStar,
  coffee: Coffee,
  sparkles: Sparkles,
};

export function CategoryIcon({ name, className }: { name?: string | null; className?: string }) {
  const Icon = CATEGORY_ICON_MAP[name as CategoryIconName] ?? UtensilsCrossed;
  return <Icon className={className} aria-hidden="true" />;
}
