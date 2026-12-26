// E2E ghi dữ liệu của Sao kê & sổ quỹ V2 (/cashflow-management), plan cashflow-management-write-v2 mục 4.1.2.
// A. Nhập tay BANK và CASH qua drawer: dòng hiện trong bảng và API. B. Import file mẫu sổ quỹ qua drawer:
// file mẫu, xem tệp, kiểm tra (không ghi DB), import, kiểm tra lại ra trùng, lịch sử, hoàn tác lô. G. Sao kê hở: báo khoảng thiếu, bù thì hết, hoàn tác lô bù thì báo lại. C. Xuất Excel Theo kỳ và Theo filter hiện tại:
// job hoàn tất, tải file, file có đúng dòng thử. D. Mobile 390x844: trang và ba drawer không tràn ngang.
// CÓ GHI DB: chỉ chạy trên DB dev/test (erp_demo). Dòng nhập tay và lô import thử được xóa mềm/hoàn tác ở `finally`.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin), E2E_API_URL, E2E_WEB_URL.
// Chạy: bun run e2e:cashflow-management-write-v2
import { chromium } from "playwright-core";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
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
const ART = fileURLToPath(new URL("./.artifacts/", import.meta.url));
mkdirSync(ART, { recursive: true });
const BASE = "/api/v2/cashflow-vouchers-management";
const PAGE_URL = `${WEB}/cashflow-management`;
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
      .goto(`${PAGE_URL}?tab=bank`, { waitUntil: "domcontentloaded" })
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

let bankWithHistory = bank;
for (const b of bankAccounts) {
  const r = await api("GET", `${BASE}/import/batches?bankAccountId=${b.id}`);
  if (r.data?.items?.length) bankWithHistory = b;
}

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

