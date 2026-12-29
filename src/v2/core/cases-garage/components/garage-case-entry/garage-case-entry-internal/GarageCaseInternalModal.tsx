import {
  V2AlertBanner,
  V2AlertBannerTone,
  V2Button,
  V2DrawerFieldGrid,
  V2Stack,
  V2Text,
} from "@/v2/shared/components";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail } from "../../../cases";
import { GarageCaseEntryQuoteInput } from "../garage-case-entry-quote/GarageCaseEntryQuoteInput";
import type { GarageCaseEntryForm } from "../garage-case-entry-view/GarageCaseEntryView.type";
import { findGarageCaseMissingCostLines } from "../garageCaseEntryMissingCost.helper";
import {
  applyGarageCaseQuoteChange,
  createGarageCaseQuoteDraft,
  GARAGE_CASE_QUOTE_FIELDS,
  garageCaseQuoteViewText,
  type GarageCaseQuoteKey,
} from "../garageCaseEntryQuote.helper";
import "../garageCaseEntry.locale";
import { GarageCaseInternalLinesTable } from "./GarageCaseInternalLinesTable";

/** Chi phí của cả phiếu, chỉ nhập ở modal này. */
export const GARAGE_CASE_INTERNAL_QUOTE_KEYS: ReadonlySet<GarageCaseQuoteKey> =
  new Set(["externalPartsCost", "outsourceLaborCost"]);

/** Mở từ In lợi nhuận dự kiến khi còn thiếu giá vốn: lưu xong mới in. */
export interface GarageCaseInternalPrint {
  saving: boolean;
  onSaveAndPrint: () => void;
}

export interface GarageCaseInternalModalProps {
  record: GarageCaseDetail;
  /** Có form là đang sửa: gõ là ghi thẳng vào bản nháp của phiếu. */
  form?: GarageCaseEntryForm;
  print?: GarageCaseInternalPrint;
  onClose: () => void;
}

/**
 * Modal "Thông tin nội bộ": giá vốn, gia công ngoài theo dòng và chi phí của cả phiếu. Tách khỏi màn chính vì
 * khách đứng gần có thể nhìn thấy màn hình.
 */
export function GarageCaseInternalModal({
  record,
  form,
  print,
  onClose,
}: GarageCaseInternalModalProps) {
  const { t } = useV2Translation();
  const k = (key: string, fallback: string) =>
    t(`v2.garageCaseEntry.internal.${key}`, fallback);
  const quote = form?.draft.quote ?? createGarageCaseQuoteDraft(record);
  const missing = findGarageCaseMissingCostLines(
    record,
    form?.draft.lines,
  ).length;

  return (
    <V2Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={k("title", "Thông tin nội bộ")}
      size="2xl"
      // Phải nằm trên drawer.
      className="z-[700]"
      overlayClassName="z-[699]"
      footer={
        print ? (
          <>
            <V2Button type="button" variant="outline" onClick={onClose}>
              {k("later", "Để sau")}
            </V2Button>
            <V2Button
              type="button"
              isLoading={print.saving}
              disabled={print.saving || missing > 0}
              onClick={print.onSaveAndPrint}
            >
              {k("saveAndPrint", "Lưu và in")}
            </V2Button>
          </>
        ) : (
          <V2Button type="button" onClick={onClose}>
            {t("v2.garageCaseEntry.done", "Xong")}
          </V2Button>
        )
      }
    >
      <V2Stack gap="sm" data-testid="garage-case-internal-modal">
        {print && missing > 0 && (
          <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
            {t("v2.garageCaseEntry.internal.missing", {
              defaultValue:
                "Còn {{count}} hạng mục chưa có giá vốn. Nhập đủ rồi bấm Lưu và in; không có chi phí thì nhập 0.",
              count: missing,
            })}
          </V2AlertBanner>
        )}
        <GarageCaseInternalLinesTable
          lines={record.services}
          origin={record.origin}
          drafts={form?.draft.lines}
          highlightMissing={Boolean(print)}
          onChange={form?.onLinesChange}
        />
        <V2Text variant="caption" weight="bold">
          {k("caseCosts", "Chi phí của phiếu")}
        </V2Text>
        <V2DrawerFieldGrid
          columns={2}
          fields={GARAGE_CASE_QUOTE_FIELDS.filter((field) =>
            GARAGE_CASE_INTERNAL_QUOTE_KEYS.has(field.key),
          ).map((field) => {
            const label = t(
              `v2.garageCaseEntry.quote.fields.${field.key}`,
              field.key,
            );
            const invalid = Boolean(form?.errors?.quote.includes(field.key));
            return {
              key: field.key,
              label,
              render: () =>
                form ? (
                  <GarageCaseEntryQuoteInput
                    field={field}
                    label={label}
                    value={quote[field.key]}
                    error={invalid}
                    onChange={(value) =>
                      form.onQuoteChange(
                        applyGarageCaseQuoteChange(quote, field.key, value),
                      )
                    }
                  />
                ) : (
                  <V2Text variant="body" className="min-h-8 content-center">
                    {garageCaseQuoteViewText(field, quote[field.key])}
                  </V2Text>
                ),
            };
          })}
        />
      </V2Stack>
    </V2Modal>
  );
}
