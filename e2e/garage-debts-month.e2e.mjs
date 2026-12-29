// E2E Công nợ phải thu garage xem theo Tháng (KINDU-6567), trên API thật, chỉ đọc (có tạo một file Excel xuất nền):
// bảng tháng khớp API và tổng theo xe, mở tháng ra phiếu chưa thanh toán, Tất cả, tải lại, Phải trả và Tổng quan
// vẫn theo Xe, xuất Excel, điện thoại.
// Trả về trang lưu đồ e2e/.artifacts/garage-debts-month/index.html (nội dung: garage-debts-month.flows.mjs).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH.
import XLSX from "xlsx";
import {
  API,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import { FLOWS } from "./garage-debts-month.flows.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "garage-debts-month",
  title: "Công nợ phải thu theo tháng",
  web: WEB,
  flows: FLOWS,
  dataNote: "Chỉ xem số liệu, không sửa dữ liệu.",
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const BASE = "/api/v2/cashflow-garage/debts";
const PAGE = "/cashflow-garage?tab=receivable";
const check = (label, ok, detail) => flow.check("A", label, ok, detail);
const digits = (text) => Number(text.replace(/\D/g, "") || 0);
const near = (a, b) => Math.abs(a - b) < 1;
const sum = (rows, key) => rows.reduce((s, r) => s + r[key], 0);
const monthLabel = (key) => `Tháng ${key.split("-").reverse().join("/")}`;
// Bảng tháng chừa cột Tháng (cột 3) để người đọc thấy; bảng theo xe thì cột đó là biển số nên làm mờ cả.
const mask = (page, from) =>
  page.addStyleTag({
    content: `main td .tabular-nums, main tfoot, main td:nth-child(n+${from}),
      [data-testid="debt-group-drawer"] .tabular-nums,
      [data-testid^="debt-group-tab-"] td, [data-testid^="debt-group-tab-"] tfoot,
      [data-testid^="debt-group-tab-"] .tabular-nums { filter: blur(7px) !important; }`,
  });

const token = await apiLogin();
const call = apiCall(token);
const get = async (path) => {
  const r = await call("GET", `${BASE}${path}`);
  if (r.status !== 200) throw new Error(`${path}: ${r.status}`);
  return r.body?.data && !Array.isArray(r.body.data) ? r.body.data : r.body;
};
const list = (groupBy, scope = "all") =>
  get(
    `/customers?groupBy=${groupBy}&scope=${scope}&pageSize=200&summary_keys=balanceAmount,totalAmount`,
  );
const [months, open, vehicles, payable] = await Promise.all([
  list("month"),
  list("month", "outstanding"),
  list("vehicle"),
  call("GET", `${BASE}/suppliers?groupBy=month`),
]);
const keys = months.items.map((r) => r.groupKey);
check(
  "Tổng theo tháng bằng tổng theo xe",
  near(
    months.summaries.balanceAmount.total,
    vehicles.summaries.balanceAmount.total,
  ) &&
    near(
      months.summaries.totalAmount.total,
      vehicles.summaries.totalAmount.total,
    ),
);
check(
  "Tháng xếp từ cũ đến mới",
  keys.join() === [...keys].sort().join(),
  keys.join(),
);
check(
  "Phải trả không nhận cách xem theo tháng",
  payable.status === 400,
  payable.status,
);

// Tháng có cả phiếu đã thu đủ và chưa thu xong
let target;
for (const row of open.items) {
  const q = `/customers/cases?groupBy=month&groupKey=${row.groupKey}&pageSize=200`;
  const [unpaid, all] = await Promise.all([
    get(`${q}&scope=outstanding`),
    get(`${q}&scope=all`),
  ]);
  if (unpaid.pagination.total < all.pagination.total) {
    target = { row, unpaid, all, label: monthLabel(row.groupKey) };
    break;
  }
}
if (!target)
  throw new Error("DB không có tháng vừa có phiếu thu đủ vừa có phiếu còn nợ");
check(
  "Phiếu chưa thanh toán cộng lại bằng còn phải thu của tháng",
  near(sum(target.unpaid.items, "balanceAmount"), target.row.balanceAmount) &&
    target.unpaid.items.every((c) => c.balanceAmount > 0) &&
    target.all.pagination.total === target.row.caseCount,
  `${target.row.groupKey}: ${target.unpaid.pagination.total}/${target.all.pagination.total} phiếu`,
);

const session = await openBrowser();
const errors = [];
let page;
/** Chờ GET công nợ có đủ các tham số. */
const wait = (path, want) =>
  page.waitForResponse((r) => {
    const u = new URL(r.url());
    return (
      r.request().method() === "GET" &&
      u.pathname === `${BASE}${path}` &&
      Object.entries(want).every(([k, v]) => u.searchParams.get(k) === v)
    );
  });
try {
  page = await newSharpPage(session.browser, session.page);
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${WEB}${PAGE}`, { waitUntil: "domcontentloaded" });
  const table = page.getByRole("tabpanel").locator("tbody tr");
  await table.first().locator("td").nth(1).waitFor();
  const vehicleMask = await mask(page, 3);

  const viewBtn = page.getByRole("button", { name: "Xem theo", exact: true });
  await viewBtn.click();
  const option = page.getByRole("option", { name: "Tháng" });
  await flow.shot(page, "A", "choose", [
    [viewBtn, "Mở Công nợ phải thu, bấm nút chọn cách xem"],
    [option, "Chọn Tháng"],
  ]);
  const listed = wait("/customers", { groupBy: "month", scope: "outstanding" });
  await option.click();
  await listed;
  const rowOf = (label) =>
    page.getByRole("tabpanel").locator("tbody tr").filter({ hasText: label });
  await rowOf(target.label).waitFor();
  await mask(page, 4);
  await vehicleMask.evaluate((style) => style.remove());
  const cells = await rowOf(target.label).locator("td").allInnerTexts();
  const nums = cells.map(digits);
  check(
    "Dòng tháng trên màn hình khớp API",
    [
      target.row.caseCount,
      target.row.totalAmount,
      target.row.paidAmount,
      target.row.balanceAmount,
    ].every((v) => nums.includes(Math.round(v))),
    cells.join(" | "),
  );
  const labels = (
    await page.getByRole("tabpanel").locator("tbody tr").allInnerTexts()
  )
    .map((x) => x.match(/Tháng \d\d\/\d{4}/)?.[0])
    .filter(Boolean);
  check(
    "Đủ các tháng còn nợ, tháng cũ nằm trên",
    labels.join() === open.items.map((r) => monthLabel(r.groupKey)).join(),
    labels.join(", "),
  );
  await rowOf(target.label).click({ button: "right" });
  await page.getByText("Xem chi tiết").first().waitFor();
  check(
    "Dòng tháng không có Tạo phiếu thu",
    (await page.getByText("Tạo phiếu thu").count()) === 0,
  );
  await page.keyboard.press("Escape");

  const cell = rowOf(target.label).getByText(target.label);
  await flow.shot(page, "A", "months", [[cell, "Bấm vào tháng cần xem"]], {
    show: [viewBtn, rowOf(target.label)],
  });
  const opened = wait("/customers/cases", {
    groupKey: target.row.groupKey,
    scope: "outstanding",
  });
  await cell.click();
  await opened;
  const drawer = page.getByTestId("debt-group-tab-RECEIVABLE");
  const caseRows = drawer.locator("tbody tr");
  await drawer.getByText(target.unpaid.items[0].caseCode).first().waitFor();
  const seen = await drawer.innerText();
  check(
    "Mở tháng chỉ ra phiếu chưa thanh toán",
    target.unpaid.items.slice(0, 5).every((c) => seen.includes(c.caseCode)) &&
      target.all.items
        .filter((c) => c.balanceAmount <= 0)
        .every((c) => !seen.includes(c.caseCode)),
  );
  check(
    "Thẻ đầu ngăn đúng số của tháng, không có phần Phải trả",
    digits(await page.getByTestId("debt-group-drawer").innerText()) ===
      Number(
        [
          target.row.totalAmount,
          target.row.paidAmount,
          target.row.balanceAmount,
        ]
          .map(Math.round)
          .join(""),
      ) && (await page.getByRole("tab", { name: /^Phải trả/ }).count()) === 0,
  );
  const scopeBtn = drawer.getByRole("button", {
    name: "Hiển thị",
    exact: true,
  });
  await flow.shot(
    page,
    "A",
    "unpaid",
    [[null, "Xem các phiếu chưa thu xong của tháng"]],
    {
      show: [
        page.getByTestId("debt-group-drawer"),
        caseRows.nth(Math.min(2, target.unpaid.items.length - 1)),
      ],
    },
  );

  await scopeBtn.click();
  const allOption = page.getByRole("option", { name: "Tất cả" });
  await flow.shot(page, "A", "all", [
    [scopeBtn, "Bấm Chưa thanh toán"],
    [allOption, "Chọn Tất cả"],
  ]);
  const allLoaded = wait("/customers/cases", {
    groupKey: target.row.groupKey,
    scope: "all",
  });
  await allOption.click();
  const allRes = await (await allLoaded).json();
  check(
    "Chọn Tất cả thì đủ phiếu của tháng",
    (allRes.data?.pagination ?? allRes.pagination).total ===
      target.all.pagination.total,
  );

  // Popup phiếu thu của một phiếu DV
  const paidCase = target.all.items.find((c) => c.customerPaid > 0);
  if (paidCase) {
    const row = drawer
      .locator("tbody tr")
      .filter({ hasText: paidCase.caseCode })
      .first();
    await row.waitFor();
    const alloc = wait("/customers/allocations", {
      groupBy: "vehicle",
      party: "customer",
    });
    await row
      .getByRole("button", { name: "Phiếu thu chi", exact: true })
      .first()
      .click();
    const res = await (await alloc).json();
    const rows = (Array.isArray(res) ? res : (res.data ?? [])).filter(
      (a) => a.caseId === paidCase.caseId,
    );
    check(
      "Bấm ô Đã thu ra đúng phiếu thu của phiếu",
      near(sum(rows, "amount"), paidCase.customerPaid),
      `${rows.length} phiếu thu`,
    );
  }

  await page.reload({ waitUntil: "domcontentloaded" });
  await drawer.getByText(target.unpaid.items[0].caseCode).first().waitFor();
  check(
    "Tải lại trang, vẫn mở đúng tháng",
    await page.getByText(target.label).first().isVisible(),
  );

  const pay = wait("/suppliers", { groupBy: "vehicle" });
  await page.goto(`${WEB}/cashflow-garage?tab=payable&groupBy=month`, {
    waitUntil: "domcontentloaded",
  });
  await pay;
  await page.getByRole("button", { name: "Xem theo", exact: true }).click();
  const menu = page.locator("[data-radix-popper-content-wrapper]");
  await menu.getByText("Đối tượng", { exact: true }).waitFor();
  check(
    "Phải trả vẫn theo Xe, không có lựa chọn Tháng",
    (await menu.getByText("Tháng", { exact: true }).count()) === 0,
  );
  const over = wait("/overview", { groupBy: "vehicle" });
  await page.goto(`${WEB}/cashflow-garage?tab=overview&groupBy=month`, {
    waitUntil: "domcontentloaded",
  });
  check("Tổng quan vẫn theo Xe", (await over).status() === 200);

  // Đang lọc cột Xe rồi đổi sang Tháng: bộ lọc cũ phải được gỡ, nếu không bảng rỗng
  await page.goto(`${WEB}${PAGE}&receivable.cs=groupLabel:khong-co-xe-nay`, {
    waitUntil: "domcontentloaded",
  });
  const filtered = await page
    .getByText("Không có công nợ", { exact: false })
    .first()
    .waitFor()
    .then(
      () => true,
      () => false,
    );
  await viewBtn.click();
  await page.getByRole("option", { name: "Tháng" }).click();
  await rowOf(target.label).waitFor();
  check(
    "Đang lọc theo xe mà đổi sang Tháng, bảng vẫn đủ các tháng",
    filtered && !page.url().includes("receivable.cs"),
  );

  // Xuất Excel từ màn hình rồi đọc lại file
  await page.goto(`${WEB}${PAGE}&groupBy=month`, {
    waitUntil: "domcontentloaded",
  });
  await rowOf(target.label).waitFor();
  await page.getByTestId("debts-garage-export").click();
  const posted = page.waitForResponse(
    (r) =>
      r.request().method() === "POST" &&
      new URL(r.url()).pathname === `${BASE}/export/customers`,
  );
  await page
    .getByRole("button", { name: /Bắt đầu|Xuất Excel|Xuất file/ })
    .last()
    .click();
  const res = await posted;
  const job = await res.json();
  const jobId = job.data?.jobId ?? job.jobId;
  let file;
  for (let i = 0; i < 30 && !file; i++) {
    const r = await fetch(`${API}${BASE}/export/customers/${jobId}/download`, {
      headers: { authorization: `Bearer ${token}` },
    });
    if (r.ok) file = Buffer.from(await r.arrayBuffer());
    else await page.waitForTimeout(1000);
  }
  const rows = file
    ? XLSX.utils.sheet_to_json(XLSX.read(file).Sheets.Phai_thu, { header: 1 })
    : [];
  check(
    "File Excel có mỗi dòng một tháng",
    res.request().postDataJSON().groupBy === "month" &&
      rows[2]?.[1] === "Tháng" &&
      rows
        .slice(3, 3 + open.items.length)
        .map((r) => r[1])
        .join() ===
        open.items.map((r) => monthLabel(r.groupKey).slice(6)).join(),
    JSON.stringify(rows[3]?.slice(0, 3)),
  );

  await page.setViewportSize({ width: 390, height: 844 });
  const fits = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    );
  await page.goto(`${WEB}${PAGE}&groupBy=month`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByText(target.label).first().waitFor();
  check("Điện thoại: bảng tháng không tràn ngang", await fits());
  await page.getByText(target.label).first().click();
  await page.getByText(target.unpaid.items[0].caseCode).first().waitFor();
  check("Điện thoại: mở tháng ra phiếu, không tràn ngang", await fits());
  check("Trang không báo lỗi JavaScript", !errors.length, errors.join(" | "));
} catch (error) {
  check("Chạy hết kịch bản", false, error?.message ?? error);
  await flow.shotError(page);
} finally {
  await session.browser.close();
}
process.exit(await flow.finish());
