import type * as React from "react";
import type {
  DrawerAction,
  V2DropdownEntry,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import type { V2FilterOption } from "@/v2/shared/types/v2-table";
import type {
  InvoiceBranchRef,
  InvoiceDetailMode,
  InvoiceDetailTabKey,
  InvoiceRow,
  UpdateInvoicePayload,
} from "../domain/invoice.types";
import type { InvoiceItemsState } from "../components/organisms/invoice-items-section";
import type { InvoiceMatchActions } from "../components/organisms/invoice-related-section";

/** Phần cấn trừ trong tab con Chứng từ liên kết, do module cấp. */
export interface InvoiceDrawerNetoffTab {
  content: React.ReactNode;
  /** Số khoản đang cấn, hiện cạnh tên phần */
  count?: number;
  /** Liên kết tra cứu dòng tiền, không trừ công nợ */
  links?: React.ReactNode;
  linksCount?: number;
  /** Nút ở footer khi đang mở phần cấn trừ. */
  actions?: DrawerAction[];
  /** Còn phiếu nháp chưa cấn: đóng drawer phải hỏi. */
  dirty?: boolean;
}

/** Nội dung cần gọi API, module cấp. Thiếu mục nào thì tab tương ứng ẩn. */
export interface InvoiceDrawerPanels {
  accounting?: React.ReactNode;
  /** Sơ đồ chứng từ liên kết, một phần của tab con Chứng từ liên kết */
  traceability?: React.ReactNode;
  /** Danh sách hóa đơn cùng đối tác */
  partnerInvoices?: React.ReactNode;
  /** Bảng kê dòng hàng của các hóa đơn cùng đối tác */
  partnerLines?: React.ReactNode;
  /** Phân tích công nợ với đối tác */
  partnerDebt?: React.ReactNode;
  history?: React.ReactNode;
  historyCount?: number;
}

export interface InvoiceShapeDetailDrawerProps {
  invoice?: InvoiceRow;
  invoiceId?: string;
  loading?: boolean;
  error?: string | null;
  open: boolean;
  onClose: () => void;
  initialTab?: InvoiceDetailTabKey;
  mode?: InvoiceDetailMode;
  branchOptions?: V2FilterOption[];
  branchMap?: ReadonlyMap<string, InvoiceBranchRef>;
  canEdit?: boolean;
  saving?: boolean;
  onSave?: (payload: UpdateInvoicePayload) => Promise<void>;
  /** Không truyền thì không có phần cấn trừ. */
  netoffTab?: InvoiceDrawerNetoffTab;
  panels?: InvoiceDrawerPanels;
  /** Mục của menu "Thao tác" ở footer */
  menuItems?: V2DropdownEntry[];
  /** Thanh PDF gốc ở tab con Tài liệu & PDF (module cấp dữ liệu và hành động). */
  originalPdfSection?: React.ReactNode;
  /** Dòng hàng tải riêng khi `invoice` lấy từ danh sách; bỏ trống thì dùng `invoice.items`. */
  itemsState?: InvoiceItemsState;
  onTabChange?: (tab: InvoiceDetailTabKey) => void;
  /** Mở hóa đơn khác (hóa đơn gốc, hóa đơn điều chỉnh/thay thế) */
  onOpenInvoice?: (id: string) => void;
  /** Ghép, bỏ ghép hóa đơn điều chỉnh; bỏ trống thì chỉ xem */
  matching?: InvoiceMatchActions;
}
