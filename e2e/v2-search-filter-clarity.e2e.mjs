// E2E tìm kiếm và bộ lọc cột của bảng V2 (KINDU-6905), trên API thật, không sửa phiếu nào:
// popup lọc theo từ khóa, chip từ khóa, thông báo 0 dòng gỡ từng điều kiện, Bỏ lọc Kỳ, tab OJ,
// một bảng ngoài garage, điện thoại. Cấu hình bảng của tài khoản thử được trả lại ở cuối.
// Trả về trang lưu đồ e2e/.artifacts/v2-search-filter-clarity/index.html.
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
import { FLOWS } from "./v2-search-filter-clarity.flows.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "v2-search-filter-clarity",
  title: "Tìm kiếm và bộ lọc cột",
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
const check = (label, ok, detail) => flow.check("A", label, ok, detail);

const pad = (n) => String(n).padStart(2, "0");
const monthOf = (offset) => {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const key = `${first.getFullYear()}-${pad(first.getMonth() + 1)}`;
  return { from: `${key}-01`, to: `${key}-${last}` };
};
const [NOW, LAST] = [monthOf(0), monthOf(-1)];
const inPeriod = (month) => JSON.stringify({ periodDate: month });

const call = apiCall(await apiLogin(EMAIL));
const get = async (path) => {
  const r = await call("GET", path);
  if (r.status !== 200) throw new Error(`${path}: ${r.status}`);
  return r.body?.data ?? r.body;
};
const list = async (params) =>
  (
    await get(
      `${CASES}?${new URLSearchParams({ caseSource: "REGULAR", pageSize: "200", ...params })}`,
    )
  ).items;
const options = async (params) =>
  (
    await get(
      `${CASES}/column-options?${new URLSearchParams({ column: "statusName", caseSource: "REGULAR", pageSize: "200", ...params })}`,
    )
  ).items.map((o) => o.value);
const same = (a, b) => [...a].sort().join() === [...b].sort().join();

const [current, previous] = await Promise.all([
  list({ date_ranges: inPeriod(NOW) }),
  list({ date_ranges: inPeriod(LAST) }),
]);
/** Phiếu có biển số mà tìm trong tháng này ra đúng `rows` dòng. */
const pick = async (items, rows) => {
  for (const c of items.filter((x) => x.licensePlate?.trim())) {
    const found = await list({
      search: c.licensePlate,
      date_ranges: inPeriod(NOW),
    });
    if (found.length === rows) return c;
  }
  throw new Error(`Không có biển số nào ra đúng ${rows} phiếu trong tháng này`);
};
const [target, old] = await Promise.all([
  pick(
    current.filter((c) => c.status === "COMPLETED"),
    1,
  ),
  pick(previous, 0),
]);
const [allStatuses, foundStatuses] = await Promise.all([
  options({}),
  options({ tableSearch: target.licensePlate }),
]);
const everFound = await list({ search: target.licensePlate });
check(
  "API gợi ý trạng thái theo từ khóa: đúng bằng trạng thái của các phiếu tìm được",
  same(foundStatuses, new Set(everFound.map((c) => c.statusName))) &&
    allStatuses.length > foundStatuses.length,
  `${foundStatuses.length} trên ${allStatuses.length} trạng thái`,
);
const other = [...new Set(current.map((c) => c.statusName))].find(
  (s) => !everFound.some((c) => c.statusName === s),
);

const saved = await get(PREFS).then((p) =>
  TABLES.map((id) => p.items?.find((x) => x.tableId === id)),
);
const setViews = (id, views) =>
  call("PATCH", `${PREFS}/${encodeURIComponent(id)}`, { views });
for (const id of TABLES) await setViews(id, { customViews: [] });

const session = await openBrowser({ email: EMAIL });
const errors = [];
let page;
const pinned = (key) => page.getByTestId(`pinned-filter-${key}`);
const chip = () => page.getByTestId("pinned-search");
const notice = () => page.getByTestId("v2-table-empty-notice");
const pop = () => page.locator("[data-radix-popper-content-wrapper]");
const rows = () => page.locator("main tbody tr td:nth-child(3)");
const searchBox = () =>
  page.getByRole("textbox", { name: /^Tìm số chứng từ/ }).first();
