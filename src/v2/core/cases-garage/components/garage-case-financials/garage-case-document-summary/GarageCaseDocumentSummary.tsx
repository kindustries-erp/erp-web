import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDocumentRef } from "../garageCaseFinancials.type";
import { buildGarageDocumentSummary } from "./GarageCaseDocumentSummary.rows";

export interface GarageCaseDocumentSummaryProps {
  /** Chứng từ đang xem; null là đóng hộp. */
  document: GarageCaseDocumentRef | null;
  onClose: () => void;
  /** Có thì hiện nút mở chứng từ gốc (drawer V2 của module sở hữu). */
  onOpenSource?: () => void;
}

/** Tóm tắt một chứng từ từ dữ liệu API đã tải, chỉ xem; không mở chứng từ gốc. */
export function GarageCaseDocumentSummary({
  document,
  onClose,
  onOpenSource,
}: GarageCaseDocumentSummaryProps) {
  const { t } = useV2Translation();
  if (!document) return null;
  const summary = buildGarageDocumentSummary(document, t);

  return (
    <V2Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={summary.title}
      closeAriaLabel={t("v2.garageCaseFinancials.document.close")}
      size="md"
      className="z-[75]"
      overlayClassName="z-[74]"
      footer={
        onOpenSource ? (
          <V2Button type="button" onClick={onOpenSource}>
            {t("v2.garageCaseFinancials.document.openSource")}
          </V2Button>
        ) : undefined
      }
    >
      <V2Stack gap="xs" data-testid="garage-case-document-summary">
        {summary.deleted && (
          <V2Text
            variant="caption"
            className="rounded-md bg-warn-bg px-2 py-1 text-warn-fg"
          >
            {t("v2.garageCaseFinancials.document.invoiceDeleted")}
          </V2Text>
        )}
        <V2DrawerRowList rows={summary.rows} />
        {!onOpenSource && (
          <V2Text variant="caption" color="muted">
            {t("v2.garageCaseFinancials.document.summaryOnly")}
          </V2Text>
        )}
      </V2Stack>
    </V2Modal>
  );
}
