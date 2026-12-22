// E2E đối chiếu thu chi phiếu dịch vụ bằng file Excel (/cases-garage), KINDU-4995.
// A. Tìm qua API một PDV còn phải thu > 5.000, ưu tiên PDV khác chi nhánh shell đang chọn
//    (đối chiếu không lọc chi nhánh nên vẫn phải mở và tải file được).
// B. Mở drawer PDV, bấm "Đối chiếu thu chi" ở chân drawer: drawer đối chiếu riêng PDV, không có ô khoảng ngày.
// C. Tải file (dòng 1 SUM, dòng 3 nhãn VÙNG ĐIỀN / CHỈ XEM, tiêu đề (*) ở dòng 4, dòng 5 ví dụ VD,
//    dòng PDV từ dòng 6, dòng phiếu cấp 2 dưới PDV, sheet Hóa đơn), điền 1 phiếu thu 1.000 vào dòng trống và
//    1 hóa đơn smoke (tạo qua API) vào sheet Hóa đơn, upload: bảng khác biệt có "Tạo phiếu" và "Gắn chứng từ"
//    (Hóa đơn ...), chưa ghi DB. KINDU-5149: thêm 1 phiếu ở vùng trống cuối có Mã dòng tiền không tồn tại;
//    upload xong drawer xem trước tự mở: dải tổng, nhóm PDV mở sẵn, dòng cảnh báo chưa chọn, bấm dòng thì cột phải
//    có gợi ý, tab Lỗi rỗng; đóng rồi mở lại bằng "Xem trước và áp dụng"; "Áp dụng 2 dòng" ở footer drawer xem trước.
//    Xác nhận: tạo 1 phiếu (dòng cảnh báo không áp), công nợ giảm 1.000, gắn hóa đơn.
// D. Tab Lịch sử: lô chờ cũ hiện "Đã bỏ" (C2d upload lại), lô áp hiện "2/3", tải file kết quả; hoàn tác lô,
//    công nợ trở lại, hóa đơn gỡ khỏi PDV; upload lại rồi bỏ lô chưa áp từ lịch sử (KINDU-5162).
// KINDU-5023: hóa đơn E2E xóa mềm ở `finally`.
// E. Tab Tổng quan: menu cạnh nút chính "Xuất Excel" có "Đối chiếu thu chi" mở drawer theo kỳ (có ô khoảng ngày).
// E2. Tab Phiếu dịch vụ: menu toolbar có "Đối chiếu thu chi" mở drawer theo kỳ.
// F. Tab Tổng quan: bấm nút chính "Xuất Excel" mở drawer xuất.
// G. /cashflow-garage tab Tổng quan và Phiếu thu chi: menu có "Đối chiếu thu chi" mở drawer theo kỳ.
// GHI DB và R2: chỉ chạy trên DB dev/test (`erp_demo`). `finally` hủy phiếu còn sót.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin).
// Chạy: bun run e2e:garage-case-reconciliation
import { chromium } from "playwright-core";
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";
import { flowHeaders } from "./garage-voucher-helpers.mjs";

