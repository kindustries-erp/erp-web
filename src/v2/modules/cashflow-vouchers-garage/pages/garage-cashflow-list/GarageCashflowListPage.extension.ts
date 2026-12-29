import type * as React from "react";
import type { CashflowVoucherRecord } from "@/v2/core/cashflow-vouchers";
import type { V2DropdownItem, V2ModuleTab } from "@/v2/shared/components";
import type { V2TabTooltipRow } from "@/v2/shared/components/molecules/v2-tab-bar";
import type { GarageCashflowDrawerState } from "../../drawers/garage-cashflow-drawer";

/** Thứ module khác (công nợ, chi phí vận hành) gắn thêm vào trang thu chi: tab, nút header và overlay. */
export interface GarageCashflowExtension {
  /** Nối sau các tab thu chi. Khung không trộn dòng giữa các tab nên ép kiểu dòng là an toàn. */
  tabs: V2ModuleTab<CashflowVoucherRecord>[];
  /** Nút header khi tab đang mở thuộc phần mở rộng; `null` thì không có nút. */
  actions: React.ReactNode;
  overlays: React.ReactNode;
  /** Mục gắn vào nhóm Tra cứu của menu header trên các tab thu chi (Tổng quan, Phiếu thu chi). */
  lookupItems?: V2DropdownItem[];
  /** Làm mới số liệu tab của phần mở rộng khi bấm Làm mới. */
  onRefresh?: () => void;
  /** Phần góp vào tab Tổng quan: khối nội dung, dòng tooltip và tham số URL cần giữ. */
  overview?: {
    section: React.ReactNode;
    tooltipRows: V2TabTooltipRow[];
    sharedParams: readonly string[];
    onRefresh?: () => void;
  };
}

export interface GarageCashflowExtensionContext {
  /** Tab đang mở theo URL (chưa kiểm tra có tồn tại không). */
  activeKey: string;
  /** Mở phiếu thu chi bằng drawer của trang thu chi, dùng chung cho cả phần mở rộng. */
  openVoucher: (state: GarageCashflowDrawerState) => void;
}

/**
 * Hook do tầng ghép (`app/composition`) truyền vào, vì module công nợ đã import module thu chi
 * nên thu chi không import ngược lại. Phải là hàm cố định (không đổi giữa các lần render).
 */
export type UseGarageCashflowExtension = (
  context: GarageCashflowExtensionContext,
) => GarageCashflowExtension;

const NO_EXTENSION: GarageCashflowExtension = {
  tabs: [],
  actions: null,
  overlays: null,
};

export const useNoGarageCashflowExtension: UseGarageCashflowExtension = () =>
  NO_EXTENSION;
