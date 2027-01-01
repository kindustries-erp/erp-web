// E2E giá trị sau điều chỉnh của hóa đơn V2 (/invoices-finance): ghép hóa đơn điều chỉnh tăng, giảm vào hóa đơn gốc
// (ghép nhanh, tự chọn hóa đơn gốc, xem trước), cột và drawer của hóa đơn gốc, chặn cấn tiền vào hóa đơn điều chỉnh,
// bỏ ghép có lý do, chuyển tiền sang hóa đơn thay thế, mobile.
// CÓ GHI DB: chỉ chạy trên DB dev/demo. Tự tạo hóa đơn và mượn một dòng thu còn dư; `finally` gỡ cấn trừ, bỏ ghép,
// xóa mềm hóa đơn và kiểm dòng thu trở về số cũ.
// Chạy: bun run e2e:invoice-adjusted-value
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

requireEnv();
const ADMIN = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const INVOICES = "/api/v2/invoices";
const MATCHES = `${INVOICES}/adjustment-matches`;
const NETOFF = "/api/v2/netoff-flow-finance";
const VOUCHERS = "/api/v2/cashflow-vouchers-management";

const { state, check } = makeChecker();
const call = apiCall(await apiLogin(ADMIN));
const get = async (path) => {
  const res = await call("GET", path);
  if (res.status !== 200) throw new Error(`GET ${path}: ${res.status}`);
  return res.body.data ?? res.body;
};
const command = (path, body = {}) =>
  call("POST", path, body, { "Idempotency-Key": randomUUID() });
const vn = (n) => Number(n).toLocaleString("vi-VN");
const compact = (text) => text.replace(/\s+/g, " ");

// ---------- Dữ liệu thử ----------
const stamp = String(Date.now() % 1_000_000_000);
const TAX = `E2E${stamp}`;
const no = (suffix) => `${stamp}${suffix}`;
const INVOICE_DATE = "2026-12-15";
const created = [];
const item = (description, quantity, unitPrice, amount) => ({
  description,
  unit: "Cái",
  quantity,
  unitPrice,
  preVatAmount: amount,
  vatRate: 0,
  vatAmount: 0,
  totalAmount: amount,
});
const createInvoice = async (suffix, total, taxInvoiceStatus, extra = {}) => {
  const res = await call("POST", INVOICES, {
    invoiceNo: no(suffix),
    serialNo: "E2E26",
    invoiceDate: INVOICE_DATE,
    direction: "OUT",
    sellerName: "E2E bên bán",
    sellerTaxCode: "E2ESELLER",
    buyerName: `E2E khách ${stamp}`,
    buyerTaxCode: TAX,
    preVatAmount: total,
    vatAmount: 0,
    totalAmount: total,
    taxInvoiceStatus,
    ...extra,
  });
  const invoice = res.body?.data ?? res.body;
  if (!invoice?.id)
    throw new Error(
      `Tạo HĐ ${suffix}: ${res.status} ${JSON.stringify(res.body)}`,
    );
  created.push(invoice.id);
  return { id: invoice.id, no: no(suffix) };
};
const sourceOf = async (id) => (await get(`${NETOFF}/sources/${id}`)).source;
const allocationsOf = (id) => get(`${NETOFF}/targets/${id}/allocations`);
const findCash = async (need) => {
  const list = await get(`${VOUCHERS}?transactionType=IN&pageSize=200`);
  for (const row of list.items) {
    if (row.amount < need) continue;
    const source = await sourceOf(row.id).catch(() => null);
    if (source && !source.blockedReason && !source.journalPosted)
      if (source.remaining >= need) return { id: row.id, ...source };
  }
  throw new Error(`Không có dòng thu còn dư ${need}`);
};
const pay = (cashId, invoiceId, amount) =>
  command(`${NETOFF}/allocations`, {
    lines: [
      { sourceId: cashId, targetType: "INVOICE", targetId: invoiceId, amount },
    ],
  });

