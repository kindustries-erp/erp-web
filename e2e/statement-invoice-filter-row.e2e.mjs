// E2E chế độ xem và hàng bộ lọc của Sao kê & sổ quỹ, hàng bộ lọc của Hóa đơn V2 (KINDU-6917), trên API thật.
// Không sửa chứng từ nào. Cấu hình bảng của tài khoản thử được trả lại ở cuối.
// Trả về trang lưu đồ e2e/.artifacts/statement-invoice-filter-row/index.html.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH.
import {
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import { FLOWS } from "./statement-invoice-filter-row.flows.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "statement-invoice-filter-row",
  title: "Chế độ xem và hàng bộ lọc: Sao kê, Hóa đơn",
  web: WEB,
  flows: FLOWS,
  dataNote: "Chỉ xem chứng từ, không sửa dữ liệu.",
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const PREFS = "/api/v2/table-preferences";
const CASHFLOW = "/api/v2/cashflow-vouchers-management";
const BANK = "v2-cashflow-management-bank";
const TABLES = [
  BANK,
  "v2-cashflow-management-cash",
  "erp-invoices-table-IN",
  "erp-invoices-table-OUT",
  "finance-invoice-lines-IN",
  "finance-invoice-items-IN",
];
const EMPTY = {
  columns: { visibility: {}, order: [], sizing: {} },
  views: { customViews: [] },
};
const ALL_VIEW = "Tất cả cột";
const RECONCILE = "Đối soát hóa đơn";

const call = apiCall(await apiLogin(EMAIL));
const get = async (path) => {
  const r = await call("GET", path);
  if (r.status !== 200) throw new Error(`${path}: ${r.status}`);
  return r.body?.data ?? r.body;
};
const setPrefs = async (id, prefs) => {
  const r = await call("PATCH", `${PREFS}/${encodeURIComponent(id)}`, prefs);
  if (r.status >= 300) throw new Error(`Lưu cấu hình ${id}: ${r.status}`);
};
const all = (await get(PREFS)).items ?? [];
const saved = TABLES.map((id) => all.find((x) => x.tableId === id));
const session = await openBrowser({ email: EMAIL });
const errors = [];
let page;
let part = "A";
const check = (label, ok, detail) => flow.check(part, label, ok, detail);

const pins = async () =>
  page
    .locator('[data-testid^="pinned-filter-"]')
    .evaluateAll((els) =>
      els.map((e) => e.dataset.testid.replace("pinned-filter-", "")),
    );
const pinned = (key) => page.getByTestId(`pinned-filter-${key}`);
const account = () =>
  page.getByRole("combobox", { name: /^(Tài khoản ngân hàng|Bank account)$/ });
const headers = async () =>
  (await page.locator("main thead th").allInnerTexts())
    .map((x) => x.trim().toLowerCase())
    .filter((x) => x && x !== "#");
const pop = () => page.locator("[data-radix-popper-content-wrapper]").last();
/** Chờ một lần tải; lỗi chờ được bắt ở `await` nên không làm dừng kịch bản trước bước trả cấu hình. */
const waitGet = (pred) => {
  const wait = page.waitForResponse(
    (r) => r.request().method() === "GET" && pred(new URL(r.url())),
  );
  wait.catch(() => {});
  return wait;
};
const listOf = (path, pred) =>
  waitGet((url) => url.pathname === path && pred(url.searchParams));
const mask = () =>
  page.addStyleTag({
    content: `main tbody td:nth-child(n+3), main tfoot td, main li, [role="option"],
      [role="combobox"][aria-label^="Tài khoản"][data-e2e-chosen] span,
      [data-v2-combobox-panel] { filter: blur(6px) !important; }`,
  });
const open = async (url, pin, { rows = true } = {}) => {
  await page.goto(`${WEB}${url}`, { waitUntil: "domcontentloaded" });
  await pinned(pin).waitFor();
  if (rows)
    await page.locator("main tbody tr td:nth-child(3)").first().waitFor();
  await mask();
};
const viewButton = () =>
  page.getByRole("button", { name: "Chế độ xem", exact: true });
const pickView = async (name) => {
  await viewButton().click();
  await pop().getByText(name, { exact: true }).click();
  await pop().waitFor({ state: "hidden" });
};
const applyFilter = async (key, value) => {
  await pinned(key).getByRole("button").first().click();
  await pop().getByText(value, { exact: true }).first().click();
  await pop().getByRole("button", { name: "Áp dụng" }).click();
  await pop().waitFor({ state: "hidden" });
};
const maskNotes = () =>
  page
    .getByText(/^Tổng đã loại/)
    .evaluateAll((els) => els.forEach((e) => (e.style.filter = "blur(6px)")));

try {
  for (const id of TABLES) await setPrefs(id, EMPTY);
  const rows = (await get(`${CASHFLOW}?sourceType=BANK&pageSize=100`)).items;
  const accountId = rows.find((r) => r.bankAccountId)?.bankAccountId;
  page = await newSharpPage(session.browser, session.page);
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => errors.push(e.message));

  // A. Sao kê
  await open("/cashflow-management?tab=bank", "periodDate");
  const overview = await headers();
  check(
    "Mở lần đầu: Tổng quan, 10 cột",
    (await viewButton().innerText()).includes("Tổng quan") &&
      overview.length === 10 &&
      !overview.includes("chưa cấn"),
    overview.join(", "),
  );
  check(
    "Hàng bộ lọc: tài khoản, Kỳ, Mục đích, Cấn trừ",
    (await account().isVisible()) &&
      (await pins()).join() === "periodDate,cashflowPurpose,netoffStatus",
  );
  const [box, first] = await Promise.all([
    account().boundingBox(),
    pinned("periodDate").boundingBox(),
  ]);
  check(
    "Ô tài khoản cùng hàng, cùng chiều cao với các bộ lọc",
    Math.abs(box.y - first.y) <= 1 && Math.abs(box.height - first.height) <= 1,
    `${Math.round(box.height)}px và ${Math.round(first.height)}px`,
  );

  await flow.shot(page, "A", "account", [[account(), "Bấm ô tài khoản"]], {
    show: [pinned("netoffStatus")],
  });
  await account().click();
  const byAccount = listOf(CASHFLOW, (q) => !!q.get("bankAccountId"));
  await page.locator('[role="option"]').first().click();
  const chosen = new URL((await byAccount).url()).searchParams.get(
    "bankAccountId",
  );
  check(
    "Chọn tài khoản: bảng gửi đúng tài khoản, địa chỉ trang có ghi lại",
    new URL(page.url()).searchParams.get("bankAccount") === chosen,
  );
  await account().evaluate((e) => e.setAttribute("data-e2e-chosen", ""));

  const byNetoff = listOf(CASHFLOW, (q) =>
    (q.get("column_filters") ?? "").includes("netoffStatus"),
  );
  await applyFilter("netoffStatus", "Chưa cấn");
  const both = new URL((await byNetoff).url()).searchParams;
  check(
    "Lọc Chưa cấn: cả hai điều kiện cùng áp dụng",
    both.get("bankAccountId") === chosen &&
      both.get("column_filters").includes("NONE"),
  );
  await flow.shot(page, "A", "netoff", [
    [pinned("netoffStatus"), "Chọn Chưa cấn"],
  ]);

  await pickView(RECONCILE);
  const reconcile = await headers();
  check(
    "Đối soát hóa đơn: 12 cột, có Tình trạng HĐ, Hóa đơn, Cấn trừ, Chưa cấn, không có Số dư",
    reconcile.length === 12 &&
      ["tình trạng hđ", "hóa đơn", "cấn trừ", "chưa cấn"].every((x) =>
        reconcile.includes(x),
      ) &&
      !reconcile.includes("số dư"),
    reconcile.join(", "),
  );
  await flow.shot(page, "A", "reconcile", [
    [viewButton(), "Chọn Đối soát hóa đơn"],
  ]);
  await page.waitForTimeout(1500); // chờ lưu cấu hình lên máy chủ
  await page.reload({ waitUntil: "domcontentloaded" });
  await pinned("netoffStatus").waitFor();
  await page.locator("main thead th").nth(5).waitFor();
  check(
    "Tải lại: giữ chế độ xem, tài khoản và bộ lọc",
    (await viewButton().innerText()).includes(RECONCILE) &&
      (await pinned("netoffStatus").getAttribute("data-active")) === "true" &&
      new URL(page.url()).searchParams.get("bankAccount") === chosen,
  );
  await pinned("netoffStatus")
    .getByRole("button", { name: /^Gỡ bộ lọc/ })
    .click();
  check(
    "Bỏ một bộ lọc thì tài khoản vẫn giữ",
    (await pinned("netoffStatus").getAttribute("data-active")) === "false" &&
      new URL(page.url()).searchParams.get("bankAccount") === chosen,
  );
  await pickView(ALL_VIEW);
  check(
    "Tất cả cột: đủ 18 cột, cột Kỳ ẩn sẵn",
    (await headers()).length === 18,
  );

  await open(
    `/cashflow-management?tab=bank&bankAccount=${accountId}`,
    "periodDate",
  );
  await page.waitForFunction(
    () =>
      !document
        .querySelector('[role="combobox"][aria-label="Tài khoản ngân hàng"]')
        ?.textContent.includes("Tất cả"),
  );
  check("Link cũ có bankAccount: ô tài khoản hiện đúng tên", true);

  await open("/cashflow-management?tab=cash", "periodDate", { rows: false }); // tháng này có thể chưa có giao dịch tiền mặt
  check(
    "Sổ quỹ: ô Sổ quỹ, vẫn ở Tổng quan dù Sao kê đã đổi",
    (await page.getByRole("combobox", { name: "Sổ quỹ" }).isVisible()) &&
      (await viewButton().innerText()).includes("Tổng quan"),
  );

  // Trang chỉ nạp cấu hình từ máy chủ khi đăng nhập, nên đặt thẳng vào bản lưu trên trình duyệt
  await page.evaluate(
    ([id, prefs]) => {
      const key = "v2_table_preferences";
      const store = JSON.parse(localStorage.getItem(key));
      store.state.tables[id] = prefs;
      localStorage.setItem(key, JSON.stringify(store));
    },
    [
      BANK,
      {
        columns: { visibility: { balance: false }, order: [], sizing: {} },
        views: { customViews: [], pinnedFilters: ["transDate"] },
      },
    ],
  );
  await open("/cashflow-management?tab=bank", "transDate");
  const old = await headers();
  check(
    "Người đã tự ẩn cột: mở ở Tất cả cột, cột đã ẩn vẫn ẩn",
    (await viewButton().innerText()).includes(ALL_VIEW) &&
      old.length === 17 &&
      !old.includes("số dư"),
  );
  check(
    "Bộ lọc đã bỏ ghim không tự ghim lại; Kỳ đang lọc thì vẫn hiện",
    (await pins()).join() === "transDate,periodDate",
  );

  // B. Hóa đơn
  part = "B";
  await open("/invoices-finance?tab=in", "periodDate");
  check(
    "Theo hóa đơn: Kỳ, Trạng thái HĐ, Hạch toán",
    (await pins()).join() === "periodDate,taxInvoiceStatus,posting",
  );
  const tab = (name) => page.getByRole("tab", { name, exact: true });
  const [t1, p1] = await Promise.all([
    tab("Theo mặt hàng").boundingBox(),
    pinned("posting").boundingBox(),
  ]);
  check(
    "Nút ba cách xem và bộ lọc nằm cùng một hàng",
    Math.abs(t1.y + t1.height / 2 - (p1.y + p1.height / 2)) <= 3,
  );
  const filtered = waitGet((url) =>
    (url.searchParams.get("column_filters") ?? "").includes("taxInvoiceStatus"),
  );
  await applyFilter("taxInvoiceStatus", "Hóa đơn mới");
  check("Lọc Trạng thái HĐ ngay trên hàng", (await filtered).ok());
  await maskNotes();
  await flow.shot(page, "B", "status", [
    [pinned("taxInvoiceStatus"), "Chọn trạng thái"],
  ]);
  for (const [name, key, want, node] of [
    ["Theo dòng hàng", "in-lines", "periodDate,taxInvoiceStatus", "lines"],
    ["Theo mặt hàng", "in-items", "periodDate", "items"],
  ]) {
    await tab(name).click();
    await page.waitForFunction(
      (k) => new URLSearchParams(location.search).get("tab") === k,
      key,
    );
    await page.waitForFunction(
      (w) =>
        [...document.querySelectorAll('[data-testid^="pinned-filter-"]')]
          .filter((e) => e.offsetParent)
          .map((e) => e.dataset.testid.slice(14))
          .join() === w,
      want,
    );
    check(`${name}: đúng bộ lọc ghim sẵn`, true, want);
    await page
      .locator("main tbody tr:visible td:nth-child(3)")
      .first()
      .waitFor();
    // Ghi chú tổng tải sau bảng, phải chờ có rồi mới làm mờ
    if (node === "lines")
      await page
        .getByText(/^Tổng đã loại/)
        .last()
        .waitFor({ timeout: 4000 })
        .catch(() => {}); // tháng không có hóa đơn bị loại thì không có ghi chú
    await maskNotes();
    await flow.shot(page, "B", node, [[tab(name), `Bấm ${name}`]]);
  }
  await open("/invoices-finance?tab=out", "periodDate");
  check("Hóa đơn bán ra cũng có hàng bộ lọc", (await pins()).length === 3);

  // Điện thoại
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [url, pin, last] of [
    ["/cashflow-management?tab=bank", "periodDate", "periodDate"],
    ["/invoices-finance?tab=in", "periodDate", "posting"],
  ]) {
    await page.goto(`${WEB}${url}`, { waitUntil: "domcontentloaded" });
    await pinned(pin).waitFor();
    await pinned(last).scrollIntoViewIfNeeded();
    const [b, over] = await Promise.all([
      pinned(last).boundingBox(),
      page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ]);
    check(
      `Điện thoại ${url.split("?")[0]}: vuốt tới bộ lọc cuối được, trang không tràn ngang`,
      b.x >= 0 && b.x + b.width <= 391 && over <= 0,
    );
  }
  check("Không có lỗi JavaScript", errors.length === 0, errors.join(" | "));
} catch (error) {
  check("Chạy hết kịch bản", false, error?.message);
  await flow.shotError(page);
} finally {
  await session.browser.close();
  for (const [i, id] of TABLES.entries())
    await setPrefs(id, {
      columns: saved[i]?.columns ?? EMPTY.columns,
      views: saved[i]?.views ?? EMPTY.views,
    });
}
process.exit(await flow.finish());
