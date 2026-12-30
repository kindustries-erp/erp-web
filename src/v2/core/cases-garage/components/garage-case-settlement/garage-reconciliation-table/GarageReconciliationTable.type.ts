import type {
  GarageCaseSettlementState,
  GarageSettlementLine,
  GarageSettlementPermissions,
  GarageSettlementVoucher,
} from "../garageCaseSettlement.type";

/** Chứng từ cần gỡ khỏi khoản. */
export type GarageSettlementReleaseTarget =
  | { kind: "statement"; voucher: GarageSettlementVoucher; code: string }
  | { kind: "voucher"; voucher: GarageSettlementVoucher; code: string }
  | { kind: "invoice"; allocationId: string; code: string };

/** Chứng từ mở xem được. */
export interface GarageSettlementDocumentRef {
  kind: "voucher" | "statement" | "invoice";
  id: string;
  code: string;
  /** Nguồn của dòng sao kê: ngân hàng hay sổ quỹ. */
  source?: "BANK" | "CASH";
}

export interface GarageReconciliationRowActionsHandlers {
  permissions: GarageSettlementPermissions;
  /** Bấm Thu tiền, Chi tiền hoặc Bổ sung của khoản. */
  onAction: (line: GarageSettlementLine) => void;
  onRelease: (
    line: GarageSettlementLine,
    target: GarageSettlementReleaseTarget,
  ) => void;
}

export interface GarageReconciliationActions extends GarageReconciliationRowActionsHandlers {
  /** Trả hàm mở chứng từ; `undefined` là không có bản xem. */
  openDocument: (ref: GarageSettlementDocumentRef) => (() => void) | undefined;
}

export interface GarageReconciliationTableProps extends Omit<
  GarageReconciliationActions,
  "permissions"
> {
  data: GarageCaseSettlementState;
}

export type GarageReconciliationColumnId =
  | "item"
  | "amount"
  | "voucher"
  | "statement"
  | "invoice"
  | "status"
  | "actions";
