// E2E Báo cáo tài chính (KINDU-5981, KINDU-6784), trên API thật, CHỈ ĐỌC:
// A. Thứ tự và tab mặc định, ghi chú ở nút ⓘ, vị trí bảng, số trên bảng khớp API, B03, B01, TT200, mở TK con,
//    menu và breadcrumb không còn (v2), 1024px không cắt tiêu đề, điện thoại không tràn.
// B. Chế độ kế toán ở hồ sơ công ty, mã số chi nhánh bắt buộc (drawer chỉ mở rồi đóng, không lưu).
// Trả về trang lưu đồ e2e/.artifacts/financial-statements-guide/index.html (nội dung: financial-statements-guide.flows.mjs).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_FS_YEAR, E2E_CHROME_PATH.
// Chạy: bun run e2e:financial-statements-guide
import {
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import { FLOWS } from "./financial-statements-guide.flows.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "financial-statements-guide",
  title: "Xem báo cáo tài chính",
  web: WEB,
  flows: FLOWS,
  dataNote: "Chỉ xem số liệu, không sửa dữ liệu.",
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const YEAR = process.env.E2E_FS_YEAR ?? String(new Date().getFullYear());
const TABS = [
  "Kết quả kinh doanh",
  "Lưu chuyển tiền tệ",
  "Cân đối kế toán",
  "Cân đối phát sinh",
];
/** Trước KINDU-6784 bảng B02 bắt đầu ở 274px (cửa sổ 1440x900); phải cao hơn ít nhất 90px. */
const MAX_TABLE_TOP = 274 - 90;
const PAGE = "/financial-statements-finance";
const check = (label, ok, detail) => flow.check("A", label, ok, detail);
const digits = (text) => {
  const n = Number(text.replace(/[^\d,]/g, "").replace(",", ".") || 0);
  return text.includes("(") || text.trim().startsWith("-") ? -n : n;
};
const call = apiCall(await apiLogin(EMAIL));
const report = async (form) => {
  const q = `book=FINANCIAL&includePending=true&year=${YEAR}`;
  const r = await call("GET", `/api/v2${PAGE}/${form}?${q}`);
  return r.body?.data ?? r.body;
};

const session = await openBrowser({ email: EMAIL });
const page = await newSharpPage(session.browser, session.page);
page.setDefaultTimeout(15000);
const go = (path) =>
  page.goto(`${WEB}${path}`, { waitUntil: "domcontentloaded" });
const tab = (name) => page.getByRole("tab", { name, exact: true });
const shown = (loc) => loc.locator("visible=true").first();
const field = (label) => shown(page.getByLabel(label, { exact: true }));
const pendingSwitch = () => shown(page.getByRole("switch"));
const tableTop = async () => {
  const box = await shown(page.locator("table")).boundingBox();
  return Math.round(box?.y ?? 9999);
};
const fits = () =>
  page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth + 1,
  );
const mask = () =>
  page.addStyleTag({
    content: `td:nth-child(n+3){filter:blur(7px)!important}
      tr:has([data-testid^="tb-row-"])>td:nth-child(-n+4){filter:none!important}`,
  });
/** Mọi ô số của báo cáo trên màn hình so với API: từng tháng và cột cả năm. */
const compareReport = async (form, label) => {
  const { rows } = await report(form);
  const wrong = [];
  for (const row of rows) {
    const line = shown(page.getByTestId(`statement-row-${row.code}`));
    if (!(await line.count())) {
      // Dòng phụ bằng 0 thì trang được phép ẩn
      if (row.total || row.months.some(Boolean)) wrong.push(`${row.code}: ẩn`);
      continue;
    }
    const cells = (await line.locator("td").allInnerTexts()).slice(-13);
    [...row.months, row.total].forEach((value, i) => {
      if (Math.abs(digits(cells[i]) - value) > 1)
        wrong.push(`${row.code}[${i}] ${cells[i]} / ${value}`);
    });
  }
  check(
    label,
    rows.length > 0 && wrong.length === 0,
    wrong.slice(0, 3).join("; ") || `${rows.length} dòng`,
  );
};

