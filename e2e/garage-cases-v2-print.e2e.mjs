// E2E in báo giá trong drawer phiếu dịch vụ Garage V2 (/garage-cases-v2). Chỉ đọc, không ghi DB.
// A. Chân drawer có nút "In báo giá" (menu thả xuống) với 2 mục.
// B. "Báo giá sửa chữa" → khung in có tiêu đề, số phiếu, nhóm dịch vụ/phụ tùng, số tiền bằng chữ.
// C. "Lợi nhuận dự kiến" → khung in có tiêu đề, số phiếu, "Lãi tạm tính".
// Ghi đè window.print (và print của iframe react-to-print) để không mở hộp thoại; chụp ảnh bản in vào e2e/.artifacts.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin), E2E_CASE_CODE.
// Chạy: bun run e2e:garage-cases-v2-print
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolveWebUrl } from "./e2e-ports.mjs";

const WEB = resolveWebUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
const CASE_CODE = process.env.E2E_CASE_CODE ?? "GN-PDV2611-0014";
if (!PASSWORD) {
  console.error("Thiếu E2E_PASSWORD.");
  process.exit(2);
}
const SHOTS = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });
const results = [];
const check = (name, pass, detail = "") => {
  results.push({ name, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + String(detail).slice(0, 160) : ""}`,
  );
};

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const page = await (
  await browser.newContext({ viewport: { width: 1600, height: 1000 } })
).newPage();
page.setDefaultTimeout(25000);

try {
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForFunction(
    () => !document.querySelector("input[type=password]"),
    null,
    { timeout: 30000 },
  );
  await page.goto(
    `${WEB}/garage-cases-v2?tab=cases&open=${encodeURIComponent(CASE_CODE)}`,
    { waitUntil: "domcontentloaded" },
  );
  await page.evaluate(() => {
    window.__printCalls = 0;
    window.print = () => {
      window.__printCalls += 1;
    };
    // react-to-print gọi print của iframe nó tạo: chặn lại để không treo headless.
    new MutationObserver((records) => {
      for (const r of records)
        for (const n of r.addedNodes)
          if (n instanceof HTMLIFrameElement)
            n.addEventListener("load", () => {
              if (n.contentWindow)
                n.contentWindow.print = () => {
                  window.__printCalls += 1;
                };
            });
    }).observe(document.body, { childList: true, subtree: true });
  });

  const trigger = page.getByRole("button", { name: /In báo giá/ });
  await trigger.first().waitFor({ state: "visible", timeout: 40000 });
  check("A1 chân drawer có nút In báo giá", true);

  const printKind = async (label, testId) => {
    await trigger.first().click();
    const item = page.getByText(label, { exact: true }).last();
    await item.waitFor({ state: "visible" });
    await item.click();
    const sheet = page.getByTestId(testId);
    await sheet.waitFor({ state: "attached" });
    const text = await sheet.evaluate((el) => el.textContent ?? "");
    // Hiện khung ẩn để chụp ảnh bản in.
    await page.evaluate((id) => {
      const frame = document.querySelector(
        '[data-testid="garage-case-print-frame"]',
      );
      if (frame) {
        frame.style.display = "block";
        frame.style.position = "fixed";
        frame.style.inset = "0";
        frame.style.zIndex = "99999";
        frame.style.overflow = "auto";
        frame.style.background = "#fff";
        frame.style.width = "210mm";
      }
      return id;
    }, testId);
    await page.waitForTimeout(500);
    await sheet.screenshot({ path: `${SHOTS}gcv2p-${testId}.png` });
    await page.evaluate(() => {
      const frame = document.querySelector(
        '[data-testid="garage-case-print-frame"]',
      );
      if (frame)
        (frame.removeAttribute("style"), (frame.style.display = "none"));
    });
    return text;
  };

  const quote = await printKind(
    "Báo giá sửa chữa",
    "garage-repair-quote-print-sheet",
  );
  check(
    "B1 bản in có tiêu đề BÁO GIÁ SỬA CHỮA",
    /BÁO GIÁ SỬA CHỮA/i.test(quote),
  );
  check("B2 bản in có số phiếu", quote.includes(CASE_CODE));
  check(
    "B3 có nhóm NHÂN CÔNG - DỊCH VỤ và VẬT TƯ PHỤ TÙNG",
    /NHÂN CÔNG - DỊCH VỤ/i.test(quote) && /VẬT TƯ PHỤ TÙNG/i.test(quote),
  );
  check(
    "B4 có Còn phải TT và số tiền bằng chữ",
    /Còn phải TT/i.test(quote) && /bằng chữ/i.test(quote),
  );

  const profit = await printKind(
    "Lợi nhuận dự kiến",
    "garage-expected-profit-print-sheet",
  );
  check(
    "C1 bản in có tiêu đề LỢI NHUẬN DỰ KIẾN",
    /LỢI NHUẬN DỰ KIẾN/i.test(profit),
  );
  check("C2 bản in có số phiếu", profit.includes(CASE_CODE));
  check(
    "C3 có Lãi tạm tính và ĐG VỐN",
    /Lãi tạm tính/i.test(profit) && /ĐG VỐN/i.test(profit),
  );
  check(
    "C4 đã gọi in",
    (await page.evaluate(() => window.__printCalls)) >= 1,
    await page.evaluate(() => window.__printCalls),
  );
} catch (err) {
  await page.screenshot({ path: `${SHOTS}gcv2p-error.png` }).catch(() => {});
  check("Lỗi chạy", false, err instanceof Error ? err.message : err);
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
