// E2E bản in Phiếu tiếp nhận xe: đếm trang của đúng tài liệu gửi ra máy in (react-to-print).
// Tạo một phiếu nháp E2E-* có ảnh, in từ menu chuột phải của dòng, rồi xóa ảnh và phiếu trong `finally`.
// Kết quả kiểm lúc giao chèn vào phản hồi API ngay trong trình duyệt, nên không để lại phiếu đã giao trong DB.
// A. Chưa giao, không ảnh: đúng một trang. B. Chưa giao, có ảnh: thêm trang ảnh.
// C. Đã kiểm lúc giao, có ảnh: trang nhận, trang giao, trang ảnh.
// Chỉ chạy trên DB dev/test. Cần `pdftotext`. Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL.
// Chạy: bun run e2e:vehicle-receptions-garage-print
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import {
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const BASE = "/api/v2/cases-garage/receptions";
const PHOTO_COUNT = 6;
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);
const { state, check } = makeChecker();
const call = apiCall(await apiLogin(EMAIL));
const plate = `E2E-IN${Date.now().toString(36).slice(-4).toUpperCase()}`;
const { browser, page } = await openBrowser({ email: EMAIL });
page.setDefaultTimeout(20000);

/** Giữ lại tài liệu in thay vì mở hộp thoại; ảnh blob đổi sang data URL để mở được ở tab khác. */
const capturePrint = () =>
  page.evaluate(() => {
    window.print = () => {};
    const inline = (img) => {
      if (!img.src.startsWith("blob:") || !img.naturalWidth) return;
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext("2d").drawImage(img, 0, 0);
      img.src = canvas.toDataURL();
    };
    new MutationObserver((records) => {
      for (const n of records.flatMap((r) => [...r.addedNodes]))
        if (n instanceof HTMLIFrameElement)
          n.addEventListener("load", () => {
            if (!n.contentWindow) return;
            n.contentWindow.print = () => {
              n.contentDocument.querySelectorAll("img").forEach(inline);
              // Giữ doctype như tài liệu thật (thiếu thì bảng sai cỡ chữ) và base để ảnh /... tải được.
              const base = n.contentDocument.createElement("base");
              base.href = location.origin;
              n.contentDocument.head.prepend(base);
              window.__printedHtml = `<!DOCTYPE html>${n.contentDocument.documentElement.outerHTML}`;
            };
          });
    }).observe(document.body, { childList: true, subtree: true });
  });

/** In phiếu từ dòng bảng, trả về chữ của từng trang PDF. */
async function printPages(name) {
  await page.goto(`${WEB}/cases-garage?tab=receptions`, {
    waitUntil: "domcontentloaded",
  });
  await capturePrint();
  await page.getByText(plate).first().click({ button: "right" });
  await page.getByText("In / Xuất PDF", { exact: true }).last().click();
  await page.waitForFunction(() => window.__printedHtml);
  const tab = await browser.newPage();
  await tab.setContent(await page.evaluate(() => window.__printedHtml), {
    waitUntil: "load",
  });
  const file = `${SHOTS}reception-print-${name}.pdf`;
  writeFileSync(file, await tab.pdf({ preferCSSPageSize: true, format: "A4" }));
  await tab.close();
  const text = execFileSync("pdftotext", [file, "-"], { encoding: "utf8" });
  return text.split("\f").slice(0, -1);
}

let id;
try {
  const created = await call("POST", BASE, {
    bodyType: "SEDAN_4D",
    caseId: null,
    customerName: "E2E Khách in phiếu",
    customerPhone: `849${String(Date.now()).slice(-8)}`,
    licensePlate: plate,
    testDriveConsent: false,
  });
  id = created.body?.data?.id;
  if (!id) throw new Error(`Không tạo được phiếu thử: ${created.status}`);

  const plain = await printPages("plain");
  check(
    "A phiếu chưa có ảnh in đúng một trang",
    plain.length === 1,
    plain.length,
  );

  const form = new FormData();
  form.append("stage", "RECEPTION");
  form.append("angle", "OTHER");
  for (let i = 0; i < PHOTO_COUNT; i++)
    form.append(
      "files",
      new Blob([PNG], { type: "image/png" }),
      `e2e-${i}.png`,
    );
  const uploaded = await call("POST", `${BASE}/${id}/photos`, form);
  if (uploaded.status >= 300) throw new Error(`Tải ảnh: ${uploaded.status}`);

  const photos = await printPages("photos");
  check(
    "B phiếu có ảnh in thêm trang ảnh",
    photos.length === 2 && /Hình ảnh/i.test(photos[1]),
    `${photos.length} trang`,
  );

  await page.route(`**${BASE}/${id}`, async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    const { checks } = json.data;
    checks.DELIVERY = checks.RECEPTION.map((section) => ({
      ...section,
      items: section.items.map((item) => ({ ...item, result: "OK" })),
    }));
    await route.fulfill({ response, json });
  });
  const delivery = await printPages("delivery");
  check(
    "C phiếu đã kiểm lúc giao in đủ trang nhận, trang giao, trang ảnh",
    delivery.length === 3 &&
      !/Kiểm tra lúc giao xe/.test(delivery[0]) &&
      /Kiểm tra lúc giao xe/.test(delivery[1]) &&
      /Hình ảnh/i.test(delivery[2]),
    `${delivery.length} trang`,
  );
} catch (err) {
  await page
    .screenshot({ path: `${SHOTS}reception-print-error.png` })
    .catch(() => {});
  check("Lỗi chạy", false, err instanceof Error ? err.message : err);
} finally {
  await browser.close();
  if (id) {
    const detail = (await call("GET", `${BASE}/${id}`)).body?.data;
    for (const photo of detail?.photos?.RECEPTION ?? [])
      await call("DELETE", `${BASE}/${id}/photos/${photo.id}`);
    await call("DELETE", `${BASE}/${id}`);
    const after = await call("GET", `${BASE}/${id}`);
    check("Z đã xóa phiếu thử", after.status === 404, after.status);
  }
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nĐạt hết");
process.exit(state.failed ? 1 : 0);
