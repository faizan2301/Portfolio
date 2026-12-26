import AdUnit from "@/components/ads/AdUnit";
import {
  getAdSenseClientId,
  getAdSlotId,
  shouldRenderAdPlacement,
  type AdPlacement,
} from "@/lib/ads/config";
import { cn } from "@/lib/utils";

type AdContainerProps = {
  placement: AdPlacement;
  width?: "wide" | "narrow";
  className?: string;
};

export default function AdContainer({
  placement,
  width = "wide",
  className,
}: AdContainerProps) {
  if (!shouldRenderAdPlacement(placement)) {
    return null;
  }

  const slot = getAdSlotId(placement);
  const client = getAdSenseClientId();
  if (!slot || !client) {
    return null;
  }

  return (
    <aside
      className={cn(
        "mx-auto w-full",
        width === "narrow" ? "max-w-3xl" : "max-w-6xl",
        "px-4 sm:px-6",
        className
      )}
      aria-label="Advertisement"
    >
      <div className="min-h-[90px] w-full overflow-hidden sm:min-h-[120px]">
        <AdUnit client={client} slot={slot} />
      </div>
    </aside>
  );
}
