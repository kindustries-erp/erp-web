// E2E đối chiếu thu chi phiếu dịch vụ bằng file Excel (/cases-garage), KINDU-4995.
// A. Tìm qua API một PDV còn phải thu > 5.000.
// B. Mở drawer PDV, bấm "Đối chiếu thu chi" ở chân drawer: drawer đối chiếu riêng PDV, không có ô khoảng ngày.
// C. Tải file, điền 1 phiếu thu 1.000 vào dòng trống, upload: bảng khác biệt có "Tạo phiếu", nút "Tạo 1 phiếu"
//    ở footer, chưa ghi DB. Xác nhận: tạo phiếu, công nợ PDV giảm 1.000.
// D. Tab Lịch sử: hoàn tác lô, công nợ trở lại.
// E. Menu "Thao tác" đầu trang có "Đối chiếu thu chi" mở drawer theo kỳ (có ô khoảng ngày).
// GHI DB và R2: chỉ chạy trên DB dev/test (`erp_demo`). `finally` hủy phiếu còn sót.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin).
// Chạy: bun run e2e:garage-case-reconciliation
import { chromium } from "playwright-core";
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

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
let branchId = "";
const api = async (method, path, body, { noBranch = false } = {}) => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(branchId && !noBranch ? { "x-erp-branch-id": branchId } : {}),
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
        undefined,
        // Sổ nợ lọc theo chi nhánh của khoản nợ; đọc theo PDV thì bỏ chi nhánh.
        { noBranch: true },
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
// PDV còn phải thu > 5.000 (sổ nợ, không lọc chi nhánh), rồi đặt chi nhánh shell của trình duyệt test
// theo chi nhánh của PDV (store zustand `erp-app` trong localStorage) để file đối chiếu có PDV này.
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
  if (record?.branchId) {
    debt = { caseId: d.caseId, branchId: record.branchId };
    break;
  }
}
if (debt) {
  branchId = debt.branchId;
  await page.evaluate((id) => {
    const stored = JSON.parse(localStorage.getItem("erp-app") ?? "{}");
    stored.state = { ...(stored.state ?? {}), currentBranchId: id };
    localStorage.setItem("erp-app", JSON.stringify(stored));
  }, branchId);
}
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

  await step("C1 tải file, điền 1 phiếu thu", page, async () => {
    const download = page.waitForEvent("download", { timeout: 60000 });
    await page.getByRole("button", { name: "Tải file Excel" }).click();
    const path = `${SHOTS}gcrecon.xlsx`;
    await (await download).saveAs(path);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(path);
    const ws = wb.getWorksheet("Đối chiếu");
    const headers = ws.getRow(1).values;
    const col = (name) => headers.indexOf(name);
    let blank = 0;
    ws.eachRow((r, n) => {
      if (n === 1 || blank) return;
      const filled = ["Mã phiếu", "Loại", "Số tiền"].some(
        (h) => r.getCell(col(h)).value,
      );
      if (r.getCell(col("Mã PDV")).value === caseCode && !filled) blank = n;
    });
    const row = ws.getRow(blank);
    const typeList = row.getCell(col("Loại")).dataValidation?.type;
    row.getCell(col("Loại")).value = "Thu";
    row.getCell(col("Ngày")).value = new Date();
    row.getCell(col("Bên trả")).value = "KH";
    row.getCell(col("Số tiền")).value = 1000;
    row.getCell(col("Phương thức")).value = "Tiền mặt";
    row.getCell(col("Nội dung")).value = "1. KH thanh toán";
    row.getCell(col("Ghi chú")).value = "[E2E] đối chiếu PDV";
    await wb.xlsx.writeFile(`${SHOTS}gcrecon-sua.xlsx`);
    check(
      "C1 file có dòng trống của PDV, ô Loại có dropdown",
      blank > 1 && typeList === "list",
      `blank=${blank} type=${typeList}`,
    );
  });

  await step("C2 upload, xem khác biệt, chưa ghi", page, async () => {
    before = await balance(caseId);
    const wait = posted(page, "/reconciliation/preview");
    await page
      .locator("input[type=file]")
      .setInputFiles(`${SHOTS}gcrecon-sua.xlsx`);
    const res = await wait;
    const apply = page.getByRole("button", { name: "Tạo 1 phiếu" });
    await apply.waitFor();
    await page.getByText("Tạo phiếu").first().waitFor();
    const now = await balance(caseId);
    await shot(page, "preview");
    check(
      "C2 upload, xem khác biệt, nút ở footer, chưa ghi",
      res.ok() && (await inFooter(page, apply)) && now === before,
      `${res.status()} before=${before} now=${now}`,
    );
  });

  await step("C3 xác nhận rồi tạo phiếu", page, async () => {
    await page.getByRole("button", { name: "Tạo 1 phiếu" }).click();
    await page.getByText("Tạo phiếu thu chi từ file đối chiếu").waitFor();
    const wait = posted(page, "/apply");
    await page.getByRole("button", { name: /^Xác nhận$/ }).click();
    const res = await wait;
    const body = await res.json();
    voucherIds = body.data?.voucherIds ?? body.voucherIds ?? [];
    applied = res.ok();
    const after = await balance(caseId);
    check(
      "C3 xác nhận rồi tạo phiếu, công nợ giảm 1.000",
      res.ok() && before - after === 1000,
      `${res.status()} before=${before} after=${after}`,
    );
  });

  await step("D1 lịch sử và hoàn tác", page, async () => {
    await page
      .getByRole("tab", { name: "Lịch sử", exact: true })
      .last()
      .click();
    const row = page.locator("tbody tr", { hasText: "Đã áp dụng" }).first();
    await row.waitFor();
    await shot(page, "history");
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
    check(
      "D1 lịch sử và hoàn tác, công nợ trở lại",
      res.ok() && after === before,
      `${res.status()} before=${before} after=${after}`,
    );
  });

  await step("E1 menu đầu trang mở đối chiếu theo kỳ", page, async () => {
    await page.goto(`${WEB}/cases-garage?tab=overview`, {
      waitUntil: "domcontentloaded",
    });
    await page.getByRole("button", { name: "Thao tác" }).first().click();
    await page.getByText("Đối chiếu thu chi", { exact: true }).last().click();
    await page.getByText("Đối chiếu thu chi phiếu dịch vụ").first().waitFor();
    const range = await page.getByText(/\d{2}\/\d{2}\/\d{4} đến \d{2}/).count();
    await shot(page, "drawer-period");
    check("E1 menu đầu trang mở đối chiếu theo kỳ, có ô kỳ", range > 0);
  });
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
  await browser.close();
}

const failed = results.filter((r) => !r.pass).length;
console.log(
  failed
    ? `FAILED ${failed}/${results.length}`
    : `ALL PASS ${results.length}/${results.length}`,
);
process.exit(failed ? 1 : 0);
