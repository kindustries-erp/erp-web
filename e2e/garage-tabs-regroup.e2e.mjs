// E2E gộp tab garage (plan garage-tabs-regroup, KINDU-3462), CHỈ ĐỌC, không ghi DB.
// A. /cases-garage có chip Tiến độ xưởng; tab nhúng, bộ lọc nằm trên URL (workshop.q).
// B. /cashflow-garage có chip công nợ; nút công nợ chỉ hiện ở tab công nợ; "Xem theo" và phạm vi nằm trên URL.
// C. Rời trang sang Tồn kho Garage rồi quay lại bằng menu: tab và bộ lọc còn nguyên (cả hai trang).
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin).
// Chạy: bun run e2e:garage-tabs-regroup (cần web và API đang chạy)
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolveWebUrl } from "./e2e-ports.mjs";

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
const results = [];
const check = (name, pass, detail = "") => {
  results.push({ name, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + String(detail).slice(0, 200) : ""}`,
  );
};
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 1600, height: 1000 },
});
const page = await context.newPage();
page.setDefaultTimeout(20000);
const shot = (name) =>
  page.screenshot({ path: `${SHOTS}gtr-${name}.png` }).catch(() => {});
const search = () => new URL(page.url()).search;
const params = () => new URL(page.url()).searchParams;
// "Thu chi" không được khớp tab trang "Thu chi & công nợ" trên thanh tab của shell.
const chip = (label) =>
  page.getByRole("tab", { name: new RegExp(`^\\s*${label}(?! &)`) }).first();
const visible = async (locator) => {
  try {
    await locator.waitFor({ state: "visible", timeout: 8000 });
    return true;
  } catch {
    return false;
  }
};
const menu = (label) =>
  page.getByText(label, { exact: true }).locator("visible=true").first();
async function step(name, fn) {
  try {
    await fn();
  } catch (err) {
    await shot(name.replace(/\W+/g, "-"));
    check(name, false, err instanceof Error ? err.message : err);
  }
}
async function openPage(path) {
  await page.goto(`${WEB}${path}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1500);
}
/**
 * Rời trang sang Tồn kho Garage bằng menu, rồi mở lại đúng URL shell đã lưu cho tab đó.
 * Tài khoản test không phải admin@liouni.com nên không thấy mục menu (v2) (adminOnly);
 * vì vậy kiểm hợp đồng hai nửa: shell lưu URL đầy đủ vào openTabs, trang đọc lại state từ URL đó.
 */
async function leaveAndReturn(returnPath) {
  // Menu Garage gom theo nhóm con: mở nhóm "Mua hàng & kho" trước nếu mục còn ẩn.
  if (
    !(await page
      .getByText("Tồn kho Garage", { exact: true })
      .first()
      .isVisible()
      .catch(() => false))
  ) {
    await menu("Mua hàng & kho").click();
  }
  await menu("Tồn kho Garage").click();
  await page.waitForURL(/garage-stock-balances/);
  await page.waitForTimeout(800);
  const saved = await page.evaluate((path) => {
    const tabs = JSON.parse(localStorage.getItem("erp-app") ?? "{}")?.state
      ?.openTabs;
    return (
      (tabs ?? []).find((t) => (t.url ?? "").split("?")[0] === path)?.url ??
      null
    );
  }, returnPath);
  check(`shell lưu URL tab ${returnPath}`, !!saved, saved ?? "không có");
  await openPage(saved ?? returnPath);
}

// Ô tìm kiếm của tab Tiến độ xưởng được portal lên header trang, không nằm trong khung tab.
const workshopSearch = () => page.getByPlaceholder(/^Tìm biển số, mã phiếu/);

// ---------- đăng nhập ----------
await page.goto(WEB, { waitUntil: "domcontentloaded" });
await page.fill("input[type=email]", EMAIL);
await page.fill("input[type=password]", PASSWORD);
await page.click("button[type=submit]");
await page.waitForFunction(
  () => !document.querySelector("input[type=password]"),
  null,
  {
    timeout: 30000,
  },
);
await page.waitForTimeout(1500);
check("0 đăng nhập UI", true);

