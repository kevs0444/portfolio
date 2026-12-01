import { Skeleton } from "./ui/Skeleton";

const PILLAR_HEIGHTS = ["34%", "48%", "62%", "78%", "90%"];

export default function CareerMapSkeleton() {
  return (
    <div
      className="career-map-embed career-map-embed--loading ui-skeleton-career-map"
      role="status"
      aria-busy="true"
      aria-label="Loading 3D career visualization"
    >
      <div className="ui-skeleton-career-map__hud">
        <Skeleton className="ui-skeleton-career-map__pill" />
        <Skeleton className="ui-skeleton-career-map__meta" />
      </div>

      <div className="ui-skeleton-career-map__stage" aria-hidden="true">
        {PILLAR_HEIGHTS.map((height, index) => (
          <div key={index} className="ui-skeleton-career-map__pillar-col">
            <Skeleton className="ui-skeleton-career-map__card" />
            <Skeleton className="ui-skeleton-career-map__bar" style={{ height }} />
            <Skeleton className="ui-skeleton-career-map__label" />
          </div>
        ))}
      </div>

      <div className="ui-skeleton-career-map__footer">
        <span className="small-label">INITIALIZING 3D CAREER SCENE</span>
        <Skeleton style={{ width: "5.5rem", height: "0.75rem" }} />
      </div>
    </div>
  );
}
