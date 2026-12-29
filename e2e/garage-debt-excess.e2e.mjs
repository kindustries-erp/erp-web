// E2E thu dư, chi dư, chi vượt phần NCC ở Tổng quan công nợ garage V2 (KINDU-4960), trên API thật, chỉ đọc:
// thẻ khớp API, mở ngăn danh sách, tìm kiếm, tải lại vẫn mở, Quay lại thì đóng, điện thoại không tràn.
// Trả về trang lưu đồ e2e/.artifacts/garage-debt-excess/index.html (nội dung: garage-debt-excess.flows.mjs).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH. DB cần có phiếu chi vượt NCC.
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
import { FLOWS } from "./garage-debt-excess.flows.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "garage-debt-excess",
  title: "Thu dư, chi dư, chi vượt phần NCC",
  web: WEB,
  flows: FLOWS,
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const PAGE = "/cashflow-garage?tab=overview";
const KINDS = [
  ["over-collected", "overCollected", "Thu dư"],
  ["over-paid", "overPaid", "Chi dư"],
  ["supplier-excess", "supplierExcess", "Chi vượt phần NCC"],
];
const KIND = "supplier-excess";
const digits = (text) => Number(text.replace(/\D/g, "") || 0);
const check = (label, ok, detail) => flow.check("A", label, ok, detail);
/** Demo chép từ dữ liệu thật, trang lưu đồ ai trong mạng Tailscale cũng mở được: làm mờ mọi số và tên. */
const mask = async (page) => {
  // Dòng "Phát sinh ..." dưới thẻ tổng không có class riêng
  await page.evaluate(() => {
    for (const el of document.querySelectorAll("main span, main p"))
      if (!el.children.length && /^Phát sinh/.test(el.textContent))
        el.classList.add("debt-e2e-mask");
  });
  await page.addStyleTag({
    content: `[data-testid="debts-overview-tab"] .tabular-nums,
      [data-testid^="debt-excess-"] .tabular-nums, main td, main .tabular-nums, main svg text,
      [data-testid="debt-excess-drawer"] td, [data-testid="debt-excess-drawer"] input,
      .debt-e2e-mask, [role="tab"] span + span { filter: blur(7px) !important; }`,
  });
};

const call = apiCall(await apiLogin());
const dataOf = (r) => r.body?.data ?? r.body;
const overview = dataOf(
  await call("GET", "/api/v2/cashflow-garage/debts/overview"),
);
const excessCases = async (query = "") =>
  dataOf(
    await call(
      "GET",
      `/api/v2/cashflow-garage/debts/overview/excess/${KIND}/cases?pageSize=50${query}`,
    ),
  );

