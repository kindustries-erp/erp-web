// E2E drawer và bảng hóa đơn V2 (/invoices-finance), chỉ đọc: khung hai cột, tab con, tab key cũ,
// bút toán, chứng từ liên kết, hóa đơn cùng đối tác, lịch sử, menu, quan hệ điều chỉnh/thay thế,
// số tiền đọc ngang khớp, ghi chú đã loại khỏi tổng, mobile.
// HĐ mẫu mặc định nằm trên erp_demo; DB khác thì đặt các biến E2E_INVOICE_*_ID.
// Chạy: bun run e2e:invoice-drawer
import {
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";

requireEnv();
const ADMIN = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const NORMAL =
  process.env.E2E_INVOICE_ID ?? "2edfcc46-a4f9-44c1-9ae4-748d4aebd7a5";
const ADJUSTED =
  process.env.E2E_INVOICE_ADJUSTED_ID ?? "42b081db-b6b8-4b9d-a70b-f632a337e13d";
const DISCOUNT =
  process.env.E2E_INVOICE_DISCOUNT_ID ?? "c2eaaf63-5caf-43a3-8d48-35e0aa62680d";

const { state, check } = makeChecker();
const call = apiCall(await apiLogin(ADMIN));
const fetchInvoice = async (id) => {
  const res = await call("GET", `/api/v2/invoices/${id}`);
  if (res.status !== 200) throw new Error(`API hóa đơn ${id}: ${res.status}`);
  return res.body.data ?? res.body;
};
const digits = (text) => (text ?? "").replace(/\D/g, "");
const money = (text) => {
  const value = Number(digits(text));
  return /^\s*[-−]/.test(text ?? "") ? -value : value;
};

const { browser, page } = await openBrowser({ email: ADMIN });
const drawer = () => page.locator('[role="dialog"]').last();
const tab = (name, exact = false) =>
  drawer().getByRole("tab", { name, exact }).first();
const shot = (name) =>
  page.screenshot({ path: `${SHOTS}invoice-drawer-${name}.png` });
const open = async (id) => {
  await page.goto(
    `${WEB}/invoices-finance?overlay=${encodeURIComponent(`invoice:${id}`)}`,
    { waitUntil: "domcontentloaded" },
  );
  await tab(/Chi tiết hóa đơn/).waitFor({ timeout: 60000 });
};
const section = async (name, run) => {
  try {
    await run();
  } catch (e) {
    check(`${name} không lỗi bất ngờ`, false, e.message);
    await shot(`fail-${name}`).catch(() => {});
  }
};

await section("A khung", async () => {
  const inv = await fetchInvoice(NORMAL);
  await open(NORMAL);
  await drawer()
    .getByText(`Thông tin nội bộ: ${inv.invoiceNo}`)
    .first()
    .waitFor();
  const headers = drawer().locator("table").first().locator("thead th");
  await headers.first().waitFor({ timeout: 30000 });
  const fit = await drawer()
    .locator("table")
    .first()
    .evaluate(
      (el) => el.parentElement.scrollWidth - el.parentElement.clientWidth,
    );
  check("A0 bảng kê vừa khung ở màn 1440, thấy cột Thành tiền", fit <= 1, fit);
  check("A1 bảng kê đủ 10 cột", (await headers.count()) === 10);
  const text = await drawer().innerText();
  check(
    "A2 cột phải có thông tin chung và thuộc tính mặc định",
    /Thông tin chung/i.test(text) && /Thuộc tính mặc định/i.test(text),
  );
  check(
    "A3 tổng cộng lấy từ đầu hóa đơn",
    digits(
      await drawer().locator("table").first().locator("tfoot").innerText(),
    ).includes(digits(String(Math.round(Number(inv.totalAmount))))),
  );
  await shot("detail");
});

await section("B tab", async () => {
  await tab("Hạch toán", true).click();
  await drawer()
    .getByText(/Số bút toán|Hóa đơn chưa có bút toán/)
    .first()
    .waitFor({ timeout: 30000 });
  check("B1 tab Hạch toán đọc được bút toán hoặc báo trống", true);
  await shot("accounting");

  const graph = page.waitForResponse(
    (r) => r.url().includes(`/invoices/${NORMAL}/traceability`),
    { timeout: 30000 },
  );
  await tab("Chứng từ liên kết", true).click();
  const res = await graph;
  check("B2 sơ đồ chứng từ liên kết trả 200", res.status() === 200);
  await drawer()
    .locator(".react-flow__node")
    .first()
    .waitFor({ timeout: 30000 });
  await shot("linked");

  await tab(/Chi tiết theo Nhà cung cấp/).click();
  await drawer().getByText("Đang xem").first().waitFor({ timeout: 30000 });
  check("B3 danh sách hóa đơn cùng đối tác có hóa đơn đang xem", true);
  await shot("partner");

  await tab(/Lịch sử & Kiểm duyệt/).click();
  await drawer().getByText("Tạo hóa đơn").first().waitFor({ timeout: 30000 });
  check("B4 lịch sử có mốc tạo hóa đơn", true);
  await shot("history");

  await drawer()
    .getByRole("button", { name: /Thao tác/ })
    .click();
  await page.getByText("Đồng bộ từ GĐT").first().waitFor();
  check(
    "B5 menu Thao tác có đồng bộ và xuất Excel",
    await page.getByText("Xuất Excel hóa đơn").first().isVisible(),
  );
  await page.keyboard.press("Escape");
});

await section("C quan hệ", async () => {
  const inv = await fetchInvoice(ADJUSTED);
  const other = inv.relations[0];
  await open(ADJUSTED);
  const text = await drawer().innerText();
  check(
    "C1 hóa đơn bị điều chỉnh hiện giá trị sau điều chỉnh và hóa đơn kia",
    /Sau điều chỉnh/.test(text) && text.includes(other.invoiceNo),
  );
  await shot("adjusted");
  await drawer()
    .getByRole("button", { name: other.invoiceNo, exact: true })
    .first()
    .click();
  await page
    .getByText(`Thông tin nội bộ: ${other.invoiceNo}`)
    .first()
    .waitFor({ timeout: 30000 });
  await drawer().getByText("ĐC cho").first().waitFor({ timeout: 30000 });
  check("C2 bấm liên kết mở hóa đơn điều chỉnh, có chiều ngược lại", true);
});

await section("D chiết khấu", async () => {
  const inv = await fetchInvoice(DISCOUNT);
  await open(DISCOUNT);
  const rows = drawer().locator("table").first().locator("tbody tr");
  await rows.first().waitFor({ timeout: 30000 });
  const sum = (await rows.locator("td:last-child").allInnerTexts())
    .map(money)
    .reduce((a, b) => a + b, 0);
  check(
    "D1 dòng chiết khấu là số âm, cộng dòng khớp tổng hóa đơn",
    Math.abs(sum - Number(inv.totalAmount)) <= 2,
    `${sum} / ${inv.totalAmount}`,
  );
  await shot("discount");
});

await section("E bảng", async () => {
  await page.goto(`${WEB}/invoices-finance?tab=out`, {
    waitUntil: "domcontentloaded",
  });
  await page
    .getByText(/Tổng đã loại \d+ HĐ bị thay thế\/hủy/)
    .first()
    .waitFor({ timeout: 60000 });
  check("E1 ghi chú số hóa đơn đã loại khỏi tổng", true);
  const heads = await page.locator("table thead th").allTextContents();
  const at = (name) => heads.findIndex((h) => h.trim().startsWith(name));
  const idx = [
    "Tiền hàng",
    "(−) Chiết khấu",
    "Tiền trước thuế",
    "(+) Tiền thuế",
    "Tổng tiền",
  ].map(at);
  check(
    "E2 đủ cột tiền theo thứ tự cộng",
    idx.every((i) => i >= 0),
    idx.join(),
  );
  const cells = await page
    .locator("table tbody tr")
    .evaluateAll(
      (trs, cols) =>
        trs.map((tr) =>
          cols.map((i) => tr.children[i]?.innerText.split("\n")[0] ?? ""),
        ),
      idx,
    );
  const bad = cells
    .filter((r) => r.every((c) => /\d/.test(c)))
    .filter((r) => {
      const [gross, discount, pre, vat, total] = r.map(money);
      return (
        Math.abs(gross - discount - pre) > 1 || Math.abs(pre + vat - total) > 2
      );
    });
  check(
    "E3 mỗi dòng đọc ngang khớp",
    cells.length > 0 && bad.length === 0,
    `${cells.length} dòng, lệch ${JSON.stringify(bad.slice(0, 3))}`,
  );
  await shot("table");
});

await section("F mobile", async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(ADJUSTED);
  await drawer().getByText("Thông tin chung").first().waitFor();
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  check(
    "F1 mobile xếp một cột, trang không tràn ngang",
    overflow <= 0,
    overflow,
  );
  await shot("mobile");
});

await browser.close();
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
