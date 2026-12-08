import { useQuery } from "@tanstack/react-query";
import { V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  procurementLineAmount,
  procurementLineFromDetail,
  sumProcurementLines,
} from "../../../form/procurementLine.form";
import { formatProcurementMoney } from "../../../procurement.rules";
import type {
  ProcurementApi,
  ProcurementRequestDetail,
} from "../../../procurement.types";

export interface ProcurementApproveLinesProps {
  documentId: string;
  api: ProcurementApi<unknown>;
  /** Khóa cache của danh sách; dùng chung cache chi tiết với drawer */
  queryKey: string;
}

/** Dòng hàng dạng gọn cho người duyệt: tên, số lượng, thành tiền; cuối có tổng. */
export function ProcurementApproveLines({
  documentId,
  api,
  queryKey,
}: ProcurementApproveLinesProps) {
  const { t } = useV2Translation();
  const detail = useQuery({
    queryKey: [queryKey, "detail", documentId],
    queryFn: () => api.get(documentId) as Promise<ProcurementRequestDetail>,
  });
  const lines = (detail.data?.lines ?? []).map(procurementLineFromDetail);

  const note = detail.isError
    ? t("v2.procurement.approveModal.linesError", "Không tải được dòng hàng")
    : !detail.data
      ? t("v2.procurement.approveModal.loading", "Đang tải...")
      : !lines.length
        ? t("v2.procurement.approveModal.noLines", "Chưa có dòng hàng")
        : null;

  return (
    <section className="flex flex-col gap-1.5">
      <V2Text as="h3" variant="section-title">
        {t("v2.procurement.sectionNav.lines", "Dòng hàng")}
      </V2Text>
      {note ? (
        <V2Text variant="caption" className="text-muted-fg">
          {note}
        </V2Text>
      ) : (
        <>
          <ul className="list-disc space-y-1 pl-5">
            {lines.map((line) => {
              const amount = procurementLineAmount(line);
              return (
                <li key={line.key}>
                  <V2Text as="span" variant="body-sm" className="break-words">
                    {line.itemName || line.itemCode || "—"}
                    {` · ${t("v2.procurement.approveModal.qty", "SL")} ${Number(line.qty)} · `}
                    {amount === null ? "—" : formatProcurementMoney(amount)}
                  </V2Text>
                </li>
              );
            })}
          </ul>
          <V2Text variant="body-sm" weight="semibold" className="text-right">
            {t("v2.procurement.approveModal.total", "Tổng")}:{" "}
            {formatProcurementMoney(sumProcurementLines(lines))}
          </V2Text>
        </>
      )}
    </section>
  );
}
