// E2E Import nhân viên từ Excel (/employees-management): menu "Thêm nhân viên" → Import Excel → drawer → chọn file → xem trước → xác nhận → thấy trong bảng.
// Biến môi trường (xem erp-e2e-playwright/SKILL.md): E2E_PASSWORD bắt buộc; E2E_API_URL/E2E_WEB_URL khi erp-api/.env không có PORT.
// E2E_TAO_EMAIL (mặc định ai-test-tao@example.com) cần quyền employees:read/create/update/delete.
// File import do script tự sinh (dữ liệu giả), mã `E2EI<tag>-n`; cuối bài xóa mềm. KHÔNG chạy trên DB production.
// Chạy: bun run e2e:employees-import
import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync } from "node:fs";
import * as XLSX from "xlsx";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

const API = resolveApiUrl();
const WEB = resolveWebUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const ADMIN = process.env.E2E_TAO_EMAIL ?? "ai-test-tao@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
if (!PASSWORD) {
  console.error("Thiếu E2E_PASSWORD.");
  process.exit(2);
}
const SHOTS = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });
const TAG = Date.now();
const PREFIX = `E2EI${TAG}`;
const NAME_A = `E2E Import A ${TAG}`;
const DUP_CCCD = `0${String(TAG).slice(-11)}`;
const FIX_CCCD = `1${String(TAG).slice(-11)}`;
const BULK_CCCD = `2${String(TAG).slice(-11)}`;
const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 140) : ""}`,
  );
};

/** File giống danh sách nhân sự BHXH: tiêu đề phía trên, header ở dòng 3 */
function writeImportFile(rows, name) {
  const sheet = XLSX.utils.aoa_to_sheet([
    ["DANH SÁCH NHÂN SỰ (E2E)"],
    [],
    [
      "STT",
      "Mã nhân viên",
      "Họ và tên",
      "Số CCCD (đã đối chiếu)",
      "Ngày sinh",
      "Nơi làm việc",
      "Chức vụ",
      "Tình trạng",
    ],
    ...rows.map((r, i) => [i + 1, ...r]),
  ]);
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "DS");
  const path = `${SHOTS}${name}`;
  writeFileSync(path, XLSX.write(book, { type: "buffer", bookType: "xlsx" }));
  return path;
}

let token = "";
async function api(method, path) {
  const r = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}` },
  });
  return { status: r.status, data: await r.json().catch(() => ({})) };
}
// Mã nhân viên do hệ thống cấp (cột mã trong file bị bỏ qua): tìm theo TAG có trong họ tên
const findImported = async () =>
  (await api("GET", `/api/v2/employees?page=1&pageSize=20&search=${TAG}`)).data
    .items ?? [];

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const calls = [];
page.on("response", (res) => {
  if (res.url().includes("/api/v2/employees/import"))
    calls.push({
      method: res.request().method(),
      status: res.status(),
      url: res.url(),
    });
});
const shot = (name) =>
  page.screenshot({ path: `${SHOTS}employees-import-${name}.png` });
async function step(name, fn) {
  try {
    await fn();
  } catch (e) {
    check(name, false, e.message.split("\n")[0]);
    await shot(`fail-${name.replace(/\W+/g, "-")}`).catch(() => {});
  }
}
/** Import Excel nằm trong menu của nút chia đôi "Thêm nhân viên" */
const openImport = async () => {
  await page.getByRole("button", { name: "Thao tác khác" }).first().click();
  await page.getByText("Import Excel", { exact: true }).click();
};
const dialog = () =>
  page.getByRole("dialog").filter({ hasText: "Import nhân viên từ Excel" });

