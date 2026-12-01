import { Skeleton, SkeletonText } from "../components/ui/Skeleton";

export default function PersonalLoading() {
  return (
    <div className="ui-skeleton-route" role="status" aria-busy="true" aria-label="Loading personal space">
      <div className="ui-skeleton-route__inner">
        <div className="ui-skeleton-route__header">
          <Skeleton style={{ width: "8.5rem", height: "1.6rem", borderRadius: "999px" }} />
          <Skeleton style={{ width: "10rem", height: "1.6rem", borderRadius: "999px" }} />
        </div>

        <div className="ui-skeleton-route__panel">
          <Skeleton style={{ width: "11rem", height: "1.45rem", borderRadius: "999px" }} />
          <Skeleton style={{ width: "68%", height: "2.4rem" }} />
          <SkeletonText lines={2} />
        </div>

        <div className="ui-skeleton-route__split">
          <div className="ui-skeleton-route__panel">
            <Skeleton style={{ width: "100%", height: "220px", borderRadius: "10px" }} />
            <SkeletonText lines={3} />
          </div>
          <div className="ui-skeleton-route__panel">
            <Skeleton style={{ width: "100%", height: "220px", borderRadius: "10px" }} />
            <SkeletonText lines={3} />
          </div>
        </div>
      </div>
    </div>
  );
}
