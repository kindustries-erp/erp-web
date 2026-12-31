// E2E Thuế suất VAT (KINDU-6967). CÓ GHI DB (chỉ dev/demo), tự dọn ở cuối:
// A. trang cài đặt: xem, trùng ngày, ngày đã qua, thêm, sửa, xóa mức 15/01 năm sau; tài khoản chỉ xem.
// B. phiếu bảo hiểm chưa ghi VAT: 8% khi chưa hoàn thành, 10% khi hoàn thành 05/01/2027; in từ bảng; mất mức thuế.
// C. hóa đơn nháp nhập tay điền sẵn mức hôm nay (không gửi, không gọi Viettel).
// Dữ liệu tạm: một vai trò, một tài khoản ai-test-vat-*, một mức thuế, hai phiếu "VT*".
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_CHROME_PATH.
import { randomUUID } from "node:crypto";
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
import { FLOWS } from "./vat-rate-settings.flows.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "vat-rate-settings",
  title: "Thuế suất VAT: cài một chỗ, dùng mọi nơi",
  web: WEB,
  flows: FLOWS,
  dataNote:
    "Mức thuế, phiếu và tài khoản trong ảnh là dữ liệu thử, đã xóa sau khi chạy.",
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const ADMIN = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const RATES = "/api/v2/vat-rate-settings";
const CASES = "/api/v2/cases-garage";
const NEW_DAY = "2027-01-15";
const tag = String(Date.now()).slice(-6);
const call = apiCall(await apiLogin(ADMIN));
const send = async (method, path, body) => {
  const r = await call(method, path, body, { "Idempotency-Key": randomUUID() });
  if (r.status >= 400)
    throw new Error(`${method} ${path} -> ${r.status} ${r.body?.message}`);
  return r.body?.data ?? r.body;
};
/** Hai trình duyệt chạy song song nhưng ảnh đánh số chung: chụp lần lượt. */
let shooting = Promise.resolve();
const shot = (...args) => {
  const next = shooting.then(() => flow.shot(...args));
  shooting = next.catch(() => {});
  return next;
};
const text = async (l) => (await l.innerText()).replace(/\s+/g, " ");
const cases = [];
const opened = [];
const errors = [];
let roleId, userId, editor;

const login = async (email) => {
  const s = await openBrowser({ email });
  opened.push({ browser: s.browser });
  const page = await newSharpPage(s.browser, s.page, {
    width: 1440,
    height: 900,
  });
  opened.at(-1).page = page;
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => errors.push(e.message));
  return page;
};
const btn = (scope, name) =>
  scope
    .getByRole("button", { name, exact: true })
    .locator("visible=true")
    .first();

