"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CircleAlert, CircleCheck, Flag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { api, errorMessage } from "@/lib/api";
import { formatDateTime } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { ISSUE_REASONS, ISSUE_REASON_LABELS, type BookingDetail, type BookingIssue, type IssueReason } from "@/types/bookings";

type Viewer = "customer" | "manager" | "admin";

function useRefreshBookings() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ["bookings"] });
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  };
}

// Same limits as the server (validation/bookings.ts).
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 1000;
const RESOLUTION_MIN = 5;
const RESOLUTION_MAX = 500;

// "Report a problem": the customer or caterer picks what went wrong and describes it. Admins are notified.
export function ReportIssueDialog({ bookingId, open, onOpenChange }: { bookingId: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const [reason, setReason] = useState<IssueReason | "">("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ reason?: string; message?: string }>({});
  const refresh = useRefreshBookings();

  const close = (next: boolean) => {
    if (!next) {
      setReason("");
      setMessage("");
      setErrors({});
    }
    onOpenChange(next);
  };

  const report = useMutation({
    mutationFn: () => api(`/api/bookings/${bookingId}/issues`, { method: "POST", body: JSON.stringify({ reason, message: message.trim() }) }),
    onSuccess: () => {
      toast.success("Problem reported. CaterPro will reply on this booking.");
      refresh();
      close(false);
    },
    onError: (error) => toast.error(errorMessage(error, "Couldn't send your report")),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!reason) next.reason = "Pick what went wrong";
    if (message.trim().length < MESSAGE_MIN) next.message = `Describe the problem in at least ${MESSAGE_MIN} characters`;
    setErrors(next);
    if (!next.reason && !next.message) report.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={submit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl text-leaf">Report a problem</DialogTitle>
            <DialogDescription>
              Tell CaterPro what went wrong with this booking. An admin reviews every report and replies here. The other side doesn&apos;t see your report.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="issue-reason">What went wrong?</Label>
            <Select items={ISSUE_REASONS} value={reason || null} onValueChange={(v) => setReason((v as IssueReason) ?? "")}>
              <SelectTrigger id="issue-reason" size="lg" className="w-full bg-white" aria-invalid={Boolean(errors.reason)} aria-describedby={errors.reason ? "issue-reason-error" : undefined}>
                <SelectValue placeholder="Pick a reason" />
              </SelectTrigger>
              <SelectContent>
                {ISSUE_REASONS.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.reason && (
              <p id="issue-reason-error" className="text-sm text-destructive">
                {errors.reason}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="issue-message">Details</Label>
            <Textarea
              id="issue-message"
              rows={5}
              maxLength={MESSAGE_MAX}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="What happened, and when?"
              className="bg-white"
              aria-invalid={Boolean(errors.message)}
              aria-describedby="issue-message-help"
            />
            <p id="issue-message-help" className={cn("text-sm", errors.message ? "text-destructive" : "text-muted-foreground")}>
              {errors.message ?? `${message.trim().length}/${MESSAGE_MAX} characters`}
            </p>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" className="h-10" onClick={() => close(false)} disabled={report.isPending}>
              Go back
            </Button>
            <Button type="submit" className="h-10" disabled={report.isPending}>
              {report.isPending ? "Sending…" : "Send report"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// An admin closes a report with a note on what was done. The reporter is notified with that note.
function ResolveForm({ bookingId, issue }: { bookingId: string; issue: BookingIssue }) {
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const refresh = useRefreshBookings();
  const resolve = useMutation({
    mutationFn: () =>
      api(`/api/bookings/${bookingId}/issues/${issue._id}/resolve`, { method: "PATCH", body: JSON.stringify({ resolution: note.trim() }) }),
    onSuccess: () => {
      toast.success("Report resolved. The reporter has been notified.");
      setNote("");
      refresh();
    },
    onError: (err) => toast.error(errorMessage(err, "Couldn't resolve the report")),
  });

  return (
    <form
      noValidate
      className="mt-3 space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (note.trim().length < RESOLUTION_MIN) return setError(`Write what was done in at least ${RESOLUTION_MIN} characters`);
        setError("");
        resolve.mutate();
      }}
    >
      <Label htmlFor={`resolve-${issue._id}`}>Reply and resolve</Label>
      <Textarea
        id={`resolve-${issue._id}`}
        rows={3}
        maxLength={RESOLUTION_MAX}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="What you checked and what was done. The reporter sees this."
        className="bg-white"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `resolve-${issue._id}-error` : undefined}
      />
      {error && (
        <p id={`resolve-${issue._id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" className="h-9 px-4" disabled={resolve.isPending}>
        {resolve.isPending ? "Saving…" : "Mark resolved"}
      </Button>
    </form>
  );
}

function IssueItem({ issue, bookingId, viewer }: { issue: BookingIssue; bookingId: string; viewer: Viewer }) {
  const open = issue.status === "open";
  const who = viewer === "admin" ? (issue.reporterRole === "manager" ? "Caterer" : "Customer") : "You";
  return (
    <li className={cn("rounded-lg border p-4", open ? "border-pomegranate/30 bg-pomegranate/5" : "bg-mist/40")}>
      <div className="flex flex-wrap items-center gap-2">
        {open ? (
          <CircleAlert className="size-4 text-pomegranate" aria-hidden="true" />
        ) : (
          <CircleCheck className="size-4 text-leaf" aria-hidden="true" />
        )}
        <span className="font-medium">{ISSUE_REASON_LABELS[issue.reason] ?? issue.reason}</span>
        <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", open ? "bg-pomegranate/10 text-pomegranate" : "bg-leaf/10 text-leaf")}>
          {open ? "Open" : "Resolved"}
        </span>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        {who} reported this {formatDateTime(issue.reportedAt)}
      </p>
      <p className="mt-2 text-sm whitespace-pre-line text-ink/90">{issue.message}</p>
      {issue.resolution && (
        <div className="mt-3 border-l-2 border-leaf pl-3 text-sm">
          <p className="font-medium text-leaf">CaterPro&apos;s reply{issue.resolvedAt ? `, ${formatDateTime(issue.resolvedAt)}` : ""}</p>
          <p className="whitespace-pre-line text-ink/90">{issue.resolution}</p>
        </div>
      )}
      {viewer === "admin" && open && <ResolveForm bookingId={bookingId} issue={issue} />}
    </li>
  );
}

// Reported problems on the booking page. Hidden until there is a report to show.
export function BookingIssues({ booking, viewer }: { booking: BookingDetail; viewer: Viewer }) {
  const issues = [...(booking.issues ?? [])].sort((a, b) => (a.status === b.status ? b.reportedAt.localeCompare(a.reportedAt) : a.status === "open" ? -1 : 1));
  if (!issues.length) return null;
  const openCount = issues.filter((i) => i.status === "open").length;
  return (
    <section className="mb-6 rounded-xl border bg-white p-5" aria-labelledby="booking-issues">
      <h2 id="booking-issues" className="flex items-center gap-2 text-lg text-leaf">
        <Flag className="size-4 text-pomegranate" aria-hidden="true" />
        {viewer === "admin" ? "Reported problems" : "Your reports"}
        {openCount > 0 && <span className="text-sm font-normal text-muted-foreground">({openCount} open)</span>}
      </h2>
      <ul className="mt-3 space-y-3">
        {issues.map((issue) => (
          <IssueItem key={issue._id} issue={issue} bookingId={booking._id} viewer={viewer} />
        ))}
      </ul>
    </section>
  );
}
