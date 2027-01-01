// E2E khối thông tin nổi bên trái bảng Phiếu dịch vụ (KINDU-7137), không sửa phiếu nào: hiện khi cuộn ngang,
// đứng yên, không đè header và hàng tổng, bấm như bấm dòng, chọn tối đa 3, lưu theo tài khoản, tab OJ riêng.
// Cấu hình bảng của tài khoản thử được trả lại ở cuối. Biển số, tên khách trong ảnh được thay bằng ví dụ.
// Trả về trang lưu đồ e2e/.artifacts/garage-cases-lead-info/index.html.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH.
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
import { FLOWS } from "./garage-cases-lead-info.flows.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "garage-cases-lead-info",
  title: "Thông tin nổi bên trái danh sách phiếu dịch vụ",
  web: WEB,
  flows: FLOWS,
  dataNote: "Chỉ xem phiếu, không sửa dữ liệu.",
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const PREFS = "/api/v2/table-preferences";
const TABLES = ["v2-garage-cases-table", "v2-garage-cases-oj-table"];
const NAMES = ["Nguyễn Văn A", "Trần Thị B", "Công ty TNHH Vận tải Ví Dụ"];
const check = (label, ok, detail) => flow.check("A", label, ok, detail);

const call = apiCall(await apiLogin(EMAIL));
const prefs = async () => {
  const r = await call("GET", PREFS);
  if (r.status !== 200) throw new Error(`${PREFS}: ${r.status}`);
  return (r.body?.data ?? r.body).items ?? [];
};
const viewsOf = (items, id) => items.find((x) => x.tableId === id)?.views;
const setViews = (id, views) =>
  call("PATCH", `${PREFS}/${encodeURIComponent(id)}`, { views });
const before = await prefs();
for (const id of TABLES) await setViews(id, { customViews: [] });

const session = await openBrowser({ email: EMAIL });
const errors = [];
let page;
const scroller = () => page.locator("main [data-lead-visible]").first();
const leads = () => page.getByTestId("row-lead-info");
const shown = () => page.locator('[data-testid="row-lead-info"]:visible');
const scrollTo = async (x) => {
  await scroller().evaluate((el, left) => (el.scrollLeft = left), x);
  await page.waitForTimeout(250);
};
/** Vị trí khối của dòng đầu so với khung cuộn */
const place = () =>
  scroller().evaluate((el) => {
    const pill = el.querySelector('[data-testid="row-lead-info"]').lastChild;
    const [a, b] = [pill.getBoundingClientRect(), el.getBoundingClientRect()];
    return `${Math.round(a.left - b.left)}/${Math.round(a.width)}`;
  });