async function runSettings(page) {
  await page.goto(`${WEB}/vat-rate-settings`, {
    waitUntil: "domcontentloaded",
  });
  const table = page.getByTestId("vat-rate-settings");
  await table.waitFor();
  const all = await text(table);
  flow.check(
    "A",
    "Có mức 8% từ 01/07/2025 đang áp dụng và 10% từ 01/01/2027 sắp áp dụng",
    /01\/01\/2027 10% Sắp áp dụng/.test(all) &&
      /01\/07\/2025 8% Đang áp dụng/.test(all),
    all,
  );
  flow.check(
    "A",
    "Tên trang trên menu và đường dẫn là Thuế suất VAT",
    !(await page.locator("body").innerText()).includes("vat-rate-settings"),
  );
  await shot(
    page,
    "A",
    "open",
    [[null, "Mở Thiết lập chung, chọn Thuế suất VAT"]],
    { show: [table] },
  );

  const form = page.getByTestId("vat-rate-form");
  const dialog = page.getByRole("dialog").filter({ has: form });
  const pickRate = async (rate) => {
    await form.getByRole("combobox", { name: "Thuế suất" }).click();
    await page.getByRole("option", { name: rate, exact: true }).click();
  };
  const dayBox = form.getByLabel("Áp dụng từ ngày").first();
  const pickDay = async (day, nextMonth) => {
    await dayBox.click();
    const grid = page.getByRole("grid").last();
    await grid.waitFor();
    if (nextMonth)
      await page.getByRole("button", { name: "Tháng sau" }).last().click();
    await grid
      .locator("td:not([data-outside])")
      .getByText(String(day), { exact: true })
      .first()
      .click();
  };
  const save = btn(dialog, "Lưu");

  await btn(page, "Thêm mức thuế").click();
  await form.waitFor();
  flow.check("A", "Chưa chọn gì thì nút Lưu mờ", await save.isDisabled());
  await pickRate("5%");
  await pickDay(1, true);
  flow.check(
    "A",
    "Trùng ngày 01/01/2027: báo lỗi, không lưu được",
    (await form.getByText("Ngày này đã có mức thuế.").isVisible()) &&
      (await save.isDisabled()),
  );
  await shot(page, "A", "dup", [[dayBox, "Chọn ngày 01/01/2027"]], {
    show: [form],
  });

  await btn(dialog, "Hủy").click();
  await btn(page, "Thêm mức thuế").click();
  await pickRate("5%");
  await pickDay(new Date().getDate(), false);
  flow.check(
    "A",
    "Ngày hôm nay hoặc đã qua: có cảnh báo, vẫn cho lưu",
    (await form.getByText(/không ở tương lai/).isVisible()) &&
      (await save.isEnabled()),
  );
  await shot(page, "A", "past", [[dayBox, "Chọn ngày hôm nay"]], {
    show: [form],
  });

  await btn(dialog, "Hủy").click();
  await btn(page, "Thêm mức thuế").click();
  await pickRate("5%");
  await pickDay(15, true);
  await shot(page, "A", "add", [
    [form.getByRole("combobox", { name: "Thuế suất" }), "Chọn 5%"],
    [dayBox, "Chọn 15/01/2027"],
    [save, "Bấm Lưu"],
  ]);
  await save.click();
  await form.waitFor({ state: "detached" });
  await table.getByText("15/01/2027").first().waitFor();
  flow.check(
    "A",
    "Thêm 5% từ 15/01/2027: có trong bảng, ghi Sắp áp dụng",
    /15\/01\/2027 5% Sắp áp dụng/.test(await text(table)),
    await text(table),
  );
  const inDb = (await send("GET", RATES)).find(
    (r) => r.effectiveFrom === NEW_DAY,
  );
  flow.check(
    "A",
    "Máy chủ lưu đúng 5% từ 2027-01-15",
    inDb?.rate === 5,
    JSON.stringify(inDb),
  );
  await shot(page, "A", "add", [], {
    show: [table],
    caption: "Bảng sau khi thêm",
  });

  const editBtn = btn(table, "Sửa 15/01/2027");
  await shot(page, "A", "edit", [[editBtn, "Bấm nút bút chì"]], {
    show: [table],
  });
  await editBtn.click();
  await pickRate("0%");
  await shot(page, "A", "edit", [
    [form.getByRole("combobox", { name: "Thuế suất" }), "Đổi thành 0%"],
    [save, "Bấm Lưu"],
  ]);
  await save.click();
  await form.waitFor({ state: "detached" });
  await table.getByText("0%", { exact: true }).first().waitFor();
  flow.check(
    "A",
    "Sửa 5% thành 0%",
    /15\/01\/2027 0% Sắp áp dụng/.test(await text(table)),
    await text(table),
  );

  await btn(table, "Xóa 15/01/2027").click();
  const confirm = page
    .getByRole("dialog")
    .or(page.getByRole("alertdialog"))
    .filter({ hasText: "Xóa mức thuế suất" })
    .last();
  await confirm.waitFor();
  flow.check(
    "A",
    "Xóa phải xác nhận, nêu rõ mức và ngày",
    /0% áp dụng từ 15\/01\/2027/.test(await text(confirm)),
  );
  await shot(page, "A", "remove", [[btn(confirm, "Xóa"), "Bấm Xóa"]], {
    show: [confirm],
  });
  await btn(confirm, "Xóa").click();
  await table.getByText("15/01/2027").first().waitFor({ state: "detached" });
  flow.check(
    "A",
    "Xóa xong bảng còn đúng hai mức ban đầu",
    (await send("GET", RATES)).length === 2,
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(500);
  flow.check(
    "A",
    "Điện thoại: trang không tràn ngang",
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    ),
  );
}