const press = (name) => notice().getByRole("button", { name }).click();
const waitRows = (n) =>
  page.waitForFunction(
    (count) =>
      document.querySelectorAll("main tbody tr td:nth-child(3)").length ===
      count,
    n,
  );
const mask = () =>
  page.addStyleTag({
    content: `main tbody td:nth-child(n+4), main tfoot td, main li,
      input[aria-label^="Tìm số chứng từ"], [data-testid="pinned-search"] span span:last-child,
      [data-testid="v2-table-empty-notice"] [title^="Từ khóa"]
      { filter: blur(6px) !important; }`,
  });
const open = async (tab) => {
  await page.goto(`${WEB}/cases-garage?tab=${tab}`, {
    waitUntil: "domcontentloaded",
  });
  await pinned("periodDate").waitFor();
  await mask();
};
const statusLabels = async () => {
  await pop().getByText(target.statusName, { exact: true }).first().waitFor();
  const text = await pop().innerText();
  return allStatuses.filter((s) => text.split("\n").includes(s));
};
const openStatus = () =>
  pinned("statusName").getByRole("button").first().click();

try {
  page = await newSharpPage(session.browser, session.page);
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => errors.push(e.message));

  await open("cases");
  await rows().nth(2).waitFor();
  check("Chưa tìm thì không có chip từ khóa", (await chip().count()) === 0);
  await searchBox().fill(target.licensePlate);
  await waitRows(1);
  check(
    "Gõ từ khóa: ra 1 phiếu, chip từ khóa hiện cạnh Kỳ",
    (await chip().innerText()).includes(target.licensePlate),
  );
  await flow.shot(page, "A", "keyword", [[searchBox(), "Gõ biển số"]], {
    show: [chip(), pinned("periodDate")],
  });

  await openStatus();
  const narrowed = await statusLabels();
  check(
    "Popup Trạng thái chỉ còn trạng thái có trong kết quả tìm",
    same(narrowed, [target.statusName]),
    narrowed.join(", "),
  );
  await flow.shot(page, "A", "popup", [
    [pinned("statusName"), "Bấm bộ lọc Trạng thái"],
    [
      pop().getByText(target.statusName, { exact: true }).first(),
      "Chọn trạng thái",
    ],
  ]);
  await page.keyboard.press("Escape");
  await pop().waitFor({ state: "hidden" });
  await chip().getByRole("button", { name: "Xóa từ khóa" }).click();
  await rows().nth(2).waitFor();
  check(
    "Xóa chip thì ô tìm kiếm trống, Kỳ vẫn giữ",
    (await searchBox().inputValue()) === "" &&
      (await pinned("periodDate").getAttribute("data-active")) === "true",
  );

  // Lọc trước rồi mới tìm: hai điều kiện loại trừ nhau
  await openStatus();
  const full = await statusLabels();
  check(
    "Xóa từ khóa thì popup đủ trạng thái trở lại",
    full.includes(other) && full.length > narrowed.length,
    full.join(", "),
  );
  await pop().getByText(other, { exact: true }).first().click();
  await pop().getByRole("button", { name: "Áp dụng" }).click();
  await pop().waitFor({ state: "hidden" });
  await searchBox().fill(target.licensePlate);
  await notice().waitFor();
  const text = await notice().innerText();
  check(
    "0 dòng: nêu đủ từ khóa, Kỳ và Trạng thái",
    text.includes(target.licensePlate) &&
      text.includes("Kỳ: Tháng") &&
      text.includes(`Trạng thái: ${other}`),
  );
  const [box, main] = await Promise.all([
    notice().boundingBox(),
    page.locator("main").first().boundingBox(),
  ]);
  check(
    "Thông báo nằm gọn trong vùng nhìn thấy của bảng",
    box.x >= main.x - 1 && box.x + box.width <= main.x + main.width + 1,
    `${Math.round(box.x)} đến ${Math.round(box.x + box.width)}`,
  );
  await flow.shot(
    page,
    "A",
    "empty",
    [
      [
        notice().getByRole("button", { name: "Xóa từ khóa", exact: true }),
        "Bấm Xóa từ khóa",
      ],
    ],
    { show: [notice().locator("p"), pinned("periodDate")] },
  );
  await press("Gỡ bộ lọc: Trạng thái");
  await waitRows(1);
  check(
    "Gỡ Trạng thái ngay trong thông báo: phiếu hiện lại, từ khóa còn nguyên",
    (await searchBox().inputValue()) === target.licensePlate,
  );

  // Phiếu của tháng trước
  await searchBox().fill(old.licensePlate);
  await notice().waitFor();
  const dropPeriod = notice().getByRole("button", { name: "Bỏ lọc Kỳ" });
  await flow.shot(page, "A", "period", [[dropPeriod, "Bấm Bỏ lọc Kỳ"]], {
    show: [notice().locator("p"), pinned("periodDate")],
  });
  await dropPeriod.click();
  await notice().waitFor({ state: "hidden" });
  await page
    .locator("main tbody")
    .getByText(old.licensePlate)
    .first()
    .waitFor();
  check(
    "Bỏ lọc Kỳ: ra phiếu tháng trước, từ khóa còn nguyên",
    (await searchBox().inputValue()) === old.licensePlate &&
      (await page.locator("main tbody").innerText()).includes(old.licensePlate),
  );
  await searchBox().fill("");
  await rows().nth(2).waitFor();
  check(
    "Xóa từ khóa xong, Kỳ không tự bật lại",
    (await pinned("periodDate").getAttribute("data-active")) === "false",
  );

  await open("oj");
  const oj = page.waitForRequest(
    (r) =>
      r.url().includes("/column-options") &&
      new URL(r.url()).searchParams.get("tableSearch") === "zzkhongco",
  );
  await searchBox().fill("zzkhongco");
  await notice().waitFor();
  await openStatus();
  const ojParams = new URL((await oj).url()).searchParams;
  check(
    "Tab OJ: popup gửi từ khóa, chỉ có nút Xóa từ khóa",
    ojParams.get("caseSource") === "KGARA_OJ" &&
      (await notice().getByRole("button", { name: /^Bỏ/ }).count()) === 0,
  );
  await page.keyboard.press("Escape");

  await page.goto(`${WEB}/file-attachments`, { waitUntil: "domcontentloaded" });
  const generic = page.locator("main input:visible, header input:visible");
  await generic.first().waitFor();
  await generic.first().fill("zzkhongco");
  await notice().waitFor();
  check(
    "Bảng V2 khác (Tệp đính kèm) cũng nêu từ khóa khi 0 dòng",
    (await notice().innerText()).includes("zzkhongco"),
  );
  await press("Xóa từ khóa");
  await notice().waitFor({ state: "hidden" });
  check(
    "Bấm Xóa từ khóa thì ô tìm kiếm cũng trống",
    (await generic.first().inputValue()) === "",
  );

  await page.setViewportSize({ width: 390, height: 844 });
  await open("cases");
  await page.getByTestId("v2-table-mobile-search-filter-btn").click();
  const sheet = page.getByRole("dialog").last();
  await sheet.getByRole("textbox").first().fill(old.licensePlate);
  await sheet.getByRole("button", { name: "Áp dụng", exact: true }).click();
  await sheet.waitFor({ state: "hidden" });
  await notice().waitFor();
  const sizes = await notice()
    .getByRole("button", { name: /^(Xóa từ khóa|Bỏ)/ })
    .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  check(
    "Điện thoại: thông báo đủ nút cao từ 44px, trang không tràn ngang",
    sizes.length === 2 && sizes.every((h) => h >= 44) && overflow <= 0,
    `${sizes.map(Math.round).join(", ")}px, tràn ${Math.max(overflow, 0)}px`,
  );
  await page.screenshot({ path: `${SHOTS}v2-search-filter-clarity-390.png` });
  await press("Bỏ lọc Kỳ");
  await notice().waitFor({ state: "hidden" });
  check(
    "Điện thoại: Bỏ lọc Kỳ thì ra phiếu, chip từ khóa còn",
    await chip().isVisible(),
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
