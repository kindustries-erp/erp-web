import * as React from "react";
import type { V2FilterOption } from "@/v2/shared/types/v2-table";
import type { InvoiceBranchRef, InvoiceRow } from "../domain/invoice.types";
import { InvoiceAmountSection } from "../components/organisms/invoice-amount-section";
import {
  InvoiceRelatedSection,
  type InvoiceMatchActions,
} from "../components/organisms/invoice-related-section";
import { InvoiceDetailInfoView } from "./InvoiceDetailInfoView";
import { InvoiceEditForm } from "./InvoiceEditForm";
import type { InvoiceDrawerState } from "./InvoiceShapeDetailDrawer.hook";

export interface InvoiceDrawerSidePanelProps {
  invoice: InvoiceRow;
  state: InvoiceDrawerState;
  /** Đang sửa và tab hiện tại có nút Lưu */
  editing: boolean;
  branchOptions: V2FilterOption[];
  branchMap?: ReadonlyMap<string, InvoiceBranchRef>;
  /** Có thanh PDF gốc ở tab Tài liệu & PDF thì không lặp thông tin tra cứu ở đây */
  hasOriginalPdf?: boolean;
  onOpenDocuments?: () => void;
  onOpenInvoice?: (id: string) => void;
  matching?: InvoiceMatchActions;
}

/** Cột phải của drawer: giá trị và công nợ, hóa đơn liên quan, thông tin chung hoặc form sửa. */
export const InvoiceDrawerSidePanel: React.FC<InvoiceDrawerSidePanelProps> = ({
  invoice,
  state,
  editing,
  branchOptions,
  branchMap,
  hasOriginalPdf = false,
  onOpenDocuments,
  onOpenInvoice,
  matching,
}) => (
  <div className="flex min-w-0 flex-col gap-4">
    {editing && (
      <InvoiceEditForm
        categoryId={state.categoryId}
        onCategoryIdChange={state.setCategoryId}
        direction={invoice.direction}
        branchIds={state.branchIds}
        onBranchIdsChange={state.setBranchIds}
        notes={state.notes}
        onNotesChange={state.setNotes}
        branchOptions={branchOptions}
        isPosted={state.isPosted}
      />
    )}
    <InvoiceAmountSection invoice={invoice} />
    <InvoiceRelatedSection
      invoice={invoice}
      onOpenInvoice={onOpenInvoice}
      matching={matching}
    />
    {!editing && (
      <InvoiceDetailInfoView
        invoice={invoice}
        branchMap={branchMap}
        hideLookup={hasOriginalPdf}
        onOpenDocuments={onOpenDocuments}
      />
    )}
  </div>
);
InvoiceDrawerSidePanel.displayName = "InvoiceDrawerSidePanel";