async function runReadOnly(page) {
  await page.goto(`${WEB}/vat-rate-settings`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByTestId("vat-rate-settings").waitFor();
  flow.check(
    "A",
    "Tài khoản không có quyền sửa: xem được, không có nút Thêm, Sửa, Xóa",
    (await page
      .getByRole("button", { name: /^(Thêm mức thuế|Sửa |Xóa \d)/ })
      .count()) === 0,
  );
  await shot(page, "A", "open", [], {
    show: [page.getByTestId("vat-rate-settings")],
    caption: "Người không có quyền sửa: không có nút",
  });
  const r = await call("POST", RATES, { rate: 5, effectiveFrom: NEW_DAY });
  flow.check(
    "A",
    "Gọi thẳng máy chủ khi không có quyền: bị từ chối",
    r.status === 403,
    r.status,
  );
}

async function createCase(suffix, completedAt) {
  const c = await send("POST", CASES, {
    licensePlate: `VT${suffix}-${tag}`,
    customerName: `Khách thử VAT ${suffix}`,
    customerPhone: `09${String(Date.now() + cases.length).slice(-8)}`,
    services: [
      {
        productTypeCode: "DV",
        productName: "Sơn thân vỏ (thử)",
        unitName: "Công",
        quantity: 1,
        unitPrice: 10_000_000,
      },
    ],
    quote: {
      isInsuranceVehicle: true,
      insurerName: "Bảo hiểm E2E",
      insuranceSplitWithTax: true,
      deductibleAmount: 1_000_000,
    },
  });
  cases.push(c);
  if (completedAt) await send("PATCH", `${CASES}/${c.id}`, { completedAt });
  const d = await send("GET", `${CASES}/${c.id}`);
  return {
    ...c,
    amounts: [
      d.totalAmountWithTax,
      d.insurerReceivableAmount,
      d.customerReceivableAmount,
    ].map(Number),
  };
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** Danh sách phía sau là dữ liệu thật: làm mờ. Chặn hộp thoại in để không treo trình duyệt. */
const prepare = async (page) => {
  await page.addStyleTag({
    content: `main tbody td, main tfoot td { filter: blur(7px) !important; }
    [data-testid="garage-case-print-frame"] td { filter: none !important; }`,
  });
  await page.evaluate(() => {
    window.print = () => {};
    window.__prints = 0;
    new MutationObserver((records) => {
      for (const r of records)
        for (const n of r.addedNodes)
          if (n instanceof HTMLIFrameElement) {
            window.__prints++;
            n.addEventListener("load", () => {
              if (n.contentWindow) n.contentWindow.print = () => {};
            });
          }
    }).observe(document.body, { childList: true, subtree: true });
  });
};
const totals = (page) => page.getByTestId("garage-case-entry-totals").first();
const openCase = async (page, c) => {
  await page.goto(
    `${WEB}/cases-garage?tab=cases&open=${encodeURIComponent(c.caseCode)}`,
    { waitUntil: "domcontentloaded" },
  );
  await prepare(page);
  await totals(page).waitFor({ timeout: 45000 });
  await page.waitForTimeout(800);
};
const showSheet = (page, on) =>
  page.evaluate((show) => {
    document.querySelector(
      '[data-testid="garage-case-print-frame"]',
    ).style.cssText = show
      ? "display:block;position:fixed;inset:0;z-index:99999;overflow:auto;background:#fff;padding:24px;color:#000"
      : "";
  }, on);

async function runCases(page) {
  const c8 = await createCase("A");
  const c10 = await createCase("B", "2027-01-05T03:00:00.000Z");
  flow.check(
    "B",
    "Máy chủ, chưa hoàn thành: 10.800.000, bảo hiểm 9.720.000, khách 1.080.000",
    same(c8.amounts, [10_800_000, 9_720_000, 1_080_000]),
    c8.amounts.join(", "),
  );
  flow.check(
    "B",
    "Máy chủ, hoàn thành 05/01/2027: 11.000.000, bảo hiểm 9.900.000, khách 1.100.000",
    same(c10.amounts, [11_000_000, 9_900_000, 1_100_000]),
    c10.amounts.join(", "),
  );
  for (const [node, c, want, rate] of [
    ["r8", c8, ["9.720.000", "1.080.000"], 8],
    ["r10", c10, ["9.900.000", "1.100.000"], 10],
  ]) {
    await openCase(page, c);
    const got = await text(totals(page));
    flow.check(
      "B",
      `Màn hình phiếu mức ${rate}% khớp máy chủ`,
      want.every((x) => got.includes(x)),
      got,
    );
    await totals(page).scrollIntoViewIfNeeded();
    await shot(page, "B", node, [[null, "Mở phiếu, xem khối tổng tiền"]], {
      show: [totals(page)],
    });
  }

  await page.goto(
    `${WEB}/cases-garage?tab=cases&search=${encodeURIComponent(c10.caseCode)}`,
    { waitUntil: "domcontentloaded" },
  );
  const search = page.getByPlaceholder(/^Tìm số chứng từ/).first();
  await search.waitFor({ timeout: 40000 });
  await search.fill(c10.caseCode);
  const row = page
    .locator("tbody tr")
    .filter({ hasText: c10.caseCode })
    .first();
  await row.waitFor();
  await prepare(page);
  await row.hover();
  await row
    .getByRole("button", { name: "Thao tác khác" })
    .first()
    .click({ force: true });
  await page
    .getByText("Báo giá sửa chữa", { exact: true })
    .locator("visible=true")
    .last()
    .click();
  const sheet = page.getByTestId("garage-repair-quote-print-sheet");
  await sheet.waitFor({ state: "attached" });
  await page.waitForTimeout(600);
  await showSheet(page, true);
  const printed = (await text(sheet)).replace(/,/g, ".");
  flow.check(
    "B",
    "In từ bảng danh sách: có thuế 10% (9.900.000, 1.100.000, 11.000.000)",
    ["9.900.000", "1.100.000", "11.000.000"].every((x) => printed.includes(x)),
    printed.slice(-160),
  );
  const split = sheet.getByTestId("print-settlement-split");
  await split.scrollIntoViewIfNeeded();
  await shot(
    page,
    "B",
    "print",
    [[null, "Ở dòng phiếu, bấm Thao tác khác, chọn Báo giá sửa chữa"]],
    { show: [split] },
  );

  await page.route(`**${RATES}`, (r) => r.abort());
  await openCase(page, c10);
  flow.check(
    "B",
    "Chưa tải được mức thuế: khối tổng cảnh báo số đang thiếu thuế",
    /Chưa tải được thuế suất VAT nên các số sau thuế đang thiếu thuế/.test(
      await text(totals(page)),
    ),
  );
  await shot(
    page,
    "B",
    "miss",
    [[null, "Mở phiếu, đọc cảnh báo ở khối tổng"]],
    { show: [totals(page)] },
  );
  await page
    .getByRole("button", { name: /In báo giá/ })
    .first()
    .click();
  await page.getByText("Báo giá sửa chữa", { exact: true }).last().click();
  const toast = page
    .getByText(/Chưa tải được thuế suất VAT nên chưa in được/)
    .first();
  const blocked = await toast
    .waitFor({ timeout: 8000 })
    .then(() => true)
    .catch(() => false);
  flow.check(
    "B",
    "Chưa tải được mức thuế: báo lỗi, không in ra bản thiếu thuế",
    blocked && (await page.evaluate(() => window.__prints)) === 0,
  );
  await shot(page, "B", "miss", [[null, "Bấm In báo giá, đọc thông báo"]], {
    show: [toast],
    keepToast: true,
  });
  await page.unroute(`**${RATES}`);
}

async function runDraft(page) {
  await page.goto(`${WEB}/invoices-finance?tab=drafts`, {
    waitUntil: "domcontentloaded",
  });
  await page.addStyleTag({
    content: "main tbody td, main tfoot td { filter: blur(7px) !important; }",
  });
  await page.getByTestId("einvoice-draft-create").click();
  await page.getByRole("button", { name: "Nhập tay" }).click();
  // Danh sách mở ra thì hộp thoại bị ẩn khỏi cây trợ năng, nên dò cả phần tử ẩn.
  const tax = page
    .getByRole("combobox", { name: /^Thuế suất/, includeHidden: true })
    .last();
  await tax.waitFor();
  await page.waitForTimeout(500);
  const value = `${await text(tax)} ${await tax.inputValue().catch(() => "")}`;
  flow.check(
    "C",
    "Dòng mới điền sẵn mức hôm nay 8%",
    value.includes("8%"),
    value,
  );
  await tax.scrollIntoViewIfNeeded();
  await shot(page, "C", "create", [[null, "Bấm tạo nháp, chọn Nhập tay"]], {
    show: [tax],
  });
  await tax.click();
  await page.getByRole("option").first().waitFor();
  const options = (await page.getByRole("option").allInnerTexts()).map((o) =>
    o.trim(),
  );
  flow.check(
    "C",
    "Ô Thuế suất có 10%, 8%, 5%, 0%",
    ["10%", "8%", "5%", "0%"].every((r) => options.includes(r)),
    options.join(", "),
  );
  await shot(page, "C", "rates", [[tax, "Bấm ô Thuế suất"]], {
    show: [page.getByRole("option").last()],
  });
}

try {
  const role = await send("POST", "/api/v2/rbac-roles", {
    name: `E2E VAT ${tag}`,
  });
  roleId = role.id;
  await send("PATCH", `/api/v2/rbac-roles/${roleId}/permissions`, {
    permissions: ["read", "update"].map((action) => ({
      resource: "company_profile",
      action,
    })),
  });
  editor = `ai-test-vat-${tag}@example.com`;
  userId = (
    await send("POST", "/api/v2/users-management", {
      email: editor,
      password: process.env.E2E_PASSWORD,
    })
  ).id;
  await send("PATCH", `/api/v2/rbac-roles/${roleId}/users`, {
    userIds: [userId],
  });
  const [settingsPage, adminPage] = await Promise.all([
    login(editor),
    login(ADMIN),
  ]);
  // Mức thử áp dụng từ 15/01/2027 nên không đụng số của phiếu (hôm nay và 05/01/2027).
  const parts = await Promise.allSettled([
    runSettings(settingsPage),
    runReadOnly(adminPage)
      .then(() => runCases(adminPage))
      .then(() => runDraft(adminPage)),
  ]);
  const broken = parts.filter((p) => p.status === "rejected");
  if (broken.length)
    throw new Error(broken.map((p) => p.reason?.message).join(" | "));
  flow.check(
    "A",
    "Không có lỗi JavaScript",
    errors.length === 0,
    errors.join(" | "),
  );
} catch (error) {
  flow.check("A", "Chạy hết kịch bản", false, error?.message);
  await flow.shotError(...opened.map((o) => o.page));
} finally {
  const drop = async (label, method, path, as = call) => {
    const r = await as(method, path);
    if (r.status >= 400) console.log(`CHƯA DỌN ${label}: ${r.status}`);
  };
  const left = (await call("GET", RATES)).body?.data?.find(
    (r) => r.effectiveFrom === NEW_DAY,
  );
  if (left && editor)
    await drop(
      "mức thuế thử",
      "DELETE",
      `${RATES}/${left.id}`,
      apiCall(await apiLogin(editor)),
    );
  for (const c of cases) {
    await drop(`phiếu ${c.caseCode}`, "DELETE", `${CASES}/${c.id}`);
    if (c.customerId)
      await drop(
        "khách thử",
        "DELETE",
        `/api/v2/customers-garage/${c.customerId}`,
      );
  }
  if (roleId)
    await drop("vai trò thử", "DELETE", `/api/v2/rbac-roles/${roleId}`);
  if (userId)
    await drop(
      "tài khoản thử",
      "POST",
      `/api/v2/users-management/${userId}/deactivate`,
    );
  await Promise.all(opened.map((o) => o.browser.close()));
}
process.exit(await flow.finish());
