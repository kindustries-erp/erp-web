import {
  GarageCaseEinvoiceStatus,
  formatGarageMoney,
  type GarageCaseEinvoiceDraft,
  type GarageCaseEinvoiceRole,
} from "@/v2/core/cases-garage";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../garageCaseEinvoice.locale";

const BADGE = {
  NONE: "outline",
  PENDING: "warning",
  SENT: "secondary",
  ISSUED: "success",
  FAILED: "destructive",
} as const;

export interface GarageCaseEinvoiceRoleRowProps {
  role: GarageCaseEinvoiceRole;
  /** Nháp còn hiệu lực của bên này (không tính nháp lỗi). */
  draft?: GarageCaseEinvoiceDraft;
  /** Nháp lỗi gần nhất, để hiện lý do khi chưa có nháp. */
  lastFailed?: GarageCaseEinvoiceDraft;
  /** Bên này còn tạo được nháp (theo backend). */
  canCreate: boolean;
  canUpdate: boolean;
  busy: boolean;
  onPreview: () => void;
  onCreate: () => void;
  onPdf: (draftId: string) => void;
  onRefresh: (draftId: string) => void;
}

/** Một bên người mua: trạng thái nháp và các nút thao tác. */
export function GarageCaseEinvoiceRoleRow({
  role,
  draft,
  lastFailed,
  canCreate,
  canUpdate,
  busy,
  onPreview,
  onCreate,
  onPdf,
  onRefresh,
}: GarageCaseEinvoiceRoleRowProps) {
  const { t } = useV2Translation();
  const tr = (key: string) => t(`v2.garageCaseEinvoice.${key}`);
  const shown = draft ?? lastFailed;
  const status = shown?.status ?? "NONE";
  const noPermission = canUpdate ? undefined : tr("noPermission");

  return (
    <div
      className="flex flex-col gap-2 rounded-md border border-border p-3"
      data-testid={`einvoice-row-${role}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <V2Text variant="label">{tr(`role.${role}`)}</V2Text>
        <V2Badge size="sm" variant={BADGE[status]}>
          {tr(`status.${status}`)}
        </V2Badge>
        {shown && (
          <V2Text as="span" variant="caption" color="muted">
            {tr("amount")}: {formatGarageMoney(shown.totalAmountWithTax)}
          </V2Text>
        )}
      </div>
      {shown && (
        <V2Text variant="caption" color="muted">
          {tr("transaction")}: {shown.transactionUuid}
          {shown.invoiceNo && shown.status === GarageCaseEinvoiceStatus.ISSUED
            ? ` · ${tr("invoiceNo")}: ${shown.invoiceNo}`
            : ""}
        </V2Text>
      )}
      {!draft && lastFailed?.errorMessage && (
        <V2Text variant="caption" color="destructive" role="alert">
          {lastFailed.errorMessage}
        </V2Text>
      )}
      <div className="flex flex-wrap gap-2">
        {draft ? (
          <>
            <V2Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => onPdf(draft.id)}
            >
              {tr("pdf")}
            </V2Button>
            <V2Button
              size="sm"
              variant="outline"
              disabled={busy || !canUpdate}
              title={noPermission}
              onClick={() => onRefresh(draft.id)}
            >
              {tr("refresh")}
            </V2Button>
          </>
        ) : (
          canCreate && (
            <>
              <V2Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={onPreview}
              >
                {tr("preview")}
              </V2Button>
              <V2Button
                size="sm"
                disabled={busy || !canUpdate}
                title={noPermission}
                onClick={onCreate}
              >
                {tr(lastFailed ? "retry" : "create")}
              </V2Button>
            </>
          )
        )}
      </div>
    </div>
  );
}
