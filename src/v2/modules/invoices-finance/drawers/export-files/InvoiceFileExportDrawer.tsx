import * as React from "react";
import { FileText } from "lucide-react";
import {
  DrawerField,
  V2PeriodPicker,
  V2StandardDrawer,
  V2Switch,
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { InvoiceSyncDirection } from "../../api/dtos/invoiceSync.dto";
import type { InvoiceFileScope } from "./invoiceFileExport.helper";
import { InvoiceFileExportPreview } from "./InvoiceFileExportPreview";
import { useInvoiceFileExportDrawer } from "./InvoiceFileExportDrawer.hook";

export interface InvoiceFileExportDrawerProps {
  onClose: () => void;
  direction: InvoiceSyncDirection;
  /** Id hóa đơn đang chọn trên bảng */
  selectedIds: string[];
}

const K = "v2.invoicesSync.exportFiles";

/** Tải ZIP file PDF/XML gốc của hóa đơn đang chọn hoặc theo kỳ (mount khi mở) */
export const InvoiceFileExportDrawer: React.FC<
  InvoiceFileExportDrawerProps
> = ({ onClose, direction, selectedIds }) => {
  const { t } = useV2Translation();
  const s = useInvoiceFileExportDrawer(direction, selectedIds, onClose);
  const p = s.period;

  return (
    <V2StandardDrawer
      open
      mode="view"
      onClose={onClose}
      title={t(`${K}.title`, "Xuất file PDF / XML")}
      icon={<FileText className="h-5 w-5" />}
      layout="1-column"
      size="sm"
      actions={[
        {
          label: t(`${K}.close`, "Đóng"),
          variant: "outline",
          onClick: onClose,
        },
        {
          label: s.downloading
            ? t(`${K}.downloading`, "Đang nén...")
            : t(`${K}.download`, "Tải file ZIP"),
          variant: "primary",
          loading: s.downloading,
          disabled: !s.canDownload,
          onClick: s.submit,
        },
      ]}
      leftPanel={
        <div className="flex flex-col gap-4">
          <DrawerField label={t(`${K}.scope`, "Phạm vi")}>
            <V2TabBar
              variant={V2TabBarVariant.SUB}
              stretch
              tabs={[
                {
                  key: "selected",
                  label: t(`${K}.scopeSelected`, {
                    defaultValue: "Đang chọn ({{count}})",
                    count: selectedIds.length,
                  }),
                  disabled: selectedIds.length === 0,
                },
                { key: "range", label: t(`${K}.scopeRange`, "Theo kỳ") },
              ]}
              activeTabKey={s.scope}
              onTabChange={(key) => s.setScope(key as InvoiceFileScope)}
              ariaLabel={t(`${K}.scope`, "Phạm vi")}
            />
          </DrawerField>
          {s.scope === "range" && (
            <DrawerField label={t("v2.financeInvoiceSync.period.label", "Kỳ")}>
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
          )}
          <DrawerField
            label={t(`${K}.fileTypes`, "Loại file")}
            error={
              s.typeError
                ? t(`${K}.typeRequired`, "Chọn ít nhất một loại file")
                : undefined
            }
          >
            <div className="flex items-center gap-6">
              <V2Switch
                checked={s.flags.pdf}
                onCheckedChange={(on) => s.toggle("pdf", on)}
                label={t(`${K}.pdf`, "PDF")}
              />
              <V2Switch
                checked={s.flags.xml}
                onCheckedChange={(on) => s.toggle("xml", on)}
                label={t(`${K}.xml`, "XML")}
              />
            </div>
          </DrawerField>
          <InvoiceFileExportPreview
            preview={s.preview}
            loading={s.previewing}
            error={s.previewError}
          />
        </div>
      }
    />
  );
};
InvoiceFileExportDrawer.displayName = "InvoiceFileExportDrawer";
