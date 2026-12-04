// E2E Thu chi garage V2 (/garage-cashflow-v2), plan garage-cashflow-v2 mục 4.1.3.
// A. Mở trang: tab Tổng quan (KPI), tab Phiếu thu chi (bảng, summary Thu/Chi), tab Dự thu chi chỉ EXPECTED.
// B. Tạo phiếu thu gắn phiếu DV qua drawer → công nợ V2 giảm đúng số tiền → tab "Trừ công nợ" có phân bổ.
// C. In phiếu từ menu dòng → khung in có mã phiếu. D. Hủy qua hộp xác nhận → phiếu CANCELLED, công nợ trở lại.
// E. Xuất Excel → job hoàn tất. F. Mobile 390x844: trang và drawer tạo dùng được.
// CÓ GHI DB: chỉ chạy trên DB dev/test. Phiếu thử còn sót được hủy (soft) ở `finally`.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin).
// Chạy: bun run e2e:garage-cashflow-v2
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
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
const SHOTS = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });
const BASE = "/api/v2/cashflow-vouchers-garage";
const LEDGER = "/api/v2/debts-garage/ledger";
const PAGE_URL = `${WEB}/garage-cashflow-v2`;
const AMOUNT = 1234;
const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 200) : ""}`,
  );
};
const shot = (page, name) =>
  page
    .screenshot({ path: `${SHOTS}garage-cashflow-v2-${name}.png` })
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
check("A0 đăng nhập API", Boolean(token));
const api = async (method, path, body) => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : null;
  return { status: res.status, data: json?.data ?? json };
};
const poll = async (fn, ok, ms = 15000) => {
  const end = Date.now() + ms;
  let value = await fn();
  while (!ok(value) && Date.now() < end) {
    await new Promise((r) => setTimeout(r, 700));
    value = await fn();
  }
  return value;
};
/** Tổng còn phải thu của phiếu DV (phiếu thu có thể trừ vào bất kỳ khoản nào của phiếu). */
const caseReceivable = async (caseId) => {
  const r = await api(
    "GET",
    `${LEDGER}?direction=RECEIVABLE&caseId=${caseId}&pageSize=100`,
  );
  return (r.data?.items ?? []).reduce((s, x) => s + Number(x.balanceAmount), 0);
};
const activeTotal = (rows) =>
  (rows ?? [])
    .filter((r) => !r.reversedAt)
    .reduce((s, r) => s + Number(r.amount), 0);

// Khoản phải thu còn nợ, gắn phiếu DV, để thử trừ nợ.
const ledger = await api(
  "GET",
  `${LEDGER}?direction=RECEIVABLE&sort=-balanceAmount&pageSize=50`,
);
const debt = (ledger.data?.items ?? []).find(
  (d) => d.caseId && Number(d.balanceAmount) > AMOUNT * 2,
);
const caseRow = debt
  ? (await api("GET", `/api/v2/cases-garage/${debt.caseId}`)).data
  : null;
check(
  "A0b có khoản phải thu còn nợ gắn phiếu DV",
  debt && caseRow?.caseCode,
  debt ? caseRow?.caseCode : `ledger ${ledger.status}`,
);
const created = [];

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
const listResponse = (page, pred = () => true) =>
  page.waitForResponse(
    (r) =>
      r.request().method() === "GET" &&
      new URL(r.url()).pathname === BASE &&
      pred(new URL(r.url())),
    { timeout: 20000 },
  );
const searchList = async (page, text) => {
  const box = page.getByPlaceholder("Tìm kiếm...").first();
  if ((await box.inputValue()) !== text) {
    const wait = listResponse(
      page,
      (u) => u.searchParams.get("search") === text,
    );
    await box.fill(text);
    await wait;
  }
  await page.locator("tbody tr", { hasText: text }).first().waitFor();
  await page.waitForTimeout(300);
};
const openRowMenu = async (page, code) => {
  await searchList(page, code);
  const row = page.locator("tbody tr", { hasText: code }).first();
  await row.hover();
  await row.getByRole("button", { name: "Thao tác khác" }).click();
};

const desktop = await browser.newContext({
  viewport: { width: 1600, height: 1000 },
  acceptDownloads: true,
});
const page = await uiLogin(desktop);
let voucher = null;
let before = NaN;

try {
  // A. Trang và các tab.
  let firstList = null;
  await step("A1 tab Tổng quan có KPI", page, async () => {
    // Trang mở ở tab Phiếu thu chi: giữ phản hồi list đầu tiên cho A2.
    firstList = listResponse(page).catch(() => null);
    await page.goto(PAGE_URL, { waitUntil: "domcontentloaded" });
    await page.getByRole("tab", { name: "Tổng quan" }).waitFor();
    const dash = page.waitForResponse((r) =>
      new URL(r.url()).pathname.endsWith(`${BASE}/dashboard`),
    );
    await page.getByRole("tab", { name: "Tổng quan" }).click();
    const res = await dash;
    await page.getByTestId("cashflow-kpi-grid").waitFor();
    const net = await page.getByTestId("cashflow-kpi-netPaid").innerText();
    await shot(page, "A1-overview");
    check(
      "A1 tab Tổng quan có KPI",
      res.ok() && /\d/.test(net),
      `dashboard=${res.status()} net=${net.replace(/\s+/g, " ")}`,
    );
  });

  await step(
    "A2 tab Phiếu thu chi: bảng và summary Thu/Chi",
    page,
    async () => {
      await page.getByRole("tab", { name: "Phiếu thu chi" }).click();
      const res = await firstList;
      const body = res ? await res.json() : {};
      await page.getByRole("tabpanel").locator("tbody tr").first().waitFor();
      check(
        "A2 tab Phiếu thu chi: bảng và summary Thu/Chi",
        (body.items ?? []).length > 0 &&
          body.summaries &&
          "receiptAmount" in body.summaries &&
          "paymentAmount" in body.summaries,
        `items=${body.items?.length} total=${body.pagination?.total}`,
      );
    },
  );

  await step("A3 tab Dự thu chi chỉ phiếu EXPECTED", page, async () => {
    const wait = listResponse(
      page,
      (u) => u.searchParams.get("status") === "EXPECTED",
    );
    await page.getByRole("tab", { name: "Dự thu chi" }).click();
    const body = await (await wait).json();
    const items = body.items ?? [];
    check(
      "A3 tab Dự thu chi chỉ phiếu EXPECTED",
      items.every((v) => v.status === "EXPECTED"),
      `items=${items.length}`,
    );
    await page.getByRole("tab", { name: "Phiếu thu chi" }).click();
  });

  // B. Tạo phiếu thu gắn phiếu DV.
  if (debt && caseRow?.caseCode) {
    before = await caseReceivable(debt.caseId);
    await step("B1 tạo phiếu thu gắn phiếu DV qua drawer", page, async () => {
      await page.getByTestId("garage-cashflow-create").click();
      const drawer = page.getByTestId("garage-cashflow-drawer");
      await drawer.waitFor();
      const picker = drawer.getByTestId("garage-cashflow-case-picker");
      await picker.getByRole("combobox").click();
      await page.getByPlaceholder("Tìm kiếm...").last().fill(caseRow.caseCode);
      await page
        .getByRole("option", { name: new RegExp(caseRow.caseCode) })
        .first()
        .click();
      await drawer.getByPlaceholder("Nhập số tiền").click();
      await page.keyboard.press("Control+A");
      await page.keyboard.press("Backspace");
      await page.keyboard.type(String(AMOUNT));
      await drawer
        .getByPlaceholder("Lý do, chứng từ kèm theo")
        .fill("e2e garage-cashflow-v2");
      const saved = page.waitForResponse(
        (r) =>
          r.request().method() === "POST" && new URL(r.url()).pathname === BASE,
        { timeout: 20000 },
      );
      await page
        .getByRole("button", { name: "Lưu phiếu", exact: true })
        .last()
        .click();
      // Có thể hiện cảnh báo trùng: vẫn lưu.
      const dup = page.getByTestId("cashflow-duplicate");
      const first = await Promise.race([
        saved.then(() => "saved"),
        dup
          .waitFor({ timeout: 20000 })
          .then(() => "dup")
          .catch(() => "none"),
      ]);
      if (first === "dup")
        await page
          .getByRole("dialog")
          .filter({ has: dup })
          .getByRole("button")
          .last()
          .click();
      const res = await saved;
      voucher = await res.json().catch(() => null);
      voucher = voucher?.data ?? voucher;
      if (voucher?.id) created.push(voucher.id);
      check(
        "B1 tạo phiếu thu gắn phiếu DV qua drawer",
        res.ok() &&
          voucher?.status === "PAID" &&
          voucher?.caseId === debt.caseId &&
          Number(voucher?.amount) === AMOUNT,
        `${res.status()} ${voucher?.voucherCode} ${voucher?.status} dup=${first === "dup"}`,
      );
    });

    if (voucher?.id) {
      await step("B2 công nợ V2 giảm đúng số tiền", page, async () => {
        const alloc = (await api("GET", `${BASE}/${voucher.id}/allocations`))
          .data;
        const after = await poll(
          () => caseReceivable(debt.caseId),
          (v) => before - v === AMOUNT,
        );
        check(
          "B2 công nợ V2 giảm đúng số tiền",
          activeTotal(alloc) === AMOUNT && before - after === AMOUNT,
          `phân bổ=${activeTotal(alloc)} còn phải thu trước=${before} sau=${after}`,
        );
      });

      await step(
        "B3 drawer xem: tab Trừ công nợ có phân bổ",
        page,
        async () => {
          await page.keyboard.press("Escape");
          await searchList(page, voucher.voucherCode);
          await page
            .getByRole("tabpanel")
            .getByText(voucher.voucherCode, { exact: true })
            .first()
            .click();
          const drawer = page.getByTestId("garage-cashflow-drawer");
          await drawer.getByTestId("cashflow-voucher-info").waitFor();
          await page.getByRole("tab", { name: "Trừ công nợ" }).click();
          await drawer.getByTestId("cashflow-allocations").waitFor();
          const text = await drawer
            .getByTestId("cashflow-allocations")
            .innerText();
          await shot(page, "B3-allocations");
          check(
            "B3 drawer xem: tab Trừ công nợ có phân bổ",
            text.includes(caseRow.caseCode) || /1\.234/.test(text),
            text.replace(/\s+/g, " ").slice(0, 160),
          );
          await page.keyboard.press("Escape");
        },
      );

      // C. In phiếu.
      await step("C1 in phiếu từ menu dòng", page, async () => {
        await page.evaluate(() => {
          window.print = () => {};
        });
        await openRowMenu(page, voucher.voucherCode);
        await page.getByRole("menuitem", { name: "In phiếu" }).click();
        const frame = page.getByTestId("garage-cashflow-print-frame");
        await poll(
          () => frame.textContent(),
          (t) => (t ?? "").includes(voucher.voucherCode),
          8000,
        );
        const content = (await frame.textContent()) ?? "";
        check(
          "C1 in phiếu từ menu dòng",
          content.includes(voucher.voucherCode),
          `len=${content.length}`,
        );
        await page.keyboard.press("Escape");
      });

      // D. Hủy qua hộp xác nhận.
      await step("D1 hủy qua hộp xác nhận, công nợ trở lại", page, async () => {
        await openRowMenu(page, voucher.voucherCode);
        await page.getByRole("menuitem", { name: "Hủy phiếu" }).click();
        const dialog = page
          .getByRole("dialog")
          .filter({ hasText: "Hủy phiếu thu chi" });
        await dialog.waitFor();
        const warned = (await dialog.innerText()).includes("đảo lại");
        const cancelled = page.waitForResponse(
          (r) =>
            r.request().method() === "POST" &&
            r.url().includes(`${BASE}/${voucher.id}/cancel`),
        );
        await dialog
          .getByRole("button", { name: "Hủy phiếu", exact: true })
          .click();
        const res = await cancelled;
        const fresh = (await api("GET", `${BASE}/${voucher.id}`)).data;
        const alloc = (await api("GET", `${BASE}/${voucher.id}/allocations`))
          .data;
        const restored = await poll(
          () => caseReceivable(debt.caseId),
          (v) => v === before,
        );
        if (res.ok()) created.pop();
        check(
          "D1 hủy qua hộp xác nhận, công nợ trở lại",
          warned &&
            res.ok() &&
            fresh?.status === "CANCELLED" &&
            activeTotal(alloc) === 0 &&
            restored === before,
          `cảnh báo=${warned} ${res.status()} ${fresh?.status} còn trừ=${activeTotal(alloc)} trước=${before} sau=${restored}`,
        );
      });
    }
  }

  // E. Xuất Excel.
  await step("E1 xuất Excel", page, async () => {
    await page.keyboard.press("Escape");
    await page.getByTestId("garage-cashflow-export").click();
    const dialog = page
      .getByRole("dialog")
      .filter({ hasText: "Xuất Excel thu chi" });
    await dialog.waitFor();
    const started = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        r.url().includes(`${BASE}/export/excel/background`),
    );
    await dialog
      .getByRole("button", { name: "Xuất Excel", exact: true })
      .last()
      .click();
    const res = await started;
    const raw = await res.json().catch(() => ({}));
    const job = raw?.data ?? raw ?? {};
    const jobId = job.id ?? job.jobId;
    const done = await poll(
      async () =>
        (
          await api(
            "GET",
            `${BASE}/export/excel/background/history?page=1&pageSize=10`,
          )
        ).data,
      (d) =>
        (d?.items ?? []).some(
          (j) => (j.jobId ?? j.id) === jobId && /COMPLETED/i.test(j.status),
        ),
      30000,
    );
    const item = (done?.items ?? []).find((j) => (j.jobId ?? j.id) === jobId);
    await shot(page, "E1-export");
    check(
      "E1 xuất Excel",
      res.status() < 300 && item && /COMPLETED/i.test(item.status),
      `status=${res.status()} job=${item?.status ?? "?"}`,
    );
    await page.keyboard.press("Escape");
  });

  // F. Mobile 390x844.
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const m = await uiLogin(mobile);
  await step("F1 mobile: trang và drawer tạo", m, async () => {
    await m.goto(PAGE_URL, { waitUntil: "domcontentloaded" });
    await m.getByTestId("garage-cashflow-create").click();
    await m.getByTestId("garage-cashflow-drawer").waitFor();
    const saveVisible = await m
      .getByRole("button", { name: "Lưu phiếu", exact: true })
      .last()
      .isVisible();
    const overflow = await m.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    await shot(m, "F1-mobile-create");
    check(
      "F1 mobile: trang và drawer tạo",
      saveVisible && !overflow,
      `overflowX=${overflow}`,
    );
  });
  await mobile.close();
} finally {
  for (const id of created) await api("POST", `${BASE}/${id}/cancel`);
  check("Z dọn phiếu thử", true, `hủy thêm ${created.length}`);
  await browser.close();
}

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
process.exit(failed.length ? 1 : 0);
