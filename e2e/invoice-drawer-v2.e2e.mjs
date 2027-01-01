// E2E drawer và bảng hóa đơn V2 (/invoices-finance), chỉ đọc: khung hai cột, tab con, tab key cũ,
// bút toán, chứng từ liên kết, hóa đơn cùng đối tác, lịch sử, menu, quan hệ điều chỉnh/thay thế,
// số tiền đọc ngang khớp, ghi chú đã loại khỏi tổng, mobile.
// G. bên bán/bên mua, thanh PDF gốc trong Tài liệu & PDF, trả về trang lưu đồ
// e2e/.artifacts/invoice-drawer-guide/index.html (nội dung: invoice-drawer-v2.flows.mjs; chỉ sửa lời thì
// chạy với E2E_FLOW_REBUILD=1). Tên, MST, dòng hàng trong ảnh được thay bằng dữ liệu mẫu ngay trên trình duyệt.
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
import { createFlowPage } from "./flow-page.mjs";
import { FLOWS } from "./invoice-drawer-v2.flows.mjs";
import { captureInvoiceDrawerGuide } from "./invoice-drawer-v2.guide.mjs";

const { state, check } = makeChecker();
const flow = createFlowPage({
  root: SHOTS,
  name: "invoice-drawer-guide",
  title: "Drawer hóa đơn: bên bán, bên mua và PDF gốc",
  web: WEB,
  flows: FLOWS,
  checker: { state, check },
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const ADMIN = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const NORMAL =
  process.env.E2E_INVOICE_ID ?? "e3760160-5c54-4f33-ad51-a4832c4fe972";
const ADJUSTED =
  process.env.E2E_INVOICE_ADJUSTED_ID ?? "42b081db-b6b8-4b9d-a70b-f632a337e13d";
const DISCOUNT =
  process.env.E2E_INVOICE_DISCOUNT_ID ?? "0714960f-618b-4e4b-b474-18632d505bd9";

const call = apiCall(await apiLogin(ADMIN));
const fetchInvoice = async (id) => {
  const res = await call("GET", `/api/v2/invoices/${id}`);
  if (res.status !== 200) throw new Error(`API hóa đơn ${id}: ${res.status}`);
  return res.body.data ?? res.body;
};
const titleOf = (inv) =>
  `${inv.direction === "OUT" ? "Hóa đơn bán ra" : "Hóa đơn mua vào"}: ${inv.invoiceNo}`;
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
  await tab(/Dòng hàng/).waitFor({ timeout: 60000 });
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
  await drawer().getByText(titleOf(inv)).first().waitFor();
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
    "A2 cột phải có thông tin chung kèm phân loại, không còn Thuộc tính mặc định",
    /Thông tin chung/i.test(text) &&
      /Phân loại/i.test(text) &&
      !/Thuộc tính mặc định/i.test(text),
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
  const graphBox = await drawer().locator(".react-flow").first().boundingBox();
  check(
    "B2a sơ đồ nằm trọn trong màn hình 1440×900, không phải cuộn",
    graphBox.y >= 0 && graphBox.y + graphBox.height <= 900,
    `${Math.round(graphBox.y)} → ${Math.round(graphBox.y + graphBox.height)}`,
  );
  await shot("linked");
  await tab(/^Cấn trừ/).click();
  await tab(/^Liên kết tra cứu/).waitFor();
  check(
    "B2b mỗi lần chỉ hiện một phần: mở Cấn trừ thì sơ đồ ẩn",
    (await drawer().locator(".react-flow").count()) === 0,
  );
  await shot("linked-netoff");

  await tab(/Chi tiết theo Nhà cung cấp/).click();
  await drawer().getByText("Đang xem").first().waitFor({ timeout: 30000 });
  check("B3 danh sách hóa đơn cùng đối tác có hóa đơn đang xem", true);
  check(
    "B3a tab theo đối tác dùng chung khối Bên bán, Bên mua",
    (await drawer().getByTestId("invoice-party-seller").count()) === 1 &&
      (await drawer().getByTestId("invoice-party-buyer").count()) === 1,
  );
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
    .getByText(new RegExp(`Hóa đơn (mua vào|bán ra): ${other.invoiceNo}`))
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
  // Không phải tháng nào cũng có hóa đơn bị hủy, nên gỡ Kỳ để xem mọi tháng
  await page
    .getByTestId("pinned-filter-periodDate")
    .getByRole("button", { name: /^Gỡ bộ lọc/ })
    .click({ timeout: 60000 });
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

await captureInvoiceDrawerGuide({
  browser,
  page,
  flow,
  fetchInvoice,
  ids: {
    missing: NORMAL,
    noEntry:
      process.env.E2E_INVOICE_NO_ENTRY_ID ??
      "54ee3f87-7449-44d1-993e-f3d0412e65bd",
    ready:
      process.env.E2E_INVOICE_PDF_ID ?? "57732e0f-243e-4770-8b89-5e175d652c92",
  },
});

await browser.close();
const pageFailed = await flow.finish();
// Phần A đến F chỉ ghi vào checker, trang lưu đồ không tính nên phải cộng vào mã thoát
process.exit(pageFailed || state.failed ? 1 : 0);
