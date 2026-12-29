// E2E gắn, gỡ sao kê/sổ quỹ trong drawer phiếu thu chi garage V2 (KINDU-6514), trên API thật.
// CÓ GHI DB: chỉ dev/demo. Tự tạo 1 lô sổ quỹ và 1 phiếu thu không gắn phiếu dịch vụ; cuối kịch bản gỡ, hủy, hoàn tác.
// Trả về trang lưu đồ e2e/.artifacts/garage-voucher-statement-link/index.html
// (nội dung: garage-voucher-statement-link.flows.mjs).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH.
import { randomUUID } from "node:crypto";
import * as XLSX from "xlsx";
import {
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import { FLOWS } from "./garage-voucher-statement-link.flows.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "garage-voucher-statement-link",
  title: "Gắn sao kê trong phiếu thu chi garage",
  web: WEB,
  flows: FLOWS,
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());
requireEnv();

const STATEMENTS = "/api/v2/cashflow-vouchers-management";
const VOUCHERS = "/api/v2/cashflow-garage/vouchers";
const TAG = `MAU${Date.now()}`;
const AMOUNT = 1_234_500;
const admin = "ai-test-admin@example.com";
const raw = apiCall(await apiLogin(admin));
const call = async (method, path, body) => {
  const r = await raw(method, path, body, { "idempotency-key": randomUUID() });
  return { status: r.status, d: r.body?.data ?? r.body };
};
const dayOf = (offset) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(
    new Date(Date.now() - offset * 86_400_000),
  );

const books = await call("GET", `${STATEMENTS}/cash-books`);
const sheet = XLSX.utils.aoa_to_sheet([
  ["STT", "Ngày GD", "Thu", "Chi", "Số dư", "Diễn giải", "Tên đối ứng"],
  ...[
    [0, AMOUNT, 0, `51A-999.99 sua xe ${TAG}`],
    [0, AMOUNT, 0, `Thu tien ${TAG}`],
    [10, AMOUNT, 0, `Thu tien ${TAG} cu`],
    [0, 1000, 0, `Tien le ${TAG}`],
  ].map(([offset, credit, debit, text], i) => [
    i + 1,
    `${dayOf(offset).split("-").reverse().join("/")} 09:0${i}:00`,
    credit,
    debit,
    0,
    text,
    "KHACH MAU",
  ]),
]);
const book = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(book, sheet, "So quy");
const form = new FormData();
form.append(
  "files",
  new Blob([XLSX.write(book, { type: "buffer", bookType: "xlsx" })]),
  `${TAG}.xlsx`,
);
form.append("cashBookId", books.d?.[0]?.id ?? "");
const imported = await call("POST", `${STATEMENTS}/import`, form);
const batchId = imported.d?.importBatchId;
const voucher = (
  await call("POST", VOUCHERS, {
    voucherType: "RECEIPT",
    status: "PAID",
    amount: AMOUNT,
    transDate: dayOf(0),
    licensePlate: "51A99999",
    paymentMethod: "Tiền mặt",
    paymentContent: "2. Tất toán",
    partnerName: "Khách mẫu",
    note: `E2E ${TAG}`,
  })
).d;

/** Trang nền và các dòng không phải mẫu là dữ liệu chép từ bản thật: làm mờ trước khi chụp. */
const mask = async (page) => {
  await page.evaluate((tag) => {
    for (const label of document.querySelectorAll('[role="dialog"] label'))
      if (label.htmlFor)
        label.classList.toggle("e2e-mask", !label.textContent.includes(tag));
  }, TAG);
  await page.addStyleTag({
    content:
      'main table, main .tabular-nums, main svg text, .e2e-mask, [data-section-key="transfer"] { filter: blur(7px) !important; }',
  });
};

