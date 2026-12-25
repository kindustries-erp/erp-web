// E2E bút toán theo sơ đồ chữ T, xử lý cả cặp, phiếu kho gọn lại, ô tìm hóa đơn (KINDU-6337).
// A. Phiếu nhập của đơn mua chỉ gõ tên nhà cung cấp: nhắc, khóa Nhập kho, chọn trong danh mục rồi nhập được.
// B. Các ô cùng hàng cao bằng nhau, ghi chú một dòng: phiếu nhập, phiếu xuất, điều chuyển.
// C. Bút toán cặp: hai chữ T, 1388 còn 0, sửa có tiêu đề cột, duyệt và hủy cả cặp.
// D. Cửa sổ chọn hóa đơn: gõ số hóa đơn thì ra đúng hóa đơn, nhãn đầu vào và đầu ra khác nhau.
// Đo ở 1600, 1366, 390px, chụp nền sáng và tối vào `e2e/.artifacts/garage-entry-pair/`.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_TAO_EMAIL, E2E_SUPPLIER_ID.
// Ghi DB (không chạy trên production): 1 mã hàng, 1 đề nghị mua, 1 đơn mua, 1 phiếu nhập, 1 phiếu xuất và bút toán của chúng.
// Dọn ở finally; còn lại đề nghị mua đã duyệt, chứng từ và bút toán đã hủy.
// Chạy: bun run e2e:garage-entry-pair
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import {
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";
import {
  PART_GROUP,
  confirmNoInvoice,
  revertNoInvoiceSteps,
  tidy,
} from "./garage-stock-helpers.mjs";
import { attachPrFile } from "./pr-attachment.mjs";
import { API } from "./file-attachments-helpers.mjs";

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const MAKER = process.env.E2E_TAO_EMAIL ?? "ai-test-tao@example.com";
const SUPPLIER =
  process.env.E2E_SUPPLIER_ID ?? "02c760ca-2a7c-454b-9c52-28712653062b";
const tag = String(Date.now()).slice(-6);
const CODE = `E2EEP-LD-${tag}`;
const NAME = `Lọc dầu ${tag}`;
const TYPED = `NCC gõ tay ${tag}`;
const ORDERS = "/api/v2/procurement-orders-garage";
const REQUESTS = "/api/v2/procurement-requests-garage";
const RECEIPTS = "/api/v2/garage-goods-receipts";
const ISSUES = "/api/v2/inventory-movements-garage-issues";
const JOURNAL = "/api/v2/journal-entries-finance";
const today = new Date().toLocaleDateString("sv-SE", {
  timeZone: "Asia/Ho_Chi_Minh",
});
const OUT = join(SHOTS, "garage-entry-pair");
mkdirSync(OUT, { recursive: true });

const checker = makeChecker();
const { check } = checker;
let keySeq = 0;
const caller = (token) => {
  const raw = apiCall(token);
  return async (method, path, body) => {
    const r = await raw(method, path, body, {
      "idempotency-key": `e2e-pair-${tag}-${++keySeq}`,
    });
    return { status: r.status, ok: r.status < 300, d: r.body?.data ?? r.body };
  };
};
const adminToken = await apiLogin(EMAIL);
const makerToken = await apiLogin(MAKER);
const call = caller(adminToken);
const asMaker = caller(makerToken);
const must = async (label, request) => {
  const r = await request;
  if (!r.ok)
    throw new Error(
      `${label}: ${r.status} ${JSON.stringify(r.d)?.slice(0, 200)}`,
    );
  return r.d;
};
const poll = async (read, done, tries = 30) => {
  let value = null;
  for (let i = 0; i < tries; i++) {
    value = await read();
    if (done(value)) break;
    await new Promise((res) => setTimeout(res, 500));
  }
  return value;
};
const seen = (loc, timeout = 15000) =>
  loc
    .first()
    .waitFor({ timeout })
    .then(() => true)
    .catch(() => false);

let itemId = null;
let orderId = null;
let receiptId = null;
let issueId = null;

const { browser, page } = await openBrowser({ email: EMAIL });
await page.setViewportSize({ width: 1600, height: 900 });
page.setDefaultTimeout(15000);
const shot = async (name, target = page) => {
  await page.waitForTimeout(350);
  await target.screenshot({ path: join(OUT, `${name}.png`) });
};
/** Đổi giao diện Cổ điển sáng hoặc tối ngay trên trang, không đụng cài đặt của tài khoản */
const dark = (on) =>
  page.evaluate((v) => {
    const { classList } = document.documentElement;
    classList.toggle("theme-classic-dark", v);
    classList.toggle("dark", v);
  }, on);
/** Đổi cỡ máy tính sang điện thoại dựng lại khung trang, nên phải mở lại phiếu */
const openReceipt = async (receiptNo) => {
  await go("garage-stock-vouchers");
  const box = page.locator("input[placeholder^='Tìm']:visible").first();
  await box.waitFor({ timeout: 40000 });
  await box.fill(receiptNo);
  await page
    .locator("table tbody tr:visible")
    .filter({ hasText: receiptNo })
    .getByRole("button")
    .first()
    .click();
};
const editReceipt = async (receiptNo) => {
  if (page.viewportSize().width < 640) {
    // Từ khóa tìm còn giữ khi đổi sang điện thoại; drawer trên điện thoại không có nút sửa, sửa từ menu của thẻ
    // Phần tử trong cùng chứa cả số phiếu lẫn nút menu là thẻ phiếu, không lẫn menu của thanh công cụ
    await page
      .locator("div:visible")
      .filter({ has: page.getByText(receiptNo, { exact: true }) })
      .filter({ has: button("Thao tác khác") })
      .filter({ hasNot: page.getByText("Chứng từ kho Garage") })
      .last()
      .getByRole("button", { name: "Thao tác khác", exact: true })
      .click();
    await page
      .getByText(/^(Chỉnh sửa|Sửa)$/)
      .last()
      .click();
  } else {
    await openReceipt(receiptNo);
    await button("Chuyển sang chế độ chỉnh sửa").first().click();
  }
  await page.locator("textarea:visible").first().waitFor();
};
const button = (name) => page.getByRole("button", { name, exact: true });
const go = (path) =>
  page.goto(`${WEB}/${path}`, { waitUntil: "domcontentloaded" });

/** Chiều cao các ô nhập, ô chọn, ô chỉ đọc và nút cạnh ô trong phần thông tin của phiếu */
const fieldHeights = () =>
  page.evaluate(() => {
    const grid = [...document.querySelectorAll("textarea")]
      .filter((el) => el.offsetParent)
      .map((el) => el.closest(".grid"))
      .find(Boolean);
    if (!grid) return [];
    const boxes = grid.querySelectorAll(
      "input:not([type=hidden]), textarea, button[role=combobox], button[aria-haspopup], [class*='bg-surface-muted']",
    );
    return [...boxes]
      .filter((el) => el.offsetParent && el.offsetHeight > 20)
      .map((el) => Math.round(el.getBoundingClientRect().height));
  });
const expectSameHeight = async (label, want) => {
  const heights = await fieldHeights();
  check(
    label,
    heights.length > 2 && heights.every((h) => Math.abs(h - want) <= 1),
    JSON.stringify(heights),
  );
};
const noOverflow = async (label) => {
  const over = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  check(label, over <= 1, `tràn ${over}px`);
};

try {
  // Dựng dữ liệu: đơn mua chỉ gõ tên nhà cung cấp, phiếu nhập nháp 5/8 cái
  itemId = (
    await must(
      "tạo mã hàng",
      call("POST", "/api/v2/items-garage", {
        itemCode: CODE,
        itemName: NAME,
        unit: "Cái",
        itemType: "PT",
        itemGroup: PART_GROUP,
      }),
    )
  ).id;
  const request = await must(
    "tạo đề nghị mua",
    asMaker("POST", REQUESTS, {
      requestDate: today,
      neededDate: today,
      title: `E2E bút toán cặp ${tag}`,
      lines: [
        {
          lineType: "GOODS",
          itemCode: CODE,
          itemName: NAME,
          qtyRequested: 8,
          estUnitPrice: 100000,
        },
      ],
    }),
  );
  await attachPrFile(API, { token: makerToken }, request.id);
  const approverId = JSON.parse(
    Buffer.from(adminToken.split(".")[1], "base64url").toString(),
  ).sub;
  await must(
    "gửi duyệt",
    asMaker("POST", `${REQUESTS}/${request.id}/submit`, { approverId }),
  );
  await must(
    "duyệt đề nghị",
    call("POST", `${REQUESTS}/${request.id}/approve`, {}),
  );
  const requested = await must(
    "đọc đề nghị",
    call("GET", `${REQUESTS}/${request.id}`),
  );
  orderId = (
    await must(
      "tạo đơn mua",
      call("POST", ORDERS, {
        orderDate: today,
        requestId: request.id,
        supplierName: TYPED,
        lines: requested.lines.map((line) => ({
          lineType: line.lineType,
          itemCode: line.itemCode,
          itemName: line.itemName,
          qtyOrdered: Number(line.qtyRequested),
          unitPrice: Number(line.estUnitPrice),
          requestLineId: line.id,
        })),
      }),
    )
  ).id;
  // Đơn trong hạn mức được duyệt ngay khi gửi, chỉ còn phát hành
  await must("gửi duyệt đơn", call("POST", `${ORDERS}/${orderId}/submit`, {}));
  await must("phát hành đơn", call("POST", `${ORDERS}/${orderId}/issue`, {}));
  const order = await must("đọc đơn mua", call("GET", `${ORDERS}/${orderId}`));
  const receipt = await must(
    "tạo phiếu nhập nháp",
    call("POST", RECEIPTS, {
      receiptDate: today,
      garageProcurementOrderId: orderId,
      status: "DRAFT",
      lines: [
        {
          itemCode: CODE,
          itemName: NAME,
          unit: "Cái",
          qtyReceived: 5,
          unitCost: 100000,
          procurementOrderLineId: order.lines[0].id,
        },
      ],
    }),
  );
  receiptId = receipt.id;

  // A. Phiếu nhập của đơn chỉ gõ tên nhà cung cấp
  await openReceipt(receipt.receiptNo);
  check(
    "A1 nhắc đơn mua chỉ gõ tên nhà cung cấp",
    await seen(page.getByText(new RegExp(`${TYPED}.*danh mục`))),
  );
  check(
    "A2 chưa chọn nhà cung cấp thì nút Nhập kho bị khóa",
    await button("Nhập kho").first().isDisabled(),
  );
  await button("Chuyển sang chế độ chỉnh sửa").first().click();
  await page.locator("textarea:visible").first().waitFor();
  await dark(false);
  await shot("a1-phieu-nhap-thieu-ncc");
  await expectSameHeight("B1 phiếu nhập 1600px: mọi ô cao 32px", 32);
  const compare = page.getByTestId("receipt-order-compare");
  check(
    "A3 dòng so sánh: đơn mua 800.000, phiếu này 500.000, còn 300.000",
    /800\.000.*500\.000.*300\.000/s.test(await compare.innerText()),
    await compare.innerText(),
  );
  await dark(true);
  await shot("a1-phieu-nhap-toi");
  await dark(false);
  await page.setViewportSize({ width: 1366, height: 768 });
  await shot("a1-phieu-nhap-1366");
  await page.setViewportSize({ width: 390, height: 844 });
  await editReceipt(receipt.receiptNo);
  await dark(false);
  await expectSameHeight("B2 phiếu nhập 390px: mọi ô cao 40px", 40);
  await noOverflow("B3 phiếu nhập 390px không tràn ngang");
  await shot("a1-phieu-nhap-390");
  await page.setViewportSize({ width: 1600, height: 900 });
  await editReceipt(receipt.receiptNo);
  await dark(false);
  const note = page.locator("textarea:visible").first();
  await note.fill("Dòng một\nDòng hai\nDòng ba");
  const tall = (await note.boundingBox()).height;
  check("B4 ghi chú dài thì tự cao thêm", tall > 60 && tall <= 92, `${tall}px`);
  await note.fill("");
  const supplier = await must(
    "đọc nhà cung cấp",
    call("GET", `/api/v2/business-partners/${SUPPLIER}`),
  );
  await page.getByRole("combobox", { name: "Nhà cung cấp" }).click();
  await page.keyboard.type(supplier.code ?? supplier.name, { delay: 20 });
  await page
    .getByRole("option")
    .filter({ hasText: supplier.name })
    .first()
    .click();
  await shot("a2-phieu-nhap-da-chon-ncc");
  check(
    "A4 chọn xong thì hết nhắc và nhập kho được",
    !(await page.getByText(/chưa có trong danh mục/).count()) &&
      !(await button("Nhập kho").first().isDisabled()),
  );
  await button("Nhập kho").first().click();
  const confirm = page.getByRole("alertdialog").or(page.getByRole("dialog"));
  const ok = confirm
    .last()
    .getByRole("button", { name: /^(Xác nhận|Nhập kho)$/ });
  await page.waitForTimeout(800);
  await shot("a3-bam-nhap-kho");
  if ((await call("GET", `${RECEIPTS}/${receiptId}`)).d?.status !== "POSTED")
    if (await ok.count())
      await ok
        .last()
        .click()
        .catch(() => undefined);
  const saved = await poll(
    async () => (await call("GET", `${RECEIPTS}/${receiptId}`)).d,
    (r) => r?.status === "POSTED",
  );
  const savedOrder = (await call("GET", `${ORDERS}/${orderId}`)).d;
  check(
    "A5 đã nhập kho, phiếu và đơn mua cùng nhà cung cấp",
    saved?.status === "POSTED" &&
      saved.supplierId === SUPPLIER &&
      savedOrder?.supplierId === SUPPLIER,
    `${saved?.status} ${saved?.supplierId} ${savedOrder?.supplierId}`,
  );

  if (saved?.status !== "POSTED") throw new Error("phiếu chưa nhập kho");

  // C. Bút toán cặp: xuất 2 cái rồi chốt không có hóa đơn
  issueId = (
    await must(
      "tạo phiếu xuất",
      call("POST", ISSUES, {
        voucherDate: today,
        branchId: savedOrder.branchId ?? saved.branchId,
        partnerName: `E2E ${tag}`,
        lines: [{ itemCode: CODE, itemName: NAME, unit: "Cái", qty: 2 }],
      }),
    )
  ).id;
  await must("xuất kho", call("POST", `${ISSUES}/${issueId}/post`, {}));
  await must("chốt không có hóa đơn", confirmNoInvoice(call, receiptId));
  const pair = await poll(
    async () => {
      const list = await call(
        "GET",
        `${JOURNAL}?pageSize=50&search=${encodeURIComponent(receipt.receiptNo)}`,
      );
      return (list.d?.items ?? []).filter(
        (e) => e.sourceType === "RECEIPT_NO_INVOICE" && e.status === "PENDING",
      );
    },
    (rows) => rows.length === 2,
  );
  check(
    "C0 chốt xong có hai bút toán cặp",
    pair.length === 2,
    `${pair.length}`,
  );
  const first = pair.find((e) => e.invoiceFlag === 1) ?? pair[0];
  await go(`journal-entries-finance?open=${first.id}`);
  const books = page.getByTestId("journal-t-book");
  await books.first().waitFor({ timeout: 60000 });
  check("C1 hai sổ, mỗi sổ một chữ T", (await books.count()) === 2);
  const interBook = await page
    .getByTestId("journal-inter-book-check")
    .innerText();
  check("C2 1388 qua hai sổ còn 0", /còn 0$/.test(interBook.trim()), interBook);
  check(
    "C3 hai chữ T đều cân",
    (await page.getByText("Đã cân", { exact: true }).count()) === 2,
  );
  await dark(false);
  await shot("c1-but-toan");
  await dark(true);
  await shot("c1-but-toan-toi");
  await dark(false);
  await page.setViewportSize({ width: 1366, height: 768 });
  await shot("c1-but-toan-1366");
  await page.setViewportSize({ width: 390, height: 844 });
  await books.first().waitFor();
  await noOverflow("C4 bút toán 390px không tràn ngang");
  await shot("c1-but-toan-390");
  await page.setViewportSize({ width: 1600, height: 900 });
  await books.first().getByRole("button", { name: /^1388/ }).click();
  check(
    "C5 bấm tài khoản trên chữ T thì tô nổi dòng ở bảng",
    (await page.locator("tr[data-highlighted]").count()) === 1,
  );
  await shot("c2-chon-tai-khoan");
  await button("Chuyển sang chế độ chỉnh sửa").first().click();
  await button("Xóa dòng").first().waitFor();
  const rowHeights = await page
    .locator("table[aria-label='Dòng hạch toán'] tbody tr:first-child")
    .locator("input, button")
    .evaluateAll((els) =>
      els
        .filter(
          (el) => el.offsetParent && !el.matches("div:has(> input) button"),
        )
        .map((el) => Math.round(el.getBoundingClientRect().height)),
    );
  check(
    "C6 sửa: các ô trong dòng cao bằng nhau",
    rowHeights.length >= 5 && rowHeights.every((h) => Math.abs(h - 32) <= 1),
    JSON.stringify(rowHeights),
  );
  await shot("c3-sua-but-toan");
  await button("Hủy").last().click();
  await button("Duyệt cả cặp").click();
  check(
    "C7 hộp duyệt nói rõ hai bút toán",
    await seen(page.getByText(/có hai bút toán.*cùng ghi sổ/)),
  );
  await shot("c4-duyet-ca-cap");
  await button("Duyệt").last().click();
  const statusOf = async () =>
    Promise.all(
      pair.map(
        async (e) => (await call("GET", `${JOURNAL}/${e.id}`)).d?.status,
      ),
    );
  const posted = await poll(statusOf, (s) => s.every((x) => x === "POSTED"));
  check(
    "C8 duyệt một lần, cả hai ghi sổ",
    posted.every((x) => x === "POSTED"),
    `${posted}`,
  );
  await go(`journal-entries-finance?tab=posted&open=${first.id}`);
  await button("Hủy cả cặp").click({ timeout: 60000 });
  check(
    "C9 hộp hủy nói rõ hai bút toán",
    await seen(page.getByText(/có hai bút toán.*cùng bị hủy/)),
  );
  await page.getByPlaceholder("Lý do").fill("E2E hủy cặp");
  await button("Xác nhận").last().click();
  const cancelled = await poll(statusOf, (s) =>
    s.every((x) => x === "CANCELLED"),
  );
  check(
    "C10 hủy một lần, cả hai bị hủy",
    cancelled.every((x) => x === "CANCELLED"),
    `${cancelled}`,
  );

  // B. Phiếu xuất và điều chuyển
  for (const [menu, name] of [
    ["Xuất kho", "phieu-xuat"],
    ["Điều chuyển kho", "dieu-chuyen"],
  ]) {
    await go("garage-stock-vouchers");
    await page
      .getByRole("button", { name: "Thao tác khác" })
      .first()
      .click({ timeout: 40000 });
    await button(menu).last().click();
    await page.locator("textarea:visible").first().waitFor();
    await expectSameHeight(`B5 ${name}: mọi ô cao 32px`, 32);
    await shot(`b-${name}`);
  }

  // D. Cửa sổ chọn hóa đơn, mở từ chứng từ liên kết của phiếu dịch vụ
  const cases = await must(
    "đọc phiếu dịch vụ",
    call("GET", "/api/v2/cases-garage?page=1&pageSize=20"),
  );
  const caseRow = (cases.items ?? []).find((row) => !row.isLocked);
  await go(`cases-garage?tab=cases&open=${caseRow?.id}`);
  const drawer = page.getByRole("dialog").first();
  await drawer.waitFor({ timeout: 60000 });
  const edit = drawer.getByRole("button", {
    name: "Chuyển sang chế độ chỉnh sửa",
  });
  if (await seen(edit)) await edit.first().click();
  await drawer
    .getByRole("button", { name: /^Chứng từ liên kết/ })
    .first()
    .click();
  await page.locator(".react-flow__node").first().waitFor({ timeout: 30000 });
  await button("Ghép nối chứng từ").last().click();
  const find = page.getByPlaceholder("Tìm số hóa đơn, đối tác, MST");
  check("D1 cửa sổ chọn hóa đơn có ô tìm", await seen(find));
  const picker = page.getByRole("dialog").last();
  await picker.locator("tbody tr:visible").first().waitFor({ timeout: 20000 });
  await shot("d1-chon-hoa-don");
  const target = (
    await picker
      .locator("tbody tr:visible")
      .nth(1)
      .locator("td")
      .nth(1)
      .innerText()
  )
    .trim()
    .split(/\s+/)
    .pop();
  await find.fill(target ?? "");
  const texts = await poll(
    () => picker.locator("tbody tr:visible").allInnerTexts(),
    (rows) =>
      rows.length > 0 &&
      rows.length < 20 &&
      rows.some((x) => x.includes(target)),
  );
  // Từ khóa có thể nằm ở mã số thuế hay diễn giải, nên đối chiếu với dữ liệu gốc
  const hits = await call(
    "GET",
    `/api/v2/invoices?page=1&pageSize=20&search=${target}`,
  );
  const found = hits.d?.items ?? hits.b?.items ?? [];
  check(
    "D2 gõ số hóa đơn thì chỉ còn hóa đơn khớp",
    found.length > 0 &&
      found.length === texts.length &&
      found.every((x) => JSON.stringify(x).includes(target)),
    `"${target}": bảng ${texts.length} dòng, API ${found.length} dòng`,
  );
  await shot("d2-tim-hoa-don");
} catch (error) {
  await shot("fail").catch(() => undefined);
  check(
    "Kịch bản chạy hết",
    false,
    String(error?.message ?? error).slice(0, 400),
  );
} finally {
  await browser.close();
  await tidy({ call, check }, [
    ...(receiptId ? await revertNoInvoiceSteps(call, [receiptId]) : []),
    ...(issueId
      ? [["hủy phiếu xuất", "POST", `${ISSUES}/${issueId}/cancel`, {}]]
      : []),
    ...(receiptId
      ? [["hủy phiếu nhập", "POST", `${RECEIPTS}/${receiptId}/cancel`, {}]]
      : []),
    ...(itemId
      ? [["xóa mã hàng", "DELETE", `/api/v2/items-garage/${itemId}`]]
      : []),
  ]);
}
process.exit(checker.state.failed ? 1 : 0);
