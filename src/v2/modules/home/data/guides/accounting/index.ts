import type { GuideFlow } from "../guide.type";
import { CASH_GUIDE } from "./cash.data";
import { CASH_TEXT } from "./cash.text.data";
import { POSTING_GUIDE } from "./posting.data";
import { POSTING_TEXT } from "./posting.text.data";
import { PURCHASE_GUIDE } from "./purchase.data";
import { PURCHASE_TEXT } from "./purchase.text.data";
import { SALES_GUIDE } from "./sales.data";
import { SALES_TEXT } from "./sales.text.data";

/** Bốn lưu đồ Kế toán, theo thứ tự tab trên trang. */
export const ACCOUNTING_GUIDES: readonly GuideFlow[] = [
  { ...SALES_GUIDE, text: SALES_TEXT },
  { ...PURCHASE_GUIDE, text: PURCHASE_TEXT },
  { ...CASH_GUIDE, text: CASH_TEXT },
  { ...POSTING_GUIDE, text: POSTING_TEXT },
];