// exceljs nằm ở repo API (web không phụ thuộc exceljs); chỉ E2E cần để sửa file.
const ExcelJS = createRequire(
  new URL("../../erp-api/package.json", import.meta.url),
)("exceljs");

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
const results = [];
const check = (name, pass, detail = "") => {
  results.push({ name, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + String(detail).slice(0, 160) : ""}`,
  );
};
const shot = (page, name) =>
  page.screenshot({ path: `${SHOTS}gcrecon-${name}.png` }).catch(() => {});
async function step(name, page, fn) {
  try {
    await fn();
  } catch (err) {
    await shot(page, name.replace(/\W+/g, "-"));
    check(name, false, err instanceof Error ? err.message : err);
  }
}
const posted = (page, suffix) => {
  const wait = page.waitForResponse(
    (r) =>
      r.request().method() === "POST" &&
      new URL(r.url()).pathname.endsWith(suffix),
    { timeout: 60000 },
  );
  wait.catch(() => {});
  return wait;
};
const WARN_CODE = "E2E-KHONG-CO-404";
const REVIEW_DIALOG = (page) =>
  page
    .getByRole("dialog")
    .filter({ has: page.getByTestId("reconciliation-review-drawer") });
const inFooter = async (page, locator) => {
  const box = await locator.boundingBox();
  return (
    Boolean(box) && page.viewportSize().height - (box.y + box.height) <= 40
  );
};

// ---------- API ----------
const login = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const token = (await login.json()).data?.accessToken;
check("A0 đăng nhập API", Boolean(token));
const api = async (method, path, body) => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...flowHeaders(method),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : null };
};
const unwrap = (res) => res.data?.data ?? res.data;
const LEDGER = "/api/v2/cashflow-garage/debts/ledger";
const balance = async (caseId) => {
  const rows =
    unwrap(
      await api(
        "GET",
        `${LEDGER}?caseId=${caseId}&direction=RECEIVABLE&pageSize=100`,
      ),
    )?.items ?? [];
  return rows.reduce((s, r) => s + Number(r.balanceAmount), 0);
};

// ---------- trình duyệt ----------
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 1600, height: 1000 },
  acceptDownloads: true,
});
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
await page.waitForTimeout(1500);
// Đối chiếu không theo chi nhánh: ưu tiên PDV KHÁC chi nhánh shell đang chọn (store zustand `erp-app`)
// để bắt lỗi cũ "Không có phiếu dịch vụ nào trong phạm vi" khi shell đang chọn chi nhánh khác.
const shellBranch = await page.evaluate(() => {
  try {
    return (
      JSON.parse(localStorage.getItem("erp-app") ?? "{}").state
        ?.currentBranchId ?? ""
    );
  } catch {
    return "";
  }
});
const ledger = unwrap(
  await api(
    "GET",
    `${LEDGER}?direction=RECEIVABLE&sort=-balanceAmount&pageSize=50`,
  ),
);
let debt = null;
for (const d of ledger?.items ?? []) {
  if (!d.caseId || Number(d.balanceAmount) <= 5000) continue;
  const record = unwrap(await api("GET", `/api/v2/cases-garage/${d.caseId}`));
  const candidate = { caseId: d.caseId, branchId: record?.branchId ?? null };
  debt ??= candidate;
  if (!shellBranch || candidate.branchId !== shellBranch) {
    debt = candidate;
    break;
  }
}
console.log(
  `INFO shell=${shellBranch || "(không chọn)"} PDV=${debt?.branchId ?? "(trống)"}`,
);
check("A1 có PDV còn phải thu để thử", Boolean(debt));
if (!debt) {
  await browser.close();
  process.exit(1);
}
const caseId = debt.caseId;
const caseCode = unwrap(
  await api("GET", `/api/v2/cases-garage/${caseId}`),
)?.caseCode;
let before = 0;
let applied = false;
let voucherIds = [];
const headerOf = (ws, rowNo = 1) =>
  (ws.getRow(rowNo).values ?? []).map((h) =>
    typeof h === "string" ? h.replace(/\s*\(\*\)$/, "") : h,
  );
const linkedInvoiceIds = async () => {
  const d = unwrap(
    await api("GET", `/api/v2/cases-garage/${caseId}/linked-invoices`),
  );
  const list = Array.isArray(d) ? d : (d?.items ?? []);
  return list.map((x) => x.invoiceId ?? x.invoice?.id ?? x.id);
};
const SERIAL = "E2E26";
const INVOICE_NO = String(Date.now() % 10_000_000);
const invoice = unwrap(
  await api("POST", "/api/v2/invoices", {
    invoiceNo: INVOICE_NO,
    serialNo: SERIAL,
    invoiceDate: new Date().toISOString().slice(0, 10),
    direction: "OUT",
  }),
);
const invoiceId = invoice?.id ?? null;
check("A2 tạo hóa đơn E2E", Boolean(invoiceId));

try {
  await step("B1 mở đối chiếu từ drawer PDV", page, async () => {
    await page.goto(`${WEB}/cases-garage?tab=cases&open=${caseId}`, {
      waitUntil: "domcontentloaded",
    });
    await page
      .getByRole("button", { name: "Đối chiếu thu chi", exact: true })
      .click();
    await page.getByText(`Đối chiếu thu chi ${caseCode}`).first().waitFor();
    const range = await page.getByText(/\d{2}\/\d{2}\/\d{4} đến \d{2}/).count();
    await shot(page, "drawer-case");
    check("B1 mở đối chiếu từ drawer PDV, không có ô kỳ", range === 0);
  });

  await step("C1 tải file, điền 1 phiếu thu và 1 hóa đơn", page, async () => {
    const download = page.waitForEvent("download", { timeout: 60000 });
    await page.getByRole("button", { name: "Tải file Excel" }).click();
    const path = `${SHOTS}gcrecon.xlsx`;
    await (await download).saveAs(path);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(path);
    const ws = wb.getWorksheet("Đối chiếu");
    // Sheet Đối chiếu: dòng 1–2 tổng, dòng 3 dải vùng, dòng 4 tiêu đề, dòng 5 ví dụ, dữ liệu từ dòng 6.
    const headers = headerOf(ws, 4);
    const col = (name) => headers.indexOf(name);
    const marked = ws.getRow(4).getCell(col("Loại")).value === "Loại (*)";
    const example = ws.getRow(5).getCell(col("Khóa dòng")).value === "VD";
    const band = JSON.stringify(ws.getRow(3).values ?? []);
    const zones =
      band.includes("VÙNG ĐIỀN") &&
      band.includes("CHỈ XEM") &&
      col("Loại") < col("Hóa đơn đã gắn") &&
      String(
        ws.getRow(1).getCell(col("Tổng Doanh thu")).value?.formula ?? "",
      ).startsWith("SUM(");
    // Dòng PDV (Khóa dòng CASE:) mang cột "Chi tiết trong kỳ", in đậm; dòng phiếu nằm ngay dưới.
    const isCaseRow = (r) =>
      String(r.getCell(col("Khóa dòng")).value ?? "").startsWith("CASE:");
    const caseRow = ws.getRow(6);
    const pnlRow =
      isCaseRow(caseRow) &&
      caseRow.getCell(col("Mã PDV")).value === caseCode &&
      col("Tổng Doanh thu") > 0 &&
      col("Hóa đơn đã gắn") > 0 &&
      caseRow.getCell(col("Mã PDV")).font?.bold === true;
    let blank = 0;
    ws.eachRow((r, n) => {
      if (n < 6 || blank || isCaseRow(r)) return;
      const filled = ["Mã phiếu", "Loại", "Số tiền"].some(
        (h) => r.getCell(col(h)).value,
      );
      if (r.getCell(col("Mã PDV")).value === caseCode && !filled) blank = n;
    });
    const row = ws.getRow(blank);
    const outlined = row.outlineLevel === 1 && !caseRow.outlineLevel;
    const typeList = row.getCell(col("Loại")).dataValidation?.type;
    row.getCell(col("Loại")).value = "Thu";
    row.getCell(col("Ngày")).value = new Date();
    row.getCell(col("Bên trả")).value = "KH";
    row.getCell(col("Số tiền")).value = 1000;
    row.getCell(col("Phương thức")).value = "Tiền mặt";
    row.getCell(col("Nội dung")).value = "1. KH thanh toán";
    row.getCell(col("Ghi chú")).value = "[E2E] đối chiếu PDV";
    // Phiếu thêm ở vùng trống cuối file: Mã dòng tiền không tồn tại thành cảnh báo, mặc định không chọn.
    const extra = ws.getRow(ws.rowCount + 2);
    extra.getCell(col("Mã PDV")).value = caseCode;
    extra.getCell(col("Loại")).value = "Thu";
    extra.getCell(col("Ngày")).value = new Date();
    extra.getCell(col("Bên trả")).value = "KH";
    extra.getCell(col("Số tiền")).value = 500;
    extra.getCell(col("Phương thức")).value = "Tiền mặt";
    extra.getCell(col("Mã dòng tiền")).value = WARN_CODE;
    extra.getCell(col("Nội dung")).value = "1. KH thanh toán";
    extra.getCell(col("Ghi chú")).value = "[E2E] Mã dòng tiền sai";
    const inv = wb.getWorksheet("Hóa đơn");
    const ih = inv ? headerOf(inv) : [];
    if (inv) {
      let free = 3;
      while (inv.getRow(free).getCell(ih.indexOf("Mã PDV")).value) free++;
      const r = inv.getRow(free);
      r.getCell(ih.indexOf("Mã PDV")).value = caseCode;
      r.getCell(ih.indexOf("Chiều")).value = "Ra";
      r.getCell(ih.indexOf("Ký hiệu")).value = SERIAL;
      r.getCell(ih.indexOf("Số HĐ")).value = INVOICE_NO;
    }
    await wb.xlsx.writeFile(`${SHOTS}gcrecon-sua.xlsx`);
    check(
      "C1 file: dải VÙNG ĐIỀN/CHỈ XEM, SUM dòng 1, tiêu đề (*) dòng 4, dòng 5 ví dụ, dòng 6 PDV theo Chi tiết trong kỳ, dòng trống cấp 2, ô Loại có dropdown, có sheet Hóa đơn",
      marked &&
        example &&
        zones &&
        pnlRow &&
        outlined &&
        blank > 6 &&
        typeList === "list" &&
        Boolean(inv),
      `marked=${marked} example=${example} zones=${zones} pnl=${pnlRow} outlined=${outlined} blank=${blank} type=${typeList} inv=${Boolean(inv)}`,
    );
  });

  await step("C2 upload, drawer xem trước tự mở, chưa ghi", page, async () => {
    before = await balance(caseId);
    const wait = posted(page, "/reconciliation/preview");
    await page
      .locator("input[type=file]")
      .setInputFiles(`${SHOTS}gcrecon-sua.xlsx`);
    const res = await wait;
    const dialog = REVIEW_DIALOG(page);
    await dialog.getByText("Xem trước file đối chiếu").first().waitFor();
    const summary = await dialog
      .getByTestId("reconciliation-review-summary")
      .isVisible();
    const rows = dialog.getByTestId(`reconciliation-review-rows-${caseId}`);
    await rows.waitFor();
    await rows.getByText("Tạo mới").first().waitFor();
    await rows.getByText("Gắn chứng từ").first().waitFor();
    const warnRow = rows.locator("tr", { hasText: WARN_CODE }).first();
    await warnRow.waitFor();
    const warnBadge = await warnRow.getByText("Cảnh báo").first().isVisible();
    const warnBox = warnRow.getByRole("checkbox").first();
    const warnChecked =
      (await warnBox.count()) > 0 ? await warnBox.isChecked() : null;
    const apply = dialog.getByRole("button", { name: "Áp dụng 2 dòng" });
    await apply.waitFor();
    const footer = await inFooter(page, apply);
    const now = await balance(caseId);
    await shot(page, "review");
    check(
      "C2 upload: drawer xem trước tự mở, dải tổng, nhóm PDV mở sẵn, dòng cảnh báo chưa chọn, nút áp ở footer, chưa ghi",
      res.ok() &&
        summary &&
        warnBadge &&
        warnChecked === false &&
        footer &&
        now === before,
      `${res.status()} summary=${summary} badge=${warnBadge} checked=${warnChecked} footer=${footer} before=${before} now=${now}`,
    );
  });

  await step("C2b chi tiết dòng, tab Lỗi, đóng rồi mở lại", page, async () => {
    const dialog = REVIEW_DIALOG(page);
    const rows = dialog.getByTestId(`reconciliation-review-rows-${caseId}`);
    await rows
      .locator("tr", { hasText: WARN_CODE })
      .first()
      .getByText(WARN_CODE)
      .first()
      .click();
    const detail = dialog.getByTestId("reconciliation-review-row-detail");
    await detail.waitFor();
    const hint = await detail
      .getByText(/Gợi ý:.*Sổ dòng tiền/)
      .first()
      .isVisible();
    await dialog.getByRole("tab", { name: /^Lỗi/ }).first().click();
    const empty = await dialog
      .getByText("Không có dòng nào")
      .first()
      .isVisible();
    await dialog
      .getByRole("tab", { name: /^Tất cả/ })
      .first()
      .click();
    await dialog
      .getByRole("button", { name: "Đóng", exact: true })
      .last()
      .click();
    await page.getByTestId("reconciliation-review-entry").waitFor();
    const closed = await page
      .getByTestId("reconciliation-review-drawer")
      .waitFor({ state: "hidden", timeout: 10000 })
      .then(
        () => true,
        () => false,
      );
    await page
      .getByRole("button", { name: /Xem trước và áp dụng/ })
      .first()
      .click();
    await REVIEW_DIALOG(page)
      .getByText("Xem trước file đối chiếu")
      .first()
      .waitFor();
    check(
      "C2b bấm dòng cảnh báo: cột phải có gợi ý; tab Lỗi rỗng; đóng rồi mở lại được",
      hint && empty && closed,
      `hint=${hint} empty=${empty} closed=${closed}`,
    );
  });

  await step("C2c drawer xem trước trên mobile 390px", page, async () => {
    // Tab riêng mở từ đầu ở 390px (đổi viewport giữa chừng làm drawer đổi bố cục và đóng).
    const mobile = await context.newPage();
    mobile.setDefaultTimeout(25000);
    try {
      await mobile.setViewportSize({ width: 390, height: 844 });
      await mobile.goto(`${WEB}/cases-garage?tab=cases&open=${caseId}`, {
        waitUntil: "domcontentloaded",
      });
      await mobile
        .getByRole("button", { name: "Đối chiếu thu chi", exact: true })
        .click();
      await mobile.getByText(`Đối chiếu thu chi ${caseCode}`).first().waitFor();
      const wait = posted(mobile, "/reconciliation/preview");
      await mobile
        .locator("input[type=file]")
        .setInputFiles(`${SHOTS}gcrecon-sua.xlsx`);
      const res = await wait;
      const dialog = REVIEW_DIALOG(mobile);
      await dialog.getByText("Xem trước file đối chiếu").first().waitFor();
      const apply = dialog.getByRole("button", { name: "Áp dụng 2 dòng" });
      await apply.waitFor();
      const warn = await dialog.getByText(WARN_CODE).first().isVisible();
      const fits = await mobile.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1,
      );
      await shot(mobile, "review-mobile");
      check(
        "C2c mobile 390px: drawer xem trước tự mở, thấy dòng cảnh báo, có nút áp dụng, trang không tràn ngang",
        res.ok() && warn && fits,
        `${res.status()} warn=${warn} fits=${fits}`,
      );
    } finally {
      await mobile.close();
    }
  });

  await step(
    "C2d upload lại trên desktop (lô của tab mobile thành Đã bỏ)",
    page,
    async () => {
      // Mỗi lần upload cùng file xuất thì lô chờ trước bị bỏ; lô áp được là lô mới nhất.
      await REVIEW_DIALOG(page)
        .getByRole("button", { name: "Đóng", exact: true })
        .last()
        .click();
      await page
        .getByTestId("reconciliation-review-drawer")
        .waitFor({ state: "hidden", timeout: 10000 });
      const wait = posted(page, "/reconciliation/preview");
      await page
        .locator("input[type=file]")
        .setInputFiles(`${SHOTS}gcrecon-sua.xlsx`);
      const res = await wait;
      await REVIEW_DIALOG(page)
        .getByRole("button", { name: "Áp dụng 2 dòng" })
        .waitFor();
      check("C2d upload lại: drawer xem trước mở lại", res.ok(), res.status());
    },
  );

  await step("C3 xác nhận rồi áp dụng", page, async () => {
    await REVIEW_DIALOG(page)
      .getByRole("button", { name: "Áp dụng 2 dòng" })
      .click();
    await page.getByText("Áp dụng file đối chiếu").first().waitFor();
    const wait = posted(page, "/apply");
    await page.getByRole("button", { name: /^Xác nhận$/ }).click();
    const res = await wait;
    const body = await res.json();
    voucherIds = body.data?.voucherIds ?? body.voucherIds ?? [];
    applied = res.ok();
    const after = await balance(caseId);
    const linked = (await linkedInvoiceIds()).includes(invoiceId);
    check(
      "C3 xác nhận: tạo 1 phiếu (dòng cảnh báo không áp), công nợ giảm 1.000, gắn hóa đơn",
      res.ok() && before - after === 1000 && linked && voucherIds.length === 1,
      `${res.status()} before=${before} after=${after} linked=${linked}`,
    );
  });

  await step(
    "D0 lịch sử: Đã bỏ, đã áp 2/3, tải file kết quả",
    page,
    async () => {
      await page
        .getByRole("tab", { name: "Lịch sử", exact: true })
        .last()
        .click();
      const row = page.locator("tbody tr", { hasText: "Đã áp dụng" }).first();
      await row.waitFor();
      const discarded = await page
        .locator("tbody tr", { hasText: "Đã bỏ" })
        .count();
      const ratio = await row.getByText("2/3").first().isVisible();
      const hint = await page
        .getByText("Ý nghĩa trạng thái")
        .first()
        .isVisible();
      await shot(page, "history");
      await row.getByRole("button").last().click();
      const download = page.waitForEvent("download", { timeout: 60000 });
      await page.getByText("Tải file kết quả", { exact: true }).last().click();
      const file = await download;
      const name = file.suggestedFilename();
      check(
        "D0 lịch sử: lô chờ cũ hiện Đã bỏ, lô áp hiện 2/3, có gợi ý trạng thái, tải được file kết quả",
        discarded >= 2 && ratio && hint && /ket-qua\.xlsx$/.test(name),
        `discarded=${discarded} ratio=${ratio} hint=${hint} file=${name}`,
      );
    },
  );

  await step("D1 lịch sử và hoàn tác", page, async () => {
    const row = page.locator("tbody tr", { hasText: "Đã áp dụng" }).first();
    await row.waitFor();
    await row.getByRole("button").last().click();
    await page.getByText("Hoàn tác", { exact: true }).last().click();
    await page.getByText("Hoàn tác lô đối chiếu").waitFor();
    const wait = posted(page, "/revert");
    await page
      .getByRole("button", { name: "Hoàn tác", exact: true })
      .last()
      .click();
    const res = await wait;
    if (res.ok()) applied = false;
    const after = await balance(caseId);
    const unlinked = !(await linkedInvoiceIds()).includes(invoiceId);
    check(
      "D1 lịch sử và hoàn tác: công nợ trở lại, gỡ hóa đơn",
      res.ok() && after === before && unlinked,
      `${res.status()} before=${before} after=${after} unlinked=${unlinked}`,
    );
  });

  await step("D2 bỏ lô chưa áp dụng từ lịch sử", page, async () => {
    await page
      .getByRole("tab", { name: "Đối chiếu", exact: true })
      .last()
      .click();
    const up = posted(page, "/reconciliation/preview");
    await page
      .locator("input[type=file]")
      .setInputFiles(`${SHOTS}gcrecon-sua.xlsx`);
    await up;
    await REVIEW_DIALOG(page)
      .getByRole("button", { name: "Đóng", exact: true })
      .last()
      .click();
    await page
      .getByTestId("reconciliation-review-drawer")
      .waitFor({ state: "hidden", timeout: 10000 });
    await page
      .getByRole("tab", { name: "Lịch sử", exact: true })
      .last()
      .click();
    const row = page.locator("tbody tr", { hasText: "Chưa áp dụng" }).first();
    await row.waitFor();
    await row.getByRole("button").last().click();
    await page.getByText("Bỏ lô", { exact: true }).last().click();
    await page.getByText("Bỏ lô đối chiếu chưa áp dụng").waitFor();
    const wait = posted(page, "/discard");
    await page
      .getByRole("button", { name: "Bỏ lô", exact: true })
      .last()
      .click();
    const res = await wait;
    // Chờ lịch sử tải lại sau khi bỏ lô.
    const gone = await page
      .locator("tbody tr", { hasText: "Chưa áp dụng" })
      .first()
      .waitFor({ state: "detached", timeout: 15000 })
      .then(
        () => true,
        () => false,
      );
    const pending = gone
      ? 0
      : await page.locator("tbody tr", { hasText: "Chưa áp dụng" }).count();
    check(
      "D2 bỏ lô: hỏi xác nhận, gọi discard, không còn lô Chưa áp dụng",
      res.ok() && pending === 0,
      `${res.status()} pending=${pending}`,
    );
  });

  /** Mở menu bằng `openMenu`, bấm "Đối chiếu thu chi", chờ drawer theo kỳ có ô khoảng ngày. */
  const openPeriodRecon = async (name, url, openMenu) => {
    await step(name, page, async () => {
      await page.goto(url, { waitUntil: "domcontentloaded" });
      await openMenu();
      await page
        .getByRole("menuitem", { name: "Đối chiếu thu chi", exact: true })
        .or(page.getByText("Đối chiếu thu chi", { exact: true }))
        .last()
        .click();
      await page.getByText("Đối chiếu thu chi phiếu dịch vụ").first().waitFor();
      const range = await page
        .getByText(/\d{2}\/\d{2}\/\d{4} đến \d{2}/)
        .count();
      await shot(page, name.replace(/\W+/g, "-"));
      check(`${name}, có ô kỳ`, range > 0);
    });
  };

  await openPeriodRecon(
    "E1 tab Tổng quan: menu cạnh Xuất Excel mở đối chiếu theo kỳ",
    `${WEB}/cases-garage?tab=overview`,
    () => page.getByTestId("cases-garage-overview-actions-menu").click(),
  );

  await openPeriodRecon(
    "E2 tab Phiếu dịch vụ: menu toolbar mở đối chiếu theo kỳ",
    `${WEB}/cases-garage?tab=cases`,
    async () => {
      const toolbar = page.locator('[data-toolbar-slot="cases"]');
      await toolbar.waitFor();
      await toolbar
        .getByRole("button", {
          name: /^(Thao tác khác|More actions|Thao tác)$/,
        })
        .first()
        .click();
    },
  );

  await step(
    "F1 tab Tổng quan: nút chính Xuất Excel mở drawer xuất",
    page,
    async () => {
      await page.goto(`${WEB}/cases-garage?tab=overview`, {
        waitUntil: "domcontentloaded",
      });
      const main = page.getByTestId("cases-garage-overview-actions");
      await main.waitFor();
      const label = (await main.textContent()) ?? "";
      await main.click();
      await page.getByRole("dialog").last().waitFor();
      const drawerText =
        (await page.getByRole("dialog").last().textContent()) ?? "";
      await shot(page, "export-drawer");
      check(
        "F1 nút chính Xuất Excel mở drawer xuất",
        /Xuất Excel/.test(label) && /Xuất|Excel/.test(drawerText),
        `label=${label}`,
      );
    },
  );

  await openPeriodRecon(
    "G1 Tài chính garage tab Tổng quan: menu có đối chiếu theo kỳ",
    `${WEB}/cashflow-garage?tab=overview`,
    () =>
      page
        .getByTestId("garage-cashflow-create-menu")
        .or(page.getByTestId("garage-cashflow-actions-menu"))
        .first()
        .click(),
  );

  await openPeriodRecon(
    "G2 Tài chính garage tab Phiếu thu chi: menu có đối chiếu theo kỳ",
    `${WEB}/cashflow-garage?tab=vouchers`,
    () =>
      page
        .getByTestId("garage-cashflow-create-menu")
        .or(page.getByTestId("garage-cashflow-actions-menu"))
        .first()
        .click(),
  );
} finally {
  if (applied) {
    for (const id of voucherIds) {
      const r = await api(
        "POST",
        `/api/v2/cashflow-garage/vouchers/${id}/cancel`,
      );
      console.log(`CLEANUP hủy phiếu ${id} -> ${r.status}`);
    }
  }
  if (invoiceId) {
    if ((await linkedInvoiceIds()).includes(invoiceId)) {
      const d = unwrap(
        await api("GET", `/api/v2/cases-garage/${caseId}/linked-invoices`),
      );
      const list = Array.isArray(d) ? d : (d?.items ?? []);
      const link = list.find(
        (x) => (x.invoiceId ?? x.invoice?.id) === invoiceId,
      );
      if (link) {
        const r = await api(
          "DELETE",
          `/api/v2/cases-garage/${caseId}/linked-invoices/${link.id}`,
        );
        console.log(`CLEANUP gỡ hóa đơn E2E -> ${r.status}`);
      }
    }
    const r = await api("DELETE", `/api/v2/invoices/${invoiceId}`);
    console.log(`CLEANUP xóa mềm hóa đơn E2E -> ${r.status}`);
  }
  await browser.close();
}

const failed = results.filter((r) => !r.pass).length;
console.log(
  failed
    ? `FAILED ${failed}/${results.length}`
    : `ALL PASS ${results.length}/${results.length}`,
);
process.exit(failed ? 1 : 0);
