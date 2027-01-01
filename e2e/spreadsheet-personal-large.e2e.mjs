// E2E bảng tính lớn (/spreadsheet-personal): nhập file 10.000 dòng x 20 cột, đo thời gian gõ một ô,
// cuộn, Ctrl+End, lưu rồi tải lại đủ dòng; nhập file 10.030 dòng thì báo số dòng bị bỏ.
// Tự xóa bảng tính đã tạo. Chạy riêng: bun e2e/spreadsheet-personal-large.e2e.mjs
import * as XLSX from "xlsx";
import { API, openBrowser, WEB } from "./file-attachments-helpers.mjs";
import { downloader, pdfPages } from "./spreadsheet-download.mjs";
import { cell, setCell, waitCellText } from "./spreadsheet-personal-ops.mjs";

const EMAIL = process.env.E2E_TAO_EMAIL ?? "ai-test-tao@example.com";
const LIMIT_MS = 200;

const xlsxFile = (rows) => {
  const data = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: 20 }, (_, c) =>
      c === 0 ? `Nhóm ${r % 50}` : (r + 1) * 10 + c,
    ),
  );
  const ws = XLSX.utils.aoa_to_sheet(data);
  for (let i = 0; i < 20; i += 1)
    ws[`W${i + 1}`] = {
      t: "n",
      f: `SUMIFS(B1:B${rows},A1:A${rows},"Nhóm ${i}")`,
    };
  ws["!ref"] = `A1:W${rows}`;
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Data");
  return {
    name: `E2E lon ${rows} ${Date.now()}.xlsx`,
    mimeType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    buffer: XLSX.write(wb, { type: "buffer", bookType: "xlsx" }),
  };
};

