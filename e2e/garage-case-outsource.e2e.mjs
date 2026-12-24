// E2E dịch vụ gia công ngoài (GCN) và mã hàng tự đặt trên /cases-garage.
// A. Trong phiếu, gõ tên ở dòng mới rồi "Thêm mã hàng mới": Loại bắt buộc, chỉ DV có ô "Gia công ngoài (GCN)",
//    không có ô mã, hệ thống tự đặt DV-xxxxxx; dòng nhận mã, tự tick GCN và lấy giá mua làm giá vốn.
// B. Dòng DV gõ tay: tick GCN khi chưa có giá vốn vẫn lưu được; dòng phụ tùng không có ô GCN.
// C. Lưu rồi xem lại: cột GCN hiện tiền gia công, dòng chưa có tiền hiện dấu ✓; API lưu đúng cờ và tiền.
// D. Bản in "Lợi nhuận dự kiến": cột GCN có tiền từng dòng, "Chi phí gia công thuê ngoài" = tổng, lãi khớp hệ thống.
// E. Trang /garage-items: dịch vụ GCN hiện "DV · GCN".
// Dữ liệu tạo qua API rồi xóa mềm. Chỉ staging/dev. Chạy: bun run e2e:garage-case-outsource
import { mkdirSync, readdirSync, rmSync } from "node:fs";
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
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const { state, check } = makeChecker();
const call = apiCall(await apiLogin(EMAIL));
const CASES = "/api/v2/cases-garage";
const ITEMS = "/api/v2/items-garage";
const tag = String(Date.now() % 1000000);
const SERVICE = `E2E Phục hồi mâm ${tag}`;
const unwrap = (r) => r.body?.data ?? r.body;
const digits = (v) => Number(String(v ?? "").replace(/\D/g, "") || 0);

const GUIDE = `${SHOTS}case-outsource-guide/`;
mkdirSync(GUIDE, { recursive: true });
for (const f of readdirSync(GUIDE)) if (f.endsWith(".png")) rmSync(GUIDE + f);
let shotNo = 0;
const shotPath = (name) =>
  `${GUIDE}${String(++shotNo).padStart(2, "0")}-${name}.png`;

const record = unwrap(
  await call("POST", CASES, {
    licensePlate: `GCN-${tag}`,
    customerName: `E2E GCN ${tag}`,
    customerPhone: `849${String(Date.now()).slice(-8)}`,
    services: [
      {
        productTypeCode: "PT",
        productName: "E2E Loa trước",
        unitName: "Cái",
        quantity: 2,
        unitPrice: 1000000,
        partsCost: 1200000,
        taxRate: 0,
      },
    ],
  }),
);
check("S0 tạo phiếu có một dòng phụ tùng", Boolean(record?.id));

const { browser, page } = await openBrowser({ email: EMAIL });
page.setDefaultTimeout(20000);
async function guideShot(name) {
  // Đợi thông báo góc trên tắt để không che màn hình.
  for (const text of ["Thiếu thông tin", "Đã lưu thành công"])
    await page
      .getByText(text, { exact: true })
      .first()
      .waitFor({ state: "hidden", timeout: 10000 })
      .catch(() => {});
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    for (const tip of document.querySelectorAll("[role='tooltip']")) {
      const box = tip.closest("[data-radix-popper-content-wrapper]");
      if (box) box.style.visibility = "hidden";
    }
  });
  await page.screenshot({ path: shotPath(name) });
}
const field = (label) =>
  page.locator(`[aria-label="${label}"]:visible`).first();
const typeNumber = async (input, value) => {
  await input.click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.type(String(value));
  await input.press("Tab");
};
// Giá vốn và GCN nằm trong modal "Nội bộ", không có trên bảng hạng mục.
const internal = page.getByTestId("garage-case-internal-modal");
const openInternal = async () => {
  await page
    .getByRole("button", { name: "Nội bộ", exact: true })
    .locator("visible=true")
    .last()
    .click();
  await internal.waitFor();
};
const closeInternal = async () => {
  await page.getByRole("button", { name: "Xong", exact: true }).last().click();
  await internal.waitFor({ state: "hidden" });
};
let itemId = null;

