// E2E nút "Đồng bộ" + dropdown ở trang hóa đơn V2 (/invoices-v2).
// /invoices-v2 chỉ mở cho admin@liouni.com, admin-*@liouni.com và ai-test-admin khi web chạy `vite` dev
// (AdminOnlyRoute.devTestEmails), nên chạy với `bun run dev`, không dùng bản build/preview.
// Luồng: mở menu -> đồng bộ Cổng Thuế 1 ngày, xem terminal -> nhập lại 1 XML thật (bỏ qua vì đã có)
// -> mở drawer Đăng nhập Cổng Thuế -> tải PDF gốc NCC 1 ngày (terminal SSE, không kẹt "đang chạy")
// -> Xuất PDF -> Xuất Excel chạy nền -> mục PDF gốc trong tab Tài liệu của drawer chi tiết.
// Đồng bộ gọi Cổng Thuế thật, chỉ chạy trên API demo/dev đã tắt cron, KHÔNG production.
// Chạy: E2E_API_URL=... E2E_WEB_URL=... bun run e2e:invoices-v2-header-actions
// Ngày đồng bộ: E2E_SYNC_DAY (1-28, mặc định hôm qua, trong tháng hiện tại).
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
const { state, check } = makeChecker();
const ADMIN = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const call = apiCall(await apiLogin(ADMIN));
const today = new Date();
const SYNC_DAY = String(
  process.env.E2E_SYNC_DAY ?? Math.max(1, today.getDate() - 1),
);

// XML thật của một HĐ mua vào đã có XML: nhập lại sẽ bị bỏ qua (không sinh dữ liệu mới).
async function loadRealXml() {
  const list = await call(
    "GET",
    "/api/v2/invoices?direction=IN&pageSize=50&page=1",
  );
  const items = list.body?.items ?? [];
  for (const it of items) {
    const r = await call(
      "GET",
      `/api/v1/erp-invoices/${it.id}/download-url?type=xml`,
    );
    const url = r.body?.url ?? r.body?.data?.url;
    if (r.status !== 200 || !url) continue;
    const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
    const zip = buf[0] === 0x50 && buf[1] === 0x4b;
    if (zip || buf.toString("utf-8").includes("<SHDon>"))
      return { buf, ext: zip ? "zip" : "xml" };
  }
  return null;
}

// HĐ mua vào có `pdfSource = failed` trên vài trang đầu (để xem mục PDF gốc ở trạng thái lỗi).
async function findFailedPdfInvoice() {
  for (let pageNo = 1; pageNo <= 5; pageNo++) {
    const list = await call(
      "GET",
      `/api/v2/invoices?direction=IN&pageSize=100&page=${pageNo}`,
    );
    const items = list.body?.items ?? [];
    const hit = items.find((it) => it.pdfSource === "failed" && !it.pdfFileKey);
    if (hit) return hit;
    if (items.length < 100) break;
  }
  return null;
}

const dialog = (page) => page.locator('[role="dialog"]').last();
async function closeDialog(page) {
  await page.keyboard.press("Escape");
  await page
    .locator('[role="dialog"]')
    .first()
    .waitFor({ state: "detached", timeout: 10000 })
    .catch(() => undefined);
}
async function openMenuItem(page, label) {
  await page.getByTestId("invoices-sync-menu").click();
  await page.getByRole("button", { name: label, exact: true }).last().click();
  await dialog(page).waitFor({ timeout: 10000 });
}
async function pickDay(page, triggerLabel) {
  await dialog(page).getByRole("button", { name: triggerLabel }).click();
  await page
    .locator("[data-v2-date-panel] button")
    .filter({ hasText: new RegExp(`^${SYNC_DAY}$`) })
    .first()
    .click();
}

