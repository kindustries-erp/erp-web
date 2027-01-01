// E2E dashboard Tổng quan Thu chi & công nợ garage (KINDU-6725), trên API thật, chỉ đọc: thẻ và biểu đồ khớp API,
// bấm tháng mở tab Thu chi đã lọc, bảng công nợ theo tháng khớp thẻ tổng, mở ngăn, điện thoại không tràn.
// Trả về trang lưu đồ e2e/.artifacts/garage-overview-dashboard/index.html (nội dung: garage-overview-dashboard.flows.mjs).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH. DB cần có phiếu thu chi trong tháng này.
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
import { FLOWS } from "./garage-overview-dashboard.flows.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "garage-overview-dashboard",
  title: "Tổng quan thu chi và công nợ garage",
  web: WEB,
  flows: FLOWS,
  checker: makeChecker(),
  dataNote: "Kịch bản chỉ đọc, không tạo hay sửa dữ liệu.",
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const PAGE = "/cashflow-garage?tab=overview";
const API = "/api/v2/cashflow-garage";
const SECTIONS = [
  "Thu chi",
  "Biến động 12 tháng",
  "Công nợ",
  "Tuổi nợ và việc cần xử lý",
  "Công nợ theo tháng",
  "Nợ nhiều nhất",
];
const check = (label, ok, detail) => flow.check("A", label, ok, detail);
/** Số tiền đầu tiên trong chữ, giữ dấu âm. */
const money = (text) => {
  const found = /(-|−)?([\d.]+)\s*đ/.exec(text);
  return found
    ? Number(found[2].replace(/\./g, "")) * (found[1] ? -1 : 1)
    : NaN;
};
const same = (a, b) => Math.abs(a - b) < 1;
/** Demo chép từ dữ liệu thật: làm mờ mọi số tiền và tên. */
const mask = (page) =>
  page.addStyleTag({
    content: `[data-testid="garage-cashflow-overview"] .tabular-nums, [data-testid="garage-cashflow-overview"] canvas,
      [data-testid="debts-overview-tab"] canvas, [data-testid="debts-overview-tab"] .tabular-nums:not(button),
      [data-testid="debt-kpi-grid"] [role="progressbar"] + *, [data-testid="debt-month-cards"] span span,
      [data-testid="debt-horizon-grid"] dd, [data-testid="debt-top-list"] ol, main tbody td, main tfoot,
      [role="dialog"] td, [role="dialog"] dd, [role="dialog"] .tabular-nums, .overview-e2e-mask
      { filter: blur(6px) !important; }
      [data-testid="debt-month-table"] tbody td:first-child, [data-testid="debt-month-table"] tbody td:first-child * { filter: none !important; }`,
  });

const call = apiCall(await apiLogin());
const dataOf = (r) => r.body?.data ?? r.body;
const now = new Date();
const pad = (n) => String(n).padStart(2, "0");
const month = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
const from = `${month}-01`;
const to = `${month}-${pad(new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate())}`;
const cash = dataOf(
  await call("GET", `${API}/overview?date_from=${from}&date_to=${to}`),
);
const debts = dataOf(
  await call("GET", `${API}/debts/overview?groupBy=vehicle`),
);
const last = cash.sections.months.at(-1);
const enc = (value) => encodeURIComponent(JSON.stringify(value));
const vouchers = dataOf(
  await call(
    "GET",
    `${API}/vouchers?page=1&pageSize=1&summary_keys=signedAmount&date_ranges=${enc({ transDate: { from, to } })}&column_filters=${enc({ status: ["PAID"] })}`,
  ),
);

