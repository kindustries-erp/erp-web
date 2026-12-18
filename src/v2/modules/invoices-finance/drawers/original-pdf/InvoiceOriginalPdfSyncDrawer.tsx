import * as React from "react";
import { FileCheck2 } from "lucide-react";
import {
  DrawerField,
  DrawerSection,
  V2Input,
  V2PeriodPicker,
  V2StandardDrawer,
  V2SyncProgress,
  V2TabBar,
  V2TabBarVariant,
  V2Switch,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { InvoiceSyncDirection } from "../../api/dtos/invoiceSync.dto";
import { useInvoiceOriginalPdfSyncDrawer } from "./InvoiceOriginalPdfSyncDrawer.hook";

export interface InvoiceOriginalPdfSyncDrawerProps {
  open: boolean;
  onClose: () => void;
  initialDirection: InvoiceSyncDirection;
}

const K = "v2.invoicesSync.originalPdf";

/** Tải PDF gốc NCC theo chiều và kỳ: điều kiện ở trên, terminal SSE từng hóa đơn ở dưới */
export const InvoiceOriginalPdfSyncDrawer: React.FC<
  InvoiceOriginalPdfSyncDrawerProps
> = ({ open, onClose, initialDirection }) => {
  const { t } = useV2Translation();
  const s = useInvoiceOriginalPdfSyncDrawer(open, initialDirection);
  const p = s.period;

  return (
    <V2StandardDrawer
      open={open}
      mode="view"
      onClose={onClose}
      title={t(`${K}.title`, "Đồng bộ & tải PDF gốc nhà cung cấp")}
      icon={<FileCheck2 className="h-5 w-5" />}
      layout="1-column"
      size="md"
      actions={[
        {
          label: t(`${K}.close`, "Đóng"),
          variant: "outline",
          onClick: onClose,
        },
        {
          label: s.starting
            ? t(`${K}.starting`, "Đang gửi...")
            : t(`${K}.start`, "Bắt đầu"),
          variant: "primary",
          loading: s.starting,
          disabled: s.running,
          onClick: s.submit,
        },
      ]}
      leftPanel={
        <div className="flex min-h-0 flex-1 flex-col gap-4">
          <V2Text variant="body-sm" color="muted">
            {t(
              `${K}.description`,
              "Tải PDF gốc có chữ ký số cho hóa đơn chưa có PDF trong kỳ. Hóa đơn bán ra do công ty phát hành qua S-Invoice lấy thẳng từ Viettel.",
            )}
          </V2Text>
          <DrawerField
            label={t(`${K}.taxCode`, "Mã số thuế công ty")}
            required
            error={s.error}
          >
            <V2Input
              value={s.taxCode}
              onChange={(e) => s.setTaxCode(e.target.value)}
              placeholder={t(`${K}.taxCodePlaceholder`, "VD: 0101234567")}
              disabled={s.running}
              error={Boolean(s.error)}
            />
          </DrawerField>
          <DrawerField
            label={t("v2.financeInvoiceSync.direction.label", "Chiều hóa đơn")}
          >
            <V2TabBar
              variant={V2TabBarVariant.SUB}
              stretch
              tabs={[
                {
                  key: "IN",
                  label: t("v2.financeInvoiceSync.direction.in", "Mua vào"),
                },
                {
                  key: "OUT",
                  label: t("v2.financeInvoiceSync.direction.out", "Bán ra"),
                },
              ]}
              activeTabKey={s.direction}
              onTabChange={(key) => s.setDirection(key as InvoiceSyncDirection)}
              ariaLabel={t(
                "v2.financeInvoiceSync.direction.label",
                "Chiều hóa đơn",
              )}
            />
          </DrawerField>
          <DrawerField
            label={t("v2.financeInvoiceSync.period.label", "Kỳ đồng bộ")}
          >
            <V2PeriodPicker
              unit={p.unit}
              onUnitChange={p.handleUnitChange}
              period={p.period}
              onPeriodChange={p.handlePeriodChange}
              periodOptions={p.periodOptions}
              dateFrom={p.dateFrom}
              onDateFromChange={p.setDateFrom}
              dateTo={p.dateTo}
              onDateToChange={p.setDateTo}
            />
          </DrawerField>
          <V2Switch
            checked={s.includeFailed}
            onCheckedChange={s.setIncludeFailed}
            disabled={s.running}
            label={t(`${K}.includeFailed`, "Thử lại cả hóa đơn đã tải lỗi")}
          />
          <DrawerSection
            title={t(`${K}.progressTitle`, "Tiến độ tải PDF")}
            fillHeight
          >
            <V2SyncProgress
              status={s.progress.status}
              progress={s.progress.progress}
              currentItem={s.progress.currentItem}
              logs={s.progress.logs}
              terminal
              labels={{
                empty: t(
                  "v2.financeInvoiceSync.progress.empty",
                  "Chưa có tiến trình",
                ),
                running: t(
                  "v2.financeInvoiceSync.progress.running",
                  "Đang tải",
                ),
                done: t("v2.financeInvoiceSync.progress.done", "Hoàn tất"),
                error: t("v2.financeInvoiceSync.progress.error", "Có lỗi"),
              }}
            />
          </DrawerSection>
        </div>
      }
    />
  );
};
InvoiceOriginalPdfSyncDrawer.displayName = "InvoiceOriginalPdfSyncDrawer";