let browser;
let cash;
try {
  const original = await createInvoice("1", 100_000, 5, {
    items: [
      item("E2E lọc dầu", 2, 30_000, 60_000),
      item("E2E nhớt", 1, 40_000, 40_000),
    ],
  });
  const up = await createInvoice("2", 30_000, 3, {
    relatedInvoiceNo: original.no,
    relatedSerialNo: "E2E26",
    items: [
      item(
        "Điều chỉnh tăng số lượng của hàng hóa, dịch vụ: E2E lọc dầu",
        1,
        30_000,
        30_000,
      ),
    ],
  });
  const down = await createInvoice("3", -5_000, 3, {
    items: [
      item(
        "Điều chỉnh giảm đơn giá của hàng hóa, dịch vụ: E2E nhớt",
        1,
        -5_000,
        -5_000,
      ),
    ],
  });
  const replaced = await createInvoice("4", 50_000, 1);
  cash = await findCash(150_000);
  const paid = await pay(cash.id, original.id, 100_000);
  const paidOld = await pay(cash.id, replaced.id, 50_000);
  check(
    "A1 tạo hóa đơn thử và thu tiền",
    paid.status < 300 && paidOld.status < 300,
    `${paid.status} ${paidOld.status} từ ${cash.code}`,
  );
  // Cổng thuế báo bị thay thế sau khi đã thu tiền.
  await call("PATCH", `${INVOICES}/${replaced.id}`, { taxInvoiceStatus: 4 });
  const replacement = await createInvoice("5", 40_000, 2, {
    relatedInvoiceNo: replaced.no,
    relatedSerialNo: "E2E26",
  });

  const session = await openBrowser({ email: ADMIN });
  browser = session.browser;
  const { page } = session;
  // Bảng mở ở "tháng này": đứng ở ngày của hóa đơn thử
  await page.clock.setFixedTime(new Date(`${INVOICE_DATE}T10:00`));
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(90000);
  const drawer = () => page.locator('[role="dialog"]').last();
  const shot = (name) =>
    page.screenshot({ path: `${SHOTS}invoice-adjusted-${name}.png` });
  const open = async (invoice) => {
    await page.goto(
      `${WEB}/invoices-finance?overlay=${encodeURIComponent(`invoice:${invoice.id}`)}`,
      { waitUntil: "domcontentloaded" },
    );
    await drawer()
      .getByText(new RegExp(`Hóa đơn (mua vào|bán ra): ${invoice.no}`))
      .first()
      .waitFor({ timeout: 60000 });
  };
  const button = (name, exact = true) =>
    drawer().getByRole("button", { name, exact }).first();
  const section = async (name, run) => {
    try {
      await run();
    } catch (e) {
      check(`${name} không lỗi bất ngờ`, false, e.message);
      await shot(`fail-${name[0]}`).catch(() => {});
    }
  };
  const posted = (part) =>
    page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        r.url().includes(part) &&
        !r.request().postData()?.includes('"dryRun":true'),
    );
  const amounts = async () =>
    compact(await drawer().getByTestId("invoice-amounts").innerText());

  await section("B ghép nhanh", async () => {
    await open(up);
    check(
      "B1 hóa đơn điều chỉnh chưa ghép có cảnh báo",
      await drawer()
        .getByText("HĐ điều chỉnh này chưa được ghép nên chưa tính vào HĐ gốc")
        .first()
        .isVisible(),
    );
    await button("Ghép").click();
    const done = posted("/adjustment-matches");
    await page
      .getByRole("button", { name: "Ghép", exact: true })
      .last()
      .click();
    check("B2 ghép nhanh từ khối Hóa đơn liên quan", (await done).ok());
    await drawer()
      .getByText(`Đã tính vào HĐ gốc ${original.no}, không cộng lần hai`)
      .first()
      .waitFor();
    check("B3 hóa đơn điều chỉnh dẫn về hóa đơn gốc", true);
    await shot("matched");
  });

  await section("C ghép tự chọn", async () => {
    await open(down);
    await button("Ghép vào HĐ gốc").click();
    const row = page.getByTestId(`match-row-${down.no}`);
    await row.waitFor();
    check(
      "C1 không gợi ý được thì nêu lý do và không chọn sẵn",
      /Chưa tìm được HĐ gốc/.test(await row.innerText()) &&
        (await row.getByRole("checkbox").isDisabled()),
    );
    await row.getByRole("button", { name: /Chọn HĐ gốc/ }).click();
    await page
      .getByPlaceholder("Tìm số HĐ, ký hiệu, đối tác...")
      .fill(original.no);
    await page
      .getByRole("button", { name: `Chọn E2E26-${original.no}` })
      .or(
        page.getByRole("button", {
          name: new RegExp(`^Chọn .*${original.no}$`),
        }),
      )
      .first()
      .click();
    await row.getByText("Tự chọn").waitFor();
    check(
      "C2 chọn hóa đơn gốc thì hiện giá trị sau điều chỉnh",
      (await row.innerText()).includes("125.000"),
      compact(await row.innerText()),
    );
    await shot("picked");
    await page.getByRole("button", { name: "Xem trước (1)" }).click();
    await page.getByText("Hóa đơn gốc sau khi ghép").waitFor();
    const preview = compact(await drawer().innerText());
    check(
      "C3 xem trước: sau điều chỉnh 125.000, còn lại 25.000",
      /125\.000.*100\.000.*25\.000/.test(preview),
    );
    await shot("preview");
    const done = posted("/adjustment-matches");
    await page.getByRole("button", { name: "Ghép 1 hóa đơn" }).click();
    check("C4 ghép từ màn Ghép hóa đơn điều chỉnh", (await done).ok());
  });

  await section("D hóa đơn gốc", async () => {
    await open(original);
    const text = await amounts();
    check(
      "D1 khối số tiền: 100.000 +30.000 −5.000 = 125.000, đã thu 100.000, còn 25.000",
      /100\.000.*30\.000.*5\.000.*125\.000.*100\.000.*25\.000/.test(text),
      text,
    );
    const table = drawer().locator("table").first();
    await table.getByText("SL sau ĐC").waitFor();
    const heads = (await table.locator("thead th").allInnerTexts()).map((h) =>
      h.trim(),
    );
    const at = (name) => heads.findIndex((h) => h.startsWith(name));
    const cellsOf = async (name) =>
      (
        await table
          .locator("tbody tr", { hasText: name })
          .first()
          .locator("td")
          .allInnerTexts()
      ).map(compact);
    const pick = (cells) =>
      ["± SL", "SL sau ĐC", "± Tiền", "Tiền sau ĐC"].map(
        (name) => cells[at(name)],
      );
    const filter = pick(await cellsOf("E2E lọc dầu"));
    const oil = pick(await cellsOf("E2E nhớt"));
    check(
      "D2 tăng số lượng: số lượng 3, tiền 90.000",
      filter[1] === "3" && filter[3].includes("90.000"),
      filter.join(" | "),
    );
    check(
      "D3 giảm đơn giá: số lượng giữ 1, tiền 35.000",
      oil[1] === "1" && oil[3].includes("35.000"),
      oil.join(" | "),
    );
    await shot("original");
  });

  await section("E bảng", async () => {
    await page.goto(`${WEB}/invoices-finance?tab=out`, {
      waitUntil: "domcontentloaded",
    });
    await page
      .getByPlaceholder(/Số HĐ, ký hiệu, đối tác, MST/)
      .first()
      .fill(TAX);
    // Số hóa đơn đứng đầu ô; các hóa đơn liên quan cũng hiện số này ở dòng dưới.
    const rowOf = (invoice) =>
      page
        .locator("table tbody tr")
        .filter({
          has: page
            .locator("td:nth-child(4)")
            .filter({ hasText: new RegExp(`^\\s*${invoice.no}`) }),
        })
        .first();
    await rowOf(original).waitFor({ timeout: 60000 });
    await page.waitForFunction(
      () => document.querySelectorAll("table tbody tr").length <= 6,
    );
    // Cụm thu chi chỉ hiện sẵn ở chế độ Kiểm toán / Đối soát
    await page
      .locator('button[aria-haspopup="dialog"][aria-label*="hế độ xem"]')
      .first()
      .click();
    await page.getByRole("option", { name: /Kiểm toán/ }).click();
    await page
      .locator("table thead th", { hasText: "Đã thu/chi" })
      .waitFor({ timeout: 20000 });
    const heads = (await page.locator("table thead th").allTextContents()).map(
      (h) => h.trim(),
    );
    const at = (name) => heads.findIndex((h) => h.startsWith(name));
    const names = [
      "Tổng tiền",
      "(±) Điều chỉnh",
      "Sau điều chỉnh",
      "Đã thu/chi",
      "Còn lại",
      "Thu/chi vượt",
    ];
    check(
      "E1 đủ 6 cột theo thứ tự",
      names.every((n, i) => at(n) > (i ? at(names[i - 1]) : -1)),
      names.map(at).join(),
    );
    const cells = (await rowOf(original).locator("td").allInnerTexts()).map(
      compact,
    );
    const shown = names.map((n) => cells[at(n)]);
    check(
      "E2 dòng hóa đơn gốc đọc ngang khớp",
      [100_000, 25_000, 125_000, 100_000, 25_000].every((v, i) =>
        shown[i].includes(vn(v)),
      ),
      shown.join(" | "),
    );
    const upText = compact(await rowOf(up).innerText());
    check(
      "E3 hóa đơn điều chỉnh đã ghép trỏ về hóa đơn gốc",
      upText.includes(`→ HĐ ${original.no}`),
      upText,
    );
    const total = await get(
      `${INVOICES}?direction=OUT&partner_tax_code=${TAX}&search=${TAX}&pageSize=50`,
    );
    const sum = (key) => total.items.reduce((s, i) => s + (i[key] ?? 0), 0);
    check(
      "E4 tổng Sau điều chỉnh bằng tổng các hóa đơn còn hiệu lực",
      sum("effectiveAmount") === 165_000,
      sum("effectiveAmount"),
    );
    await shot("table");

    await page.getByTestId("invoices-sync-menu").click();
    await page.getByText("Ghép hóa đơn điều chỉnh").first().click();
    await drawer()
      .getByText(/Chọn tất cả|Không còn hóa đơn điều chỉnh nào/)
      .first()
      .waitFor();
    check(
      "E5 mở màn ghép từ menu trang, hóa đơn đã ghép không còn trong danh sách",
      (await page.getByTestId(`match-row-${up.no}`).count()) === 0,
    );
  });

  await section("F cấn trừ", async () => {
    const blocked = await pay(cash.id, up.id, 1_000);
    check(
      "F1 hóa đơn điều chỉnh đã ghép không nhận tiền, nêu hóa đơn gốc",
      blocked.status === 400 &&
        JSON.stringify(blocked.body).includes(original.no),
      blocked.body?.message,
    );
    const over = await pay(cash.id, original.id, 25_001);
    check("F2 cấn vượt giá trị sau điều chỉnh bị chặn", over.status === 400);
  });

  await section("G bỏ ghép", async () => {
    await open(up);
    await button("Bỏ ghép").click();
    const confirm = page
      .getByRole("button", { name: "Bỏ ghép", exact: true })
      .last();
    await confirm.click();
    check(
      "G1 thiếu lý do thì không bỏ ghép",
      await page.getByText("Vui lòng nhập lý do").isVisible(),
    );
    await page.getByLabel("Lý do bỏ ghép").fill("E2E ghép nhầm");
    const done = posted("/cancel");
    await confirm.click();
    check("G2 bỏ ghép khi có lý do", (await done).ok());
    const after = await get(`${INVOICES}/${original.id}`);
    check(
      "G3 hóa đơn gốc trở về giá trị trước, thu vượt 5.000",
      after.effectiveAmount === 95_000 && after.overpaidAmount === 5_000,
      `${after.effectiveAmount} / ${after.overpaidAmount}`,
    );
  });

  await section("H chuyển tiền", async () => {
    await open(replaced);
    await drawer()
      .getByRole("tab", { name: "Chứng từ liên kết", exact: true })
      .first()
      .click();
    await drawer()
      .getByRole("tab", { name: /^Cấn trừ/ })
      .first()
      .click();
    await button(`Chuyển tiền sang HĐ ${replacement.no}`).click();
    const submit = page.getByRole("button", {
      name: "Chuyển tiền",
      exact: true,
    });
    await page.getByText("Trả về dòng tiền").waitFor();
    const text = compact(await drawer().innerText());
    check(
      "H1 xem trước: gỡ 50.000, cấn 40.000, trả về 10.000",
      /50\.000.*40\.000.*10\.000/.test(text),
      text,
    );
    await shot("transfer");
    const done = posted("/netoff-flow-finance/allocations");
    await submit.click();
    check("H2 chuyển tiền trong một lệnh", (await done).ok());
    const [oldSide, newSide, source] = await Promise.all([
      allocationsOf(replaced.id),
      allocationsOf(replacement.id),
      sourceOf(cash.id),
    ]);
    check(
      "H3 hóa đơn cũ hết tiền, hóa đơn mới đủ, dòng tiền nhận lại 10.000",
      oldSide.items.length === 0 &&
        newSide.extraData.remaining === 0 &&
        source.used === cash.used + 140_000,
      `${oldSide.items.length} / ${newSide.extraData.remaining} / ${source.used - cash.used}`,
    );
  });

  await section("I mobile", async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(original);
    await drawer().getByTestId("invoice-amounts").waitFor();
    const overflow = () =>
      page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
    const first = await overflow();
    await shot("mobile");
    await open(up);
    await button("Ghép").waitFor();
    check(
      "I1 mobile không tràn ngang",
      first <= 0 && (await overflow()) <= 0,
      first,
    );
  });
} catch (e) {
  check("Chạy không lỗi bất ngờ", false, e.message);
} finally {
  await browser?.close();
  const problems = [];
  const clean = async (name, run) => {
    const res = await run().catch((e) => ({ status: 0, body: e.message }));
    if (!(res.status >= 200 && res.status < 300))
      problems.push(`${name}: ${res.status} ${JSON.stringify(res.body)}`);
  };
  for (const id of created) {
    const { items } = await allocationsOf(id).catch(() => ({ items: [] }));
    for (const allocation of items)
      await clean("gỡ cấn trừ", () =>
        command(`${NETOFF}/allocations/${allocation.id}/reverse`),
      );
    const { relations = [] } = await get(`${INVOICES}/${id}`).catch(() => ({}));
    for (const relation of relations)
      if (relation.role === "ADJUSTED_BY" && relation.matchId)
        await clean("bỏ ghép", () =>
          command(`${MATCHES}/${relation.matchId}/cancel`, {
            reason: "E2E dọn dữ liệu",
          }),
        );
  }
  for (const id of created)
    await clean("xóa hóa đơn", () => call("DELETE", `${INVOICES}/${id}`));
  const back = cash ? await sourceOf(cash.id) : null;
  check(
    "Z dọn xong, dòng tiền về số cũ",
    problems.length === 0 && (!cash || back.used === cash.used),
    problems.join("; "),
  );
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
