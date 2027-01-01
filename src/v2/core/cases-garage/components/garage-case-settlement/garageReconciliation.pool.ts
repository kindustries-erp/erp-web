import type { GarageSettlementVoucher } from "./garageCaseSettlement.type";
import type { GarageReconciliationInvoice } from "./garageReconciliation.type";

/** Lệch dưới một đồng coi là khớp, cùng ngưỡng với API. */
export const RECONCILE_TOLERANCE = 1;

/** Hóa đơn của một khoản (hoặc của phiếu), trừ dần khi ghép vào từng dòng tiền. */
export interface InvoicePoolItem {
  id: string;
  code: string;
  left: number;
  /** Mới gắn vào phiếu, chưa cấn vào khoản. */
  waiting: boolean;
  allocationId?: string;
  blockedReason?: string | null;
}

/** Một dòng tiền đang ghép hóa đơn. */
export interface InvoiceSlot {
  /** Tiền chưa có hóa đơn. */
  open: number;
  invoices: GarageReconciliationInvoice[];
  /** Có hóa đơn ghép theo số tiền, sao kê chưa cấn với hóa đơn đó. */
  unnetted: boolean;
  /** Có hóa đơn chưa cấn vào khoản. */
  waiting: boolean;
}

export const newSlot = (amount: number): InvoiceSlot => ({
  open: amount,
  invoices: [],
  unnetted: false,
  waiting: false,
});

function take(slot: InvoiceSlot, item: InvoicePoolItem, amount: number) {
  slot.open -= amount;
  item.left -= amount;
  const shown = slot.invoices.find((i) => i.id === item.id);
  if (shown) {
    shown.amount += amount;
    return;
  }
  slot.invoices.push({
    id: item.id,
    code: item.code,
    amount,
    inCase: true,
    allocationId: item.allocationId,
    blockedReason: item.blockedReason,
  });
  // Nút gỡ hóa đơn chỉ đặt ở một dòng, dù hóa đơn trải nhiều dòng.
  item.allocationId = undefined;
}

/** Hóa đơn mà sao kê của phiếu đang cấn. Chạy cho mọi dòng trước khi ghép phần còn lại theo số tiền. */
export function takeNetted(
  slot: InvoiceSlot,
  voucher: GarageSettlementVoucher,
  pool: InvoicePoolItem[],
) {
  for (const netted of voucher.invoices) {
    const room = Math.min(netted.amount, slot.open);
    const item = pool.find((p) => p.id === netted.id);
    if (netted.inCase && item) {
      const amount = Math.min(room, item.left);
      if (amount > 0) take(slot, item, amount);
      continue;
    }
    // Phiếu trả nhiều khoản: hóa đơn này thuộc khoản kia, đã hiện ở đó.
    if (netted.inCase && voucher.otherDebts > 0) continue;
    const amount = Math.min(netted.amount, voucher.amount);
    slot.invoices.push({ ...netted, amount });
    if (netted.inCase) slot.open = Math.max(0, slot.open - amount);
  }
}

/** Phần tiền chưa có hóa đơn: ghép với hóa đơn còn lại theo thứ tự. */
export function takeRest(slot: InvoiceSlot, pool: InvoicePoolItem[]) {
  for (const item of pool) {
    const amount = Math.min(slot.open, item.left);
    if (amount < RECONCILE_TOLERANCE) continue;
    if (item.waiting) slot.waiting = true;
    slot.unnetted = true;
    take(slot, item, amount);
  }
}