const openTab = async (tab) => {
  await page.goto(`${WEB}/cases-garage?tab=${tab}`, {
    waitUntil: "domcontentloaded",
  });
  // Bỏ lọc Kỳ (mặc định tháng này) để bảng có nhiều dòng
  const period = page.getByTestId("pinned-filter-periodDate");
  await period.waitFor();
  const remove = period.getByRole("button", { name: /^Gỡ bộ lọc/ });
  if (await remove.count()) await remove.click();
  await page.locator("main tbody tr").nth(8).waitFor();
  await page.addStyleTag({
    content: `main tbody td:nth-child(n+10):not(:last-child), main tfoot td { filter: blur(6px) !important; }`,
  });
};
try {
  page = await newSharpPage(session.browser, session.page);
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/api/v2/cases-garage?*", async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    (body.data ?? body).items?.forEach((item, i) => {
      item.licensePlate = `51A-${100 + i}.${10 + (i % 80)}`;
      item.customerName = NAMES[i % NAMES.length];
    });
    await route.fulfill({ response, json: body });
  });
  await openTab("cases");

  const rowCount = await leads().count();
  check("Chưa cuộn thì khối ẩn", rowCount > 8 && (await shown().count()) === 0);
  await scrollTo(1400);
  check(
    "Cuộn sang cột tiền thì khối hiện ở mọi dòng",
    (await shown().count()) === rowCount,
    `${rowCount} dòng`,
  );
  const first = (await leads().first().innerText()).replace(/\s+/g, " ");
  check(
    "Mặc định có Số chứng từ, Biển số, Khách hàng",
    first.includes("51A-100.10") && first.includes(NAMES[0]),
    first,
  );
  const places = new Set();
  for (const x of [600, 900, 1250, 1400, 1700]) {
    await scrollTo(x);
    places.add(await place());
  }
  check(
    "Khối đứng yên và rộng đều khi cuộn ngang",
    places.size === 1,
    [...places].join(" | "),
  );
  await scrollTo(1400);
  const tags = await scroller().evaluate((el) => {
    el.scrollTop = 17;
    const box = el.getBoundingClientRect();
    const at = (y) =>
      document.elementFromPoint(box.left + 40, y)?.closest("thead,tbody,tfoot")
        ?.tagName;
    const foot = el.querySelector("tfoot td").getBoundingClientRect();
    return [at(box.top + 16), at(foot.top + 6), at(foot.top + 20)].join();
  });
  check(
    "Khối nằm dưới tiêu đề và hàng tổng",
    tags === "THEAD,TFOOT,TFOOT",
    tags,
  );
  await scroller().evaluate((el) => (el.scrollTop = 0));
  const pill = (i) => leads().nth(i).locator("> div").last();
  await flow.shot(page, "A", "scroll", [
    [pill(1), "Cuộn ngang, khối hiện ở mép trái"],
  ]);
  for (const mode of ["dark", "light"]) {
    await page.evaluate((m) => {
      const list = document.documentElement.classList;
      const other = m === "dark" ? "light" : "dark";
      list.toggle("dark", m === "dark");
      for (const name of [...list])
        if (name.startsWith("theme-") && name.endsWith(`-${other}`))
          list.replace(name, name.replace(other, m));
    }, mode);
    await page.locator("main tbody tr").nth(3).hover();
    await page.waitForTimeout(250);
    await page.screenshot({
      path: `${SHOTS}garage-cases-lead-info-${mode}.png`,
    });
  }

  const colors = await scroller().evaluate((el) => {
    const color = (node) => node && getComputedStyle(node).color;
    return [...el.querySelectorAll("tbody tr")].map((tr) => {
      const code = tr.querySelector('[data-testid="row-lead-info"] span');
      const cell = [...tr.querySelectorAll("td:nth-child(4) *")].find(
        (n) => !n.children.length && n.textContent === code.textContent,
      );
      return [color(code), color(cell)];
    });
  });
  check(
    "Màu số chứng từ trong khối giống cột gốc",
    colors.every(([a, b]) => a === b),
    `${new Set(colors.map(([a]) => a)).size} màu`,
  );

  await pill(2).click({ button: "right" });
  const menu = page.getByText("Chỉnh sửa", { exact: false }).last();
  check("Chuột phải vào khối ra menu thao tác", await menu.isVisible());
  await page.keyboard.press("Escape");

  // Đổi thông tin trong Cài đặt bảng
  const settings = page
    .getByRole("button", { name: /^Bộ lọc/ })
    .locator("visible=true")
    .first();
  await flow.shot(page, "A", "open", [[settings, "Bấm nút Bộ lọc"]]);
  await settings.click();
  const drawer = page.getByRole("dialog");
  const viewsTab = drawer.getByRole("tab", { name: /Chế độ xem/ });
  await viewsTab.click();
  const section = drawer.getByTestId("lead-info-section");
  await section.scrollIntoViewIfNeeded();
  const box = (name) => section.getByRole("checkbox", { name, exact: true });
  const disabled = () => section.getByRole("checkbox", { disabled: true });
  const count = drawer.getByTestId("lead-info-count");
  check(
    "Đủ 3/3 thì 6 ô còn lại bị khóa",
    (await count.innerText()) === "3/3" && (await disabled().count()) === 6,
    await count.innerText(),
  );
  await box("Khách hàng").click();
  const patched = page.waitForResponse(
    (r) =>
      r.request().method() === "PATCH" &&
      r.url().includes(TABLES[0]) &&
      (r.request().postData() ?? "").includes("statusName"),
  );
  await box("Trạng thái").click();
  const patch = await patched;
  check("Chọn xong lưu lên máy chủ", patch.ok(), `HTTP ${patch.status()}`);
  await flow.shot(page, "A", "pick", [
    [viewsTab, "Chọn tab Chế độ xem"],
    [box("Khách hàng"), "Bỏ chọn Khách hàng"],
    [box("Trạng thái"), "Chọn Trạng thái"],
  ]);
  const picked = "caseCode,licensePlate,statusName";
  check(
    "Máy chủ giữ đúng lựa chọn",
    viewsOf(await prefs(), TABLES[0])?.leadInfoKeys?.join() === picked,
  );

  await openTab("cases");
  await scrollTo(1400);
  const again = await leads().first().innerText();
  check(
    "Tải lại trang vẫn giữ lựa chọn",
    !again.includes(NAMES[0]) && again.includes("51A-100.10"),
    again.replace(/\s+/g, " "),
  );
  const other = await openBrowser({ email: EMAIL });
  try {
    await other.page.goto(`${WEB}/cases-garage?tab=cases`, {
      waitUntil: "domcontentloaded",
    });
    await other.page.waitForFunction(
      (id) =>
        JSON.parse(localStorage.getItem("v2_table_preferences") ?? "{}").state
          ?.tables?.[id]?.views?.leadInfoKeys,
      TABLES[0],
    );
    const settingsThere = other.page
      .getByRole("button", { name: /^Bộ lọc/ })
      .locator("visible=true")
      .first();
    await settingsThere.click();
    const there = other.page.getByRole("dialog");
    await there.getByRole("tab", { name: /Chế độ xem/ }).click();
    const list = there.getByTestId("lead-info-section");
    const on = (name) =>
      list.getByRole("checkbox", { name, exact: true }).isChecked();
    check(
      "Đăng nhập trình duyệt khác vẫn có lựa chọn đã lưu",
      (await on("Trạng thái")) && !(await on("Khách hàng")),
    );
  } finally {
    await other.browser.close();
  }
  await flow.shot(page, "A", "use", [[pill(1), "Bấm vào khối"]]);
  await pill(1).click();
  await page.getByRole("dialog").first().waitFor();
  check("Bấm vào khối mở chi tiết phiếu", true);

  await openTab("oj");
  await scrollTo(1400);
  check(
    "Tab OJ lưu riêng, vẫn theo mặc định",
    (await leads().first().innerText()).includes(NAMES[0]),
  );

  await openTab("cases");
  await settings.click();
  await viewsTab.click();
  for (const name of ["Số chứng từ", "Biển số xe", "Trạng thái"])
    await box(name).click();
  check("Bỏ hết thì tắt khối", (await leads().count()) === 0);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${WEB}/cases-garage?tab=oj`, {
    waitUntil: "domcontentloaded",
  });
  await page.waitForTimeout(2500);
  check("Điện thoại không có khối nổi", (await leads().count()) === 0);
  check("Không có lỗi JavaScript", errors.length === 0, errors.join(" | "));
} catch (error) {
  check("Chạy hết kịch bản", false, error?.message);
  await flow.shotError(page);
} finally {
  await session.browser.close();
  for (const id of TABLES)
    await setViews(id, viewsOf(before, id) ?? { customViews: [] });
}
const restored = await prefs();
check(
  "Trả lại cấu hình bảng của tài khoản thử",
  TABLES.every(
    (id) =>
      JSON.stringify(viewsOf(restored, id)?.leadInfoKeys) ===
      JSON.stringify(viewsOf(before, id)?.leadInfoKeys),
  ),
);
process.exit(await flow.finish());
