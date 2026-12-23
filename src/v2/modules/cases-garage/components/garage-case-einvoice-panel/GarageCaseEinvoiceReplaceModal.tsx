import { ExternalLink } from "lucide-react";
import {
  formatGarageMoney,
  type GarageCaseEinvoiceDraft,
  type GarageCaseEinvoiceProposal,
} from "@/v2/core/cases-garage";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2AlertBanner,
  V2AlertBannerTone,
} from "@/v2/shared/components/molecules/v2-alert-banner";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../garageCaseEinvoice.locale";

export interface GarageCaseEinvoiceReplaceModalProps {
  /** Nháp cũ phải xóa trên SInvoice. */
  draft: GarageCaseEinvoiceDraft;
  /** Nội dung sẽ xuất theo phiếu hiện tại. */
  proposal?: GarageCaseEinvoiceProposal;
  /** Lỗi lần bấm gần nhất (ví dụ nháp cũ chưa xóa). */
  error?: string;
  isLoading: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/** Hộp thay nháp: Viettel không có API sửa hay xóa nháp nên người dùng xóa trên SInvoice trước. */
export function GarageCaseEinvoiceReplaceModal({
  draft,
  proposal,
  error,
  isLoading,
  onConfirm,
  onClose,
}: GarageCaseEinvoiceReplaceModalProps) {
  const { t } = useV2Translation();
  const tr = (key: string, options?: Record<string, unknown>) =>
    t(`v2.garageCaseEinvoice.${key}`, options);
  const message = error ?? proposal?.error;
  const draftUrl = draft.editUrl ?? draft.portalUrl;

  return (
    <V2Modal
      open
      onOpenChange={(open) => !open && !isLoading && onClose()}
      title={tr("replaceTitle")}
      size="md"
      footer={
        <>
          <V2Button
            type="button"
            variant="outline"
            disabled={isLoading}
            onClick={onClose}
          >
            {tr("cancel")}
          </V2Button>
          <V2Button
            type="button"
            isLoading={isLoading}
            disabled={isLoading || !proposal?.summary}
            onClick={onConfirm}
          >
            {tr("replaceConfirm")}
          </V2Button>
        </>
      }
    >
      <V2Stack gap="sm" data-testid="einvoice-replace-modal">
        <V2Text variant="body-sm">
          {tr("replaceAmounts", {
            before: formatGarageMoney(draft.totalAmountWithTax),
            after: formatGarageMoney(proposal?.summary?.totalAmountWithTax),
          })}
        </V2Text>
        <V2Text variant="body-sm">
          {tr("replaceStepDelete", {
            buyer: draft.summary?.buyerName ?? "",
            amount: formatGarageMoney(draft.totalAmountWithTax),
          })}
        </V2Text>
        <V2Text variant="caption" color="muted">
          {`${tr("transaction")}: ${draft.transactionUuid}`}
        </V2Text>
        {draftUrl && (
          <V2Button size="sm" variant="outline" className="self-start" asChild>
            <a href={draftUrl} target="_blank" rel="noreferrer">
              <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
              {tr("replaceOpen")}
            </a>
          </V2Button>
        )}
        <V2Text variant="body-sm">{tr("replaceStepCreate")}</V2Text>
        <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
          {tr("replaceWarning")}
        </V2AlertBanner>
        {message && <V2AlertBanner>{message}</V2AlertBanner>}
      </V2Stack>
    </V2Modal>
  );
}
