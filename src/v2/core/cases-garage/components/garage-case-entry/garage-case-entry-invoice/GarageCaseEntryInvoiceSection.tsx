import * as React from "react";
import { DrawerSection } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  createGarageCaseQuoteDraft,
  type GarageCaseQuoteDraft,
  type GarageCaseQuoteKey,
} from "../garageCaseEntryQuote.helper";
import type { GarageCaseHeaderKey } from "../garageCaseEntryHeader.helper";
import "../garageCaseEntry.locale";
import {
  GarageCaseEntryInvoice,
  type GarageCaseEntryInvoiceProps,
} from "./GarageCaseEntryInvoice";
import { GarageCaseEntryInvoiceControls } from "./GarageCaseEntryInvoiceControls";

/** Các ô nhập nằm trong phần này: chỉ ô sai ở đây mới làm phần tự mở. */
const INVOICE_HEADER_KEYS: readonly GarageCaseHeaderKey[] = [
  "voucherCustomerName",
  "customerIdentityNumber",
  "payerName",
  "insurerTaxCode",
  "insurerAddress",
];
const INVOICE_QUOTE_KEYS: readonly GarageCaseQuoteKey[] = [
  "taxCode",
  "customerAddress",
];

export interface GarageCaseEntryInvoiceSectionProps extends GarageCaseEntryInvoiceProps {
  wantsInvoice: boolean;
  onQuoteChange?: (draft: GarageCaseQuoteDraft) => void;
  /** Khối thêm ở cuối phần mở rộng (ví dụ Hóa đơn nháp), do tầng module ghép. */
  children?: React.ReactNode;
}

/** Phần "Xuất hóa đơn" dưới bảng hạng mục: luôn thu gọn, tick (hoặc xe bảo hiểm) thì bấm mở được. */
export function GarageCaseEntryInvoiceSection({
  wantsInvoice,
  children,
  ...props
}: GarageCaseEntryInvoiceSectionProps) {
  const { t } = useV2Translation();
  const [folded, setFolded] = React.useState(true);
  const hasError =
    INVOICE_HEADER_KEYS.some((key) => props.headerErrors?.includes(key)) ||
    INVOICE_QUOTE_KEYS.some((key) => props.quoteErrors?.includes(key));
  return (
    <DrawerSection
      sectionKey="insurance"
      className="shrink-0"
      collapsible={wantsInvoice}
      // Có ô sai trong phần này thì mở để thấy ô báo đỏ.
      collapsed={!wantsInvoice || (folded && !hasError)}
      onToggleCollapse={() => setFolded((current) => !current)}
      title={t(
        "v2.garageCaseEntry.invoiceSectionTitle",
        "Thông tin xuất hóa đơn",
      )}
      titleExtra={
        <GarageCaseEntryInvoiceControls
          compact
          editable={Boolean(props.quoteDraft && props.onQuoteChange)}
          wantsInvoice={wantsInvoice}
          quoteValues={
            props.quoteDraft ?? createGarageCaseQuoteDraft(props.record)
          }
          onQuoteChange={(next) => {
            // Bỏ tick rồi tick lại vẫn bắt đầu ở trạng thái thu gọn.
            if (!next.wantsInvoice) setFolded(true);
            props.onQuoteChange?.(next);
          }}
          t={t}
        />
      }
    >
      {wantsInvoice && (
        <>
          <GarageCaseEntryInvoice {...props} />
          {children}
        </>
      )}
    </DrawerSection>
  );
}
