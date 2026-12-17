import * as React from "react";
import { Columns3 } from "lucide-react";
import { InvoiceCompareView } from "@/v2/core/invoices/components/organisms/invoice-compare/InvoiceCompareView";
import {
  V2DrawerLayout,
  V2DrawerMode,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { useInvoicesCompareQuery } from "../api/queries/useInvoicesCompareQuery";

export interface InvoiceCompareDrawerProps {
  ids: string[] | null;
  onClose: () => void;
  onReopen?: (ids: string[]) => void;
  onOpenDetail?: (id: string) => void;
}

const formatMoney = (value: number | null | undefined) =>
  value != null && Number.isFinite(value) ? `${formatAmount(value)} ₫` : "—";

/** Drawer V2 chia 4 cột so sánh tối đa 3 hóa đơn điện tử, có hỗ trợ Mini View. */
export function InvoiceCompareDrawer({
  ids,
  onClose,
  onReopen,
  onOpenDetail,
}: InvoiceCompareDrawerProps) {
  const { t } = useV2Translation();
  const sliced = (ids ?? []).slice(0, 3);
  const open = sliced.length > 0;
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const queries = useInvoicesCompareQuery(sliced, open);

  const slots = queries.map((q) => ({
    id: q.id,
    record: q.data,
    loading: q.isPending,
    error: q.error
      ? extractV2ApiError(
          q.error,
          t(
            "v2.invoices.compare.loadFailed",
            "Không tải được chi tiết hóa đơn",
          ),
        )
      : null,
  }));

  const title = t("v2.invoices.compare.drawerTitle", "So sánh hóa đơn");
  const subtitle = t("v2.invoices.compare.drawerSubtitle", {
    count: sliced.length,
    defaultValue: "Đang so sánh {{count}}/3 hóa đơn",
  });
  const codes = slots
    .map((s) =>
      s.record
        ? [s.record.serialNo, s.record.invoiceNo].filter(Boolean).join("-")
        : "",
    )
    .filter(Boolean);

  const miniView = open
    ? {
        docType: "generic" as const,
        recordId: sliced.join(","),
        title,
        subtitle: codes.length > 0 ? codes.join(" · ") : subtitle,
        width: 440,
        statsLayout: "list" as const,
        snapshot: slots.map((s, idx) => ({
          label: s.record
            ? [s.record.serialNo, s.record.invoiceNo].filter(Boolean).join("-")
            : t("v2.invoices.compare.slotLabel", {
                index: idx + 1,
                defaultValue: "Hóa đơn {{index}}",
              }),
          value: s.record
            ? `${formatMoney(s.record.total)} · ${s.record.partner}`
            : t("v2.invoices.compare.loading", "Đang tải…"),
          badge: s.record?.status ?? undefined,
        })),
        renderPopover: () => (
          <InvoiceCompareView
            slots={slots}
            onOpenDetail={onOpenDetail}
            compact
          />
        ),
        onOpenFull: () => onReopen?.(sliced),
      }
    : undefined;

  return (
    <V2StandardDrawer
      id="invoice-compare-drawer"
      open={open}
      onClose={onClose}
      mode={V2DrawerMode.VIEW}
      layout={V2DrawerLayout.ONE_COLUMN}
      size={V2DrawerSize.XL}
      enableFullscreen
      isFullscreen={isFullscreen}
      onFullscreenChange={setIsFullscreen}
      enableMiniView
      miniView={miniView}
      icon={<Columns3 className="h-4 w-4" />}
      title={title}
      subtitle={subtitle}
    >
      <InvoiceCompareView slots={slots} onOpenDetail={onOpenDetail} />
    </V2StandardDrawer>
  );
}