const session = await openBrowser();
const errors = [];
let page;
try {
  page = await newSharpPage(session.browser, session.page);
  page.setDefaultTimeout(30000);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${WEB}${PAGE}`, { waitUntil: "domcontentloaded" });
  const card = page.getByTestId(`debt-excess-${KIND}`);
  await card.locator(".tabular-nums").waitFor();

  for (const [kind, field, label] of KINDS) {
    const box = page.getByTestId(`debt-excess-${kind}`);
    const amount = digits(await box.locator(".tabular-nums").innerText());
    const count = overview.metrics[`${field}Count`];
    check(
      `Thẻ ${label} khớp số tiền và số phiếu của API`,
      amount === Math.round(overview.metrics[field]) &&
        (await box.innerText()).includes(`${count} phiếu`) &&
        (await box.isEnabled()) === count > 0,
      `UI=${amount} API=${overview.metrics[field]}/${count}`,
    );
  }

  await mask(page);
  await card.scrollIntoViewIfNeeded();
  await flow.shot(page, "A", "cards", [
    [null, "Mở Garage, Tiền & công nợ, Thu chi & công nợ, tab Tổng quan"],
    [card, "Bấm thẻ Chi vượt phần NCC"],
  ]);
  await card.click();
  const drawer = page.getByTestId("debt-excess-drawer");
  const rows = drawer.locator("tbody tr");
  await rows.first().locator("td").nth(1).waitFor();
  const all = await excessCases();
  const headTotal = digits(await drawer.locator("dd").first().innerText());
  check(
    "Tổng trong ngăn bằng số trên thẻ",
    headTotal === Math.round(overview.metrics.supplierExcess),
    `ngăn=${headTotal}`,
  );
  check(
    "Phiếu vượt nhiều nhất đứng đầu",
    (await rows.first().innerText()).includes(all.items[0].caseCode),
  );
  check(
    "Link giữ ngăn đang mở",
    page.url().includes(`excess=${KIND}`),
    page.url(),
  );
  // Thu hẹp cửa sổ để chữ trong ảnh đủ lớn
  await page.setViewportSize({ width: 860, height: 800 });
  await rows.first().waitFor();
  await flow.shot(
    page,
    "A",
    "list",
    [[null, "Xem tổng ở đầu ngăn, rồi xem từng phiếu bên dưới"]],
    { show: [drawer.locator("dl"), rows.nth(3)] },
  );

  // Tìm theo số phiếu của dòng cuối trang để chắc là danh sách có đổi
  const target = all.items.at(-1);
  const search = drawer.locator("input").first();
  await search.fill(target.caseCode);
  await drawer.getByText(target.caseCode).first().waitFor();
  const found = await excessCases(
    `&search=${encodeURIComponent(target.caseCode)}`,
  );
  const settled = await page
    .waitForFunction(
      ([want]) =>
        Number(
          document
            .querySelector('[data-testid="debt-excess-drawer"] dd')
            ?.textContent.replace(/\D/g, ""),
        ) === want,
      [Math.round(found.extraData.summary.excessAmount)],
      { timeout: 10000 },
    )
    .then(() => true)
    .catch(() => false);
  check("Tìm theo số phiếu, tổng đổi theo kết quả", settled);
  await flow.shot(page, "A", "search", [[search, "Gõ số phiếu cần tìm"]], {
    show: [drawer.locator("dl"), rows.first()],
  });

  await page.reload({ waitUntil: "domcontentloaded" });
  await drawer.waitFor();
  await rows.first().locator("td").nth(1).waitFor();
  check("Tải lại trang, ngăn vẫn mở", await drawer.isVisible());
  await mask(page);
  const note = drawer.getByText("dòng hoa hồng");
  await flow.shot(
    page,
    "A",
    "kind",
    [
      [null, "So số phải trả với số đã chi, đọc ghi chú về hoa hồng"],
      [null, "Mở phiếu chi của xe đó ở tab Thu chi để kiểm lại"],
    ],
    { show: [note, drawer.locator("dl")] },
  );
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.goto(`${WEB}${PAGE}`, { waitUntil: "domcontentloaded" });
  await card.locator(".tabular-nums").waitFor();
  await card.click();
  await drawer.waitFor();
  await page.goBack();
  await drawer.waitFor({ state: "detached" });
  check(
    "Bấm Quay lại thì ngăn đóng, vẫn ở Tổng quan",
    page.url().includes("tab=overview") && !page.url().includes("excess="),
    page.url(),
  );

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${WEB}${PAGE}&excess=${KIND}`, {
    waitUntil: "domcontentloaded",
  });
  await drawer.waitFor();
  await drawer.getByText(all.items[0].caseCode).first().waitFor();
  const fits = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    );
  check("Điện thoại: mở ngăn từ link, không tràn ngang", await fits());
  await page.goto(`${WEB}${PAGE}`, { waitUntil: "domcontentloaded" });
  await card.locator(".tabular-nums").waitFor();
  check("Điện thoại: ba thẻ xếp dọc, không tràn ngang", await fits());
  check("Trang không báo lỗi JavaScript", !errors.length, errors.join(" | "));
} catch (error) {
  check("Chạy hết kịch bản", false, error?.message ?? error);
  await flow.shotError(page);
} finally {
  await session.browser.close();
}
process.exit(await flow.finish());