// ---------- A. Hoạt động garage ----------
await step(
  "A1 chip: Tổng quan, Tiếp nhận xe, Phiếu dịch vụ, Tiến độ xưởng",
  async () => {
    await openPage("/cases-garage");
    const names = ["Phiếu dịch vụ", "Tiến độ xưởng", "Tổng quan"];
    const found = await Promise.all(names.map((n) => visible(chip(n))));
    check("A1 chip trang Hoạt động garage", found.every(Boolean), found.join());
  },
);
await step(
  "A2 bấm Tiến độ xưởng: URL ?tab=workshop, tab nhúng không có header riêng",
  async () => {
    await chip("Tiến độ xưởng").click();
    await page.waitForTimeout(1200);
    check(
      "A2a URL có tab=workshop",
      params().get("tab") === "workshop",
      search(),
    );
    check(
      "A2b tab nhúng hiện",
      await visible(page.getByTestId("garage-workshop-embedded")),
    );
    await shot("A2");
  },
);
await step("A3 gõ tìm kiếm: URL ghi workshop.q", async () => {
  const box = workshopSearch();
  await box.fill("zzz-e2e");
  await page.waitForTimeout(1200);
  check(
    "A3 URL có workshop.q",
    params().get("workshop.q") === "zzz-e2e",
    search(),
  );
});
await step("A4 rời trang rồi quay lại: giữ tab và tìm kiếm", async () => {
  await leaveAndReturn("/cases-garage");
  check("A4a vẫn tab=workshop", params().get("tab") === "workshop", search());
  check(
    "A4b vẫn workshop.q",
    params().get("workshop.q") === "zzz-e2e",
    search(),
  );
  const box = workshopSearch();
  check("A4c ô tìm kiếm còn chữ", (await box.inputValue()) === "zzz-e2e");
});
await step(
  "A5 đổi sang Phiếu dịch vụ rồi về Tiến độ xưởng: tìm kiếm được trả lại",
  async () => {
    await chip("Phiếu dịch vụ").click();
    await page.waitForTimeout(1000);
    check(
      "A5a URL không còn workshop.q ở tab khác",
      !params().has("workshop.q"),
      search(),
    );
    await chip("Tiến độ xưởng").click();
    await page.waitForTimeout(1000);
    check(
      "A5b workshop.q được trả lại",
      params().get("workshop.q") === "zzz-e2e",
      search(),
    );
  },
);

// ---------- B. Thu chi & công nợ ----------
await step("B1 chip thu chi và công nợ", async () => {
  await openPage("/cashflow-garage");
  const names = [
    "Tổng quan",
    "Thu chi",
    "Công nợ phải thu",
    "Công nợ phải trả",
    "Chi phí vận hành",
    "Đối chiếu sổ cái",
  ];
  const found = await Promise.all(names.map((n) => visible(chip(n))));
  check("B1 đủ 6 chip", found.every(Boolean), found.join());
  const order = await page.getByRole("tab").allInnerTexts();
  const at = (name) =>
    order.findIndex((text) => new RegExp(`^\\s*${name}(?! &)`).test(text));
  check(
    "B1a thứ tự: Tổng quan, Thu chi, công nợ, Chi phí vận hành, rồi Đối chiếu sổ cái",
    names.every((name, i) => i === 0 || at(name) > at(names[i - 1])),
    order.map((text) => text.trim().split("\n")[0]).join(" | "),
  );
  check(
    "B1c tiêu đề trang là Thu chi & công nợ",
    await visible(page.getByRole("heading", { name: "Thu chi & công nợ" })),
  );
  check(
    "B1b mặc định mở Thu chi (có nút tạo phiếu)",
    await visible(page.getByTestId("garage-cashflow-create")),
  );
});
await step(
  "B2 tab Công nợ phải thu: nút công nợ thay nút tạo phiếu",
  async () => {
    await chip("Công nợ phải thu").click();
    await page.waitForTimeout(1500);
    check(
      "B2a URL tab=receivable",
      params().get("tab") === "receivable",
      search(),
    );
    check(
      "B2b có nút Xem theo",
      await visible(page.getByRole("button", { name: /^\s*Xem theo/ }).first()),
    );
    check(
      "B2c có nút Xuất công nợ",
      await visible(page.getByTestId("debts-garage-export")),
    );
    check(
      "B2d không có nút tạo phiếu thu chi",
      !(await visible(page.getByTestId("garage-cashflow-create"))),
    );
  },
);
await step("B3 Xem theo Khách hàng: URL ghi groupBy", async () => {
  await page
    .getByRole("button", { name: /^\s*Xem theo/ })
    .first()
    .click();
  await page
    .getByText("Khách hàng", { exact: true })
    .locator("visible=true")
    .last()
    .click();
  await page.waitForTimeout(1500);
  check(
    "B3 URL groupBy=customer",
    params().get("groupBy") === "customer",
    search(),
  );
});
await step("B4 phạm vi Tất cả nằm trên URL và gửi lên API", async () => {
  const req = page.waitForRequest(
    (r) => /cashflow-garage\/debts/.test(r.url()) && /scope=all/.test(r.url()),
    {
      timeout: 15000,
    },
  );
  await openPage("/cashflow-garage?tab=payable&debts.scope=all");
  const hit = await req.then(() => true).catch(() => false);
  check("B4 API nhận scope=all", hit, search());
});
await step(
  "B5 rời trang rồi quay lại: giữ tab, Xem theo và phạm vi",
  async () => {
    await updateGroupBy();
    await leaveAndReturn("/cashflow-garage");
    check("B5a vẫn tab=payable", params().get("tab") === "payable", search());
    check(
      "B5b vẫn debts.scope=all",
      params().get("debts.scope") === "all",
      search(),
    );
    check(
      "B5c vẫn groupBy=customer",
      params().get("groupBy") === "customer",
      search(),
    );
  },
);
async function updateGroupBy() {
  // Đảm bảo groupBy=customer có trên URL trước khi rời trang (B3 có thể chạy ở URL khác).
  if (params().get("groupBy") !== "customer") {
    await page.evaluate(() => {
      const url = new URL(window.location.href);
      url.searchParams.set("groupBy", "customer");
      window.history.replaceState(null, "", url);
      window.dispatchEvent(new Event("v2:urlchange"));
    });
    await page.waitForTimeout(800);
  }
}

