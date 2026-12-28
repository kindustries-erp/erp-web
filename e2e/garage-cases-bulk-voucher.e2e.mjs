// E2E Phiếu dịch vụ garage: chọn nhiều phiếu DV ở bảng rồi tạo một phiếu thu/chi cấn trừ cho tất cả.
// B1: chọn 2 phiếu DV (tìm từng mã, tick "Chọn dòng"), menu "Thao tác (2)" có nhóm "Thu chi".
// B2: "Tạo phiếu thu (2 phiếu)" mở drawer thu chi: 2 dòng cấn trừ đúng số còn nợ, số tiền phiếu = tổng.
// B3: sửa 1.000/500, số tiền 1.500 → lưu; body POST có caseSplits đúng 2 phiếu DV.
// B4: "Tạo phiếu chi (2 phiếu)" mở drawer loại Chi, có dòng cấn trừ; đóng không lưu.
// CÓ GHI DB: chỉ chạy trên DB dev/test. Phiếu thử được hủy ở `finally`.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin).
// Chạy: bun run e2e:garage-cases-bulk-voucher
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
  console.error("Thiếu E2E_PASSWORD");
  process.exit(2);
}
const SHOTS = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });

const BASE = "/api/v2/cashflow-garage/vouchers";
const LEDGER = "/api/v2/cashflow-garage/debts/ledger";
const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"} ${step}${detail ? ` - ${detail}` : ""}`,
  );
};
const shot = (page, name) =>
  page
    .screenshot({ path: `${SHOTS}garage-cases-bulk-voucher-${name}.png` })
    .catch(() => {});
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
check("B0 đăng nhập API", Boolean(token));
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
  const json = text ? JSON.parse(text) : null;
  return { status: res.status, data: json?.data ?? json };
};
/** Số điền sẵn của phiếu thu (khớp helper web): phần khách còn nợ, không có thì còn phải thu cả phiếu. */
const receiptAmount = (c) =>
  Number(c.customerOutstandingAmount) > 0
    ? Number(c.customerOutstandingAmount)
    : Number(c.outstandingAmount);

// Hai phiếu DV còn phải thu > 2.000 để thử.
const ledger = await api(
  "GET",
  `${LEDGER}?direction=RECEIVABLE&sort=-balanceAmount&pageSize=100`,
);
const caseIds = [
  ...new Set(
    (ledger.data?.items ?? [])
      .filter((d) => d.caseId && Number(d.balanceAmount) > 2000)
      .map((d) => d.caseId),
  ),
];
const cases = [];
for (const id of caseIds) {
  const c = (await api("GET", `/api/v2/cases-garage/${id}`)).data;
  if (c?.caseCode && receiptAmount(c) > 2000) cases.push(c);
  if (cases.length === 2) break;
}
check(
  "B0b có 2 phiếu DV còn phải thu",
  cases.length === 2,
  cases.map((c) => c.caseCode).join(","),
);
if (cases.length < 2) process.exit(1);
const created = [];

// ---------- trình duyệt ----------
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 1600, height: 1000 },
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

const drawer = page.getByTestId("garage-cashflow-drawer");
/** Dòng phiếu DV thứ `index` trong form và khoản nợ đầu tiên chọn được của nó. */
const caseRow = (index) =>
  drawer.getByTestId(`garage-voucher-case-split-row-${index}`);
const lineAmount = (index) =>
  caseRow(index).getByRole("textbox", { name: /^Số tiền cho/ });
const digits = (v) => Number(String(v).replace(/\D/g, ""));
/** Tổng các khoản đang chọn của từng phiếu DV, chờ bảng khoản tải xong. */
const splitAmounts = async () => {
  const out = [];
  for (const index of [0, 1]) {
    await lineAmount(index).first().waitFor();
    const values = await lineAmount(index).evaluateAll((els) =>
      els.map((e) => e.value),
    );
    out.push(values.map(digits).reduce((a, b) => a + b, 0));
  }
  return out;
};
const typeInto = async (locator, value) => {
  await locator.click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Backspace");
  await page.keyboard.type(String(value));
};
const selectCase = async (code) => {
  const search = page
    .getByPlaceholder(/^Tìm số chứng từ/)
    .locator("visible=true");
  await search.first().fill(code);
  const row = page
    .locator("tbody tr:visible", { hasText: new RegExp(`${code}(?!-)`) })
    .first();
  await row.waitFor();
  await row.getByRole("checkbox", { name: "Chọn dòng" }).click();
};
const openBulkMenu = async (label) => {
  await page.getByRole("button", { name: "Thao tác (2)" }).first().click();
  await page.getByText(label, { exact: true }).last().click();
  await drawer.waitFor();
};