const session = await openBrowser({ email: admin });
const errors = [];
let page;
try {
  flow.check(
    "A",
    "Có phiếu và 4 dòng sổ quỹ mẫu",
    Boolean(voucher?.id) && imported.d?.count === 4,
    `${voucher?.voucherCode} ${imported.status}`,
  );
  page = await newSharpPage(session.browser, session.page);
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => errors.push(e.message));
  const url = `${WEB}/cashflow-garage?tab=vouchers&open=${encodeURIComponent(voucher.voucherCode)}`;
  await page.goto(url, { waitUntil: "domcontentloaded" });
  const section = page.getByTestId("garage-cashflow-statement-link");
  const openPicker = section.getByRole("button", { name: "Gắn sao kê" });
  /** Sao kê nằm ở tab con của màn xem. */
  const openTab = () => page.getByRole("tab", { name: /^Sao kê/ }).click();
  await openTab();
  await openPicker.waitFor();
  flow.check(
    "A",
    "Phiếu báo đúng 2 dòng khớp",
    (await section.innerText()).includes("Có 2 dòng khớp"),
    await section.innerText(),
  );
  await openPicker.scrollIntoViewIfNeeded();
  await mask(page);
  await flow.shot(
    page,
    "A",
    "open",
    [
      [
        null,
        "Mở phiếu ở Garage, Tiền & công nợ, Thu chi & công nợ, tab Thu chi",
      ],
      [openPicker, "Bấm Gắn sao kê"],
    ],
    { show: [section] },
  );

  await openPicker.click();
  const dialog = page
    .getByRole("dialog")
    .filter({ hasText: "Chọn dòng sao kê, sổ quỹ" });
  const radios = dialog.getByRole("radio");
  await radios.first().waitFor();
  const labels = dialog.locator("label[for]");
  flow.check(
    "A",
    "Dòng có biển số đứng đầu, có nhãn Khớp tốt",
    /51A-999\.99[\s\S]*/.test(await labels.first().innerText()) &&
      (await labels.first().innerText()).includes("Khớp tốt"),
    await labels.first().innerText(),
  );
  const confirm = dialog.getByRole("button", { name: "Gắn vào phiếu" });
  flow.check(
    "A",
    "Chưa chọn dòng thì chưa bấm Gắn được",
    await confirm.isDisabled(),
  );
  await mask(page);
  await flow.shot(
    page,
    "A",
    "pick",
    [
      [radios.first(), "Chọn dòng đúng"],
      [null, "Nếu thấy đúng dòng ngay thì bấm Gắn vào phiếu"],
    ],
    { show: [dialog.getByRole("textbox"), labels.nth(2)] },
  );

  const search = dialog.getByRole("textbox");
  await search.fill(TAG);
  await page.waitForFunction(
    () =>
      document.querySelectorAll('[role="dialog"] [role="radio"]').length === 4,
  );
  const small = dialog.getByRole("radio", { name: /1\.000/ }).last();
  flow.check(
    "A",
    "Tìm ra 4 dòng mẫu, dòng không đủ tiền không chọn được",
    (await radios.count()) === 4 && (await small.isDisabled()),
  );
  await radios.first().click();
  await mask(page);
  await flow.shot(page, "A", "search", [
    [search, "Gõ từ khóa"],
    [radios.first(), "Chọn dòng"],
    [confirm, "Bấm Gắn vào phiếu"],
  ]);
  await confirm.click();
  await dialog.waitFor({ state: "detached" });
  const remove = section.getByRole("button", { name: "Gỡ", exact: true });
  await remove.waitFor();
  const linked = await call("GET", `${VOUCHERS}/${voucher.id}/management-link`);
  flow.check(
    "A",
    "Gắn đúng dòng đã chọn",
    linked.d?.line?.description?.includes("51A-999.99") === true,
    linked.d?.line?.voucherCode,
  );
  const code = section.getByRole("button", { name: /Mở dòng tiền/ });
  await mask(page);
  await flow.shot(page, "A", "done", [[code, "Bấm mã để xem dòng tiền"]], {
    show: [section],
  });
  await code.click();
  // Dòng tiền mở thành drawer mới: nội dung đầy đủ của dòng có ngoài mục Sao kê của phiếu
  const opened = await page
    .waitForFunction(
      (tag) =>
        [...document.querySelectorAll("body *")].some(
          (el) =>
            !el.children.length &&
            el.textContent.includes(tag) &&
            !el.closest('[data-testid="garage-cashflow-drawer"]') &&
            !el.closest("main table"),
        ),
      `sua xe ${TAG}`,
    )
    .then(() => true)
    .catch(() => false);
  await page.screenshot({ path: `${SHOTS}statement-link-line.png` });
  flow.check("A", "Bấm mã thì mở chi tiết dòng tiền", opened);

  await page.goto(url, { waitUntil: "domcontentloaded" });
  await openTab();
  await remove.waitFor();
  flow.check("A", "Tải lại trang vẫn hiện Đã gắn", await remove.isVisible());
  await remove.scrollIntoViewIfNeeded();
  await mask(page);
  await flow.shot(page, "B", "ask", [[remove, "Bấm Gỡ"]], { show: [section] });
  await remove.click();
  const yes = page.getByRole("button", { name: "Gỡ sao kê" });
  await yes.waitFor();
  await mask(page);
  await flow.shot(page, "B", "confirm", [[yes, "Bấm Gỡ sao kê"]], {
    show: [page.getByText("Gỡ sao kê khỏi phiếu?")],
  });
  await page.getByRole("button", { name: "Giữ lại" }).click();
  await yes.waitFor({ state: "detached" });
  const kept = await call("GET", `${VOUCHERS}/${voucher.id}/management-link`);
  flow.check("B", "Bấm Giữ lại thì không gỡ", kept.d?.linked === true);
  await remove.click();
  await yes.click();
  await openPicker.waitFor();
  const free = await call("GET", `${VOUCHERS}/${voucher.id}/management-link`);
  flow.check(
    "B",
    "Gỡ xong: phiếu về Chưa gắn, gợi ý hiện lại",
    free.d?.linked === false && free.d.suggestionCount === 2,
    JSON.stringify(free.d),
  );
  await mask(page);
  await flow.shot(page, "B", "again", [[openPicker, "Bấm Gắn sao kê"]], {
    show: [section],
  });
  const after = (await call("GET", `${VOUCHERS}/${voucher.id}`)).d;
  flow.check(
    "B",
    "Số tiền và trạng thái phiếu giữ nguyên",
    after.amount === AMOUNT && after.status === "PAID",
    `${after.amount} ${after.status}`,
  );

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await openTab();
  await openPicker.waitFor();
  await openPicker.click();
  await radios.first().waitFor();
  const fits = await page.evaluate(() => {
    const box = [...document.querySelectorAll('[role="dialog"]')].at(-1);
    return (
      document.documentElement.scrollWidth <= window.innerWidth + 1 &&
      box.scrollWidth <= box.clientWidth + 1 &&
      box.getBoundingClientRect().right <= window.innerWidth + 1
    );
  });
  flow.check("A", "Điện thoại: hộp chọn không tràn ngang", fits);
  await mask(page);
  await page.screenshot({ path: `${SHOTS}statement-link-mobile.png` });
  await radios.first().click();
  await confirm.click();
  await remove.waitFor();
  flow.check("A", "Điện thoại: chọn và gắn được", await remove.isVisible());
  flow.check(
    "A",
    "Trang không báo lỗi JavaScript",
    !errors.length,
    errors.join(" | "),
  );
} catch (error) {
  flow.check("A", "Chạy hết kịch bản", false, error?.message ?? error);
  await flow.shotError(page);
} finally {
  await session.browser.close();
  if (voucher?.id) {
    await call("DELETE", `${VOUCHERS}/${voucher.id}/management-link`);
    const r = await call("POST", `${VOUCHERS}/${voucher.id}/cancel`, {});
    console.log(`dọn phiếu ${voucher.voucherCode} -> ${r.status}`);
  }
  if (batchId) {
    const r = await call("DELETE", `${STATEMENTS}/batch/${batchId}`);
    console.log(`hoàn tác lô -> ${r.status} ${r.d?.rolledBackCount} dòng`);
  }
}
process.exit(await flow.finish());