// ---------- D. Số liệu chip và tooltip (KINDU-3504) ----------
/** Di chuột vào chip, đọc mọi tooltip đang hiện, rồi đưa chuột ra. */
// Tooltip số liệu nằm ở icon (i) trong chip (TabBarStatsInfo), không còn ở cả chip.
const statsInfo = (locator) =>
  locator.getByTestId("tab-bar-stats-info").first();
async function tooltipTexts(locator) {
  const info = statsInfo(locator);
  // Icon chỉ hiện sau khi stats của tab về.
  await info.waitFor({ state: "visible", timeout: 8000 }).catch(() => {});
  await ((await info.count()) ? info : locator).hover();
  await page.waitForTimeout(700);
  const texts = await page.locator('[role="tooltip"]').allInnerTexts();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(400);
  return texts.join("\n");
}
// Số tiền đủ số kiểu vi-VN, ví dụ 739.370.000 ₫ hoặc 0 ₫ (tháng chưa có phát sinh)
const FULL_MONEY = "\\d{1,3}(?:\\.\\d{3})*";

await step(
  "D1 Thu chi: chip Tổng quan có số, tooltip đủ số khớp thẻ KPI",
  async () => {
    await openPage("/cashflow-garage?tab=overview");
    await visible(page.getByTestId("garage-cashflow-overview"));
    await page.waitForTimeout(800);
    const kpi = await page.getByTestId("garage-cashflow-overview").innerText();
    check(
      "D1a chip Tổng quan có icon số liệu",
      (await statsInfo(chip("Tổng quan")).count()) === 1,
    );
    const tip = await tooltipTexts(chip("Tổng quan"));
    const paid = tip.match(new RegExp(`Đã thu:\\s*(${FULL_MONEY}) ₫`));
    const paidOut = tip.match(new RegExp(`Đã chi:\\s*(${FULL_MONEY}) ₫`));
    check(
      "D1b tooltip có Đã thu và Đã chi đủ số",
      !!paid && !!paidOut,
      tip.slice(0, 160),
    );
    check(
      "D1c Đã thu khớp thẻ KPI (cùng số, đơn vị đ)",
      !!paid && kpi.includes(`${paid?.[1]} đ`),
      paid?.[1],
    );
    check(
      "D1d Đã chi khớp thẻ KPI (cùng số, đơn vị đ)",
      !!paidOut && kpi.includes(`${paidOut?.[1]} đ`),
      paidOut?.[1],
    );
    await shot("D1-overview-tooltip");
  },
);