// Sao kê hở: thiếu giao dịch ngày 04/12 (+20) giữa hai dòng có số dư.
const writeSheet = (name, rows) => {
  const path = `${ART}${name}.xlsx`;
  const sheet = XLSX.utils.aoa_to_sheet([
    ["STT", "Ngày giao dịch", "Thu", "Chi", "Số dư", "Số CT", "Diễn giải"],
    ...rows.map(([date, amount, balance], i) => [
      i + 1,
      `${date} 08:00:00`,
      amount,
      "",
      balance,
      `E2EG${date.slice(-2)}${Date.now()}`,
      `${TAG} hở ${date}`,
    ]),
  ]);
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Template");
  writeFileSync(path, XLSX.write(book, { type: "buffer", bookType: "xlsx" }));
  return path;
};
const holedFile = writeSheet("cashflow-gap-holed", [
  ["2026-12-03", 1000, 9001000],
  ["2026-12-05", 300, 9001320],
]);
const patchFile = writeSheet("cashflow-gap-patch", [
  ["2026-12-04", 20, 9001020],
]);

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
// "Tạo giao dịch" là nút chính; các thao tác còn lại nằm trong menu bên cạnh.
const openAction = async (target, label) => {
  if (label !== "Tạo giao dịch")
    await target.getByTestId("cashflow-actions-menu").click();
  await target.getByRole("button", { name: label }).last().click();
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
const gapBatchIds = [];
const historyRow = (drawer, fileName) =>
  drawer
    .getByTestId("import-history")
    .getByRole("row")
    .filter({ hasText: fileName })
    .first();
const openRollback = async (row) => {
  await row
    .getByRole("button", { name: /Thao tác/ })
    .last()
    .click();
  await page.getByText("Hoàn tác lô này", { exact: true }).last().click();
  const confirm = page
    .getByRole("dialog")
    .filter({ hasText: "Hoàn tác lô import?" })
    .last();
  await confirm.waitFor();
  return confirm;
};
const rollbackRow = async (row) => {
  const confirm = await openRollback(row);
  const del = page.waitForResponse(
    (r) =>
      r.request().method() === "DELETE" && r.url().includes(`${BASE}/batch/`),
  );
  await confirm.getByRole("button", { name: "Hoàn tác lô này" }).click();
  return del;
};
// Chọn tệp, kiểm tra rồi import trong drawer đang mở; `beforeImport` chạy khi đã có kết quả kiểm tra.
const importInDrawer = async (drawer, file, count, beforeImport) => {
  await drawer.getByTestId("v2-file-input").setInputFiles(file);
  await drawer.getByRole("button", { name: "Kiểm tra", exact: true }).click();
  await drawer.getByTestId("import-preview").waitFor();
  await beforeImport?.();
  const posted = page.waitForResponse(
    (r) =>
      r.request().method() === "POST" &&
      new URL(r.url()).pathname === `${BASE}/import`,
  );
  await drawer.getByRole("button", { name: `Import ${count} dòng` }).click();
  const json = await (await posted).json();
  const id = (json.data ?? json)?.importBatchId;
  if (id) gapBatchIds.push(id);
  await drawer.getByTestId("import-created").waitFor();
};
const desktop = await browser.newContext({
  viewport: { width: 1600, height: 1000 },
  acceptDownloads: true,
});
const page = await uiLogin(desktop);

try {
  await step("A1 nhập tay BANK qua drawer", page, async () => {
    await page.goto(`${PAGE_URL}?tab=bank`, { waitUntil: "domcontentloaded" });
    await page.getByRole("tab", { name: /Sao kê ngân hàng/ }).click();
    await openAction(page, "Tạo giao dịch");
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
    await openAction(page, "Tạo giao dịch");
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
    await openAction(page, "Import sao kê");
    const drawer = page.getByRole("dialog").last();
    await drawer.getByRole("heading", { name: "Import sổ quỹ" }).waitFor();
    await drawer.locator("[role=combobox]").first().click();
    await page.getByRole("option", { name: cash.name }).first().click();
    const lastUpload = await drawer
      .getByTestId("import-last-upload")
      .textContent();
    check(
      "B0 hiện lần import gần nhất",
      /Import lần cuối: \d{2}\/\d{2}\/\d{4}|Chưa import lần nào/.test(
        lastUpload,
      ),
      lastUpload,
    );
    const downloading = page.waitForEvent("download");
    await drawer.getByRole("button", { name: "Tải file mẫu" }).click();
    const template = await downloading;
    const book = XLSX.read(readFileSync(await template.path()), {
      type: "buffer",
    });
    check(
      "B0 tải file mẫu có sheet ví dụ và hướng dẫn",
      book.SheetNames.length >= 3 &&
        JSON.stringify(
          XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[0]], {
            header: 1,
          })[0],
        ).includes("Tiền vào"),
      `${template.suggestedFilename()} ${book.SheetNames.join(" | ")}`,
    );

    await drawer.getByTestId("v2-file-input").setInputFiles(importFile);
    await drawer.getByText("cashflow-write-import.xlsx").waitFor();
    await drawer
      .getByRole("button", { name: "Xem tệp cashflow-write-import.xlsx" })
      .click();
    const viewer = page
      .getByRole("dialog")
      .filter({ hasText: "Nội dung tệp sao kê" })
      .last();
    await viewer.getByText(`${TAG} thu import`).first().waitFor();
    await shot(page, "B0-file");
    check("B0 xem được nội dung tệp trước khi import", true);
    await viewer.getByRole("button", { name: "Đóng" }).last().click();
    await viewer.waitFor({ state: "detached" });

    await drawer.getByRole("button", { name: "Kiểm tra", exact: true }).click();
    await drawer.getByTestId("import-preview").waitFor();
    const fresh = await drawer.getByTestId("import-stat-NEW").textContent();
    await shot(page, "B0-preview");
    const beforeImport = (
      await listBy(`sourceType=CASH&search=${encodeURIComponent(TAG)}`)
    ).filter((r) => r.importBatchId);
    check(
      "B0 kiểm tra báo 2 dòng mới, chưa ghi DB",
      /^2/.test(fresh) && beforeImport.length === 0,
      `${fresh} db=${beforeImport.length}`,
    );
    const posted = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        new URL(r.url()).pathname === `${BASE}/import`,
    );
    await drawer.getByRole("button", { name: "Import 2 dòng" }).click();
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

    // Mở lại, kiểm tra đúng tệp đó: mọi dòng đã có nên không import được nữa.
    await page.goto(`${PAGE_URL}?tab=bank`, { waitUntil: "domcontentloaded" });
    await page.getByRole("tab", { name: /Sổ quỹ/ }).click();
    await openAction(page, "Import sao kê");
    await drawer.getByRole("heading", { name: "Import sổ quỹ" }).waitFor();
    await drawer.locator("[role=combobox]").first().click();
    await page.getByRole("option", { name: cash.name }).first().click();
    await drawer.getByTestId("v2-file-input").setInputFiles(importFile);
    await drawer.getByRole("button", { name: "Kiểm tra", exact: true }).click();
    await drawer.getByTestId("import-preview").waitFor();
    const dup = await drawer.getByTestId("import-stat-DUPLICATE").textContent();
    check(
      "B3 import lại cùng tệp: 2 dòng trùng, nút Import bị khóa",
      /^2/.test(dup) &&
        (await drawer
          .getByRole("button", { name: "Import 0 dòng" })
          .isDisabled()),
      dup,
    );

    await drawer.getByRole("tab", { name: "Lịch sử" }).click();
    const latest = historyRow(drawer, "cashflow-write-import.xlsx");
    await latest
      .getByRole("button", { name: /cashflow-write-import.xlsx/ })
      .click();
    await viewer.getByText(`${TAG} thu import`).first().waitFor();
    await shot(page, "B3-history-file");
    check("B4 lịch sử có lô vừa nhập, mở được tệp gốc đã lưu", true);
    await viewer.getByRole("button", { name: "Đóng" }).last().click();
    await viewer.waitFor({ state: "detached" });
    await shot(page, "B3-history");

    const delRes = await rollbackRow(latest);
    const after = (
      await listBy(`sourceType=CASH&search=${encodeURIComponent(TAG)}`)
    ).filter((r) => r.importBatchId === importBatchId);
    check(
      "B2 hoàn tác lô qua hộp xác nhận",
      delRes.ok() && after.length === 0,
      `${delRes.status()} còn=${after.length}`,
    );
    if (delRes.ok()) importBatchId = null;
    await latest.getByText("Đã hoàn tác", { exact: true }).waitFor();
    check("B5 lịch sử ghi lô đã hoàn tác", true);
    await page.goto(`${PAGE_URL}?tab=bank`, { waitUntil: "domcontentloaded" });
  });

  await step("G1 hở sao kê, bù, hoàn tác lô bù", page, async () => {
    const drawer = page.getByRole("dialog").last();
    const openCashImport = async () => {
      await page.goto(`${PAGE_URL}?tab=bank`, {
        waitUntil: "domcontentloaded",
      });
      await page.getByRole("tab", { name: /Sổ quỹ/ }).click();
      await openAction(page, "Import sao kê");
      await drawer.getByRole("heading", { name: "Import sổ quỹ" }).waitFor();
      const loaded = page.waitForResponse((r) =>
        r.url().includes(`${BASE}/import/gaps`),
      );
      await drawer.locator("[role=combobox]").first().click();
      await page.getByRole("option", { name: cash.name }).first().click();
      await loaded;
    };
    const hole = drawer.getByText(/khoảng 03\/12\/2026 đến 05\/12\/2026/);
    await openCashImport();
    const before = await hole.count();
    let warned = false;
    await importInDrawer(drawer, holedFile, 2, async () => {
      warned = await drawer
        .getByTestId("import-preview")
        .getByText(/khoảng 03\/12\/2026 đến 05\/12\/2026/)
        .isVisible();
      await shot(page, "G1-preview");
    });
    check("G1 kiểm tra file hở: báo khoảng sẽ thiếu", before === 0 && warned);
    await openCashImport();
    await hole.first().waitFor();
    await shot(page, "G2-gap");
    check("G2 mở lại drawer vẫn thấy khoảng thiếu", true);
    await importInDrawer(drawer, patchFile, 1);
    await hole.first().waitFor({ state: "detached" });
    check("G3 import bù thì cảnh báo tự hết", true);
    await openCashImport();
    await drawer.getByRole("tab", { name: "Lịch sử" }).click();
    const patchRow = historyRow(drawer, "cashflow-gap-patch");
    const asking = await openRollback(patchRow);
    await page.keyboard.press("Escape");
    await asking.waitFor({ state: "detached" });
    check(
      "G4 Esc ở hộp xác nhận không đóng drawer",
      await drawer.getByTestId("import-history").isVisible(),
    );
    const undone = await rollbackRow(patchRow);
    await hole.first().waitFor();
    await shot(page, "G4-history");
    check("G4 hoàn tác lô bù thì cảnh báo hiện lại", undone.ok());
    await page.goto(`${PAGE_URL}?tab=bank`, { waitUntil: "domcontentloaded" });
  });

  await step("C1 xuất Excel Theo kỳ (BANK)", page, async () => {
    await page.getByRole("tab", { name: /Sao kê ngân hàng/ }).click();
    await openAction(page, "Xuất Excel");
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
    await page.goto(`${PAGE_URL}?tab=bank`, { waitUntil: "domcontentloaded" });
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
    await openAction(page, "Xuất Excel");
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
      await m.goto(`${PAGE_URL}?tab=bank`, { waitUntil: "domcontentloaded" });
      await m.getByTestId("cashflow-actions-menu").waitFor();
      const overflow = { page: await overflowX(m) };
      for (const [key, button, heading] of [
        ["manual", "Tạo giao dịch", "Tạo giao dịch ngân hàng"],
        ["import", "Import sao kê", "Import sao kê ngân hàng"],
        ["export", "Xuất Excel", /Xuất Excel sao kê ngân hàng/],
      ]) {
        await openAction(m, button);
        await m
          .getByRole("dialog")
          .last()
          .getByRole("heading", { name: heading })
          .waitFor();
        await m.waitForTimeout(400);
        overflow[key] = await overflowX(m);
        await shot(m, `D1-${key}`);
        if (key === "import") {
          const dialog = m.getByRole("dialog").last();
          await dialog.locator("[role=combobox]").first().click();
          await m
            .getByRole("option", {
              name: new RegExp(bankWithHistory.accountNumber),
            })
            .first()
            .click();
          await dialog.getByTestId("import-last-upload").waitFor();
          await dialog.getByRole("tab", { name: "Lịch sử" }).click();
          // Chờ có dữ liệu thật, không đo lúc còn khung tải.
          await dialog
            .getByTestId("import-history")
            .getByText(/^(Đã ghi|Đã hoàn tác)$/)
            .first()
            .waitFor();
          overflow.history = await overflowX(m);
          await shot(m, "D1-history");
        }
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
  for (const id of [importBatchId, ...gapBatchIds].filter(Boolean))
    await api("DELETE", `${BASE}/batch/${id}`);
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
