// Mẫu kịch bản có trang HTML xem lại. Chép sang `erp-web/e2e/<tên>.e2e.mjs`, thay phần có <…>.
// Ghi rõ ở đây: các luồng, dữ liệu ghi vào DB, cách dọn, biến môi trường cần có, lệnh chạy.
import {
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";
import { tidy } from "./garage-stock-helpers.mjs";
import { createTour } from "./tour-page.mjs";

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const tag = String(Date.now()).slice(-8);
const ITEM = `E2EXX-${tag}`;

const raw = apiCall(await apiLogin(EMAIL));
let keySeq = 0;
const call = async (method, path, body) => {
  const r = await raw(method, path, body, {
    "idempotency-key": `e2e-<tên>-${tag}-${++keySeq}`,
  });
  return { status: r.status, ok: r.status < 300, d: r.body?.data ?? r.body };
};

const tour = createTour({
  root: SHOTS,
  name: "<tên>",
  title: "<Phân hệ: tính năng>",
  lead: "<Đi theo món gì, qua những việc gì.>",
  flows: {
    A: { title: "<Việc thứ nhất>", intro: "<Quy tắc của luồng này.>" },
    B: { title: "<Trường hợp bị chặn>", intro: "<Khi nào bị chặn.>" },
  },
  checker: makeChecker(),
  readFacts: async () => ({
    label: "Tồn sau bước này",
    items: [["<Kho>", "<số đọc qua API>"]],
  }),
});
const { check } = tour;

let itemId = null;
const { browser, page } = await openBrowser({ email: EMAIL });
await page.setViewportSize({ width: 1600, height: 900 });
const shot = (...args) => tour.shot(page, ...args);
try {
  const item = await call("POST", "/api/v2/items-garage", {
    itemCode: ITEM,
    itemName: `E2E má phanh trước ${tag}`,
    unit: "Cái",
    itemType: "PT",
  });
  itemId = item.d?.id ?? null;
  check("Dữ liệu nền: tạo mã hàng thử", item.ok, item.status);

  await page.goto(`${WEB}/garage-stock-balances`, {
    waitUntil: "domcontentloaded",
  });
  await page
    .locator("table thead:visible")
    .first()
    .waitFor({ timeout: 40000 });
  await page
    .locator("input[placeholder^='Tìm kiếm']:visible")
    .first()
    .fill(ITEM);
  const row = page
    .locator("table tbody tr:visible")
    .filter({ hasText: ITEM })
    .first();
  await row.waitFor({ timeout: 20000 });
  check("A1 mã thử có trên bảng", await row.isVisible());
  await shot(
    "A",
    "tim-ma-hang",
    "<Tiêu đề bước>",
    "<Bấm ở đâu, chuyện gì xảy ra, nhìn vào đâu.>",
    { facts: true },
  );
} catch (error) {
  check("Kịch bản chạy hết", false, error?.message ?? error);
  await tour.shotError(page);
} finally {
  await browser.close();
  await tidy({ call, check }, [
    ...(itemId
      ? [["xóa mã hàng", "DELETE", `/api/v2/items-garage/${itemId}`]]
      : []),
  ]);
}
process.exit(tour.finish());
