// E2E hoa hồng KGara theo đơn trên UI V1 (garage-kgara-commission, task 4.3.1). CHỈ ĐỌC: không lưu phiếu nào.
// A. Form phiếu chi `/garage-cashflow-legacy?tab=vouchers`: có 6.1, 6.2, 6.3 ngay sau "6. HH Xưởng"; chọn 6.1 mà chưa gắn
//    phiếu dịch vụ thì nhắc bắt buộc và nút Lưu bị chặn (không có request ghi).
// B. Drawer phiếu dịch vụ `/garage-cases-legacy?tab=cases`: phiếu có HH chung hiện đủ 3 loại hoa hồng và đúng số.
// Trang V2 (`/cases-garage`) chỉ admin chính mở được nên số V2 kiểm ở smoke API `garage-kgara-commission`.
// Env: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin), E2E_WEB_URL/E2E_API_URL,
//      E2E_COMMISSION_CASE (mặc định GR-PDV2610-0004). Chỉ chạy trên staging/dev.
// Chạy: bun run e2e:garage-kgara-commission
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

const WEB = resolveWebUrl();
const API = resolveApiUrl();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const PASSWORD = process.env.E2E_PASSWORD;
const CASE = process.env.E2E_COMMISSION_CASE ?? "GR-PDV2610-0004";
if (!PASSWORD) {
  console.error("Thiếu E2E_PASSWORD.");
  process.exit(2);
}
if (/production/i.test(WEB) || /production/i.test(API)) {
  console.error("Không chạy trên production.");
  process.exit(2);
}
const ART = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(ART, { recursive: true });

