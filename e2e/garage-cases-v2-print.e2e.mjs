// E2E menu In báo giá theo trạng thái phiếu dịch vụ Garage V2 (/cases-garage). Chỉ đọc, không ghi DB.
// Tự chọn 4 phiếu qua API: chưa hoàn thành và Hoàn thành, mỗi loại một xe bảo hiểm và một xe không bảo hiểm.
// A. Menu: chưa hoàn thành có Báo giá sửa chữa, Xuất Excel báo giá, Lệnh sửa chữa, Lợi nhuận dự kiến; Hoàn thành (xe
//    bảo hiểm và xe thường) có thêm Quyết toán lệnh, Xuất Excel quyết toán.
// B. Báo giá xe không bảo hiểm: mẫu hai nhóm hạng mục, số tiền bằng chữ.
// C. Báo giá xe bảo hiểm: có KHTT/BHTT, dịch vụ trên phụ tùng dưới, tổng BH trả khớp API; Excel cùng mẫu.
// D. Quyết toán lệnh, Lợi nhuận dự kiến dựng được; Excel quyết toán tải từ menu cùng số với bản in.
// Ghi đè window.print (và print của iframe react-to-print) để không mở hộp thoại; ảnh vào e2e/.artifacts.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin), E2E_CHROME_PATH.
// Chạy: bun run e2e:garage-cases-v2-print
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

const API = resolveApiUrl();
const WEB = resolveWebUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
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

const login = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const headers = {
  Authorization: `Bearer ${(await login.json()).data?.accessToken}`,
};
const get = async (path) => {
  const body = await (await fetch(`${API}${path}`, { headers })).json();
  return body.data ?? body;
};

/** Phiếu mới nhất theo (hoàn thành?, xe bảo hiểm?), có dòng hạng mục và không tách dòng hóa đơn. */
const pages = await Promise.all(
  [1, 2, 3, 4].map((page) =>
    get(`/api/v2/cases-garage?page=${page}&pageSize=100&sort=-issuedAt`),
  ),
);
const listed = pages.flatMap((r) => r.items ?? []);
const pick = async (completed, insurance) => {
  const candidates = listed.filter(
    (c) =>
      (c.status === "COMPLETED") === completed &&
      c.status !== "CANCELLED" &&
      c.insurerReceivableAmount > 0 === insurance,
  );
  for (const c of candidates.slice(0, 15)) {
    const detail = await get(`/api/v2/cases-garage/${c.id}`);
    if (
      Boolean(detail.quoteDetail?.isInsuranceVehicle) === insurance &&
      !detail.separateInvoiceLines &&
      detail.services?.some((line) => !line.externalDeletedAt)
    )
      return detail;
  }
  return null;
};
/** Đã đủ giá vốn: còn thiếu thì Lợi nhuận dự kiến mở modal nhập chứ không in. */
const isCosted = (c) =>
  c.services
    .filter((line) => !line.externalDeletedAt)
    .every((line) =>
      line.productTypeCode === "DV"
        ? !line.isOutsourced || line.outsourceCost !== null
        : line.partsCost !== null,
    );
