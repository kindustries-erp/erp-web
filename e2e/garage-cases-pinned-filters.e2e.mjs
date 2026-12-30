// E2E danh sách Phiếu dịch vụ garage (KINDU-6578), trên API thật, không sửa phiếu nào:
// ghim bộ lọc ra ngoài (lưu theo người dùng), Kỳ theo ngày kết thúc, thứ tự trạng thái, dòng tổng bỏ
// phiếu hủy, tab OJ, điện thoại. Cấu hình bảng của tài khoản thử được trả lại ở cuối.
// Trả về trang lưu đồ e2e/.artifacts/garage-cases-pinned-filters/index.html.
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
import { FLOWS } from "./garage-cases-pinned-filters.flows.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "garage-cases-pinned-filters",
  title: "Ghim bộ lọc danh sách phiếu dịch vụ",
  web: WEB,
  flows: FLOWS,
  dataNote: "Chỉ xem phiếu, không sửa dữ liệu.",
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CASES = "/api/v2/cases-garage";
const PREFS = "/api/v2/table-preferences";
const TABLES = ["v2-garage-cases-table", "v2-garage-cases-oj-table"];
const MODEL = "vehicleModelName";
const check = (label, ok, detail) => flow.check("A", label, ok, detail);
const near = (a, b) => Math.abs(a - b) < 1;

const vnDay = (iso) =>
  new Date(new Date(iso).getTime() + 7 * 3600e3).toISOString().slice(0, 10);
const pad = (n) => String(n).padStart(2, "0");
const monthOf = (offset) => {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const mm = pad(first.getMonth() + 1);
  const key = `${first.getFullYear()}-${mm}`;
  return {
    key,
    from: `${key}-01`,
    to: `${key}-${last}`,
    label: `Tháng ${mm}/${first.getFullYear()}`,
  };
};
const [NOW, LAST] = [monthOf(0), monthOf(-1)];
const received = (c) => c.receivedAt ?? c.issuedAt;
const periodOf = (c) =>
  c.status === "COMPLETED" ? (c.completedAt ?? received(c)) : received(c);
const RANK = {
  QUOTED: 1,
  INTAKE: 2,
  IN_PROGRESS: 2,
  COMPLETED: 3,
  CANCELLED: 4,
};

const call = apiCall(await apiLogin(EMAIL));
const get = async (path) => {
  const r = await call("GET", path);
  if (r.status !== 200) throw new Error(`${path}: ${r.status}`);
  return r.body?.data ?? r.body;
};
/** Mọi phiếu Garage của điều kiện, đi hết các trang. */
const list = async (params) => {
  const items = [];
  let first;
  for (let page = 1; ; page++) {
    const q = new URLSearchParams({
      caseSource: "REGULAR",
      pageSize: "200",
      page: String(page),
      ...params,
    });
    const body = await get(`${CASES}?${q}`);
    first ??= body;
    items.push(...body.items);
    if (body.items.length < 200) return { items, summaries: first.summaries };
  }
};
const inPeriod = (month) =>
  JSON.stringify({ periodDate: { from: month.from, to: month.to } });

const [everything, current, cancelled, byColumn] = await Promise.all([
  list({ summary_keys: "totalAmountWithTax,revenue,cost,profit" }),
  list({ date_ranges: inPeriod(NOW), summary_keys: "totalAmountWithTax" }),
  list({
    column_filters: '{"statusName":["Phiếu hủy"]}',
    summary_keys: "totalAmountWithTax",
  }),
  list({ date_ranges: inPeriod(NOW), sort: "caseCode" }),
]);

const expected = everything.items.filter((c) =>
  vnDay(periodOf(c)).startsWith(NOW.key),
);
const ids = (items) =>
  items
    .map((c) => c.id)
    .sort()
    .join();
check(
  "Kỳ tháng này ra đúng phiếu, gồm cả phiếu của ngày đầu tháng",
  ids(expected) === ids(current.items),
  `${current.items.length} phiếu, ngày đầu tháng ${expected.filter((c) => vnDay(periodOf(c)) === NOW.from).length}`,
);
const moved = everything.items.filter(
  (c) =>
    c.status === "COMPLETED" &&
    c.completedAt &&
    vnDay(c.completedAt).slice(0, 7) !== vnDay(received(c)).slice(0, 7),
);
const sample = moved.find((c) => vnDay(c.completedAt).startsWith(NOW.key));
if (sample) {
  const day = vnDay(received(sample));
  const before = await list({
    date_ranges: JSON.stringify({
      periodDate: { from: day, to: day },
    }),
  });
  check(
    "Phiếu tiếp nhận tháng trước, kết thúc tháng này chỉ nằm ở tháng này",
    current.items.some((c) => c.id === sample.id) &&
      !before.items.some((c) => c.id === sample.id),
    `${sample.caseCode}: ${day} sang ${vnDay(sample.completedAt)}, có ${moved.length} phiếu như vậy`,
  );
}
const sorted = everything.items.every((c, i, all) => {
  const p = all[i - 1];
  if (!p) return true;
  const diff = RANK[c.status] - RANK[p.status];
  return (
    diff > 0 || (diff === 0 && new Date(received(p)) >= new Date(received(c)))
  );
});
check(
  "Thứ tự Báo giá, Đang làm, Kết thúc, Hủy trên mọi trang; trong nhóm mới tiếp nhận trước",
  sorted && everything.items.at(-1).status === "CANCELLED",
  `${everything.items.length} phiếu`,
);
check(
  "Bấm sắp xếp cột thì theo cột",
  byColumn.items.map((c) => c.caseCode).join() !==
    current.items.map((c) => c.caseCode).join() &&
    ids(byColumn.items) === ids(current.items),
);
const amount = (items) =>
  items.reduce((s, c) => s + Number(c.totalAmountWithTax ?? 0), 0);
