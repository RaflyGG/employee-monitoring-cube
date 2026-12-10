export default function EmployeeLoading() {
  return (
    <div
      className="flex flex-col gap-3.5 animate-pulse"
      aria-busy="true"
      aria-label="Memuat konten..."
    >
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="h-4 w-36 bg-surface-subtle rounded mb-2" />
        <div className="h-3 w-48 bg-surface-subtle rounded" />
        <div className="mt-4 pt-3 border-t border-border-subtle flex items-center justify-between">
          <div className="h-3 w-28 bg-surface-subtle rounded" />
          <div className="h-5 w-24 bg-surface-subtle rounded-md" />
        </div>
      </div>

      <div className="bg-surface border border-border rounded-xl p-3">
        <div className="h-8 w-full bg-surface-subtle rounded-lg" />
      </div>

      <div className="flex flex-col gap-2">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="h-9 w-9 rounded-lg bg-surface-subtle shrink-0" />
              <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                <div className="h-3.5 w-32 bg-surface-subtle rounded" />
                <div className="h-2.5 w-20 bg-surface-subtle rounded" />
              </div>
            </div>
            <div className="h-5 w-20 rounded-md bg-surface-subtle shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
