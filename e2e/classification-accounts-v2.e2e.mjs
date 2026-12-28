// E2E phân loại V2 gắn tài khoản và chặn ghi sổ cũ.
// Có ghi DB (1 quy tắc dòng tiền, 1 bút toán chờ duyệt, phân loại của 1 hóa đơn) và tự dọn. Chỉ staging/dev.
// Chạy: E2E_TAO_EMAIL=ai-test-admin@example.com bun run e2e:classification-accounts-v2
import { randomUUID } from "node:crypto";
import {
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";

const JOURNAL = "/api/v2/journal-entries-finance";
const RULES = "/api/v2/posting-rules-finance";
const INVOICES = "/api/v2/invoices";
const OLD_JOURNAL = "/api/v1/accounting-core/journal-entries";
const NIL = "00000000-0000-4000-8000-000000000000";

requireEnv();
const { state, check } = makeChecker();
const call = apiCall(await apiLogin());

const oldTotal = async () => {
  const res = await call("GET", `${OLD_JOURNAL}?page=1&limit=1&pageSize=1`);
  return (
    res.body?.total ?? res.body?.pagination?.total ?? res.body?.meta?.total
  );
};
const oldBefore = await oldTotal();

// A. Cửa ghi sổ cũ
for (const [name, method, path] of [
  ["hóa đơn post", "POST", `/api/v1/erp-invoices/${NIL}/post`],
  [
    "hóa đơn auto-post",
    "POST",
    `/api/v1/erp-invoices/${NIL}/auto-post-standard`,
  ],
  [
    "sao kê post",
    "POST",
    `/api/v1/bank-transactions-core/transactions/${NIL}/post`,
  ],
  ["chi phí post", "POST", `/api/v1/operating-expenses/${NIL}/post`],
  ["sửa bút toán", "PATCH", `/api/v1/accounting-core/journal-entries/${NIL}`],
]) {
  const res = await call(method, path, {});
  check(`A ${name} trả 409`, res.status === 409, res.status);
}

// B. Chuẩn bị: 1 danh mục có quy tắc riêng khác mặc định, 1 hóa đơn mua chưa có bút toán
const coverage = (await call("GET", `${RULES}/coverage`)).body.data ?? [];
const categories = (
  await call("GET", "/api/v1/module-config/categories?moduleKey=INVOICE")
).body;
const rules = (await call("GET", `${RULES}?page=1&pageSize=500`)).body.items;
const inRules = rules.filter(
  (r) => r.scope === "INVOICE" && r.direction === "IN" && r.isActive,
);
const debit = (r) =>
  r?.lines.find((l) => l.side === "DEBIT" && l.accountSource === "FIXED");
const fallback = inRules.find((r) => r.classificationCode === "*");
const own = inRules.find(
  (r) =>
    r.classificationCode !== "*" &&
    debit(r) &&
    debit(r).accountId !== debit(fallback)?.accountId &&
    categories.some((c) => c.code === r.classificationCode && c.isActive),
);
check("B1 có danh mục với tài khoản riêng", Boolean(own));
const category = categories.find((c) => c.code === own?.classificationCode);
const expenseCode = debit(own)?.accountCode;

// Đọc hết các trang: chỉ lấy trang đầu thì chọn nhầm hóa đơn đã có bút toán
const entries = async () => {
  const all = [];
  for (let page = 1; page; ) {
    const { body } = await call("GET", `${JOURNAL}?page=${page}&pageSize=200`);
    all.push(...(body.items ?? []));
    page = body.pagination?.next ?? 0;
  }
  return all;
};
const used = new Set((await entries()).map((e) => e.sourceId));
// Hóa đơn mới nhất thường đã có bút toán, nên lần theo từng trang tới khi gặp hóa đơn chưa có
let invoice;
for (let page = 1; page && !invoice; ) {
  const { body } = await call(
    "GET",
    `${INVOICES}?page=${page}&pageSize=200&direction=IN`,
  );
  invoice = (body.items ?? []).find(
    (i) => i.direction === "IN" && Number(i.totalAmount) > 0 && !used.has(i.id),
  );
  page = body.pagination?.next ?? 0;
}
check("B2 có hóa đơn mua chưa có bút toán", Boolean(invoice));
if (!own || !invoice) process.exit(1);
const originalCategory = invoice.categoryId ?? null;

const setCategory = (categoryId) =>
  call("PATCH", `${INVOICES}/bulk-set-category`, {
    ids: [invoice.id],
    categoryId,
  });
const entryOf = async () => {
  const found = (await entries()).find((e) => e.sourceId === invoice.id);
  if (!found) return null;
  return (await call("GET", `${JOURNAL}/${found.id}`)).body.data;
};
const codes = (entry) =>
  (entry?.lines ?? [])
    .map((l) => l.accountCode ?? l.account?.accountCode)
    .sort()
    .join(",");

let ruleId = null;
let entryId = null;
let browser = null;
try {
  await setCategory(null);
  await call(
    "POST",
    "/api/v2/posting-flow-finance/sync",
    {
      scope: "INVOICE",
      dateFrom: "2000-01-01",
      dateTo: "2099-12-31",
      ids: [invoice.id],
    },
    { "Idempotency-Key": randomUUID() },
  );
  const byDefault = await entryOf();
  entryId = byDefault?.id ?? null;
  check(
    "B3 có bút toán chờ duyệt theo quy tắc mặc định",
    byDefault?.status === "PENDING",
  );

  // C. Giao diện: tab chưa cấu hình mở drawer điền sẵn, trang hóa đơn hiện tài khoản
  const opened = await openBrowser();
  browser = opened.browser;
  const { page } = opened;
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));

  const item = coverage[0];
  if (item) {
    await page.goto(`${WEB}/posting-rules-finance?tab=missing`, {
      waitUntil: "domcontentloaded",
    });
    const row = page.locator("table tbody tr:visible").first();
    await row.waitFor({ timeout: 30000 });
    await page.screenshot({ path: SHOTS + "ca-missing.png" });
    await row.hover();
    await row
      .getByRole("button", { name: /Xem chi tiết|Chi tiết/ })
      .first()
      .click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: SHOTS + "ca-prefill.png" });
    check(
      "C1 bấm phân loại chưa cấu hình mở drawer điền sẵn",
      (await page.getByRole("dialog").count()) > 0,
    );

    // Tạo quy tắc cho đúng khóa đó thì khóa rời danh sách chưa cấu hình
    const accounts = (
      await call("GET", "/api/v2/chart-of-accounts-management/options")
    ).body.items;
    const moneySide = item.direction === "IN" ? "DEBIT" : "CREDIT";
    // Quy tắc không nhận tài khoản tổng hợp, nên lấy tài khoản 642 chi tiết nhất
    const other = accounts.find(
      (a) =>
        a.accountCode.startsWith("642") &&
        !accounts.some(
          (b) =>
            b.accountCode !== a.accountCode &&
            b.accountCode.startsWith(a.accountCode),
        ),
    );
    const createdRule = await call("POST", RULES, {
      scope: item.scope,
      direction: item.direction,
      classificationCode: item.classificationCode,
      note: "E2E classification-accounts-v2",
      lines: ["DEBIT", "CREDIT"].map((side) => ({
        side,
        accountSource: side === moneySide ? "MONEY" : "FIXED",
        accountId: side === moneySide ? null : other.id,
        amountBase: "TOTAL",
      })),
    });
    ruleId = createdRule.body?.data?.id ?? null;
    const left = (await call("GET", `${RULES}/coverage`)).body.data;
    check(
      "C2 tạo quy tắc thì phân loại rời danh sách chưa cấu hình",
      Boolean(ruleId) && left.length === coverage.length - 1,
      `${createdRule.status} ${coverage.length} -> ${left.length}`,
    );
  }

  await setCategory(category.id);
  const changed = await entryOf();
  check(
    "D2 đổi phân loại thì bút toán chờ duyệt đổi tài khoản, không tạo mới",
    changed?.id === entryId &&
      changed?.status === "PENDING" &&
      codes(changed).includes(expenseCode),
    `${codes(byDefault)} -> ${codes(changed)}`,
  );

  await page.goto(
    `${WEB}/invoices-finance?tab=in&in.q=${encodeURIComponent(invoice.invoiceNo)}`,
    { waitUntil: "domcontentloaded" },
  );
  await page
    .locator("table tbody tr:visible")
    .first()
    .waitFor({ timeout: 30000 });
  // Cột Phân loại chỉ hiện sẵn ở chế độ Kiểm toán / Đối soát
  await page
    .locator('button[aria-haspopup="dialog"][aria-label*="hế độ xem"]')
    .first()
    .click();
  await page.getByRole("option", { name: /Kiểm toán/ }).click();
  await page
    .locator("table thead th", { hasText: "Phân loại" })
    .waitFor({ timeout: 20000 });
  await page.screenshot({ path: SHOTS + "ca-invoices.png" });
  const invoiceRow = page
    .locator("table tbody tr:visible")
    .filter({ hasText: category.name })
    .filter({ hasText: invoice.invoiceNo })
    .first();
  await invoiceRow.waitFor({ timeout: 20000 }).catch(() => {});
  check("D3 bảng hóa đơn hiện phân loại", (await invoiceRow.count()) > 0);
  await invoiceRow.hover();
  await invoiceRow
    .getByRole("button", { name: /Xem chi tiết|Chi tiết/ })
    .first()
    .click();
  // Hóa đơn đã có bút toán chờ duyệt: tab Hạch toán hiện bút toán thật, không hiện tài khoản dự kiến
  await page
    .getByRole("dialog")
    .getByRole("tab", { name: "Hạch toán", exact: true })
    .click();
  const box = page
    .getByRole("dialog")
    .getByRole("table", { name: "Bút toán hạch toán" });
  await box.waitFor({ timeout: 15000 });
  await page.screenshot({ path: SHOTS + "ca-invoice-drawer.png" });
  const text = await box.innerText();
  check(
    "D4 tab Hạch toán hiện bút toán theo phân loại đang chọn, không lặp tài khoản dự kiến",
    text.includes(expenseCode) &&
      (await page.getByTestId("classification-accounts").count()) === 0,
    text.replace(/\n/g, " | "),
  );

  await setCategory(null);
  check(
    "D5 bỏ phân loại thì về tài khoản mặc định",
    codes(await entryOf()) === codes(byDefault),
  );
  check("E1 không có lỗi JavaScript", errors.length === 0, errors.join("; "));
} catch (e) {
  state.failed++;
  console.log("FAIL  lỗi kịch bản —", e.message);
  await browser
    ?.contexts()[0]
    ?.pages()[0]
    ?.screenshot({ path: SHOTS + "ca-error.png" });
} finally {
  await setCategory(originalCategory);
  if (entryId) await call("DELETE", `${JOURNAL}/${entryId}`);
  if (ruleId) await call("DELETE", `${RULES}/${ruleId}`);
  await browser?.close();
}
const oldAfter = await oldTotal();
check(
  "F1 sổ cũ không đổi số bút toán",
  oldBefore !== undefined && oldAfter === oldBefore,
  `${oldBefore} -> ${oldAfter}`,
);
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
