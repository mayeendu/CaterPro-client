import { Badge } from "@/components/ui/badge";
import { TRANSACTION_LABELS, type TransactionStatus } from "@/types/payments";

const STYLES: Record<TransactionStatus, string> = {
  paid: "bg-leaf/10 text-leaf",
  pending: "bg-brass/15 text-[#7a5715]",
  failed: "bg-pomegranate/10 text-pomegranate",
  refunded: "bg-muted text-muted-foreground",
};

export function TransactionStatusBadge({ status }: { status: TransactionStatus }) {
  return <Badge className={STYLES[status]}>{TRANSACTION_LABELS[status]}</Badge>;
}
