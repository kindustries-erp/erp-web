import * as React from "react";
import { V2AlertBanner } from "@/v2/shared/components";
import { V2DrawerHistoryTab } from "@/v2/shared/components/molecules/v2-drawer-history-tab";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { useInvoiceHistory } from "./useInvoiceHistory";

const K = "v2.invoices.history";

/** Tab Lịch sử & Kiểm duyệt. Nhật ký lỗi vẫn hiện các mốc suy từ hóa đơn. */
export const InvoiceHistoryPanel: React.FC<
  ReturnType<typeof useInvoiceHistory>
> = ({ items, loading, error }) => {
  const { t } = useV2Translation();
  return (
    <div className="flex flex-col gap-3">
      {error && (
        <V2AlertBanner>
          {extractV2ApiError(
            error,
            t(`${K}.loadFailed`, "Không tải được nhật ký thao tác"),
          )}
        </V2AlertBanner>
      )}
      <V2DrawerHistoryTab
        items={items}
        loading={loading}
        title={t(`${K}.title`, "Lịch sử & Kiểm duyệt")}
        emptyMessage={t(`${K}.empty`, "Chưa có lịch sử")}
      />
    </div>
  );
};
InvoiceHistoryPanel.displayName = "InvoiceHistoryPanel";