await step(
  "D2 Thu chi: badge số phiếu, dự thu, dự chi trong tooltip",
  async () => {
    const tip = await tooltipTexts(chip("Thu chi"));
    const cnt = tip.match(/Thu chi \((\d+(?:\.\d{3})*) phiếu\)/);
    check("D2a tooltip có số phiếu", !!cnt, tip.slice(0, 160));
    const kpi = await page.getByTestId("garage-cashflow-overview").innerText();
    check(
      "D2b số phiếu khớp caption thẻ KPI",
      !!cnt && kpi.includes(`${cnt?.[1]} phiếu trong kỳ`),
      cnt?.[1],
    );
    check(
      "D2c có dự thu và dự chi (gồm chờ duyệt)",
      new RegExp(`Dự thu \\(gồm chờ duyệt\\):\\s*${FULL_MONEY} ₫`).test(tip) &&
        new RegExp(`Dự chi \\(gồm chờ duyệt\\):\\s*${FULL_MONEY} ₫`).test(tip),
      tip.slice(0, 200),
    );
  },
);

await step("D3 Thu chi: danh sách có phiếu dự thu sau backfill", async () => {
  // Trang đầu xếp theo ngày mới nhất nên có thể không có dòng Dự thu;
  // hỏi lại đúng API danh sách của trang với status=EXPECTED.
  const listReq = page.waitForRequest(
    (r) =>
      r.method() === "GET" &&
      /\/api\/v2\/cashflow-garage\/vouchers$/.test(new URL(r.url()).pathname),
    { timeout: 15000 },
  );
  await openPage("/cashflow-garage?tab=vouchers");
  await visible(page.getByTestId("garage-cashflow-create"));
  const req = await listReq.catch(() => null);
  let expected = "";
  if (req) {
    const url = new URL(req.url());
    url.search = "?status=EXPECTED&page=1&pageSize=1";
    const res = await page.request.get(url.toString(), {
      headers: { authorization: (await req.allHeaders()).authorization ?? "" },
    });
    expected = res.ok() ? await res.text() : `HTTP ${res.status()}`;
  }
  check(
    "D3 danh sách Thu chi có phiếu Dự thu (status=EXPECTED)",
    /"status":"EXPECTED"/.test(expected),
    expected.slice(0, 120),
  );
  await shot("D3-vouchers");
});

await step("D4 Công nợ: chip phải thu, phải trả có tooltip đủ số", async () => {
  await openPage("/cashflow-garage?tab=receivable");
  await visible(page.getByTestId("debts-garage-export"));
  const tipR = await tooltipTexts(chip("Công nợ phải thu"));
  check(
    "D4a Phải thu có Còn phải thu đủ số",
    new RegExp(`Còn phải thu:\\s*${FULL_MONEY} ₫`).test(tipR),
    tipR.slice(0, 160),
  );
  const tipP = await tooltipTexts(chip("Công nợ phải trả"));
  check(
    "D4b Phải trả có Còn phải trả đủ số",
    new RegExp(`Còn phải trả:\\s*${FULL_MONEY} ₫`).test(tipP),
    tipP.slice(0, 160),
  );
});

await step(
  "D5 Hoạt động garage: tooltip chip Phiếu dịch vụ và Tổng quan",
  async () => {
    await openPage("/cases-garage?tab=cases");
    await visible(chip("Phiếu dịch vụ"));
    const tipC = await tooltipTexts(chip("Phiếu dịch vụ"));
    check(
      "D5a Phiếu dịch vụ có số phiếu và còn phải thu đủ số",
      new RegExp(`Phiếu dịch vụ \\(\\d+(?:\\.\\d{3})* phiếu\\)`).test(tipC) &&
        new RegExp(`Còn phải thu tháng này:\\s*${FULL_MONEY} ₫`).test(tipC),
      tipC.slice(0, 200),
    );
    const tipO = await tooltipTexts(chip("Tổng quan"));
    check(
      "D5b Tổng quan có xe trong tháng và doanh thu đủ số",
      new RegExp(`Xe trong tháng này:\\s*\\d+(?:\\.\\d{3})* xe`).test(tipO) &&
        new RegExp(`Doanh thu tháng này:\\s*${FULL_MONEY} ₫`).test(tipO),
      tipO.slice(0, 200),
    );
  },
);

