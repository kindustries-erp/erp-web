// E2E Bảng kê HHDV mua vào, bán ra trên trang /invoices-finance (Theo dòng hàng, Theo mặt hàng). Không sửa dữ liệu
// hóa đơn; chỉ tạo một job xuất Excel tự hết hạn. Chỉ demo/dev, KHÔNG production.
// Trả về trang hướng dẫn e2e/.artifacts/invoice-lines-guide/index.html (chỉ sửa lời thì đặt E2E_FLOW_REBUILD=1).
// Chạy: E2E_API_URL=... E2E_WEB_URL=... bun run e2e:invoice-lines
import { readFileSync } from "node:fs";
import * as XLSX from "xlsx";
import {
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";
import { findWorkingMonth } from "./e2e-working-month.mjs";
import { createFlowPage } from "./flow-page.mjs";
import { FLOWS } from "./invoice-lines-v2.flows.mjs";
import { captureInvoiceLinesGuide } from "./invoice-lines-v2.guide.mjs";

const checker = makeChecker();
const flow = createFlowPage({
  root: SHOTS,
  name: "invoice-lines-guide",
  title: "Bảng kê hàng hóa, dịch vụ mua vào và bán ra",
  web: WEB,
  flows: FLOWS,
  checker,
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const ADMIN = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const check = (name, ok, detail) => flow.check("A", name, Boolean(ok), detail);
const call = apiCall(await apiLogin(ADMIN));
const LINES = "/api/v2/invoices/lines";
const get = async (path, params, headers) => {
  const res = await call(
    "GET",
    `${path}?${new URLSearchParams(params)}`,
    undefined,
    headers,
  );
  if (res.status !== 200) throw new Error(`${path}: HTTP ${res.status}`);
  return res.body;
};
const SUMS = "quantity,preVatAmount,vatAmount,totalAmount";
const same = (a, b) =>
  SUMS.split(",").every((k) => Math.abs(a[k].total - b[k].total) < 0.5);

const working = await findWorkingMonth(call);
const { browser, page } = await openBrowser({ email: ADMIN });
await working.apply(page);
await page.setViewportSize({ width: 1440, height: 900 });
const seen = (locator) => locator.locator("visible=true").first();
const view = (name) => seen(page.getByRole("tab", { name, exact: true }));
const heads = async () =>
  (
    await page
      .locator("table thead th")
      .locator("visible=true")
      .allTextContents()
  ).join("|");
/** Làm một thao tác rồi trả về response bảng kê do thao tác đó gọi. */
const after = async (act, path, match = () => true) => {
  const wait = page.waitForResponse(
    (r) => {
      const url = new URL(r.url());
      return url.pathname.endsWith(path) && match(url.searchParams);
    },
    { timeout: 40000 },
  );
  const [res] = await Promise.all([wait, act()]);
  return {
    status: res.status(),
    body: await res.json(),
    params: new URL(res.url()).searchParams,
  };
};
const open = (tab, path, query = "") =>
  after(
    () =>
      page.goto(`${WEB}/invoices-finance?tab=${tab}${query}`, {
        waitUntil: "domcontentloaded",
      }),
    path,
  );
const shot = (name) =>
  page.screenshot({ path: `${SHOTS}invoice-lines-${name}.png` });
const section = async (name, run) => {
  try {
    await run();
  } catch (e) {
    check(`Phần ${name} chạy hết`, false, e.message);
    await shot(`fail-${name}`).catch(() => {});
  }
};

await section("A", async () => {
  await page.goto(`${WEB}/invoices-finance?tab=out`, {
    waitUntil: "domcontentloaded",
  });
  await view("Theo dòng hàng").waitFor({ timeout: 60000 });
  const res = await after(
    () => view("Theo dòng hàng").click(),
    "/invoices/lines",
  );
  check(
    "A1 bấm Theo dòng hàng mở bảng kê bán ra của mọi khách hàng",
    res.status === 200 &&
      res.params.get("direction") === "OUT" &&
      !res.params.has("partner_tax_code"),
    `${res.body.pagination.total} dòng`,
  );
  check("A2 link giữ đúng cách xem", page.url().includes("tab=out-lines"));
  check(
    "A3 tab Hóa đơn bán ra vẫn sáng, trang vẫn có bốn tab",
    (await page
      .getByRole("tab", { name: /Hóa đơn bán ra/ })
      .locator("visible=true")
      .first()
      .getAttribute("aria-selected")) === "true" &&
      (await page
        .getByRole("tab", {
          name: /^(Tổng quan|Hóa đơn mua vào|Hóa đơn bán ra|Hóa đơn nháp|Bảng kê|Mặt hàng)/,
        })
        .locator("visible=true")
        .count()) === 4,
  );
  const text = await heads();
  const need = [
    "Ngày lập",
    "Số / Ký hiệu HĐ",
    "Bên mua",
    "MST",
    "Mã hàng",
    "Diễn giải",
    "ĐVT",
    "SL",
    "Đơn giá",
    "CK (−)",
    "Trước GTGT",
    "Thuế suất",
    "Thuế GTGT",
    "Thành tiền",
    "Trạng thái HĐ",
    "Chi nhánh",
  ];
  check(
    "A4 đủ 16 cột",
    need.every((h) => text.includes(h)),
    need.filter((h) => !text.includes(h)).join(),
  );
  await shot("out-lines");
});

await section("B", async () => {
  const res = await open(
    "out-lines",
    "/invoices/lines",
    "&out-lines.status=discount",
  );
  // Bộ lọc nhanh trên URL không thay Kỳ: bảng vẫn mở ở tháng này nên số đối chiếu cũng tính trong tháng
  const month = { date_ranges: res.params.get("date_ranges") };
  const all = await get(LINES, { direction: "OUT", pageSize: "1", ...month });
  const goods = await get(LINES, {
    direction: "OUT",
    pageSize: "1",
    ...month,
    column_filters: '{"lineGroup":["GOODS"]}',
  });
  check(
    "B1 mở ở tháng này, lọc Chiết khấu ra đúng dòng chiết khấu; cộng Hàng hóa bằng tất cả",
    month.date_ranges?.includes("periodDate") &&
      res.body.pagination.total > 0 &&
      res.body.pagination.total + goods.pagination.total ===
        all.pagination.total,
    `${res.body.pagination.total} + ${goods.pagination.total} = ${all.pagination.total}`,
  );
  await seen(page.locator("table tbody tr")).waitFor();
  await seen(page.getByText("Chiết khấu", { exact: true })).click();
  const goodsRes = await after(
    () => seen(page.getByRole("option", { name: "Hàng hóa" })).click(),
    "/invoices/lines",
    (p) => (p.get("column_filters") ?? "").includes("GOODS"),
  );
  check(
    "B2 đổi sang Hàng hóa trên màn hình thì bảng tải lại",
    goodsRes.body.pagination.total === goods.pagination.total,
  );
});

await section("C", async () => {
  await open("in-items", "/invoices/lines/items");
  const head = seen(
    page.locator("table thead th").filter({ hasText: "Ngày HĐ gần nhất" }),
  );
  await head.scrollIntoViewIfNeeded();
  await head.getByRole("button").first().click();
  const res = await after(
    () => page.getByRole("button", { name: "Tháng này", exact: true }).click(),
    "/invoices/lines/items",
    (p) => (p.get("date_ranges") ?? "").includes("invoiceDate"),
  );
  const ranges = res.params.get("date_ranges");
  const lines = await get(LINES, {
    direction: "IN",
    pageSize: "1",
    summary_keys: SUMS,
    date_ranges: ranges,
  });
  check(
    "C1 Theo mặt hàng lọc theo ngày hóa đơn, tổng khớp Theo dòng hàng cùng khoảng ngày",
    res.body.pagination.total > 0 && same(res.body.summaries, lines.summaries),
    `${res.body.pagination.total} mặt hàng, ${lines.pagination.total} dòng`,
  );
  await page.keyboard.press("Escape");
  await shot("in-items-month");
});

await section("D", async () => {
  const branches = (
    await get("/api/v2/branches", { page: "1", pageSize: "100" })
  ).items;
  const counts = await Promise.all(
    branches.slice(0, 12).map(async (b) => ({
      b,
      res: await get(
        LINES,
        { direction: "OUT", pageSize: "50" },
        { "x-erp-branch-id": b.id },
      ),
    })),
  );
  const all = await get(LINES, { direction: "OUT", pageSize: "1" });
  const hit = counts.find(({ res }) => res.pagination.total > 0);
  check(
    "D1 chọn một chi nhánh thì chỉ thấy dòng của chi nhánh đó",
    hit &&
      counts.every(({ b, res }) =>
        res.items.every((i) => i.branchIds.includes(b.id)),
      ) &&
      counts.some(({ res }) => res.pagination.total < all.pagination.total),
    counts.map(({ res }) => res.pagination.total).join(", "),
  );
});

await section("E", async () => {
  const { body } = await open("in-lines", "/invoices/lines");
  const partner = body.items.find((i) => i.partner && i.taxCode);
  const search = seen(page.getByPlaceholder(/^Tìm số HĐ, đối tác/));
  const found = await after(
    () => search.fill(partner.taxCode),
    "/invoices/lines",
    (p) => p.get("search") === partner.taxCode,
  );
  check(
    "E1 tìm theo mã số thuế ra dòng của nhà cung cấp đó",
    found.body.items.length > 0 &&
      found.body.items.every((i) => i.taxCode === partner.taxCode),
    `${found.body.pagination.total} dòng`,
  );
  await page.waitForTimeout(800);
  const [file] = await Promise.all([
    page.waitForEvent("download", { timeout: 60000 }),
    seen(page.getByRole("button", { name: "Xuất Excel" })).click(),
  ]);
  const book = XLSX.read(readFileSync(await file.path()));
  const sheets = book.SheetNames.map((n) =>
    XLSX.utils.sheet_to_json(book.Sheets[n], { header: 1 }),
  );
  const need = ["Đối tác", "MST", "Trạng thái HĐ", "Chi nhánh"];
  const headOf = (rows) =>
    rows.findIndex((r) => need.every((h) => r.includes(h)));
  const rows = sheets.find((s) => headOf(s) >= 0);
  const at = rows ? headOf(rows) : -1;
  const col = rows?.[at].indexOf("MST");
  const data =
    rows
      ?.slice(at + 1)
      .filter((r) => String(r[col] ?? "") === partner.taxCode) ?? [];
  check(
    "E2 file Excel có đối tác, MST, trạng thái, chi nhánh và đúng số dòng đang lọc",
    data.length === found.body.pagination.total,
    `${data.length} dòng, sheet ${book.SheetNames.join(", ")}`,
  );
  const first = found.body.items[0];
  await seen(page.locator("table tbody tr"))
    .getByText(first.description, { exact: false })
    .first()
    .click();
  const drawer = page.locator('[role="dialog"]').last();
  await drawer
    .getByText(`Hóa đơn mua vào: ${first.invoiceNo}`)
    .first()
    .waitFor({ timeout: 30000 });
  check("E3 bấm vào dòng mở đúng hóa đơn", true, first.invoiceNo);
  await page.goBack();
  check(
    "E4 đóng hóa đơn vẫn giữ tìm kiếm",
    (await search.inputValue()) === partner.taxCode,
  );
});

await section("F", async () => {
  await open("out-items", "/invoices/lines/items");
  await seen(page.getByTestId("invoices-sync-menu")).click();
  await page
    .getByRole("dialog")
    .last()
    .getByRole("button", { name: "Xuất Excel" })
    .click();
  await page.waitForTimeout(1500);
  await shot("header-export");
  // Chặn request để không tạo file thật, chỉ đọc chiều hóa đơn web gửi lên
  let sent = "";
  await page.route(
    (url) => url.pathname.includes("export"),
    (route) => {
      if (route.request().method() !== "POST") return route.fallback();
      sent = `${route.request().url()} ${route.request().postData() ?? ""}`;
      return route.abort();
    },
  );
  await page
    .getByRole("dialog")
    .last()
    .getByRole("button", { name: "Xuất Excel" })
    .last()
    .click();
  await page.waitForTimeout(1500);
  await page.unrouteAll({ behavior: "ignoreErrors" });
  check(
    "F1 ở bảng kê bán ra, Xuất Excel đầu trang lấy hóa đơn bán ra",
    /"?direction"?[:=]"?OUT/.test(sent),
    sent.replace(/^\S+ /, ""),
  );
});

await section("G", async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open("in-lines", "/invoices/lines");
  await view("Theo mặt hàng").waitFor();
  await page.waitForTimeout(1000);
  const boxes = await Promise.all(
    ["Theo hóa đơn", "Theo dòng hàng", "Theo mặt hàng"].map((n) =>
      view(n).boundingBox(),
    ),
  );
  check(
    "G1 điện thoại: đủ ba nút trong màn hình, trang không tràn ngang",
    boxes.every((b) => b.x >= 0 && b.x + b.width <= 390) &&
      (await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      )),
  );
  await shot("mobile");
});

await section("H", () => captureInvoiceLinesGuide({ browser, page, flow }));
await browser.close();
process.exit(await flow.finish());