const session = await openBrowser();
const errors = [];
let page;
try {
  page = await newSharpPage(session.browser, session.page);
  page.setDefaultTimeout(30000);
  page.on("pageerror", (e) => errors.push(e.message));
  const open = async () => {
    await page.goto(`${WEB}${PAGE}`, { waitUntil: "domcontentloaded" });
    await page.getByTestId("debt-month-table").waitFor({ state: "attached" });
    await page.getByTestId("cashflow-month-chart").locator("canvas").waitFor();
    // Biểu đồ vẽ xong hoạt ảnh rồi mới bấm hoặc chụp
    await page.waitForTimeout(1200);
  };
  const text = (id) => page.getByTestId(id).innerText();
  await open();

  const titles = await page.locator("main h4").allInnerTexts();
  check(
    "Đủ sáu khối, đúng thứ tự",
    SECTIONS.map((s) => s.toUpperCase()).join() ===
      titles.map((s) => s.trim().toUpperCase()).join(),
    titles.join(" | "),
  );
  for (const [key, label] of [
    ["receiptPaid", "Tiền vào"],
    ["paymentPaid", "Tiền ra"],
    ["netPaid", "Dòng tiền ròng"],
    ["receiptExpected", "Dự thu"],
    ["paymentExpected", "Dự chi"],
  ]) {
    const shown = money(await text(`cashflow-kpi-${key}`));
    check(
      `Thẻ ${label} khớp API`,
      same(shown, Math.round(cash.metrics[key])),
      shown,
    );
  }
  check(
    "Có 12 tháng, cột tháng này bằng thẻ Tiền vào, Tiền ra",
    cash.sections.months.length === 12 &&
      last.month === month &&
      same(last.cashIn, cash.metrics.receiptPaid) &&
      same(last.cashOut, cash.metrics.paymentPaid),
    JSON.stringify(last),
  );
  check(
    "Thẻ có dòng so sánh với kỳ trước",
    /so với \d\d\/\d\d–\d\d\/\d\d|Kỳ trước chưa có số/.test(
      await text("cashflow-kpi-receiptPaid"),
    ),
  );

  const { summary, months } = debts.sections;
  const footer = (
    await page
      .getByTestId("debt-month-table")
      .locator("tfoot td")
      .allInnerTexts()
  ).map(money);
  check(
    "Dòng tổng công nợ theo tháng: phát sinh và phần còn lại theo bên khớp thẻ Công nợ",
    // Mỗi ô làm tròn riêng nên tổng các bên lệch thẻ tối đa vài đồng
    footer.length === 9 &&
      [
        [footer[2], summary.totalReceivable],
        [footer[3] + footer[4], summary.remainingReceivable],
        [footer[5], summary.totalPayable],
        [footer[6] + footer[7] + footer[8], summary.remainingPayable],
      ].every(([shown, value]) => Math.abs(shown - value) < 4) &&
      (await text("debt-kpi-grid")).includes(
        `${Math.round(summary.remainingReceivable).toLocaleString("vi-VN")} đ`,
      ),
    footer.join(" "),
  );
  check(
    "Mỗi tháng: các bên cộng lại bằng phần còn phải thu, còn phải trả",
    months.every(({ receivable: r, payable: p }) => {
      const { customer, insurer } = r.remainingBy;
      const { parts, outsource, commission, unclassified } = p.remainingBy;
      return (
        same(customer + insurer, r.remaining) &&
        same(parts + outsource + commission, p.remaining) &&
        unclassified <= parts
      );
    }),
  );
  const hints = await page
    .getByTestId("debt-month-table")
    .locator("tbody")
    .getByRole("button", { name: "Phần chưa rõ loại" })
    .count();
  const unknownMonths = months.filter(
    (m) => m.payable.remainingBy.unclassified > 0,
  ).length;
  check(
    "Chỉ tháng có tiền chưa rõ loại mới có chú thích",
    hints === unknownMonths,
    `${hints}/${unknownMonths}`,
  );
  const overdue = page.getByTestId("debt-attention-overdue90");
  check(
    "Nợ trên 90 ngày ở Cần xử lý khớp mốc tuổi nợ",
    same(
      money(await overdue.innerText()),
      Math.round(debts.sections.timeHorizons.criticalOverdue90Plus.receivable),
    ),
  );

  // Thu hẹp cửa sổ để chữ trong ảnh đủ lớn
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.waitForTimeout(1200);
  await mask(page);
  await flow.shot(
    page,
    "A",
    "cards",
    [
      [page.getByRole("button", { name: "Kỳ" }).first(), "Chọn kỳ cần xem"],
      [
        page.getByTestId("cashflow-kpi-receiptPaid"),
        "Đọc dòng so với kỳ trước",
      ],
    ],
    { show: [page.getByTestId("cashflow-kpi-grid")] },
  );
  const canvas = page.getByTestId("cashflow-month-chart").locator("canvas");
  await flow.shot(page, "A", "month", [[canvas, "Bấm cột của tháng cần xem"]]);
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  // Vùng vẽ bắt đầu sau trục số khoảng 38px, chia đều 12 tháng; bấm vào cột tiền vào của tháng cuối
  const step = (box.width - 46) / 12;
  await page.mouse.click(
    box.x + 38 + step * 11.5 - step * 0.2,
    box.y + box.height * 0.6,
  );
  await page.waitForFunction(() => location.search.includes("tab=vouchers"));
  const url = decodeURIComponent(page.url());
  check(
    "Bấm tháng: sang tab Thu chi, lọc đúng tháng",
    url.includes(from) && url.includes(to),
    url,
  );
  check(
    "Tổng phiếu của tháng bằng dòng tiền ròng trên biểu đồ",
    same(
      Number(vouchers.summaries?.signedAmount?.total ?? NaN),
      last.cashIn - last.cashOut,
    ),
    JSON.stringify(vouchers.summaries),
  );

  await page.goBack();
  await page.getByTestId("debt-attention-list").waitFor();
  await mask(page);
  await overdue.scrollIntoViewIfNeeded();
  await flow.shot(page, "A", "attention", [
    [overdue, "Bấm dòng nợ quá hạn trên 90 ngày"],
  ]);
  await overdue.click();
  await page.getByTestId("debt-horizon-drawer").waitFor();
  check("Bấm dòng Cần xử lý mở danh sách phiếu của mốc", true);
  await page.keyboard.press("Escape");
  await page.getByTestId("debt-horizon-drawer").waitFor({ state: "detached" });

  const target = months.at(-1).month.split("-").reverse().join("/");
  const monthButton = page.getByRole("button", { name: target, exact: true });
  await monthButton.scrollIntoViewIfNeeded();
  await flow.shot(
    page,
    "A",
    "debtMonth",
    [[monthButton, "Bấm tháng cần xem"]],
    { show: [page.getByTestId("debt-month-table")] },
  );
  await monthButton.click();
  const drawer = page.getByTestId("debt-group-drawer");
  await drawer.waitFor();
  await page.getByRole("dialog").locator("tbody tr td").nth(2).waitFor();
  check(
    "Bấm tháng mở ngăn công nợ của đúng tháng",
    (await page.getByRole("dialog").innerText()).includes(target),
  );
  await page.setViewportSize({ width: 900, height: 800 });
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('[role="dialog"] *'))
      if (!el.children.length && /\d\s*đ\b|\d\s*đ$/.test(el.textContent))
        el.classList.add("overview-e2e-mask");
  });
  await flow.shot(page, "A", "drawer", [
    [null, "Xem các phiếu còn nợ của tháng"],
  ]);

  await page.setViewportSize({ width: 1440, height: 900 });
  const surfaces = (selector) =>
    page.evaluate((css) => {
      const read = () =>
        [...document.querySelectorAll(css)].map((el) => {
          const s = getComputedStyle(el);
          return [
            s.boxShadow,
            s.backgroundColor,
            s.borderColor,
            s.borderRadius,
          ].join(" / ");
        });
      const root = document.documentElement;
      const wasDark = root.classList.contains("dark");
      root.classList.remove("dark");
      const light = read();
      root.classList.add("dark");
      const dark = read();
      root.classList.toggle("dark", wasDark);
      return { light, dark };
    }, selector);
  // Tắt hiệu ứng chuyển màu để đọc đúng giá trị ngay khi đổi nền
  const still = () =>
    page.addStyleTag({ content: "* { transition: none !important; }" });
  await open();
  await still();
  const mine = await surfaces(
    `[data-testid="cashflow-kpi-grid"] > div:last-child, [data-testid^="cashflow-kpi-"] > [aria-busy],
      [data-testid="debt-kpi-grid"] > div, [data-testid="cashflow-month-chart"] > section,
      section:has(> [data-testid="debt-aging-chart"]), section:has(> [data-testid="debt-attention-list"]),
      section:has(> [data-testid="debt-month-table"]), [data-testid="debt-top-list"] > section`,
  );
  await page.goto(`${WEB}/cases-garage?tab=overview`, {
    waitUntil: "domcontentloaded",
  });
  const caseCard = 'main section[class*="--panel-shadow"]';
  await page.locator(caseCard).first().waitFor();
  await still();
  const other = await surfaces(caseCard);
  check(
    "Card, biểu đồ có bóng, nền, viền như Hoạt động garage, cả nền sáng và nền tối",
    mine.light.length === 13 &&
      !mine.light[0].startsWith("none") &&
      ["light", "dark"].every((mode) =>
        mine[mode].every((style) => style === other[mode][0]),
      ),
    `${mine.light.length} | ${mine.light[0]} | ${other.light[0]} | ${mine.dark[0]} | ${other.dark[0]}`,
  );
  const tabs = await page.locator('main [role="tab"]').allInnerTexts();
  check(
    "Hoạt động garage: tab Tổng quan đứng đầu",
    tabs[0]?.includes("Tổng quan"),
    tabs.join(" | "),
  );

  await page.setViewportSize({ width: 390, height: 844 });
  await open();
  const fits = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    );
  check("Điện thoại: không tràn ngang", await fits());
  check(
    "Điện thoại: công nợ theo tháng hiện dạng thẻ",
    (await page.getByTestId("debt-month-cards").isVisible()) &&
      !(await page.getByTestId("debt-month-table").isVisible()),
  );
  check("Trang không báo lỗi JavaScript", !errors.length, errors.join(" | "));
} catch (error) {
  check("Chạy hết kịch bản", false, error?.message ?? error);
  await flow.shotError(page);
} finally {
  await session.browser.close();
}
process.exit(await flow.finish());