// ---------- E. Mỗi trang chip đọc số từ GET .../stats ----------
const STATS_PAGES = [
  [
    "/garage-procurement",
    ["procurement-requests-garage", "procurement-orders-garage"],
  ],
  ["/cashflow-garage", ["cashflow-garage", "cashflow-garage/debts"]],
  ["/cases-garage", ["cases-garage"]],
  ["/garage-stock-balances", ["inventory-movements-garage-ledger"]],
  ["/garage-stock-vouchers", ["inventory-movements-garage-vouchers"]],
];
for (const [path, modules] of STATS_PAGES) {
  await step(`E ${path}`, async () => {
    const waits = modules.map((name) =>
      page
        .waitForResponse(
          (r) => new URL(r.url()).pathname.endsWith(`/api/v2/${name}/stats`),
          { timeout: 20000 },
        )
        .then((r) => r.status())
        .catch(() => 0),
    );
    await openPage(path);
    const statuses = await Promise.all(waits);
    check(
      `E ${path} gọi stats 200`,
      statuses.every((code) => code === 200 || code === 304),
      statuses.join(),
    );
    await shot(`E${path.replace(/\//g, "-")}`);
  });
}
await step("E chứng từ kho: tooltip Tất cả đủ nhóm", async () => {
  await openPage("/garage-stock-vouchers");
  const tip = await tooltipTexts(chip("Tất cả"));
  check(
    "E tooltip chứng từ có Theo trạng thái, Theo loại, Giá trị",
    /Theo trạng thái/.test(tip) && /Theo loại/.test(tip) && /Giá trị/.test(tip),
    tip.slice(0, 200),
  );
  await shot("E-vouchers-tooltip");
});

// ---------- F. Nút Làm mới tải lại số trên tab ----------
const REFRESH_PAGES = [
  ...STATS_PAGES.filter(([path]) => !/cashflow|cases/.test(path)),
  [
    "/cashflow-garage?tab=receivable",
    ["cashflow-garage", "cashflow-garage/debts"],
  ],
  ["/cases-garage?tab=cases", ["cases-garage"]],
  ["/cases-garage?tab=workshop", ["cases-garage"]],
];
for (const [path, modules] of REFRESH_PAGES) {
  await step(`F ${path}`, async () => {
    await openPage(path);
    await page.waitForLoadState("networkidle").catch(() => {});
    const waits = modules.map((name) =>
      page
        .waitForResponse(
          (r) => new URL(r.url()).pathname.endsWith(`/api/v2/${name}/stats`),
          { timeout: 15000 },
        )
        .then((r) => r.status())
        .catch(() => 0),
    );
    await page
      .getByRole("button", { name: "Làm mới", exact: true })
      .locator("visible=true")
      .first()
      .click();
    const statuses = await Promise.all(waits);
    check(
      `F ${path} bấm Làm mới gọi lại stats`,
      statuses.every((code) => code === 200 || code === 304),
      statuses.join(),
    );
  });
}

// ---------- G. Sắp lại tab ba trang Garage (KINDU-6044) ----------
const tabNames = async () =>
  (await page.getByRole("tab").locator("visible=true").allInnerTexts()).map(
    (text) => text.trim().split("\n")[0],
  );
