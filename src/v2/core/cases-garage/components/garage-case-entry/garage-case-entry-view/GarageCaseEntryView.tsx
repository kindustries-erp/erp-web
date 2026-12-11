import type * as React from "react";
import { DrawerSection, V2Stack } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail } from "../../../cases";
import type {
  GarageCaseEntryDraft,
  GarageCaseEntryErrors,
} from "../garageCaseEntryDraft.helper";
import type { GarageCaseHeaderDraft } from "../garageCaseEntryHeader.helper";
import type { GarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import {
  activeGarageCaseLines,
  sumGarageEntryLinesBeforeTax,
  type GarageCaseEntryLineDraft,
} from "../garageCaseEntryLines.helper";
import "../garageCaseEntry.locale";
import { GarageCaseEntryHeader } from "../garage-case-entry-header";
import { GarageCaseEntryLines } from "../garage-case-entry-lines";
import { GarageCaseEntryQuote } from "../garage-case-entry-quote";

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
}: GarageCaseEntryViewProps) {
  const { t } = useV2Translation();
  return (
    <V2Stack gap="sm" data-testid="garage-case-entry-view">
      <V2Stack gap="sm" className="xl:flex-row">
        <DrawerSection
          collapsible
          className="min-w-0 xl:flex-1"
          title={t("v2.garageCaseEntry.headerTitle", "Thông tin phiếu")}
        >
          <GarageCaseEntryHeader
            record={record}
            draft={form?.draft.header}
            errors={form?.errors?.header}
            onChange={form?.onHeaderChange}
            onRevert={onRevert && ((key) => onRevert({ fields: [key] }))}
          />
        </DrawerSection>
        <DrawerSection
          collapsible
          className="min-w-0 xl:w-[24rem] xl:flex-none"
          title={t("v2.garageCaseEntry.quoteTitle", "Thông tin báo giá")}
        >
          {quoteExtra}
          <GarageCaseEntryQuote
            record={record}
            draft={form?.draft.quote}
            errors={form?.errors?.quote}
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
    </V2Stack>
  );
}