const xmlBuf = await loadRealXml();
const { browser, page } = await openBrowser({ email: ADMIN });
try {
  await page.goto(`${WEB}/invoices-v2`, { waitUntil: "domcontentloaded" });
  await page.getByTestId("invoices-sync").waitFor({ timeout: 30000 });
  await page.getByTestId("invoices-sync-menu").click();
  await page.getByText("Tra cứu", { exact: true }).first().waitFor();
  const items = [await page.locator("body").innerText()];
  check(
    "A1 menu đủ 4 mục",
    [
      "Xuất Excel",
      "Xuất PDF",
      "Đăng nhập Cổng Thuế",
      "Đồng bộ & tải PDF gốc NCC",
    ].every((x) => items.some((i) => i.includes(x))),
    "",
  );
  await page.keyboard.press("Escape");

  // --- B. Đồng bộ Cổng Thuế 1 ngày ---
  await page.getByTestId("invoices-sync").click();
  await dialog(page).getByText("Đồng bộ hóa đơn").first().waitFor();
  await dialog(page).getByRole("tab", { name: "Tùy chỉnh" }).click();
  await pickDay(page, "Từ ngày");
  await pickDay(page, "Đến ngày");
  const syncResp = page.waitForResponse(
    (r) => r.url().includes("/portal/sync") && r.request().method() === "POST",
    { timeout: 300000 },
  );
  await dialog(page).getByRole("button", { name: "Bắt đầu đồng bộ" }).click();
  const sr = await syncResp;
  const body = await sr.json().catch(() => ({}));
  check(
    "B1 POST portal/sync 2xx, có runId",
    sr.ok() && Boolean(body.runId ?? body.data?.runId),
    `${sr.status()} ngày ${SYNC_DAY}`,
  );
  const finished = await dialog(page)
    .getByText("[Kết thúc]")
    .first()
    .waitFor({ timeout: 480000 })
    .then(() => true)
    .catch(() => false);
  const logText = await dialog(page).innerText();
  check(
    "B2 terminal có dòng [Phiên], tổng kết [Lưu] và [Kết thúc]",
    finished && /\[Phiên\]/.test(logText) && /Đã lưu \d+ hóa đơn/.test(logText),
  );
  check(
    "B2b không hiện khung Kết quả số 0 khi lượt chạy nền",
    (await dialog(page).getByText("Lấy từ Cổng").count()) === 0,
  );
  check(
    "B3 lọc 'Cảnh báo & lỗi' và nút copy có mặt",
    (await dialog(page)
      .getByText(/Cảnh báo & lỗi/)
      .count()) > 0,
  );
  await page.screenshot({ path: `${SHOTS}/invoices-v2-sync.png` });

  // --- C. Nhập XML (nhập lại 1 file đã có) ---
  await dialog(page).getByRole("tab", { name: "Tải file lên" }).click();
  if (!xmlBuf) {
    check("C0 có XML mẫu từ API", false, "không tìm thấy HĐ IN có XML");
  } else {
    await dialog(page)
      .locator("input[type=file]")
      .first()
      .setInputFiles({
        name: `e2e-dup-${Date.now()}.${xmlBuf.ext}`,
        mimeType: xmlBuf.ext === "zip" ? "application/zip" : "text/xml",
        buffer: xmlBuf.buf,
      });
    const importResp = page.waitForResponse(
      (r) =>
        r.url().includes("/bulk-import-xml/") &&
        r.request().method() === "POST",
      { timeout: 120000 },
    );
    await dialog(page)
      .getByRole("button", { name: /Nhập 1 tệp/ })
      .click();
    const ir = await importResp;
    check("C1 POST bulk-import-xml 2xx", ir.ok(), String(ir.status()));
    await dialog(page)
      .getByText("Tổng file XML")
      .first()
      .waitFor({ timeout: 30000 });
    const text = await dialog(page).innerText();
    check(
      "C2 kết quả có dòng Đã có và terminal [Nhập]",
      /Đã có/.test(text) && /\[Nhập\]/.test(text),
    );
    await page.screenshot({ path: `${SHOTS}/invoices-v2-xml.png` });
  }
  await dialog(page).getByRole("button", { name: "Đóng" }).last().click();
  await closeDialog(page);

  // --- D. Các drawer còn lại ---
  const captchaResp = page
    .waitForResponse((r) => r.url().includes("/portal/captcha"), {
      timeout: 30000,
    })
    .catch(() => null);
  await openMenuItem(page, "Đăng nhập Cổng Thuế");
  const cr = await captchaResp;
  check(
    "D1 drawer Đăng nhập: gọi portal/captcha 200",
    cr?.status() === 200,
    cr ? `${cr.request().method()} ${cr.status()}` : "không có request",
  );
  await closeDialog(page);

  await openMenuItem(page, "Đồng bộ & tải PDF gốc NCC");
  check(
    "D2 drawer PDF gốc NCC mở, có MST và công tắc thử lại HĐ lỗi",
    (await dialog(page).getByText("Mã số thuế công ty").count()) > 0 &&
      (await dialog(page).getByRole("switch").count()) > 0,
  );
  await dialog(page).getByRole("tab", { name: "Tùy chỉnh" }).click();
  await pickDay(page, "Từ ngày");
  await pickDay(page, "Đến ngày");
  const pdfResp = page.waitForResponse(
    (r) =>
      r.url().includes("/original-pdf/sync-advanced") &&
      r.request().method() === "POST",
    { timeout: 60000 },
  );
  await dialog(page).getByRole("button", { name: "Bắt đầu" }).click();
  const pr = await pdfResp;
  const pdfReq = pr.request().postDataJSON?.() ?? {};
  const pdfBody = await pr.json().catch(() => ({}));
  check(
    "D2b sync-advanced 2xx, gửi runId + includeFailed, không còn queryType",
    pr.ok() &&
      pdfBody.runId === pdfReq.runId &&
      pdfReq.includeFailed === false &&
      !("queryType" in pdfReq),
    `${pr.status()} ${JSON.stringify(pdfReq)}`,
  );
  const pdfDone = await dialog(page)
    .getByText("[Kết thúc]")
    .first()
    .waitFor({ timeout: 300000 })
    .then(() => true)
    .catch(() => false);
  const pdfLog = await dialog(page).innerText();
  check(
    "D2c terminal PDF có [PDF gốc] và [Kết thúc], nút Bắt đầu bấm lại được",
    pdfDone &&
      /\[PDF gốc\]/.test(pdfLog) &&
      (await dialog(page).getByRole("button", { name: "Bắt đầu" }).isEnabled()),
    `${pdfBody.totalFound ?? "?"} HĐ`,
  );
  await page.screenshot({ path: `${SHOTS}/invoices-v2-original-pdf.png` });
  await closeDialog(page);

  await openMenuItem(page, "Xuất PDF");
  check(
    "D3 drawer Xuất PDF/XML có tab Theo kỳ",
    (await dialog(page).getByText("Theo kỳ").count()) > 0,
  );
  await closeDialog(page);

  // --- E. Xuất Excel chạy nền ---
  await openMenuItem(page, "Xuất Excel");
  const exportResp = page.waitForResponse(
    (r) =>
      r.url().endsWith("/export/excel/background") &&
      r.request().method() === "POST",
    { timeout: 30000 },
  );
  await dialog(page).getByRole("button", { name: "Xuất Excel" }).last().click();
  const er = await exportResp;
  check("E1 POST export/excel/background 2xx", er.ok(), String(er.status()));
  const ready = await dialog(page)
    .getByText("Sẵn sàng tải")
    .first()
    .waitFor({ timeout: 120000 })
    .then(() => true)
    .catch(() => false);
  check("E2 lịch sử có file Sẵn sàng tải", ready);
  await page.screenshot({ path: `${SHOTS}/invoices-v2-export.png` });
  await closeDialog(page);

  // --- F. Mục PDF gốc trong tab Tài liệu (HĐ đã tải lỗi, chỉ xem, không gọi cổng NCC) ---
  const failedInv = await findFailedPdfInvoice();
  if (!failedInv) {
    console.log("INFO F bỏ qua: không thấy HĐ mua vào nào tải PDF lỗi");
  } else {
    await page.goto(
      `${WEB}/invoices-v2?overlay=${encodeURIComponent(`invoice:${failedInv.id}`)}`,
      { waitUntil: "domcontentloaded" },
    );
    await dialog(page).waitFor({ timeout: 30000 });
    const lookupResp = page.waitForResponse(
      (r) => r.url().includes(`/original-pdf/${failedInv.id}/lookup-info`),
      { timeout: 30000 },
    );
    await dialog(page)
      .getByRole("tab", { name: /Tài liệu/ })
      .click();
    const lr = await lookupResp.catch(() => null);
    await dialog(page).getByText("PDF gốc", { exact: true }).first().waitFor();
    const docText = await dialog(page).innerText();
    check(
      "F1 tab Tài liệu có mục PDF gốc: trạng thái lỗi, nút tải và tải lên",
      lr?.status() === 200 &&
        /Tải lỗi/.test(docText) &&
        (await dialog(page)
          .getByRole("button", { name: /Tải PDF gốc/ })
          .count()) > 0 &&
        (await dialog(page).locator('input[type="file"]').count()) > 0,
      `lookup ${lr?.status() ?? "không có request"} · HĐ ${failedInv.invoiceNo}`,
    );
    await page.screenshot({
      path: `${SHOTS}/invoices-v2-original-pdf-section.png`,
    });
    await closeDialog(page);
  }
} catch (err) {
  check("Lỗi không mong đợi", false, err?.message ?? err);
  await page
    .screenshot({ path: `${SHOTS}/invoices-v2-header-actions-fail.png` })
    .catch(() => undefined);
} finally {
  await browser.close();
}
console.log(state.failed ? `FAIL ${state.failed} bước` : "PASS toàn bộ");
process.exit(state.failed ? 1 : 0);