const inOrder = (names, wanted) => {
  const at = wanted.map((name) => names.findIndex((n) => n.startsWith(name)));
  return at.every((pos, i) => pos >= 0 && (i === 0 || pos > at[i - 1]));
};
await step(
  "G1 Hoạt động Garage: Tổng quan đứng đầu, rồi theo đường đi của xe",
  async () => {
    await openPage("/cases-garage");
    await visible(chip("Phiếu dịch vụ"));
    const names = await tabNames();
    check(
      "G1a thứ tự Tổng quan, Tiếp nhận xe, Phiếu dịch vụ, Tiến độ xưởng",
      inOrder(names, [
        "Tổng quan",
        "Tiếp nhận xe",
        "Phiếu dịch vụ",
        "Tiến độ xưởng",
      ]),
      names.join(" | "),
    );
    check(
      "G1b không còn chip Phiếu dịch vụ OJ",
      !names.some((name) => /OJ/.test(name)),
      names.join(" | "),
    );
    check(
      "G1c URL chưa có tab thì vẫn mở Tổng quan",
      (await chip("Tổng quan").getAttribute("aria-selected")) === "true",
    );
    await chip("Phiếu dịch vụ").click();
    const source = page
      .getByRole("tablist", { name: "Nguồn phiếu" })
      .locator("visible=true")
      .first();
    await source.getByRole("tab", { name: "OJ" }).click();
    await page.waitForTimeout(1500);
    check(
      "G1d chọn nguồn OJ: URL tab=oj, chip Phiếu dịch vụ vẫn sáng",
      params().get("tab") === "oj" &&
        (await chip("Phiếu dịch vụ").getAttribute("aria-selected")) === "true",
      search(),
    );
    await shot("G1-cases-source-oj");
  },
);
await step("G2 Mua hàng Garage: tab Tổng quan đứng đầu", async () => {
  await openPage("/garage-procurement?tab=overview");
  await visible(page.getByTestId("garage-procurement-overview"));
  const names = await tabNames();
  check(
    "G2a thứ tự Tổng quan, Đề nghị mua hàng dịch vụ, Đơn mua hàng",
    inOrder(names, ["Tổng quan", "Đề nghị mua hàng, dịch vụ", "Đơn mua hàng"]),
    names.join(" | "),
  );
  await page.waitForTimeout(1500);
  const cards = await Promise.all(
    ["pending", "receiving", "paying"].map((key) =>
      page.getByTestId(`overview-${key}`).innerText(),
    ),
  );
  check(
    "G2b ba thẻ việc còn dở đều có số",
    cards.every((text) => /\d/.test(text)),
    cards.map((text) => text.replace(/\s+/g, " ").slice(0, 60)).join(" | "),
  );
  await shot("G2-procurement-overview");
  await page.getByTestId("overview-receiving").getByRole("button").click();
  await page.waitForTimeout(1000);
  check(
    "G2c nút trên thẻ mở tab Đơn mua hàng",
    params().get("tab") === "orders",
    search(),
  );
  await openPage("/garage-procurement");
  await visible(chip("Đề nghị mua hàng, dịch vụ"));
  check(
    "G2d URL chưa có tab thì vẫn mở Đề nghị mua hàng, dịch vụ",
    (await chip("Đề nghị mua hàng, dịch vụ").getAttribute("aria-selected")) ===
      "true",
    search(),
  );
});
await step("G3 Thu chi & công nợ: tab Chi phí vận hành", async () => {
  await openPage("/cashflow-garage?tab=opex");
  check(
    "G3a tab Chi phí vận hành mở bảng chi phí, có nút Thêm chi phí và Xuất Excel",
    (await visible(page.getByTestId("opex-garage-export"))) &&
      (await chip("Chi phí vận hành").getAttribute("aria-selected")) === "true",
  );
  check(
    "G3b không còn nút tạo phiếu thu chi ở tab này",
    !(await visible(page.getByTestId("garage-cashflow-create"))),
  );
  await shot("G3-accounting-opex");
  await chip("Thu chi").click();
  await page.waitForTimeout(1000);
  check(
    "G3c sang Thu chi: nút của chi phí biến mất, nút tạo phiếu trở lại",
    (await visible(page.getByTestId("garage-cashflow-create"))) &&
      (await page.getByTestId("opex-garage-export").count()) === 0,
  );
});
await step("G4 URL cũ /garage-opex chuyển về tab mới", async () => {
  await openPage("/garage-opex");
  await page.waitForURL(/cashflow-garage/, { timeout: 15000 });
  await page.waitForTimeout(1000);
  check(
    "G4a /garage-opex chuyển sang /cashflow-garage?tab=opex",
    new URL(page.url()).pathname === "/cashflow-garage" &&
      params().get("tab") === "opex",
    page.url(),
  );
  check(
    "G4b menu Garage không còn mục Chi phí vận hành Garage riêng, có mục Thu chi & công nợ",
    (await page
      .getByText("Chi phí vận hành Garage", { exact: true })
      .locator("visible=true")
      .count()) === 0 && (await visible(menu("Thu chi & công nợ"))),
  );
});

await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
process.exit(failed.length ? 1 : 0);
