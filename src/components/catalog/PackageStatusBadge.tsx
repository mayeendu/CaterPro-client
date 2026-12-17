import { Badge } from "@/components/ui/badge";

export function PackageStatusBadge({ isAvailable, hiddenByAdmin }: { isAvailable: boolean; hiddenByAdmin: boolean }) {
  if (hiddenByAdmin) {
    return <Badge className="bg-pomegranate/10 text-pomegranate">Hidden by admin</Badge>;
  }
  return isAvailable ? (
    <Badge className="bg-leaf/10 text-leaf">Available</Badge>
  ) : (
    <Badge variant="outline" className="text-muted-foreground">Unavailable</Badge>
  );
}
