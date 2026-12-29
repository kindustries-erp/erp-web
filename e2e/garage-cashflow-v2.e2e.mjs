// E2E Thu chi garage V2 (/cashflow-garage), plan garage-cashflow-v2 mục 4.1.3.
// A. Mở trang: tab Tổng quan (KPI), tab Phiếu thu chi (một bảng gồm cả dự thu/dự chi, cột Số tiền có dấu,
//    summary signedAmount), không còn tab Dự thu chi; lọc cột Loại = Dự thu chỉ trả phiếu EXPECTED RECEIPT.
// B. Tạo phiếu thu gắn phiếu DV qua drawer → công nợ V2 giảm đúng số tiền → tab "Trừ công nợ" có phân bổ.
// C. In phiếu từ menu dòng → khung in có mã phiếu. D. Hủy qua hộp xác nhận → phiếu CANCELLED, công nợ trở lại.
// E. Xuất Excel (menu của nút chia đôi) → job hoàn tất. F. Mobile 390x844: trang và drawer tạo dùng được.
// H. Menu có nhãn nhóm; Tạo phiếu dự chi → EXPECTED; gợi ý đối tượng không bị che; xác nhận khi đóng.
// G. Nút chia đôi → Tạo phiếu chi: drawer chia nhóm, gõ đối tượng hiện gợi ý danh bạ, chọn thì tự điền
//    tài khoản nhận + QR; lưu → API trả qr*, phiếu V1 cùng id có QR, danh bạ tăng lượt dùng; bản in có QR.
// G1/H5: drawer 4 nhóm (Thông tin, Đối tượng và xe có Phiếu DV, Đính kèm, Ghi chú), công tắc một nhãn,
//    Số tiền/Ngày/Nội dung cùng hàng ở 1600px. H7: chữ tab đang chọn theo màu nút tab ở theme sáng/tối,
//    công tắc dự kiến cạnh Thu/Chi (hover icon hiện mô tả), Bên trả cùng hàng và trước Đối tượng.
//    KINDU-3186: tạo/sửa không có tab, thanh "Mục lục phiếu" cuộn tới nhóm (H7), lưu lỗi cuộn về nhóm lỗi (H8);
//    KINDU-3200: ô cao 32px (H9), tiến độ cuộn và pill chỉ báo (H10), trạng thái từng mục (H11);
//    KINDU-3210: thanh vừa ở 1600px, có vạch nối (H12), mobile tự thu gọn + 44px (H13 trong F1),
//    màu theo token theme, nút "N lỗi", bàn phím (H14);
//    KINDU-3240: bấm mục không giật về mục cũ (H15), bo góc 8px (H17);
//    KINDU-3256: bỏ vạch tiến độ (H10), khoảng cách đều quanh mục lục (H18), viền pill mục đầu (H19);
//    H5b: tài khoản nhận nằm ở nhóm Chuyển khoản & QR của cùng form; B4: xem có tab Chi tiết | Trừ công nợ.
// H6: tạo phiếu kèm 2 tệp → sửa thêm 1 → đủ 3 thì ẩn ô tải; API nhận tệp thứ 4 → 400.
// CÓ GHI DB: chỉ chạy trên DB dev/test. Phiếu thử còn sót được hủy (soft) ở `finally`.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin).
// Chạy: bun run e2e:garage-cashflow-v2
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { focusTableSearch } from "./v2-table-helpers.mjs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";
import {
  closeVoucherBalances,
  flowHeaders,
} from "./garage-voucher-helpers.mjs";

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
const BASE = "/api/v2/cashflow-garage/vouchers";
const LEDGER = "/api/v2/cashflow-garage/debts/ledger";
const PAGE_URL = `${WEB}/cashflow-garage`;
const AMOUNT = 1234;
const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 200) : ""}`,
  );
};
const shot = (page, name) =>
  page
    .screenshot({ path: `${SHOTS}garage-cashflow-v2-${name}.png` })
    .catch(() => {});
async function step(name, page, fn) {
  try {
    await fn();
  } catch (err) {
    await shot(page, name.replace(/\W+/g, "-"));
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
const api = async (method, path, body) => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...flowHeaders(method),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : null;
  return { status: res.status, data: json?.data ?? json };
};
/** Tệp PDF nhỏ tạo trong lúc chạy. */
const pdf = (name) => ({
  name,
  mimeType: "application/pdf",
  buffer: Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n"),
});
const uploadApi = async (id, file) => {
  const form = new FormData();
  form.append(
    "files",
    new Blob([file.buffer], { type: file.mimeType }),
    file.name,
  );
  const res = await fetch(`${API}${BASE}/${id}/attachments`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  return res.status;
};
const listFiles = async (id) =>
  ((await api("GET", `${BASE}/${id}/attachments`)).data?.items ?? []).length;
const poll = async (fn, ok, ms = 15000) => {
  const end = Date.now() + ms;
  let value = await fn();
  while (!ok(value) && Date.now() < end) {
    await new Promise((r) => setTimeout(r, 700));
    value = await fn();
  }
  return value;
};
/** Tổng còn phải thu của phiếu DV (phiếu thu có thể trừ vào bất kỳ khoản nào của phiếu). */
const caseReceivable = async (caseId) => {
  const r = await api(
    "GET",
    `${LEDGER}?direction=RECEIVABLE&caseId=${caseId}&pageSize=100`,
  );
  return (r.data?.items ?? []).reduce((s, x) => s + Number(x.balanceAmount), 0);
};
const activeTotal = (rows) =>
  (rows ?? [])
    .filter((r) => !r.reversedAt)
    .reduce((s, r) => s + Number(r.amount), 0);

// Khoản phải thu còn nợ, gắn phiếu DV, để thử trừ nợ.
const ledger = await api(
  "GET",
  `${LEDGER}?direction=RECEIVABLE&sort=-balanceAmount&pageSize=50`,
);
const debt = (ledger.data?.items ?? []).find(
  (d) => d.caseId && Number(d.balanceAmount) > AMOUNT * 2,
);
const caseRow = debt
  ? (await api("GET", `/api/v2/cases-garage/${debt.caseId}`)).data
  : null;
check(
  "A0b có khoản phải thu còn nợ gắn phiếu DV",
  debt && caseRow?.caseCode,
  debt ? caseRow?.caseCode : `ledger ${ledger.status}`,
);
const created = [];

// ---------- trình duyệt ----------
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const uiLogin = async (context) => {
  const page = await context.newPage();
  page.setDefaultTimeout(25000);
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
const listResponse = (page, pred = () => true) =>
  page.waitForResponse(
    (r) =>
      r.request().method() === "GET" &&
      new URL(r.url()).pathname === BASE &&
      pred(new URL(r.url())),
    { timeout: 20000 },
  );
const searchList = async (page, text) => {
  const box = await focusTableSearch(page);
  if ((await box.inputValue()) !== text) {
    const wait = listResponse(
      page,
      (u) => u.searchParams.get("search") === text,
    );
    await box.fill(text);
    await wait;
  }
  await page.locator("tbody tr", { hasText: text }).first().waitFor();
  await page.waitForTimeout(300);
};
/** Cả drawer, gồm cột phải (Đối tượng & chuyển khoản) nằm ngoài testid của cột chính. */
const wholeDrawer = (page) => page.locator("[data-v2-standard-drawer]").last();
/** Mục trong menu của nút chia đôi (V2Dropdown: nút thường, không có role menuitem). */
const pickHeaderMenu = async (page, name) => {
  await page.getByTestId("garage-cashflow-create-menu").click();
  await page.getByText(name, { exact: true }).last().click();
};
/** Bấm "Lưu phiếu" của drawer; có cảnh báo trùng thì vẫn lưu. Trả về [response, phiếu]. */
const saveDrawer = async (page) => {
  const saved = page.waitForResponse(
    (r) =>
      r.request().method() === "POST" && new URL(r.url()).pathname === BASE,
    { timeout: 20000 },
  );
  await page
    .getByRole("button", { name: "Lưu phiếu", exact: true })
    .last()
    .click();
  const dup = page.getByTestId("cashflow-duplicate");
  const first = await Promise.race([
    saved.then(() => "saved"),
    dup
      .waitFor({ timeout: 20000 })
      .then(() => "dup")
      .catch(() => "none"),
  ]);
  if (first === "dup")
    await page
      .getByRole("dialog")
      .filter({ has: dup })
      .getByRole("button")
      .last()
      .click();
  const res = await saved;
  const body = await res.json().catch(() => null);
  await closeVoucherBalances(page);
  return [res, body?.data ?? body];
};
/** Nút Đóng ở footer drawer (nút X chỉ có aria-label, không có chữ). */
const footerClose = (page) =>
  page.locator("button", { hasText: /^\s*Đóng\s*$/ }).last();
const fillAmount = async (page, amount) => {
  const drawer = page.getByTestId("garage-cashflow-drawer");
  await drawer.getByPlaceholder("Nhập số tiền").click();
  await page.keyboard.press("Control+A");
  await page.keyboard.press("Backspace");
  await page.keyboard.type(String(amount));
};
const openRowMenu = async (page, code) => {
  await searchList(page, code);
  const row = page.locator("tbody tr", { hasText: code }).first();
  await row.hover();
  await row.getByRole("button", { name: "Thao tác khác" }).click();
};

const desktop = await browser.newContext({
  viewport: { width: 1600, height: 1000 },
  acceptDownloads: true,
});
const page = await uiLogin(desktop);
let voucher = null;
let before = NaN;

try {
  // A. Trang và các tab.
  let firstList = null;
  await step("A1 tab Tổng quan có KPI", page, async () => {
    // Trang mở ở tab Phiếu thu chi: giữ phản hồi list đầu tiên cho A2.
    firstList = listResponse(page).catch(() => null);
    // Trang tải dashboard ngay lúc mở để hiện số liệu chip, nên bắt phản hồi trước khi goto.
    const dash = page.waitForResponse((r) =>
      new URL(r.url()).pathname.endsWith("/api/v2/cashflow-garage/overview"),
    );
    await page.goto(PAGE_URL, { waitUntil: "domcontentloaded" });
    await page.getByRole("tab", { name: /^\s*Tổng quan/ }).waitFor();
    await page.getByRole("tab", { name: /^\s*Tổng quan/ }).click();
    const res = await dash;
    await page.getByTestId("cashflow-kpi-grid").waitFor();
    const net = await page.getByTestId("cashflow-kpi-netPaid").innerText();
    await shot(page, "A1-overview");
    check(
      "A1 tab Tổng quan có KPI",
      res.ok() && /\d/.test(net),
      `dashboard=${res.status()} net=${net.replace(/\s+/g, " ")}`,
    );
  });

  await step(
    "A2 tab Phiếu thu chi: một bảng, cột Số tiền có dấu, summary thu − chi",
    page,
    async () => {
      await page.getByRole("tab", { name: /^Thu chi(?! &)/ }).click();
      const res = await firstList;
      const body = res ? await res.json() : {};
      const panel = page.getByRole("tabpanel");
      await panel.locator("tbody tr").first().waitFor();
      const headers = (await panel.locator("thead").innerText()).replace(
        /\s+/g,
        " ",
      );
      const amounts = await panel
        .locator("tbody tr td", { hasText: /^[+−]\d/ })
        .allInnerTexts();
      const tabs = await page.getByRole("tab").allInnerTexts();
      await shot(page, "A2-vouchers");
      check(
        "A2 tab Phiếu thu chi: một bảng, cột Số tiền có dấu, summary thu − chi",
        (body.items ?? []).length > 0 &&
          body.summaries &&
          "signedAmount" in body.summaries &&
          /Loại/i.test(headers) &&
          /Số tiền/i.test(headers) &&
          !/Quá hạn/i.test(headers) &&
          amounts.length > 0 &&
          !tabs.some((x) => /Dự thu chi/.test(x)),
        `items=${body.items?.length} signed=${amounts.length} tabs=${tabs.join("|")}`,
      );
    },
  );

  await step(
    "A3 lọc Loại = Dự thu chỉ phiếu EXPECTED RECEIPT",
    page,
    async () => {
      const q = new URLSearchParams({
        page: "1",
        pageSize: "50",
        column_filters: JSON.stringify({ cashflowKind: ["EXPECTED_RECEIPT"] }),
        sort: "-signedAmount",
        summary_keys: "signedAmount",
      });
      const { status, data } = await api("GET", `${BASE}?${q}`);
      const items = data?.items ?? [];
      check(
        "A3 lọc Loại = Dự thu chỉ phiếu EXPECTED RECEIPT",
        status === 200 &&
          items.every(
            (v) => v.status === "EXPECTED" && v.voucherType === "RECEIPT",
          ) &&
          data?.summaries &&
          "signedAmount" in data.summaries,
        `status=${status} items=${items.length}`,
      );
    },
  );

  // B. Tạo phiếu thu gắn phiếu DV.
  if (debt && caseRow?.caseCode) {
    before = await caseReceivable(debt.caseId);
    await step("B1 tạo phiếu thu gắn phiếu DV qua drawer", page, async () => {
      await page.getByTestId("garage-cashflow-create").click();
      const drawer = page.getByTestId("garage-cashflow-drawer");
      await drawer.waitFor();
      await drawer.getByPlaceholder("Nhập số tiền").click();
      await page.keyboard.press("Control+A");
      await page.keyboard.press("Backspace");
      await page.keyboard.type(String(AMOUNT));
      // Phiếu DV nằm trong danh sách cấn trừ: thêm dòng (nhận cả số tiền phiếu) rồi chọn.
      await drawer.getByRole("button", { name: "Thêm phiếu DV" }).click();
      const picker = drawer.getByTestId("garage-cashflow-case-picker");
      await picker.getByRole("combobox").click();
      // Ô tìm của bộ chọn phiếu DV tìm theo nhiều trường (số phiếu, biển số, đối tác, số tiền).
      await page
        .getByPlaceholder(/^Tìm số phiếu/)
        .last()
        .fill(caseRow.caseCode);
      await page
        .getByRole("option", { name: new RegExp(`${caseRow.caseCode}(?!-)`) })
        .first()
        .click();
      // Khoản Khách hàng được tick sẵn theo Bên trả; chưa tick thì tick khoản đầu còn nợ.
      const lines = drawer.getByTestId("garage-voucher-debt-lines");
      await lines.waitFor();
      if (!(await lines.getByRole("textbox").count()))
        await lines.getByRole("checkbox", { disabled: false }).first().click();
      await drawer
        .getByPlaceholder("Lý do, chứng từ kèm theo")
        .fill("e2e garage-cashflow-v2");
      const saved = page.waitForResponse(
        (r) =>
          r.request().method() === "POST" && new URL(r.url()).pathname === BASE,
        { timeout: 20000 },
      );
      await page
        .getByRole("button", { name: "Lưu phiếu", exact: true })
        .last()
        .click();
      // Có thể hiện cảnh báo trùng: vẫn lưu.
      const dup = page.getByTestId("cashflow-duplicate");
      const first = await Promise.race([
        saved.then(() => "saved"),
        dup
          .waitFor({ timeout: 20000 })
          .then(() => "dup")
          .catch(() => "none"),
      ]);
      if (first === "dup")
        await page
          .getByRole("dialog")
          .filter({ has: dup })
          .getByRole("button")
          .last()
          .click();
      const res = await saved;
      voucher = await res.json().catch(() => null);
      voucher = voucher?.data ?? voucher;
      if (voucher?.id) created.push(voucher.id);
      const balancesShown = await closeVoucherBalances(page);
      check("B1b hiện công nợ sau khi tạo phiếu", balancesShown);
      check(
        "B1 tạo phiếu thu gắn phiếu DV qua drawer",
        res.ok() &&
          voucher?.status === "PAID" &&
          voucher?.caseId === debt.caseId &&
          Number(voucher?.amount) === AMOUNT,
        `${res.status()} ${voucher?.voucherCode} ${voucher?.status} dup=${first === "dup"}`,
      );
    });

    if (voucher?.id) {
      await step("B2 công nợ V2 giảm đúng số tiền", page, async () => {
        const alloc = (await api("GET", `${BASE}/${voucher.id}/allocations`))
          .data;
        const after = await poll(
          () => caseReceivable(debt.caseId),
          (v) => before - v === AMOUNT,
        );
        check(
          "B2 công nợ V2 giảm đúng số tiền",
          activeTotal(alloc) === AMOUNT && before - after === AMOUNT,
          `phân bổ=${activeTotal(alloc)} còn phải thu trước=${before} sau=${after}`,
        );
      });

      await step(
        "B3 drawer xem: tab Phiếu DV & công nợ có phân bổ",
        page,
        async () => {
          await page.keyboard.press("Escape");
          await searchList(page, voucher.voucherCode);
          // Mã phiếu là chữ thường; mở drawer xem bằng nút "Xem chi tiết" cạnh mã.
          await page
            .locator("tbody tr", { hasText: voucher.voucherCode })
            .first()
            .getByRole("button", { name: "Xem chi tiết" })
            .first()
            .click();
          const drawer = page.getByTestId("garage-cashflow-drawer");
          await drawer.getByTestId("cashflow-voucher-info").waitFor();
          // B4: xem có ba tab con, không còn mục lục; chuyển khoản & QR ở cột phải.
          const viewTabs = (
            await wholeDrawer(page).getByRole("tab").allInnerTexts()
          ).map((s) => s.replace(/[\s\d]+$/, "").trim());
          const navCount = await page
            .getByRole("navigation", { name: "Mục lục phiếu" })
            .count();
          const qrTitle = await wholeDrawer(page)
            .getByText(/chuyển khoản/i)
            .first()
            .isVisible();
          await shot(page, "B4-view");
          check(
            "B4 xem: ba tab con, chuyển khoản & QR ở cột phải",
            viewTabs.join("|") === "Phiếu DV & công nợ|Sao kê|Đính kèm" &&
              navCount === 0 &&
              qrTitle,
            `tab=${viewTabs.join("|")} mục lục=${navCount} qr=${qrTitle}`,
          );
          await drawer.getByTestId("cashflow-allocations").waitFor();
          const text = await drawer
            .getByTestId("cashflow-allocations")
            .innerText();
          await shot(page, "B3-allocations");
          check(
            "B3 drawer xem: tab Phiếu DV & công nợ có phân bổ",
            text.includes(caseRow.caseCode) || /1\.234/.test(text),
            text.replace(/\s+/g, " ").slice(0, 160),
          );
          await page.keyboard.press("Escape");
        },
      );

      // C. In phiếu.
      await step("C1 in phiếu từ menu dòng", page, async () => {
        await page.evaluate(() => {
          window.print = () => {};
        });
        await openRowMenu(page, voucher.voucherCode);
        await page.getByRole("menuitem", { name: "In phiếu" }).click();
        const frame = page.getByTestId("garage-cashflow-print-frame");
        await poll(
          () => frame.textContent(),
          (t) => (t ?? "").includes(voucher.voucherCode),
          8000,
        );
        const content = (await frame.textContent()) ?? "";
        check(
          "C1 in phiếu từ menu dòng",
          content.includes(voucher.voucherCode),
          `len=${content.length}`,
        );
        await page.keyboard.press("Escape");
      });

      // D. Hủy qua hộp xác nhận.
      await step("D1 hủy qua hộp xác nhận, công nợ trở lại", page, async () => {
        await openRowMenu(page, voucher.voucherCode);
        await page.getByRole("menuitem", { name: "Hủy phiếu" }).click();
        const dialog = page
          .getByRole("dialog")
          .filter({ hasText: "Hủy phiếu thu chi" });
        await dialog.waitFor();
        // Hộp chạy thử trước nên biết nợ tăng lại bao nhiêu.
        await dialog.getByText(/^Nợ tăng lại/).waitFor();
        const warned = /Nợ tăng lại [1-9]/.test(await dialog.innerText());
        const cancelled = page.waitForResponse(
          (r) =>
            r.request().method() === "POST" &&
            r.url().includes(`${BASE}/${voucher.id}/cancel`) &&
            !r.request().postData()?.includes("dryRun"),
        );
        await dialog
          .getByRole("button", { name: "Hủy phiếu", exact: true })
          .click();
        const res = await cancelled;
        await closeVoucherBalances(page);
        const fresh = (await api("GET", `${BASE}/${voucher.id}`)).data;
        const alloc = (await api("GET", `${BASE}/${voucher.id}/allocations`))
          .data;
        const restored = await poll(
          () => caseReceivable(debt.caseId),
          (v) => v === before,
        );
        if (res.ok()) created.pop();
        check(
          "D1 hủy qua hộp xác nhận, công nợ trở lại",
          warned &&
            res.ok() &&
            fresh?.status === "CANCELLED" &&
            activeTotal(alloc) === 0 &&
            restored === before,
          `cảnh báo=${warned} ${res.status()} ${fresh?.status} còn trừ=${activeTotal(alloc)} trước=${before} sau=${restored}`,
        );
      });
    }
  }

  // E. Xuất Excel.
  await step("E1 xuất Excel", page, async () => {
    await page.keyboard.press("Escape");
    await pickHeaderMenu(page, "Xuất Excel");
    const dialog = page
      .getByRole("dialog")
      .filter({ hasText: "Xuất Excel thu chi" });
    await dialog.waitFor();
    const started = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        r.url().includes(`${BASE}/export/excel/background`),
    );
    await dialog
      .getByRole("button", { name: "Xuất Excel", exact: true })
      .last()
      .click();
    const res = await started;
    const raw = await res.json().catch(() => ({}));
    const job = raw?.data ?? raw ?? {};
    const jobId = job.id ?? job.jobId;
    const done = await poll(
      async () =>
        (
          await api(
            "GET",
            `${BASE}/export/excel/background/history?page=1&pageSize=10`,
          )
        ).data,
      (d) =>
        (d?.items ?? []).some(
          (j) => (j.jobId ?? j.id) === jobId && /COMPLETED/i.test(j.status),
        ),
      30000,
    );
    const item = (done?.items ?? []).find((j) => (j.jobId ?? j.id) === jobId);
    await shot(page, "E1-export");
    check(
      "E1 xuất Excel",
      res.status() < 300 && item && /COMPLETED/i.test(item.status),
      `status=${res.status()} job=${item?.status ?? "?"}`,
    );
    await page.keyboard.press("Escape");
  });

  // G. Phiếu chi: nút chia đôi, gợi ý đối tượng, QR, mirror V1, bản in có QR.
  // Đối tượng mẫu cố định: staging chưa có phiếu nào kèm tài khoản nhận thì lập một phiếu chi qua API
  // (lưu phiếu tự ghi danh bạ); các lần chạy sau chỉ tăng lượt dùng của cùng một dòng.
  const SEED = {
    name: "E2E NCC QR",
    bankBin: "970436",
    bankCode: "VCB",
    accountNumber: "9704000001",
    accountName: "E2E NCC QR",
  };
  const findSeed = async () => {
    const r = await api(
      "GET",
      `${BASE}/partners?search=${encodeURIComponent(SEED.accountNumber)}`,
    );
    return (Array.isArray(r.data) ? r.data : []).find(
      (p) => p.accountNumber === SEED.accountNumber,
    );
  };
  let partner = await findSeed();
  if (!partner) {
    const seeded = await api("POST", BASE, {
      voucherType: "PAYMENT",
      amount: AMOUNT,
      transDate: new Date().toISOString().slice(0, 10),
      paymentMethod: "Chuyển khoản",
      paymentContent: "13. Khác",
      partnerName: SEED.name,
      note: "e2e garage-cashflow-v2 seed",
      qrBankBin: SEED.bankBin,
      qrBankCode: SEED.bankCode,
      qrAccountNumber: SEED.accountNumber,
      qrAccountName: SEED.accountName,
    });
    if (seeded.data?.id) created.push(seeded.data.id);
    partner = await findSeed();
  }
  check(
    "G0 danh bạ có đối tượng kèm tài khoản nhận",
    partner,
    partner
      ? `${partner.name} ${partner.bankCode} lượt=${partner.useCount}`
      : "",
  );
  let payment = null;
  if (partner) {
    await step(
      "G1 nút chia đôi → Tạo phiếu chi, drawer chia nhóm",
      page,
      async () => {
        await page.keyboard.press("Escape");
        await pickHeaderMenu(page, "Tạo phiếu chi");
        const drawer = page.getByTestId("garage-cashflow-drawer");
        await drawer.waitFor();
        const sections = [];
        const panel = wholeDrawer(page);
        for (const key of [
          "case",
          "info",
          "partner",
          "payment",
          "transfer",
          "attachments",
          "note",
        ])
          if (await panel.getByTestId(`garage-voucher-section-${key}`).count())
            sections.push(key);
        const caseInPartner = await drawer
          .getByTestId("garage-voucher-section-partner")
          .getByTestId("garage-voucher-case")
          .count();
        // Tạo/sửa không còn tab: QR là nhóm "transfer" trong cùng form.
        const drawerTabs = await page
          .locator("[data-v2-standard-drawer]")
          .getByRole("tab")
          .count();
        const navLabels = await page
          .getByRole("navigation", { name: "Mục lục phiếu" })
          .locator("[data-section-nav-item]")
          .evaluateAll((els) => els.map((e) => e.dataset.label));
        // Thứ tự thật trên form: chuyển khoản nằm cuối.
        const navKeys = await panel
          .locator("[data-section-key]")
          .evaluateAll((els) => els.map((e) => e.dataset.sectionKey));
        const checked = await drawer
          .getByRole("radio", { name: "Chi", exact: true })
          .getAttribute("aria-checked");
        check(
          "G1 nút chia đôi → Tạo phiếu chi, drawer chia nhóm",
          checked === "true" &&
            navKeys.join(",") === "info,partner,attachments,note,transfer" &&
            caseInPartner === 1 &&
            drawerTabs === 0 &&
            navLabels.length === 5,
          `chi=${checked} nhóm=${sections.join(",")} phiếuDV trong đối tượng=${caseInPartner} tab drawer=${drawerTabs} mục lục=${navLabels.join("|")}`,
        );
        // H5: công tắc chỉ một nhãn; Số tiền, Ngày, Nội dung cùng hàng.
        const switchLabels = await drawer
          .getByTestId("garage-voucher-expected")
          .getByText("Phiếu dự kiến", { exact: true })
          .count();
        const tops = [];
        for (const label of ["Số tiền (VNĐ)", "Ngày thu chi", "Nội dung"]) {
          // Nhãn bắt buộc có thêm dấu * nên so theo đầu chuỗi.
          const esc = label.replace(/[()]/g, "\\$&");
          const box = await drawer
            .getByTestId("garage-voucher-section-info")
            .locator("label")
            .filter({ hasText: new RegExp(`^${esc}\\s*\\*?$`) })
            .first()
            .boundingBox({ timeout: 5000 });
          tops.push(Math.round(box?.y ?? -1));
        }
        await shot(page, "H5-layout");
        check(
          "H5 công tắc một nhãn; Số tiền/Ngày/Nội dung cùng hàng ở 1600px",
          switchLabels === 1 &&
            tops.every((y) => y >= 0 && Math.abs(y - tops[0]) <= 4),
          `nhãn công tắc=${switchLabels} y=${tops.join("/")}`,
        );
      },
    );

    await step("H9 các ô một dòng cao bằng nhau (32px)", page, async () => {
      const heights = await wholeDrawer(page).evaluate((root) =>
        Array.from(
          root.querySelectorAll(
            "input:not([type=file]):not([type=radio]):not([type=checkbox]):not([type=hidden]), button[role=combobox]",
          ),
        )
          .filter((el) => el.getBoundingClientRect().height > 0)
          .map((el) => ({
            ph: (el.getAttribute("placeholder") ?? el.textContent ?? "").slice(
              0,
              18,
            ),
            h: Math.round(el.getBoundingClientRect().height),
          })),
      );
      const off = heights.filter((x) => Math.abs(x.h - 32) > 1);
      check(
        "H9 các ô một dòng cao bằng nhau (32px)",
        heights.length >= 8 && off.length === 0,
        `số ô=${heights.length} lệch=${JSON.stringify(off)}`,
      );
    });

    await step(
      "H12 thanh mục lục vừa ở 1600px, có vạch nối, ô tổng kết",
      page,
      async () => {
        const nav = page.getByRole("navigation", { name: "Mục lục phiếu" });
        const info = await nav.evaluate((el) => {
          const sc = el.querySelector("[data-section-nav-item]").parentElement;
          return {
            fit: sc.scrollWidth <= sc.clientWidth + 1,
            compact: el.dataset.compact ?? null,
            labels: el.querySelectorAll("[data-section-nav-label]").length,
            connectors: el.querySelectorAll("[data-section-nav-connector]")
              .length,
            summary:
              el.querySelector("[data-testid=v2-section-nav-summary]")
                ?.textContent ?? null,
            width: Math.round(sc.clientWidth),
          };
        });
        await shot(page, "H12-nav-fit");
        check(
          "H12 thanh mục lục vừa ở 1600px, có vạch nối, ô tổng kết",
          info.fit &&
            // Dạng dense ở header: chỉ mục đang xem có chữ.
            info.labels === 1 &&
            info.connectors === 4 &&
            /^0\/5$/.test(info.summary ?? ""),
          JSON.stringify(info),
        );
      },
    );

    await step(
      "H10 pill nằm sau mục đang xem khi cuộn cuối/đầu",
      page,
      async () => {
        const nav = page.getByRole("navigation", { name: "Mục lục phiếu" });
        const scrollTo = (where) =>
          nav.evaluate((el, where) => {
            let p = el.parentElement;
            while (p && !/(auto|scroll)/.test(getComputedStyle(p).overflowY))
              p = p.parentElement;
            if (p) p.scrollTop = where === "end" ? p.scrollHeight : 0;
          }, where);
        const under = async () => {
          const bar = await nav
            .getByTestId("v2-section-nav-indicator")
            .boundingBox();
          const item = await nav
            .locator('[aria-current="location"]')
            .boundingBox();
          // KINDU-3210: pill nền trượt trùng khung mục đang xem.
          return (
            !!bar &&
            !!item &&
            Math.abs(bar.x - item.x) <= 2 &&
            Math.abs(bar.width - item.width) <= 2
          );
        };
        await scrollTo("end");
        await page.waitForTimeout(600);
        const end = await under();
        await scrollTo("top");
        await page.waitForTimeout(600);
        const top = await under();
        // KINDU-3256: đã bỏ vạch tiến độ dưới mục lục.
        const bars = await nav.getByTestId("v2-section-nav-progress").count();
        check(
          "H10 pill nằm sau mục đang xem khi cuộn cuối/đầu",
          end && top && bars === 0,
          `cuối=${end} đầu=${top} vạch tiến độ=${bars}`,
        );
      },
    );

    // KINDU-3240: H15 bấm mục không giật về mục cũ, H17 bo góc 8px.
    const navScroll = (where) =>
      page
        .getByRole("navigation", { name: "Mục lục phiếu" })
        .evaluate((el, where) => {
          let p = el.parentElement;
          while (p && !/(auto|scroll)/.test(getComputedStyle(p).overflowY))
            p = p.parentElement;
          if (!p) return;
          const max = p.scrollHeight - p.clientHeight;
          p.scrollTop = where === "end" ? max : where === "mid" ? max / 2 : 0;
        }, where);

    await step(
      "H15 bấm mục: mục đang xem đi thẳng sang mục mới, không giật về mục cũ",
      page,
      async () => {
        const nav = page.getByRole("navigation", { name: "Mục lục phiếu" });
        await navScroll("top");
        await page.waitForTimeout(500);
        // Ghi lại mọi lần đổi mục đang xem trong lúc cuộn mượt.
        await nav.evaluate((el) => {
          const seq = [];
          const read = () =>
            el
              .querySelector('[aria-current="location"]')
              ?.getAttribute("data-section-nav-item") ?? null;
          seq.push(read());
          const mo = new MutationObserver(() => {
            const cur = read();
            if (cur !== seq[seq.length - 1]) seq.push(cur);
          });
          mo.observe(el, { subtree: true, attributeFilter: ["aria-current"] });
          window.__navSeq = seq;
          window.__navMo = mo;
        });
        await nav.locator('[data-section-nav-item="note"]').click();
        await page.waitForTimeout(1500);
        const seq = await page.evaluate(() => {
          window.__navMo.disconnect();
          return window.__navSeq;
        });
        await shot(page, "H15-jump-note");
        await navScroll("top");
        await page.waitForTimeout(500);
        check(
          "H15 bấm mục: mục đang xem đi thẳng sang mục mới, không giật về mục cũ",
          seq.join(">") === "info>note",
          `chuỗi=${seq.join(">")}`,
        );
      },
    );

    await step(
      "H18 mục lục nằm ở header drawer, cách nhóm đầu 8-32px",
      page,
      async () => {
        await navScroll("top");
        await page.waitForTimeout(400);
        const nav = page.getByRole("navigation", { name: "Mục lục phiếu" });
        // Mục lục đã chuyển lên header (ngoài khung cuộn của form): đo khoảng cách tới nhóm đầu.
        const gap = await nav.evaluate((el) => {
          const first = document
            .querySelector('[data-testid="garage-cashflow-drawer"]')
            .querySelector("[data-section-key]");
          let p = first.parentElement;
          while (p && !/(auto|scroll)/.test(getComputedStyle(p).overflowY))
            p = p.parentElement;
          if (p) p.scrollTop = 0;
          const nr = el.getBoundingClientRect();
          return {
            inScroller: !!p && p.contains(el),
            below: Math.round(first.getBoundingClientRect().top - nr.bottom),
          };
        });
        await shot(page, "H18-nav-spacing");
        check(
          "H18 mục lục nằm ở header drawer, cách nhóm đầu 8-32px",
          !gap.inScroller && gap.below >= 8 && gap.below <= 32,
          JSON.stringify(gap),
        );
      },
    );

    await step(
      "H19 viền pill mục đầu không bị khung cuộn che",
      page,
      async () => {
        const nav = page.getByRole("navigation", { name: "Mục lục phiếu" });
        await nav.locator('[data-section-nav-item="info"]').click();
        await page.waitForTimeout(600);
        const r = await nav.evaluate((el) => {
          const sc = el
            .querySelector("[data-section-nav-item]")
            .parentElement.getBoundingClientRect();
          const pill = el
            .querySelector("[data-testid=v2-section-nav-indicator]")
            .getBoundingClientRect();
          return { inset: Math.round((pill.left - sc.left) * 10) / 10 };
        });
        await navScroll("top");
        await page.waitForTimeout(400);
        check(
          "H19 viền pill mục đầu không bị khung cuộn che",
          r.inset >= 1,
          JSON.stringify(r),
        );
      },
    );

    await step(
      "H17 pill, mục và ô tổng kết bo góc 8px như nút của app",
      page,
      async () => {
        const nav = page.getByRole("navigation", { name: "Mục lục phiếu" });
        const r = await nav.evaluate((el) => {
          const rad = (q) => {
            const n = el.querySelector(q);
            return n ? getComputedStyle(n).borderTopLeftRadius : null;
          };
          return {
            pill: rad("[data-testid=v2-section-nav-indicator]"),
            item: rad("[data-section-nav-item]"),
            summary: rad("[data-testid=v2-section-nav-summary]"),
          };
        });
        const save = await page
          .getByRole("button", { name: "Lưu phiếu", exact: true })
          .last()
          .evaluate((b) => getComputedStyle(b).borderTopLeftRadius);
        check(
          "H17 pill, mục và ô tổng kết bo góc 8px như nút của app",
          r.pill === "8px" &&
            r.item === "8px" &&
            r.summary === "8px" &&
            save === "8px",
          `${JSON.stringify(r)} nút Lưu=${save}`,
        );
      },
    );

    await step(
      "H11 trạng thái mục lục đổi theo dữ liệu nhập",
      page,
      async () => {
        const drawer = page.getByTestId("garage-cashflow-drawer");
        const nav = page.getByRole("navigation", { name: "Mục lục phiếu" });
        const st = (key) =>
          nav
            .locator(`[data-section-nav-item="${key}"]`)
            .getAttribute("data-status");
        const all = async () => {
          const out = {};
          for (const k of [
            "info",
            "partner",
            "transfer",
            "attachments",
            "note",
          ])
            out[k] = await st(k);
          return out;
        };
        const start = await all();
        const amount = drawer.getByPlaceholder("Nhập số tiền");
        await amount.fill("5000");
        const infoPartial = await poll(
          () => st("info"),
          (v) => v === "partial",
          4000,
        );
        const account = wholeDrawer(page)
          .getByTestId("garage-voucher-section-transfer")
          .getByPlaceholder("Nhập số tài khoản");
        await account.fill("123456");
        const transferPartial = await poll(
          () => st("transfer"),
          (v) => v === "partial",
          4000,
        );
        const note = drawer.getByPlaceholder("Lý do, chứng từ kèm theo");
        await note.fill("ghi chú e2e");
        const noteDone = await poll(
          () => st("note"),
          (v) => v === "complete",
          4000,
        );
        await shot(page, "H11-statuses");
        // Trả form về như lúc mở để các bước sau (H8, G2) chạy đúng.
        // Xóa như người dùng: bấm vào ô, chọn hết rồi xóa (ô số tiền đổi cách hiển thị khi nhận focus).
        for (const box of [amount, account, note]) {
          await box.click();
          await page.keyboard.press("Control+A");
          await page.keyboard.press("Backspace");
        }
        const back = await poll(
          all,
          (v) =>
            v.info === "empty" && v.transfer === "empty" && v.note === "empty",
          4000,
        );
        const infoText = await nav
          .locator('[data-section-nav-item="info"]')
          .textContent();
        const amountLeft = await amount.inputValue();
        check(
          "H11 trạng thái mục lục đổi theo dữ liệu nhập",
          Object.values(start).every((v) => v === "empty") &&
            infoPartial === "partial" &&
            transferPartial === "partial" &&
            noteDone === "complete" &&
            back.info === "empty",
          `trảLại=${JSON.stringify(back)} ô số tiền="${amountLeft}" thôngTin="${infoText}" đầu=${JSON.stringify(start)} số tiền→${infoPartial} số TK→${transferPartial} ghi chú→${noteDone}`,
        );
      },
    );

    await step(
      "H14 màu theo token theme, nút N lỗi tới nhóm lỗi, bàn phím",
      page,
      async () => {
        const drawer = page.getByTestId("garage-cashflow-drawer");
        const nav = page.getByRole("navigation", { name: "Mục lục phiếu" });
        // Màu: vòng ✓ trùng token --approve-fg, badge "Đã thu/Đã chi" cùng token (pha chữ).
        const note = drawer.getByPlaceholder("Lý do, chứng từ kèm theo");
        await note.fill("màu e2e");
        await poll(
          () =>
            nav
              .locator('[data-section-nav-item="note"]')
              .getAttribute("data-status"),
          (v) => v === "complete",
          4000,
        );
        const colors = await page.evaluate(() => {
          // Chrome trả `color(srgb ...)` hoặc `rgb(...)` tùy cách khai báo: quy về cùng một dạng.
          const rgb = (css) => {
            const ctx = document.createElement("canvas").getContext("2d");
            ctx.fillStyle = css;
            ctx.fillRect(0, 0, 1, 1);
            return ctx.getImageData(0, 0, 1, 1).data.slice(0, 3).join(",");
          };
          const probe = (css) => {
            const el = document.createElement("span");
            el.style.color = css;
            document.body.appendChild(el);
            const c = getComputedStyle(el).color;
            el.remove();
            return rgb(c);
          };
          const marker = document.querySelector(
            '[data-section-nav-item="note"] span[data-status="complete"]',
          );
          const badge = Array.from(
            document.querySelectorAll("table [class*='approve-fg']"),
          )[0];
          return {
            marker: marker
              ? rgb(getComputedStyle(marker).backgroundColor)
              : null,
            token: probe("var(--approve-fg)"),
            badge: badge ? rgb(getComputedStyle(badge).color) : null,
            badgeToken: probe(
              "color-mix(in srgb, var(--approve-fg) 78%, var(--foreground))",
            ),
          };
        });
        await note.click();
        await page.keyboard.press("Control+A");
        await page.keyboard.press("Backspace");
        // Lưu form trống → ô tổng kết thành nút "N lỗi"; cuộn xuống cuối rồi bấm thì về nhóm lỗi đầu.
        // Nút Lưu nằm ở footer, ngoài garage-cashflow-drawer.
        await page
          .getByRole("button", { name: "Lưu phiếu", exact: true })
          .last()
          .click();
        const summary = nav.getByTestId("v2-section-nav-summary");
        const kind = await poll(
          () => summary.getAttribute("data-kind"),
          (v) => v === "errors",
          4000,
        );
        const errText = (await summary.textContent())?.trim();
        await nav.locator('[data-section-nav-item="note"]').click();
        await page.waitForTimeout(500);
        await summary.click();
        await page.waitForTimeout(600);
        const jumped = await nav
          .locator('[aria-current="location"]')
          .getAttribute("data-section-nav-item");
        await shot(page, "H14-errors");
        // Bàn phím: focus mục đang xem, → chuyển focus sang mục kế.
        await nav.locator('[aria-current="location"]').focus();
        await page.keyboard.press("ArrowRight");
        const focused = await page.evaluate(
          () => document.activeElement?.dataset?.sectionNavItem ?? null,
        );
        await page.mouse.move(0, 0);
        check(
          "H14 màu theo token theme, nút N lỗi tới nhóm lỗi, bàn phím",
          colors.marker === colors.token &&
            (colors.badge === null || colors.badge === colors.badgeToken) &&
            kind === "errors" &&
            /lỗi/.test(errText ?? "") &&
            jumped === "info" &&
            focused === "partner",
          `màu=${JSON.stringify(colors)} tổngKết=${kind}:"${errText}" nhảy=${jumped} focus→${focused}`,
        );
      },
    );

    await step(
      "H7 mục lục cuộn tới nhóm, công tắc cạnh Thu/Chi, Bên trả trước Đối tượng",
      page,
      async () => {
        const drawer = page.getByTestId("garage-cashflow-drawer");
        const info = drawer;
        const nav = page.getByRole("navigation", { name: "Mục lục phiếu" });
        // Bấm mục "Ghi chú": nhóm note nằm sát dưới thanh mục lục, chip được tô.
        const jumpTo = async (key) => {
          await nav.locator(`[data-section-nav-item="${key}"]`).click();
          // Rời chuột khỏi thanh để tooltip của mục không che các kiểm tra sau.
          await page.mouse.move(0, 0);
          await page.waitForTimeout(700);
          const navBox = await nav.boundingBox();
          const sec = await drawer
            .locator(`[data-section-key="${key}"]`)
            .boundingBox();
          const current = await nav
            .locator(`[data-section-nav-item="${key}"]`)
            .getAttribute("aria-current");
          return {
            gap: Math.round(
              (sec?.y ?? 0) - (navBox?.y ?? 0) - (navBox?.height ?? 0),
            ),
            current,
          };
        };
        const toNote = await jumpTo("note");
        await shot(page, "H7-jump-note");
        const toInfo = await jumpTo("info");
        const jumped =
          toNote.current === "location" &&
          toInfo.current === "location" &&
          // Ghi chú là nhóm cuối: có thể không cuộn tới sát thanh, chỉ cần đã hiện dưới thanh.
          toNote.gap >= -4 &&
          Math.abs(toInfo.gap) <= 32;
        const typeBox = await info
          .getByRole("radio", { name: "Chi", exact: true })
          .boundingBox();
        const toggle = info.getByTestId("garage-voucher-expected");
        const toggleBox = await toggle.boundingBox();
        await toggle.getByTestId("garage-voucher-expected-hint").hover();
        const tip = page.getByRole("tooltip");
        await tip.first().waitFor({ timeout: 5000 });
        const tipText = await tip.first().innerText();
        await page.mouse.move(0, 0);
        const sameRow =
          !!typeBox &&
          !!toggleBox &&
          Math.abs(
            typeBox.y +
              typeBox.height / 2 -
              (toggleBox.y + toggleBox.height / 2),
          ) <= 12 &&
          toggleBox.x > typeBox.x;
        // Phiếu thu: Bên trả nằm ngay trên ô Đối tượng ở cột phải.
        await info.getByRole("radio", { name: "Thu", exact: true }).click();
        const payer = await wholeDrawer(page)
          .getByText("Bên trả", { exact: true })
          .first()
          .boundingBox();
        const partnerBox = await wholeDrawer(page)
          .getByTestId("cashflow-partner-autocomplete")
          .boundingBox();
        await shot(page, "H7-receipt");
        await info.getByRole("radio", { name: "Chi", exact: true }).click();
        const payerFirst =
          !!payer &&
          !!partnerBox &&
          payer.y < partnerBox.y &&
          partnerBox.y - payer.y <= 120;
        // H8: lưu khi đang ở cuối form mà thiếu số tiền → cuộn về Thông tin phiếu, mục báo lỗi.
        await jumpTo("note");
        await page
          .getByRole("button", { name: "Lưu phiếu", exact: true })
          .last()
          .click();
        await page.waitForTimeout(800);
        const navBox = await nav.boundingBox();
        const infoBox = await drawer
          .locator('[data-section-key="info"]')
          .boundingBox();
        const infoStatus = await nav
          .locator('[data-section-nav-item="info"]')
          .getAttribute("data-status");
        await shot(page, "H8-save-error");
        const infoGap = Math.round(
          (infoBox?.y ?? 0) - (navBox?.y ?? 0) - (navBox?.height ?? 0),
        );
        check(
          "H8 lưu lỗi cuộn về nhóm lỗi, mục Thông tin phiếu báo lỗi",
          infoStatus === "error" && Math.abs(infoGap) <= 32,
          `trạngThái=${infoStatus} khoảng cách=${infoGap}`,
        );
        check(
          "H7 mục lục cuộn tới nhóm, công tắc cạnh Thu/Chi, Bên trả trước Đối tượng",
          jumped && sameRow && /chưa trừ công nợ/.test(tipText) && payerFirst,
          `ghiChú=${JSON.stringify(toNote)} thôngTin=${JSON.stringify(toInfo)} cùng hàng=${sameRow} tooltip="${tipText.slice(0, 40)}" bênTrả=${JSON.stringify(payer)} đốiTượng=${JSON.stringify(partnerBox)}`,
        );
      },
    );

    await step(
      "G2 gõ đối tượng → gợi ý, chọn thì điền tài khoản nhận",
      page,
      async () => {
        const drawer = page.getByTestId("garage-cashflow-drawer");
        // Ô Đối tượng khóa tới khi có số tiền (nằm trong nhóm Đối tượng & chuyển khoản).
        await fillAmount(page, AMOUNT);
        const box = wholeDrawer(page)
          .getByTestId("cashflow-partner-autocomplete")
          .getByRole("combobox");
        await box.click();
        await box.pressSequentially(partner.name.slice(0, 4), { delay: 40 });
        const option = page
          .locator("[data-v2-autocomplete-panel]")
          .getByText(partner.name, { exact: true })
          .first();
        await option.waitFor();
        // H3: gợi ý cuối danh sách không bị section cắt hay section sau đè.
        // Lấy điểm sát mép dưới khung gợi ý: bị cắt hay bị đè thì điểm đó không thuộc khung.
        const onTop = await page
          .locator("[data-v2-autocomplete-panel]")
          .first()
          .evaluate((el) => {
            const r = el.getBoundingClientRect();
            const hit = document.elementFromPoint(
              r.left + r.width / 2,
              r.bottom - 6,
            );
            return !!hit && (el === hit || el.contains(hit));
          });
        await shot(page, "H3-partner-panel");
        check("H3 danh sách gợi ý đối tượng không bị che", onTop);
        await option.click();
        const name = await box.inputValue();
        // H5b: tài khoản nhận nằm ở nhóm Chuyển khoản & QR của cùng form.
        const account = wholeDrawer(page)
          .getByTestId("garage-voucher-section-transfer")
          .getByPlaceholder("Nhập số tài khoản");
        await poll(
          () => account.inputValue(),
          (v) => v === partner.accountNumber,
          5000,
        );
        const accountValue = await account.inputValue();
        await shot(page, "G2-partner-picked");
        const kept = await wholeDrawer(page)
          .getByTestId("cashflow-partner-autocomplete")
          .getByRole("combobox")
          .inputValue();
        check(
          "H5b tài khoản nhận ở nhóm Chuyển khoản & QR cùng form",
          accountValue === partner.accountNumber && kept === partner.name,
          `tk=${accountValue} đối tượng=${kept}`,
        );
        check(
          "G2 gõ đối tượng → gợi ý, chọn thì điền tài khoản nhận",
          name === partner.name && accountValue === partner.accountNumber,
          `tên=${name} tk=${accountValue}`,
        );
      },
    );

    await step(
      "G3 lưu phiếu chi: API trả QR, V1 không có phiếu (không mirror), danh bạ tăng lượt",
      page,
      async () => {
        const drawer = page.getByTestId("garage-cashflow-drawer");
        await fillAmount(page, AMOUNT);
        await drawer
          .getByPlaceholder("Lý do, chứng từ kèm theo")
          .fill("e2e garage-cashflow-v2 QR");
        await drawer
          .getByText("Chọn nội dung", { exact: true })
          .first()
          .click();
        await page.getByText("13. Khác", { exact: true }).last().click();
        const [res, savedBody] = await saveDrawer(page);
        payment = savedBody;
        if (payment?.id) created.push(payment.id);
        const v1 = await api(
          "GET",
          `/api/v1/greenway/cashflow-vouchers?voucher_type=PAYMENT&date_from=${payment?.transDate ?? new Date().toISOString().slice(0, 10)}&date_to=${payment?.transDate ?? new Date().toISOString().slice(0, 10)}&page=1&pageSize=100`,
        );
        const v1Rows =
          v1.data?.items ??
          v1.data?.data ??
          (Array.isArray(v1.data) ? v1.data : []);
        const legacy = v1Rows.find((r) => r.id === payment?.id);
        const after = (
          await api(
            "GET",
            `${BASE}/partners?search=${encodeURIComponent(partner.accountNumber)}`,
          )
        ).data;
        const again = (Array.isArray(after) ? after : []).find(
          (p) => p.id === partner.id,
        );
        check(
          "G3 lưu phiếu chi: API trả QR, V1 không có phiếu (không mirror), danh bạ tăng lượt",
          res.ok() &&
            payment?.voucherType === "PAYMENT" &&
            payment?.qrAccountNumber === partner.accountNumber &&
            payment?.qrBankBin === partner.bankBin &&
            !legacy &&
            again?.useCount === partner.useCount + 1,
          `${res.status()} ${payment?.voucherCode} qr=${payment?.qrAccountNumber} v1=${v1.status}/${legacy?.qrAccountNumber} lượt=${partner.useCount}→${again?.useCount}`,
        );
      },
    );

    if (payment?.id)
      await step("G4 bản in phiếu chi có thẻ QR", page, async () => {
        await page.keyboard.press("Escape");
        await page.evaluate(() => {
          window.print = () => {};
        });
        await openRowMenu(page, payment.voucherCode);
        await page.getByRole("menuitem", { name: "In phiếu" }).click();
        const frame = page.getByTestId("garage-cashflow-print-frame");
        await poll(
          () => frame.textContent(),
          (t) => (t ?? "").includes(payment.voucherCode),
          8000,
        );
        const qrImages = await frame.locator('img[src^="data:image"]').count();
        const text = (await frame.textContent()) ?? "";
        await shot(page, "G4-print-qr");
        check(
          "G4 bản in phiếu chi có thẻ QR",
          qrImages > 0 && text.includes(partner.accountNumber),
          `ảnh QR=${qrImages}`,
        );
        await page.keyboard.press("Escape");
      });
  }

  // H. Nhãn nhóm menu, phiếu dự chi, xác nhận khi đóng drawer.
  await step("H1 menu nút chia đôi có nhãn nhóm", page, async () => {
    await page.keyboard.press("Escape");
    await page.getByTestId("garage-cashflow-create-menu").click();
    const create = await page
      .getByText("Tạo phiếu", { exact: true })
      .last()
      .isVisible();
    const lookup = await page
      .getByText("Tra cứu", { exact: true })
      .last()
      .isVisible();
    const expectedItems = await page
      .getByText(/^Tạo phiếu dự (thu|chi)$/)
      .count();
    await shot(page, "H1-menu-groups");
    check(
      "H1 menu nút chia đôi có nhãn nhóm",
      create && lookup && expectedItems === 2,
      `tạo=${create} tra cứu=${lookup} mục dự=${expectedItems}`,
    );
    await page.keyboard.press("Escape");
  });

  await step(
    "H2 tạo phiếu dự chi → status EXPECTED, bảng hiện Dự chi",
    page,
    async () => {
      await pickHeaderMenu(page, "Tạo phiếu dự chi");
      const drawer = page.getByTestId("garage-cashflow-drawer");
      await drawer.waitFor();
      const switchOn = await drawer
        .getByRole("switch")
        .first()
        .getAttribute("aria-checked");
      await fillAmount(page, AMOUNT);
      await drawer
        .getByPlaceholder("Lý do, chứng từ kèm theo")
        .fill("e2e garage-cashflow-v2 dự chi");
      await drawer.getByText("Chọn nội dung", { exact: true }).first().click();
      await page.getByText("13. Khác", { exact: true }).last().click();
      const [res, expected] = await saveDrawer(page);
      if (expected?.id) created.push(expected.id);
      await drawer.waitFor({ state: "detached" });
      await searchList(page, expected?.voucherCode ?? "-");
      const rowText = await page
        .locator("tbody tr", { hasText: expected?.voucherCode ?? "-" })
        .first()
        .innerText();
      await shot(page, "H2-expected-payment");
      check(
        "H2 tạo phiếu dự chi → status EXPECTED, bảng hiện Dự chi",
        res.ok() &&
          switchOn === "true" &&
          expected?.voucherType === "PAYMENT" &&
          expected?.status === "EXPECTED" &&
          rowText.includes("Dự chi"),
        `${res.status()} ${expected?.voucherCode} status=${expected?.status} công tắc=${switchOn}`,
      );
    },
  );

  await step("H6 đính kèm tối đa 3 tệp", page, async () => {
    await pickHeaderMenu(page, "Tạo phiếu chi");
    const drawer = page.getByTestId("garage-cashflow-drawer");
    await drawer.waitFor();
    await drawer
      .getByTestId("garage-voucher-section-attachments")
      .locator('input[type="file"]')
      .setInputFiles([pdf("e2e-1.pdf"), pdf("e2e-2.pdf")]);
    await drawer.getByText("e2e-2.pdf").first().waitFor();
    await fillAmount(page, AMOUNT);
    await drawer
      .getByPlaceholder("Lý do, chứng từ kèm theo")
      .fill("e2e garage-cashflow-v2 đính kèm");
    await drawer.getByText("Chọn nội dung", { exact: true }).first().click();
    await page.getByText("13. Khác", { exact: true }).last().click();
    const [res, saved] = await saveDrawer(page);
    if (saved?.id) created.push(saved.id);
    await drawer.waitFor({ state: "detached" });
    const afterCreate = await poll(
      () => listFiles(saved.id),
      (n) => n === 2,
      10000,
    );
    // Sửa phiếu: thêm tệp thứ 3 qua panel → đủ thì ẩn ô tải.
    await openRowMenu(page, saved.voucherCode);
    await page.getByRole("menuitem", { name: "Chỉnh sửa" }).click();
    await drawer.waitFor();
    await drawer.getByText("e2e-2.pdf").first().waitFor();
    const uploaded = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        r.url().includes(`${BASE}/${saved.id}/attachments`),
    );
    await drawer
      .locator('input[type="file"]')
      .first()
      .setInputFiles([pdf("e2e-3.pdf")]);
    const third = await uploaded;
    await drawer.getByTestId("v2-attachments-full").waitFor();
    const inputs = await drawer.locator('input[type="file"]').count();
    await shot(page, "H6-attachments-full");
    const fourth = await uploadApi(saved.id, pdf("e2e-4.pdf"));
    const total = await listFiles(saved.id);
    await footerClose(page).click();
    await page
      .getByText("Đóng không lưu", { exact: true })
      .click({ timeout: 2000 })
      .catch(() => {});
    await drawer.waitFor({ state: "detached", timeout: 5000 });
    check(
      "H6 đính kèm tối đa 3 tệp",
      res.ok() &&
        afterCreate === 2 &&
        third.ok() &&
        inputs === 0 &&
        fourth === 400 &&
        total === 3,
      `${saved?.voucherCode} tạo=${afterCreate} tệp3=${third.status()} ô tải=${inputs} tệp4=${fourth} tổng=${total}`,
    );
  });

  await step("H4 xác nhận khi đóng drawer", page, async () => {
    const drawer = page.getByTestId("garage-cashflow-drawer");
    const confirmText = page.getByText("Tiếp tục chỉnh sửa", { exact: true });
    // Chưa sửa: đóng ngay (phiếu thu tự điền tài khoản công ty không tính là sửa).
    await pickHeaderMenu(page, "Tạo phiếu thu");
    await drawer.waitFor();
    await page.waitForTimeout(800);
    await footerClose(page).click();
    await drawer.waitFor({ state: "detached", timeout: 5000 });
    const cleanAsked = await confirmText.count();
    // Đã sửa: hỏi; Tiếp tục chỉnh sửa giữ drawer; Đóng không lưu thì đóng.
    await pickHeaderMenu(page, "Tạo phiếu thu");
    await drawer.waitFor();
    await fillAmount(page, 777);
    await footerClose(page).click();
    await confirmText.waitFor();
    await shot(page, "H4-close-confirm");
    await confirmText.click();
    await confirmText.waitFor({ state: "detached" });
    const kept = await drawer.isVisible();
    await footerClose(page).click();
    await page.getByText("Đóng không lưu", { exact: true }).click();
    await drawer.waitFor({ state: "detached", timeout: 5000 });
    check(
      "H4 xác nhận khi đóng drawer",
      cleanAsked === 0 && kept,
      `chưa sửa hỏi=${cleanAsked} giữ drawer=${kept}`,
    );
  });

  // F. Mobile 390x844.
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const m = await uiLogin(mobile);
  await step("F1 mobile: trang và drawer tạo", m, async () => {
    await m.goto(PAGE_URL, { waitUntil: "domcontentloaded" });
    await m.getByTestId("garage-cashflow-create").click();
    await m.getByTestId("garage-cashflow-drawer").waitFor();
    const saveVisible = await m
      .getByRole("button", { name: "Lưu phiếu", exact: true })
      .last()
      .isVisible();
    const overflow = await m.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    // Mục lục trên mobile: một hàng, bấm "Đính kèm" thì nhóm đó hiện trong màn hình.
    const mNav = m.getByRole("navigation", { name: "Mục lục phiếu" });
    await mNav.locator('[data-section-nav-item="attachments"]').click();
    await m.waitForTimeout(700);
    const attachVisible = await m
      .getByTestId("garage-voucher-section-attachments")
      .isVisible();
    const navBox = await mNav.boundingBox();
    // H13 (KINDU-3210): thiếu chỗ thì tự thu gọn, chỉ mục đang xem có chữ; mục cao ≥ 44px.
    await m.waitForTimeout(800);
    const compactInfo = await mNav.evaluate((el) => ({
      pillOnCurrent: (() => {
        const pill = el
          .querySelector("[data-testid=v2-section-nav-indicator]")
          .getBoundingClientRect();
        const cur = el
          .querySelector('[aria-current="location"]')
          .getBoundingClientRect();
        return (
          Math.abs(pill.left - cur.left) <= 2 &&
          Math.abs(pill.width - cur.width) <= 2
        );
      })(),
      compact: el.dataset.compact ?? null,
      labels: el.querySelectorAll("[data-section-nav-label]").length,
      minH: Math.min(
        ...Array.from(el.querySelectorAll("[data-section-nav-item]")).map((b) =>
          Math.round(b.getBoundingClientRect().height),
        ),
      ),
    }));
    // Nav dính: nền đặc và bóng cùng màu che khe padding phía trên, nội dung cuộn không lộ ra.
    const cover = await mNav.evaluate((nav) => {
      const s = getComputedStyle(nav);
      let p = nav.parentElement;
      while (p && !/(auto|scroll)/.test(getComputedStyle(p).overflowY))
        p = p.parentElement;
      const gap = p
        ? nav.getBoundingClientRect().top - p.getBoundingClientRect().top
        : -1;
      const shadowPx = Math.abs(
        Number((/-(\d+)px/.exec(s.boxShadow) ?? [])[1] ?? 0),
      );
      return {
        bg: s.backgroundColor,
        solid: !/rgba\(.*,\s*0\)|transparent/.test(s.backgroundColor),
        gap: Math.round(gap),
        shadowPx,
      };
    });
    const covered =
      cover.solid && cover.gap >= 0 && cover.shadowPx >= cover.gap;
    await shot(m, "F1-mobile-create");
    check(
      "H13 mobile: tự thu gọn, một mục có chữ, mục cao ≥ 44px",
      compactInfo.compact === "true" &&
        compactInfo.pillOnCurrent &&
        compactInfo.labels === 1 &&
        compactInfo.minH >= 44,
      JSON.stringify(compactInfo),
    );
    check(
      "F1 mobile: trang và drawer tạo",
      saveVisible &&
        !overflow &&
        attachVisible &&
        (navBox?.height ?? 99) < 60 &&
        covered,
      `overflowX=${overflow} đínhKèm=${attachVisible} caoMụcLục=${navBox?.height} che=${JSON.stringify(cover)}`,
    );
  });
  await mobile.close();
} finally {
  for (const id of created) await api("POST", `${BASE}/${id}/cancel`);
  check("Z dọn phiếu thử", true, `hủy thêm ${created.length}`);
  await browser.close();
}

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
process.exit(failed.length ? 1 : 0);
