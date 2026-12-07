import { V2Panel, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { careKey } from "../care-tables/careColumns.shared";
import { CareCampaignCard } from "../care-campaign-card/CareCampaignCard";
import { CareConnectionCard } from "../care-connection-card/CareConnectionCard";

/** Tab Cài đặt: các chiến dịch đang làm (cảm ơn, xác nhận nhận xe), kết nối Zalo, ghi chú chiến dịch giai đoạn 2. */
export function CareSettingsPanel() {
  const { t } = useV2Translation();
  return (
    <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-4">
        <CareCampaignCard campaign="THANKS_AFTER_SERVICE" />
        <CareCampaignCard campaign="RECEPTION_RECEIVED" />
      </div>
      <div className="flex flex-col gap-4">
        <CareConnectionCard />
        <V2Panel
          title={t(careKey("campaigns.BIRTHDAY"), "Chúc mừng sinh nhật")}
        >
          <V2Text as="p" className="text-sm text-muted-foreground">
            {t(careKey("settings.phase2"), "Giai đoạn 2, chưa bật được")}
          </V2Text>
        </V2Panel>
      </div>
    </div>
  );
}
