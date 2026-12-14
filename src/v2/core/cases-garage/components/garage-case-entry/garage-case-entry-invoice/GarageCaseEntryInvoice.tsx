import { V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail } from "../../../cases";
import { GarageCaseFlagField } from "../../garage-case-config-form/garage-case-flag-field";
import { resolveGarageCaseWantsInvoice } from "../garageCaseEntryInvoice.helper";
import {
  applyGarageCaseQuoteChange,
  type GarageCaseQuoteDraft,
} from "../garageCaseEntryQuote.helper";
import "../garageCaseEntry.locale";

export interface GarageCaseEntryInvoiceProps {
  record: GarageCaseDetail;
  /** Có bản nháp là đang sửa; bỏ trống là chỉ xem. */
  draft?: GarageCaseQuoteDraft;
  onChange?: (draft: GarageCaseQuoteDraft) => void;
}

/** Ô chọn "Xuất hóa đơn" dưới bảng hạng mục; tự bật khi có dòng có thuế (`applyGarageCaseLinesChange`). */
export function GarageCaseEntryInvoice({
  record,
  draft,
  onChange,
}: GarageCaseEntryInvoiceProps) {
  const { t } = useV2Translation();
  const label = t("v2.garageCaseEntry.wantsInvoice", "Xuất hóa đơn");
  if (!draft || !onChange)
    return (
      <V2Stack
        gap="sm"
        className="mt-2 flex-row items-center"
        data-testid="garage-case-entry-invoice"
      >
        <V2Text variant="label" className="text-foreground">
          {label}
        </V2Text>
        <V2Text variant="body" weight="medium">
          {resolveGarageCaseWantsInvoice(record)
            ? t("v2.garageCaseEntry.quote.yes", "Có")
            : t("v2.garageCaseEntry.quote.no", "Không")}
        </V2Text>
      </V2Stack>
    );
  return (
    <V2Stack className="mt-2" data-testid="garage-case-entry-invoice">
      <GarageCaseFlagField
        label={label}
        hint={t(
          "v2.garageCaseEntry.wantsInvoiceHint",
          "Tự bật khi có hạng mục nhập thuế suất",
        )}
        checked={draft.wantsInvoice}
        onChange={(checked) =>
          onChange(applyGarageCaseQuoteChange(draft, "wantsInvoice", checked))
        }
      />
    </V2Stack>
  );
}
