export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="skeleton mb-3 h-8 w-56" />
      <div className="skeleton mb-10 h-4 w-80" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-28 rounded-lg" />)}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="skeleton h-72 rounded-lg lg:col-span-2" />
        <div className="skeleton h-72 rounded-lg" />
      </div>
    </div>
  );
}
