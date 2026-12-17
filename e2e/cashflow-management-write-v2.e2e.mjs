// E2E ghi dữ liệu của Sao kê & sổ quỹ V2 (/cashflow-management-v2), plan cashflow-management-write-v2 mục 4.1.2.
// A. Nhập tay BANK và CASH qua drawer: dòng hiện trong bảng và API. B. Import file mẫu sổ quỹ qua drawer:
// báo đếm tạo/cập nhật/bỏ qua, hoàn tác lô qua hộp xác nhận. C. Xuất Excel Theo kỳ và Theo filter hiện tại:
// job hoàn tất, tải file, file có đúng dòng thử. D. Mobile 390x844: trang và ba drawer không tràn ngang.
// CÓ GHI DB: chỉ chạy trên DB dev/test (erp_demo). Dòng nhập tay và lô import thử được xóa mềm/hoàn tác ở `finally`.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin), E2E_API_URL, E2E_WEB_URL.
// Chạy: bun run e2e:cashflow-management-write-v2
import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync } from "node:fs";
import * as XLSX from "xlsx";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

const API = resolveApiUrl();
const WEB = resolveWebUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
if (!PASSWORD) {
  console.error("Thiếu E2E_PASSWORD.");
  process.exit(2);
}
const ART = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(ART, { recursive: true });
const BASE = "/api/v2/cashflow-vouchers-management";
const PAGE_URL = `${WEB}/cashflow-management-v2`;
const TAG = `[E2E-W ${Date.now()}]`;
const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 220) : ""}`,
  );
};
const shot = (page, name) =>
  page.screenshot({ path: `${ART}cashflow-write-${name}.png` }).catch(() => {});
async function step(name, page, fn) {
  try {
    await fn();
  } catch (err) {
    await shot(page, name.slice(0, 2));
    check(name, false, err instanceof Error ? err.message : err);
    // Drawer có thể còn mở: tải lại trang để các bước sau chạy độc lập.
    await page
      .goto(PAGE_URL, { waitUntil: "domcontentloaded" })
      .catch(() => {});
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
if (!token) process.exit(1);
const api = async (method, path, body) => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : null;
  return { status: res.status, data: json?.data ?? json };
};
const listBy = async (query) =>
  (await api("GET", `${BASE}?pageSize=50&${query}`)).data?.items ?? [];

const bankAccounts = (await api("GET", `${BASE}/bank-accounts`)).data ?? [];
const cashBooks = (await api("GET", `${BASE}/cash-books`)).data ?? [];
const bank = bankAccounts[0];
const cash = cashBooks[0];
check(
  "A0 có tài khoản NH và sổ quỹ",
  Boolean(bank && cash),
  `${bank?.id} ${cash?.id}`,
);
if (!bank || !cash) process.exit(1);
const bankLabel = `${bank.bankCode} ${bank.accountNumber}`;

// File import mẫu sổ quỹ: 2 dòng, mô tả gắn TAG để nhận ra và dọn.
const importFile = `${ART}cashflow-write-import.xlsx`;
const ws = XLSX.utils.aoa_to_sheet([
  [
    "STT",
    "Ngày giao dịch",
    "Thu",
    "Chi",
    "Số dư",
    "Số CT",
    "Diễn giải",
    "Tên đối ứng",
  ],
  [
    1,
    "2026-12-09 09:15:00",
    12345,
    "",
    "",
    "E2EW1",
    `${TAG} thu import`,
    "E2E A",
  ],
  [
    2,
    "2026-12-09 10:20:00",
    "",
    6789,
    "",
    "E2EW2",
    `${TAG} chi import`,
    "E2E B",
  ],
]);
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, "Template");
writeFileSync(importFile, XLSX.write(wb, { type: "buffer", bookType: "xlsx" }));

// ---------- UI ----------
const browser = await chromium.launch({
  executablePath: CHROME,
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
const overflowX = (page) =>
  page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
const pickCombobox = async (scope, label, optionText) => {
  await scope.getByRole("combobox", { name: label }).first().click();
  await scope.page().getByRole("option", { name: optionText }).first().click();
};

const amountInput = (drawer) =>
  drawer
    .getByText(/^Số tiền/)
    .first()
    .locator("xpath=following::input[1]");
// Tải file xuất qua API rồi đọc các dòng có TAG; dùng để kiểm nội dung file thật.
const downloadRows = async (jobId) => {
  const res = await fetch(
    `${API}${BASE}/export/excel/background/${jobId}/download`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  if (!res.ok) return null;
  const book = XLSX.read(Buffer.from(await res.arrayBuffer()), {
    type: "buffer",
  });
  return book.SheetNames.flatMap((n) =>
    XLSX.utils.sheet_to_json(book.Sheets[n], { header: 1 }),
  ).filter((r) => r.some((c) => String(c).includes(TAG)));
};
const waitJob = async (jobId) => {
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(1500);
    const hist = (
      await api(
        "GET",
        `${BASE}/export/excel/background/history?page=1&pageSize=50`,
      )
    ).data;
    const hit = hist?.items?.find((it) => it.jobId === jobId);
    if (hit?.canDownload) return hit;
    if (hit?.status === "FAILED") return null;
  }
  return null;
};

const createdIds = [];
let importBatchId = null;
const desktop = await browser.newContext({
  viewport: { width: 1600, height: 1000 },
  acceptDownloads: true,
});
const page = await uiLogin(desktop);

try {
  await step("A1 nhập tay BANK qua drawer", page, async () => {
    await page.goto(PAGE_URL, { waitUntil: "domcontentloaded" });
    await page.getByRole("tab", { name: /Sao kê ngân hàng/ }).click();
    await page.getByRole("button", { name: "Tạo giao dịch" }).click();
    const drawer = page.getByRole("dialog").last();
    await drawer
      .getByRole("heading", { name: "Tạo giao dịch ngân hàng" })
      .waitFor();
    // Lưu khi thiếu thông tin: không gọi API.
    await drawer.getByRole("button", { name: "Lưu" }).click();
    const missing = await drawer.getByText("Trường này là bắt buộc").count();
    await drawer
      .getByText(/Tài khoản ngân hàng/)
      .first()
      .click()
      .catch(() => {});
    await drawer.locator("[role=combobox]").first().click();
    await page
      .getByRole("option", { name: new RegExp(bank.accountNumber) })
      .first()
      .click();
    await amountInput(drawer).fill("11111");
    await drawer.locator("textarea").first().fill(`${TAG} bank tay`);
    const posted = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        new URL(r.url()).pathname === `${BASE}/manual`,
    );
    await drawer.getByRole("button", { name: "Lưu" }).click();
    const res = await posted;
    const json = await res.json();
    const body = json.data ?? json;
    if (body?.id) createdIds.push(body.id);
    await shot(page, "A1");
    const rows = await listBy(
      `sourceType=BANK&search=${encodeURIComponent(TAG)}`,
    );
    check(
      "A1 nhập tay BANK",
      res.ok() && rows.some((r) => r.id === body.id && r.amount === 11111),
      `${res.status()} thiếu=${missing}`,
    );
  });

  await step("A2 nhập tay CASH qua drawer", page, async () => {
    await page.getByRole("tab", { name: /Sổ quỹ/ }).click();
    await page.getByRole("button", { name: "Tạo giao dịch" }).click();
    const drawer = page.getByRole("dialog").last();
    await drawer.getByRole("heading", { name: "Tạo phiếu sổ quỹ" }).waitFor();
    await drawer.locator("[role=combobox]").first().click();
    await page.getByRole("option", { name: cash.name }).first().click();
    await amountInput(drawer).fill("22222");
    await drawer.locator("textarea").first().fill(`${TAG} cash tay`);
    const posted = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        new URL(r.url()).pathname === `${BASE}/manual`,
    );
    await drawer.getByRole("button", { name: "Lưu" }).click();
    const res = await posted;
    const json = await res.json();
    const body = json.data ?? json;
    if (body?.id) createdIds.push(body.id);
    const rows = await listBy(
      `sourceType=CASH&search=${encodeURIComponent(TAG)}`,
    );
    check(
      "A2 nhập tay CASH",
      res.ok() && rows.some((r) => r.id === body.id && r.amount === 22222),
      res.status(),
    );
  });

  await step("B1 import file mẫu sổ quỹ rồi hoàn tác lô", page, async () => {
    await page.getByRole("tab", { name: /Sổ quỹ/ }).click();
    await page.getByRole("button", { name: "Import sao kê" }).click();
    const drawer = page.getByRole("dialog").last();
    await drawer.getByRole("heading", { name: "Import sổ quỹ" }).waitFor();
    await drawer.locator("[role=combobox]").first().click();
    await page.getByRole("option", { name: cash.name }).first().click();
    await drawer.getByTestId("v2-file-input").setInputFiles(importFile);
    await drawer.getByText("cashflow-write-import.xlsx").waitFor();
    const posted = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        new URL(r.url()).pathname === `${BASE}/import`,
    );
    await drawer.getByRole("button", { name: "Import", exact: true }).click();
    const res = await posted;
    const json = await res.json();
    const out = json.data ?? json;
    importBatchId = out?.importBatchId ?? null;
    await drawer.getByTestId("import-created").waitFor();
    const created = await drawer.getByTestId("import-created").textContent();
    await shot(page, "B1");
    const rows = await listBy(
      `sourceType=CASH&search=${encodeURIComponent(TAG)}`,
    );
    const imported = rows.filter((r) => r.importBatchId === importBatchId);
    check(
      "B1 import tạo 2 dòng, UI báo đúng số",
      res.ok() && out?.count === 2 && created === "2" && imported.length === 2,
      `count=${out?.count} ui=${created}`,
    );

    await drawer.getByRole("button", { name: "Hoàn tác lô này" }).click();
    const confirm = page
      .getByRole("dialog")
      .filter({ hasText: "Hoàn tác lô import?" });
    await confirm.waitFor();
    const del = page.waitForResponse(
      (r) =>
        r.request().method() === "DELETE" && r.url().includes(`${BASE}/batch/`),
    );
    await confirm.getByRole("button", { name: "Hoàn tác lô này" }).click();
    const delRes = await del;
    const after = (
      await listBy(`sourceType=CASH&search=${encodeURIComponent(TAG)}`)
    ).filter((r) => r.importBatchId === importBatchId);
    check(
      "B2 hoàn tác lô qua hộp xác nhận",
      delRes.ok() && after.length === 0,
      `${delRes.status()} còn=${after.length}`,
    );
    if (delRes.ok()) importBatchId = null;
  });

  await step("C1 xuất Excel Theo kỳ (BANK)", page, async () => {
    await page.getByRole("tab", { name: /Sao kê ngân hàng/ }).click();
    await page.getByRole("button", { name: "Xuất Excel" }).click();
    const drawer = page.getByRole("dialog").last();
    await drawer
      .getByRole("heading", { name: /Xuất Excel sao kê ngân hàng/ })
      .waitFor();
    const start = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        new URL(r.url()).pathname === `${BASE}/export/excel/background`,
    );
    await drawer
      .getByRole("button", { name: /Xuất|Bắt đầu/ })
      .last()
      .click();
    const res = await start;
    const json = await res.json();
    const jobId = (json.data ?? json).jobId;
    const payload = res.request().postDataJSON();
    await shot(page, "C1");
    check(
      "C1 gọi API export V2 với date_from/date_to ngày trần",
      res.ok() &&
        /^\d{4}-\d{2}-\d{2}$/.test(payload.date_from ?? "") &&
        !("startDate" in payload),
      `${res.status()} ${JSON.stringify(payload).slice(0, 100)}`,
    );
    const ready = await waitJob(jobId);
    check(
      "C2 job xuất hoàn tất và có thể tải",
      Boolean(ready),
      ready?.fileName,
    );
    // File "Theo kỳ" của UI có thể là file cũ được tái dùng (cùng tham số), nên kiểm nội dung bằng
    // lời gọi API có `search` duy nhất mỗi lần chạy: `date_from = date_to = hôm nay` phải gồm dòng vừa tạo.
    const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
    const direct = await api("POST", `${BASE}/export/excel/background`, {
      sourceType: "BANK",
      date_from: today,
      date_to: today,
      search: TAG,
      selected_columns: payload.selected_columns,
    });
    const directJob = (direct.data?.data ?? direct.data)?.jobId;
    const directReady = directJob ? await waitJob(directJob) : null;
    const rows = directReady ? await downloadRows(directJob) : null;
    check(
      "C3 date_to ngày trần gồm dòng nhập tay hôm nay",
      (rows?.length ?? 0) === 1,
      `dòng=${rows?.length} ngày=${today}`,
    );
    await page.keyboard.press("Escape");
  });

  await step("C4 xuất Excel Theo filter hiện tại", page, async () => {
    await page.goto(PAGE_URL, { waitUntil: "domcontentloaded" });
    await page.getByRole("tab", { name: /Sao kê ngân hàng/ }).click();
    const box = page
      .getByPlaceholder("Tìm diễn giải, mã giao dịch, đối tác")
      .first();
    const listed = page.waitForResponse(
      (r) =>
        new URL(r.url()).pathname === BASE &&
        new URL(r.url()).searchParams.get("search") === TAG,
    );
    await box.fill(TAG);
    await listed;
    await page.getByRole("button", { name: "Xuất Excel" }).click();
    const drawer = page.getByRole("dialog").last();
    await drawer
      .getByRole("heading", { name: /Xuất Excel sao kê ngân hàng/ })
      .waitFor();
    await drawer
      .getByText(/Theo filter hiện tại/)
      .first()
      .click();
    const start = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        new URL(r.url()).pathname === `${BASE}/export/excel/background`,
    );
    await drawer
      .getByRole("button", { name: /Xuất|Bắt đầu/ })
      .last()
      .click();
    const res = await start;
    const json = await res.json();
    const jobId = (json.data ?? json).jobId;
    const payload = res.request().postDataJSON();
    check(
      "C4 payload giữ tìm kiếm, nguồn BANK và không có date_from, phân trang",
      res.ok() &&
        payload.search === TAG &&
        payload.sourceType === "BANK" &&
        !("date_from" in payload) &&
        !("page" in payload),
      JSON.stringify(payload).slice(0, 140),
    );
    const ready = await waitJob(jobId);
    const rows = ready ? await downloadRows(jobId) : null;
    check(
      "C5 file theo filter chỉ chứa dòng thử",
      Boolean(ready) && rows?.length === 1,
      `dòng=${rows?.length}`,
    );
    await shot(page, "C4");
  });
  await step("D1 mobile 390x844: trang và ba drawer", page, async () => {
    const mobile = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    const m = await uiLogin(mobile);
    try {
      await m.goto(PAGE_URL, { waitUntil: "domcontentloaded" });
      await m.getByRole("button", { name: "Xuất Excel" }).waitFor();
      const overflow = { page: await overflowX(m) };
      for (const [key, button, heading] of [
        ["manual", "Tạo giao dịch", "Tạo giao dịch ngân hàng"],
        ["import", "Import sao kê", "Import sao kê ngân hàng"],
        ["export", "Xuất Excel", /Xuất Excel sao kê ngân hàng/],
      ]) {
        await m.getByRole("button", { name: button }).click();
        await m
          .getByRole("dialog")
          .last()
          .getByRole("heading", { name: heading })
          .waitFor();
        await m.waitForTimeout(400);
        overflow[key] = await overflowX(m);
        await shot(m, `D1-${key}`);
        await m.keyboard.press("Escape");
        await m.waitForTimeout(300);
      }
      check(
        "D1 mobile không tràn ngang",
        Object.values(overflow).every((v) => !v),
        JSON.stringify(overflow),
      );
    } finally {
      await mobile.close();
    }
  });
} finally {
  // Dọn: hoàn tác lô import nếu còn. Chưa có route xóa từng dòng nhập tay (V1 lẫn V2), nên các dòng
  // nhập tay mang TAG phải xóa mềm bằng SQL trên DB dev: `description LIKE '[E2E-W %'` ở cả
  // `cashflow_vouchers_management` và `erp_bank_transactions`.
  if (importBatchId) await api("DELETE", `${BASE}/batch/${importBatchId}`);
  const left = [
    ...(await listBy(`sourceType=BANK&search=${encodeURIComponent(TAG)}`)),
    ...(await listBy(`sourceType=CASH&search=${encodeURIComponent(TAG)}`)),
  ];
  const leftImported = left.filter((r) => r.importBatchId);
  check(
    "Z lô import thử đã hoàn tác",
    leftImported.length === 0,
    `còn ${leftImported.length}`,
  );
  console.log(
    `Dòng nhập tay thử cần xóa mềm bằng SQL (${left.length}): ${left.map((r) => r.id).join(", ")}`,
  );
  await browser.close();
}

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
process.exit(failed.length ? 1 : 0);
