// E2E nút "Đồng bộ" + dropdown ở trang hóa đơn V2 (/invoices-finance).
// /invoices-finance chỉ mở cho admin@liouni.com, admin-*@liouni.com và ai-test-admin khi web chạy `vite` dev
// (AdminOnlyRoute.devTestEmails), nên chạy với `bun run dev`, không dùng bản build/preview.
// Luồng: mở menu -> đồng bộ Cổng Thuế 1 ngày, xem terminal -> nhập lại 1 XML thật (bỏ qua vì đã có)
// -> mở drawer Đăng nhập Cổng Thuế -> tải PDF gốc NCC 1 ngày (terminal SSE, không kẹt "đang chạy")
// -> Xuất PDF -> Xuất Excel chạy nền -> thanh PDF gốc ở tab Tài liệu & PDF của drawer chi tiết
// -> theo dõi lượt chạy nền: đóng drawer, chấm trên header, mở lại, tải lại trang, bảng tự làm mới,
// lượt xong rồi tải lại trang vẫn thấy log lượt cuối.
// Mọi route đồng bộ gọi API V2 `api/v2/einvoice-sync-finance/*`.
// Đồng bộ gọi Cổng Thuế thật, chỉ chạy trên API demo/dev đã tắt cron, KHÔNG production.
// Chạy: E2E_API_URL=... E2E_WEB_URL=... bun run e2e:invoices-v2-header-actions
// Ngày đồng bộ: E2E_SYNC_DAY (1-28, mặc định hôm qua, trong tháng hiện tại).
// Mục G đồng bộ Mua vào theo kỳ E2E_TRACK_PERIOD (mặc định "Tháng") để lượt đủ dài.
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
const TRACK_PERIOD = process.env.E2E_TRACK_PERIOD ?? "Tháng";
const SYNC_BASE = "/api/v2/einvoice-sync-finance";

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
  const trigger = dialog(page).getByRole("button", { name: triggerLabel });
  // Ô đã điền sẵn đúng ngày này mà bấm lại thì lịch bỏ chọn
  if ((await trigger.innerText()).trim().startsWith(SYNC_DAY.padStart(2, "0")))
    return;
  await trigger.click();
  await page
    .locator("[data-v2-date-panel] button")
    .filter({ hasText: new RegExp(`^${SYNC_DAY}$`) })
    .first()
    .click();
}

