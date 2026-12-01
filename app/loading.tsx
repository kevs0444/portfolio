import CareerMapSkeleton from "./components/CareerMapSkeleton";
import { Skeleton, SkeletonText } from "./components/ui/Skeleton";

export default function HomeLoading() {
  return (
    <div className="ui-skeleton-route" role="status" aria-busy="true" aria-label="Loading portfolio">
      <div className="ui-skeleton-route__inner">
        <div className="ui-skeleton-route__header">
          <Skeleton style={{ width: "8.5rem", height: "1.6rem", borderRadius: "999px" }} />
          <div className="ui-skeleton-route__nav">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} style={{ width: "4.5rem", height: "1.15rem", borderRadius: "999px" }} />
            ))}
          </div>
          <Skeleton style={{ width: "7.5rem", height: "1.85rem", borderRadius: "999px" }} />
        </div>

        <div className="ui-skeleton-route__hero">
          <div className="ui-skeleton-route__panel">
            <Skeleton style={{ width: "12rem", height: "1.5rem", borderRadius: "999px" }} />
            <Skeleton style={{ width: "82%", height: "2.8rem" }} />
            <Skeleton style={{ width: "64%", height: "2.8rem" }} />
            <SkeletonText lines={3} />
            <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
              <Skeleton style={{ width: "9rem", height: "2.4rem" }} />
              <Skeleton style={{ width: "9rem", height: "2.4rem" }} />
            </div>
          </div>

          <div className="ui-skeleton-route__panel">
            <Skeleton style={{ width: "100%", height: "260px", borderRadius: "10px" }} />
            <SkeletonText lines={2} />
          </div>
        </div>

        <div className="ui-skeleton-route__kpis">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="ui-skeleton-route__kpi-card">
              <Skeleton style={{ width: "55%", height: "0.85rem" }} />
              <Skeleton style={{ width: "45%", height: "1.9rem" }} />
              <Skeleton style={{ width: "100%", height: "1.6rem" }} />
            </div>
          ))}
        </div>

        <div className="ui-skeleton-route__split">
          <CareerMapSkeleton />
          <div className="ui-skeleton-route__panel">
            <Skeleton style={{ width: "9rem", height: "1.35rem", borderRadius: "999px" }} />
            <Skeleton style={{ width: "75%", height: "1.75rem" }} />
            <SkeletonText lines={4} />
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} style={{ width: "4.5rem", height: "1.6rem", borderRadius: "999px" }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
