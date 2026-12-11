import * as React from "react";
import { Columns3 } from "lucide-react";
import { GarageCaseCompareView } from "@/v2/core/cases-garage";
import {
  V2DrawerLayout,
  V2DrawerMode,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useCasesCompareQuery } from "../api/queries/useCasesCompareQuery";

export interface GarageCaseCompareDrawerProps {
  caseIds: string[] | null;
  onClose: () => void;
  onReopen?: (caseIds: string[]) => void;
  onOpenDetail?: (caseId: string) => void;
}

const formatMoney = (value: number | null | undefined) =>
  value != null && Number.isFinite(value)
    ? `${new Intl.NumberFormat("vi-VN").format(value)} ₫`
    : "—";

/** Drawer V2 chia 4 cột so sánh tối đa 3 phiếu dịch vụ đã chọn, có hỗ trợ Mini View. */
export function GarageCaseCompareDrawer({
  caseIds,
  onClose,
  onReopen,
  onOpenDetail,
}: GarageCaseCompareDrawerProps) {
  const { t } = useV2Translation();
  const ids = (caseIds ?? []).slice(0, 3);
  const open = ids.length > 0;
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const queries = useCasesCompareQuery(ids, open);

  const slots = queries.map((q) => ({
    caseId: q.caseId,
    record: q.data,
    loading: q.isPending,
    error: q.error
      ? extractV2ApiError(
          q.error,
          t(
            "v2.garageCases.compare.loadFailed",
            "Không tải được chi tiết phiếu dịch vụ",
          ),
        )
      : null,
  }));

  const title = t(
    "v2.garageCases.compare.drawerTitle",
    "So sánh phiếu dịch vụ",
  );
  const subtitle = t("v2.garageCases.compare.drawerSubtitle", {
    count: ids.length,
  });
  const caseCodes = slots
    .map((s) => s.record?.caseCode)
    .filter((c): c is string => Boolean(c));

  const miniView = open
    ? {
        docType: "generic" as const,
        recordId: ids.join(","),
        title,
        subtitle: caseCodes.length > 0 ? caseCodes.join(" · ") : subtitle,
        width: 440,
        statsLayout: "list" as const,
        snapshot: slots.map((s, idx) => ({
          label:
            s.record?.caseCode ??
            t("v2.garageCases.compare.slotLabel", { index: idx + 1 }),
          value: s.record
            ? `${formatMoney(s.record.totalAmountWithTax)} · ${t("v2.garageCases.compare.fields.profit", "Lợi nhuận")}: ${formatMoney(s.record.profit)}`
            : t("v2.garageCases.compare.loading", "Đang tải chi tiết phiếu…"),
          badge: s.record?.statusName ?? s.record?.status ?? undefined,
          hint: s.record?.licensePlate ?? undefined,
        })),
        renderPopover: () => (
          <GarageCaseCompareView
            slots={slots}
            onOpenDetail={onOpenDetail}
            compact
          />
        ),
        onOpenFull: () => onReopen?.(ids),
      }
    : undefined;

  return (
    <V2StandardDrawer
      id="garage-case-compare-drawer"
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
      <GarageCaseCompareView slots={slots} onOpenDetail={onOpenDetail} />
    </V2StandardDrawer>
  );
}
