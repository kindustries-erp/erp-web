import * as React from "react";
import type { V2FilterOption } from "@/v2/shared/types/v2-table";
import type { InvoiceBranchRef, InvoiceRow } from "../domain/invoice.types";
import { InvoiceRelatedSection } from "../components/organisms/invoice-related-section";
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
  originalPdfSection?: React.ReactNode;
  onOpenInvoice?: (id: string) => void;
}

/** Cột phải của drawer: hóa đơn gốc, hóa đơn liên quan, thông tin chung hoặc form sửa. */
export const InvoiceDrawerSidePanel: React.FC<InvoiceDrawerSidePanelProps> = ({
  invoice,
  state,
  editing,
  branchOptions,
  branchMap,
  originalPdfSection,
  onOpenInvoice,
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
    {originalPdfSection}
    <InvoiceRelatedSection invoice={invoice} onOpenInvoice={onOpenInvoice} />
    {!editing && (
      <InvoiceDetailInfoView
        invoice={invoice}
        branchMap={branchMap}
        hideLookup={Boolean(originalPdfSection)}
      />
    )}
  </div>
);
InvoiceDrawerSidePanel.displayName = "InvoiceDrawerSidePanel";
