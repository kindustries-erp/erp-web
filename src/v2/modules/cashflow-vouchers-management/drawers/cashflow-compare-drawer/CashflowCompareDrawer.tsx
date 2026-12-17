import * as React from "react";
import { Columns3 } from "lucide-react";
import {
  V2DrawerLayout,
  V2DrawerMode,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { useCashflowCompareQuery } from "../../api/queries/useCashflowCompareQuery";
import { CashflowCompareView } from "../../components/organisms/cashflow-compare/CashflowCompareView";

export interface CashflowCompareDrawerProps {
  ids: string[] | null;
  onClose: () => void;
  onReopen?: (ids: string[]) => void;
  onOpenDetail?: (id: string) => void;
}

const formatMoney = (value: number | null | undefined) =>
  value != null && Number.isFinite(value) ? `${formatAmount(value)} ₫` : "—";

/** Drawer V2 chia 4 cột so sánh tối đa 3 giao dịch dòng tiền, có hỗ trợ Mini View. */
export function CashflowCompareDrawer({
  ids,
  onClose,
  onReopen,
  onOpenDetail,
}: CashflowCompareDrawerProps) {
  const { t } = useV2Translation();
  const sliced = (ids ?? []).slice(0, 3);
  const open = sliced.length > 0;
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const queries = useCashflowCompareQuery(sliced, open);

  const slots = queries.map((q) => ({
    id: q.id,
    record: q.data,
    loading: q.isPending,
    error: q.error
      ? extractV2ApiError(
          q.error,
          t(
            "v2.cashflowManagement.compare.loadFailed",
            "Không tải được chi tiết giao dịch",
          ),
        )
      : null,
  }));

  const title = t(
    "v2.cashflowManagement.compare.drawerTitle",
    "So sánh giao dịch dòng tiền",
  );
  const subtitle = t("v2.cashflowManagement.compare.drawerSubtitle", {
    count: sliced.length,
    defaultValue: "Đang so sánh {{count}}/3 giao dịch",
  });
  const codes = slots
    .map((s) => s.record?.referenceNumber || s.record?.voucherCode)
    .filter((c): c is string => Boolean(c));

  const miniView = open
    ? {
        docType: "generic" as const,
        recordId: sliced.join(","),
        title,
        subtitle: codes.length > 0 ? codes.join(" · ") : subtitle,
        width: 440,
        statsLayout: "list" as const,
        snapshot: slots.map((s, idx) => ({
          label:
            s.record?.referenceNumber ||
            s.record?.voucherCode ||
            t("v2.cashflowManagement.compare.slotLabel", {
              index: idx + 1,
              defaultValue: "Giao dịch {{index}}",
            }),
          value: s.record
            ? `${formatMoney(s.record.amount)} · ${s.record.bankCode ?? s.record.accountName ?? ""}`
            : t("v2.cashflowManagement.compare.loading", "Đang tải…"),
          badge: s.record?.netoffStatus ?? s.record?.status ?? undefined,
        })),
        renderPopover: () => (
          <CashflowCompareView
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
      id="cashflow-compare-drawer"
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
      <CashflowCompareView slots={slots} onOpenDetail={onOpenDetail} />
    </V2StandardDrawer>
  );
}
