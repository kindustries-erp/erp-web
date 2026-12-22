import {
  ExternalLink,
  Eye,
  FilePenLine,
  RefreshCw,
  ShieldCheck,
  User,
} from "lucide-react";
import {
  GarageCaseEinvoiceRole,
  GarageCaseEinvoiceStatus,
  formatGarageMoney,
  type GarageCaseEinvoiceDraft,
  type GarageCaseEinvoiceProposal,
} from "@/v2/core/cases-garage";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2AlertBanner,
  V2AlertBannerTone,
} from "@/v2/shared/components/molecules/v2-alert-banner";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../garageCaseEinvoice.locale";
import { GarageCaseEinvoiceSummaryView } from "./GarageCaseEinvoiceSummaryView";

const BADGE = {
  NONE: "outline",
  PENDING: "warning",
  SENT: "secondary",
  ISSUED: "success",
  FAILED: "destructive",
} as const;

/** Thao tác đang chạy của bên này. */
export type GarageCaseEinvoicePending =
  | "create"
  | "preview"
  | "pdf"
  | "refresh";

export interface GarageCaseEinvoiceRoleRowProps {
  role: GarageCaseEinvoiceRole;
  /** Nháp còn hiệu lực của bên này (không tính nháp lỗi). */
  draft?: GarageCaseEinvoiceDraft;
  /** Nháp lỗi gần nhất, để hiện lý do khi chưa có nháp. */
  lastFailed?: GarageCaseEinvoiceDraft;
  /** Nội dung sẽ xuất; thiếu khi bên này không tạo được nháp. */
  proposal?: GarageCaseEinvoiceProposal;
  portalUrl?: string;
  /** Bên này còn tạo được nháp (theo backend). */
  canCreate: boolean;
  canUpdate: boolean;
  busy: boolean;
  pending?: GarageCaseEinvoicePending;
  onPreview: () => void;
  onCreate: () => void;
  onPdf: (draftId: string) => void;
  onRefresh: (draftId: string) => void;
  /** Mở hộp thay nháp theo phiếu hiện tại. */
  onReplace: (draft: GarageCaseEinvoiceDraft) => void;
}

/** Thẻ hóa đơn của một bên: người mua, số tiền, trạng thái nháp và thao tác. */
export function GarageCaseEinvoiceRoleRow({
  role,
  draft,
  lastFailed,
  proposal,
  portalUrl,
  canCreate,
  canUpdate,
  busy,
  pending,
  onPreview,
  onCreate,
  onPdf,
  onRefresh,
  onReplace,
}: GarageCaseEinvoiceRoleRowProps) {
  const { t } = useV2Translation();
  const tr = (key: string, options?: Record<string, unknown>) =>
    t(`v2.garageCaseEinvoice.${key}`, options);
  const status = (draft ?? lastFailed)?.status ?? "NONE";
  const summary = draft ? draft.summary : proposal?.summary;
  const error = draft ? null : (proposal?.error ?? lastFailed?.errorMessage);
  const extraVat =
    !draft && summary && proposal
      ? summary.totalAmountWithTax - Math.round(proposal.caseAmount)
      : 0;
  const draftUrl = draft?.editUrl ?? draft?.portalUrl ?? portalUrl;
  const invalid = Boolean(proposal?.error);
  const noPermission = canUpdate ? undefined : tr("noPermission");
  const Icon = role === GarageCaseEinvoiceRole.INSURER ? ShieldCheck : User;

  return (
    <div
      className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4"
      data-testid={`einvoice-row-${role}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-muted-fg" aria-hidden="true" />
          <V2Text variant="label">{tr(`role.${role}`)}</V2Text>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-1 whitespace-nowrap">
          {draft && (
            <V2Button
              size="sm"
              variant="ghost"
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              isLoading={pending === "refresh"}
              disabled={busy || !canUpdate}
              title={noPermission}
              onClick={() => onRefresh(draft.id)}
            >
              {tr("refresh")}
            </V2Button>
          )}
          <V2Badge size="sm" variant={BADGE[status]}>
            {tr(`status.${status}`)}
          </V2Badge>
        </div>
      </div>

      {summary && <GarageCaseEinvoiceSummaryView summary={summary} />}
      {extraVat > 1 && (
        <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
          {tr("higherThanCase", { amount: formatGarageMoney(extraVat) })}
        </V2AlertBanner>
      )}
      {draft?.hasChanges && (
        <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
          {tr("changed")}
        </V2AlertBanner>
      )}
      {error && <V2AlertBanner role="alert">{error}</V2AlertBanner>}
      {draft && (
        <V2Text variant="caption" color="muted">
          {draft.status === GarageCaseEinvoiceStatus.ISSUED && draft.invoiceNo
            ? `${tr("invoiceNo")}: ${draft.invoiceNo}`
            : `${tr("transaction")}: ${draft.transactionUuid}`}
        </V2Text>
      )}

      <div className="mt-auto flex flex-wrap justify-end gap-2">
        {draft ? (
          <>
            <div className="mr-auto flex items-center gap-2">
              {draftUrl && (
                <V2Button size="sm" variant="outline" asChild>
                  <a href={draftUrl} target="_blank" rel="noreferrer">
                    <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                    {tr("portal")}
                  </a>
                </V2Button>
              )}
              <V2Button
                size="sm"
                variant="outline"
                leftIcon={<Eye className="h-3.5 w-3.5" />}
                isLoading={pending === "pdf"}
                disabled={busy}
                onClick={() => onPdf(draft.id)}
              >
                {tr("pdf")}
              </V2Button>
            </div>
            {draft.status === GarageCaseEinvoiceStatus.SENT && (
              <V2Button
                size="sm"
                variant={draft.hasChanges ? "default" : "outline"}
                leftIcon={<FilePenLine className="h-3.5 w-3.5" />}
                disabled={busy || !canUpdate}
                title={noPermission}
                onClick={() => onReplace(draft)}
              >
                {tr("replace")}
              </V2Button>
            )}
          </>
        ) : (
          canCreate && (
            <>
              <V2Button
                size="sm"
                variant="outline"
                leftIcon={<Eye className="h-3.5 w-3.5" />}
                isLoading={pending === "preview"}
                disabled={busy || invalid}
                onClick={onPreview}
              >
                {tr("preview")}
              </V2Button>
              <V2Button
                size="sm"
                isLoading={pending === "create"}
                disabled={busy || invalid || !canUpdate}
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