const pickCosted = async () => {
  for (const c of listed.filter((c) => c.status === "COMPLETED").slice(0, 40)) {
    const detail = await get(`/api/v2/cases-garage/${c.id}`);
    if (detail.services?.length && isCosted(detail)) return detail;
  }
  return null;
};
/** Phiếu Hoàn thành đủ giá vốn có nhiều dòng nhất, để kiểm bản in nhiều trang. */
const pickLongest = async () => {
  const done = listed.filter((c) => c.status === "COMPLETED");
  let longest = null;
  for (let i = 0; i < done.length; i += 10) {
    const details = await Promise.all(
      done.slice(i, i + 10).map((c) => get(`/api/v2/cases-garage/${c.id}`)),
    );
    for (const d of details)
      if (d.services?.length > (longest?.services.length ?? 0) && isCosted(d))
        longest = d;
  }
  return longest;
};
const [openPlain, openInsured, donePlain, doneInsured] = await Promise.all([
  pick(false, false),
  pick(false, true),
  pick(true, false),
  pick(true, true),
]);

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const page = await (
  await browser.newContext({ viewport: { width: 1600, height: 1500 } })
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
  const trigger = page.getByRole("button", { name: /In báo giá/ });

  const openCase = async (record) => {
    await page.goto(
      `${WEB}/cases-garage?tab=cases&open=${encodeURIComponent(record.caseCode)}`,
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
                    // Giữ doctype như tài liệu thật, thiếu thì bảng sai cỡ chữ và đếm trang sai.
                    window.__printedHtml = `<!DOCTYPE html>${n.contentDocument.documentElement.outerHTML}`;
                  };
              });
      }).observe(document.body, { childList: true, subtree: true });
    });
    await trigger.first().waitFor({ state: "visible", timeout: 40000 });
  };

  const LABELS = [
    "Báo giá sửa chữa",
    "Xuất Excel báo giá",
    "Lệnh sửa chữa",
    "Quyết toán lệnh",
    "Xuất Excel quyết toán",
    "Lợi nhuận dự kiến",
  ];
  const checkMenu = async (name, record, expected) => {
    if (!record) return check(name, false, "không có phiếu phù hợp trên DB");
    await openCase(record);
    await trigger.first().click();
    await page
      .getByText("Lợi nhuận dự kiến", { exact: true })
      .last()
      .waitFor({ state: "visible" });
    const shown = [];
    for (const label of LABELS)
      if (
        await page
          .getByText(label, { exact: true })
          .locator("visible=true")
          .count()
      )
        shown.push(label);
    await page.screenshot({ path: `${SHOTS}gcv2p-${name.slice(0, 2)}.png` });
    await trigger.first().click();
    check(
      name,
      shown.join() === expected.join(),
      `${record.caseCode}: ${shown}`,
    );
  };

  const printKind = async (label, testId, shot) => {
    await trigger.first().click();
    const item = page.getByText(label, { exact: true }).last();
    await item.waitFor({ state: "visible" });
    await item.click();
    const sheet = page.getByTestId(testId);
    await sheet.waitFor({ state: "attached" });
    const text = await sheet.evaluate((el) => el.textContent ?? "");
    // Hiện khung ẩn để chụp ảnh bản in.
    const toggle = (show) =>
      page.evaluate((visible) => {
        const frame = document.querySelector(
          '[data-testid="garage-case-print-frame"]',
        );
        if (!frame) return;
        frame.style.cssText = visible
          ? "display:block;position:fixed;inset:0;z-index:99999;overflow:auto;background:#fff;width:189.5mm"
          : "display:none";
      }, show);
    await toggle(true);
    await page.waitForTimeout(500);
    await sheet.screenshot({ path: `${SHOTS}gcv2p-${shot}.png` });
    await toggle(false);
    return text;
  };

  const DONE = [
    "Báo giá sửa chữa",
    "Xuất Excel báo giá",
    "Lệnh sửa chữa",
    "Quyết toán lệnh",
    "Xuất Excel quyết toán",
    "Lợi nhuận dự kiến",
  ];
  const OPEN = [
    "Báo giá sửa chữa",
    "Xuất Excel báo giá",
    "Lệnh sửa chữa",
    "Lợi nhuận dự kiến",
  ];

  await checkMenu("A1 chưa hoàn thành, xe thường", openPlain, OPEN);
  if (openPlain) {
    const text = await printKind(
      "Báo giá sửa chữa",
      "garage-repair-quote-print-sheet",
      "quote-plain",
    );
    check(
      "B1 mẫu xe thường: hai nhóm hạng mục và số tiền bằng chữ",
      text.includes(openPlain.caseCode) &&
        /NHÂN CÔNG - DỊCH VỤ/i.test(text) &&
        /VẬT TƯ PHỤ TÙNG/i.test(text) &&
        /bằng chữ/i.test(text) &&
        !text.includes("BHTT"),
    );
  }

  if (openPlain) {
    const text = await printKind(
      "Lệnh sửa chữa",
      "garage-repair-order-print-sheet",
      "repair-order",
    );
    check(
      "B2 Lệnh sửa chữa: có KTV, Ghi chú, không có tổng tiền",
      ["Lệnh sửa chữa", openPlain.caseCode, "KTV", "Ghi chú"].every((v) =>
        text.includes(v),
      ) && !/bằng chữ/i.test(text),
    );
  }

  await checkMenu("A2 chưa hoàn thành, xe bảo hiểm", openInsured, OPEN);
  if (openInsured) {
    const text = await printKind(
      "Báo giá sửa chữa",
      "garage-repair-quote-print-sheet",
      "quote-insurance",
    );
    const money = (v) => Math.round(v).toLocaleString("en-US");
    check(
      "C1 mẫu bảo hiểm có KHTT, BHTT và bảng chia",
      ["BÁO GIÁ SỬA CHỮA", "KHTT", "BHTT", "BH thanh toán"].every((v) =>
        text.includes(v),
      ),
    );
    check(
      "C2 BH trả và tổng cộng khớp số của phiếu",
      text.includes(money(openInsured.insurerReceivableAmount)) &&
        text.includes(money(openInsured.totalAmountWithTax)),
      `${money(openInsured.insurerReceivableAmount)} / ${money(openInsured.totalAmountWithTax)}`,
    );
    const lines = openInsured.services
      .filter((line) => !line.externalDeletedAt)
      .sort((a, b) => a.lineNumber - b.lineNumber);
    const isService = (line) => line.productTypeCode === "DV";
    const expected = [
      ...lines.filter(isService),
      ...lines.filter((line) => !isService(line)),
    ].map((line) => (line.productName ?? line.description ?? "").trim());
    const printed = await page
      .getByTestId("print-insurance-quote-lines")
      .evaluate((table) =>
        [...table.querySelectorAll("tbody tr")]
          .filter((tr) => tr.children.length === 11)
          .map((tr) => tr.children[1].textContent?.trim()),
      );
    check(
      "C3 dịch vụ ở trên, phụ tùng ở dưới",
      printed.join("|") === expected.join("|"),
      `${lines.filter(isService).length} dịch vụ, ${lines.length} dòng`,
    );
    const xlsx = await fetch(
      `${API}/api/v2/cases-garage/${openInsured.id}/export/repair-quote`,
      { headers },
    );
    const file = `${SHOTS}gcv2p-quote-insurance.xlsx`;
    writeFileSync(file, Buffer.from(await xlsx.arrayBuffer()));
    const content = execFileSync("unzip", ["-p", file], {
      encoding: "utf8",
      maxBuffer: 1 << 26,
    });
    check(
      "C4 file Excel cùng mẫu bảo hiểm",
      xlsx.ok &&
        ["KHTT", "BHTT", "BH thanh toán"].every((v) => content.includes(v)),
      xlsx.status,
    );
  }

  await checkMenu("A3 Hoàn thành, xe bảo hiểm", doneInsured, DONE);
  if (doneInsured) {
    const text = await printKind(
      "Quyết toán lệnh",
      "garage-insurance-settlement-print-sheet",
      "settlement",
    );
    check(
      "D1 bản in Quyết toán lệnh, không có cột Đơn giá XHĐ",
      /QUYẾT TOÁN LỆNH/.test(text) &&
        text.includes(doneInsured.caseCode) &&
        !text.includes("Đơn giá XHĐ"),
    );
    await trigger.first().click();
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByText("Xuất Excel quyết toán", { exact: true }).last().click(),
    ]);
    const file = `${SHOTS}gcv2p-settlement.xlsx`;
    await download.saveAs(file);
    const content = execFileSync("unzip", ["-p", file], {
      encoding: "utf8",
      maxBuffer: 1 << 26,
    });
    // Số nguyên trong ô Excel so với số BH trả của phiếu.
    const values = [...content.matchAll(/<v>([\d.]+)<\/v>/g)].map((m) =>
      Math.round(Number(m[1])),
    );
    check(
      "D1b Excel quyết toán tải từ menu, cùng mẫu và số BH trả",
      download.suggestedFilename() ===
        `QuyetToanLenh_${doneInsured.caseCode}.xlsx` &&
        ["QUYẾT TOÁN LỆNH", "Nội bộ khuyến mại"].every((v) =>
          content.includes(v),
        ) &&
        !content.includes("Đơn giá XHĐ") &&
        values.includes(Math.round(doneInsured.insurerReceivableAmount)),
      download.suggestedFilename(),
    );
  }

  await checkMenu("A4 Hoàn thành, xe thường", donePlain, DONE);
  if (donePlain) {
    const settlement = await printKind(
      "Quyết toán lệnh",
      "garage-insurance-settlement-print-sheet",
      "settlement-plain",
    );
    const res = await fetch(
      `${API}/api/v2/cases-garage/${donePlain.id}/export/insurance-settlement`,
      { headers },
    );
    const quote = donePlain.quoteDetail;
    const internal = quote?.internalPaymentApplied
      ? (quote.generalCommissionAmount ?? 0)
      : 0;
    check(
      "D1c xe thường: Quyết toán lệnh theo mẫu báo giá, Tổng cộng gồm nội bộ thanh toán, Excel tải được",
      settlement.includes("Tổng Cộng VẬT TƯ PHỤ TÙNG") &&
        !settlement.includes("BH thanh toán") &&
        settlement.includes(
          (donePlain.totalAmountWithTax + internal).toLocaleString("en-US"),
        ) &&
        res.ok,
      `${donePlain.totalAmountWithTax} / ${res.status}`,
    );
  }

  const costed = await pickCosted();
  check(
    "D0 có phiếu đủ giá vốn để in lợi nhuận",
    Boolean(costed),
    costed?.caseCode,
  );
  if (costed) {
    await openCase(costed);
    const text = await printKind(
      "Lợi nhuận dự kiến",
      "garage-expected-profit-print-sheet",
      "profit",
    );
    check(
      "D2 bản in Lợi nhuận dự kiến",
      /LỢI NHUẬN DỰ KIẾN/i.test(text) && /Lãi tạm tính/i.test(text),
    );
    const calls = await page.evaluate(() => window.__printCalls);
    check("D3 đã gọi in", calls >= 1, calls);

    // In đúng tài liệu gửi ra máy in: CSS khung app từng cắt mất phần sau trang đầu.
    const longest = await pickLongest();
    await openCase(longest);
    await printKind(
      "Lợi nhuận dự kiến",
      "garage-expected-profit-print-sheet",
      "profit-long",
    );
    await page.waitForFunction(() => window.__printedHtml);
    const tab = await page.context().newPage();
    await tab.setContent(await page.evaluate(() => window.__printedHtml), {
      waitUntil: "load",
    });
    const pdf = await tab.pdf({ preferCSSPageSize: true, format: "A4" });
    await tab.close();
    const file = `${SHOTS}gcv2p-profit-long.pdf`;
    writeFileSync(file, pdf);
    const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) ?? [])
      .length;
    const last = execFileSync("pdftotext", ["-f", String(pages), file, "-"], {
      encoding: "utf8",
    });
    check(
      "D4 phiếu dài in đủ trang, trang cuối có lãi tạm tính và chữ ký",
      pages > 1 && /Lãi tạm tính/.test(last) && /Kế Toán Dịch Vụ/.test(last),
      `${longest.caseCode}: ${longest.services.length} dòng, ${pages} trang`,
    );
  }
} catch (err) {
  await page.screenshot({ path: `${SHOTS}gcv2p-error.png` }).catch(() => {});
  check("Lỗi chạy", false, err instanceof Error ? err.message : err);
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