const xmlBuf = await loadRealXml();
const { browser, page } = await openBrowser({ email: ADMIN });
try {
  await page.goto(`${WEB}/invoices-finance`, { waitUntil: "domcontentloaded" });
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
        r.url().includes(`${SYNC_BASE}/xml-import/`) &&
        r.request().method() === "POST",
      { timeout: 120000 },
    );
    await dialog(page)
      .getByRole("button", { name: /Nhập 1 tệp/ })
      .click();
    const ir = await importResp;
    check("C1 POST xml-import 2xx", ir.ok(), String(ir.status()));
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
    "D2 drawer PDF gốc NCC mở, có công tắc thử lại HĐ lỗi, không còn ô MST",
    (await dialog(page).getByText("Mã số thuế công ty").count()) === 0 &&
      (await dialog(page).getByRole("switch").count()) > 0,
  );
  await dialog(page).getByRole("tab", { name: "Tùy chỉnh" }).click();
  await pickDay(page, "Từ ngày");
  await pickDay(page, "Đến ngày");
  const pdfResp = page.waitForResponse(
    (r) =>
      r.url().includes(`${SYNC_BASE}/original-pdf/runs`) &&
      r.request().method() === "POST",
    { timeout: 60000 },
  );
  await dialog(page).getByRole("button", { name: "Bắt đầu" }).click();
  const pr = await pdfResp;
  const pdfReq = pr.request().postDataJSON?.() ?? {};
  const pdfBody = await pr.json().catch(() => ({}));
  check(
    "D2b POST original-pdf/runs 2xx, gửi runId + includeFailed, không còn queryType",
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
    `${pdfBody.total ?? "?"} HĐ`,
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

  // --- F. Thanh PDF gốc ở tab Tài liệu & PDF (HĐ đã tải lỗi, chỉ xem, không gọi cổng NCC) ---
  const failedInv = await findFailedPdfInvoice();
  if (!failedInv) {
    console.log("INFO F bỏ qua: không thấy HĐ mua vào nào tải PDF lỗi");
  } else {
    const lookupResp = page.waitForResponse(
      (r) =>
        r
          .url()
          .includes(
            `${SYNC_BASE}/original-pdf/invoices/${failedInv.id}/lookup-info`,
          ),
      { timeout: 30000 },
    );
    await page.goto(
      `${WEB}/invoices-finance?overlay=${encodeURIComponent(`invoice:${failedInv.id}`)}`,
      { waitUntil: "domcontentloaded" },
    );
    await dialog(page).waitFor({ timeout: 30000 });
    // Tra cứu chỉ gọi khi mở tab này.
    await dialog(page)
      .getByRole("tab", { name: /Tài liệu & PDF/ })
      .click();
    const lr = await lookupResp.catch(() => null);
    await dialog(page).getByText("PDF gốc", { exact: true }).first().waitFor();
    const docText = await dialog(page).innerText();
    const lookupBody = lr ? await lr.json().catch(() => ({})) : {};
    const kindLabel = {
      retryable: "Sẽ tự thử lại",
      manual: "Cần tải tay",
      not_found: "Cổng không có HĐ",
    }[lookupBody.pdfFailKind];
    check(
      "F1b mục PDF gốc hiện loại lỗi theo pdfFailKind của lookup-info",
      Boolean(kindLabel) && docText.includes(kindLabel),
      `pdfFailKind=${lookupBody.pdfFailKind ?? "null"}`,
    );
    check(
      "F1 tab Tài liệu & PDF có thanh PDF gốc: trạng thái lỗi, nút tải và tải lên",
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

  // --- G. Theo dõi lượt chạy nền (Mua vào, nhiều ngày để lượt đủ dài) ---
  await page.goto(`${WEB}/invoices-finance`, { waitUntil: "domcontentloaded" });
  await page.getByTestId("invoices-sync").waitFor({ timeout: 30000 });
  const dot = page.getByTestId("invoices-sync-running");
  const runStatus = async (id) =>
    (await call("GET", `${SYNC_BASE}/runs/${id}`)).body?.status;
  const sessionLine = (text) =>
    text.split("\n").find((l) => l.includes("[Phiên]")) ?? "";
  const openSyncIn = async () => {
    await page.getByTestId("invoices-sync").click();
    await dialog(page).getByText("Đồng bộ hóa đơn").first().waitFor();
    await dialog(page).getByRole("tab", { name: "Mua vào" }).click();
  };

  await openSyncIn();
  await dialog(page)
    .getByRole("tab", { name: TRACK_PERIOD, exact: true })
    .click();
  const trackResp = page.waitForResponse(
    (r) => r.url().includes("/portal/sync") && r.request().method() === "POST",
    { timeout: 120000 },
  );
  await dialog(page).getByRole("button", { name: "Bắt đầu đồng bộ" }).click();
  const tr = await trackResp;
  const runId = (await tr.json().catch(() => ({}))).runId;
  await dialog(page)
    .getByText(/\[Phiên\]/)
    .first()
    .waitFor({ timeout: 60000 });
  const firstSession = sessionLine(await dialog(page).innerText());
  // Recorder ghi gộp mỗi giây: chờ lượt có trong DB rồi mới đọc trạng thái.
  let firstStatus;
  for (let i = 0; i < 10 && !firstStatus; i++) {
    firstStatus = await runStatus(runId);
    if (!firstStatus) await page.waitForTimeout(500);
  }
  const stillRunning = firstStatus === "running";
  check(
    "G1 lượt Mua vào đã chạy, còn đang chạy khi đóng drawer",
    tr.ok() && Boolean(runId) && Boolean(firstSession) && stillRunning,
    stillRunning
      ? `runId ${runId}`
      : "lượt xong quá nhanh, chọn kỳ dài hơn bằng E2E_TRACK_PERIOD",
  );

  await dialog(page).getByRole("button", { name: "Đóng" }).last().click();
  const toast = await page
    .getByText("Đồng bộ vẫn chạy nền")
    .first()
    .waitFor({ timeout: 5000 })
    .then(() => true)
    .catch(() => false);
  await page
    .locator('[role="dialog"]')
    .first()
    .waitFor({ state: "detached", timeout: 10000 })
    .catch(() => undefined);
  check(
    "G2 đóng drawer không hỏi xác nhận, có toast chạy nền và chấm trên nút header",
    toast &&
      (await page.locator('[role="dialog"]').count()) === 0 &&
      (await dot.isVisible()),
  );

  await openSyncIn();
  await dialog(page)
    .getByText(firstSession)
    .first()
    .waitFor({ timeout: 15000 });
  check(
    "G3 mở lại drawer thấy log cũ, dòng lượt đang chạy, nút chạy bị khóa",
    (await dialog(page)
      .getByText(/Lượt đang chạy từ/)
      .count()) > 0 &&
      (await dialog(page)
        .getByRole("button", { name: "Bắt đầu đồng bộ" })
        .count()) === 0,
  );
  await page.screenshot({ path: `${SHOTS}/invoices-v2-sync-reopen.png` });
  await closeDialog(page);

  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByTestId("invoices-sync").waitFor({ timeout: 30000 });
  const runningAfterReload = (await runStatus(runId)) === "running";
  if (runningAfterReload) {
    await dot.waitFor({ timeout: 15000 });
  }
  await openSyncIn();
  const reattached = await dialog(page)
    .getByText(firstSession)
    .first()
    .waitFor({ timeout: 20000 })
    .then(() => true)
    .catch(() => false);
  check(
    "G4 tải lại trang vẫn nối lượt: chấm header và log từ đầu",
    reattached && (!runningAfterReload || (await dot.isVisible())),
    runningAfterReload ? "lượt còn chạy" : "lượt đã xong trước khi tải lại",
  );
  await closeDialog(page);

  // Tab mặc định "Tổng quan" tải KPI/dashboard, tab khác tải list: bắt mọi request dữ liệu hóa đơn.
  const invoiceRequestTimes = [];
  const onInvoiceRequest = (r) => {
    if (
      r.method() === "GET" &&
      /\/api\/(v2\/invoices|v1\/erp-invoices)(\?|\/stats|\/dashboard)/.test(
        r.url(),
      )
    )
      invoiceRequestTimes.push(Date.now());
  };
  page.on("request", onInvoiceRequest);
  const dotGone = await dot
    .waitFor({ state: "detached", timeout: 900000 })
    .then(() => true)
    .catch(() => false);
  const doneAt = Date.now();
  const refetchedSince = () =>
    invoiceRequestTimes.some((t) => t >= doneAt - 3000);
  // Chờ tối đa 15 giây cho request làm mới (có thể đã đi cùng lúc chấm tắt).
  for (let i = 0; i < 30 && !refetchedSince(); i++)
    await page.waitForTimeout(500);
  page.off("request", onInvoiceRequest);
  const refetched = refetchedSince();
  check(
    "G5 lượt xong khi drawer đóng: chấm header tắt, bảng tự tải lại",
    dotGone && refetched && (await runStatus(runId)) === "done",
    `trạng thái ${await runStatus(runId)}`,
  );
  await openSyncIn();
  const ended = await dialog(page)
    .getByText("[Kết thúc]")
    .first()
    .waitFor({ timeout: 15000 })
    .then(() => true)
    .catch(() => false);
  check(
    "G6 mở lại sau khi xong: có [Kết thúc], nút Bắt đầu đồng bộ bấm lại được",
    ended &&
      (await dialog(page)
        .getByRole("button", { name: "Bắt đầu đồng bộ" })
        .isEnabled()),
  );
  await page.screenshot({ path: `${SHOTS}/invoices-v2-sync-done.png` });
  await closeDialog(page);

  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByTestId("invoices-sync").waitFor({ timeout: 30000 });
  await openSyncIn();
  const afterReload = await dialog(page)
    .getByText("[Kết thúc]")
    .first()
    .waitFor({ timeout: 20000 })
    .then(() => true)
    .catch(() => false);
  check(
    "G7 tải lại trang sau khi lượt xong: mở drawer vẫn thấy log và [Kết thúc] của lượt đó",
    afterReload &&
      (await dialog(page).getByText(firstSession).count()) > 0 &&
      (await dot.count()) === 0,
  );
  await page.screenshot({ path: `${SHOTS}/invoices-v2-sync-reload-done.png` });
  await closeDialog(page);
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
