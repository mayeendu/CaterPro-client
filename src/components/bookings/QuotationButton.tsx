"use client";

import { useState } from "react";
import { FileDown, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiDownload, errorMessage } from "@/lib/api";
import type { BookingStatus } from "@/types/bookings";

// Once the caterer accepts a booking its price is fixed, so it can be downloaded as a quotation.
export const QUOTATION_STATUSES: BookingStatus[] = ["confirmed", "preparation", "in_progress", "completed"];

export function QuotationButton({ bookingId }: { bookingId: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="outline"
      className="h-10 bg-white px-4"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          await apiDownload(`/api/bookings/${bookingId}/quotation`, "caterpro-quotation.pdf");
        } catch (error) {
          toast.error(errorMessage(error, "The quotation couldn't be downloaded"));
        } finally {
          setBusy(false);
        }
      }}
    >
      {busy ? <LoaderCircle className="animate-spin" /> : <FileDown />} {busy ? "Preparing PDF…" : "Download quotation"}
    </Button>
  );
}
