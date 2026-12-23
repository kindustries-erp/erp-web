import type { GarageCaseStatus } from "../../kanban/garageCaseKanban.type";
import { GarageCasePrintKind } from "./garageCasePrint.type";
import "./garageCasePrint.locale";

const LABELS: Record<GarageCasePrintKind, string> = {
  [GarageCasePrintKind.REPAIR_QUOTE]: "Báo giá sửa chữa",
  [GarageCasePrintKind.REPAIR_QUOTE_EXCEL]: "Xuất Excel báo giá",
  [GarageCasePrintKind.INSURANCE_SETTLEMENT]: "Quyết toán lệnh",
  [GarageCasePrintKind.INSURANCE_SETTLEMENT_EXCEL]: "Xuất Excel quyết toán",
  [GarageCasePrintKind.EXPECTED_PROFIT]: "Lợi nhuận dự kiến",
};

/** Loại không in mà tải file Excel do server dựng từ phiếu đã lưu. */
const EXCEL_KINDS = new Set<GarageCasePrintKind>([
  GarageCasePrintKind.REPAIR_QUOTE_EXCEL,
  GarageCasePrintKind.INSURANCE_SETTLEMENT_EXCEL,
]);

export const isGarageCasePrintExcel = (kind?: GarageCasePrintKind) =>
  kind !== undefined && EXCEL_KINDS.has(kind);

/** Loại dựng từ phiếu đã lưu: không có khi đang nhập (sửa hoặc tạo, chưa lưu). */
const SAVED_ONLY = new Set<GarageCasePrintKind>([
  ...EXCEL_KINDS,
  GarageCasePrintKind.EXPECTED_PROFIT,
]);

export interface GarageCasePrintMenuState {
  /** Trống khi đang tạo phiếu: coi như chưa hoàn thành. */
  status?: GarageCaseStatus;
  editing?: boolean;
}

/**
 * Các mục của menu In báo giá theo trạng thái phiếu. Hoàn thành: Quyết toán lệnh và Excel quyết toán (mọi
 * xe), không còn báo giá. Trạng thái khác: Báo giá sửa chữa và Excel báo giá. Lợi nhuận dự kiến có ở mọi trạng thái.
 */
export function garageCasePrintKinds({
  status,
  editing = false,
}: GarageCasePrintMenuState): GarageCasePrintKind[] {
  const documents =
    status === "COMPLETED"
      ? [
          GarageCasePrintKind.INSURANCE_SETTLEMENT,
          GarageCasePrintKind.INSURANCE_SETTLEMENT_EXCEL,
        ]
      : [
          GarageCasePrintKind.REPAIR_QUOTE,
          GarageCasePrintKind.REPAIR_QUOTE_EXCEL,
        ];
  const kinds = [...documents, GarageCasePrintKind.EXPECTED_PROFIT];
  return editing ? kinds.filter((kind) => !SAVED_ONLY.has(kind)) : kinds;
}

export const garageCasePrintLabel = (
  t: (key: string, fallback: string) => string,
  kind: GarageCasePrintKind,
) => t(`v2.garageCasePrint.menu.${kind}`, LABELS[kind]);
