import AdContainer from "@/components/ads/AdContainer";
import ToolsCategoryAd from "@/components/ads/ToolsCategoryAd";

export default function ToolsDetailAd() {
  return (
    <ToolsCategoryAd>
      <div className="pb-10 sm:pb-14">
        <AdContainer placement="toolDetail" />
      </div>
    </ToolsCategoryAd>
  );
}
