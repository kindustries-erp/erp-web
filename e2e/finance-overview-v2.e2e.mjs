// E2E tab Tổng quan hóa đơn và dòng tiền V2, tab Theo đối tượng (plan finance-overview-v2). CHỈ ĐỌC.
// H: hóa đơn. D: dòng tiền. P: đối tượng và drawer. M: điện thoại 390x844. T: nền tối.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_API_URL, E2E_WEB_URL,
// E2E_PERIOD (yyyy-MM, mặc định tháng gần nhất có giao dịch dòng tiền).
// Chạy: bun run e2e:finance-overview-v2. Ảnh: e2e/.artifacts/finance-overview-v2/
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

const API = resolveApiUrl();
const WEB = resolveWebUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
if (!PASSWORD) {
  console.error("Thiếu E2E_PASSWORD.");
  process.exit(2);
}
const SHOTS = new URL("./.artifacts/finance-overview-v2/", import.meta.url)
  .pathname;
mkdirSync(SHOTS, { recursive: true });
const CASH = "/api/v2/cashflow-vouchers-management";

let failed = 0;
const check = (name, pass, detail = "") => {
  if (!pass) failed += 1;
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${name}${pass ? "" : ` :: ${String(detail).slice(0, 300)}`}`,
  );
};
const step = async (name, page, fn) => {
  try {
    await fn();
  } catch (err) {
    await page
      .screenshot({ path: `${SHOTS}loi-${name.slice(0, 2)}.png` })
      .catch(() => {});
    check(name, false, err instanceof Error ? err.message : err);
  }
};

const login = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const token = (await login.json()).data?.accessToken;
if (!token) {
  console.error(`Đăng nhập API lỗi ${login.status}`);
  process.exit(1);
}
const get = async (path) => {
  const res = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await res.json();
  return body.data ?? body;
};
const monthRange = (m) => {
  const last = new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate();
  return [`${m}-01`, `${m}-${last}`];
};
const today = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Ho_Chi_Minh",
}).format(new Date());
const probe = await get(
  `${CASH}/overview?date_from=${today.slice(0, 7)}-01&date_to=${today}`,
);
const PERIOD =
  process.env.E2E_PERIOD ??
  probe.months.filter((m) => m.cashIn || m.cashOut).at(-1)?.month ??
  today.slice(0, 7);
const [FROM, END] = monthRange(PERIOD);
const TO = END > today && FROM <= today ? today : END;
const span = `date_from=${FROM}&date_to=${TO}`;
const cash = await get(`${CASH}/overview?${span}`);
const invoice = await get(`/api/v2/invoices/overview?${span}`);
console.log(`[info] kỳ ${FROM}..${TO}`);

const million = (v) =>
  Math.round(v / 1e6)
    .toLocaleString("vi-VN")
    .replace("-", "−");
const browser = await chromium.launch({
  executablePath: process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome",
  args: ["--no-sandbox"],
});
const uiLogin = async (options) => {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForFunction(
    () => !document.querySelector("input[type=password]"),
  );
  return page;
};
const open = (page, path) =>
  page.goto(`${WEB}${path}`, { waitUntil: "domcontentloaded" });
const param = (page, name) => new URL(page.url()).searchParams.get(name);
const charts = (page) => page.locator("canvas:visible");
const ready = async (page, count) => {
  await charts(page)
    .nth(count - 1)
    .waitFor();
  await page.waitForTimeout(900);
};
/** Bấm giữa cột của tháng áp chót (vị trí 11 trên 12). */
const clickMonth = async (page, index, ratio) => {
  const canvas = charts(page).nth(index);
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  await canvas.click({
    position: { x: box.width * ratio, y: box.height * 0.8 },
  });
};
const overflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const shot = (page, name) => page.screenshot({ path: `${SHOTS}${name}.png` });
/** Vùng cuộn nằm trong tab: cuộn từng đoạn rồi chụp. */
const shotDown = async (page, name) => {
  await page.locator("canvas:visible").last().hover();
  await page.mouse.wheel(0, 3000);
  await page.waitForTimeout(400);
  await shot(page, name);
};
const visibleText = (page, text) =>
  page.getByText(text, { exact: true }).locator("visible=true").first();

const desktop = async () => {
  const page = await uiLogin({ viewport: { width: 1440, height: 900 } });

  await step("H1 tổng quan hóa đơn khớp API", page, async () => {
    await open(page, `/invoices-v2?tab=overview&period=${PERIOD}`);
    await ready(page, 2);
    await shot(page, "h1-hoa-don");
    const { out, in: buy } = invoice.totals;
    for (const [label, value] of [
      ["bán ra", out.preVat],
      ["mua vào", buy.preVat],
      ["VAT phải nộp", out.vat - buy.vat],
    ]) {
      check(
        `H1 thẻ ${label}`,
        (await visibleText(page, million(value)).count()) > 0,
        million(value),
      );
    }
    await shotDown(page, "h1-hoa-don-duoi");
  });
  await step("H2 bấm khách hàng ra bảng đã lọc", page, async () => {
    const first = invoice.customers.items[0];
    if (!first) return console.log("SKIP  H2 kỳ này không có khách hàng");
    const name = first.name ?? first.taxCode;
    const list = page.waitForResponse(
      (r) => /\/api\/v2\/invoices\?/.test(r.url()) && r.ok(),
    );
    await page.locator("button:visible", { hasText: name }).first().click();
    const body = await (await list).json();
    check("H2 sang tab Bán ra", param(page, "tab") === "out", page.url());
    const total = (body.data ?? body).pagination?.total;
    check(
      "H2 số hóa đơn trong bảng bằng số của khách trên tổng quan",
      total === first.count,
      `bảng=${total} tổng quan=${first.count}`,
    );
  });
  await step("H3 bấm cột tháng ra bảng của tháng", page, async () => {
    await open(page, `/invoices-v2?tab=overview&period=${PERIOD}`);
    await ready(page, 2);
    await clickMonth(page, 0, 0.93);
    await page.waitForFunction(() => /tab=(in|out)/.test(location.search));
    const tab = param(page, "tab");
    const range = param(page, `${tab}.dr`) ?? "";
    check(
      "H3 mở bảng với Kỳ của tháng đã bấm",
      /^periodDate:\d{4}-\d\d-01,\d{4}-\d\d-(2[89]|3[01])$/.test(range),
      page.url(),
    );
  });

  await step("D1 mở trang vào Tổng quan, số khớp API", page, async () => {
    await open(page, `/cashflow-management?period=${PERIOD}`);
    await ready(page, 2);
    await shot(page, "d1-dong-tien");
    for (const [label, value] of [
      ["số dư cuối kỳ", cash.closingBalance],
      ["tiền vào", cash.totals.cashIn],
      ["tiền ra", cash.totals.cashOut],
    ]) {
      check(
        `D1 thẻ ${label}`,
        (await visibleText(page, million(value)).count()) > 0,
        million(value),
      );
    }
    await shotDown(page, "d1-dong-tien-duoi");
  });
  await step("D2 lọc chưa phân loại", page, async () => {
    if (!cash.unclassifiedCount)
      return console.log("SKIP  D2 đã phân loại hết");
    const wait = page.waitForResponse(
      (r) => r.url().includes(`${CASH}?`) && r.ok(),
    );
    await page.getByRole("button", { name: /Lọc ở sao kê ngân hàng/ }).click();
    const body = await (await wait).json();
    const items = (body.data ?? body).items;
    check(
      "D2 mọi dòng đều chưa có mục đích",
      items.length > 0 && items.every((i) => !i.cashflowPurpose),
      `${items.length} dòng`,
    );
    await shot(page, "d2-chua-phan-loai");
  });
  await step("D3 bấm tháng và tài khoản", page, async () => {
    await open(page, `/cashflow-management?period=${PERIOD}`);
    await ready(page, 2);
    await clickMonth(page, 0, 0.93);
    await page.waitForFunction(() => location.search.includes("tab=bank"));
    check(
      "D3 mở bảng với Kỳ của tháng đã bấm",
      /^periodDate:\d{4}-\d\d-01,/.test(param(page, "bank.dr") ?? ""),
      page.url(),
    );
    const account = cash.accounts.find((a) => a.balance !== 0);
    if (!account) return;
    await open(page, `/cashflow-management?period=${PERIOD}`);
    await ready(page, 2);
    await page
      .locator("button:visible", { hasText: account.name })
      .filter({ hasText: account.accountNumber ?? "" })
      .first()
      .click();
    const name = account.sourceType === "BANK" ? "bankAccount" : "cashBook";
    check(
      "D3 bấm tài khoản lọc đúng tài khoản",
      param(page, name) === account.id,
      page.url(),
    );
  });
  await step("D4 link cũ có tài khoản vẫn mở bảng", page, async () => {
    const account = cash.accounts.find((a) => a.sourceType === "BANK");
    if (!account) return;
    await open(page, `/cashflow-management?bankAccount=${account.id}`);
    const tab = page.getByRole("tab", { name: /Sao kê ngân hàng/ });
    await tab.waitFor();
    check(
      "D4 link cũ có tài khoản vẫn mở bảng",
      (await tab.getAttribute("aria-selected")) === "true",
    );
  });

  await step("P1 theo đối tượng khớp tổng quan", page, async () => {
    const wait = page.waitForResponse((r) => r.url().includes("/partners?"));
    await open(page, `/cashflow-management?tab=partners&period=${PERIOD}`);
    const body = await (await wait).json();
    const { summary, items } = body.data ?? body;
    check(
      "P1 tổng của tab bằng Tổng quan",
      Math.abs(summary.cashIn - cash.totals.cashIn) < 1 &&
        Math.abs(summary.cashOut - cash.totals.cashOut) < 1,
      JSON.stringify(summary),
    );
    const row = items.find((i) => i.name) ?? items[0];
    await page.getByText(row.name).locator("visible=true").first().waitFor();
    await page.waitForTimeout(500);
    await shot(page, "p1-doi-tuong");
    const vouchers = page.waitForResponse(
      (r) => r.url().includes("partnerKey=") && !r.url().includes("/partners/"),
    );
    await page.getByText(row.name).locator("visible=true").first().click();
    const list = await (await vouchers).json();
    const detail = list.data ?? list;
    check(
      "P2 số giao dịch và chênh lệch trong drawer bằng dòng đã bấm",
      detail.pagination.total === row.count &&
        Math.abs(detail.summaries.signedAmount.total - row.net) < 1,
      `${detail.pagination.total}/${row.count} ${detail.summaries?.signedAmount?.total}/${row.net}`,
    );
    const drawer = page.getByRole("dialog").last();
    await drawer.locator("canvas").waitFor();
    await page.waitForTimeout(900);
    await shot(page, "p2-drawer");
    await drawer.locator("tbody tr").first().scrollIntoViewIfNeeded();
    await shot(page, "p2-drawer-duoi");
    await drawer.locator("tbody tr").first().click();
    await page.waitForFunction(() => location.search.includes("open="));
    await page.waitForTimeout(1200);
    await shot(page, "p3-chi-tiet");
    const id = param(page, "open");
    check(
      "P3 bấm giao dịch mở chi tiết",
      detail.items.some((i) => i.id === id),
      id,
    );
  });
  await step("P4 lọc Chưa gắn", page, async () => {
    await open(page, `/cashflow-management?tab=partners&period=${PERIOD}`);
    const wait = page.waitForResponse((r) => r.url().includes("flow=UNLINKED"));
    await page.getByRole("tab", { name: "Chưa gắn" }).click();
    const body = await (await wait).json();
    const { items } = body.data ?? body;
    check(
      "P4 chỉ còn đối tượng chưa gắn danh mục",
      items.every((i) => i.partnerId === null),
    );
  });

  check("Z1 không có lỗi JS trên desktop", !page.errors.length, page.errors[0]);
};

/** Theme mặc định theo hệ điều hành, nên chỉ cần trình duyệt nền tối; không đổi cài đặt tài khoản. */
const dark = async () => {
  const page = await uiLogin({
    viewport: { width: 1440, height: 900 },
    colorScheme: "dark",
  });
  for (const [name, path] of [
    ["t1-hoa-don-toi", `/invoices-v2?tab=overview&period=${PERIOD}`],
    ["t2-dong-tien-toi", `/cashflow-management?period=${PERIOD}`],
  ]) {
    await step(name, page, async () => {
      await open(page, path);
      await ready(page, 2);
      const on = await page.evaluate(() =>
        document.documentElement.classList.contains("dark"),
      );
      check(`${name} hiện ở nền tối`, on);
      await shot(page, name);
      await shotDown(page, `${name}-duoi`);
    });
  }
};

const phone = async () => {
  const page = await uiLogin({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  for (const [name, path, count] of [
    ["m1-hoa-don", `/invoices-v2?tab=overview&period=${PERIOD}`, 2],
    ["m2-dong-tien", `/cashflow-management?period=${PERIOD}`, 2],
    ["m3-doi-tuong", `/cashflow-management?tab=partners&period=${PERIOD}`, 0],
  ]) {
    await step(`${name} không tràn ngang`, page, async () => {
      await open(page, path);
      if (count) await ready(page, count);
      else {
        await page.getByPlaceholder("Tìm đối tượng").waitFor();
        await page.waitForTimeout(1200);
        const card = page.locator("li:visible", { hasText: /gắn danh mục/ });
        const box = await card
          .first()
          .boundingBox()
          .catch(() => null);
        check("m3 có thẻ đối tượng", (box?.height ?? 0) > 40, box?.height);
      }
      await page.waitForTimeout(800);
      await shot(page, name);
      const extra = await overflow(page);
      check(`${name} không tràn ngang`, extra <= 1, `${extra}px`);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('[role="tabpanel"] button')]
          .filter(
            (b) => b.offsetParent && b.getBoundingClientRect().height < 43,
          )
          .map((b) => `${b.innerText || b.ariaLabel}:${b.offsetHeight}`),
      );
      check(
        `${name} nút trong tab cao từ 44px`,
        !small.length,
        small.join(", "),
      );
      await page.mouse.move(195, 600);
      await page.mouse.wheel(0, 3000);
      await page.waitForTimeout(500);
      await shot(page, `${name}-duoi`);
    });
  }
  await step("M4 drawer đối tượng trên điện thoại", page, async () => {
    await open(page, `/cashflow-management?tab=partners&period=${PERIOD}`);
    await page
      .locator("li:visible", { hasText: /gắn danh mục/ })
      .first()
      .locator("button")
      .first()
      .click();
    const drawer = page.getByRole("dialog").last();
    await drawer.locator("canvas").waitFor();
    await page.waitForTimeout(1200);
    await shot(page, "m4-drawer");
    const extra = await overflow(page);
    check("M4 drawer không tràn ngang", extra <= 1, `${extra}px`);
    await drawer.getByText(/^Giao dịch \d/).scrollIntoViewIfNeeded();
    await page.mouse.move(195, 600);
    await page.mouse.wheel(0, 700);
    await page.waitForTimeout(500);
    await shot(page, "m4-drawer-duoi");
  });
  check(
    "Z2 không có lỗi JS trên điện thoại",
    !page.errors.length,
    page.errors[0],
  );
};

try {
  await Promise.all([desktop(), phone(), dark()]);
} finally {
  await browser.close();
}
console.log(failed ? `KẾT QUẢ: ${failed} FAIL` : "KẾT QUẢ: tất cả PASS");
process.exit(failed ? 1 : 0);