const median = (list) =>
  [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

const check = (ok, label) => {
  if (!ok) throw new Error(label);
  console.log(`PASS  ${label}`);
};

/** Từ lúc nhấn Enter tới khung hình kế tiếp sau khi bảng đã đổi. */
async function typeAndMeasure(page, ref, value) {
  await cell(page, ref).click();
  await page.keyboard.type(value);
  await page.evaluate(() => {
    window.__took = null;
    document.addEventListener(
      "keydown",
      () => {
        const start = performance.now();
        requestAnimationFrame(() =>
          setTimeout(() => (window.__took = performance.now() - start)),
        );
      },
      { capture: true, once: true },
    );
  });
  await page.keyboard.press("Enter");
  const handle = await page.waitForFunction(() => window.__took);
  await waitCellText(page, ref, value);
  return handle.jsonValue();
}

/** Cuộn 100 px mỗi khung hình (lăn chuột nhanh), đo từng khung hình và đếm lần thấy khoảng trắng. */
const scrollFrames = (page, steps = 240) =>
  page.evaluate(async (steps) => {
    const grid = document.querySelector('[data-spreadsheet-grid="true"]');
    const frame = () => new Promise(requestAnimationFrame);
    const times = [];
    let blank = 0;
    for (let i = 0; i < steps; i += 1) {
      const start = performance.now();
      grid.scrollTop += 100;
      await frame();
      times.push(performance.now() - start);
      const box = grid.getBoundingClientRect();
      const el = document.elementFromPoint(
        box.left + 200,
        box.top + box.height / 2,
      );
      if (!el?.closest("[data-cell]")) blank += 1;
    }
    grid.scrollTop = 0;
    await frame();
    return { times, blank };
  }, steps);

const { browser, page } = await openBrowser({ email: EMAIL });
let savedId = null;
let auth = null;
try {
  await page.goto(`${WEB}/spreadsheet-personal`);
  await cell(page, "A1").waitFor({ timeout: 20000 });
  const input = page.locator('input[type="file"]').first();
  // Mốc so sánh: bảng 100 dòng vẽ hết, không cắt dòng. Chrome chạy ngầm vẽ bằng CPU nên số tuyệt đối cao hơn máy thật.
  await input.setInputFiles(xlsxFile(100));
  await waitCellText(page, "B1", "11");
  const small = median((await scrollFrames(page, 20)).times);
  await input.setInputFiles(xlsxFile(10000));
  await page.waitForFunction(
    () => document.querySelectorAll("tr[data-grid-row]").length < 60,
  );
  await waitCellText(page, "B1", "11");
  const drawn = await page.locator("tr[data-grid-row]").count();
  check(drawn < 120, `chỉ vẽ ${drawn} dòng trong 10.000`);

  const times = [];
  for (let i = 0; i < 7; i += 1)
    times.push(await typeAndMeasure(page, `C${i + 2}`, String(7001 + i)));
  const shown = times.map(Math.round).join(", ");
  console.log(`INFO  gõ một ô (ms): ${shown}`);
  check(
    median(times) < LIMIT_MS,
    `gõ một ô: ${Math.round(median(times))} ms < ${LIMIT_MS} ms`,
  );

  const { times: frames, blank } = await scrollFrames(page);
  const slow = [...frames].sort((a, b) => a - b)[
    Math.floor(frames.length * 0.95)
  ];
  check(
    blank === 0 && median(frames) < small * 1.3 && slow < 100,
    `cuộn: ${Math.round(median(frames))} ms một khung hình, bảng 100 dòng ${Math.round(small)} ms (95% dưới ${Math.round(slow)} ms), ${blank} lần trắng`,
  );

  await cell(page, "A1").click();
  await page.keyboard.press("Control+ArrowDown");
  await cell(page, "A10000").waitFor({ timeout: 5000 });
  check(await cell(page, "A10000").isVisible(), "Ctrl+↓ tới dòng 10.000");
  await setCell(page, "B10000", "123456");
  await waitCellText(page, "B10000", "123456");

  const saving = page.waitForResponse(
    (r) =>
      r.url().includes("/api/v2/spreadsheet-personal") &&
      r.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  const res = await saving;
  auth = res.request().headers().authorization;
  const bytes = res.request().postDataBuffer()?.length ?? 0;
  check(
    res.ok(),
    `lưu được, gửi ${(bytes / 1048576).toFixed(1)} MB (${res.status()})`,
  );
  savedId = (await res.json()).id;
  await page.waitForURL(/id=/);
  // Phiên trình duyệt khác: không có nháp, phải tải từ server.
  const other = await browser.newContext({
    storageState: await page.context().storageState(),
    viewport: { width: 1440, height: 900 },
  });
  const fresh = await other.newPage();
  await fresh.goto(page.url());
  await cell(fresh, "A1").waitFor({ timeout: 20000 });
  await waitCellText(fresh, "C2", "7001");
  await cell(fresh, "A1").click();
  await fresh.keyboard.press("Control+ArrowDown");
  await waitCellText(fresh, "B10000", "123456");
  check(true, "mở lại đủ 10.000 dòng, giữ số vừa sửa");
  await other.close();

  // PDF 10.000 dòng: trang không đứng quá 1 giây, hủy giữa chừng không tải gì.
  await page.evaluate(() => {
    window.__gap = 0;
    let last = performance.now();
    const tick = () => {
      const now = performance.now();
      window.__gap = Math.max(window.__gap, now - last);
      last = now;
      window.__tick = requestAnimationFrame(tick);
    };
    tick();
  });
  const files = downloader(page);
  await files.open("PDF");
  const start = Date.now();
  const pdf = await files.save(120000);
  const took = Date.now() - start;
  const gap = await page.evaluate(() => {
    cancelAnimationFrame(window.__tick);
    return Math.round(window.__gap);
  });
  const pages = pdfPages(pdf.path);
  check(
    pages > 50 && took < 30000,
    `PDF 10.000 dòng x 23 cột: ${pages} trang, ${(took / 1000).toFixed(1)} giây, trang đứng lâu nhất ${gap} ms`,
  );
  await files.open("PDF");
  let late = 0;
  page.on("download", () => (late += 1));
  await files.confirm.click();
  await page.getByText("Đang tạo file PDF").waitFor();
  await page.getByRole("button", { name: "Hủy", exact: true }).click();
  await files.box.waitFor({ state: "hidden" });
  await page.waitForTimeout(3000);
  check(late === 0, "hủy giữa chừng: không tải file nào");

  await input.setInputFiles(xlsxFile(10030));
  await page.getByText("bỏ bớt: 30 dòng").waitFor({ timeout: 15000 });
  check(true, "file 10.030 dòng: báo bỏ 30 dòng");
} catch (error) {
  console.error("FAIL ", error);
  process.exitCode = 1;
} finally {
  if (savedId && auth) {
    for (const path of [savedId, `${savedId}/permanent`])
      await fetch(`${API}/api/v2/spreadsheet-personal/${path}`, {
        method: "DELETE",
        headers: { Authorization: auth },
      });
    console.log("INFO  đã xóa bảng tính thử");
  }
  await browser.close();
}