const counted = everything.items.filter((c) => c.status !== "CANCELLED");
check(
  "Dòng tổng bằng tổng các phiếu không hủy",
  near(everything.summaries.totalAmountWithTax.total, amount(counted)),
  `bỏ ${everything.items.length - counted.length} phiếu hủy`,
);
check(
  "Chỉ lọc phiếu hủy thì dòng tổng bằng 0",
  cancelled.items.length > 0 &&
    Number(cancelled.summaries.totalAmountWithTax.total) === 0,
);

// Đưa cấu hình bảng của tài khoản thử về "chưa ghim lần nào", trả lại ở cuối
const prefs = async (id) =>
  (await get(PREFS)).items?.find((x) => x.tableId === id);
const saved = await Promise.all(TABLES.map(prefs));
const setViews = (id, views) =>
  call("PATCH", `${PREFS}/${encodeURIComponent(id)}`, { views });
for (const id of TABLES) await setViews(id, { customViews: [] });

const session = await openBrowser({ email: EMAIL });
const errors = [];
let page;
const waitList = (accept) =>
  page.waitForResponse(
    (r) => {
      const u = new URL(r.url());
      return (
        r.request().method() === "GET" &&
        u.pathname === CASES &&
        accept(u.searchParams)
      );
    },
    { timeout: 45000 },
  );
const pinned = (key) => page.getByTestId(`pinned-filter-${key}`);
const pinnedKeys = () =>
  page
    .locator('[data-testid^="pinned-filter-"]:visible')
    .evaluateAll((els) =>
      els.map((e) => e.dataset.testid.replace("pinned-filter-", "")).join(),
    );
const mask = (target) =>
  target.addStyleTag({
    content: `main tbody td:nth-child(n+6), main tfoot td, main li
      { filter: blur(7px) !important; }`,
  });
const period = (month) => (q) =>
  (q.get("date_ranges") ?? "").includes(month.from);
