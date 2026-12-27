// E2E số phiếu nhập Garage (KINDU-6475): hai người cùng mở form nhập kho, cùng thấy một số, cả hai vẫn lưu được.
//   A. hai trang mở form từ hai đơn mua, số gợi ý giống nhau; lưu lần lượt, mỗi phiếu nhận một số riêng
//   B. người dùng tự gõ số thì phiếu giữ đúng số đó; gõ số đã có thì báo rõ, form còn nguyên để sửa
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_SUPPLIER_ID.
// CÓ GHI DB dev/demo rồi tự dọn (xóa phiếu nháp, hủy đơn mua). Không chạy trên production.
import {
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";

requireEnv();
const ADMIN = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const SUPPLIER =
  process.env.E2E_SUPPLIER_ID ?? "02c760ca-2a7c-454b-9c52-28712653062b";
const ORDERS = "/api/v2/procurement-orders-garage";
const RECEIPTS = "/api/v2/garage-goods-receipts";
const tag = String(Date.now()).slice(-6);
const today = new Date().toLocaleDateString("sv-SE", {
  timeZone: "Asia/Ho_Chi_Minh",
});
const { state, check } = makeChecker();
const raw = apiCall(await apiLogin(ADMIN));
let seq = 0;
const call = async (method, path, body) => {
  const r = await raw(method, path, body, {
    "idempotency-key": `receipt-no-${tag}-${++seq}`,
  });
  if (r.status >= 300)
    throw new Error(`${method} ${path}: ${r.status} ${JSON.stringify(r.body)}`);
  return r.body?.data ?? r.body;
};
const orders = [];
const receipts = [];

async function makeOrder() {
  const { name } = await call("GET", `/api/v2/business-partners/${SUPPLIER}`);
  const po = await call("POST", ORDERS, {
    orderDate: today,
    supplierId: SUPPLIER,
    supplierName: name,
    lines: [
      {
        lineType: "GOODS",
        itemName: `Thử số phiếu ${tag}`,
        qtyOrdered: 1,
        unitPrice: 1000,
      },
    ],
  });
  orders.push(po.id);
  if (po.status === "DRAFT")
    await call("POST", `${ORDERS}/${po.id}/submit`, {});
  await call("POST", `${ORDERS}/${po.id}/issue`, {});
  return po.orderNo;
}

const { browser, page: first } = await openBrowser({ email: ADMIN });
const second = await (
  await browser.newContext({
    storageState: await first.context().storageState(),
  })
).newPage();

/** Mở form nhập kho từ đơn mua, chờ số gợi ý hiện ra. */
async function openForm(page, orderNo) {
  page.setDefaultTimeout(30000);
  await page.goto(`${WEB}/garage-procurement?tab=orders`, {
    waitUntil: "domcontentloaded",
  });
  await page.locator("input[placeholder^='Tìm']:visible").last().fill(orderNo);
  await page.waitForTimeout(1500);
  await page
    .getByText(orderNo, { exact: true })
    .first()
    .click({ button: "right" });
  await page.getByRole("menuitem", { name: "Nhập kho", exact: true }).click();
  const form = page.getByRole("dialog").last();
  const no = form.locator("input.font-mono").first();
  await page.waitForFunction(() =>
    [...document.querySelectorAll("[role=dialog] input")].some((i) =>
      i.value.startsWith("GGR-"),
    ),
  );
  // Dòng hàng của đơn phải đổ xong mới lưu được
  await page.waitForTimeout(1500);
  return { page, form, no, suggested: await no.inputValue() };
}
async function saveDraft({ page, form }) {
  const done = page.waitForResponse(
    (r) => r.url().includes(RECEIPTS) && r.request().method() === "POST",
  );
  await form.getByRole("button", { name: "Lưu nháp", exact: true }).click();
  const response = await done;
  const body = await response.json();
  const saved = body?.data ?? body;
  if (response.ok()) receipts.push(saved.id);
  return { status: response.status(), saved };
}

try {
  const [one, two] = [await makeOrder(), await makeOrder()];
  const [a, b] = await Promise.all([
    openForm(first, one),
    openForm(second, two),
  ]);
  check("Hai form cùng gợi ý một số", a.suggested === b.suggested, a.suggested);
  const savedA = await saveDraft(a);
  const savedB = await saveDraft(b);
  check(
    "Cả hai cùng lưu được",
    savedA.status < 300 && savedB.status < 300,
    `${savedA.status}/${savedB.status}`,
  );
  check(
    "Mỗi phiếu một số riêng",
    savedA.saved.receiptNo &&
      savedB.saved.receiptNo &&
      savedA.saved.receiptNo !== savedB.saved.receiptNo,
    `${savedA.saved.receiptNo} / ${savedB.saved.receiptNo}`,
  );

  const c = await openForm(first, await makeOrder());
  await c.no.fill(savedA.saved.receiptNo);
  const clash = await saveDraft(c);
  check("Gõ số đã có: báo 409", clash.status === 409, clash.status);
  check(
    "Màn hình nói rõ số nào đã tồn tại",
    await first
      .getByText(`Số phiếu ${savedA.saved.receiptNo} đã tồn tại`)
      .first()
      .waitFor()
      .then(() => true)
      .catch(() => false),
  );
  await c.no.fill(`TAY-${tag}`);
  const typed = await saveDraft(c);
  check(
    "Sửa sang số khác rồi lưu: giữ đúng số đã gõ",
    typed.saved.receiptNo === `TAY-${tag}`,
    typed.saved.receiptNo,
  );
} catch (error) {
  check("Chạy hết kịch bản", false, error?.message ?? error);
  const shot = new URL(
    "./.artifacts/garage-receipt-no-loi.png",
    import.meta.url,
  ).pathname;
  await first.screenshot({ path: shot }).catch(() => {});
} finally {
  await browser.close();
  for (const id of receipts) await call("DELETE", `${RECEIPTS}/${id}`);
  for (const id of orders)
    await call("POST", `${ORDERS}/${id}/cancel`, { reason: "dọn dữ liệu thử" });
}
console.log(state.failed ? `${state.failed} FAIL` : "Tất cả PASS");
process.exit(state.failed ? 1 : 0);
