import * as React from "react";
import { DrawerSection, V2Stack } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail } from "../../../cases";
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
  sumGarageEntryLinesBeforeTax,
  type GarageCaseEntryLineDraft,
} from "../garageCaseEntryLines.helper";
import "../garageCaseEntry.locale";
import {
  GARAGE_CASE_CUSTOMER_HEADER_KEYS,
  GARAGE_CASE_CUSTOMER_QUOTE_KEYS,
  GarageCaseEntryCustomer,
} from "../garage-case-entry-customer";
import {
  GARAGE_CASE_VEHICLE_QUOTE_KEYS,
  GarageCaseEntryHeader,
} from "../garage-case-entry-header";
import { GarageCaseEntryLines } from "../garage-case-entry-lines";
import { GarageCaseEntryQuote } from "../garage-case-entry-quote";
import { GarageQuoteSummary } from "../../garage-case-quote";

/** Bản nháp đang sửa và các thao tác, do tầng module cấp. */
export interface GarageCaseEntryForm {
  draft: GarageCaseEntryDraft;
  errors: GarageCaseEntryErrors | null;
  onHeaderChange: (header: GarageCaseHeaderDraft) => void;
  onQuoteChange: (quote: GarageCaseQuoteDraft) => void;
  onLinesChange: (lines: GarageCaseEntryLineDraft[]) => void;
  onAddLine: (productTypeCode?: string) => void;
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
  /** Cơ cấu chi phí (tải riêng) hiển thị cùng tổng kết báo giá bên dưới bảng hạng mục. */
  summaryExtra?: React.ReactNode;
  /** Ẩn các field đã hiển thị trong Thông tin chung (drawer chi tiết). */
  excludeHeaderKeys?: ReadonlySet<GarageCaseHeaderKey>;
}

/**
 * Chế độ Nhập liệu, mỗi phần một section thu gọn được: thông tin phiếu và thông tin báo giá nằm ngang hàng
 * (từ màn `xl`: thông tin phiếu chiếm phần còn lại, báo giá là cột hẹp cố định kiểu panel KGara, hai section cao
 * bằng nhau; màn hẹp hơn xếp dọc), bên dưới là bảng hạng mục.
 */
export function GarageCaseEntryView({
  record,
  form,
  onRevert,
  quoteExtra,
  summaryExtra,
  excludeHeaderKeys,
}: GarageCaseEntryViewProps) {
  const { t } = useV2Translation();
  const headerExcludeKeys = React.useMemo(() => {
    const next = new Set(GARAGE_CASE_CUSTOMER_HEADER_KEYS);
    if (excludeHeaderKeys) {
      for (const k of excludeHeaderKeys) next.add(k);
    }
    return next;
  }, [excludeHeaderKeys]);
  const quoteExcludeKeys = React.useMemo(
    () =>
      new Set([
        ...GARAGE_CASE_CUSTOMER_QUOTE_KEYS,
        ...GARAGE_CASE_VEHICLE_QUOTE_KEYS,
      ]),
    [],
  );
  return (
    <V2Stack gap="sm" data-testid="garage-case-entry-view">
      <DrawerSection
        collapsible
        sectionKey="customer"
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
        />
      </DrawerSection>
      <V2Stack gap="sm" className="xl:flex-row">
        <DrawerSection
          collapsible
          sectionKey="header"
          className="min-w-0 xl:flex-1"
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
            preTaxAmount={sumGarageEntryLinesBeforeTax(
              record.services,
              form?.draft.lines,
            )}
            onChange={form?.onQuoteChange}
          />
        </DrawerSection>
      </V2Stack>
      <DrawerSection
        collapsible
        sectionKey="lines"
        title={t("v2.garageCaseEntry.linesTitle", "Hạng mục")}
        count={
          (form?.draft.lines ?? activeGarageCaseLines(record.services)).length
        }
      >
        <GarageCaseEntryLines
          lines={record.services}
          drafts={form?.draft.lines}
          errors={form?.errors?.lines}
          onChange={form?.onLinesChange}
          onAdd={form?.onAddLine}
          onRevertLine={onRevert && ((lineId) => onRevert({ lineId }))}
        />
      </DrawerSection>
      <DrawerSection
        collapsible
        sectionKey="summary"
        title={t(
          "v2.garageCaseEntry.summaryTitle",
          "Tổng kết & cơ cấu chi phí",
        )}
      >
        <V2Stack gap="sm">
          {summaryExtra}
          <GarageQuoteSummary record={record} />
        </V2Stack>
      </DrawerSection>
    </V2Stack>
  );
}
