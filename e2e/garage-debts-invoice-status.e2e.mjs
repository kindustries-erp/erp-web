// E2E tình trạng hóa đơn trên công nợ garage và tab Đối chiếu sổ cái (KINDU-6679). CÓ GHI DB (chỉ dev/demo): tự tạo
// một phiếu xe bảo hiểm và một hóa đơn thử, cấn rồi gỡ; cuối lượt xóa hóa đơn, phiếu, khách.
// Trả về e2e/.artifacts/garage-debts-invoice-status/index.html (lời: garage-debts-invoice-status.flows.mjs).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH.
import {
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import { FLOWS } from "./garage-debts-invoice-status.flows.mjs";
import { openSettlementFixture } from "./garage-settlement-fixture.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "garage-debts-invoice-status",
  title: "Công nợ garage kèm tình trạng hóa đơn",
  web: WEB,
  flows: FLOWS,
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const admin = "ai-test-admin@example.com";
const fixture = await openSettlementFixture(
  "garage-debts-invoice-status",
  admin,
);
const { send, createInvoice } = fixture;
const check = (label, ok, detail) => flow.check("A", label, ok, detail);
const DEBTS = "/api/v2/cashflow-garage/debts";
const LEDGER = "/api/v2/invoice-debts-finance";
const INVOICED = 3_000_000;
const digits = (text) => Number(text.replace(/\D/g, "") || 0);

const list = (groupBy, extra = "") =>
  send(
    "GET",
    `${DEBTS}/customers?groupBy=${groupBy}&scope=all&pageSize=200&summary_keys=balanceAmount,invoiceMissing${extra}`,
  );
const totals = async () =>
  Promise.all(
    ["vehicle", "customer", "party", "month"].map(async (g) => {
      const { summaries: s } = await list(g);
      return `${s.balanceAmount.total}|${s.invoiceMissing.total}`;
    }),
  );
const invoiceCell = (row, label) =>
  row
    .locator("td")
    .filter({ has: row.page().getByText(label, { exact: true }) });
const same = (values) => new Set(values).size === 1;

let session;
let page;
const errors = [];
try {
  const record = await fixture.createCase();
  const plate = record.licensePlate;
  const rowOf = async (extra = "") =>
    (await list("vehicle", `&search=${plate}${extra}`)).items[0];
  const before = await rowOf();
  const totalsBefore = await totals();
  check(
    "Phiếu mới có xuất hóa đơn: chưa có, thiếu đúng số phải thu",
    before.invoiceStatus === "NONE" &&
      before.invoiceMissing === before.totalAmount,
    `${before.invoiceMissing}`,
  );
  check(
    "Bốn cách xem cùng tổng còn nợ và cùng tổng thiếu hóa đơn",
    same(totalsBefore),
    totalsBefore.join(" / "),
  );

  session = await openBrowser({ email: admin });
  page = await newSharpPage(session.browser, session.page);
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => errors.push(e.message));
  const open = async (query) => {
    await page.goto(`${WEB}/cashflow-garage?${query}`, {
      waitUntil: "domcontentloaded",
    });
    await page.addStyleTag({
      content: `[role=tablist] .tabular-nums, main tfoot, [data-testid="invoice-debts-panel"] tbody td
        { filter: blur(7px) !important; }`,
    });
  };
  const panel = page.getByRole("tabpanel");
  const row = panel.locator("tbody tr").filter({ hasText: plate }).first();
  const header = panel.locator("th").filter({ hasText: "Hóa đơn" }).first();

  await open(`tab=receivable&receivable.q=${plate}`);
  await row.waitFor();
  check(
    "Tiêu đề trang và menu là Thu chi & công nợ",
    (await page
      .getByRole("heading", { name: "Thu chi & công nợ" })
      .isVisible()) && (await page.getByText("Kế toán Garage").count()) === 0,
  );
  check(
    "Dòng xe ghi Chưa có hóa đơn",
    await row.getByText("Chưa có", { exact: true }).isVisible(),
  );
  await invoiceCell(row, "Chưa có").scrollIntoViewIfNeeded();
  await flow.shot(
    page,
    "A",
    "none",
    [[null, "Mở Thu chi & công nợ, tab Công nợ phải thu, nhìn cột Hóa đơn"]],
    { show: [header, invoiceCell(row, "Chưa có")] },
  );

  // Cấn một phần hóa đơn vào khoản bảo hiểm (trên màn hình làm ở tab Tài chính của phiếu).
  const { lines } = await send(
    "GET",
    `/api/v2/debt-invoices-garage/cases/${record.id}`,
  );
  const insurer = lines.find((l) => l.partyType === "INSURER");
  const invoice = await createInvoice(INVOICED, "Công ty Bảo hiểm thử");
  await send("POST", "/api/v2/debt-invoices-garage/allocations", {
    lines: [
      { invoiceId: invoice.id, debtId: insurer.debtId, amount: INVOICED },
    ],
  });
  const after = await rowOf();
  const totalsAfter = await totals();
  check(
    "Cấn hóa đơn 3 triệu: chuyển sang Thiếu, số thiếu giảm đúng 3 triệu",
    after.invoiceStatus === "PARTIAL" &&
      after.invoicedAmount === INVOICED &&
      after.invoiceMissing === before.invoiceMissing - INVOICED,
    `${after.invoiceMissing}`,
  );
  check(
    "Cấn hóa đơn không làm đổi số còn phải thu",
    after.balanceAmount === before.balanceAmount &&
      same(totalsAfter) &&
      totalsAfter[0].split("|")[0] === totalsBefore[0].split("|")[0],
  );

  await open("tab=receivable");
  await panel.locator("tbody tr").nth(1).waitFor();
  const filterBtn = header.getByRole("button").last();
  await filterBtn.click();
  const popup = page.locator("[data-radix-popper-content-wrapper]").last();
  const option = popup.getByText("Thiếu", { exact: true });
  await option.waitFor();
  const names = await popup.innerText();
  check(
    "Bộ lọc đủ sáu tình trạng",
    [
      "Chưa có",
      "Đã gắn, chưa cấn",
      "Thiếu",
      "Đủ",
      "Không cần hóa đơn",
      "Cần kiểm tra",
    ].every((x) => names.includes(x)),
  );
  // Bảng phía sau là dữ liệu thật: làm mờ trừ dòng thử.
  const blur = await page.addStyleTag({
    content: "main tbody td { filter: blur(7px) !important; }",
  });
  await flow.shot(page, "A", "filter", [
    [filterBtn, "Bấm nút lọc ở cột Hóa đơn"],
    [option, "Chọn Thiếu rồi áp dụng"],
  ]);
  await blur.evaluate((style) => style.remove());
  const filtered = page.waitForResponse(
    (r) =>
      r.url().includes(`${DEBTS}/customers?`) &&
      decodeURIComponent(r.url()).includes('"invoiceStatus":["PARTIAL"]'),
  );
  await option.click();
  const apply = popup.getByRole("button", { name: /Áp dụng|Lọc|Xong/ });
  if (await apply.count()) await apply.last().click();
  check("Lọc trên màn hình gửi đúng tình trạng", (await filtered).ok());
  const partial = await list(
    "vehicle",
    `&column_filters=${encodeURIComponent('{"invoiceStatus":["PARTIAL"]}')}`,
  );
  check(
    "Lọc Thiếu chỉ ra xe thiếu, có xe thử",
    partial.items.every((i) => i.invoiceStatus === "PARTIAL") &&
      partial.items.some((i) => i.groupLabel.includes(plate)),
    `${partial.items.length} xe`,
  );

  await open(`tab=receivable&receivable.q=${plate}`);
  await row.waitFor();
  const cell = row.getByText(plate).first();
  await cell.click();
  const drawer = page.getByTestId("debt-group-tab-RECEIVABLE");
  const caseRow = drawer
    .locator("tbody tr")
    .filter({ hasText: record.caseCode });
  await caseRow.first().waitFor();
  check(
    "Phiếu trong xe ghi Thiếu và đúng số còn thiếu",
    (await caseRow.first().getByText("Thiếu", { exact: true }).isVisible()) &&
      (await caseRow.first().locator("td").allInnerTexts()).some(
        (x) => digits(x.split("\n")[0]) === after.invoiceMissing,
      ),
  );
  await invoiceCell(caseRow.first(), "Thiếu").scrollIntoViewIfNeeded();
  await flow.shot(
    page,
    "A",
    "cases",
    [[null, "Bấm biển số để mở xe, xem cột Hóa đơn của từng phiếu"]],
    { show: [invoiceCell(caseRow.first(), "Thiếu")] },
  );

  // Tab sổ cái: khóa chi nhánh Garage, khớp trang riêng cũ.
  const ledgerReq = page.waitForRequest((r) => r.url().includes(`${LEDGER}?`));
  await open("tab=ledger");
  const embedded = await ledgerReq;
  const ledgerRes = await (await embedded.response()).json();
  await page.getByTestId("invoice-debts-panel").waitFor();
  const oldReq = async () => {
    const other = await page.context().newPage();
    const wait = other.waitForRequest((r) => r.url().includes(`${LEDGER}?`));
    await other.goto(`${WEB}/invoice-debts-finance?branch=PQ01`, {
      waitUntil: "domcontentloaded",
    });
    const req = await wait;
    const body = await (await req.response()).json();
    await other.close();
    return { branch: req.headers()["x-erp-branch-id"], body };
  };
  const old = await oldReq();
  const sums = (body) => {
    const s = (body.data?.summaries ?? body.summaries) || {};
    return JSON.stringify(
      Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v?.total])),
    );
  };
  check(
    "Tab Đối chiếu sổ cái khóa chi nhánh Garage, số khớp trang riêng cũ",
    Boolean(old.branch) &&
      embedded.headers()["x-erp-branch-id"] === old.branch &&
      embedded.headers()["x-erp-branch-strict"] === "1" &&
      sums(ledgerRes) === sums(old.body),
  );
  const ledgerTab = page.getByRole("tab", { name: /Đối chiếu sổ cái/ });
  await flow.shot(page, "A", "ledger", [
    [ledgerTab, "Bấm tab Đối chiếu sổ cái"],
    [
      page.getByRole("tab", { name: "Phải trả", exact: true }),
      "Chuyển giữa Phải thu, Phải trả, Chờ hóa đơn",
    ],
  ]);
  const pending = page.waitForResponse((r) =>
    r.url().includes(`${LEDGER}/pending-invoices`),
  );
  await page.getByRole("tab", { name: "Chờ hóa đơn", exact: true }).click();
  check("Phần Chờ hóa đơn tải được", (await pending).ok());
  check(
    "Menu Garage không còn mục Công nợ riêng",
    (await page
      .locator('a[href*="invoice-debts-finance?branch=garage"]')
      .count()) === 0,
  );

  // Bớt quyền hóa đơn trong trình duyệt: cột và tab sổ cái biến mất, công nợ vẫn xem được.
  await page.route("**/auth-sessions/profile*", async (route) => {
    const res = await route.fetch();
    const strip = (v) =>
      Array.isArray(v)
        ? v
            .filter(
              (x) =>
                !["invoices", "invoice_debts", "*"].includes(
                  x?.collection ?? x?.resource,
                ),
            )
            .map(strip)
        : v && typeof v === "object"
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, strip(x)]))
          : v;
    await route.fulfill({ response: res, json: strip(await res.json()) });
  });
  await open(`tab=receivable&receivable.q=${plate}`);
  await row.waitFor();
  await page.waitForTimeout(1500);
  check(
    "Không có quyền hóa đơn: vẫn thấy công nợ, không có cột Hóa đơn và tab sổ cái",
    (await row.isVisible()) &&
      (await header.count()) === 0 &&
      (await ledgerTab.count()) === 0,
  );
  await page.unroute("**/auth-sessions/profile*");

  await page.setViewportSize({ width: 390, height: 844 });
  for (const tab of ["receivable", "ledger"]) {
    await open(`tab=${tab}`);
    await page.locator("main table, main li").first().waitFor();
    check(
      `Điện thoại: tab ${tab === "ledger" ? "Đối chiếu sổ cái" : "Công nợ phải thu"} không tràn ngang`,
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1,
      ),
    );
  }
  check("Trang không báo lỗi JavaScript", !errors.length, errors.join(" | "));
} catch (error) {
  check("Chạy hết kịch bản", false, error?.message ?? error);
  await flow.shotError(page);
} finally {
  await session?.browser.close();
  const left = await fixture.cleanup();
  check("Dọn sạch dữ liệu thử", left.length === 0, left.join(" | "));
}
process.exit(await flow.finish());
