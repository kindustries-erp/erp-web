// E2E Cấn trừ dòng tiền V2 (/cashflow-management), plan netoff-flow-v2.
// A. Drawer: cấn 2 hóa đơn vào 1 dòng thu, số còn phải cấn của hóa đơn giảm, sổ V1 đứng yên. B. Gỡ cả hai, số về 0.
// C. Đối chiếu: tải file, kiểm dropdown, sửa, upload, upload lại (lô trước Đã bỏ), xác nhận, áp.
// D. Lịch sử: Đã bỏ, x/y, file kết quả, hoàn tác; số liệu đổi sau xem trước thì hiện lỗi FlowResult; bỏ lô.
// E. Mobile 390x844: drawer cấn trừ và đối chiếu không tràn ngang.
// F. Mục liên kết tra cứu: tìm theo số tiền và số HĐ, gắn, gỡ; icon giải thích.
// H. Drawer hai cột: chọn được mọi combobox, kể cả khi toàn màn hình.
// I. Màn xem có tab con, màn sửa có mục lục; nút hành động ở footer; icon × đứng trước mũi tên; gõ tìm chỉ gọi 1 lần.
// G. Theo đối tượng: gắn đối tượng trong drawer, phân bổ tự động, để trên đối tượng, lịch sử,
//    cột/bộ lọc "Cấn trừ" ở bảng. Cần E2E_PARTNER_TAX_CODE (khách còn ≥2 HĐ bán mở); thiếu thì bỏ qua.
// CÓ GHI DB và R2: chỉ chạy trên DB dev/demo. Cấn thử được gỡ/hoàn tác; `finally` dọn phần sót.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin).
// Chạy: bun run e2e:cashflow-netoff-v2
import { chromium } from "playwright-core";
import { createRequire } from "node:module";
import { mkdirSync, rmSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

// exceljs nằm ở repo API (web không phụ thuộc exceljs); chỉ E2E cần để sửa file.
const ExcelJS = createRequire(
  new URL("../../erp-api/package.json", import.meta.url),
)("exceljs");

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
const VOUCHERS = "/api/v2/cashflow-vouchers-management";
const NETOFF = "/api/v2/netoff-flow-finance";
const PAGE_URL = `${WEB}/cashflow-management`;
const SEARCH = "Số HĐ, ký hiệu, đối tác, MST, diễn giải, số tiền";
const NETOFF_TAB = /^Cấn trừ/;
const LINKS_TAB = /^Liên kết/;
const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 1500) : ""}`,
  );
};
const shot = (page, name) =>
  page
    .screenshot({ path: `${SHOTS}cashflow-netoff-v2-${name}.png` })
    .catch(() => {});
// Ảnh cho HUONG-DAN-DOI-CHIEU-SO-QUY.md (skill erp-e2e-playwright, references/user-guide.md).
const GUIDE = new URL("./.artifacts/doi-chieu-so-quy-guide/", import.meta.url)
  .pathname;
rmSync(GUIDE, { recursive: true, force: true });
mkdirSync(GUIDE, { recursive: true });
let guideNo = 0;
const guide = async (page, name) => {
  await page.evaluate(() => {
    for (const tip of document.querySelectorAll("[role='tooltip']")) {
      const box = tip.closest("[data-radix-popper-content-wrapper]");
      if (box) box.style.visibility = "hidden";
    }
  });
  await page.waitForTimeout(700);
  guideNo += 1;
  await page
    .screenshot({
      path: `${GUIDE}${String(guideNo).padStart(2, "0")}-${name}.png`,
    })
    .catch(() => {});
};
async function step(name, page, fn) {
  try {
    await fn();
  } catch (err) {
    await shot(page, `fail-${name.slice(0, 2)}`);
    check(name, false, err instanceof Error ? err.message : err);
  }
}

// ---------- API ----------
const login = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const token = (await login.json()).data?.accessToken;
check("A0 đăng nhập API", Boolean(token));
const api = async (method, path, body, headers = {}) => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : null;
  return { status: res.status, data: json?.data ?? json };
};
const netoff = async (id) => (await api("GET", `${NETOFF}/sources/${id}`)).data;

// Dòng thu chưa cấn, chưa hạch toán, không chi nhánh, có 2 hóa đơn gợi ý còn dư.
let target = null;
let invoices = [];
const list = await api("GET", `${VOUCHERS}?transactionType=IN&pageSize=200`);
// Ưu tiên dòng chưa gắn chi nhánh; demo đã gắn hết thì lấy dòng có chi nhánh.
const rows = (list.data?.items ?? [])
  .filter((row) => row.amount >= 5000)
  .sort((a, b) => (a.branchIds?.length ?? 0) - (b.branchIds?.length ?? 0));
for (const row of rows) {
  const d = await netoff(row.id);
  const s = d?.source;
  if (!s || s.blockedReason || s.journalPosted || s.used > 0) continue;
  const found = await api(
    "GET",
    `${NETOFF}/sources/${row.id}/suggestions?search=1&limit=50`,
  );
  const open = (found.data?.items ?? []).filter((i) => i.remaining >= 5000);
  if (open.length >= 2) {
    target = (await api("GET", `${VOUCHERS}/${row.id}`)).data;
    invoices = open.slice(0, 2);
    break;
  }
}
check("A0 có dòng thu và 2 hóa đơn để thử", target, target?.voucherCode);
if (!target) process.exit(1);
const tab = target.sourceType === "BANK" ? "bank" : "cash";
const originalNote = target.note ?? "";
/** Số còn phải cấn của hóa đơn theo V2. */
const remainingOf = async (invoice) => {
  const path = `${NETOFF}/targets/${invoice.invoiceId}/allocations`;
  return (await api("GET", path)).data?.extraData?.remaining;
};
/** Sổ V1 đã đóng băng: cấn trừ V2 không được ghi sang dòng V1 cùng id. */
const v1Transaction = async () => {
  const path = `/api/v1/bank-transactions-core/transactions/${target.id}`;
  return JSON.stringify(await api("GET", path));
};
const v1Before = await v1Transaction();

// ---------- UI ----------
const browser = await chromium.launch({
  executablePath: CHROME,
  args: ["--no-sandbox"],
});
const uiLogin = async (context) => {
  const page = await context.newPage();
  // Bảng và file đối chiếu mở ở "tháng này": đứng ở ngày của dòng thử
  await page.clock.setFixedTime(new Date(`${target.transDate}T10:00`));
  page.setDefaultTimeout(25000);
  // Vite dev nạp hàng nghìn module mỗi lần tải lại trang, chậm hơn hẳn thao tác.
  page.setDefaultNavigationTimeout(90000);
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForFunction(
    () => !document.querySelector("input[type=password]"),
    null,
    { timeout: 30000 },
  );
  return page;
};
const overflowX = (page) =>
  page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
/** Nút đang nằm ở footer drawer: footer ghim đáy màn hình, thân drawer cuộn phía trên. */
const inFooter = async (page, locator) => {
  const box = await locator.boundingBox();
  return (
    Boolean(box) && page.viewportSize().height - (box.y + box.height) <= 40
  );
};
/** Nút "Cấn trừ" của footer (thanh bước có mục cùng tên, đứng trước trong DOM). */
const footerSubmit = (page) =>
  page.getByRole("button", { name: "Cấn trừ", exact: true }).last();
/** Chuyển tab chính hoặc tab con của drawer (tên tab con có kèm số đếm). */
const openTab = (page, name) =>
  page.getByRole("tab", { name, exact: typeof name === "string" }).click();
/** "Đối chiếu" nằm trong menu của nút chính trên trang. */
const openReconcile = async (page) => {
  await page.getByTestId("cashflow-actions-menu").click();
  await page
    .getByRole("button", { name: "Đối chiếu", exact: true })
    .last()
    .click();
};
/** Chưa có đối tượng thì tab Cấn trừ mở form sửa để chọn; trả về ô chọn. */
const goPickPartner = async (page) => {
  await openTab(page, NETOFF_TAB);
  await page
    .getByRole("button", { name: "Chọn đối tượng", exact: true })
    .click();
  return page.getByRole("combobox", { name: "Chọn đối tượng..." }).first();
};
/** Ô tìm của mục cấn trừ (mở tab trước); mục này tải sau nên phải chờ rồi mới lấy ô đầu tiên. */
const netoffSearch = async (page) => {
  await openTab(page, NETOFF_TAB);
  await page.getByText("Hóa đơn còn phải cấn").waitFor();
  return page.getByLabel(SEARCH).first();
};
const items = async (response) => {
  const body = await response.json();
  return (body.data ?? body).items ?? [];
};
const RECON = `${NETOFF}/reconciliation`;
const batchStatus = async (id) =>
  (await api("GET", `${RECON}/${id}`)).data?.status;
/** Mở menu thao tác của dòng lịch sử đầu tiên có chữ `text`, bấm mục `item`. */
const historyAction = async (page, text, item) => {
  const row = page.locator("tbody tr", { hasText: text }).first();
  await row.waitFor();
  await row.getByRole("button").last().click();
  await page.getByText(item, { exact: true }).last().click();
  return row;
};
/** Upload file đã sửa trong tab Đối chiếu, trả batchId của lô mới. */
const uploadEdited = async (page) => {
  const wait = posted(page, "/reconciliation/preview");
  await page
    .locator("input[type=file]")
    .setInputFiles(`${SHOTS}doi-chieu-sua.xlsx`);
  const res = await wait;
  const body = await res.json();
  return { res, batchId: body.data?.batchId ?? body.batchId };
};
const posted = (page, suffix) => {
  const wait = page.waitForResponse(
    (r) =>
      r.request().method() === "POST" &&
      new URL(r.url()).pathname.endsWith(suffix) &&
      // Hộp xác nhận gọi chạy thử trước; chỉ chờ lệnh ghi thật.
      !/"dryRun":true/.test(r.request().postData() ?? ""),
    { timeout: 30000 },
  );
  // Bước bấm nút hỏng trước thì promise này không ai chờ; đừng làm sập cả script.
  wait.catch(() => {});
  return wait;
};

// ---------- G. Cấn theo đối tượng ----------
async function partnerScenario(taxCode, small) {
  // Dòng thu chưa cấn, chưa gắn đối tượng, đủ lớn để rải qua ít nhất hai hóa đơn.
  let row = null;
  for (const item of list.data?.items ?? []) {
    if (item.id === target.id || item.partnerId) continue;
    if (item.amount < 3_000_000) continue;
    const s = (await netoff(item.id))?.source;
    if (s && !s.blockedReason && !s.journalPosted && s.used === 0) {
      row = item;
      break;
    }
  }
  check("G0 có dòng thu chưa có đối tượng", row, row?.voucherCode);
  if (!row) return;
  const url = `${PAGE_URL}?tab=${row.sourceType === "BANK" ? "bank" : "cash"}&open=${row.id}`;
  const partnerData = () => api("GET", `${NETOFF}/sources/${row.id}/partner`);
  try {
    await step("G1 gắn đối tượng trong tab cấn trừ", page, async () => {
      await page.goto(url, { waitUntil: "domcontentloaded" });
      await (await goPickPartner(page)).click();
      await page.getByPlaceholder("Tìm theo tên hoặc MST").fill(taxCode);
      await page
        .getByRole("option")
        .filter({ hasText: taxCode })
        .first()
        .click();
      const saved = page.waitForResponse(
        (r) => r.request().method() === "PATCH",
      );
      const save = page.getByRole("button", { name: "Lưu", exact: true });
      check("G0 nút Lưu đối tượng ở footer", await inFooter(page, save));
      await save.click();
      const res = await saved;
      await openTab(page, NETOFF_TAB);
      await page.getByRole("region", { name: "Công nợ đối tượng" }).waitFor();
      const data = (await partnerData()).data;
      await shot(page, "partner");
      check(
        "G1 gắn đối tượng, thấy công nợ",
        res.ok() && data.extraData.openCount >= 2,
        `${res.status()} mở=${data.extraData.openCount} còn=${data.extraData.openTotal} chưa phân bổ=${data.extraData.unallocated}`,
      );
    });

    await step("G2 để trên đối tượng", page, async () => {
      await page
        .getByRole("button", { name: "Để trên đối tượng", exact: true })
        .click();
      await page
        .getByRole("status")
        .filter({ hasText: "công nợ tổng" })
        .waitFor();
      const used = (await netoff(row.id)).source.used;
      const { unallocated } = (await partnerData()).data.extraData;
      await shot(page, "keep");
      check(
        "G2 để trên đối tượng: không trừ hóa đơn, tính vào chưa phân bổ",
        used === 0 && unallocated >= row.amount,
        `used=${used} unallocated=${unallocated}`,
      );
    });

    await step("G3 phân bổ tự động", page, async () => {
      const before = (await partnerData()).data;
      const proposed = before.items.filter((i) => i.proposed > 0);
      const total = proposed.reduce((sum, i) => sum + i.proposed, 0);
      await page
        .getByRole("button", { name: "Phân bổ tự động", exact: true })
        .click();
      for (const item of proposed) {
        await page.getByLabel(`Số tiền cấn cho ${item.code}`).waitFor();
      }
      await footerSubmit(page).click();
      const wait = posted(page, "/allocations");
      await footerSubmit(page).click();
      const res = await wait;
      const after = await netoff(row.id);
      const { openTotal } = (await partnerData()).data.extraData;
      await shot(page, "auto");
      check(
        "G3 phân bổ tự động rải HĐ cũ trước, công nợ giảm đúng số",
        res.ok() &&
          proposed.length >= 2 &&
          after.items.length === proposed.length &&
          Math.round(after.source.used) === Math.round(total) &&
          Math.round(before.extraData.openTotal - openTotal) ===
            Math.round(total),
        `dòng=${proposed.length} cấn=${total} nợ ${before.extraData.openTotal}→${openTotal}`,
      );
    });

    await step("G4 gỡ một phần rồi xem lịch sử", page, async () => {
      // Trong drawer: thanh lọc của bảng phía sau cũng có nút "Gỡ bộ lọc"
      await page
        .getByRole("dialog")
        .last()
        .getByRole("button", { name: /^Gỡ/ })
        .first()
        .click();
      const wait = posted(page, "/reverse");
      await page
        .getByRole("button", { name: "Gỡ cấn trừ", exact: true })
        .click();
      await wait;
      await openTab(page, "Lịch sử");
      await page.getByText("Đã gỡ", { exact: true }).first().waitFor();
      const history = (await api("GET", `${NETOFF}/sources/${row.id}/history`))
        .data.items;
      await shot(page, "source-history");
      check(
        "G4 lịch sử giữ cả dòng đã gỡ kèm người làm",
        history.some((h) => h.reversedAt && h.reversedBy) &&
          history.every((h) => h.createdBy),
        `${history.length} dòng`,
      );
    });

    await step("G5 cột và bộ lọc Cấn trừ", page, async () => {
      const filters = encodeURIComponent(
        JSON.stringify({ netoffStatus: ["PARTIAL"] }),
      );
      const filtered = await api(
        "GET",
        `${VOUCHERS}?transactionType=IN&pageSize=200&column_filters=${filters}`,
      );
      const found = (filtered.data?.items ?? []).find((i) => i.id === row.id);
      await page.goto(
        `${PAGE_URL}?tab=${row.sourceType === "BANK" ? "bank" : "cash"}`,
        { waitUntil: "domcontentloaded" },
      );
      // Cột cấn trừ nằm ở chế độ Đối soát hóa đơn (KINDU-6917)
      await page
        .getByRole("button", { name: "Chế độ xem", exact: true })
        .click();
      await page.getByText("Đối soát hóa đơn", { exact: true }).last().click();
      await page.getByRole("columnheader", { name: /Chưa cấn/ }).waitFor();
      await shot(page, "table");
      check(
        "G5 bảng có cột Cấn trừ, lọc Một phần ra đúng dòng",
        found?.netoffStatus === "PARTIAL" && found.unnettedAmount > 0,
        `${found?.netoffStatus} còn=${found?.unnettedAmount}`,
      );
    });

    await step("G6 thẻ đối tượng ở 390px", small, async () => {
      await small.goto(url, { waitUntil: "domcontentloaded" });
      await openTab(small, NETOFF_TAB);
      const card = small.getByRole("region", { name: "Công nợ đối tượng" });
      await card.scrollIntoViewIfNeeded();
      await shot(small, "mobile-partner");
      check("G6 thẻ đối tượng ở 390px", !(await overflowX(small)));
    });
  } finally {
    const left = await netoff(row.id);
    for (const item of left?.items ?? []) {
      await api(
        "POST",
        `${NETOFF}/allocations/${item.id}/reverse`,
        { note: "[E2E] dọn" },
        { "Idempotency-Key": randomUUID() },
      );
    }
    await api("PATCH", `${VOUCHERS}/${row.id}`, { partnerId: null });
    const end = (await netoff(row.id))?.source.used;
    const partnerId = (await api("GET", `${VOUCHERS}/${row.id}`)).data
      .partnerId;
    check("Z dọn dữ liệu thử phần G", end === 0 && !partnerId, `${end}`);
    console.log(`PARTNER_SOURCE=${row.id}`);
  }
}

// ---------- H. Combobox trong drawer ----------
const editDrawer = async (page) => {
  await page.goto(drawerUrl, { waitUntil: "domcontentloaded" });
  await page
    .getByRole("button", { name: /chế độ chỉnh sửa/ })
    .last()
    .click();
  return page
    .getByRole("dialog")
    .filter({ has: page.getByTestId("cashflow-management-drawer") });
};
/** Mở từng ô và chọn dòng đầu; click hỏng nghĩa là danh sách bị che. Chi nhánh để cuối (chọn nhiều). */
const pickAll = async (page, drawer) => {
  const failed = [];
  for (const name of ["Chọn đối tượng...", "Mục đích", "Chi nhánh"]) {
    try {
      await drawer.getByRole("combobox", { name }).first().click();
      await page
        .locator("[data-radix-popper-content-wrapper]")
        .last()
        .getByRole("option")
        .first()
        .click({ timeout: 8000 });
    } catch (err) {
      failed.push(`${name}: ${String(err.message).split("\n")[0]}`);
    }
  }
  return failed;
};

const desktop = await browser.newContext({
  viewport: { width: 1600, height: 1000 },
  acceptDownloads: true,
});
const page = await uiLogin(desktop);
const drawerUrl = `${PAGE_URL}?tab=${tab}&open=${target.id}`;
let batchId = null;
// Lô do lần chạy này áp; `finally` hoàn tác nếu D1 không chạy tới.
let appliedBatchId = null;

try {
  await step("A1 cấn 2 hóa đơn trong drawer", page, async () => {
    await page.goto(drawerUrl, { waitUntil: "domcontentloaded" });
    for (const [index, invoice] of invoices.entries()) {
      await (await netoffSearch(page)).fill(invoice.code);
      await page
        .getByRole("button", { name: `Chọn ${invoice.code}`, exact: true })
        .click();
      const input = page.getByLabel(`Số tiền cấn cho ${invoice.code}`);
      // Ô số tiền được điền sẵn: chọn hết rồi gõ như người dùng.
      await input.click();
      await input.press("Control+a");
      await input.pressSequentially(String(1000 * (index + 1)));
      await input.blur();
    }
    check(
      "A0 nút Cấn trừ nằm ở footer",
      await inFooter(page, footerSubmit(page)),
    );
    await footerSubmit(page).click();
    const wait = posted(page, "/allocations");
    await footerSubmit(page).click();
    const res = await wait;
    const after = await netoff(target.id);
    check(
      "A1 cấn 2 hóa đơn trong drawer",
      res.ok() && after.source.used === 3000 && after.items.length === 2,
      `${res.status()} used=${after.source.used}`,
    );
    await openTab(page, LINKS_TAB);
    await page.getByText("2 hóa đơn đã cấn trừ, xem ở mục Cấn trừ.").waitFor();
    await openTab(page, NETOFF_TAB);
    await page.getByText("Đã cấn trừ").first().scrollIntoViewIfNeeded();
    await shot(page, "drawer");
  });

  await step("A2 hóa đơn giảm đúng, V1 đứng yên", page, async () => {
    const left = [];
    for (const [index, invoice] of invoices.entries()) {
      const now = await remainingOf(invoice);
      left.push(Math.round(invoice.remaining - now) === 1000 * (index + 1));
    }
    const v1 = await v1Transaction();
    check(
      "A2 hóa đơn giảm đúng, V1 đứng yên",
      left.every(Boolean) && v1 === v1Before,
      `giảm=${left} v1 đổi=${v1 !== v1Before}`,
    );
  });

  await step("B1 gỡ cả hai phân bổ", page, async () => {
    for (let i = 0; i < 2; i++) {
      // Trong drawer: thanh lọc của bảng phía sau cũng có nút "Gỡ bộ lọc"
      await page
        .getByRole("dialog")
        .last()
        .getByRole("button", { name: /^Gỡ/ })
        .first()
        .click();
      const wait = posted(page, "/reverse");
      await page
        .getByRole("button", { name: "Gỡ cấn trừ", exact: true })
        .click();
      await wait;
      await page.waitForTimeout(800);
    }
    const after = await netoff(target.id);
    check("B1 gỡ cả hai phân bổ", after.source.used === 0, after.source.used);
  });

  await step("C1 tải file đối chiếu", page, async () => {
    await page.goto(`${PAGE_URL}?tab=${tab}`, {
      waitUntil: "domcontentloaded",
    });
    await openReconcile(page);
    await page.getByRole("button", { name: "Tải file Excel" }).waitFor();
    await guide(page, "tai-file");
    const download = page.waitForEvent("download", { timeout: 60000 });
    await page.getByRole("button", { name: "Tải file Excel" }).click();
    const path = `${SHOTS}doi-chieu.xlsx`;
    await (await download).saveAs(path);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(path);
    const ws = wb.getWorksheet("Đối chiếu");
    const headers = ws.getRow(1).values;
    const column = (name) => headers.indexOf(name);
    let rowNumber = 0;
    ws.eachRow((r, n) => {
      if (r.getCell(column("Mã dòng tiền")).value === target.voucherCode) {
        rowNumber = n;
      }
    });
    const cell = (name) => ws.getRow(rowNumber).getCell(column(name));
    let label = "";
    wb.getWorksheet("DanhMuc")
      .getColumn(1)
      .eachCell((c) => {
        if (String(c.value).startsWith(`${invoices[0].code} · `)) {
          label = String(c.value);
        }
      });
    const dropdowns = [
      "Hóa đơn",
      "Đối tác",
      "Phân loại",
      "Mục đích",
      "Chi nhánh",
    ]
      .map((name) => cell(name).dataValidation?.type)
      .every((type) => type === "list");
    check(
      "C1 file có dòng, HĐ và đủ dropdown",
      rowNumber > 1 && label && dropdowns,
      `row=${rowNumber} label=${label}`,
    );
    cell("Hóa đơn").value = label;
    cell("Số tiền cấn trừ").value = 1000;
    cell("Ghi chú").value = "[E2E] đối chiếu";
    await wb.xlsx.writeFile(`${SHOTS}doi-chieu-sua.xlsx`);
  });

  await step("C2 upload, xem khác biệt, chưa ghi", page, async () => {
    const wait = posted(page, "/reconciliation/preview");
    await page
      .locator("input[type=file]")
      .setInputFiles(`${SHOTS}doi-chieu-sua.xlsx`);
    const res = await wait;
    const body = await res.json();
    batchId = body.data?.batchId ?? body.batchId;
    await page.getByRole("button", { name: "Áp dụng 2 thay đổi" }).waitFor();
    const after = await netoff(target.id);
    await shot(page, "preview");
    await guide(page, "xem-truoc");
    check(
      "C2 upload, xem khác biệt, chưa ghi",
      res.ok() && after.source.used === 0,
      `${res.status()} used=${after.source.used}`,
    );
  });

  await step("C2b upload lại: lô trước thành Đã bỏ", page, async () => {
    const first = batchId;
    const { res, batchId: next } = await uploadEdited(page);
    batchId = next;
    await page.getByRole("button", { name: "Áp dụng 2 thay đổi" }).waitFor();
    const status = await batchStatus(first);
    check(
      "C2b upload lại: lô trước thành Đã bỏ",
      res.ok() && next !== first && status === "DISCARDED",
      `${res.status()} first=${status}`,
    );
  });

  await step("C3 xác nhận rồi áp", page, async () => {
    const apply = page.getByRole("button", { name: "Áp dụng 2 thay đổi" });
    check("C3 nút Áp dụng ở footer", await inFooter(page, apply));
    await apply.click();
    await page.getByRole("button", { name: /^Xác nhận$/ }).waitFor();
    await guide(page, "xac-nhan-ap");
    const wait = posted(page, "/apply");
    await page.getByRole("button", { name: /^Xác nhận$/ }).click();
    const res = await wait;
    if (res.ok()) appliedBatchId = batchId;
    const after = await netoff(target.id);
    const note = (await api("GET", `${VOUCHERS}/${target.id}`)).data.note;
    check(
      "C3 xác nhận rồi áp",
      res.ok() && after.source.used === 1000 && note === "[E2E] đối chiếu",
      `${res.status()} used=${after.source.used} note=${note}`,
    );
  });

  await step("D0 lịch sử: Đã bỏ, 2/2, tải file kết quả", page, async () => {
    await page.getByRole("tab", { name: "Lịch sử" }).click();
    const applied = page.locator("tbody tr", { hasText: "Đã áp dụng" }).first();
    await applied.waitFor();
    const counts = (await applied.innerText()).includes("2/2");
    const discarded = await page
      .locator("tbody tr", { hasText: "Đã bỏ" })
      .first()
      .isVisible();
    await shot(page, "history-discarded");
    await guide(page, "lich-su");
    await applied.getByRole("button").last().click();
    await page.getByText("Tải file kết quả", { exact: true }).last().waitFor();
    await guide(page, "menu-file-ket-qua");
    const download = page.waitForEvent("download", { timeout: 60000 });
    await page.getByText("Tải file kết quả", { exact: true }).last().click();
    const file = await download;
    const path = `${SHOTS}doi-chieu-ket-qua.xlsx`;
    await file.saveAs(path);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(path);
    const ws = wb.getWorksheet("Đối chiếu");
    const headers = ws.getRow(1).values;
    let label = "";
    ws.eachRow((r) => {
      if (
        r.getCell(headers.indexOf("Mã dòng tiền")).value === target.voucherCode
      ) {
        label = String(r.getCell(headers.indexOf("Kết quả")).value ?? "");
      }
    });
    check(
      "D0 lịch sử: Đã bỏ, 2/2, tải file kết quả",
      counts &&
        discarded &&
        /-ket-qua\.xlsx$/.test(file.suggestedFilename()) &&
        label === "Đã áp dụng",
      `counts=${counts} discarded=${discarded} file=${file.suggestedFilename()} label=${label}`,
    );
  });

  await step("D1 lịch sử và hoàn tác", page, async () => {
    const applied = page.locator("tbody tr", { hasText: "Đã áp dụng" }).first();
    await applied.waitFor();
    await shot(page, "history");
    await applied.getByRole("button").last().click();
    await page.getByText("Hoàn tác", { exact: true }).last().click();
    await page.getByText("Hoàn tác lô đối chiếu").waitFor();
    await guide(page, "hoan-tac");
    const wait = posted(page, "/revert");
    await page
      .getByRole("button", { name: "Hoàn tác", exact: true })
      .last()
      .click();
    const res = await wait;
    const after = await netoff(target.id);
    const note = (await api("GET", `${VOUCHERS}/${target.id}`)).data.note ?? "";
    check(
      "D1 lịch sử và hoàn tác",
      res.ok() && after.source.used === 0 && note === originalNote,
      `${res.status()} used=${after.source.used} note=${note}`,
    );
  });

  await step(
    "D2 số liệu đổi sau xem trước: hiện lỗi, không ghi",
    page,
    async () => {
      await page.getByRole("tab", { name: "Đối chiếu", exact: true }).click();
      const uploaded = await uploadEdited(page);
      batchId = uploaded.batchId;
      const apply = page.getByRole("button", { name: "Áp dụng 2 thay đổi" });
      await apply.waitFor();
      await api("PATCH", `${VOUCHERS}/${target.id}`, {
        note: "[E2E] đổi giữa chừng",
      });
      await apply.click();
      const wait = posted(page, "/apply");
      await page.getByRole("button", { name: /^Xác nhận$/ }).click();
      const res = await wait;
      const alert = page
        .getByRole("alert")
        .filter({ hasText: "đã đổi sau khi xem trước" });
      await alert.first().waitFor();
      await shot(page, "flow-issues");
      await alert.first().scrollIntoViewIfNeeded();
      await guide(page, "loi-so-lieu-doi");
      const body = await res.json();
      const after = await netoff(target.id);
      await api("PATCH", `${VOUCHERS}/${target.id}`, { note: originalNote });
      check(
        "D2 số liệu đổi sau xem trước: hiện lỗi, không ghi",
        res.status() === 400 &&
          body.issues?.some((i) => i.code === "RECONCILIATION_STALE") &&
          after.source.used === 0 &&
          (await batchStatus(batchId)) === "PREVIEWED",
        `${res.status()} used=${after.source.used}`,
      );
    },
  );

  await step("D3 bỏ lô chờ trong lịch sử", page, async () => {
    await page.getByRole("tab", { name: "Lịch sử" }).click();
    await historyAction(page, "Chưa áp dụng", "Bỏ lô");
    await page.getByText("Bỏ lô đối chiếu chưa áp dụng").waitFor();
    await guide(page, "bo-lo");
    const wait = posted(page, "/discard");
    await page
      .getByRole("button", { name: "Bỏ lô", exact: true })
      .last()
      .click();
    const res = await wait;
    check(
      "D3 bỏ lô chờ trong lịch sử",
      res.ok() && (await batchStatus(batchId)) === "DISCARDED",
      `${res.status()}`,
    );
    await page.waitForTimeout(800);
    await guide(page, "lich-su-sau-bo-lo");
  });

  await step(
    "F1 liên kết: tìm theo số tiền rồi số HĐ, gắn và gỡ",
    page,
    async () => {
      await page.goto(drawerUrl, { waitUntil: "domcontentloaded" });
      const [invoice] = invoices;
      await openTab(page, LINKS_TAB);
      const box = page.getByLabel(SEARCH).last();
      await box.scrollIntoViewIfNeeded();
      const searched = (term) =>
        page.waitForResponse((r) => {
          const url = new URL(r.url());
          return (
            url.pathname.endsWith("/invoice-suggestions") &&
            url.searchParams.get("search") === term
          );
        });
      const amount = Math.trunc(invoice.totalAmount).toLocaleString("vi-VN");
      let wait = searched(amount);
      await box.fill(amount);
      const byAmount = await items(await wait);
      const digits = amount.replace(/\D/g, "");
      check(
        "F1 tìm theo số tiền có dấu chấm",
        byAmount.length > 0 &&
          byAmount.some((i) => String(Math.trunc(i.amount)).includes(digits)),
        `${amount} → ${byAmount.length} kết quả`,
      );
      wait = searched(invoice.code);
      await box.fill(invoice.code);
      const found = (await items(await wait)).find(
        (i) => i.invoiceId === invoice.invoiceId,
      );
      check("F1 tìm theo số HĐ ra đúng hóa đơn", found, invoice.code);
      await shot(page, "link-search");
      const name = found.invoiceNo || found.code;
      const linking = posted(page, "/invoice-links");
      await page
        .getByRole("button", { name: `Gắn ${name}`, exact: true })
        .first()
        .click();
      await linking;
      const links = async () =>
        (
          await api("GET", `${VOUCHERS}/${target.id}`)
        ).data.linkedInvoices.filter(
          (i) => i.kind === "LINK" && i.invoiceId === invoice.invoiceId,
        );
      const after = await links();
      const used = (await netoff(target.id)).source.used;
      check(
        "F1 gắn liên kết, không trừ công nợ",
        after.length === 1 && used === 0,
        `links=${after.length} used=${used}`,
      );
      await page
        .getByRole("button", { name: /^Gỡ liên kết/ })
        .first()
        .click();
      const removed = page.waitForResponse(
        (r) => r.request().method() === "DELETE",
      );
      await page.getByRole("button", { name: "Gỡ", exact: true }).click();
      await removed;
      check("F1 gỡ liên kết", (await links()).length === 0);
    },
  );

  await step("F2 icon giải thích trên desktop", page, async () => {
    const hint = page.getByTestId("cashflow-hint-links");
    await hint.scrollIntoViewIfNeeded();
    await hint.hover();
    await page
      .getByText(/Chỉ ghi nhận hóa đơn liên quan/)
      .first()
      .waitFor();
    await shot(page, "hint");
    check("F2 icon giải thích trên desktop", true);
  });

  await step("H1 chọn mọi combobox ở drawer thường", page, async () => {
    const drawer = await editDrawer(page);
    const failed = await pickAll(page, drawer);
    await shot(page, "combobox");
    check(
      "H1 chọn mọi combobox ở drawer thường",
      !failed.length,
      failed.join("; "),
    );
  });
  await step("H2 chọn mọi combobox ở toàn màn hình", page, async () => {
    const drawer = await editDrawer(page);
    const toggle = drawer.getByRole("button", { name: "Toàn màn hình" });
    await toggle.click();
    const failed = await pickAll(page, drawer);
    await shot(page, "combobox-full");
    check(
      "H2 chọn mọi combobox ở toàn màn hình",
      !failed.length,
      failed.join("; "),
    );
  });

  await step("I1 màn xem có tab con, màn sửa có mục lục", page, async () => {
    await page.goto(drawerUrl, { waitUntil: "domcontentloaded" });
    await page.getByTestId("cashflow-management-drawer").waitFor();
    const tabs = (
      await page.getByRole("dialog").last().getByRole("tab").allInnerTexts()
    ).map((s) => s.replace(/[\s\d]+$/, "").trim());
    const nav = page.getByTestId("v2-section-nav");
    const viewNav = await nav.count();
    await editDrawer(page);
    await nav.waitFor();
    check(
      "I1 màn xem có tab con, màn sửa có mục lục",
      tabs.slice(1).join("|") === "Lịch sử|Cấn trừ|Liên kết|Đính kèm" &&
        viewNav === 0,
      `tab=${tabs.join("|")} mục lục=${viewNav}`,
    );
  });

  await step("I2 Đóng/Lưu ở footer, đổi tab không mất", page, async () => {
    const drawer = await editDrawer(page);
    const note = drawer.getByRole("textbox", { name: "Ghi chú" });
    await note.fill("[E2E] chưa lưu");
    const dialog = page.getByRole("dialog").last();
    const save = dialog.getByRole("button", { name: "Lưu", exact: true });
    // Nút × trên header cũng tên "Đóng"; nút ở footer đứng sau.
    const cancel = dialog
      .getByRole("button", { name: "Đóng", exact: true })
      .last();
    const placed =
      (await inFooter(page, save)) && (await inFooter(page, cancel));
    await openTab(page, "Lịch sử");
    await openTab(page, "Chi tiết sao kê").catch(() =>
      openTab(page, "Chi tiết sổ quỹ"),
    );
    const kept = await note.inputValue();
    await shot(page, "footer-edit");
    await cancel.click();
    await page.getByRole("button", { name: /^Bỏ/ }).last().click();
    check(
      "I2 Đóng/Lưu ở footer, đổi tab không mất",
      placed && kept === "[E2E] chưa lưu",
      `footer=${placed} giữ=${kept}`,
    );
  });

  await step("I3 icon × đứng trước mũi tên", page, async () => {
    const drawer = await editDrawer(page);
    await pickAll(page, drawer);
    // Dòng thử có sẵn chi nhánh thì bấm chọn lại thành bỏ chọn: bấm thêm lần nữa
    if ((await page.locator('[aria-label="Bỏ lựa chọn"]').count()) < 3)
      await page
        .locator("[data-radix-popper-content-wrapper]")
        .last()
        .getByRole("option")
        .first()
        .click();
    await page.keyboard.press("Escape");
    // Bộ chọn CSS: popover đang mở làm thân drawer aria-hidden nên getByRole không thấy.
    const order = await page
      .locator('[aria-label="Bỏ lựa chọn"]')
      .evaluateAll((buttons) =>
        buttons.map(
          (b) => b.nextElementSibling?.tagName.toLowerCase() === "svg",
        ),
      );
    await shot(page, "icon-order");
    check(
      "I3 icon × đứng trước mũi tên",
      order.length >= 3 && order.every(Boolean),
      JSON.stringify(order),
    );
  });

  await step("I4 gõ tìm đối tượng chỉ gọi một lần", page, async () => {
    const drawer = await editDrawer(page);
    await drawer
      .getByRole("combobox", { name: "Chọn đối tượng..." })
      .first()
      .click();
    const box = page.getByPlaceholder("Tìm theo tên hoặc MST");
    await page.waitForTimeout(800);
    const searches = [];
    const onRequest = (r) => {
      const url = new URL(r.url());
      const term = url.searchParams.get("search");
      if (url.pathname.endsWith("/business-partners/options") && term) {
        searches.push(term);
      }
    };
    page.on("request", onRequest);
    await box.pressSequentially("congty", { delay: 60 });
    await page.waitForTimeout(1200);
    page.off("request", onRequest);
    check(
      "I4 gõ tìm đối tượng chỉ gọi một lần",
      searches.length === 1 && searches[0] === "congty",
      JSON.stringify(searches),
    );
  });

  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const small = await uiLogin(mobile);
  await step("E1 drawer cấn trừ ở 390px", small, async () => {
    await small.goto(drawerUrl, { waitUntil: "domcontentloaded" });
    const search = await netoffSearch(small);
    await search.scrollIntoViewIfNeeded();
    await search.fill(invoices[0].code);
    const pick = small.getByRole("button", {
      name: `Chọn ${invoices[0].code}`,
      exact: true,
    });
    await pick.scrollIntoViewIfNeeded();
    await pick.click();
    await shot(small, "mobile-drawer");
    check("E1 drawer cấn trừ ở 390px", !(await overflowX(small)));
  });
  await step("E4 chọn đối tượng ở 390px", small, async () => {
    await small.goto(drawerUrl, { waitUntil: "domcontentloaded" });
    const box = await goPickPartner(small);
    await box.scrollIntoViewIfNeeded();
    await box.tap();
    await small.getByRole("option").first().tap();
    await small
      .getByRole("button", { name: "Lưu", exact: true })
      .and(small.locator(":enabled"))
      .waitFor();
    check("E4 chọn đối tượng ở 390px", !(await overflowX(small)));
  });
  await step("E5 sửa nhãn ở 390px", small, async () => {
    await small.goto(drawerUrl, { waitUntil: "domcontentloaded" });
    const edit = small.getByRole("button", { name: "Chỉnh sửa", exact: true });
    const placed = await inFooter(small, edit);
    await edit.tap();
    await small.getByRole("textbox", { name: "Ghi chú" }).waitFor();
    const save = small.getByRole("button", { name: "Lưu", exact: true });
    await shot(small, "mobile-edit");
    check(
      "E5 sửa nhãn ở 390px",
      placed && (await inFooter(small, save)) && !(await overflowX(small)),
      `footer=${placed}`,
    );
  });
  await step("E2 đối chiếu ở 390px", small, async () => {
    await small.goto(`${PAGE_URL}?tab=${tab}`, {
      waitUntil: "domcontentloaded",
    });
    await openReconcile(small);
    await small.getByRole("button", { name: "Tải file Excel" }).waitFor();
    const { batchId: mobileBatch } = await uploadEdited(small);
    const apply = small.getByRole("button", { name: /^Áp dụng/ });
    await apply.waitFor();
    await shot(small, "mobile-preview");
    check(
      "E2 đối chiếu ở 390px",
      (await inFooter(small, apply)) && !(await overflowX(small)),
    );
    // Không để lô "Chưa áp dụng" của bước này lại trong lịch sử.
    await api("POST", `${RECON}/${mobileBatch}/discard`);
  });
  await step("E3 mục liên kết và icon giải thích ở 390px", small, async () => {
    await small.goto(drawerUrl, { waitUntil: "domcontentloaded" });
    await openTab(small, LINKS_TAB);
    const box = small.getByLabel(SEARCH).last();
    await box.scrollIntoViewIfNeeded();
    await box.fill(invoices[0].code);
    await small.getByRole("button", { name: /^Gắn / }).first().waitFor();
    const height = (await box.boundingBox()).height;
    const fontSize = await box.evaluate((el) => getComputedStyle(el).fontSize);
    await shot(small, "mobile-link-search");
    await openTab(small, NETOFF_TAB);
    const hint = small.getByTestId("cashflow-hint-netoff");
    await hint.scrollIntoViewIfNeeded();
    await hint.tap();
    await small
      .getByText(/công nợ giảm thật/)
      .first()
      .waitFor();
    await shot(small, "mobile-hint");
    check(
      "E3 mục liên kết và icon giải thích ở 390px",
      height >= 44 && parseFloat(fontSize) >= 16 && !(await overflowX(small)),
      `height=${height} font=${fontSize}`,
    );
  });
  const taxCode = process.env.E2E_PARTNER_TAX_CODE;
  if (!taxCode) console.log("SKIP  G — thiếu E2E_PARTNER_TAX_CODE");
  else await partnerScenario(taxCode, small);
} finally {
  // Lô đã áp mà bước hoàn tác hỏng: hoàn tác lô trước, rồi mới đảo phân bổ lẻ còn sót.
  if (appliedBatchId && (await batchStatus(appliedBatchId)) === "APPLIED") {
    await api("POST", `${RECON}/${appliedBatchId}/revert`, { dryRun: false });
  }
  // Dọn phần sót: đảo mọi phân bổ còn lại trên dòng thử, trả ghi chú.
  const left = await netoff(target.id);
  for (const item of left?.items ?? []) {
    await api(
      "POST",
      `${NETOFF}/allocations/${item.id}/reverse`,
      { note: "[E2E] dọn" },
      { "Idempotency-Key": randomUUID() },
    );
  }
  await api("PATCH", `${VOUCHERS}/${target.id}`, { note: originalNote });
  for (const invoice of invoices) {
    await api(
      "DELETE",
      `/api/v2/cashflow-links-flow-finance/vouchers/${target.id}/invoice-links/${invoice.invoiceId}`,
      undefined,
      { "Idempotency-Key": randomUUID() },
    );
  }
  const end = await netoff(target.id);
  check("Z dọn dữ liệu thử", end.source.used === 0, end.source.used);
  console.log(`SOURCE=${target.id} BATCH=${batchId}`);
  await browser.close();
}
const failed = results.filter((r) => !r.pass).length;
console.log(failed ? `${failed} FAIL` : `ALL PASS (${results.length})`);
process.exit(failed ? 1 : 0);
