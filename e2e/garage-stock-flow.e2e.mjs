// E2E Chặng A `garage-stock-flow`: phiếu dịch vụ sinh phiếu xuất kho, ghi sổ phiếu chờ trên trang Chứng từ kho.
// API phải chạy với `GARAGE_CASE_STOCK_ISSUE_FROM` đã đặt (ngày <= hôm nay).
// A. Phiếu dịch vụ thiếu tồn: đổi sang "Đang làm" trên UI, drawer hiện phiếu xuất kho nháp kèm lý do chờ;
//    bấm số phiếu mở drawer phiếu xuất (báo phiếu sinh từ phiếu dịch vụ, có nút Ghi sổ, không có nút sửa).
// B. Nhập thêm tồn qua API rồi vào /garage-stock-vouchers, mở phiếu xuất và bấm Ghi sổ: phiếu sang Đã ghi sổ.
// C. Nút tạo "Xuất kho" mở drawer phiếu xuất mới (bấm Hủy, không lưu).
// Cấu hình: E2E_WEB_URL, E2E_API_URL (mặc định suy từ PORT API, xem e2e-ports.mjs), E2E_PASSWORD (bắt buộc),
//   E2E_ADMIN_EMAIL (mặc định ai-test-admin@example.com), E2E_CHROME_PATH.
// Ghi DB (không chạy trên production): mã hàng, 2 phiếu nhập, 1 phiếu dịch vụ, 1 khách thử. Dọn ở finally:
// xóa mềm phiếu dịch vụ (phiếu xuất bị hủy, kho hoàn), hủy phiếu nhập, xóa mềm mã hàng và khách.
// Chạy: bun run e2e:garage-stock-flow
import {
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";
import { PART_GROUP, tidy } from "./garage-stock-helpers.mjs";

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const { state, check } = makeChecker();
const tag = String(Date.now()).slice(-8);
const ITEM = `E2EST-${tag}`;
const RECEIPTS = "/api/v2/inventory-movements-garage-receipts";
const ISSUES = "/api/v2/inventory-movements-garage-issues";
const today = new Date().toLocaleDateString("sv-SE", {
  timeZone: "Asia/Ho_Chi_Minh",
});
let keySeq = 0;
const rawCall = apiCall(await apiLogin(EMAIL));
const call = async (method, path, body) => {
  const r = await rawCall(method, path, body, {
    "idempotency-key": `e2e-stock-${tag}-${++keySeq}`,
  });
  return { status: r.status, ok: r.status < 300, d: r.body?.data ?? r.body };
};
const seen = (loc, timeout = 15000) =>
  loc
    .first()
    .waitFor({ timeout })
    .then(() => true)
    .catch(() => false);
/** Chờ điều kiện nghiệp vụ qua API (request có thể về sau thao tác UI). */
async function poll(read, done, tries = 20) {
  let value = null;
  for (let i = 0; i < tries; i++) {
    value = await read();
    if (done(value)) break;
    await new Promise((res) => setTimeout(res, 500));
  }
  return value;
}

const receiptIds = [];
let itemId = null;
let caseId = null;
let customerId = null;

async function receive(qty) {
  const r = await call("POST", RECEIPTS, {
    voucherDate: today,
    partnerName: "E2E NCC",
    remarks: `e2e garage-stock-flow ${tag}`,
    lines: [
      {
        itemCode: ITEM,
        itemName: "E2E phụ tùng",
        unit: "Cái",
        qty,
        unitCost: 100000,
      },
    ],
  });
  if (!r.d?.id) return r;
  receiptIds.push(r.d.id);
  return call("POST", `${RECEIPTS}/${r.d.id}/post`);
}
const stockIssue = async () =>
  (await call("GET", `/api/v2/cases-garage/${caseId}`)).d?.stockIssue ?? null;

const { browser, page } = await openBrowser({ email: EMAIL });
try {
  // ---------- Dữ liệu nền qua API ----------
  const item = await call("POST", "/api/v2/items-garage", {
    itemCode: ITEM,
    itemName: `E2E phụ tùng ${tag}`,
    unit: "Cái",
    itemType: "PT",
    itemGroup: PART_GROUP,
  });
  itemId = item.d?.id ?? null;
  const first = await receive(3);
  const created = await call("POST", "/api/v2/cases-garage", {
    licensePlate: `E2S-${tag.slice(-5)}`,
    customerName: "E2E kho",
    customerPhone: `09${tag}`,
    services: [
      {
        productTypeCode: "PT",
        productCode: ITEM,
        productName: "E2E phụ tùng",
        quantity: 5,
        unitPrice: 150000,
        taxRate: 10,
      },
    ],
  });
  caseId = created.d?.id ?? null;
  customerId = created.d?.customerId ?? null;
  check(
    "0 dữ liệu nền: mã hàng, tồn 3, phiếu dịch vụ cần 5",
    itemId && first.ok && caseId,
    `${item.status}/${first.status}/${created.status}`,
  );
  if (!caseId) throw new Error("không tạo được phiếu dịch vụ");

  // ---------- A. Phiếu dịch vụ sang Đang làm ----------
  await page.goto(`${WEB}/cases-garage?tab=cases&open=${caseId}`, {
    waitUntil: "domcontentloaded",
  });
  const trigger = page.getByRole("button", { name: "Chuyển trạng thái" });
  await trigger.first().waitFor({ timeout: 40000 });
  // Phiếu xuất kho nằm ở tab Tài chính của drawer (KINDU-6144)
  const openFinance = async () => {
    const tab = page.getByRole("tab", { name: "Tài chính" }).first();
    await tab.waitFor({ timeout: 40000 });
    await tab.click();
  };
  await openFinance();
  check(
    "A1 phiếu Đã báo giá chưa hiện mục Phiếu xuất kho",
    !(await page
      .getByText("Phiếu xuất kho", { exact: true })
      .first()
      .isVisible()
      .catch(() => false)),
  );
  await trigger.first().click();
  const inProgress = page.getByRole("button", {
    name: "Đang làm",
    exact: true,
  });
  await inProgress.last().waitFor({ timeout: 10000 });
  await inProgress.last().click();
  const issue = await poll(stockIssue, (v) => Boolean(v));
  check(
    "A2 đổi sang Đang làm sinh phiếu xuất nháp vì thiếu tồn",
    issue?.status === "DRAFT" && issue.pendingReason === "INSUFFICIENT_STOCK",
    JSON.stringify(issue),
  );
  if (!issue) throw new Error("không có phiếu xuất");

  const link = page.getByRole("button", {
    name: `Mở phiếu xuất kho ${issue.voucherNo}`,
  });
  let linkSeen = await seen(link, 8000);
  if (!linkSeen) {
    await page.reload({ waitUntil: "domcontentloaded" });
    await openFinance();
    linkSeen = await seen(link, 40000);
  }
  check(
    "A3 drawer phiếu dịch vụ hiện số phiếu xuất kho",
    linkSeen,
    issue.voucherNo,
  );
  check(
    "A4 hiện lý do chờ thiếu tồn kèm mã hàng",
    await seen(
      page.getByText(`Chưa ghi sổ được vì thiếu tồn kho: ${ITEM}`, {
        exact: true,
      }),
      5000,
    ),
  );
  await link
    .first()
    .scrollIntoViewIfNeeded()
    .catch(() => {});
  await page.screenshot({ path: SHOTS + "gsf-case-stock-issue.png" });

  await link.first().click();
  check(
    "A5 mở drawer phiếu xuất: báo phiếu sinh từ phiếu dịch vụ",
    await seen(
      page.getByText(
        "Phiếu sinh từ phiếu dịch vụ, dòng hàng sửa ở phiếu dịch vụ",
        { exact: true },
      ),
    ),
  );
  check(
    "A6 phiếu chờ có nút Ghi sổ",
    await seen(page.getByRole("button", { name: "Ghi sổ", exact: true }), 5000),
  );
  check(
    "A7 hiện mã phiếu dịch vụ nguồn",
    await seen(
      page.getByText(created.d.caseCode, { exact: true }).last(),
      5000,
    ),
    created.d.caseCode,
  );
  await page.screenshot({ path: SHOTS + "gsf-issue-from-case.png" });

  // ---------- B. Nhập thêm tồn rồi ghi sổ trên trang Chứng từ kho ----------
  const second = await receive(5);
  check("B1 nhập thêm 5 qua API", second.ok, `${second.status}`);
  await page.goto(`${WEB}/garage-stock-vouchers`, {
    waitUntil: "domcontentloaded",
  });
  await page
    .getByText("Chứng từ kho Garage", { exact: true })
    .first()
    .waitFor({ timeout: 40000 });
  const row = page.locator("tbody").getByText(issue.voucherNo, { exact: true });
  check("B2 phiếu xuất có trong danh sách chứng từ", await seen(row, 30000));
  await page.screenshot({ path: SHOTS + "gsf-vouchers-list.png" });
  // Dòng mở bằng nút "Xem chi tiết" hiện khi rê chuột, không phải bấm vào số phiếu
  const tableRow = page
    .locator("tbody tr", { hasText: issue.voucherNo })
    .first();
  await tableRow.hover();
  await tableRow.getByRole("button", { name: "Xem chi tiết" }).first().click();
  const postBtn = page.getByRole("button", { name: "Ghi sổ", exact: true });
  check("B3 mở drawer phiếu xuất từ danh sách", await seen(postBtn, 20000));
  await postBtn.first().click();
  const posted = await poll(stockIssue, (v) => v?.status === "POSTED");
  check(
    "B4 bấm Ghi sổ: phiếu xuất sang POSTED, hết lý do chờ",
    posted?.status === "POSTED" && !posted.pendingReason,
    JSON.stringify(posted),
  );
  // Phiếu sinh từ phiếu dịch vụ không hủy tay: muốn hoàn kho thì hủy ở phiếu dịch vụ
  await postBtn
    .first()
    .waitFor({ state: "detached", timeout: 15000 })
    .catch(() => {});
  check(
    "B5 ghi sổ xong: drawer hết nút Ghi sổ và không có nút Hủy phiếu",
    (await postBtn.count()) === 0 &&
      (await page
        .getByRole("button", { name: "Hủy phiếu", exact: true })
        .count()) === 0,
  );
  const detail = await call("GET", `${ISSUES}/${issue.id}`);
  check(
    "B6 dòng phiếu xuất có giá vốn 100.000 × 5",
    Number(detail.d?.lines?.[0]?.amount) === 500000,
    JSON.stringify(detail.d?.lines?.[0]),
  );
  await page.screenshot({ path: SHOTS + "gsf-issue-posted.png" });
  await page.keyboard.press("Escape");
  // Ảnh minh họa tồn kho sau khi xuất (không tính vào kết quả kiểm tra)
  await page.goto(`${WEB}/garage-stock-balances`, {
    waitUntil: "domcontentloaded",
  });
  const balanceSearch = page
    .locator("input[placeholder^='Tìm kiếm']:visible")
    .first();
  if (await seen(balanceSearch, 30000)) {
    await balanceSearch.fill(ITEM);
    await seen(page.locator("tbody").getByText(ITEM, { exact: true }), 15000);
    await page.screenshot({ path: SHOTS + "gsf-balance-after-issue.png" });
  }

  // ---------- C. Nút tạo Xuất kho ----------
  await page.goto(`${WEB}/garage-stock-vouchers`, {
    waitUntil: "domcontentloaded",
  });
  await page
    .getByText("Chứng từ kho Garage", { exact: true })
    .first()
    .waitFor({ timeout: 40000 });
  const more = page.getByRole("button", { name: /Thao tác khác|Mở menu|More/ });
  if (await seen(more, 5000)) await more.first().click();
  else
    await page
      .getByRole("button", { name: "Nhập mua hàng" })
      .locator("xpath=following-sibling::button[1]")
      .click();
  const createItem = page.getByRole("button", {
    name: "Xuất kho",
    exact: true,
  });
  check("C1 menu tạo có mục Xuất kho", await seen(createItem, 8000));
  await createItem.last().click();
  check(
    "C2 mở drawer Phiếu xuất kho mới có nút Lưu nháp",
    (await seen(page.getByText("Phiếu xuất kho mới", { exact: true }))) &&
      (await seen(
        page.getByRole("button", { name: "Lưu nháp", exact: true }),
        5000,
      )),
  );
  await page.screenshot({ path: SHOTS + "gsf-issue-create.png" });
  await page.getByRole("button", { name: "Hủy", exact: true }).last().click();
} catch (e) {
  state.failed++;
  console.log("FAIL  lỗi kịch bản —", e.message);
  await page.screenshot({ path: SHOTS + "gsf-error.png" }).catch(() => {});
} finally {
  await browser.close();
  await tidy({ call, check }, [
    ...(caseId
      ? [["phiếu dịch vụ", "DELETE", `/api/v2/cases-garage/${caseId}`]]
      : []),
    ...receiptIds.map((id) => [
      "phiếu nhập",
      "POST",
      `${RECEIPTS}/${id}/cancel`,
      { note: "dọn e2e" },
    ]),
    ...(itemId
      ? [["mã hàng", "DELETE", `/api/v2/items-garage/${itemId}`]]
      : []),
    ...(customerId
      ? [["khách", "DELETE", `/api/v2/customers-garage/${customerId}`]]
      : []),
  ]);
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
