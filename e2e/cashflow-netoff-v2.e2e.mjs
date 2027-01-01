// E2E Cấn trừ dòng tiền V2 (/cashflow-management), plan netoff-flow-v2.
// A. Drawer: cấn 2 hóa đơn vào 1 dòng thu, số còn phải cấn của hóa đơn giảm, sổ V1 đứng yên. B. Gỡ cả hai, số về 0.
// Đối soát trên web có kịch bản riêng: finance-web-reconciliation.e2e.mjs.
// E. Mobile 390x844: drawer cấn trừ không tràn ngang.
// F. Mục liên kết tra cứu: tìm theo số tiền và số HĐ, gắn, gỡ; icon giải thích.
// H. Drawer hai cột: chọn được mọi combobox, kể cả khi toàn màn hình.
// I. Màn xem có tab con, màn sửa có mục lục; nút hành động ở footer; icon × đứng trước mũi tên; gõ tìm chỉ gọi 1 lần.
// G. Theo đối tượng: gắn đối tượng trong drawer, phân bổ tự động, để trên đối tượng, lịch sử,
//    cột/bộ lọc "Cấn trừ" ở bảng. Cần E2E_PARTNER_TAX_CODE (khách còn ≥2 HĐ bán mở); thiếu thì bỏ qua.
// CÓ GHI DB: chỉ chạy trên DB dev/demo. Cấn thử được gỡ; `finally` dọn phần sót.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin).
// Chạy: bun run e2e:cashflow-netoff-v2
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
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
  // Bảng mở ở "tháng này": đứng ở ngày của dòng thử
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
  console.log(`SOURCE=${target.id}`);
  await browser.close();
}
const failed = results.filter((r) => !r.pass).length;
console.log(failed ? `${failed} FAIL` : `ALL PASS (${results.length})`);
process.exit(failed ? 1 : 0);
