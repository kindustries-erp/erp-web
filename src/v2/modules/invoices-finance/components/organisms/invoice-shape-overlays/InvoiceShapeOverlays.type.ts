import type { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2FilterOption } from "@/v2/shared/types/v2-table";
import type {
  InvoiceBranchRef,
  InvoiceDetailMode,
  InvoiceDetailTabKey,
  InvoiceRow,
  UpdateInvoicePayload,
} from "@/v2/core/invoices";

/** Phần state của trang mà lớp phủ cần (trang cấp cho organism, organism không import ngược trang) */
export interface InvoiceShapeOverlaysState {
  t: ReturnType<typeof useV2Translation>["t"];
  invoice?: InvoiceRow;
  overlay: { close: (key: string) => void };
  detailMode: InvoiceDetailMode;
  detailTab: InvoiceDetailTabKey;
  branchOptions: V2FilterOption[];
  branchMap: ReadonlyMap<string, InvoiceBranchRef>;
  canUpdate: boolean;
  savingDetail: boolean;
  handleSaveDetail: (payload: UpdateInvoicePayload) => Promise<void>;
  netOffTarget: InvoiceRow | null;
  setNetOffTarget: (row: InvoiceRow | null) => void;
  handleSelectNetOff: (
    items: { id: string; amount: number }[],
  ) => Promise<void>;
  deleteTarget: InvoiceRow | null;
  setDeleteTarget: (row: InvoiceRow | null) => void;
  deletingInvoice: boolean;
  handleConfirmDelete: () => Promise<void>;
}

export interface InvoiceShapeOverlaysProps {
  state: InvoiceShapeOverlaysState;
}
