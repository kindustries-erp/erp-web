// E2E chat "Vì sao còn nợ?" trên trang Thu chi & công nợ (/cashflow-garage), KINDU-6191.
// D1. Hỏi theo biển số lấy từ bảng Phải thu: có thẻ kết quả, có bước hóa đơn.
// D2. Biển số không có trong công nợ, hoặc gõ tên khách (chat chỉ nhận biển số): báo không tìm thấy.
// D3. Drawer nhóm: nút "Vì sao còn nợ?" đóng drawer, mở chat và hỏi đúng biển số.
// D4. Tạo phiếu thu từ dòng sao kê: gắn sao kê, trừ nợ; lập lần hai trên cùng dòng bị 409; hủy phiếu thử, công nợ trở lại.
// D5. Mobile 390x844: chat mở dạng bottom sheet, không tràn ngang.
// D6. Bảng kiểm: dòng tóm tắt, ba số để so; bấm mã phiếu dịch vụ và mã phiếu thu mở drawer, đóng thì quay lại chat.
// Có ghi: tạo một phiếu thu rồi hủy (phiếu đã hủy còn lại trong DB). Không chạy trên production.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_CHROME_PATH.
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolveWebUrl } from "./e2e-ports.mjs";

const WEB = process.env.E2E_WEB_URL ?? resolveWebUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
if (!PASSWORD) {
  console.error("Thiếu E2E_PASSWORD.");
  process.exit(2);
}
const SHOTS = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });
const BASE = "/api/v2/debt-diagnosis-garage";
const results = [];
const check = (name, pass, detail = "") => {
  results.push(!!pass);
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`,
  );
};
const step = async (page, name, fn) => {
  try {
    await fn();
  } catch (err) {
    check(name, false, String(err?.message ?? err).slice(0, 200));
  }
  await page.screenshot({
    path: `${SHOTS}debt-diagnosis-${name.slice(0, 2)}.png`,
  });
};
const unwrap = async (res) => {
  const j = await res.json();
  return j?.data && !Array.isArray(j.data) ? j.data : j;
};
const waitAsk = (page) =>
  page.waitForResponse((r) => new URL(r.url()).pathname === `${BASE}/ask`, {
    timeout: 60000,
  });
const ask = async (page, text) => {
  const done = waitAsk(page);
  await page.getByPlaceholder(/biển số xe/).fill(text);
  await page.keyboard.press("Enter");
  return unwrap(await done);
};
const openPage = async (page) => {
  const list = page.waitForResponse((r) =>
    r.url().includes("/api/v2/cashflow-garage/debts/customers?"),
  );
  await page.goto(`${WEB}/cashflow-garage?tab=receivable`);
  return unwrap(await list);
};
const launch = (page) =>
  page.getByRole("button", { name: "Hỏi vì sao khách còn nợ" }).click();

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
});
const page = await context.newPage();
page.setDefaultTimeout(25000);
await page.goto(WEB, { waitUntil: "domcontentloaded" });
await page.fill("input[type=email]", EMAIL);
await page.fill("input[type=password]", PASSWORD);
await page.click("button[type=submit]");
await page.waitForFunction(
  () => !document.querySelector("input[type=password]"),
);

const rows = (await openPage(page)).items.filter(
  (r) => r.groupKey?.length >= 7,
);
await step(page, "D1 hỏi theo biển số", async () => {
  await launch(page);
  const answer = await ask(page, `xe ${rows[0].groupKey} vì sao còn nợ`);
  await page.getByTestId("debt-diagnosis-summary").last().waitFor();
  await page.getByTestId("debt-diagnosis-invoice").first().waitFor();
  check(
    "D1 hỏi theo biển số",
    answer.type === "DIAGNOSIS" && answer.cases.length > 0,
  );
});
await step(page, "D2 không tìm thấy", async () => {
  const none = await ask(page, "99Z99999999");
  await page
    .getByText(/Không tìm thấy xe/)
    .first()
    .waitFor();
  const names = rows.find((r) => r.customerNames)?.customerNames;
  const byName = await ask(page, String(names ?? "Nguyễn Văn A").split(",")[0]);
  check(
    "D2 không tìm thấy",
    none.type === "NOT_FOUND" && byName.type === "NOT_FOUND",
    `tên khách: ${byName.type}`,
  );
});
await step(page, "D3 mở từ drawer", async () => {
  await openPage(page);
  await page.getByText(rows[0].groupKey, { exact: true }).first().click();
  const done = waitAsk(page);
  await page.getByTestId("debt-group-ask-why").click();
  const res = await done;
  await page.getByTestId("debt-diagnosis-invoice").first().waitFor();
  const sent = res.request().postDataJSON().question;
  const closed = (await page.getByTestId("debt-group-drawer").count()) === 0;
  check("D3 mở từ drawer", sent === rows[0].groupKey && closed, sent);
});
await step(page, "D4 tạo phiếu thu từ sao kê", async () => {
  const usable = (l) => l.receiptCodes.length === 0;
  for (const row of rows.slice(0, 40)) {
    const answer = await ask(page, row.groupKey);
    const open = (answer.cases ?? [])
      .flatMap((c) =>
        c.parties.filter((p) => p.outstanding > 1).flatMap((p) => p.candidates),
      )
      .find(usable);
    if (!open) continue;
    const line = page.getByTestId(`debt-diagnosis-line-${open.id}`).last();
    await line.getByRole("button", { name: "Tạo phiếu thu" }).click();
    // Dùng chung drawer "Tạo phiếu thu chi": số tiền theo sao kê, không sửa được.
    const drawer = page
      .getByRole("dialog")
      .filter({ has: page.getByTestId("garage-cashflow-drawer") })
      .last();
    await drawer.getByTestId("garage-cashflow-statement-notice").waitFor();
    const amount = drawer.getByPlaceholder("Nhập số tiền");
    check(
      "D4a drawer điền sẵn theo sao kê, khóa số tiền",
      (await amount.isDisabled()) &&
        Number((await amount.inputValue()).replace(/\D/g, "")) === open.amount,
      await amount.inputValue(),
    );
    await drawer
      .getByPlaceholder("Lý do, chứng từ kèm theo")
      .fill("E2E thử, sẽ hủy");
    await page.screenshot({ path: `${SHOTS}debt-diagnosis-D4-drawer.png` });
    const isCreate = (r) => new URL(r.url()).pathname === `${BASE}/receipts`;
    const created = page.waitForResponse(isCreate);
    const asked = waitAsk(page);
    await drawer.getByRole("button", { name: "Lưu phiếu" }).click();
    // Hộp hỏi thêm của drawer: còn tiền chưa chia, hoặc nghi trùng phiếu cũ.
    let saved = false;
    void created.then(
      () => (saved = true),
      () => (saved = true),
    );
    const extra = page.getByRole("button", { name: /^Vẫn lưu/ });
    while (!saved) {
      // Đang lưu thì nút bị khóa: lỗi bấm không được làm bỏ qua bước hủy phiếu thử ở dưới.
      if (
        await extra
          .last()
          .isEnabled({ timeout: 200 })
          .catch(() => false)
      )
        await extra
          .last()
          .click({ timeout: 2000 })
          .catch(() => {});
      await page.waitForTimeout(300);
    }
    const res = await created;
    const sent = res.request();
    const voucher = (await res.json()).data;
    const headers = await sent.allHeaders();
    const post = (url, body, key) =>
      context.request.post(url, {
        data: body,
        headers: {
          ...Object.fromEntries(
            Object.entries(headers).filter(([k]) =>
              /^(authorization|x-)/i.test(k),
            ),
          ),
          "Idempotency-Key": key,
        },
      });
    const origin = new URL(sent.url()).origin;
    try {
      const after = await unwrap(await asked);
      const split = sent
        .postDataJSON()
        .caseSplits.reduce((sum, s) => sum + s.amount, 0);
      const receipts = after.cases.flatMap((c) =>
        c.parties.flatMap((p) => p.receipts),
      );
      const mine = receipts.find((r) => r.id === voucher.id);
      check(
        "D4b tạo phiếu thu gắn sao kê và trừ nợ",
        mine?.evidence === "LINKED" &&
          mine.bankLine?.id === open.id &&
          voucher.amount === open.amount &&
          Math.abs(answer.outstanding - after.outstanding - split) < 1,
        `nợ ${answer.outstanding} → ${after.outstanding}, chia ${split}`,
      );
      await page
        .getByTestId(`debt-diagnosis-receipt-${voucher.voucherCode}`)
        .last()
        .waitFor();
      await page.screenshot({ path: `${SHOTS}debt-diagnosis-D4-done.png` });
      const again = await post(
        sent.url(),
        sent.postDataJSON(),
        `e2e-again-${Date.now()}`,
      );
      const message = JSON.stringify(await again.json());
      check(
        "D4c một dòng sao kê chỉ một phiếu thu",
        again.status() === 409 && message.includes(voucher.voucherCode),
        String(again.status()),
      );
    } finally {
      const cancelled = await post(
        `${origin}/api/v2/cashflow-garage/vouchers/${voucher.id}/cancel`,
        { note: "E2E hủy phiếu thử" },
        `e2e-cancel-${voucher.id}`,
      );
      const back = await ask(page, row.groupKey);
      check(
        "D4d hủy phiếu thử, công nợ trở lại",
        cancelled.ok() && back.outstanding === answer.outstanding,
        `${voucher.voucherCode}: ${back.outstanding}`,
      );
    }
    return;
  }
  console.log("SKIP  D4 không có dòng sao kê dùng được trong 40 xe đầu");
});
await step(page, "D6 bảng kiểm và mở chứng từ", async () => {
  for (const row of rows.slice(0, 20)) {
    const answer = await ask(page, row.groupKey);
    const receipt = (answer.cases ?? [])
      .flatMap((c) => c.parties.flatMap((p) => p.receipts))
      .at(0);
    if (!receipt) continue;
    const chat = page.getByTestId("v2-floating-chat-panel");
    const summary = await chat
      .getByTestId("debt-diagnosis-summary")
      .last()
      .innerText();
    // Drawer mở phía trên chat; đóng drawer bằng nút Đóng ở đầu drawer thì chat vẫn còn nguyên.
    const closeDrawer = async (drawer) => {
      await drawer.getByRole("button", { name: /^Đóng/ }).last().click();
      await drawer.waitFor({ state: "detached" });
      await chat.getByTestId("debt-diagnosis-summary").last().waitFor();
    };
    const collapsed = chat.getByRole("button", { name: /^Mở chi tiết / });
    while ((await collapsed.count()) > 0) await collapsed.last().click();
    await chat.getByTestId("debt-diagnosis-amounts").last().waitFor();
    await chat.screenshot({ path: `${SHOTS}debt-diagnosis-D6-chat.png` });
    await chat.getByTestId("debt-diagnosis-open-case").last().click();
    const caseDrawer = page
      .getByRole("dialog")
      .filter({ hasText: "Chuyển trạng thái" })
      .last();
    await caseDrawer.waitFor();
    await page.screenshot({ path: `${SHOTS}debt-diagnosis-D6-case.png` });
    await closeDrawer(caseDrawer);
    await chat.getByTestId("debt-diagnosis-open-receipt").last().click();
    const receiptDrawer = page
      .getByRole("dialog")
      .filter({ has: page.getByTestId("garage-cashflow-drawer") })
      .last();
    await receiptDrawer.waitFor();
    await page.screenshot({ path: `${SHOTS}debt-diagnosis-D6-receipt.png` });
    await closeDrawer(receiptDrawer);
    check(
      "D6 bảng kiểm và mở chứng từ",
      /phiếu, \d+ cần xử lý, \d+ đã xong/.test(summary),
      `${row.groupKey}: ${summary.slice(0, 80)}`,
    );
    return;
  }
  check("D6 bảng kiểm và mở chứng từ", false, "không xe nào có phiếu thu");
});
await step(page, "D5 mobile", async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openPage(page);
  await launch(page);
  await ask(page, rows[0].groupKey);
  await page.getByTestId("debt-diagnosis-summary").last().waitFor();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  check("D5 mobile", !overflow);
});
await browser.close();
process.exit(results.every(Boolean) ? 0 : 1);
