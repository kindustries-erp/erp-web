import { createDebtGroupKeys } from "@/v2/core/debts";

/** Mọi khóa cache của trang nằm dưới `["v2", "debts-garage"]`; tạo phiếu thu xong thì invalidate `all`. */
export const debtsGarageKeys = createDebtGroupKeys(["v2", "debts-garage"]);
