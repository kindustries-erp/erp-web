// E2E Thu chi garage V2: phiếu thu cấn trừ nhiều phiếu DV (KINDU-3125, mục I1 của plan).
// I1a: tạo phiếu thu 2.000, thêm 2 phiếu DV → "Chia đều" = 1.000/1.000; "Theo tỷ trọng doanh thu" khớp
//      phương pháp phần dư lớn nhất và tổng = số tiền phiếu.
// I1b: sửa tay dòng 2 làm tổng vượt → báo đỏ, không gọi API.
// I1c: sửa tay 1.500/500 → lưu; GET :id có caseSplits đúng số đã sửa; công nợ V2 từng phiếu DV giảm đúng.
// I1d: V1 có 2 settlement (id = id dòng chia). I1e: drawer xem liệt kê 2 phiếu DV.
// I1f: hủy phiếu → công nợ V2 trở lại, settlement V1 bị gỡ.
// CÓ GHI DB: chỉ chạy trên DB dev/test. Phiếu thử được hủy (soft) ở `finally`.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin).
// Chạy: bun run e2e:garage-cashflow-splits
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { focusTableSearch } from "./v2-table-helpers.mjs";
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
if (!PASSWORD) throw new Error("Thiếu E2E_PASSWORD");
const SHOTS = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });

const BASE = "/api/v2/cashflow-garage/vouchers";
const LEDGER = "/api/v2/cashflow-garage/debts/ledger";
const TOTAL = 2000;
const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"} ${step}${detail ? ` - ${detail}` : ""}`,
  );
};
const shot = (page, name) =>
  page
    .screenshot({ path: `${SHOTS}garage-cashflow-splits-${name}.png` })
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
check("I0 đăng nhập API", Boolean(token));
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
const caseReceivable = async (caseId) =>
  (
    (
      await api(
        "GET",
        `${LEDGER}?direction=RECEIVABLE&caseId=${caseId}&pageSize=100`,
      )
    ).data?.items ?? []
  ).reduce((s, x) => s + Number(x.balanceAmount), 0);
const v1Settlements = async (caseId) =>
  (await api("GET", `/api/v1/greenway/cases/${caseId}/settlements`)).data ?? [];
const poll = async (fn, ok, ms = 15000) => {
  const end = Date.now() + ms;
  let value = await fn();
  while (!ok(value) && Date.now() < end) {
    await new Promise((r) => setTimeout(r, 700));
    value = await fn();
  }
  return value;
};
/** Chia theo doanh thu, phần dư lớn nhất (giống rule web). */
const byRevenue = (total, revenues) => {
  const sum = revenues.reduce((a, b) => a + b, 0);
  const exact = revenues.map((r) => (total * r) / sum);
  const out = exact.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  exact
    .map((x, i) => ({ i, f: x - Math.floor(x) }))
    .sort((a, b) => b.f - a.f || a.i - b.i)
    .forEach(({ i }) => left-- > 0 && (out[i] += 1));
  return out;
};

// Hai phiếu DV còn phải thu, có doanh thu, để thử chia.
const ledger = await api(
  "GET",
  `${LEDGER}?direction=RECEIVABLE&sort=-balanceAmount&pageSize=100`,
);
const caseIds = [
  ...new Set(
    (ledger.data?.items ?? [])
      .filter((d) => d.caseId && Number(d.balanceAmount) > TOTAL * 2)
      .map((d) => d.caseId),
  ),
];
const cases = [];
for (const id of caseIds) {
  const c = (await api("GET", `/api/v2/cases-garage/${id}`)).data;
  if (c?.caseCode && Number(c.totalAmountWithTax) > 0) cases.push(c);
  if (cases.length === 2) break;
}
check(
  "I0b có 2 phiếu DV còn phải thu, có doanh thu",
  cases.length === 2,
  cases.map((c) => c.caseCode).join(","),
);
if (cases.length < 2) process.exit(1);
const before = [
  await caseReceivable(cases[0].id),
  await caseReceivable(cases[1].id),
];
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
const amountInputs = () => drawer.getByRole("textbox", { name: "Số tiền cấn" });
const amounts = async () =>
  (await amountInputs().evaluateAll((els) => els.map((e) => e.value))).map(
    (v) => Number(v.replace(/\D/g, "")),
  );
const typeInto = async (locator, value) => {
  await locator.click();
  await page.keyboard.press("Control+A");
  await page.keyboard.press("Backspace");
  await page.keyboard.type(String(value));
};
const pickCase = async (index, code) => {
  await drawer.getByRole("button", { name: "Thêm phiếu DV" }).click();
  await drawer
    .getByTestId("garage-cashflow-case-picker")
    .nth(index)
    .getByRole("combobox")
    .click();
  await page
    .getByPlaceholder(/^Tìm số phiếu/)
    .last()
    .fill(code);
  await page
    .getByRole("option", { name: new RegExp(code) })
    .first()
    .click();
};
let voucher = null;

