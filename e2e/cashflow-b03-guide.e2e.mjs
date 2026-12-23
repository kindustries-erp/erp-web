// E2E kèm ảnh hướng dẫn: TK tiền theo chi nhánh, Loại sổ, Mục đích B03, Trạng thái hóa đơn, bút toán "Chuyển giữa sổ" 1388
// và báo cáo B03 (plan cashflow-money-branch-b03, mục 4.1.3, KINDU-5960).
// K1 Loại sổ ở danh mục quỹ / ngân hàng. K2 Gán nhãn một dòng thu sổ quỹ (Chi nhánh, Mục đích, Hóa đơn).
// K3 Bút toán sinh ra: Có HĐ, Không HĐ (cặp 1388), sổ quản trị (vế tiền cờ 0). K4 Báo cáo B03 (desktop, mobile).
// Ảnh: e2e/.artifacts/cashflow-b03-guide/NN-<tên>.png, kèm summary.json và HUONG-DAN-DONG-TIEN-B03.md (thư mục bị gitignore).
// CÓ GHI DB: chỉ chạy trên DB dev/demo. `finally` trả lại Loại sổ, nhãn dòng thử rồi tạo lại bút toán chờ duyệt.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin), E2E_CASHFLOW_ID (tùy chọn).
// Chạy: bun run e2e:cashflow-b03-guide
import { chromium } from "playwright-core";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";
import { rebuildGuideMdOnly, shotFileName, writeGuideMd } from "./guide-md.mjs";

const API = resolveApiUrl();
const WEB = resolveWebUrl();
const DIR = new URL("./.artifacts/cashflow-b03-guide/", import.meta.url)
  .pathname;
mkdirSync(DIR, { recursive: true });
const MD_FILE = "HUONG-DAN-DONG-TIEN-B03.md";
const DOC = {
  title: "Hướng dẫn: TK tiền theo chi nhánh, Loại sổ, Mục đích B03",
  intro: [
    "Ví dụ xuyên suốt: khách trả tiền mặt vào **Quỹ ĐT** (chi nhánh Đào Trí, số chi nhánh `02`).",
    "",
    "| Thông tin | Lấy từ đâu | Ai quyết định | Đổi ở đâu |",
    "|---|---|---|---|",
    "| TK tiền gốc (`1111`, `11211`…) | Danh mục sổ quỹ / TK ngân hàng | Kế toán | Cài đặt quỹ, Cài đặt ngân hàng |",
    "| Chi nhánh của vế tiền | Chi nhánh của sổ quỹ / TK ngân hàng | Kế toán | Cùng chỗ trên |",
    "| Cờ sổ (số cuối) | **Loại sổ**: Sổ tài chính = `1`, Sổ quản trị = `0` | Kế toán | Cùng chỗ trên |",
    "| Mục đích và mã B03 | Ô **Mục đích** trên dòng tiền; nhóm và mã B03 tự suy theo chiều thu/chi | Người gán nhãn | Drawer dòng tiền |",
    "| Cờ sổ của vế đối ứng | Ô **Hóa đơn**: Có HĐ / Chưa có HĐ = `1`, Không HĐ = `0`, để trống = theo vế tiền | Người gán nhãn | Drawer dòng tiền |",
    "",
    "Đọc mã TK con: `1111021` = `1111` (TK gốc) + `02` (chi nhánh ĐT) + `1` (sổ tài chính).",
    "",
    "Khi hai vế khác sổ (ví dụ tiền vào sổ tài chính nhưng khách không lấy hóa đơn), hệ thống tự thêm cặp dòng **Chuyển giữa sổ** `1388` để mỗi sổ vẫn cân.",
  ],
  notes: [
    "- Cần quyền sửa danh mục quỹ / ngân hàng và quyền gán nhãn dòng tiền.",
    "- Đổi Loại sổ hoặc chi nhánh của danh mục thì các bút toán chưa duyệt sẽ được tạo lại theo giá trị mới; bút toán đã duyệt không đổi.",
    "- TK con chỉ có sau khi bật tách và bấm **Sinh tài khoản con** cho `1111`, `1121x`, `1388` ở hệ thống tài khoản.",
    "- Báo cáo B03 không tính dòng **Chuyển nội bộ**.",
  ],
};
const metaOf = (guide, code) =>
  `Ảnh chụp tự động${code ? ` ngày ${new Date().toISOString().slice(0, 10)}` : ""} trên DB demo${code ? `, dòng thử ${code}` : ""}; ${guide.length} ảnh.`;
