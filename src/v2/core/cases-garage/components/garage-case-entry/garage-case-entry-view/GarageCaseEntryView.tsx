import * as React from "react";
import { DrawerSection, V2Stack } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail, GarageCasePlateLookup } from "../../../cases";
import type {
  GarageCaseEntryDraft,
  GarageCaseEntryErrors,
} from "../garageCaseEntryDraft.helper";
import type {
  GarageCaseHeaderDraft,
  GarageCaseHeaderKey,
} from "../garageCaseEntryHeader.helper";
import type { GarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import {
  activeGarageCaseLines,
  sumGarageEntryLinesTotals,
  type GarageCaseEntryLineDraft,
} from "../garageCaseEntryLines.helper";
import "../garageCaseEntry.locale";
import {
  GARAGE_CASE_CUSTOMER_HEADER_KEYS,
  GarageCaseEntryCustomer,
} from "../garage-case-entry-customer";
import { GarageCaseEntryHeader } from "../garage-case-entry-header";
import { GarageCaseEntryInsurer } from "../garage-case-entry-insurer";
import { resolveGarageCaseWantsInvoice } from "../garageCaseEntryInvoice.helper";
import {
  GarageCaseEntryLines,
  GarageCaseEntrySummaryTable,
} from "../garage-case-entry-lines";
import { GarageCaseEntryAside } from "./GarageCaseEntryAside";
import { GarageCaseEntryBillingRow } from "./GarageCaseEntryBillingRow";

/** Bố cục chế độ Nhập liệu. */
export enum GarageCaseEntryLayout {
  /** Các hàng xếp dọc, cả thân cuộn chung (drawer tạo phiếu, mobile). */
  FLOW = "flow",
  /** Từ `lg`: ô nhập phía trên đứng yên, bảng Hạng mục giãn hết phần còn lại và chỉ bảng cuộn. Cần khung cha flex-col có chiều cao (drawer `fillHeight`). */
  FIXED = "fixed",
}

/** Bản nháp đang sửa và các thao tác, do tầng module cấp. */
export interface GarageCaseEntryForm {
  draft: GarageCaseEntryDraft;
  errors: GarageCaseEntryErrors | null;
  onHeaderChange: (header: GarageCaseHeaderDraft) => void;
  onQuoteChange: (quote: GarageCaseQuoteDraft) => void;
  onLinesChange: (lines: GarageCaseEntryLineDraft[]) => void;
  onAddLine: (productTypeCode?: string) => void;
  /** Gợi ý biển số đã từng làm; chỉ form tạo phiếu cấp. */
  plateLookup?: GarageCasePlateLookup;
}

export interface GarageCaseEntryRevertTarget {
  lineId?: string;
  fields?: string[];
}

export interface GarageCaseEntryViewProps {
  record: GarageCaseDetail;
  /** Có là đang sửa; bỏ trống là chỉ xem. */
  form?: GarageCaseEntryForm;
  /** Về giá trị KGara (chỉ khi xem); bỏ trống thì ẩn nút. */
  onRevert?: (target: GarageCaseEntryRevertTarget) => void;
  /** Ô thêm ở đầu cột Thông tin báo giá (ví dụ Phân loại ERP khi tạo phiếu), do tầng module ghép. */
  quoteExtra?: React.ReactNode;
  /** Ẩn các field đã hiển thị trong Thông tin chung (drawer chi tiết). */
  excludeHeaderKeys?: ReadonlySet<GarageCaseHeaderKey>;
  /** Cột phải của hàng đầu (ví dụ Thông tin chung), do tầng module ghép. */
  topAside?: React.ReactNode;
  /** Cột phải của hàng dưới bảng hạng mục (ví dụ Thuộc tính, hiệu quả), do tầng module ghép. */
  bottomAside?: React.ReactNode;
  /** Phần cuối, trải hết chiều ngang (ví dụ Hiệu quả kinh doanh, Tổng kết), do tầng module ghép. */
  footer?: React.ReactNode;
  /** Khối ngay dưới bảng hạng mục (ví dụ Dịch vụ xuất hóa đơn), do tầng module ghép. */
  linesExtra?: React.ReactNode;
  /** Mặc định `FLOW`. `FIXED`: hàng Xuất HĐ & BH + Báo giá lên trên bảng, chỉ bảng Hạng mục cuộn. */
  layout?: GarageCaseEntryLayout;
}

/** Chế độ Nhập liệu: Hàng 1 (Khách + Xe + topAside), Hàng 2 (Hạng mục), Hàng 3 (Hóa đơn & BH + Báo giá + bottomAside), Cuối (footer). */
export function GarageCaseEntryView({
  record,
  form,
  onRevert,
  quoteExtra,
  excludeHeaderKeys,
  topAside,
  bottomAside,
  footer,
  linesExtra,
  layout = GarageCaseEntryLayout.FLOW,
}: GarageCaseEntryViewProps) {
  const fixed = layout === GarageCaseEntryLayout.FIXED;
  const { t } = useV2Translation();
  const headerExcludeKeys = React.useMemo(
    () =>
      new Set<GarageCaseHeaderKey>([
        ...GARAGE_CASE_CUSTOMER_HEADER_KEYS,
        "customerIdentityNumber",
        "insurerTaxCode",
        "insurerAddress",
        ...(excludeHeaderKeys ?? []),
      ]),
    [excludeHeaderKeys],
  );
  const wantsInvoice = form
    ? form.draft.quote.wantsInvoice
    : resolveGarageCaseWantsInvoice(record);
  const lineTotals = React.useMemo(
    () => sumGarageEntryLinesTotals(record.services, form?.draft.lines),
    [record.services, form?.draft.lines],
  );
  const customerRow = (
    <V2Stack gap="sm" className="xl:flex-row">
      <DrawerSection
        collapsible
        sectionKey="customer"
        className="min-w-0 xl:flex-1"
        title={t("v2.garageCaseEntry.customerTitle", "Thông tin khách hàng")}
      >
        <GarageCaseEntryCustomer
          record={record}
          headerDraft={form?.draft.header}
          quoteDraft={form?.draft.quote}
          headerErrors={form?.errors?.header}
          quoteErrors={form?.errors?.quote}
          onHeaderChange={form?.onHeaderChange}
          onQuoteChange={form?.onQuoteChange}
          onRevertHeader={onRevert && ((key) => onRevert({ fields: [key] }))}
          plateLookup={form?.plateLookup}
        >
          <GarageCaseEntryInsurer record={record} form={form} />
        </GarageCaseEntryCustomer>
      </DrawerSection>
      <DrawerSection
        collapsible
        sectionKey="header"
        className="min-w-0 xl:w-[24rem] xl:flex-none"
        title={t("v2.garageCaseEntry.headerTitle", "Thông tin xe")}
      >
        <GarageCaseEntryHeader
          record={record}
          draft={form?.draft.header}
          errors={form?.errors?.header}
          quoteDraft={form?.draft.quote}
          quoteErrors={form?.errors?.quote}
          excludeKeys={headerExcludeKeys}
          onChange={form?.onHeaderChange}
          onQuoteChange={form?.onQuoteChange}
          onRevert={onRevert && ((key) => onRevert({ fields: [key] }))}
          plateLookup={form?.plateLookup}
        />
      </DrawerSection>
      <GarageCaseEntryAside>{topAside}</GarageCaseEntryAside>
    </V2Stack>
  );
  const billingRow = (
    <GarageCaseEntryBillingRow
      record={record}
      form={form}
      lineTotals={lineTotals}
      quoteExtra={quoteExtra}
      aside={bottomAside}
    />
  );
  const footerBlock = footer ? <V2Stack gap="sm">{footer}</V2Stack> : null;
  const linesSection = (
    <DrawerSection
      collapsible
      sectionKey="lines"
      className={cn(fixed && "lg:min-h-[18rem] lg:flex-1")}
      bodyClassName={cn(fixed && "lg:overflow-hidden")}
      title={
        record.separateInvoiceLines
          ? t("v2.garageCaseInvoiceLines.actualTitle", "Dịch vụ thực làm")
          : t("v2.garageCaseEntry.linesTitle", "Hạng mục")
      }
      count={
        (form?.draft.lines ?? activeGarageCaseLines(record.services)).length
      }
    >
      <GarageCaseEntryLines
        lines={record.services}
        drafts={form?.draft.lines}
        errors={form?.errors?.lines}
        showTax={wantsInvoice}
        showCost
        origin={record.origin}
        onChange={form?.onLinesChange}
        onAdd={form?.onAddLine}
        onRevertLine={onRevert && ((lineId) => onRevert({ lineId }))}
        fillHeight={fixed}
        renderSummary={(sync) => (
          <GarageCaseEntrySummaryTable
            record={record}
            quoteDraft={form?.draft.quote}
            quoteErrors={form?.errors?.quote}
            preTaxAmount={lineTotals.beforeTax}
            linesWithTax={lineTotals.withTax}
            showTax={wantsInvoice}
            showCost
            onQuoteChange={form?.onQuoteChange}
            {...sync}
          />
        )}
      />
    </DrawerSection>
  );
  if (fixed)
    return (
      <V2Stack
        gap="sm"
        className="lg:min-h-0 lg:flex-1"
        data-testid="garage-case-entry-view"
      >
        <V2Stack gap="sm" className="lg:shrink-0">
          {customerRow}
          {billingRow}
        </V2Stack>
        {linesSection}
        {linesExtra || footerBlock ? (
          <V2Stack gap="sm" className="lg:shrink-0">
            {linesExtra}
            {footerBlock}
          </V2Stack>
        ) : null}
      </V2Stack>
    );
  return (
    <V2Stack gap="sm" data-testid="garage-case-entry-view">
      {customerRow}
      {linesSection}
      {linesExtra}
      {billingRow}
      {footerBlock}
    </V2Stack>
  );
}
