import * as React from "react";
import { EyeOff } from "lucide-react";
import { DrawerSection, V2Button } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { GarageCaseHeaderKey } from "../garageCaseEntryHeader.helper";
import {
  activeGarageCaseLines,
  sumGarageEntryLinesTotals,
} from "../garageCaseEntryLines.helper";
import { findGarageCaseTaxErrorLines } from "../garageCaseEntryTax.helper";
import "../garageCaseEntry.locale";
import { GARAGE_CASE_CUSTOMER_HEADER_KEYS } from "../garage-case-entry-customer";
import { GarageCaseInternalModal } from "../garage-case-entry-internal";
import { GarageCaseEntryInvoiceSection } from "../garage-case-entry-invoice";
import { GarageCaseEntryLines } from "../garage-case-entry-lines";
import {
  GarageCaseEntryMoreDrawer,
  summarizeGarageCaseMore,
} from "../garage-case-entry-more";
import { GarageCaseEntryQuote } from "../garage-case-entry-quote";
import { GarageCaseEntryTopBar } from "../garage-case-entry-top-bar";
import { GarageCaseEntryTotals } from "../garage-case-entry-totals";
import { resolveGarageCaseWantsInvoice } from "../garageCaseEntryInvoice.helper";
import type { GarageCaseEntryViewProps } from "./GarageCaseEntryView.type";
import { buildGarageCaseQuoteExcludeKeys } from "./garageCaseEntryView.helper";
import { useGarageCaseFixedLayout } from "./useGarageCaseFixedLayout";
import { useGarageCaseInvoiceTax } from "./useGarageCaseInvoiceTax";

export type {
  GarageCaseEntryForm,
  GarageCaseEntryRevertTarget,
  GarageCaseEntryViewProps,
} from "./GarageCaseEntryView.type";

/**
 * Phiếu dịch vụ trong một màn hình: hàng đầu (biển số, khách, bảo hiểm), bên trái là Hạng mục và Xuất hóa đơn, bên
 * phải là Thông tin báo giá kèm tổng tiền. Ô ít nhập ở drawer "Thông tin khác", giá vốn ở modal "Nội bộ". Cửa sổ đủ
 * lớn thì chỉ bảng và cột báo giá cuộn; còn lại cuộn cả trang.
 */
