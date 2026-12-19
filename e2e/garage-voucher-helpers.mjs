// Dùng chung cho E2E gọi lệnh ghi flow của garage V2 (phiếu thu chi, phiếu nhập kho).
import { randomUUID } from "node:crypto";

/** Header của lệnh ghi flow: mỗi lần gửi một khóa chống ghi trùng mới. Lệnh đọc thì không cần. */
export const flowHeaders = (method) =>
  method === "GET" ? {} : { "Idempotency-Key": randomUUID() };

/** Đóng hộp "Công nợ sau khi ghi phiếu"; công nợ không đổi thì hộp không hiện. Trả về hộp có hiện không. */
export const closeVoucherBalances = async (page) => {
  const box = page.getByTestId("garage-voucher-balances");
  const shown = await box
    .waitFor({ timeout: 4000 })
    .then(() => true)
    .catch(() => false);
  if (!shown) return false;
  await page
    .getByRole("dialog")
    .filter({ has: box })
    .locator("button", { hasText: /^\s*Đóng\s*$/ })
    .click();
  await box.waitFor({ state: "hidden" });
  return true;
};