try {
  // ── A. Xem báo cáo ──
  await go(PAGE);
  await page.getByTestId("statement-row-01").waitFor();
  // Tab trên thanh đầu trang (tên trang) cũng có role tab, bỏ ra
  const tabs = (await page.getByRole("tab").allInnerTexts())
    .map((x) => x.trim())
    .filter((x) => x !== "Báo cáo tài chính");
  check("A1 bốn tab đúng thứ tự", tabs.join() === TABS.join(), tabs.join(", "));
  check(
    "A2 mở trang vào Kết quả kinh doanh",
    (await tab(TABS[0]).getAttribute("aria-selected")) === "true",
  );
  const body = await page.locator("body").innerText();
  check(
    "A4 menu, breadcrumb, tab không còn chữ (v2)",
    !/\(v2\)/i.test(body) && body.includes("Báo cáo tài chính"),
  );
  await mask();
  await flow.shot(page, "A", "open", [
    [field("Năm"), "Chọn năm"],
    [field("Sổ"), "Chọn sổ"],
    [pendingSwitch(), "Bật Gồm chờ duyệt nếu muốn xem trước"],
  ]);
  await pendingSwitch().click();
  await page.waitForTimeout(1200);
  await compareReport(
    "b02",
    "A5 số trên Kết quả kinh doanh khớp hệ thống tính",
  );

  const top = await tableTop();
  check(
    "A3 bảng bắt đầu cao hơn trước ít nhất 90px",
    top <= MAX_TABLE_TOP,
    `${top}px`,
  );

  const noteText = page.getByText(/Số liệu lấy từ bút toán/);
  const hiddenBefore = !(await shown(noteText).count());
  const info = shown(page.getByTestId("statement-notes"));
  await flow.shot(page, "A", "notes", [[info, "Rê chuột vào nút ⓘ"]], {
    minWidth: 700,
  });
  await info.hover();
  await page.getByRole("tooltip").waitFor();
  check(
    "A6 ghi chú chỉ hiện khi hỏi ở nút ⓘ",
    hiddenBefore && (await noteText.count()) > 0,
  );
  await page.mouse.move(1000, 850, { steps: 4 });
  await page.waitForTimeout(500);

  await flow.shot(page, "A", "b03", [[tab(TABS[1]), "Bấm Lưu chuyển tiền tệ"]]);
  await tab(TABS[1]).click();
  await page.getByTestId("b03-row-70").waitFor();
  check(
    "A7 Lưu chuyển tiền tệ không có ô Sổ và công tắc chờ duyệt",
    !(await page.getByRole("switch").locator("visible=true").count()) &&
      !(await page
        .getByLabel("Sổ", { exact: true })
        .locator("visible=true")
        .count()),
  );
  check("A8 bảng B03 cùng độ cao với B02", (await tableTop()) <= MAX_TABLE_TOP);

  await tab(TABS[2]).click();
  await page.getByTestId("statement-row-200").waitFor();
  await page.waitForTimeout(800);
  await compareReport("b01", "A9 số trên Cân đối kế toán khớp hệ thống tính");
  const b01 = await report("b01");
  const diff = b01.rows.find((r) => r.code === "DIFF");
  const off = Boolean(
    diff && (diff.opening || diff.months.some((v) => Math.abs(v) >= 1)),
  );
  check(
    "A10 bảng lệch thì báo đỏ, bảng cân thì hiện nhãn Cân",
    off
      ? (await page.getByRole("alert").locator("visible=true").count()) > 0
      : (await page
          .getByText("Cân", { exact: true })
          .locator("visible=true")
          .count()) > 0,
    off ? "đang lệch" : "đang cân",
  );
  await flow.shot(page, "A", "b01", [
    [tab(TABS[2]), "Bấm Cân đối kế toán"],
    [field("Chế độ"), "Đổi Thông tư nếu muốn xem mẫu khác"],
  ]);
  await field("Chế độ").click();
  await page
    .getByRole("option", { name: "TT200", exact: true })
    .first()
    .click();
  await page.getByTestId("statement-row-270").waitFor();
  check(
    "A11 đổi TT200 ra mẫu B01-DN",
    await shown(page.getByText("B01-DN", { exact: true })).isVisible(),
  );

  await tab(TABS[3]).click();
  await shown(page.getByTestId("tb-row-1111")).waitFor();
  check(
    "A12 Cân đối phát sinh cùng độ cao với B02",
    (await tableTop()) <= MAX_TABLE_TOP,
  );
  const expand = page
    .locator("tr", { has: page.getByTestId("tb-row-1111") })
    .getByRole("button", { name: /Mở rộng dòng/ });
  await flow.shot(page, "A", "trial", [
    [tab(TABS[3]), "Bấm Cân đối phát sinh"],
    [expand, "Bấm mũi tên cạnh tài khoản 1111"],
  ]);
  await expand.click();
  await page.locator('[data-testid^="tb-child-1111"]').first().waitFor();
  await flow.shot(page, "A", "trial", [], {
    show: [page.locator('[data-testid^="tb-child-1111"]').first()],
    minWidth: 700,
    maxWidth: 850,
  });

  await page.setViewportSize({ width: 1024, height: 768 });
  const cut = [];
  for (const name of TABS) {
    await tab(name).click();
    await page.waitForTimeout(500);
    const ok = await shown(
      page.getByRole("heading", { name: "Báo cáo tài chính" }),
    ).evaluate((el) => el.scrollWidth <= el.clientWidth);
    if (!ok || !(await fits())) cut.push(name);
  }
  check(
    "A13 màn 1024px: tiêu đề đủ chữ, không tràn ngang",
    !cut.length,
    cut.join(),
  );

  // ── B. Thiết lập ──
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByText(EMAIL.slice(0, 12)).last().click();
  await page.getByText("Hồ sơ công ty", { exact: true }).first().click();
  const regime = page.getByText("Chế độ kế toán").first();
  await regime.waitFor();
  await page.waitForTimeout(600);
  // Mã số thuế, số điện thoại thật của công ty
  await page.evaluate(() => {
    for (const el of document.querySelectorAll("*"))
      if (!el.children.length && /^\d[\d -]{8,}$/.test(el.textContent.trim()))
        el.style.filter = "blur(7px)";
  });
  await flow.shot(
    page,
    "B",
    "regime",
    [[null, "Bấm tên tài khoản ở góc trái dưới, chọn Hồ sơ công ty"]],
    { show: [regime] },
  );
  flow.check("B", "B1 hồ sơ công ty có Chế độ kế toán", true);
  await page.keyboard.press("Escape");

  await go("/settings-branch");
  await page
    .locator("button:visible", { hasText: /Tạo mới/ })
    .first()
    .click();
  const branchNo = page.getByLabel("Mã số chi nhánh");
  if (!(await branchNo.isVisible().catch(() => false)))
    await page
      .getByRole("menuitem")
      .first()
      .click()
      .catch(() => {});
  await branchNo.waitFor();
  await page.waitForTimeout(500);
  await flow.shot(page, "B", "branch", [[branchNo, "Nhập đúng hai chữ số"]]);
  flow.check(
    "B",
    "B2 để trống mã số chi nhánh thì bị báo thiếu",
    (await branchNo.getAttribute("aria-invalid")) === "true",
  );
  await page.keyboard.press("Escape");

  // ── Điện thoại ──
  await page.setViewportSize({ width: 390, height: 844 });
  const wide = [];
  for (const key of ["b02", "b03", "b01", "trial-balance"]) {
    await go(`${PAGE}?tab=${key}`);
    await field("Năm").waitFor();
    await page.waitForTimeout(1200);
    if (!(await fits())) wide.push(key);
  }
  check("C1 điện thoại: bốn tab không tràn trang", !wide.length, wide.join());
} catch (error) {
  check("Chạy hết kịch bản", false, error?.message ?? error);
  await flow.shotError(page);
} finally {
  await session.browser.close();
}
process.exit(await flow.finish());