try {
  await page.goto(`${WEB}/cases-garage?tab=cases&open=${record.id}`, {
    waitUntil: "domcontentloaded",
  });
  const drawer = page
    .getByRole("dialog")
    .filter({ has: page.getByTestId("garage-case-entry-view") });
  await drawer.waitFor({ timeout: 40000 });
  await drawer
    .locator("button", { hasText: /^Chỉnh sửa$/ })
    .first()
    .click();
  const addLine = drawer.getByRole("button", {
    name: "Thêm dòng",
    exact: true,
  });

  // ---------- A. Thêm mã dịch vụ GCN ngay trong phiếu ----------
  await addLine.click();
  const name2 = field("Tên SP-DV 2");
  await name2.click();
  await name2.pressSequentially(SERVICE, { delay: 15 });
  await page
    .locator("[data-v2-autocomplete-panel]")
    .getByText(/Thêm mã hàng mới/)
    .first()
    .click();
  const item = page
    .getByRole("dialog")
    .filter({ has: page.locator('[aria-label="Giá mua"]') })
    .last();
  await item.waitFor();
  const input = (label) => item.locator(`[aria-label="${label}"]`).first();
  check(
    "A1 điền sẵn tên đang gõ, không có ô Mã hàng",
    (await input("Tên hàng").inputValue()) === SERVICE &&
      (await input("Mã hàng").count()) === 0,
  );
  const save = item.getByRole("button", { name: "Lưu", exact: true });
  await save.click();
  await item.getByText("Trường này là bắt buộc").first().waitFor();
  check("A2 chưa chọn Loại thì không lưu được", await item.isVisible());
  const gcn = item.getByRole("checkbox", { name: "Gia công ngoài (GCN)" });
  const pickType = async (code) => {
    await input("Loại").click();
    await page
      .getByRole("option", { name: new RegExp(`^${code}\\b`) })
      .first()
      .click();
  };
  await pickType("PT");
  check("A3 loại PT không có ô GCN", (await gcn.count()) === 0);
  await pickType("DV");
  await gcn.click();
  check("A4 loại DV có ô GCN, tick được", await gcn.isChecked());
  await typeNumber(input("Giá mua"), 1500000);
  await typeNumber(input("Giá bán"), 2500000);
  await guideShot("them-dich-vu-gcn");
  const posted = page.waitForResponse(
    (r) => r.request().method() === "POST" && r.url().endsWith(ITEMS),
  );
  await save.click();
  const created = (await (await posted).json()).data;
  itemId = created?.id ?? null;
  await item.waitFor({ state: "hidden" });
  check(
    "A5 mã tự đặt DV-xxxxxx, có dấu GCN",
    /^DV-\d{6}$/.test(created?.itemCode ?? "") && created.isOutsourced === true,
    created?.itemCode,
  );
  await openInternal();
  const tick2 = internal.getByRole("checkbox", { name: "GCN 2", exact: true });
  await tick2.waitFor();
  check(
    "A6 dòng 2 nhận mã, tự tick GCN, Giá vốn 1.500.000",
    (await field("Mã SP 2").inputValue()) === created.itemCode &&
      (await tick2.isChecked()) &&
      digits(await field("Giá vốn 2").inputValue()) === 1500000,
    `${await field("Mã SP 2").inputValue()} ${await field("Giá vốn 2").inputValue()}`,
  );

  await closeInternal();

  // ---------- B. Dòng gõ tay ----------
  await addLine.click();
  await field("Tên SP-DV 3").fill("E2E Sơn cản sau");
  if ((await field("Loại 3").innerText()).trim() !== "DV")
    await field("Loại 3").click();
  await typeNumber(field("Đơn giá 3"), 800000);
  await openInternal();
  await internal.getByRole("checkbox", { name: "GCN 3", exact: true }).click();
  check(
    "B1 dòng phụ tùng không có ô GCN",
    (await internal
      .getByRole("checkbox", { name: "GCN 1", exact: true })
      .count()) === 0,
  );
  await field("GCN 3").scrollIntoViewIfNeeded();
  await guideShot("tick-gcn-tren-hang-muc");
  await closeInternal();

  // ---------- C. Lưu và xem lại ----------
  await drawer
    .locator("button", { hasText: /^Lưu thay đổi$/ })
    .first()
    .click();
  await drawer
    .locator("button", { hasText: /^Lưu thay đổi$/ })
    .first()
    .waitFor({ state: "hidden" });
  await page.waitForTimeout(1500);
  const saved = unwrap(await call("GET", `${CASES}/${record.id}`));
  const lines = saved.services
    .filter((l) => !l.externalDeletedAt)
    .sort((a, b) => a.lineNumber - b.lineNumber);
  check(
    "C1 API lưu cờ GCN và tiền gia công từng dòng",
    lines.map((l) => `${l.isOutsourced}:${l.outsourceCost}`).join() ===
      "false:null,true:1500000,true:null",
    lines.map((l) => `${l.isOutsourced}:${l.outsourceCost}`).join(),
  );
  await openInternal();
  const cells = await internal.evaluate((el) => {
    const heads = [...el.querySelectorAll("thead th")].map((x) =>
      x.textContent.trim(),
    );
    const [gcn, cost] = [heads.indexOf("GCN"), heads.indexOf("Tổng vốn")];
    return [...el.querySelectorAll("tbody tr")]
      .filter((tr) => tr.children.length === heads.length)
      .map((tr) =>
        [gcn, cost].map((at) => tr.children[at]?.textContent.trim()).join(":"),
      );
  });
  check(
    "C2 modal Nội bộ khi xem: PT không GCN, hai dịch vụ có ✓ và tổng vốn",
    cells.slice(0, 3).join("|") === ":1.200.000|✓:1.500.000|✓:—",
    cells.join("|"),
  );
  await guideShot("xem-cot-gcn");
  await closeInternal();

  // ---------- D. Bản in Lợi nhuận dự kiến ----------
  await page.evaluate(() => {
    window.print = () => {};
    new MutationObserver((records) => {
      for (const r of records)
        for (const n of r.addedNodes)
          if (n instanceof HTMLIFrameElement)
            n.addEventListener("load", () => {
              if (n.contentWindow) n.contentWindow.print = () => {};
            });
    }).observe(document.body, { childList: true, subtree: true });
  });
  await page
    .getByRole("button", { name: /In báo giá/ })
    .first()
    .click();
  await page.getByText("Lợi nhuận dự kiến", { exact: true }).last().click();
  // Dòng 3 tick GCN mà chưa có tiền gia công: phải nhập ở modal rồi mới in.
  await internal.waitFor();
  check(
    "D0 thiếu tiền gia công thì mở modal nhập, chưa in",
    /Còn 1 hạng mục/.test(await internal.innerText()),
  );
  await typeNumber(field("Giá vốn 3"), 300000);
  await page.getByRole("button", { name: "Lưu và in", exact: true }).click();
  const sheet = page.getByTestId("garage-expected-profit-print-sheet");
  await sheet.waitFor({ state: "attached" });
  const printed = await sheet.evaluate((el) => {
    const last = (id) =>
      [...el.querySelectorAll(`[data-testid="${id}"] tbody tr`)].map((tr) =>
        tr.lastElementChild.textContent.trim(),
      );
    const totals = {};
    for (const row of el.querySelectorAll(
      '[data-testid="print-profit-totals"] > div',
    ))
      totals[row.querySelector("dt").textContent] =
        row.querySelector("dd").textContent;
    return { gcn: last("print-profit-services"), totals };
  });
  check(
    "D1 cột GCN: tiền từng dòng và tổng",
    printed.gcn.join("|") === "1.500.000|300.000|1.800.000",
    printed.gcn.join("|"),
  );
  check(
    "D2 Chi phí gia công thuê ngoài 1.800.000, phụ tùng 1.200.000",
    printed.totals["Chi phí gia công thuê ngoài"] === "1.800.000" &&
      printed.totals["Chi phí phụ tùng trong phiếu"] === "1.200.000",
    JSON.stringify(printed.totals),
  );
  // Hệ thống chỉ tính lãi khi phiếu Kết thúc.
  for (const status of ["IN_PROGRESS", "COMPLETED"])
    await call("PATCH", `${CASES}/${record.id}/status`, { status });
  const { profit } = unwrap(await call("GET", `${CASES}/${record.id}`));
  check(
    "D3 Lãi tạm tính khớp lãi của hệ thống khi Kết thúc",
    digits(printed.totals["Lãi tạm tính"]) === profit &&
      profit === 5300000 - 3000000,
    `${printed.totals["Lãi tạm tính"]} / ${profit}`,
  );
  await page.evaluate(() => {
    const frame = document.querySelector(
      '[data-testid="garage-case-print-frame"]',
    );
    if (frame)
      frame.style.cssText =
        "display:block;position:fixed;inset:0;z-index:99999;overflow:auto;background:#fff;width:189.5mm";
  });
  await page.waitForTimeout(500);
  await sheet.screenshot({ path: shotPath("ban-in-loi-nhuan") });

  // ---------- E. Danh mục ----------
  await page.goto(`${WEB}/garage-items`, { waitUntil: "domcontentloaded" });
  await page.locator("table tbody tr").first().waitFor({ timeout: 30000 });
  await page
    .locator('input[type="search"]:visible, input[placeholder*="Tìm"]:visible')
    .first()
    .fill(created.itemCode);
  const row = page.locator("tbody tr", { hasText: created.itemCode }).first();
  await row.waitFor();
  check(
    "E1 danh mục hiện DV · GCN",
    (await row.innerText()).includes("DV · GCN"),
  );
} catch (e) {
  state.failed++;
  console.log("FAIL  lỗi kịch bản —", e.message.slice(0, 600));
  await page
    .screenshot({ path: `${SHOTS}garage-case-outsource-error.png` })
    .catch(() => {});
} finally {
  if (record?.id) await call("DELETE", `${CASES}/${record.id}`);
  if (itemId) await call("DELETE", `${ITEMS}/${itemId}`);
  if (record?.customerId)
    await call("DELETE", `/api/v2/customers-garage/${record.customerId}`);
  await browser.close();
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