const results = [];
const check = (name, ok, detail = "") => {
  results.push(Boolean(ok));
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : ` :: ${detail}`}`);
};
const money = (n) => new Intl.NumberFormat("vi-VN").format(n);

// Số kỳ vọng lấy từ API V1 (danh sách vụ việc), không ghi cứng.
const loginRes = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const token = (await loginRes.json()).data?.accessToken;
if (!token) {
  console.error(`login API -> ${loginRes.status}`);
  process.exit(1);
}
const listRes = await fetch(
  `${API}/api/v1/greenway/cases?q=${encodeURIComponent(CASE)}&pageSize=5`,
  { headers: { Authorization: `Bearer ${token}` } },
);
const listBody = await listRes.json();
const caseRow = (listBody?.data ?? []).find((x) => x.soChungTu === CASE);
const expected = caseRow?.kgaraCommissions;
if (!expected) {
  console.error(`Không tìm thấy ${CASE} trên API V1.`);
  process.exit(1);
}

const summaryRes = await fetch(
  `${API}/api/v1/greenway/cases/${caseRow.id}/financial-summary`,
  { headers: { Authorization: `Bearer ${token}` } },
);
const summaryBody = await summaryRes.json();
const payableCost = Number((summaryBody?.data ?? summaryBody)?.payableCost);

const browser = await chromium.launch({
  executablePath: process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome",
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1920, height: 1000 } });
let writes = 0;
const writeUrls = [];
page.on("request", (req) => {
  if (
    req.url().includes("/api/") &&
    !["GET", "OPTIONS"].includes(req.method())
  ) {
    if (!/\/auth-sessions\/|\/app\/preferences/.test(req.url())) {
      writes += 1;
      writeUrls.push(`${req.method()} ${new URL(req.url()).pathname}`);
    }
  }
});

const TITLE = "Tạo Phiếu Thu Chi Mới";
const drawer = () => page.getByRole("dialog").filter({ hasText: TITLE });
async function chooseFrom(trigger, pick) {
  await drawer().getByText(trigger, { exact: true }).first().click();
  const listbox = page.getByRole("listbox").last();
  await listbox.waitFor({ timeout: 10000 });
  const options = (await listbox.getByRole("option").allInnerTexts()).map((s) =>
    s.trim(),
  );
  if (pick) {
    await listbox.getByRole("option", { name: pick, exact: true }).click();
  } else {
    await drawer().getByText("Ngày giao dịch").first().click();
  }
  await listbox.waitFor({ state: "hidden", timeout: 10000 });
  return options;
}

try {
  await page.goto(WEB, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForFunction(
    () => !document.querySelector("input[type=password]"),
    null,
    { timeout: 60000 },
  );

  // A. Form phiếu chi.
  await page.goto(`${WEB}/garage-cashflow-legacy?tab=vouchers`, {
    waitUntil: "domcontentloaded",
    timeout: 120000,
  });
  await page
    .locator("table:visible tbody tr")
    .first()
    .waitFor({ timeout: 60000 });
  await page.getByRole("button", { name: "Tạo phiếu mới" }).first().click();
  await drawer().waitFor({ timeout: 15000 });
  await chooseFrom("Thu (RECEIPT)", "Chi (PAYMENT)");
  const contents = await chooseFrom("Chọn hoặc nhập nội dung...");
  const at = contents.indexOf("6. HH Xưởng");
  check(
    "A1 nội dung chi có 6.1, 6.2, 6.3 ngay sau 6. HH Xưởng",
    at >= 0 &&
      contents[at + 1] === "6.1. HH môi giới" &&
      contents[at + 2] === "6.2. HH giám định viên" &&
      contents[at + 3] === "6.3. HH chung",
    contents.join("|"),
  );
  await chooseFrom("Chọn hoặc nhập nội dung...", "6.1. HH môi giới");
  check(
    "A2 chọn 6.1: nhắc bắt buộc gắn phiếu dịch vụ",
    await drawer()
      .getByText("Nội dung này bắt buộc gắn phiếu dịch vụ.")
      .first()
      .isVisible(),
  );
  await chooseFrom("Chọn phương thức...", "Tiền mặt");
  await drawer().getByPlaceholder("0", { exact: true }).first().fill("1000");
  await page.screenshot({ path: `${ART}garage-kgara-commission-form.png` });
  writes = 0;
  await drawer().getByRole("button", { name: "Lưu", exact: true }).click();
  const blocked = await page
    .getByText("bắt buộc gắn phiếu dịch vụ")
    .first()
    .waitFor({ timeout: 8000 })
    .then(() => true)
    .catch(() => false);
  await page.waitForTimeout(1500);
  check(
    "A3 bấm Lưu khi chưa gắn phiếu dịch vụ: bị chặn, không gửi request ghi",
    blocked && writes === 0,
    `báo=${blocked} ghi=${writes}`,
  );
  await page.keyboard.press("Escape");

  // B. Drawer phiếu dịch vụ V1: tìm trang chứa phiếu bằng chính request danh sách của UI, rồi bấm "›" tới trang đó.
  const firstList = page.waitForRequest(
    (r) => r.method() === "GET" && /\/api\/v1\/greenway\/cases\?/.test(r.url()),
    { timeout: 120000 },
  );
  await page.goto(`${WEB}/garage-cases-legacy?tab=cases`, {
    waitUntil: "domcontentloaded",
    timeout: 120000,
  });
  const listUrl = new URL((await firstList).url());
  await page
    .locator("table:visible tbody tr")
    .first()
    .waitFor({ timeout: 60000 });
  let target = 0;
  for (let n = 1; n <= 200 && !target; n += 1) {
    listUrl.searchParams.set("page", String(n));
    const r = await fetch(`${API}${listUrl.pathname}${listUrl.search}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const rows = (await r.json())?.data ?? [];
    if (!rows.length) break;
    if (rows.some((x) => x.soChungTu === CASE)) target = n;
  }
  check(`B0 tìm được trang chứa ${CASE}`, target > 0, "không thấy");
  for (let n = 1; n < target; n += 1) {
    const next = page.waitForResponse(
      (r) =>
        /\/api\/v1\/greenway\/cases\?/.test(r.url()) &&
        r.url().includes(`page=${n + 1}`),
      { timeout: 60000 },
    );
    await page.getByRole("button", { name: "›", exact: true }).last().click();
    await next;
  }
  const row = page.locator("tr", { hasText: CASE }).first();
  await row.waitFor({ timeout: 30000 });
  await row.getByText(CASE, { exact: false }).first().click();
  await page.waitForTimeout(3000);
  // Drawer V1 không mang role=dialog: đọc chữ cả trang (bảng phía sau không có cột hoa hồng).
  await page
    .getByText("Hiệu quả kinh doanh", { exact: false })
    .first()
    .waitFor({ timeout: 30000 });
  const detail = await page.locator("body").innerText();
  check(
    `B1 drawer ${CASE}: khối hiệu quả có Hoa hồng chung ${money(expected.general)}`,
    detail.includes("Hoa hồng chung") &&
      detail.includes(money(expected.general)),
  );
  check(
    `B1 drawer ${CASE}: lợi nhuận gộp ${money(caseRow.loiNhuan)}`,
    detail.includes(money(caseRow.loiNhuan)),
  );
  await page
    .getByText("Tài chính & Quyết toán", { exact: true })
    .first()
    .click();
  await page.waitForTimeout(3000);
  const finance = await page.locator("body").innerText();
  await page.screenshot({ path: `${ART}garage-kgara-commission-case.png` });
  for (const [label, key] of [
    ["HH môi giới", "broker"],
    ["HH giám định viên", "assessor"],
    ["HH chung", "general"],
  ]) {
    if (Number(expected[key]) > 0) {
      check(
        `B2 tab Tài chính & Quyết toán có ${label}`,
        finance.includes(label),
        "không thấy nhãn",
      );
    }
  }
  const payableLine = finance.match(
    /Tổng phải trả vụ việc[\s\S]{0,80}?([\d.]+)\s*₫/,
  );
  check(
    `B3 Tổng phải trả vụ việc = phải trả của API (${money(payableCost)}, không gồm HH chung)`,
    payableLine && payableLine[1] === money(payableCost),
    payableLine?.[1] ?? "không đọc được",
  );
  check(
    "B4 không có request ghi khi xem drawer",
    writes === 0,
    writeUrls.join(", "),
  );
} catch (e) {
  check("Ngoại lệ", false, e?.message);
  await page
    .screenshot({ path: `${ART}garage-kgara-commission-error.png` })
    .catch(() => {});
} finally {
  await browser.close();
}

const failed = results.filter((ok) => !ok).length;
console.log(`\n${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