try {
  await page.goto(`${WEB}/cashflow-garage`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByTestId("garage-cashflow-create").click();
  await drawer.waitFor();
  await typeInto(drawer.getByPlaceholder("Nhập số tiền"), TOTAL);
  await drawer
    .getByPlaceholder("Lý do, chứng từ kèm theo")
    .fill("e2e garage-cashflow-splits");

  await step("I1a chia đều và theo tỷ trọng doanh thu", page, async () => {
    await pickCase(0, cases[0].caseCode);
    await pickCase(1, cases[1].caseCode);
    await drawer.getByRole("button", { name: "Chia đều" }).click();
    const even = await amounts();
    await drawer
      .getByRole("button", { name: "Theo tỷ trọng doanh thu" })
      .click();
    const rev = await amounts();
    const expected = byRevenue(
      TOTAL,
      cases.map((c) => Math.round(Number(c.totalAmountWithTax))),
    );
    await shot(page, "I1a-revenue");
    check(
      "I1a chia đều và theo tỷ trọng doanh thu",
      even.join() === "1000,1000" &&
        rev.join() === expected.join() &&
        rev[0] + rev[1] === TOTAL,
      `đều=${even} doanhThu=${rev} kỳVọng=${expected}`,
    );
  });

  await step("I1b tổng vượt số tiền phiếu thì không lưu", page, async () => {
    let posted = false;
    const onReq = (r) =>
      r.method() === "POST" &&
      new URL(r.url()).pathname === BASE &&
      (posted = true);
    page.on("request", onReq);
    await typeInto(amountInputs().nth(1), 1900);
    await typeInto(amountInputs().nth(0), 1000);
    await page
      .getByRole("button", { name: "Lưu phiếu", exact: true })
      .last()
      .click();
    const alert = await drawer
      .getByRole("alert")
      .filter({ hasText: "Tổng cấn trừ vượt số tiền phiếu" })
      .first()
      .isVisible();
    await page.waitForTimeout(800);
    page.off("request", onReq);
    await shot(page, "I1b-over");
    check(
      "I1b tổng vượt số tiền phiếu thì không lưu",
      alert && !posted,
      `báoĐỏ=${alert} gọiAPI=${posted}`,
    );
  });

  await step(
    "I1c sửa tay rồi lưu, công nợ V2 từng phiếu DV giảm đúng",
    page,
    async () => {
      await typeInto(amountInputs().nth(0), 1500);
      await typeInto(amountInputs().nth(1), 500);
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
      voucher = json?.data ?? json;
      if (voucher?.id) created.push(voucher.id);
      await closeVoucherBalances(page);
      const detail = (await api("GET", `${BASE}/${voucher.id}`)).data;
      const rows = (detail?.caseSplits ?? []).map(
        (s) => `${s.caseId}:${Number(s.amount)}`,
      );
      const after = [
        await poll(
          () => caseReceivable(cases[0].id),
          (v) => before[0] - v === 1500,
        ),
        await poll(
          () => caseReceivable(cases[1].id),
          (v) => before[1] - v === 500,
        ),
      ];
      check(
        "I1c sửa tay rồi lưu, công nợ V2 từng phiếu DV giảm đúng",
        res.ok() &&
          JSON.stringify(body.caseSplits) ===
            JSON.stringify([
              { caseId: cases[0].id, amount: 1500 },
              { caseId: cases[1].id, amount: 500 },
            ]) &&
          rows.join() === `${cases[0].id}:1500,${cases[1].id}:500` &&
          before[0] - after[0] === 1500 &&
          before[1] - after[1] === 500,
        `${res.status()} ${voucher?.voucherCode} giảm=${before[0] - after[0]}/${before[1] - after[1]}`,
      );
      voucher.splits = detail?.caseSplits ?? [];
    },
  );

  if (voucher?.id) {
    await step(
      "I1d V1 không có settlement của phiếu V2 (không mirror)",
      page,
      async () => {
        const ok = [];
        for (const s of voucher.splits) {
          const rows = await v1Settlements(s.caseId);
          ok.push(!rows.some((r) => r.id === s.id));
        }
        check(
          "I1d V1 không có settlement của phiếu V2 (không mirror)",
          ok.length === 2 && ok.every(Boolean),
          `khớp=${ok}`,
        );
      },
    );

    await step(
      "I1e drawer xem liệt kê phiếu DV kèm số tiền",
      page,
      async () => {
        await (await focusTableSearch(page)).fill(voucher.voucherCode);
        const row = page
          .locator("tbody tr", { hasText: voucher.voucherCode })
          .first();
        await row.waitFor();
        await row.hover();
        await row.getByRole("button", { name: "Thao tác khác" }).click();
        await page.getByText("Xem chi tiết", { exact: true }).last().click();
        const list = drawer.getByTestId("garage-cashflow-case-splits");
        await list.waitFor();
        const text = await list.innerText();
        await shot(page, "I1e-view");
        check(
          "I1e drawer xem liệt kê phiếu DV kèm số tiền",
          text.includes(cases[0].caseCode) && text.includes(cases[1].caseCode),
          text.replace(/\s+/g, " "),
        );
      },
    );

    await step(
      "I1f hủy phiếu: công nợ V2 trở lại, V1 gỡ settlement",
      page,
      async () => {
        const cancel = await api("POST", `${BASE}/${voucher.id}/cancel`);
        created.length = 0;
        const back = [
          await poll(
            () => caseReceivable(cases[0].id),
            (v) => v === before[0],
          ),
          await poll(
            () => caseReceivable(cases[1].id),
            (v) => v === before[1],
          ),
        ];
        let left = 0;
        for (const s of voucher.splits)
          left += (await v1Settlements(s.caseId)).filter(
            (r) => r.id === s.id,
          ).length;
        check(
          "I1f hủy phiếu: công nợ V2 trở lại, V1 gỡ settlement",
          cancel.status < 300 &&
            back[0] === before[0] &&
            back[1] === before[1] &&
            left === 0,
          `${cancel.status} còn=${back} trước=${before} v1Sót=${left}`,
        );
      },
    );
  }
} finally {
  for (const id of created) await api("POST", `${BASE}/${id}/cancel`);
  await browser.close();
}

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
process.exit(failed.length ? 1 : 0);
