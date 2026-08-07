export default function Loading() {
  return (
    <div className="p-6 space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div>
          <div className="h-8 w-48 bg-muted rounded mb-2"></div>
          <div className="h-4 w-64 bg-muted/50 rounded"></div>
        </div>
      </div>
      <div className="flex items-center gap-4 py-4">
        <div className="h-10 w-full max-w-sm bg-muted rounded"></div>
        <div className="h-10 w-48 bg-muted rounded"></div>
      </div>
      <div className="h-[500px] w-full bg-card border rounded-lg"></div>
    </div>
  );
}
