import type { GarageCaseStatus } from "../../kanban/garageCaseKanban.type";
import { GarageCasePrintKind } from "./garageCasePrint.type";
import "./garageCasePrint.locale";

const LABELS: Record<GarageCasePrintKind, string> = {
  [GarageCasePrintKind.REPAIR_QUOTE]: "Báo giá sửa chữa",
  [GarageCasePrintKind.REPAIR_QUOTE_EXCEL]: "Xuất Excel báo giá",
  [GarageCasePrintKind.REPAIR_ORDER]: "Lệnh sửa chữa",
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

export interface GarageCasePrintMenuState {
  /** Trống khi đang tạo phiếu: coi như chưa hoàn thành. */
  status?: GarageCaseStatus;
  editing?: boolean;
}

/**
 * Các mục của menu In báo giá. Báo giá sửa chữa, Excel báo giá và Lệnh sửa chữa có ở mọi trạng thái; Hoàn thành thêm Quyết toán
 * lệnh và Excel quyết toán (mọi xe). Đang nhập thì không có Excel (server dựng từ phiếu đã lưu). Lợi nhuận dự kiến có ở mọi phiếu đã tạo; đang sửa thì nơi dùng lưu trước rồi mới in.
 */
export function garageCasePrintKinds({
  status,
  editing = false,
}: GarageCasePrintMenuState): GarageCasePrintKind[] {
  const documents = [
    GarageCasePrintKind.REPAIR_QUOTE,
    GarageCasePrintKind.REPAIR_QUOTE_EXCEL,
    GarageCasePrintKind.REPAIR_ORDER,
    ...(status === "COMPLETED"
      ? [
          GarageCasePrintKind.INSURANCE_SETTLEMENT,
          GarageCasePrintKind.INSURANCE_SETTLEMENT_EXCEL,
        ]
      : []),
  ];
  const creating = editing && !status;
  return [
    ...(editing
      ? documents.filter((kind) => !EXCEL_KINDS.has(kind))
      : documents),
    ...(creating ? [] : [GarageCasePrintKind.EXPECTED_PROFIT]),
  ];
}

export const garageCasePrintLabel = (
  t: (key: string, fallback: string) => string,
  kind: GarageCasePrintKind,
) => t(`v2.garageCasePrint.menu.${kind}`, LABELS[kind]);
