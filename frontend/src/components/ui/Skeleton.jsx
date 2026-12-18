/** Grey placeholder blocks shown while data loads, so the layout doesn't jump. */
export function Skeleton({ width = '100%', height = 14, radius = 6 }) {
  return <span className="skeleton" style={{ width, height, borderRadius: radius }} />;
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="table-skeleton" aria-busy="true" aria-label="Loading applications">
      {Array.from({ length: rows }, (_, i) => (
        <div className="table-skeleton-row" key={i}>
          <Skeleton width={36} height={36} radius={8} />
          <div className="table-skeleton-text">
            <Skeleton width="40%" />
            <Skeleton width="25%" height={12} />
          </div>
          <Skeleton width={96} height={26} radius={999} />
          <Skeleton width={80} />
        </div>
      ))}
    </div>
  );
}
