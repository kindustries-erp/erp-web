import type { ProcurementOrderDetail } from "@/v2/core/procurement";
import type { GarageOrderAcceptItem } from "../../api/garageOrderFlowApi";

const num = (value: number | string | null | undefined): number => {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
};

/** Các dòng không qua kho (dùng ngay, dịch vụ) còn chưa nhận đủ, kèm số lượng còn lại. */
export const pendingAcceptItems = (
  order: Pick<ProcurementOrderDetail, "lines">,
): GarageOrderAcceptItem[] =>
  order.lines
    .filter((line) => line.lineType !== "GOODS")
    .map((line) => ({
      orderLineId: line.id,
      qty: num(line.qtyOrdered) - num(line.qtyFulfilled),
    }))
    .filter((item) => item.qty > 0);

export const formatVnd = (value: number): string =>
  value.toLocaleString("vi-VN", { maximumFractionDigits: 0 });