try {
  await page.goto(`${WEB}/cases-garage?tab=cases&cases.page=1`, {
    waitUntil: "domcontentloaded",
  });

  await step("B1 chọn 2 phiếu DV, menu có nhóm Thu chi", page, async () => {
    await selectCase(cases[0].caseCode);
    await selectCase(cases[1].caseCode);
    await page.getByRole("button", { name: "Thao tác (2)" }).first().click();
    const receipt = page
      .getByText("Tạo phiếu thu (2 phiếu)", { exact: true })
      .last();
    const payment = page
      .getByText("Tạo phiếu chi (2 phiếu)", { exact: true })
      .last();
    const ok = (await receipt.isVisible()) && (await payment.isVisible());
    await shot(page, "B1-menu");
    await page.keyboard.press("Escape");
    check("B1 chọn 2 phiếu DV, menu có nhóm Thu chi", ok);
  });

  await step(
    "B2 Tạo phiếu thu: 2 dòng cấn trừ đúng còn nợ, số tiền = tổng",
    page,
    async () => {
      await openBulkMenu("Tạo phiếu thu (2 phiếu)");
      const rows = await splitAmounts();
      const expected = cases.map(receiptAmount);
      const total = digits(
        await drawer.getByPlaceholder("Nhập số tiền").inputValue(),
      );
      const text = await drawer.innerText();
      await shot(page, "B2-receipt");
      check(
        "B2 Tạo phiếu thu: 2 dòng cấn trừ đúng còn nợ, số tiền = tổng",
        rows.join() === expected.join() &&
          total === expected[0] + expected[1] &&
          text.includes(cases[0].caseCode) &&
          text.includes(cases[1].caseCode),
        `dòng=${rows} kỳVọng=${expected} tổng=${total}`,
      );
    },
  );

  await step("B3 sửa số tiền rồi lưu, POST có caseSplits", page, async () => {
    await typeInto(lineAmount(0).first(), 1000);
    await typeInto(lineAmount(1).first(), 500);
    await typeInto(drawer.getByPlaceholder("Nhập số tiền"), 1500);
    await drawer
      .getByPlaceholder("Lý do, chứng từ kèm theo")
      .fill("e2e garage-cases-bulk-voucher");
    const saved = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" && new URL(r.url()).pathname === BASE,
    );
    await page
      .getByRole("button", { name: "Lưu phiếu", exact: true })
      .last()
      .click();
    const dup = page.getByTestId("cashflow-duplicate");
    if (
      await dup
        .waitFor({ timeout: 4000 })
        .then(() => true)
        .catch(() => false)
    )
      await page
        .getByRole("dialog")
        .filter({ has: dup })
        .getByRole("button")
        .last()
        .click();
    const res = await saved;
    const body = JSON.parse(res.request().postData() ?? "{}");
    const json = await res.json().catch(() => null);
    const voucher = json?.data ?? json;
    if (voucher?.id) created.push(voucher.id);
    await closeVoucherBalances(page);
    await drawer.waitFor({ state: "hidden" }).catch(() => {});
    check(
      "B3 sửa số tiền rồi lưu, POST có caseSplits",
      res.ok() &&
        body.voucherType === "RECEIPT" &&
        JSON.stringify(
          body.caseSplits.map(({ caseId, amount }) => ({ caseId, amount })),
        ) ===
          JSON.stringify([
            { caseId: cases[0].id, amount: 1000 },
            { caseId: cases[1].id, amount: 500 },
          ]),
      `${res.status()} ${voucher?.voucherCode ?? ""}`,
    );
  });

  await step("B4 Tạo phiếu chi mở drawer loại Chi", page, async () => {
    await openBulkMenu("Tạo phiếu chi (2 phiếu)");
    const isPayment = await drawer
      .getByRole("radio", { name: /^Chi/ })
      .first()
      .getAttribute("aria-checked");
    const rows = await drawer
      .getByTestId(/^garage-voucher-case-split-row-/)
      .count();
    await shot(page, "B4-payment");
    await page
      .getByRole("button", { name: /^\s*Đóng\s*$/ })
      .last()
      .click();
    const closed = await drawer
      .waitFor({ state: "hidden", timeout: 5000 })
      .then(() => true)
      .catch(() => false);
    check(
      "B4 Tạo phiếu chi mở drawer loại Chi",
      isPayment === "true" && rows >= 1 && closed,
      `Chi=${isPayment} dòng=${rows} đóng=${closed}`,
    );
  });
} finally {
  for (const id of created) await api("POST", `${BASE}/${id}/cancel`);
  await browser.close();
}

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
process.exit(failed.length ? 1 : 0);
