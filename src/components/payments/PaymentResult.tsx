"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleAlert, CircleCheck, Clock, LoaderCircle } from "lucide-react";
import { QueryError } from "@/components/shared/QueryError";
import { buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/dates";
import { formatBDT } from "@/lib/format";
import type { ApiResponse } from "@/types/catalog";
import type { VerifiedPayment } from "@/types/payments";

// Stripe returns here after checkout. We ask our server, which asks Stripe, whether the payment really went through.
export function PaymentResult() {
  const sessionId = useSearchParams().get("session_id");
  const queryClient = useQueryClient();
  const [startedAt] = useState(() => Date.now());

  const verify = useQuery({
    queryKey: ["payments", "verify", sessionId],
    queryFn: () =>
      api<ApiResponse<VerifiedPayment>>("/api/payments/verify", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
      }).then((r) => r.data),
    enabled: Boolean(sessionId),
    // Some payments take a few seconds to settle: keep checking for up to a minute.
    refetchInterval: (q) => (q.state.data?.status === "pending" && Date.now() - startedAt < 60_000 ? 3000 : false),
    retry: 1,
  });
  const result = verify.data;

  useEffect(() => {
    if (result?.status === "paid") {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["payments", "list"] });
      queryClient.invalidateQueries({ queryKey: ["payments", "summary"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    }
  }, [result?.status, queryClient]);

  const bookingHref = result ? `/dashboard/customer/bookings/${result.bookingId}` : "/dashboard/customer/bookings";

  let body: React.ReactNode;
  if (!sessionId) {
    body = (
      <Panel icon={<CircleAlert className="size-10 text-pomegranate" />} title="We couldn't find this payment">
        The link is missing its payment reference. Your bookings show the latest payment status.
      </Panel>
    );
  } else if (verify.isPending) {
    body = (
      <Panel icon={<LoaderCircle className="size-10 animate-spin text-leaf" />} title="Confirming your payment…">
        We&apos;re checking with Stripe. This usually takes a few seconds; please keep this page open.
      </Panel>
    );
  } else if (verify.isError) {
    return <QueryError error={verify.error} retry={() => verify.refetch()} />;
  } else if (result?.status === "paid") {
    body = (
      <Panel icon={<CircleCheck className="size-10 text-leaf" />} title="Payment received">
        <span className="block">
          Thank you. {formatBDT(result.amount)} for {result.packageName} is paid in full.
        </span>
        <dl className="mx-auto mt-5 max-w-sm divide-y rounded-lg border bg-mist/40 text-left text-sm">
          <div className="flex justify-between gap-3 px-4 py-2.5">
            <dt className="text-muted-foreground">Transaction ID</dt>
            <dd className="font-medium text-ink">{result.transactionId}</dd>
          </div>
          {result.paidAt && (
            <div className="flex justify-between gap-3 px-4 py-2.5">
              <dt className="text-muted-foreground">Paid</dt>
              <dd className="text-ink">{formatDateTime(result.paidAt)}</dd>
            </div>
          )}
        </dl>
      </Panel>
    );
  } else if (result?.status === "pending") {
    body = (
      <Panel icon={<Clock className="size-10 text-brass" />} title="Your payment is still processing">
        Stripe hasn&apos;t confirmed it yet. You don&apos;t need to pay again: we&apos;ll update the booking and notify you as soon as it&apos;s
        confirmed.
      </Panel>
    );
  } else {
    body = (
      <Panel icon={<CircleAlert className="size-10 text-pomegranate" />} title="The payment didn't go through">
        {result?.failureReason ?? "Nothing was charged."} You can try again from the booking page.
      </Panel>
    );
  }

  return (
    <div className="mx-auto max-w-xl rounded-xl border bg-white p-8 text-center" aria-live="polite">
      {body}
      <div className="mt-7 flex flex-wrap justify-center gap-2">
        <Link href={bookingHref} className={buttonVariants({ className: "h-10 px-4" })}>
          {result?.status === "failed" ? "Back to the booking" : "View the booking"}
        </Link>
        <Link href="/dashboard/customer/payments" className={buttonVariants({ variant: "outline", className: "h-10 px-4" })}>
          Payment history
        </Link>
      </div>
    </div>
  );
}

function Panel({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <>
      <div className="flex justify-center" aria-hidden="true">
        {icon}
      </div>
      <h1 className="mt-4 text-2xl text-leaf">{title}</h1>
      <div className="mt-2 text-muted-foreground">{children}</div>
    </>
  );
}
