import { Play, V2Button, V2Text } from "@/v2/shared/components/atoms";
import {
  V2AlertBanner,
  V2AlertBannerTone,
} from "@/v2/shared/components/molecules/v2-alert-banner";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2PeriodPicker } from "@/v2/shared/components/organisms/v2-period-picker";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { isDateRangeInvalid } from "@/v2/shared/utils/exportPeriod";
import type { GarageCaseSyncPeriodState } from "./GarageCaseSyncDrawer.period.hook";

export interface GarageCaseSyncConditionsProps {
  period: GarageCaseSyncPeriodState;
  syncing: boolean;
  onStart: () => void;
  /** Mô tả và cảnh báo riêng khi chỉ đồng bộ một tài khoản (Phiếu dịch vụ OJ); bỏ trống là mọi tài khoản. */
  texts?: { description: string; notice: string };
}

/** Cột phải của drawer đồng bộ: kỳ và nút bắt đầu. */
export function GarageCaseSyncConditions({
  period,
  syncing,
  onStart,
  texts,
}: GarageCaseSyncConditionsProps) {
  const { t } = useV2Translation();
  const invalid =
    !period.dateFrom ||
    !period.dateTo ||
    isDateRangeInvalid(period.dateFrom, period.dateTo);

  return (
    <DrawerSection
      title={t("v2.garageCaseSync.conditions", "Điều kiện đồng bộ")}
      className="border-transparent dark:border-transparent"
    >
      <div className="space-y-4">
        <V2Text variant="helper">
          {texts?.description ??
            t(
              "v2.garageCaseSync.description",
              "Đồng bộ phiếu dịch vụ và doanh thu chi phí từ hệ thống Garage về ERP, cho mọi chi nhánh.",
            )}
        </V2Text>
        <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
          {texts?.notice ??
            t(
              "v2.garageCaseSync.stoppedNotice",
              "KGara đã ngừng hoạt động. Chỉ đồng bộ khi KGara được bật lại. Phần đã sửa trên ERP (tiền, dòng, thông tin phiếu) được giữ nguyên, chỉ phần chưa sửa nhận giá trị mới từ KGara.",
            )}
        </V2AlertBanner>
        <V2AlertBanner>
          {t(
            "v2.garageCaseSync.chunkNotice",
            "Khoảng ngày được chia theo từng tháng và đồng bộ lần lượt, tháng gần nhất trước. Tháng nào lỗi chỉ tháng đó cần chạy lại, các tháng khác vẫn hoàn tất.",
          )}
        </V2AlertBanner>
        <div className="space-y-1.5">
          <V2Text variant="label">
            {t("v2.garageCaseSync.period", "Kỳ đồng bộ")}
          </V2Text>
          <V2PeriodPicker
            unit={period.unit}
            onUnitChange={period.onUnitChange}
            period={period.period}
            onPeriodChange={period.onPeriodChange}
            periodOptions={period.periodOptions}
            dateFrom={period.dateFrom}
            onDateFromChange={period.setDateFrom}
            dateTo={period.dateTo}
            onDateToChange={period.setDateTo}
          />
        </div>
        {invalid ? (
          <V2Text variant="helper" className="text-destructive">
            {t(
              "v2.garageCaseSync.invalidRange",
              "Chọn đủ từ ngày, đến ngày; từ ngày không sau đến ngày.",
            )}
          </V2Text>
        ) : null}
        <V2Button
          variant="primary"
          fullWidth
          isLoading={syncing}
          loadingText={t("v2.garageCaseSync.syncing", "Đang xử lý...")}
          disabled={syncing || invalid}
          leftIcon={<Play className="h-4 w-4" />}
          onClick={onStart}
        >
          {t("v2.garageCaseSync.start", "Bắt đầu đồng bộ")}
        </V2Button>
      </div>
    </DrawerSection>
  );
}
