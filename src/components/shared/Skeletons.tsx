// Placeholders shown while the session check streams in.
export function FormSkeleton() {
  return (
    <div className="animate-pulse space-y-5" aria-busy="true" aria-label="Loading">
      <div className="h-9 w-2/3 rounded-md bg-muted" />
      <div className="h-5 w-4/5 rounded-md bg-muted" />
      <div className="space-y-3 pt-4">
        <div className="h-4 w-16 rounded bg-muted" />
        <div className="h-10 rounded-md bg-muted" />
        <div className="h-4 w-20 rounded bg-muted" />
        <div className="h-10 rounded-md bg-muted" />
      </div>
      <div className="h-10 rounded-md bg-leaf/20" />
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl flex-1 animate-pulse space-y-6 px-6 py-10" aria-busy="true" aria-label="Loading your dashboard">
      <div className="flex justify-between">
        <div className="h-8 w-36 rounded-md bg-muted" />
        <div className="h-8 w-24 rounded-md bg-muted" />
      </div>
      <div className="h-9 w-1/2 rounded-md bg-muted" />
      <div className="h-5 w-3/4 rounded-md bg-muted" />
    </div>
  );
}