if (
  rebuildGuideMdOnly(DIR, MD_FILE, (guide) => ({ ...DOC, meta: metaOf(guide) }))
)
  process.exit(0);
const PASSWORD = process.env.E2E_PASSWORD;
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
if (!PASSWORD) {
  console.error("Thiếu E2E_PASSWORD.");
  process.exit(2);
}
const CF = "/api/v2/cashflow-vouchers-management";

const results = [];
const guide = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 200) : ""}`,
  );
};
let shotNo = 0;
/** Chụp một bước hướng dẫn: ảnh + tiêu đề + chú thích, gom vào summary. */
const shot = async (page, section, title, caption) => {
  shotNo += 1;
  const file = shotFileName(shotNo, title);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${DIR}${file}` });
  guide.push({ no: shotNo, section, title, caption, file });
};
async function step(name, page, fn) {
  try {
    await fn();
  } catch (err) {
    await page
      .screenshot({ path: `${DIR}fail-${results.length}.png` })
      .catch(() => {});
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
if (!token) process.exit(1);
const api = async (method, path, body) => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Idempotency-Key": randomUUID(),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => null);
  return { status: res.status, data: json?.data ?? json };
};

let voucherId = process.env.E2E_CASHFLOW_ID;
if (!voucherId) {
  const list = await api("GET", `${CF}?sourceType=CASH&page=1&pageSize=100`);
  voucherId = (list.data?.items ?? []).find(
    (r) =>
      r.voucherType === "RECEIPT" &&
      r.cashflowPurpose === "CUSTOMER_PAYMENT" &&
      r.status !== "CANCELLED",
  )?.id;
}
check("A0 có dòng thu sổ quỹ để minh họa", Boolean(voucherId));
if (!voucherId) process.exit(1);
const original = (await api("GET", `${CF}/${voucherId}`)).data;
const books = (await api("GET", `${CF}/cash-books`)).data ?? [];
const book = books.find((b) => b.id === original.cashBookId);
const day = String(original.transDate).slice(0, 10);
const code = original.voucherCode;
console.log(`dòng ${code} ngày ${day}, sổ quỹ ${book?.name}`);
const syncPosting = async () => {
  const r = await api("POST", "/api/v2/posting-flow-finance/sync", {
    scope: "CASHFLOW",
    dateFrom: day,
    dateTo: day,
    ids: [voucherId],
  });
  if (r.status >= 300) throw new Error(`sync ${r.status}`);
};
const setBookType = (bookType) =>
  api("PATCH", `${CF}/cash-books/${book.id}`, {
    accountingAccountId: book.accountingAccountId,
    bookType,
  });

// ---------- UI ----------
const browser = await chromium.launch({
  executablePath: CHROME,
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
/** Nút đang hiện có đúng chữ (bảng có nút cùng tên ẩn ở từng dòng). */
const visibleButton = (page, text) =>
  page.locator("button:visible", { hasText: new RegExp(`^${text}$`) }).last();
const closeDrawer = (page) => page.keyboard.press("Escape");

/** Mở drawer dòng tiền thử ở tab Sổ quỹ. */
const openVoucher = async (page) => {
  await page.goto(`${WEB}/cashflow-management?tab=cash&open=${voucherId}`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByText(code).first().waitFor();
};
/** Mở bút toán chờ duyệt của dòng thử ở Nhật ký chung (v2). */
const openJournal = async (page) => {
  await page.goto(`${WEB}/journal-entries-finance`, {
    waitUntil: "domcontentloaded",
  });
  const row = page.locator("tbody tr", { hasText: code }).first();
  await row.waitFor();
  await row.hover();
  await row.getByRole("button", { name: "Xem chi tiết" }).first().click();
  await page.getByText("Chi nhánh và hóa đơn theo dòng").waitFor();
};
const journalText = (page) =>
  page.locator("body").innerText({ timeout: 10000 });

try {
  const desktop = await browser.newContext({
    viewport: { width: 1600, height: 1000 },
  });
  const page = await uiLogin(desktop);

  // ===== K1. Loại sổ ở danh mục =====
  await step("K1.1 danh mục quỹ có Loại sổ", page, async () => {
    await page.goto(`${WEB}/settings-cash-fund`, {
      waitUntil: "domcontentloaded",
    });
    const row = page.locator("tbody tr", { hasText: book.name }).first();
    await row.waitFor();
    await shot(
      page,
      "1. Loại sổ ở danh mục quỹ và ngân hàng",
      "Danh mục quỹ",
      "Vào Thiết lập chung → Danh mục Quỹ. Mỗi sổ quỹ thuộc một chi nhánh; chi nhánh này quyết định vế tiền của bút toán ghi vào TK con của chi nhánh nào.",
    );
    await row.hover();
    await row.getByRole("button", { name: "Chỉnh sửa" }).click();
    await page.getByText("Loại sổ", { exact: true }).waitFor();
    await shot(
      page,
      "1. Loại sổ ở danh mục quỹ và ngân hàng",
      "Sửa sổ quỹ: chi nhánh, TK gốc, Loại sổ",
      "Sổ quỹ gắn TK gốc 1111 (không chọn TK con). Trường Loại sổ: Sổ tài chính ghi vào TK con cờ 1, Sổ quản trị ghi vào TK con cờ 0 của chi nhánh.",
    );
    const account = page.getByRole("button", { name: /1111/ }).first();
    await account.click();
    await shot(
      page,
      "1. Loại sổ ở danh mục quỹ và ngân hàng",
      "Ô TK kế toán chỉ có TK gốc 111x",
      "Danh sách chỉ hiện TK gốc 111x. TK con như 1111021 do hệ thống tự chọn lúc hạch toán theo chi nhánh và Loại sổ.",
    );
    // Combobox V1 không gắn role option: đọc chữ đang hiện trên trang.
    const shown = await page.locator("body").innerText();
    const texts = ["1111 - Tiền Việt Nam", "1112 - Ngoại tệ"].filter((x) =>
      shown.includes(x),
    );
    const hasChild = /\b1111\d{3}\b/.test(shown);
    // Bấm lại ô để đóng danh sách: Escape sẽ hỏi đóng drawer.
    await account.click();
    const bookTypeBox = page
      .getByRole("button", { name: "Sổ tài chính" })
      .first();
    await bookTypeBox.click();
    await shot(
      page,
      "1. Loại sổ ở danh mục quỹ và ngân hàng",
      "Hai lựa chọn Loại sổ",
      "Sổ tài chính (mặc định) và Sổ quản trị. Đổi Loại sổ thì bút toán chưa duyệt của sổ này được dựng lại theo cờ mới.",
    );
    await bookTypeBox.click();
    await visibleButton(page, "Hủy").click();
    check(
      "K1.1 danh mục quỹ có Loại sổ",
      texts.length === 2 && !hasChild,
      texts.slice(0, 4).join(" | "),
    );
  });

  await step("K1.2 danh mục ngân hàng có Loại sổ", page, async () => {
    await page.goto(`${WEB}/settings-bank`, { waitUntil: "domcontentloaded" });
    const row = page.locator("tbody tr").first();
    await row.waitFor();
    await row.hover();
    await row.getByRole("button", { name: "Chỉnh sửa" }).click();
    await page.getByText("Loại sổ", { exact: true }).waitFor();
    await shot(
      page,
      "1. Loại sổ ở danh mục quỹ và ngân hàng",
      "Sửa TK ngân hàng",
      "TK ngân hàng làm tương tự: chi nhánh, TK gốc 112x (ví dụ 11211) và Loại sổ. TK công ty để Sổ tài chính; TK cá nhân dùng cho sổ quản trị thì chọn Sổ quản trị.",
    );
    await visibleButton(page, "Hủy").click();
    check("K1.2 danh mục ngân hàng có Loại sổ", true);
  });

  // ===== K2. Gán nhãn dòng tiền =====
  await step("K2.1 drawer dòng thu ở chế độ xem", page, async () => {
    await api("PATCH", `${CF}/${voucherId}`, {
      branchIds: [],
      invoiceStatus: null,
    });
    await openVoucher(page);
    await shot(
      page,
      "2. Gán nhãn một dòng tiền",
      "Mở dòng thu ở Sao kê & sổ quỹ",
      `Kế toán → Sao kê & sổ quỹ → tab Sổ quỹ, bấm dòng ${code}. Nhãn quản lý hiện Mục đích kèm mã chỉ tiêu B03 và ô Hóa đơn.`,
    );
    check("K2.1 drawer dòng thu ở chế độ xem", true);
  });

  await step("K2.2 chỉ chọn Mục đích, nhóm tự suy", page, async () => {
    await visibleButton(page, "Chỉnh sửa").click();
    const purpose = page.getByRole("combobox", { name: "Mục đích" });
    await purpose.waitFor();
    await shot(
      page,
      "2. Gán nhãn một dòng tiền",
      "Form sửa nhãn",
      "Không còn ô Nhóm dòng tiền. Kế toán chỉ chọn Mục đích; dòng nhỏ dưới ô hiện nhóm hệ thống tự suy (Hoạt động kinh doanh, đầu tư, tài chính).",
    );
    await purpose.click();
    await page.getByRole("option").nth(1).waitFor();
    const options = await page.getByRole("option").allTextContents();
    await shot(
      page,
      "2. Gán nhãn một dòng tiền",
      "Mục đích lọc theo chiều thu kèm mã B03",
      "Dòng thu chỉ thấy mục đích chiều thu (không có Trả lương, Trả lãi vay...). Mỗi mục có Mã B03: 01 thu bán hàng, 22 thanh lý TSCĐ, 31 nhận góp vốn, 33 đi vay...",
    );
    await purpose.click();
    check(
      "K2.2 chỉ chọn Mục đích, nhóm tự suy",
      options.length === 13 && !options.some((o) => /Trả lương/.test(o)),
      `${options.length} lựa chọn`,
    );
  });

  await step("K2.3 chọn chi nhánh và Có HĐ rồi lưu", page, async () => {
    const branches = page.getByRole("combobox", { name: "Chi nhánh" });
    await branches.click();
    await page
      .getByRole("option", { name: /Đào Trí/ })
      .first()
      .click();
    await branches.click();
    await page.getByRole("combobox", { name: "Hóa đơn" }).click();
    await shot(
      page,
      "2. Gán nhãn một dòng tiền",
      "Ba trạng thái hóa đơn",
      "Có HĐ: đã có hóa đơn/chứng từ (cờ 1). Không HĐ: chốt sẽ không có (cờ 0). Chưa có HĐ: trả trước, chắc chắn sẽ có hóa đơn (cờ 1, ghi 131/331). Để trống thì theo Loại sổ của sổ quỹ.",
    );
    await page.getByRole("option", { name: "Có HĐ", exact: true }).click();
    await visibleButton(page, "Lưu").click();
    await page.getByRole("combobox", { name: "Mục đích" }).waitFor({
      state: "detached",
    });
    await shot(
      page,
      "2. Gán nhãn một dòng tiền",
      "Đã lưu: chi nhánh ĐT, Có HĐ",
      "Sau khi lưu, chế độ xem hiện Chi nhánh = Đào Trí, Hóa đơn = Có HĐ.",
    );
    const saved = (await api("GET", `${CF}/${voucherId}`)).data;
    check(
      "K2.3 chọn chi nhánh và Có HĐ rồi lưu",
      saved.invoiceStatus === "HAS" && saved.branchIds?.length === 1,
      `${saved.invoiceStatus} ${JSON.stringify(saved.branchIds)}`,
    );
  });

  // ===== K3. Bút toán =====
  await step("K3.1 hộp Tạo bút toán chờ duyệt", page, async () => {
    await page.goto(`${WEB}/journal-entries-finance`, {
      waitUntil: "domcontentloaded",
    });
    await visibleButton(page, "Tạo bút toán").click();
    await page.getByText("Nguồn chứng từ").waitFor();
    await shot(
      page,
      "3. Bút toán sinh ra",
      "Tạo bút toán chờ duyệt",
      "Nhật ký chung (v2) → Tạo bút toán: chọn nguồn Dòng tiền và khoảng ngày để dựng lại bút toán chờ duyệt. Ở các bước sau bài test gọi đúng lệnh này qua API cho một dòng.",
    );
    await visibleButton(page, "Đóng").click();
    check("K3.1 hộp Tạo bút toán chờ duyệt", true);
  });

  await step("K3.2 Có HĐ: vế tiền vào 1111<CN>1", page, async () => {
    await syncPosting();
    await openJournal(page);
    const text = await journalText(page);
    await shot(
      page,
      "3. Bút toán sinh ra",
      "Có HĐ: Nợ 1111021, Có 131021",
      "Sổ quỹ ĐT là Sổ tài chính nên vế tiền vào 1111021 (1111 + chi nhánh 02 + cờ 1). Dòng Có HĐ nên vế đối ứng cũng cờ 1: cùng một sổ, không cần dòng chuyển sổ. Tên TK con ghi “Có HĐ” là cờ 1, “Không HĐ” là cờ 0.",
    );
    await closeDrawer(page);
    check(
      "K3.2 Có HĐ: vế tiền vào 1111<CN>1",
      /1111\d{2}1/.test(text) && !/1388/.test(text),
    );
  });

  await step("K3.3 Không HĐ: sinh cặp 1388", page, async () => {
    await openVoucher(page);
    await visibleButton(page, "Chỉnh sửa").click();
    await page.getByRole("combobox", { name: "Hóa đơn" }).click();
    await page.getByRole("option", { name: "Không HĐ", exact: true }).click();
    await visibleButton(page, "Lưu").click();
    await page.getByRole("combobox", { name: "Mục đích" }).waitFor({
      state: "detached",
    });
    await syncPosting();
    await openJournal(page);
    const text = await journalText(page);
    await shot(
      page,
      "3. Bút toán sinh ra",
      "Không HĐ: thêm cặp Chuyển giữa sổ 1388",
      "Khách không lấy hóa đơn nhưng trả vào sổ tài chính: vế tiền cờ 1, vế 131 cờ 0. Hệ thống tự thêm Có 1388021 / Nợ 1388020 để sổ tài chính và sổ quản trị của ĐT đều tự cân.",
    );
    await closeDrawer(page);
    check(
      "K3.3 Không HĐ: sinh cặp 1388",
      /1388\d{2}1/.test(text) && /1388\d{2}0/.test(text),
    );
  });

  await step("K3.4 Sổ quản trị: vế tiền cờ 0", page, async () => {
    await page.goto(`${WEB}/settings-cash-fund`, {
      waitUntil: "domcontentloaded",
    });
    const row = page.locator("tbody tr", { hasText: book.name }).first();
    await row.hover();
    await row.getByRole("button", { name: "Chỉnh sửa" }).click();
    await page.getByRole("button", { name: "Sổ tài chính" }).first().click();
    await page.getByText("Sổ quản trị", { exact: true }).last().click();
    await shot(
      page,
      "3. Bút toán sinh ra",
      "Đổi sổ quỹ sang Sổ quản trị",
      "Ví dụ quỹ chỉ theo dõi nội bộ: đổi Loại sổ sang Sổ quản trị rồi Lưu.",
    );
    await visibleButton(page, "Lưu").click();
    await page.getByText("Loại sổ", { exact: true }).waitFor({
      state: "detached",
    });
    await syncPosting();
    await openJournal(page);
    const text = await journalText(page);
    await shot(
      page,
      "3. Bút toán sinh ra",
      "Sổ quản trị: Nợ 1111020, Có 131020",
      "Vế tiền chuyển sang 1111020 (cờ 0). Dòng Không HĐ cũng cờ 0 nên hai vế cùng sổ quản trị, không còn 1388.",
    );
    await closeDrawer(page);
    check(
      "K3.4 Sổ quản trị: vế tiền cờ 0",
      /1111\d{2}0/.test(text) && !/1388/.test(text),
    );
  });

  // ===== K4. Báo cáo B03 =====
  await step("K4.1 báo cáo B03", page, async () => {
    await page.goto(`${WEB}/cashflow-management`, {
      waitUntil: "domcontentloaded",
    });
    await page.getByRole("tab", { name: /Báo cáo B03/ }).click();
    await page.getByTestId("b03-row-70").waitFor();
    await shot(
      page,
      "4. Báo cáo B03",
      "Báo cáo lưu chuyển tiền tệ theo tháng",
      "Tab Báo cáo B03: chỉ tiêu × 12 tháng theo B03-DN (trực tiếp). Số chi trong ngoặc, ô 0 để trống. Chi nhánh theo bộ chọn chi nhánh ở đầu trang.",
    );
    await page.getByTestId("b03-row-70").scrollIntoViewIfNeeded();
    await shot(
      page,
      "4. Báo cáo B03",
      "Dòng tổng 20/30/40/50 và số dư 60/70",
      "20/30/40 là lưu chuyển thuần từng hoạt động, 50 = 20 + 30 + 40. 60 là tiền đầu kỳ, 70 = 60 + 50 (cộng phần chưa phân loại nếu còn) và khớp số dư sổ quỹ + ngân hàng.",
    );
    check("K4.1 báo cáo B03", true);
  });

  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
  });
  const phone = await uiLogin(mobile);
  await step("K4.2 báo cáo B03 trên điện thoại", phone, async () => {
    await phone.goto(`${WEB}/cashflow-management`, {
      waitUntil: "domcontentloaded",
    });
    await phone.getByRole("tab", { name: /Báo cáo B03/ }).click();
    await phone.getByTestId("b03-row-70").waitFor();
    await shot(
      phone,
      "4. Báo cáo B03",
      "Trên điện thoại",
      "Màn 390 px: cột chỉ tiêu đứng yên, kéo ngang để xem từng tháng; trang không tràn ngang.",
    );
    const overflow = await phone.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    check("K4.2 báo cáo B03 trên điện thoại", !overflow);
  });
} finally {
  await browser.close();
  // Trả lại như cũ rồi dựng lại bút toán chờ duyệt.
  await setBookType(book.bookType ?? "FINANCIAL");
  await api("PATCH", `${CF}/${voucherId}`, {
    branchIds: original.branchIds ?? [],
    invoiceStatus: original.invoiceStatus ?? null,
    cashflowPurpose: original.cashflowPurpose,
  });
  await syncPosting().catch(() => {});
}

const restored = (await api("GET", `${CF}/${voucherId}`)).data;
const bookNow = ((await api("GET", `${CF}/cash-books`)).data ?? []).find(
  (b) => b.id === book.id,
);
check(
  "Z dữ liệu trả lại như cũ",
  (restored.invoiceStatus ?? null) === (original.invoiceStatus ?? null) &&
    (restored.branchIds ?? []).length === (original.branchIds ?? []).length &&
    bookNow?.bookType === (book.bookType ?? "FINANCIAL"),
);

writeGuideMd(DIR, MD_FILE, { ...DOC, meta: metaOf(guide, code), guide });

const failed = results.filter((r) => !r.pass);
console.log(
  failed.length
    ? `\nFAIL ${failed.length}/${results.length}`
    : `\nPASS ${results.length}/${results.length}`,
);
process.exitCode = failed.length ? 1 : 0;
