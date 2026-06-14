export default function ToolsLoading() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10">
      <div className="mb-8 h-10 w-72 animate-pulse rounded-md bg-walnut-700" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="crate rounded-[10px] p-3">
            <div className="aspect-[4/3] w-full animate-pulse rounded-[8px] bg-walnut-600" />
            <div className="mt-3 h-4 w-20 animate-pulse rounded bg-walnut-600" />
            <div className="mt-2 h-5 w-3/4 animate-pulse rounded bg-walnut-600" />
            <div className="mt-2 h-4 w-full animate-pulse rounded bg-walnut-700" />
          </div>
        ))}
      </div>
    </div>
  );
}