try {
  page = await newSharpPage(session.browser, session.page);
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => errors.push(e.message));
  const opened = waitList(period(NOW));
  await page.goto(`${WEB}/cases-garage?tab=cases`, {
    waitUntil: "domcontentloaded",
  });
  await opened;
  await page.locator("main tbody tr").nth(2).waitFor();
  await mask(page);
  check(
    "Lần đầu ghim sẵn Kỳ (tháng này) và Trạng thái",
    (await pinnedKeys()) === "periodDate,statusName" &&
      (await pinned("periodDate").innerText()).includes(NOW.label) &&
      (await pinned("statusName").getAttribute("data-active")) === "false",
    await pinnedKeys(),
  );

  const [sourceBox, pinBox] = await Promise.all([
    page
      .locator("main")
      .getByText("OJ", { exact: true })
      .locator("visible=true")
      .first()
      .boundingBox(),
    pinned("periodDate").boundingBox(),
  ]);
  check(
    "Bộ lọc ghim nằm cùng hàng, bên phải nút Garage/OJ",
    pinBox.x > sourceBox.x &&
      pinBox.y < sourceBox.y + sourceBox.height &&
      sourceBox.y < pinBox.y + pinBox.height,
  );

  const settings = page
    .getByRole("button", { name: /^Bộ lọc/ })
    .locator("visible=true")
    .first();
  await flow.shot(page, "A", "open", [[settings, "Bấm nút Bộ lọc"]], {
    show: [pinned("periodDate"), pinned("statusName")],
  });
  await settings.click();
  const drawer = page.getByRole("dialog", { name: /^Bộ lọc/ });
  await drawer.getByLabel("Tìm cột cần lọc...").fill("Dòng xe");
  const pinButton = drawer.getByRole("button", {
    name: "Ghim ra ngoài danh sách: Dòng xe",
  });
  await flow.shot(page, "A", "pin", [
    [drawer.getByLabel("Tìm cột cần lọc..."), "Gõ tên bộ lọc cần tìm"],
    [pinButton, "Bấm nút ghim trên dòng bộ lọc"],
  ]);
  const savedPin = page.waitForResponse(
    (r) => r.request().method() === "PATCH" && r.url().includes(TABLES[0]),
  );
  await pinButton.click();
  const patch = await savedPin;
  check("Bấm ghim thì lưu lên máy chủ", patch.ok(), `HTTP ${patch.status()}`);
  await page.keyboard.press("Escape");
  await drawer.waitFor({ state: "hidden" });
  check(
    "Bộ lọc vừa ghim hiện ngay cạnh nút Garage/OJ",
    (await pinnedKeys()) === `periodDate,statusName,${MODEL}`,
  );

  // Lọc bằng bộ lọc vừa ghim
  const model = [...current.items]
    .map((c) => c.vehicleModelName)
    .find((name) => name?.trim());
  const pop = page.locator("[data-radix-popper-content-wrapper]");
  await pinned(MODEL).getByRole("button").first().click();
  await pop.getByLabel("Tìm kiếm...").fill(model);
  const option = pop.getByText(model, { exact: true }).first();
  await option.waitFor();
  await flow.shot(page, "A", "use", [
    [pinned(MODEL), "Bấm bộ lọc Dòng xe"],
    [option, "Chọn dòng xe"],
    [pop.getByRole("button", { name: "Áp dụng" }), "Bấm Áp dụng"],
  ]);
  await option.click();
  const filtered = waitList((q) =>
    `${q.get("column_filters")}${q.get("column_search")}`.includes(model),
  );
  await pop.getByRole("button", { name: "Áp dụng" }).click();
  const rows = await (await filtered).json();
  const got = (rows.data ?? rows).items;
  check(
    "Chọn trong bộ lọc ghim thì danh sách lọc đúng dòng xe",
    got.length > 0 && got.every((c) => c.vehicleModelName === model),
    `${got.length} phiếu`,
  );
  const removed = waitList(
    (q) =>
      !`${q.get("column_filters")}${q.get("column_search")}`.includes(model),
  ).catch(() => null);
  await pinned(MODEL)
    .getByRole("button", { name: "Gỡ bộ lọc: Dòng xe" })
    .click();
  await pinned(MODEL).getByText("Tất cả").waitFor();
  check(
    "Bấm x gỡ riêng điều kiện đó, Kỳ vẫn giữ",
    (await pinned("periodDate").innerText()).includes(NOW.label),
  );
  void removed;

  await pinned("periodDate").getByRole("button").first().click();
  const [lastYear, lastMonth] = LAST.key.split("-").map(Number);
  const monthButton = pop.getByRole("button", {
    name: `Tháng ${lastMonth}`,
    exact: true,
  });
  check(
    "Popup Kỳ chỉ chọn tháng và năm, không còn ô từ ngày đến ngày",
    (await pop.getByText("Từ ngày").count()) === 0 &&
      (await pop.getByText("Hôm nay").count()) === 0 &&
      (await pop.getByRole("button", { name: /^Tháng \d+$/ }).count()) === 12,
  );
  if (lastYear !== Number(NOW.key.slice(0, 4)))
    await pop.getByRole("button", { name: "Năm trước" }).click();
  await flow.shot(page, "A", "month", [
    [pinned("periodDate"), "Bấm bộ lọc Kỳ"],
    [monthButton, "Chọn tháng cần xem"],
  ]);
  const previous = waitList(period(LAST));
  await monthButton.click();
  await previous;
  await pop.waitFor({ state: "hidden" });
  check(
    "Đổi Kỳ sang tháng trước",
    (await pinned("periodDate").innerText()).includes(LAST.label),
    LAST.label,
  );

  await page.evaluate(() => localStorage.removeItem("v2_table_preferences"));
  await page.goto(`${WEB}/cases-garage?tab=cases`, {
    waitUntil: "domcontentloaded",
  });
  const kept = await get(PREFS);
  check(
    "Máy chủ giữ đúng danh sách ghim của tài khoản",
    kept.items
      .find((x) => x.tableId === TABLES[0])
      ?.views?.pinnedFilters?.join() === `periodDate,statusName,${MODEL}`,
  );

  await page.goto(`${WEB}/cases-garage?tab=oj`, {
    waitUntil: "domcontentloaded",
  });
  await pinned("periodDate").waitFor();
  check(
    "Tab OJ có hàng ghim riêng, không lọc sẵn theo tháng",
    (await pinnedKeys()) === "periodDate,statusName" &&
      (await pinned("periodDate").getAttribute("data-active")) === "false",
    await pinnedKeys(),
  );

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${WEB}/cases-garage?tab=cases`, {
    waitUntil: "domcontentloaded",
  });
  await pinned("periodDate").waitFor();
  await mask(page);
  await page.waitForTimeout(800);
  await page.screenshot({
    path: `${SHOTS}garage-cases-pinned-filters-390.png`,
  });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  await pinned("periodDate").getByRole("button").first().click();
  check(
    "Điện thoại: hàng ghim dùng được, trang không tràn ngang",
    overflow <= 0 &&
      (await pop.getByText("Tháng trước", { exact: true }).isVisible()),
    `tràn ${Math.max(overflow, 0)}px`,
  );
  check("Không có lỗi JavaScript", errors.length === 0, errors.join(" | "));
} catch (error) {
  check("Chạy hết kịch bản", false, error?.message);
  await flow.shotError(page);
} finally {
  await session.browser.close();
  for (const [i, id] of TABLES.entries())
    await setViews(id, saved[i]?.views ?? { customViews: [] });
}
process.exit(await flow.finish());