export function GarageCaseEntryView({
  record,
  form: formProp,
  onRevert,
  notice,
  quoteExtra,
  moreExtra,
  excludeHeaderKeys,
  invoiceExtra,
  internalPrint,
}: GarageCaseEntryViewProps) {
  const { t } = useV2Translation();
  const fixed = useGarageCaseFixedLayout();
  const { form, modal: taxModal } = useGarageCaseInvoiceTax(record, formProp);
  const [moreOpen, setMoreOpen] = React.useState(false);
  const [internalOpen, setInternalOpen] = React.useState(false);
  const vehicleExcludeKeys = React.useMemo(
    () =>
      new Set<string>([
        ...GARAGE_CASE_CUSTOMER_HEADER_KEYS,
        "licensePlate",
        // Đã có ở khung đầu phiếu.
        "chassisNumber",
        "engineNumber",
        ...(excludeHeaderKeys ?? []),
      ]),
    [excludeHeaderKeys],
  );
  const quoteExcludeKeys = React.useMemo(
    () => buildGarageCaseQuoteExcludeKeys(),
    [],
  );
  const lines = form?.draft.lines;
  const wantsInvoice = form
    ? form.draft.quote.wantsInvoice
    : resolveGarageCaseWantsInvoice(record);
  const totals = React.useMemo(
    () => sumGarageEntryLinesTotals(record.services, lines),
    [record.services, lines],
  );
  const amounts = {
    preTaxAmount: totals.beforeTax,
    linesWithTax: totals.withTax,
  };
  const more = summarizeGarageCaseMore(record, form?.draft, form?.errors);
  // Báo từ lần Lưu trước, dòng nào bổ sung thuế rồi thì hết đỏ.
  const taxErrors =
    form?.errors?.taxLines && findGarageCaseTaxErrorLines(form.draft, record);
  const revertField =
    onRevert && ((key: GarageCaseHeaderKey) => onRevert({ fields: [key] }));
  const internalLabel = t("v2.garageCaseEntry.internal.button", "Nội bộ");

  return (
    <div
      className={cn("flex min-w-0 flex-col", fixed && "min-h-0 flex-1")}
      data-testid="garage-case-entry-view"
      data-layout={fixed ? "fixed" : "scroll"}
    >
      {notice}
      <GarageCaseEntryTopBar
        record={record}
        form={form}
        onRevertField={revertField}
        onOpenMore={() => setMoreOpen(true)}
        moreCount={more.count}
        moreError={more.invalid}
      />
      <div
        className={cn(
          "flex min-w-0 flex-col gap-x-3 xl:flex-row",
          fixed && "min-h-0 flex-1",
        )}
      >
        <div
          className={cn(
            "flex min-w-0 flex-col xl:flex-1",
            fixed && "min-h-0 overflow-y-auto scrollbar-thin",
          )}
        >
          <DrawerSection
            collapsible
            sectionKey="lines"
            fillHeight={fixed}
            // Mở phần xuất hóa đơn thì cột trái cuộn, bảng không bị ép còn một dòng.
            className={
              fixed
                ? wantsInvoice
                  ? "min-h-[26rem]"
                  : "min-h-[18rem]"
                : undefined
            }
            title={
              record.separateInvoiceLines
                ? t("v2.garageCaseInvoiceLines.actualTitle", "Dịch vụ thực làm")
                : t("v2.garageCaseEntry.linesTitle", "Hạng mục")
            }
            count={(lines ?? activeGarageCaseLines(record.services)).length}
            titleExtra={
              <V2Button
                type="button"
                size="xs"
                variant="outline"
                leftIcon={<EyeOff className="size-3.5" />}
                onClick={() => setInternalOpen(true)}
              >
                {internalLabel}
              </V2Button>
            }
          >
            <GarageCaseEntryLines
              compact
              fillHeight={fixed}
              lines={record.services}
              drafts={lines}
              errors={form?.errors?.lines}
              taxErrors={taxErrors}
              showTax={wantsInvoice}
              origin={record.origin}
              onChange={form?.onLinesChange}
              onAdd={form?.onAddLine}
              onRevertLine={onRevert && ((lineId) => onRevert({ lineId }))}
            />
          </DrawerSection>
          <GarageCaseEntryInvoiceSection
            record={record}
            wantsInvoice={wantsInvoice}
            headerDraft={form?.draft.header}
            quoteDraft={form?.draft.quote}
            headerErrors={form?.errors?.header}
            quoteErrors={form?.errors?.quote}
            onHeaderChange={form?.onHeaderChange}
            onQuoteChange={form?.onQuoteChange}
            {...amounts}
          >
            {invoiceExtra}
          </GarageCaseEntryInvoiceSection>
        </div>
        <div
          className={cn(
            "min-w-0 xl:w-[22rem] xl:flex-none",
            fixed && "min-h-0 overflow-y-auto scrollbar-thin",
          )}
        >
          <DrawerSection
            collapsible
            sectionKey="quote"
            title={t("v2.garageCaseEntry.quoteTitle", "Thông tin báo giá")}
          >
            {quoteExtra}
            <GarageCaseEntryQuote
              record={record}
              draft={form?.draft.quote}
              errors={form?.errors?.quote}
              excludeKeys={quoteExcludeKeys}
              preTaxAmount={totals.beforeTax}
              onChange={form?.onQuoteChange}
            />
            <GarageCaseEntryTotals
              record={record}
              draft={form?.draft.quote}
              errors={form?.errors?.quote}
              showTax={wantsInvoice}
              onChange={form?.onQuoteChange}
              {...amounts}
            />
          </DrawerSection>
        </div>
      </div>
      {taxModal}
      {moreOpen && (
        <GarageCaseEntryMoreDrawer
          open
          onClose={() => setMoreOpen(false)}
          record={record}
          form={form}
          onRevertField={revertField}
          excludeHeaderKeys={vehicleExcludeKeys}
        >
          {moreExtra}
        </GarageCaseEntryMoreDrawer>
      )}
      {(internalOpen || internalPrint?.open) && (
        <GarageCaseInternalModal
          record={record}
          form={form}
          print={internalPrint?.open ? internalPrint : undefined}
          onClose={() => {
            setInternalOpen(false);
            internalPrint?.onClose();
          }}
        />
      )}
    </div>
  );
}
