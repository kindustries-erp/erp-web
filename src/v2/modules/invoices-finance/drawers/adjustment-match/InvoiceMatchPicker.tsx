import * as React from "react";
import type { InvoiceMatchInvoice } from "@/v2/core/invoices";
import {
  V2AlertBanner,
  V2Button,
  V2Modal,
  V2Text,
} from "@/v2/shared/components";
import { V2SearchInput } from "@/v2/shared/components/molecules/v2-search-input";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useMatchCandidatesQuery } from "../../api/queries/useInvoiceAdjustmentQueries";
import { InvoiceMatchInvoiceInfo } from "./InvoiceMatchInvoiceInfo";

const K = "v2.invoices.adjustmentMatch";

interface InvoiceMatchPickerProps {
  adjusting: InvoiceMatchInvoice;
  onPick: (original: InvoiceMatchInvoice) => void;
  onClose: () => void;
}

/** Tìm và chọn hóa đơn gốc cho một hóa đơn điều chỉnh (mount khi mở). */
export const InvoiceMatchPicker: React.FC<InvoiceMatchPickerProps> = ({
  adjusting,
  onPick,
  onClose,
}) => {
  const { t } = useV2Translation();
  const [search, setSearch] = React.useState("");
  const { data, error, isPending } = useMatchCandidatesQuery(
    adjusting.id,
    search.trim(),
  );

  return (
    <V2Modal
      open
      onOpenChange={(next) => !next && onClose()}
      title={t(`${K}.pickerTitle`, { no: adjusting.invoiceNo })}
      size="lg"
      className="z-[700]"
      overlayClassName="z-[699]"
    >
      <div className="flex flex-col gap-3">
        <V2SearchInput
          className="sm:w-full sm:focus-within:w-full lg:w-full"
          inputClassName="h-11 text-[16px] sm:h-9 sm:text-sm"
          value={search}
          placeholder={t(`${K}.search`, "Tìm số HĐ, ký hiệu, đối tác...")}
          onChange={setSearch}
        />
        {error ? (
          <V2AlertBanner>
            {extractV2ApiError(error, t(`${K}.candidatesFailed`))}
          </V2AlertBanner>
        ) : !data?.length ? (
          <V2Text variant="body-sm" color="muted">
            {t(isPending ? `${K}.loading` : `${K}.noCandidates`)}
          </V2Text>
        ) : (
          <ul className="flex max-h-[50vh] flex-col divide-y divide-border overflow-y-auto">
            {data.map((invoice) => (
              <li key={invoice.id} className="flex items-center gap-3 py-2">
                <div className="min-w-0 flex-1">
                  <InvoiceMatchInvoiceInfo invoice={invoice} />
                </div>
                <V2Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-h-11 shrink-0 sm:min-h-0"
                  aria-label={`${t(`${K}.select`, "Chọn")} ${invoice.invoiceNo}`}
                  onClick={() => onPick(invoice)}
                >
                  {t(`${K}.select`, "Chọn")}
                </V2Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </V2Modal>
  );
};
InvoiceMatchPicker.displayName = "InvoiceMatchPicker";
