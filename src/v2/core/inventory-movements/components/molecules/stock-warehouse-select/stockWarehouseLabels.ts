import type { StockWarehousePurpose } from "../../../domain/stockWarehouse";

type Translate = (key: string, fallback?: string) => string;

const PURPOSE_FALLBACK: Record<StockWarehousePurpose, string> = {
  MAIN: "Kho chính",
  WORKSHOP: "Kho xưởng",
  DEFECT: "Hàng lỗi, chờ trả",
  TRANSIT: "Hàng đang chuyển",
};
const HINT_FALLBACK: Record<StockWarehousePurpose, string> = {
  MAIN: "Nhận hàng mua về; phiếu dịch vụ lấy ở đây khi kho xưởng thiếu",
  WORKSHOP: "Phụ tùng để sẵn cho thợ; phiếu dịch vụ lấy ở đây trước",
  DEFECT: "Hàng lỗi hoặc chờ trả nhà cung cấp; phiếu dịch vụ không lấy",
  TRANSIT: "Hàng trên đường giữa hai chi nhánh; hệ thống tự quản lý",
};

export const stockWarehousePurposeLabel = (
  t: Translate,
  purpose: StockWarehousePurpose,
): string =>
  t(`v2.stockWarehouses.purposes.${purpose}`, PURPOSE_FALLBACK[purpose]);

export const stockWarehousePurposeHint = (
  t: Translate,
  purpose: StockWarehousePurpose,
): string =>
  t(`v2.stockWarehouses.purposeHints.${purpose}`, HINT_FALLBACK[purpose]);
