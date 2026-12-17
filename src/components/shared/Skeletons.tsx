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
    <div className="flex min-h-dvh w-full" aria-busy="true" aria-label="Loading your dashboard">
      <div className="hidden w-64 shrink-0 bg-leaf-deep lg:block" />
      <div className="flex flex-1 flex-col">
        <div className="h-16 border-b" />
        <div className="flex-1 animate-pulse space-y-6 px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-9 w-1/3 rounded-md bg-muted" />
          <div className="h-5 w-1/2 rounded-md bg-muted" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="h-28 rounded-lg bg-muted" />
            ))}
          </div>
          <div className="h-64 rounded-lg bg-muted" />
        </div>
      </div>
    </div>
  );
}
