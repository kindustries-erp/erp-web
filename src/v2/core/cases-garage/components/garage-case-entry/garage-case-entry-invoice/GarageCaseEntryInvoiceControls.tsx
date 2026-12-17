import { V2InfoHint, V2Stack, V2Switch, V2Text } from "@/v2/shared/components";
import { Checkbox } from "@/v2/shared/ui/checkbox";
import {
  applyGarageCaseQuoteChange,
  type GarageCaseQuoteDraft,
} from "../garageCaseEntryQuote.helper";

export interface GarageCaseEntryInvoiceControlsProps {
  editable: boolean;
  wantsInvoice: boolean;
  quoteValues: GarageCaseQuoteDraft;
  onQuoteChange?: (draft: GarageCaseQuoteDraft) => void;
  t: (key: string, fallback?: string) => string;
  /** Thu gọn mô tả thành icon `V2InfoHint` khi đặt trên thanh header bảng. */
  compact?: boolean;
}

/** Thanh bật/tắt gộp: "Xuất hóa đơn" và "Xe bảo hiểm" (bật bảo hiểm tự động bật xuất hóa đơn). */
export function GarageCaseEntryInvoiceControls({
  editable,
  wantsInvoice,
  quoteValues,
  onQuoteChange,
  t,
  compact = false,
}: GarageCaseEntryInvoiceControlsProps) {
  const invoiceLabel = t("v2.garageCaseEntry.wantsInvoice", "Xuất hóa đơn");
  const insuranceLabel = t(
    "v2.garageCaseEntry.quote.fields.isInsuranceVehicle",
    "Xe bảo hiểm",
  );
  const insuranceLocked = quoteValues.isInsuranceVehicle;
  const toggleInvoice = (next: boolean) => {
    if (insuranceLocked && !next) return;
    onQuoteChange?.(
      applyGarageCaseQuoteChange(quoteValues, "wantsInvoice", next),
    );
  };

  const invoiceHint = insuranceLocked
    ? t(
        "v2.garageCaseEntry.wantsInvoiceInsuranceRequiredHint",
        "Bắt buộc xuất hóa đơn khi kích hoạt xe bảo hiểm",
      )
    : t(
        "v2.garageCaseEntry.wantsInvoiceHint",
        "Tự bật khi có hạng mục nhập thuế suất",
      );
  const insuranceHint = t(
    "v2.garageCaseEntry.insuranceSection.toggleHint",
    "Bật nếu phiếu có bảo hiểm thanh toán (miễn thường, giảm trừ & BH trả)",
  );

  return (
    <V2Stack gap="sm" className="flex-row flex-wrap items-center gap-x-6">
      {editable ? (
        <V2Stack gap="xs" className="flex-row flex-wrap items-center">
          <Checkbox
            checked={wantsInvoice}
            disabled={insuranceLocked}
            onCheckedChange={(value) => toggleInvoice(value === true)}
            aria-label={invoiceLabel}
          />
          <V2Text
            as="label"
            variant="body-sm"
            weight="semibold"
            onClick={() => toggleInvoice(!wantsInvoice)}
            className={
              insuranceLocked
                ? "cursor-not-allowed select-none opacity-80"
                : "cursor-pointer select-none"
            }
          >
            {invoiceLabel}
          </V2Text>
          {compact ? (
            <V2InfoHint ariaLabel={invoiceLabel} content={invoiceHint} />
          ) : (
            <V2Text variant="caption" color="muted">
              {invoiceHint}
            </V2Text>
          )}
        </V2Stack>
      ) : (
        <V2Stack gap="sm" className="flex-row items-center">
          <V2Text variant="label" className="text-foreground">
            {invoiceLabel}
          </V2Text>
          <V2Text variant="body" weight="medium">
            {wantsInvoice
              ? t("v2.garageCaseEntry.quote.yes", "Có")
              : t("v2.garageCaseEntry.quote.no", "Không")}
          </V2Text>
        </V2Stack>
      )}

      <V2Stack gap="sm" className="flex-row flex-wrap items-center">
        <V2Text variant="label" className="text-foreground">
          {insuranceLabel}
        </V2Text>
        {editable ? (
          <V2Switch
            aria-label={insuranceLabel}
            checked={quoteValues.isInsuranceVehicle}
            onCheckedChange={(checked) =>
              onQuoteChange?.(
                applyGarageCaseQuoteChange(
                  quoteValues,
                  "isInsuranceVehicle",
                  checked,
                ),
              )
            }
          />
        ) : (
          <V2Text variant="body" weight="medium">
            {quoteValues.isInsuranceVehicle
              ? t("v2.garageCaseEntry.quote.yes", "Có")
              : t("v2.garageCaseEntry.quote.no", "Không")}
          </V2Text>
        )}
        {compact ? (
          <V2InfoHint ariaLabel={insuranceLabel} content={insuranceHint} />
        ) : (
          <V2Text variant="caption" color="muted">
            {insuranceHint}
          </V2Text>
        )}
      </V2Stack>
    </V2Stack>
  );
}
