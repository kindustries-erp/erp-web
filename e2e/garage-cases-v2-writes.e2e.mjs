// E2E ghi của Hoạt động garage V2 (/cases-garage), plan cases-garage-v2-batch-2 mục 4.1.
// A. Tab Tài chính: tạo phiếu thu V2 từ phiếu dịch vụ (điền sẵn), kiểm API, hủy phiếu ở `finally`.
// B. Nút Chứng từ liên kết (chân drawer): hộp chọn hóa đơn mở trên cùng; nếu V2 có hóa đơn thì gắn, mở gốc, gỡ.
// C. Tab Khách hàng: cột Tuổi nợ có bộ lọc. D. Tổng quan, menu Thao tác > Xuất Excel: xuất báo cáo kỳ, tải file.
// E. Mobile 390x844: nút tạo phiếu và hộp tạo phiếu dùng được, hủy không ghi.
// Chỉ chạy trên DB dev/test/staging, không chạy production. Dữ liệu ghi được hoàn nguyên ở `finally`.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin), E2E_CASE_ID.
// Chạy: bun run e2e:garage-cases-v2-writes
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";
import {
  closeVoucherBalances,
  flowHeaders,
} from "./garage-voucher-helpers.mjs";

const API = resolveApiUrl();
const WEB = resolveWebUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
if (!PASSWORD) {
  console.error("Thiếu E2E_PASSWORD.");
  process.exit(2);
}
const SHOTS = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });
const AMOUNT = 12345;
const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 160) : ""}`,
  );
};
const shot = (page, name) =>
  page.screenshot({ path: `${SHOTS}gcv2w-${name}.png` }).catch(() => {});
async function step(name, page, fn) {
  try {
    await fn();
  } catch (err) {
    await shot(page, name.replace(/\W+/g, "-"));
    check(name, false, err instanceof Error ? err.message : err);
  }
}

// ---------- API ----------
const login = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const token = (await login.json()).data?.accessToken;
check("A0 đăng nhập API", Boolean(token));
let branchId = "";
const headers = () => ({
  Authorization: `Bearer ${token}`,
  "Content-Type": "application/json",
  ...(branchId ? { "x-erp-branch-id": branchId } : {}),
});
const api = async (method, path, body) => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { ...headers(), ...flowHeaders(method) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : null };
};
const vouchersOf = async (caseId) =>
  (
    await api(
      "GET",
      `/api/v2/cashflow-garage/vouchers?caseId=${caseId}&page=1&pageSize=200`,
    )
  ).data?.items ?? [];
const linkedOf = async (caseId) => {
  const { data } = await api(
    "GET",
    `/api/v2/cases-garage/${caseId}/linked-invoices`,
  );
  return data?.items ?? data?.data?.items ?? [];
};
const poll = async (fn, ok, ms = 10000) => {
  const end = Date.now() + ms;
  let value = await fn();
  while (!ok(value) && Date.now() < end) {
    await new Promise((r) => setTimeout(r, 500));
    value = await fn();
  }
  return value;
};

// ---------- trình duyệt ----------
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const uiLogin = async (context) => {
  const page = await context.newPage();
  page.setDefaultTimeout(25000);
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForFunction(
    () => !document.querySelector("input[type=password]"),
    null,
    { timeout: 30000 },
  );
  return page;
};
const desktop = await browser.newContext({
  viewport: { width: 1600, height: 1000 },
  acceptDownloads: true,
});
const page = await uiLogin(desktop);
await page.waitForTimeout(1500);
branchId =
  (await page.evaluate(() =>
    localStorage.getItem("erp-app.currentBranchId"),
  )) ?? "";
branchId = branchId.replace(/^"|"$/g, "");

// Phiếu thử: phiếu đồng bộ KGara có khách, còn phải thu, thuộc chi nhánh đang chọn của UI.
let caseRow = null;
if (process.env.E2E_CASE_ID) {
  caseRow = (
    await api("GET", `/api/v2/cases-garage/${process.env.E2E_CASE_ID}`)
  ).data;
} else {
  const list =
    (
      await api(
        "GET",
        `/api/v2/cases-garage?page=1&pageSize=100&sort=-caseDate`,
      )
    ).data?.items ?? [];
  caseRow =
    list.find(
      (c) =>
        c.origin === "KGARA_SYNC" &&
        c.customerName &&
        Number(c.outstandingAmount) > 0,
    ) ?? list.find((c) => c.origin === "KGARA_SYNC" && c.customerName);
}
check("A1 có phiếu thử", Boolean(caseRow?.id), caseRow?.caseCode);
if (!caseRow?.id) {
  await browser.close();
  process.exit(1);
}
const caseId = caseRow.id;
const createdVoucherIds = [];
const createdLinkIds = [];
const openCase = (p, tab) =>
  p.goto(
    `${WEB}/cases-garage?tab=cases&open=${caseId}${tab ? `&openTab=${tab}` : ""}`,
    {
      waitUntil: "domcontentloaded",
    },
  );
// Tên tab có thể kèm số đếm ("Chứng từ liên kết 1"), nên so phần đầu.
// Node hóa đơn: khớp đúng số hóa đơn, tránh khớp nhầm node khác có chuỗi số chứa nó.
const invoiceNode = (invoiceNo) =>
  page
    .locator(".react-flow__node-traceabilityNode")
    .filter({ has: page.getByText(invoiceNo || "@@", { exact: true }) })
    .first();
// Drawer phiếu đang mở (tiêu đề có mã phiếu); khoanh vùng để không trúng nút cùng tên ở chỗ khác.
const caseDrawer = (p) =>
  p.getByRole("dialog").filter({ hasText: caseRow.caseCode }).first();
// Bật chế độ sửa và chờ vào hẳn (nút "Lưu thay đổi" hiện).
const startEdit = async (p) => {
  const drawer = caseDrawer(p);
  await drawer
    .getByRole("button", { name: "Chuyển sang chế độ chỉnh sửa" })
    .first()
    .click();
  await drawer
    .getByRole("button", { name: "Lưu thay đổi" })
    .waitFor({ timeout: 15000 });
};
// Chứng từ liên kết là nút ở chân drawer phiếu, mở drawer riêng chứa canvas.
const openLinkedDocs = async (p) => {
  await caseDrawer(p)
    .getByRole("button", { name: /^Chứng từ liên kết/ })
    .click();
  const drawer = p
    .getByRole("dialog")
    .filter({ hasText: "Chứng từ liên kết:" })
    .last();
  await drawer.waitFor();
  await drawer.locator(".react-flow__node").first().waitFor({ timeout: 30000 });
  return drawer;
};
// Hộp phải nằm trên cùng: điểm giữa đầu hộp thuộc chính hộp (không bị drawer khác che).
const isOnTop = (loc) =>
  loc.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + 20));
  });
const clickTab = (p, name) =>
  p
    .getByRole("tab", { name: new RegExp(`^${name}`) })
    .first()
    .click();

try {
  // ---------- A. Tạo phiếu thu V2 ----------
  await step("A tab Tài chính: tạo phiếu thu", page, async () => {
    const before = await vouchersOf(caseId);
    await openCase(page, "financials");
    const section = page.getByTestId("garage-case-vouchers");
    await section.waitFor({ timeout: 30000 });
    check("A2 thấy mục Phiếu thu chi trong tab Tài chính", true);
    // Nút nằm ở đầu mục (DrawerSection), ngoài phần tử mang data-testid của danh sách.
    await page
      .getByRole("button", { name: "Tạo phiếu thu/chi" })
      .first()
      .click();
    const modal = page
      .getByRole("dialog")
      .filter({ hasText: "Tạo phiếu thu chi" })
      .last();
    await modal.waitFor();
    const partner = modal.locator('input[aria-label="Đối tượng"]');
    check(
      "A3 ô đối tượng điền sẵn tên khách",
      (await partner.inputValue()).length > 0,
      await partner.inputValue(),
    );
    // Gõ như người dùng: chọn hết số điền sẵn rồi gõ đè.
    await modal.getByPlaceholder("Nhập số tiền").click();
    await page.keyboard.press("Control+A");
    await page.keyboard.press("Backspace");
    await page.keyboard.type(String(AMOUNT));
    const saved = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        /\/api\/v2\/cashflow-garage\/vouchers$/.test(r.url()),
    );
    await modal.getByRole("button", { name: "Lưu phiếu" }).click();
    const res = await saved;
    check("A4 POST phiếu thu trả 2xx", res.ok(), res.status());
    const body = await res.json().catch(() => ({}));
    if (body?.data?.id) createdVoucherIds.push(body.data.id);
    await page
      .getByText(/Đã tạo phiếu/)
      .first()
      .waitFor({ timeout: 10000 });
    check("A5 toast đã tạo phiếu", true);
    await closeVoucherBalances(page);
    const after = await poll(
      () => vouchersOf(caseId),
      (v) => v.length === before.length + 1,
    );
    const fresh = after.find((v) => !before.some((b) => b.id === v.id));
    check(
      "A6 API có phiếu mới đúng phiếu dịch vụ",
      fresh &&
        Number(fresh.amount) === AMOUNT &&
        fresh.voucherType === "RECEIPT",
      fresh
        ? `${fresh.voucherCode} ${fresh.status} ${fresh.amount}`
        : "không thấy",
    );
    if (fresh && !createdVoucherIds.includes(fresh.id))
      createdVoucherIds.push(fresh.id);
    check(
      "A7 phiếu thu ghi trạng thái đã thu",
      fresh?.status === "PAID",
      fresh?.status,
    );
    check(
      "A8 biển số lấy từ phiếu dịch vụ",
      !caseRow.licensePlate || fresh?.licensePlate === caseRow.licensePlate,
    );
    await page
      .getByText(fresh?.voucherCode ?? "@@")
      .first()
      .waitFor({ timeout: 10000 });
    check("A9 bảng phiếu hiện phiếu vừa tạo", true);
    await shot(page, "A-voucher");
  });

  // ---------- B. Hóa đơn liên kết ----------
  await step(
    "B tab Chứng từ liên kết: gắn, mở gốc, gỡ hóa đơn",
    page,
    async () => {
      const before = await linkedOf(caseId);
      await openCase(page);
      await startEdit(page);
      const linked = await openLinkedDocs(page);
      await linked.getByRole("button", { name: "Ghép nối chứng từ" }).click();
      const pickerBox = page
        .getByRole("dialog")
        .filter({ hasText: "Chọn hóa đơn" })
        .first();
      const opened = await pickerBox
        .waitFor({ timeout: 5000 })
        .then(() => true)
        .catch(() => false);
      check("B1 nút Ghép nối chứng từ mở hộp chọn hóa đơn", opened);
      if (!opened) return;
      await page.waitForTimeout(600);
      check(
        "B1b hộp chọn hóa đơn nằm trên drawer Chứng từ liên kết",
        await isOnTop(pickerBox),
      );
      // Hóa đơn V2 có thể còn trống (chưa migrate): khi đó không gắn/gỡ được, bỏ qua phần sau.
      await Promise.race([
        pickerBox
          .getByRole("button", { name: "Chọn", exact: true })
          .first()
          .waitFor({ timeout: 20000 }),
        pickerBox.getByText("Không có hóa đơn").waitFor({ timeout: 20000 }),
      ]).catch(() => {});
      if (
        (await pickerBox
          .getByRole("button", { name: "Chọn", exact: true })
          .count()) === 0
      ) {
        console.log("SKIP  B2-B8: V2 chưa có hóa đơn để gắn");
        await pickerBox.getByRole("button", { name: "Hủy" }).click();
        return;
      }
      const picker = page
        .getByRole("dialog")
        .filter({ hasText: "Chọn hóa đơn" })
        .first();
      const choose = picker
        .getByRole("button", { name: "Chọn", exact: true })
        .first();
      await choose.waitFor({ timeout: 20000 });
      const row = choose.locator("xpath=ancestor::tr[1]");
      const rowText = (await row.innerText().catch(() => ""))
        .split(/\s+/)
        .slice(0, 3)
        .join(" ");
      const posted = page.waitForResponse(
        (r) =>
          r.request().method() === "POST" && /\/linked-invoices$/.test(r.url()),
      );
      await choose.click();
      const res = await posted;
      check(
        "B2 POST gắn hóa đơn trả 2xx",
        res.ok(),
        `${res.status()} ${rowText}`,
      );
      const after = await poll(
        () => linkedOf(caseId),
        (v) => v.length === before.length + 1,
      );
      const fresh = after.find((v) => !before.some((b) => b.id === v.id));
      if (fresh?.id) createdLinkIds.push(fresh.id);
      check(
        "B3 API có thêm một hóa đơn liên kết",
        Boolean(fresh),
        fresh?.invoiceNo ?? fresh?.invoice?.invoiceNo,
      );
      await page
        .getByText(/Đã gắn hóa đơn/)
        .first()
        .waitFor({ timeout: 10000 })
        .catch(() => {});

      const invoiceNo = String(
        fresh?.invoiceNo ?? fresh?.invoice?.invoiceNo ?? "",
      );
      const node = invoiceNode(invoiceNo);
      await node.waitFor({ timeout: 20000 });
      check("B4 sơ đồ hiện node hóa đơn vừa gắn", true, invoiceNo);

      await node.scrollIntoViewIfNeeded();
      await node.getByLabel("Mở chi tiết chứng từ").first().click();
      await page.waitForTimeout(800);
      await shot(page, "B-summary");
      const openSource = page.getByRole("button", { name: "Mở chứng từ gốc" });
      await openSource.waitFor({ timeout: 15000 });
      check("B5 hộp tóm tắt có nút Mở chứng từ gốc", true);
      await openSource.click();
      const drawerHit = await page
        .getByRole("dialog")
        .filter({ hasText: invoiceNo || "Hóa đơn" })
        .last()
        .waitFor({ timeout: 20000 })
        .then(() => true)
        .catch(() => false);
      check("B6 mở drawer hóa đơn gốc", drawerHit);
      await shot(page, "B-source");
      for (let i = 0; i < 3; i++) await page.keyboard.press("Escape");
      await page.waitForTimeout(800);

      await openCase(page);
      await startEdit(page);
      await openLinkedDocs(page);
      const node2 = invoiceNode(invoiceNo);
      await node2.waitFor({ timeout: 20000 });
      await node2.scrollIntoViewIfNeeded();
      await node2.getByLabel("Gỡ liên kết chứng từ này").click();
      const confirm = page
        .getByRole("button", { name: "Gỡ liên kết", exact: true })
        .last();
      await confirm.waitFor();
      const deleted = page.waitForResponse(
        (r) =>
          r.request().method() === "DELETE" &&
          /\/linked-invoices\//.test(r.url()),
      );
      await confirm.click();
      const del = await deleted;
      check("B7 DELETE gỡ hóa đơn trả 2xx", del.ok(), del.status());
      const final = await poll(
        () => linkedOf(caseId),
        (v) => v.length === before.length,
      );
      check(
        "B8 API về đúng số hóa đơn ban đầu",
        final.length === before.length,
        `${final.length}/${before.length}`,
      );
      if (final.length === before.length) createdLinkIds.length = 0;
    },
  );

  // ---------- C. Tuổi nợ ----------
  await step("C tab Khách hàng: cột Tuổi nợ có bộ lọc", page, async () => {
    await openCase(page);
    await page
      .getByRole("tab", { name: /theo khách hàng/ })
      .first()
      .click();
    const table = page.getByTestId("garage-case-customer");
    await table.waitFor({ timeout: 30000 });
    const header = table.locator("th", { hasText: "Tuổi nợ" }).first();
    await header.waitFor();
    const filterBtn = header.locator("[aria-haspopup=dialog]");
    check("C1 cột Tuổi nợ có nút lọc/sắp", (await filterBtn.count()) > 0);
  });

  // ---------- D. Báo cáo kỳ ----------
  await step("D tab Tổng quan: xuất báo cáo kỳ", page, async () => {
    await page.goto(`${WEB}/cases-garage?tab=overview`, {
      waitUntil: "domcontentloaded",
    });
    // Xuất báo cáo kỳ nằm trong menu "Thao tác" của trang.
    await page.getByRole("button", { name: "Thao tác" }).click();
    await page.getByText("Xuất Excel", { exact: true }).first().click();
    const drawer = page
      .getByRole("dialog")
      .filter({ hasText: "Xuất Excel báo cáo Garage" })
      .last();
    await drawer.waitFor();
    check("D1 mở drawer xuất Excel báo cáo Garage", true);
    // Hai loại báo cáo; mặc định "Báo cáo theo kỳ" với nội dung chọn sẵn.
    const kinds = ["Báo cáo theo kỳ", "Bảng kê phiếu dịch vụ"];
    let kindSeen = 0;
    for (const k of kinds)
      if ((await drawer.getByText(k, { exact: true }).count()) > 0) kindSeen++;
    check("D2 có hai loại báo cáo", kindSeen === 2, `${kindSeen}/2`);
    check(
      "D3 nội dung báo cáo kỳ chọn sẵn mục tổng quan",
      (await drawer.getByText("Báo cáo (tổng quan)").count()) > 0,
    );
    const started = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        /export\/period\/background$/.test(r.url()),
    );
    const download = page.waitForEvent("download", { timeout: 120000 });
    await drawer.getByRole("button", { name: /^Xuất Excel$/ }).click();
    const res = await started;
    check("D4 POST bắt đầu xuất trả 2xx", res.ok(), res.status());
    const file = await download;
    check(
      "D5 tự tải file .xlsx",
      /\.xlsx$/.test(file.suggestedFilename()),
      file.suggestedFilename(),
    );
  });
} finally {
  for (const id of createdVoucherIds) {
    const res = await api(
      "POST",
      `/api/v2/cashflow-garage/vouchers/${id}/cancel`,
    );
    check(`Z hủy phiếu thử ${id.slice(0, 8)}`, res.status < 300, res.status);
  }
  for (const id of createdLinkIds) {
    const res = await api(
      "DELETE",
      `/api/v2/cases-garage/${caseId}/linked-invoices/${id}`,
    );
    check(`Z gỡ hóa đơn thử ${id.slice(0, 8)}`, res.status < 300, res.status);
  }
}

// ---------- E. Mobile ----------
const mobileCtx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});
const mobile = await uiLogin(mobileCtx);
await step("E mobile: hộp tạo phiếu", mobile, async () => {
  const before = (await vouchersOf(caseId)).length;
  await openCase(mobile, "financials");
  const button = mobile.getByRole("button", { name: "Tạo phiếu thu/chi" });
  await button.waitFor({ timeout: 30000 });
  const box = await button.boundingBox();
  check(
    "E1 nút tạo phiếu nằm trong màn hình",
    box && box.x >= 0 && box.x + box.width <= 390,
    JSON.stringify(box),
  );
  await button.click();
  const modal = mobile
    .getByRole("dialog")
    .filter({ hasText: "Tạo phiếu thu chi" })
    .last();
  await modal.waitFor();
  const amount = modal.getByPlaceholder("Nhập số tiền");
  const inputBox = await amount.boundingBox();
  check(
    "E2 ô số tiền vừa màn hình",
    inputBox && inputBox.x + inputBox.width <= 390,
    JSON.stringify(inputBox),
  );
  await shot(mobile, "E-mobile-modal");
  await modal.getByRole("button", { name: "Hủy", exact: true }).click();
  await modal.waitFor({ state: "hidden" });
  check(
    "E3 hủy thì không tạo phiếu",
    (await vouchersOf(caseId)).length === before,
  );
});

await browser.close();
const failed = results.filter((r) => !r.pass).length;
console.log(
  `\nTổng: ${results.length - failed} PASS, ${failed} FAIL (phiếu ${caseRow.caseCode})`,
);
process.exit(failed ? 1 : 0);
