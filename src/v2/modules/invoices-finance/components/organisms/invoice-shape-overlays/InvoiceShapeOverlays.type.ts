import type { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2FilterOption } from "@/v2/shared/types/v2-table";
import type { V2DockedSlotControls } from "@/v2/shared/hooks/useV2DockedDrawerSlots";
import type {
  InvoiceBranchRef,
  InvoiceDetailMode,
  InvoiceDetailTabKey,
  InvoiceRow,
  UpdateInvoicePayload,
} from "@/v2/core/invoices";

export interface InvoiceDrawerSlotTarget {
  id: string;
  mode: InvoiceDetailMode;
  tab: InvoiceDetailTabKey;
}

/** Phần state của trang mà lớp phủ cần (trang cấp cho organism, organism không import ngược trang) */
export interface InvoiceShapeOverlaysState {
  t: ReturnType<typeof useV2Translation>["t"];
  invoice?: InvoiceRow;
  detailId?: string;
  renderDrawers?: (
    renderFn: (
      target: InvoiceDrawerSlotTarget,
      controls: V2DockedSlotControls<InvoiceDrawerSlotTarget>,
    ) => React.ReactNode,
  ) => React.ReactNode[];
  overlay: { close: (key: string) => void };
  detailMode: InvoiceDetailMode;
  detailTab: InvoiceDetailTabKey;
  branchOptions: V2FilterOption[];
  branchMap: ReadonlyMap<string, InvoiceBranchRef>;
  canUpdate: boolean;
  savingDetail: boolean;
  handleSaveDetail: (
    payload: UpdateInvoicePayload,
    targetId?: string,
  ) => Promise<void>;
  deleteTarget: InvoiceRow | null;
  setDeleteTarget: (row: InvoiceRow | null) => void;
  deletingInvoice: boolean;
  handleConfirmDelete: () => Promise<void>;
  bulkCategory: { ids: string[]; direction: "IN" | "OUT" } | null;
  setBulkCategory: (target: null) => void;
  savingCategory: boolean;
  handleBulkCategory: (categoryId: string | null) => Promise<void>;
  setSelected: (ids: string[]) => void;
  compareIds?: string[] | null;
  openCompare?: (ids: string[]) => void;
  closeCompare?: () => void;
  openDetail?: (
    id: string,
    mode?: InvoiceDetailMode,
    tab?: InvoiceDetailTabKey,
  ) => void;
}

export interface InvoiceShapeOverlaysProps {
  state: InvoiceShapeOverlaysState;
}
