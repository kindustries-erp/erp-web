import * as React from "react";
import { DrawerSection, V2Stack } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail } from "../../../cases";
import "../garageCaseEntry.locale";
import { GarageCaseEntryInvoice } from "../garage-case-entry-invoice";
import { GarageCaseEntryQuote } from "../garage-case-entry-quote";
import { GarageCaseEntryAside } from "./GarageCaseEntryAside";
import { buildGarageCaseQuoteExcludeKeys } from "./garageCaseEntryView.helper";
import type { GarageCaseEntryForm } from "./GarageCaseEntryView";

export interface GarageCaseEntryBillingRowProps {
  record: GarageCaseDetail;
  form?: GarageCaseEntryForm;
  /** Tổng trước thuế và sau thuế của các dòng hạng mục (đang sửa thì theo bản nháp). */
  lineTotals: { beforeTax: number; withTax: number };
  quoteExtra?: React.ReactNode;
  aside?: React.ReactNode;
}

/** Hàng "Xuất hóa đơn & Bảo hiểm" + "Thông tin báo giá" (+ cột phụ) của chế độ Nhập liệu. */
export function GarageCaseEntryBillingRow({
  record,
  form,
  lineTotals,
  quoteExtra,
  aside,
}: GarageCaseEntryBillingRowProps) {
  const { t } = useV2Translation();
  const quoteExcludeKeys = React.useMemo(
    () => buildGarageCaseQuoteExcludeKeys(),
    [],
  );
  return (
    <V2Stack gap="sm" className="xl:flex-row">
      <DrawerSection
        collapsible
        sectionKey="insurance"
        className="min-w-0 xl:flex-1"
        title={t(
          "v2.garageCaseEntry.invoiceInsuranceSectionTitle",
          "Xuất hóa đơn & Bảo hiểm",
        )}
      >
        <GarageCaseEntryInvoice
          record={record}
          headerDraft={form?.draft.header}
          quoteDraft={form?.draft.quote}
          headerErrors={form?.errors?.header}
          quoteErrors={form?.errors?.quote}
          preTaxAmount={lineTotals.beforeTax}
          linesWithTax={lineTotals.withTax}
          onHeaderChange={form?.onHeaderChange}
          onQuoteChange={form?.onQuoteChange}
        />
      </DrawerSection>
      <DrawerSection
        collapsible
        sectionKey="quote"
        className="min-w-0 xl:w-[24rem] xl:flex-none"
        title={t("v2.garageCaseEntry.quoteTitle", "Thông tin báo giá")}
      >
        {quoteExtra}
        <GarageCaseEntryQuote
          record={record}
          draft={form?.draft.quote}
          errors={form?.errors?.quote}
          excludeKeys={quoteExcludeKeys}
          preTaxAmount={lineTotals.beforeTax}
          onChange={form?.onQuoteChange}
        />
      </DrawerSection>
      <GarageCaseEntryAside>{aside}</GarageCaseEntryAside>
    </V2Stack>
  );
}
