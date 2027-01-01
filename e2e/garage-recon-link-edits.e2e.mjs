/* global document, getComputedStyle */
// E2E API và trình duyệt: đổi, gỡ sao kê và hóa đơn đã gắn ở trang đối soát garage, rồi hoàn tác. CÓ GHI DB (chỉ dev/demo), tự dọn.
// Chạy: bun e2e/garage-recon-link-edits.e2e.mjs (cần E2E_API_URL, E2E_PASSWORD)
import process from "node:process";
import {
  SHOTS,
  WEB,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";
import { openSettlementFixture, vnd } from "./garage-settlement-fixture.mjs";

requireEnv();
const RECON = "/api/v2/cashflow-garage/reconciliation";
const CLEAR = "__CLEAR__";
const checker = makeChecker();
const fixture = await openSettlementFixture(
  "garage-recon-link-edits",
  "ai-test-admin@example.com",
);
const { send, today } = fixture;

let caseIds;
const open = () => send("POST", `${RECON}/web-sessions`, { caseIds });
const rowsOf = (view, key) => view.sheets.find((s) => s.key === key).rows;
/** Hàng của khoản khách: khóa và ô. */
const customerRow = (view) => {
  const rows = rowsOf(view, view.sheets[0].key);
  const i = rows.findIndex((r) => r.category === "Thu khách hàng");
  return { id: view.rowIds[i], line: rows[i] };
};
const linksOf = async () => {
  const { line } = customerRow(await open());
  return [line.statementCode, line.invoiceCode].map((v) => v || "-").join(" ");
};
/** Điền vào hàng của khách, kiểm tra, ghi hết; trả lô và lời của bản xem trước. */
async function write(cells) {
  const view = await open();
  const { id, line } = customerRow(view);
  const { caseCode, category, party } = line;
  const { version } = await send(
    "PUT",
    `${RECON}/web-sessions/${view.id}/draft`,
    {
      version: view.version,
      rows: [{ id, caseCode, category, party, cells }],
    },
  );
  const out = await send("POST", `${RECON}/web-sessions/${view.id}/preview`, {
    version,
  });
  if (out.errors.length) throw new Error(JSON.stringify(out.errors));
  await send("POST", `${RECON}/${out.batchId}/apply`, {
    changeIds: out.changes.map((c) => c.id),
  });
  const said = out.review.groups
    .flatMap((g) => g.rows.flatMap((r) => r.messages.map((m) => m.text)))
    .join("; ");
  return { batchId: out.batchId, said };
}
const revert = (id) => send("POST", `${RECON}/${id}/revert`, { dryRun: false });

/** Trên trang: thẻ thông tin, đổi sao kê đang gắn, đánh dấu và lọc hàng đã sửa, bỏ thay đổi, đổi chỗ cột. */
async function checkOnPage(caseId, saved, other) {
  const { browser, page } = await openBrowser({
    email: "ai-test-admin@example.com",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const shot = (name) =>
    page.screenshot({ path: `${SHOTS}/recon-link-edits-${name}.png` });
  try {
    await page.goto(`${WEB}/garage-reconciliation?caseId=${caseId}`);
    const grid = page.getByTestId("reconciliation-sheet-grid");
    await grid.waitFor({ timeout: 30000 });
    const cell = grid
      .locator('td[data-key="statementCode"]')
      .filter({ hasText: saved });
    const spot = { position: { x: 20, y: 12 } };
    await cell.scrollIntoViewIfNeeded();
    await cell.click(spot);
    const card = page.locator("[data-sheet-row-card]");
    await card.waitFor();
    checker.check(
      "chọn ô thì hiện thẻ thông tin của hàng",
      (await card.innerText()).includes(saved),
    );
    await shot("1-the");
    await cell.dblclick(spot);
    const panel = page.locator("[data-v2-combobox-panel]");
    await panel.waitFor();
    await page.waitForTimeout(600);
    const [a, b] = [await card.boundingBox(), await panel.boundingBox()];
    checker.check(
      "thẻ không chồng lên danh sách",
      a.x + a.width <= b.x || b.x + b.width <= a.x,
      JSON.stringify([a, b]),
    );
    checker.check(
      "danh sách cùng nền với bảng",
      await panel.evaluate((el) => {
        const box = getComputedStyle(
          el.closest("[role=dialog]") ?? el.parentElement,
        ).backgroundColor;
        const probe = document.createElement("i");
        probe.style.background = "var(--surface)";
        document.body.append(probe);
        const surface = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return box === surface;
      }),
    );
    await shot("2-danh-sach");
    await panel.getByRole("option").filter({ hasText: other }).click();
    const edited = page.getByRole("button", { name: "Hàng đã sửa (1)" });
    await edited.waitFor();
    const changed = grid.locator("[data-changed-mark]").locator("..");
    checker.check(
      "ô đã sửa ghi mã cũ trong gợi ý",
      (await changed.getAttribute("title")).includes(saved),
    );
    await edited.click();
    checker.check(
      "lọc còn đúng một hàng đã sửa",
      (await grid.locator('td[data-key="statementCode"]').count()) === 1,
    );
    await shot("3-da-sua");
    await changed.click({ button: "right", position: { x: 20, y: 12 } });
    await shot("4-menu");
    await page
      .getByRole("menuitem", { name: "Bỏ thay đổi ở hàng này" })
      .click();
    await page.getByRole("button", { name: "Hàng đã sửa (0)" }).waitFor();
    await cell.waitFor();
    checker.check("bỏ thay đổi thì về mã cũ", true);
    const head = grid.locator("[data-col-header]");
    const names = () =>
      grid
        .locator("tbody tr")
        .filter({ hasText: saved })
        .locator("td[data-key]")
        .evaluateAll((all) => all.map((td) => td.dataset.key));
    const before = await names();
    await head.nth(3).click({ button: "right" });
    await page.getByRole("menuitem", { name: "Chuyển sang phải" }).click();
    await page.waitForTimeout(300);
    const after = await names();
    await shot("5-doi-cot");
    checker.check(
      "chuyển cột sang phải",
      before.length > 0 && before[3] === after[4] && before[4] === after[3],
      `${before.slice(2, 6)} -> ${after.slice(2, 6)}`,
    );
    checker.check(
      "chọn mục chuột phải xong thì lưới vẫn nhận phím",
      await grid.evaluate((el) => el.contains(document.activeElement)),
      await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 90)),
    );
    await page.keyboard.press("Control+Shift+PageDown");
    await page.waitForTimeout(300);
    checker.check(
      "phím chuyển sang sheet kế tiếp",
      (await page
        .getByRole("tab", { name: "Thông tin phiếu" })
        .getAttribute("aria-selected")) === "true",
    );
  } finally {
    checker.check("trang không có lỗi", !errors.length, errors.join("; "));
    await browser.close();
  }
}

try {
  const record = await fixture.createCase();
  caseIds = [record.id];
  const due = (await fixture.stateOf(record.id)).lines.find(
    (l) => l.partyType === "CUSTOMER",
  ).originalAmount;
  const a = await fixture.createInvoice(due, "Khách thử");
  const b = await fixture.createInvoice(due, "Khách thử");
  await fixture.importStatements([
    [due, "KHACH MOT"],
    [due, "KHACH HAI"],
  ]);
  const view = await open();
  const codeOf = (key, test) => rowsOf(view, key).find(test)?.code;
  const keys = view.sheets.map((s) => s.key);
  const invoiceA = codeOf(keys[3], (r) => r.code.endsWith(a.no));
  const invoiceB = codeOf(keys[3], (r) => r.code.endsWith(b.no));
  const lines = rowsOf(view, keys[5]).filter((r) =>
    JSON.stringify(r).includes(fixture.tag),
  );
  const [s1, s2] = lines.map((r) => r.code);
  checker.check(
    "hóa đơn, sao kê có trong số liệu cả năm",
    !!(invoiceA && invoiceB && s1 && s2) && !!view.documents,
    JSON.stringify(view.documents),
  );

  await write({
    newDate: today,
    newAmount: due,
    newMethod: "Chuyển khoản",
    statementCode: s1,
    invoiceCode: invoiceA,
  });
  const first = `${s1} ${invoiceA}`;
  checker.check("ghi lần đầu", (await linksOf()) === first, vnd(due));

  const change = await write({
    statementCode: s2,
    statementFrom: s1,
    invoiceCode: invoiceB,
    invoiceFrom: invoiceA,
  });
  checker.check(
    "đổi cả sao kê và hóa đơn",
    (await linksOf()) === `${s2} ${invoiceB}`,
    change.said,
  );
  await revert(change.batchId);
  checker.check("hoàn tác lần đổi về chứng từ cũ", (await linksOf()) === first);

  const clear = await write({
    statementCode: CLEAR,
    statementFrom: s1,
    invoiceCode: CLEAR,
    invoiceFrom: invoiceA,
  });
  checker.check("gỡ cả hai", (await linksOf()) === "- -", clear.said);
  const free = rowsOf(await open(), keys[5]).find((r) => r.code === s1);
  checker.check("sao kê gỡ xong còn đủ tiền", free.left === due);
  await revert(clear.batchId);
  checker.check("hoàn tác lần gỡ", (await linksOf()) === first);
  await checkOnPage(record.id, s1, s2);
} catch (error) {
  checker.check("chạy hết kịch bản", false, error.message);
} finally {
  const left = await fixture.cleanup();
  checker.check("dọn dữ liệu thử", left.length === 0, left.join("; "));
}
process.exit(checker.state.failed ? 1 : 0);