try {
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.fill("input[type=email]", ADMIN);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForFunction(
    () => !document.querySelector("input[type=password]"),
    null,
    { timeout: 30000 },
  );
  const loginRes = await fetch(`${API}/api/v2/auth-sessions/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: ADMIN, password: PASSWORD }),
  });
  token = (await loginRes.json().catch(() => ({})))?.data?.accessToken ?? "";
  if (!token) {
    console.error(`Đăng nhập API thất bại: ${loginRes.status}`);
    process.exit(2);
  }

  await step("A. Mở drawer import", async () => {
    await page.goto(`${WEB}/employees-management`, {
      waitUntil: "domcontentloaded",
    });
    await page.locator("table").first().waitFor({ timeout: 20000 });
    await openImport();
    await dialog().waitFor({ timeout: 10000 });
    check(
      "A1 drawer mở, nút xác nhận đang khóa",
      await dialog()
        .getByRole("button", { name: "Xác nhận import" })
        .isDisabled(),
    );
  });

  /** Nút chính đổi nhãn theo trạng thái: "Còn N lỗi…", "Đang kiểm tra…", "Import N nhân viên" */
  const mainBtn = (name) => dialog().getByRole("button", { name });
  const confirmImport = async (buttonName, expectText) => {
    await mainBtn(buttonName).click();
    await page.getByText(expectText).waitFor({ timeout: 10000 });
    const commitRes = page.waitForResponse(
      (r) => r.url().includes("/import?dryRun=false"),
      { timeout: 60000 },
    );
    await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
    const res = await commitRes;
    await page
      .getByText("Import nhân viên từ Excel")
      .first()
      .waitFor({ state: "detached", timeout: 15000 });
    return res;
  };
  const waitEnabled = async (name, timeout = 20000) => {
    const btn = mainBtn(name);
    await btn.waitFor({ timeout });
    await page.waitForFunction(
      (label) =>
        [...document.querySelectorAll("button")].some(
          (b) => b.textContent?.trim() === label && !b.disabled,
        ),
      name,
      { timeout },
    );
  };

  await step("B. Trùng CCCD: sửa ngay trong thẻ lỗi rồi import", async () => {
    const bad = writeImportFile(
      [
        [
          `${PREFIX}-8`,
          `E2E Trùng 1 ${TAG}`,
          DUP_CCCD,
          "01/01/1990",
          "ĐT",
          "KTV",
          "Đang làm",
        ],
        [
          `${PREFIX}-9`,
          `E2E Trùng 2 ${TAG}`,
          DUP_CCCD,
          "01/01/1991",
          "ĐT",
          "KTV",
          "Đang làm",
        ],
      ],
      "employees-import-bad.xlsx",
    );
    await dialog().locator('[data-testid="v2-file-input"]').setInputFiles(bad);
    const card = dialog().getByTestId("import-error-row-5");
    await card.waitFor({ timeout: 20000 });
    check(
      "B1 thẻ lỗi theo người: dòng 5 · E2E Trùng 2",
      (await card.textContent()).includes("E2E Trùng 2"),
    );
    check(
      "B2 nút chính báo còn lỗi và bị khóa",
      await mainBtn("Còn 1 lỗi cần xử lý").isDisabled(),
    );
    check(
      "B3 chỉ gọi dryRun=true",
      calls.length > 0 && calls.every((c) => c.url.includes("dryRun=true")),
    );
    const input = card.getByLabel("nationalId");
    check(
      "B3b ô sửa mang giá trị CCCD trong file",
      (await input.inputValue()) === DUP_CCCD,
    );
    await page.waitForTimeout(500);
    await shot("error-card");
    const autoCheck = page.waitForResponse(
      (r) => r.url().includes("/import?dryRun=true"),
      { timeout: 30000 },
    );
    await input.fill(FIX_CCCD);
    await input.press("Enter");
    await autoCheck;
    check(
      "B4 sửa xong tự kiểm tra lại, không có nút Kiểm tra lại",
      (await dialog()
        .getByRole("button", { name: /Kiểm tra lại/ })
        .count()) === 0,
    );
    await waitEnabled("Import 2 nhân viên");
    check("B5 hết lỗi: nút chính thành Import 2 nhân viên", true);
    const res = await confirmImport(
      "Import 2 nhân viên",
      "Import 2 nhân viên (tạo mới 2, cập nhật 0)?",
    );
    check("B6 ghi kèm bản sửa 200", res.status() === 200);
    const created = (await findImported()).filter((e) =>
      e.fullName.startsWith("E2E Trùng"),
    );
    check(
      "B7 tạo đủ 2 người, người thứ 2 mang CCCD đã sửa",
      created.length === 2 &&
        created.some((e) => e.nationalIdMasked?.endsWith(FIX_CCCD.slice(-4))),
      `số nhân viên: ${created.length}`,
    );
  });

  await step(
    "C. Nhóm cảnh báo: bỏ qua một người rồi import phần còn lại",
    async () => {
      await openImport();
      await dialog().waitFor({ timeout: 10000 });
      const good = writeImportFile(
        [
          [`${PREFIX}-1`, NAME_A, null, "01/05/1990", "ĐT", "KTV", "Đang làm"],
          [
            `${PREFIX}-2`,
            `E2E Import B ${TAG}`,
            "[CẦN BỔ SUNG: CCCD]",
            null,
            "LVL/ĐT",
            "Thủ kho",
            "Đã nghỉ (01/05/2026)",
          ],
        ],
        "employees-import-good.xlsx",
      );
      await dialog()
        .locator('[data-testid="v2-file-input"]')
        .setInputFiles(good);
      const group = dialog().getByTestId("import-warning-group-nationalId");
      await group.waitFor({ timeout: 20000 });
      check(
        "C1 không lỗi chặn, CCCD sai nằm ở nhóm Vẫn import",
        (await dialog().getByText("Không còn lỗi, có thể import.").count()) ===
          1,
      );
      await waitEnabled("Import 2 nhân viên");
      await group.locator("button[aria-expanded]").click();
      await page.waitForTimeout(800);
      await shot("preview");
      const autoCheck = page.waitForResponse(
        (r) => r.url().includes("/import?dryRun=true"),
        { timeout: 30000 },
      );
      await group.getByRole("button", { name: "Bỏ qua", exact: true }).click();
      await dialog()
        .getByTestId("import-skipped-list")
        .waitFor({ timeout: 10000 });
      await autoCheck;
      await waitEnabled("Import 1 nhân viên");
      check(
        "C2 khu Đã bỏ qua có người B, nút chính thành Import 1 nhân viên",
        (
          await dialog().getByTestId("import-skipped-list").textContent()
        ).includes("E2E Import B"),
      );
      await shot("skipped");
      const res = await confirmImport("Import 1 nhân viên", "Bỏ qua 1 dòng.");
      check("C3 ghi 200", res.status() === 200);
      const all = await findImported();
      check(
        "C4 chỉ thêm người A, người B bị bỏ qua",
        all.some((e) => e.fullName === NAME_A) &&
          !all.some((e) => e.fullName === `E2E Import B ${TAG}`),
      );
      await page.getByPlaceholder(/tìm/i).first().fill(String(TAG));
      await page.getByText(NAME_A).first().waitFor({ timeout: 15000 });
      check("C5 bảng hiện nhân viên vừa import", true);
    },
  );

  await step("D. Chọn nhiều rồi bỏ qua nhiều (không ghi)", async () => {
    await openImport();
    await dialog().waitFor({ timeout: 10000 });
    const row = (n, cccd) => [
      `${PREFIX}-${n}`,
      `E2E Bulk ${n} ${TAG}`,
      cccd,
      "01/01/1990",
      "ĐT",
      "KTV",
      "Đang làm",
    ];
    const file = writeImportFile(
      [
        row(20, BULK_CCCD),
        row(21, BULK_CCCD),
        row(22, BULK_CCCD),
        row(23, "[CẦN BỔ SUNG: CCCD]"),
        row(24, "[CẦN BỔ SUNG: CCCD]"),
      ],
      "employees-import-bulk.xlsx",
    );
    await dialog().locator('[data-testid="v2-file-input"]').setInputFiles(file);
    await dialog()
      .getByTestId("import-error-row-6")
      .waitFor({ timeout: 20000 });
    const bar = dialog().getByTestId("import-bulk-skip-bar").first();
    await bar.getByRole("checkbox", { name: "Chọn tất cả" }).click();
    check(
      "D1 khu Cần xử lý chọn tất cả: Đã chọn 2",
      (await bar.getByText("Đã chọn 2").count()) === 1,
    );
    let autoCheck = page.waitForResponse(
      (r) => r.url().includes("/import?dryRun=true"),
      { timeout: 30000 },
    );
    await bar.getByRole("button", { name: "Bỏ qua 2 người" }).click();
    await autoCheck;
    await dialog()
      .getByText("Không còn lỗi, có thể import.")
      .waitFor({ timeout: 15000 });
    check("D2 bỏ qua 2 dòng lỗi trong một lần, hết lỗi chặn", true);
    const group = dialog().getByTestId("import-warning-group-nationalId");
    await group.locator("button[aria-expanded]").click();
    await group.getByRole("checkbox", { name: "Chọn dòng 7" }).click();
    await group.getByRole("checkbox", { name: "Chọn dòng 8" }).click();
    await shot("bulk-selected");
    autoCheck = page.waitForResponse(
      (r) => r.url().includes("/import?dryRun=true"),
      { timeout: 30000 },
    );
    await group.getByRole("button", { name: "Bỏ qua 2 người" }).click();
    await autoCheck;
    await waitEnabled("Import 1 nhân viên");
    const skipped = await dialog()
      .getByTestId("import-skipped-list")
      .textContent();
    check(
      "D3 nhóm cảnh báo bỏ qua 2 người, còn Import 1 nhân viên",
      [21, 22, 23, 24].every((n) => skipped.includes(`E2E Bulk ${n}`)),
    );
    check(
      "D4 chưa ghi dữ liệu (chỉ dryRun)",
      !(await findImported()).some((e) => e.fullName.startsWith("E2E Bulk")),
    );
    await page.keyboard.press("Escape");
  });
} finally {
  for (const e of await findImported().catch(() => []))
    await api("DELETE", `/api/v2/employees/${e.id}`);
  await browser.close();
}
const failed = results.filter((r) => !r.pass);
console.log(
  `\nE2E employees-import: ${results.length - failed.length}/${results.length} PASS`,
);
console.log(`Dữ liệu test: nhân viên có ${TAG} trong tên đã xóa mềm`);
process.exitCode = failed.length ? 1 : 0;
