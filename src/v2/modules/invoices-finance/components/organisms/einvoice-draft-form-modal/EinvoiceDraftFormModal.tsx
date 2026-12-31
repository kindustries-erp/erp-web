import { useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import { useDefaultVatRate } from "@/v2/modules/vat-rate-settings";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2AlertBanner,
  V2AlertBannerTone,
} from "@/v2/shared/components/molecules/v2-alert-banner";
import { V2FormField } from "@/v2/shared/components/molecules/v2-form-field";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { openPendingPdfTab, showBase64Pdf } from "@/v2/shared/utils/v2PdfTab";
import { useEinvoiceDraftMutations } from "../../../api/queries/useEinvoiceDrafts";
import {
  EinvoiceDraftStatus,
  type EinvoiceDraftRow,
} from "../../../domain/einvoiceDraft.type";
import {
  einvoiceFormTotals,
  fillEinvoiceDefaultTax,
  toEinvoiceForm,
  toManualEinvoice,
  validateEinvoiceForm,
  type EinvoiceDraftForm,
} from "../../../domain/einvoiceDraftForm.helper";
import { createSyncRunId } from "../../../hooks/invoiceSyncStream.helper";
import "../../../locales/einvoiceDrafts.locale";
import { EinvoiceDraftLinesEditor } from "./EinvoiceDraftLinesEditor";

export interface EinvoiceDraftFormModalProps {
  /** Nháp nhập tay cần cập nhật hoặc tạo lại; không có là tạo mới. */
  draft?: EinvoiceDraftRow;
  onClose: () => void;
}

type TextField = Exclude<keyof EinvoiceDraftForm, "lines">;

/**
 * Form hóa đơn nháp nhập tay. Cập nhật nháp thì người dùng phải xóa nháp cũ trên SInvoice trước; chưa xóa
 * thì backend trả 409 và lỗi hiện trong hộp.
 */
export function EinvoiceDraftFormModal({
  draft,
  onClose,
}: EinvoiceDraftFormModalProps) {
  const { t } = useV2Translation();
  const tr = (key: string, options?: Record<string, unknown>) =>
    t(`v2.einvoiceDrafts.${key}`, options);
  const [rawForm, setForm] = useState(() => toEinvoiceForm(draft?.manual));
  const form = fillEinvoiceDefaultTax(rawForm, useDefaultVatRate());
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState<string>();
  /** Giữ nguyên suốt lần mở form để bấm lại không tạo nháp thứ hai. */
  const [documentId] = useState(createSyncRunId);
  const pdfTab = useRef<Window | null>(null);
  const { save, preview } = useEinvoiceDraftMutations();

  const errors = checked ? validateEinvoiceForm(form) : {};
  const totals = einvoiceFormTotals(form.lines);
  const busy = save.isPending || preview.isPending;
  const replacing = Boolean(
    draft && draft.status !== EinvoiceDraftStatus.FAILED,
  );
  const title = replacing
    ? "titleReplace"
    : draft
      ? "titleRetry"
      : "titleCreate";

  /** Nội dung gửi đi, hoặc `null` khi form còn lỗi. */
  const validInput = () => {
    setChecked(true);
    setError(undefined);
    return Object.keys(validateEinvoiceForm(form)).length
      ? null
      : toManualEinvoice(form);
  };
  const fail = (e: unknown) => setError(extractV2ApiError(e, tr("failed")));

  const onPreview = () => {
    const input = validInput();
    if (!input) return;
    pdfTab.current = openPendingPdfTab();
    preview.mutate(input, {
      onSuccess: (pdf) => showBase64Pdf(pdfTab.current, pdf),
      onError: (e) => {
        pdfTab.current?.close();
        fail(e);
      },
    });
  };
  const onSubmit = () => {
    const input = validInput();
    if (!input) return;
    save.mutate(
      { documentId, draftId: draft?.id, input },
      {
        onSuccess: ({ created }) => {
          useV2ToastStore.getState().showToast({
            title: tr(created ? (draft ? "replaced" : "created") : "existed"),
            variant: created ? "success" : "default",
          });
          onClose();
        },
        onError: fail,
      },
    );
  };

  const field = (name: TextField, required = false, className?: string) => (
    <V2FormField<string>
      name={name}
      label={tr(`form.${name}`)}
      orientation="vertical"
      required={required}
      value={form[name]}
      className={className}
      error={errors[name] && tr(`errors.${errors[name]}`)}
      renderEdit={() => (
        <V2Input
          size="sm"
          name={name}
          aria-label={tr(`form.${name}`)}
          value={form[name]}
          disabled={busy}
          onChange={(e) => {
            const { value } = e.target;
            setForm((f) => ({ ...f, [name]: value }));
          }}
        />
      )}
    />
  );

  return (
    <V2Modal
      open
      onOpenChange={(open) => !open && !busy && onClose()}
      title={tr(`form.${title}`)}
      description={draft?.documentCode ?? undefined}
      size="2xl"
      disableInteractOutsideClose
      footer={
        <>
          <V2Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={onClose}
          >
            {tr("form.cancel")}
          </V2Button>
          <V2Button
            type="button"
            variant="outline"
            isLoading={preview.isPending}
            disabled={busy}
            onClick={onPreview}
          >
            {tr("form.preview")}
          </V2Button>
          <V2Button
            type="button"
            isLoading={save.isPending}
            disabled={busy}
            onClick={onSubmit}
          >
            {tr(replacing ? "form.submitReplace" : "form.submit")}
          </V2Button>
        </>
      }
    >
      <V2Stack gap="md" data-testid="einvoice-draft-form">
        {replacing && draft && (
          <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
            <V2Stack gap="sm">
              {tr("form.replaceStep", { transaction: draft.transactionUuid })}
              <V2Button
                size="sm"
                variant="outline"
                className="self-start"
                asChild
              >
                <a href={draft.portalUrl} target="_blank" rel="noreferrer">
                  <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                  {tr("form.replaceOpen")}
                </a>
              </V2Button>
            </V2Stack>
          </V2AlertBanner>
        )}
        <V2Text variant="label">{tr("form.buyer")}</V2Text>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {field("name", true, "md:col-span-2")}
          {field("taxCode")}
          {field("address", Boolean(form.taxCode.trim()), "md:col-span-3")}
          {field("email")}
          {field("phone")}
          {!form.taxCode.trim() && field("idNumber")}
        </div>
        <V2Text variant="label">{tr("form.lines")}</V2Text>
        {field("note")}
        <EinvoiceDraftLinesEditor
          lines={form.lines}
          errors={errors}
          disabled={busy}
          onChange={(lines) => setForm((f) => ({ ...f, lines }))}
        />
        <div
          className="flex flex-col items-end gap-1"
          data-testid="einvoice-draft-totals"
        >
          <V2Text variant="body-sm" color="muted">
            {`${tr("form.beforeTax")}: ${formatFullCurrency(totals.beforeTax)}`}
          </V2Text>
          <V2Text variant="body-sm" color="muted">
            {`${tr("form.tax")}: ${formatFullCurrency(totals.tax)}`}
          </V2Text>
          <V2Text variant="label">
            {`${tr("form.total")}: ${formatFullCurrency(totals.total)}`}
          </V2Text>
        </div>
        {error && <V2AlertBanner role="alert">{error}</V2AlertBanner>}
      </V2Stack>
    </V2Modal>
  );
}
