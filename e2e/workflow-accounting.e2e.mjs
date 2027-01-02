// E2E trang quy trình: sơ đồ toàn công ty (/workflow) và sơ đồ Kế toán (/workflow?group=accounting).
// Bấm tên nhóm trên menu, 6 bước trái sang phải, thẻ mở đúng tab, chọn câu "Tôi muốn…" thì đường đi
// sáng lên, Ctrl+K, bản đồ Trang chủ, người không có quyền, mobile (vẫn là danh sách).
// API được giả lập trong trình duyệt nên không cần tài khoản, không đụng dữ liệu. Chỉ cần web đang chạy.
// Chạy: E2E_WEB_URL=http://100.75.67.115:5173 bun run e2e:workflow
import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolveWebUrl } from "./e2e-ports.mjs";

const WEB = resolveWebUrl();
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
const SHOTS = fileURLToPath(
  new URL("./.artifacts/workflow-accounting/", import.meta.url),
);
mkdirSync(SHOTS, { recursive: true });

const ALL = [{ resource: "*", action: "*" }];
const GARAGE = ["garage", "garage_cashflow", "garage_debts"].map(
  (resource) => ({
    resource,
    action: "read",
  }),
);
const STEPS = [
  "documents",
  "classify",
  "netoff",
  "posting",
  "reports",
  "closing",
];
const PROCESS_URL = "/workflow?group=accounting";

const results = [];
const check = (step, pass, detail = "") => {
  results.push(!!pass);
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? ` — ${detail}` : ""}`,
  );
};

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});

async function openAs({
  email,
  permissions,
  width = 1366,
  height = 768,
  preferences,
}) {
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: width < 768,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(120000);
  const user = { id: "u1", email, status: "active", employeeId: null };
  await page.route("**/api/**", (route) => {
    const request = route.request();
    if (!["fetch", "xhr", "preflight"].includes(request.resourceType())) {
      return route.continue();
    }
    const headers = {
      "access-control-allow-origin": new URL(WEB).origin,
      "access-control-allow-credentials": "true",
      "access-control-allow-headers":
        request.headers()["access-control-request-headers"] ?? "*",
      "access-control-allow-methods": "*",
    };
    if (request.method() === "OPTIONS") {
      return route.fulfill({ status: 204, headers });
    }
    const path = new URL(request.url()).pathname;
    if (path.endsWith("/auth-sessions/login")) {
      return route.fulfill({
        headers,
        json: {
          data: {
            accessToken: "t",
            refreshToken: "r",
            expiresIn: 86400,
            tokenType: "Bearer",
            user,
            preferences,
          },
        },
      });
    }
    if (path.endsWith("/auth-sessions/profile")) {
      return route.fulfill({
        headers,
        json: { data: { ...user, employee: null, permissions, preferences } },
      });
    }
    // Trang mở theo chi nhánh (?branch=dao-tri) cần danh sách này mới dựng nội dung
    if (path.endsWith("/api/v2/branches")) {
      return route.fulfill({
        headers,
        json: {
          items: [
            {
              id: "b-dt",
              code: "ĐT",
              name: "Đào Trí",
              branchNo: "02",
              unitKeys: ["dao-tri"],
            },
          ],
        },
      });
    }
    return route.fulfill({ status: 503, headers, json: { message: "e2e" } });
  });
  return { page, close: () => context.close() };
}

async function login(page, path = "/") {
  await page.goto(WEB + path, { waitUntil: "domcontentloaded" });
  await page.locator("input[type=email]").first().fill("e2e@example.com");
  await page.locator("input[type=password]").first().fill("e2e-password");
  await page.locator("button[type=submit]").first().click();
}

const urlOf = (page) => {
  const url = new URL(page.url());
  return url.pathname + url.search;
};
const waitUrl = (page, test) =>
  page
    .waitForURL((url) => test(url.pathname + url.search), { timeout: 30000 })
    .then(() => true)
    .catch(() => false);
const waitProcessReady = (page) =>
  page.getByTestId("process-step-documents").waitFor();
// Thẻ trên sơ đồ (desktop): id là `<bước>/<trang[:tab]>`, `source/<phân hệ>`, `setup/…`, `legacy/…`.
const node = (page, id) => page.locator(`.react-flow__node[data-id="${id}"]`);
const waitCanvasReady = async (page) => {
  await page.getByTestId("process-canvas").waitFor();
  await node(page, "netoff/invoice-debts:customers").waitFor();
};
// Độ mờ của thẻ: 1 là sáng, 0.3 là bị làm mờ khi đang chọn một câu khác đường đi.
const opacityOf = (page, id) =>
  node(page, id).evaluate(
    (el) =>
      [...el.querySelectorAll("*")].find((child) =>
        child.style.transition.includes("opacity"),
      )?.style.opacity ?? "",
  );
const activeIntent = (page) =>
  page.getByTestId("process-canvas").getAttribute("data-active-intent");
const pickIntent = async (page, query, question) => {
  await page.getByRole("combobox", { name: "Tôi muốn…" }).click();
  await page.getByPlaceholder("Tìm việc muốn làm…").fill(query);
  await page.getByText(question, { exact: true }).last().click();
};
// API giả lập trả 503 nên lúc tải lại trang có thông báo lỗi; chờ chúng tắt rồi mới chụp.
const waitToastsGone = (page) =>
  page
    .waitForFunction(
      () => !document.body.innerText.includes("Thao tác thất bại"),
      null,
      { timeout: 20000 },
    )
    .catch(() => undefined);
const STEP_NODES = [
  "documents/cashflow-management:bank",
  "classify/cashflow-management:bank",
  "netoff/invoice-debts:customers",
  "posting/journal-entries-finance:pending",
  "reports/financial-statements-finance:b02",
  "closing/missing",
];
// Chữ tên nhóm Kế toán trên sidebar hoặc top-nav (tùy giao diện đang bật).
const sectionLabel = (page) =>
  page
    .locator(
      '[aria-label^="Mở quy trình"][aria-label*="TOÁN" i], [data-testid="top-nav-label-sec-accounting"]',
    )
    .first();

// A. Kế toán: bấm tên nhóm, xem 6 bước, mở đúng tab, Ctrl+K, bản đồ Trang chủ
const accountant = await openAs({
  email: "ketoan@greenwayauto.vn",
  permissions: ALL,
});
try {
  const { page } = accountant;
  await login(page);
  await page.getByTestId("ecosystem-node-sec-accounting").waitFor();

  // Tầng 1: sơ đồ toàn công ty, vào thẳng từ mục menu "Quy trình"
  await page
    .getByRole("button", { name: "Quy trình", exact: true })
    .first()
    .click();
  check(
    "A0f mục menu Quy trình mở thẳng sơ đồ toàn công ty",
    await waitUrl(page, (u) => u === "/workflow"),
    urlOf(page),
  );
  await page.getByTestId("company-flow-canvas").waitFor();
  await node(page, "sec-accounting").waitFor();
  const SALES = "dept/sales/erp-sales-orders";
  const BUY = "dept/purchasing/purchasing";
  const GARAGE_SERVICE = "unit-lane/garage/service";
  const GARAGE_BUY = "unit-lane/garage/purchasing";
  const near = (a, b) => Math.abs(a - b) < 2;
  const salesBox = await node(page, SALES).boundingBox();
  const buyBox = await node(page, BUY).boundingBox();
  const garageBox = await node(page, GARAGE_SERVICE).boundingBox();
  const garageBuyBox = await node(page, GARAGE_BUY).boundingBox();
  const garageBooks = await node(page, "unit/garage").boundingBox();
  const accountingBox = await node(page, "sec-accounting").boundingBox();
  const reportsBox = await node(
    page,
    "dept/accounting/financial-statements-finance",
  ).boundingBox();
  check(
    "A0 ma trận: đơn vị con nằm dưới và thẳng cột với phân hệ tổng cùng phòng ban",
    salesBox &&
      buyBox &&
      garageBox &&
      garageBuyBox &&
      near(garageBox.x, salesBox.x) &&
      near(garageBuyBox.x, buyBox.x) &&
      buyBox.x > salesBox.x &&
      garageBox.y > salesBox.y &&
      garageBuyBox.y > buyBox.y,
  );
  const garageRow = await page
    .locator('.react-flow__node[data-id="lane-unit-lane/garage"]')
    .boundingBox();
  const garageCash = await node(page, "unit-lane/garage/finance").boundingBox();
  check(
    "A0g Kế toán là một cột phòng ban: kế toán công ty ở hàng công ty, sổ Garage ở hàng Garage, thẳng cột",
    garageBooks &&
      accountingBox &&
      reportsBox &&
      buyBox &&
      near(garageBooks.x, accountingBox.x) &&
      near(reportsBox.x, accountingBox.x) &&
      accountingBox.x > buyBox.x &&
      accountingBox.y < garageBooks.y &&
      near(garageBooks.y, garageBox.y),
  );
  const columnHeads = await page
    .locator('.react-flow__node[data-id^="column-"]')
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-id")));
  check(
    "A0k không còn cột Kế toán đứng riêng: Kế toán và Ban giám đốc là hai cột cuối, Thu chi Garage nằm dưới sổ Garage",
    (await page.locator('.react-flow__node[data-id="lane-hub"]').count()) ===
      0 &&
      columnHeads.slice(-2).join() === "column-accounting,column-management" &&
      garageRow &&
      garageCash &&
      near(garageCash.x, garageBooks.x) &&
      garageCash.y > garageBooks.y &&
      garageCash.y + garageCash.height <= garageRow.y + garageRow.height,
    columnHeads.join(" "),
  );
  check(
    "A0l mỗi trang một thẻ: hàng Garage không tách thẻ theo tab, cột Ban giám đốc có hộp Chờ duyệt",
    (await page
      .locator('.react-flow__node[data-id^="unit-lane/garage/"]')
      .count()) === 8 &&
      (await node(page, "dept/management/approvals").count()) === 1 &&
      (await page
        .locator(
          '.react-flow__edge[data-id="approve/unit-lane/garage/purchasing"]',
        )
        .count()) === 1 &&
      (await page
        .locator('.react-flow__edge[data-id^="approve/dept/accounting"]')
        .count()) === 0,
    String(
      await page
        .locator('.react-flow__node[data-id^="unit-lane/garage/"]')
        .count(),
    ),
  );
  const lockedCard = node(page, "unit-lane/vinfast/production");
  // Sơ đồ có thể đẩy thẻ ra ngoài khung nhìn, nên gửi sự kiện thẳng vào thẻ
  await lockedCard.dispatchEvent("click");
  await page.waitForTimeout(300);
  check(
    "A0m thẻ khóa không bấm được: không có liên kết, bấm không đổi URL và không làm mờ thẻ khác",
    (await lockedCard.locator("a, button").count()) === 0 &&
      urlOf(page) === "/workflow" &&
      (await opacityOf(page, SALES)) === "1",
    urlOf(page),
  );
  const frameBox = await page
    .locator('.react-flow__node[data-id="lane-units"]')
    .boundingBox();
  const garageLane = await page
    .locator('.react-flow__node[data-id="lane-unit-lane/garage"]')
    .boundingBox();
  const companyLane = await page
    .locator('.react-flow__node[data-id="lane-company"]')
    .boundingBox();
  const canvasBox = await page.getByTestId("company-flow-canvas").boundingBox();
  check(
    "A0h đơn vị con lồng trong khung chung; mép trái sơ đồ trùng mép trái nội dung trang",
    frameBox &&
      garageLane &&
      companyLane &&
      canvasBox &&
      garageLane.x > frameBox.x &&
      garageLane.y > frameBox.y &&
      garageLane.y + garageLane.height < frameBox.y + frameBox.height &&
      near(companyLane.x, canvasBox.x),
    companyLane && canvasBox
      ? `${Math.round(companyLane.x)} / ${Math.round(canvasBox.x)}`
      : "",
  );
  check(
    "A0a đủ phòng Mua hàng của công ty, của Garage và ba đơn vị con",
    (await node(page, BUY).count()) === 1 &&
      (await node(page, GARAGE_BUY).count()) === 1 &&
      (await node(page, "unit/vinfast").count()) === 1 &&
      (await node(page, "unit/lvl").count()) === 1 &&
      (await node(page, "unit-lane/lvl/sales")
        .getByText("Không xuất hóa đơn")
        .count()) === 1,
  );
  check(
    "A0i có mũi tên cùng phân hệ nối Đơn mua hàng với Mua hàng Garage",
    (await page
      .locator('.react-flow__edge[data-id="family/garage/purchasing"]')
      .count()) === 1,
  );
  await waitToastsGone(page);
  await page.screenshot({ path: SHOTS + "00-so-do-cong-ty.png" });
  // Giao diện tối: bật đúng các class mà applyTheme đặt cho theme shell-dark.
  const setDark = (on) =>
    page.evaluate((dark) => {
      const root = document.documentElement.classList;
      root.toggle("dark", dark);
      root.toggle("theme-shell-dark", dark);
      root.toggle("theme-shell-light", !dark);
    }, on);
  await setDark(true);
  await page.waitForTimeout(400);
  const flowBackground = await page
    .locator('[data-testid="company-flow-canvas"] .react-flow')
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  check(
    "A0j giao diện tối: nền sơ đồ trong suốt, hòa vào nền trang",
    flowBackground === "rgba(0, 0, 0, 0)" &&
      (await page
        .locator('[data-testid="company-flow-canvas"] .react-flow__background')
        .count()) === 0,
    flowBackground,
  );
  await page.screenshot({ path: SHOTS + "00a-so-do-cong-ty-toi.png" });
  await setDark(false);
  // Cuộn sơ đồ: tên cột dính mép trên, tên hàng dính mép trái, vẫn bấm được
  // Thông báo lỗi 503 giả lập nằm đè giữa khung sẽ nuốt lệnh cuộn: chờ tắt và cuộn lệch tâm.
  await waitToastsGone(page);
  const flowBox = await page.locator(".react-flow").boundingBox();
  await page.mouse.move(
    flowBox.x + flowBox.width * 0.3,
    flowBox.y + flowBox.height * 0.3,
  );
  check(
    "A0p chưa cuộn thì chưa có lớp tiêu đề cố định",
    (await page.getByTestId("workflow-frozen-headers").count()) === 0,
  );
  await page.mouse.wheel(0, 500);
  const frozenColumn = page.getByTestId("frozen-column-accounting");
  await frozenColumn.waitFor();
  const frozenColumnBox = await frozenColumn.boundingBox();
  check(
    "A0q cuộn xuống: tên cột Kế toán đứng yên ở mép trên khung sơ đồ",
    near(frozenColumnBox.y, flowBox.y) &&
      (await frozenColumn.innerText()).trim().toUpperCase() === "KẾ TOÁN",
    `${frozenColumnBox.y} so với ${flowBox.y}`,
  );
  await page.mouse.wheel(500, 0);
  const frozenLane = page.getByTestId("frozen-lane-unit-lane/garage");
  await frozenLane.waitFor();
  const frozenLaneBox = await frozenLane.boundingBox();
  check(
    "A0r cuộn ngang: tên hàng Garage đứng yên ở mép trái, ô góc che phần giao",
    near(frozenLaneBox.x, flowBox.x) &&
      (await page.getByTestId("frozen-corner").count()) === 1,
    `${frozenLaneBox.x} so với ${flowBox.x}`,
  );
  await page.screenshot({ path: SHOTS + "00d-cuon-co-dinh-tieu-de.png" });
  await page.mouse.wheel(-500, 0);
  await frozenColumn.locator("a").click();
  check(
    "A0s bấm tên cột trên dải cố định vẫn mở quy trình chi tiết",
    await waitUrl(page, (u) => u === PROCESS_URL),
    urlOf(page),
  );
  await page.goto(WEB + "/workflow", { waitUntil: "domcontentloaded" });
  await node(page, "sec-accounting").waitFor();

  const header = (id) =>
    page.locator(`.react-flow__node[data-id="${id}"] a`).first();
  await header("column-purchasing").click();
  check(
    "A0n bấm tên cột Mua hàng mở quy trình chi tiết của phòng Mua hàng",
    (await waitUrl(page, (u) => u === "/workflow?group=purchasing")) &&
      (await node(page, "orders/purchasing")
        .waitFor()
        .then(() => true)) &&
      (await node(page, "invoice/erp-invoices:in").count()) === 1,
    urlOf(page),
  );
  await waitToastsGone(page);
  await page.screenshot({ path: SHOTS + "00c-quy-trinh-mua-hang.png" });
  await page.goto(WEB + "/workflow", { waitUntil: "domcontentloaded" });
  await node(page, "sec-accounting").waitFor();
  await header("column-accounting").click();
  check(
    "A0o bấm tên cột Kế toán mở quy trình Kế toán",
    await waitUrl(page, (u) => u === PROCESS_URL),
    urlOf(page),
  );
  await page.goto(WEB + "/workflow", { waitUntil: "domcontentloaded" });
  await node(page, "sec-accounting").waitFor();
  await header("lane-unit-lane/garage").click();
  check(
    "A0c bấm tên hàng Garage mở quy trình con của Garage, mỗi phòng ban một hàng, trang tách theo tab",
    (await waitUrl(page, (u) => u === "/workflow?group=garage")) &&
      (await node(page, "reception/cases-garage:receptions")
        .waitFor()
        .then(() => true)) &&
      (await node(page, "reception/cases-garage:cases").count()) === 1 &&
      (await node(page, "supply/garage-procurement:requests").count()) === 1 &&
      (await page.getByText("Garage · CN Phổ Quang").count()) > 0,
    urlOf(page),
  );
  const serviceBox = await node(
    page,
    "reception/cases-garage:receptions",
  ).boundingBox();
  const financeBox = await node(
    page,
    "payment/cashflow-garage:vouchers",
  ).boundingBox();
  check(
    "A0d quy trình Garage: cột là phòng ban, hàng là bước từ trên xuống",
    serviceBox &&
      financeBox &&
      financeBox.x > serviceBox.x &&
      financeBox.y > serviceBox.y &&
      (await page.getByText("Bước / Phòng ban").count()) > 0 &&
      // Hai thẻ cùng phòng ban Kho, khác bước: thẳng cột, bước sau nằm dưới.
      (await (async () => {
        const a = await node(
          page,
          "supply/garage-stock-vouchers",
        ).boundingBox();
        const b = await node(
          page,
          "repair/garage-stock-balances",
        ).boundingBox();
        return a && b && Math.abs(a.x - b.x) < 2 && b.y > a.y;
      })()),
  );
  await waitToastsGone(page);
  await page.screenshot({ path: SHOTS + "00b-quy-trinh-garage.png" });
  // Màn hình rộng: sơ đồ không phóng to quá cỡ gốc, cuộn dọc tối đa nửa màn.
  await page.setViewportSize({ width: 2560, height: 1270 });
  await page.waitForTimeout(800);
  const lowest = await page
    .locator(".react-flow__node")
    .evaluateAll((nodes) =>
      Math.max(...nodes.map((n) => n.getBoundingClientRect().bottom)),
    );
  check(
    "A0d2 màn hình rộng: quy trình Garage không dài quá một màn rưỡi",
    lowest > 0 && lowest <= 1270 * 1.5,
    `đáy thẻ thấp nhất ${Math.round(lowest)}px / 1270px`,
  );
  const garageEdges = await page.locator(".react-flow__edge").count();
  check(
    "A0d4 quy trình Garage gom mũi tên theo ô: không quá 16 mũi tên",
    garageEdges > 0 && garageEdges <= 16,
    `${garageEdges} mũi tên`,
  );
  await waitToastsGone(page);
  await page.screenshot({ path: SHOTS + "00e-quy-trinh-garage-man-rong.png" });
  // Sơ đồ hẹp hơn khung: kéo ngang không được làm sơ đồ nhảy vào giữa.
  const firstCard = page.locator(".react-flow__node-workflow-card").first();
  const before = await firstCard.boundingBox();
  const pane = await page.locator(".react-flow__pane").boundingBox();
  const startX = pane.x + pane.width - 40;
  const startY = pane.y + pane.height - 40;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX - 60, startY, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(200);
  const after = await firstCard.boundingBox();
  check(
    "A0d3 kéo canvas hẹp hơn khung: sơ đồ không giật vào giữa",
    Math.abs(after.x - before.x) < 2 && Math.abs(after.y - before.y) < 2,
    `lệch ${Math.round(after.x - before.x)}px ngang, ${Math.round(after.y - before.y)}px dọc`,
  );
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(WEB + "/workflow?group=lvl", {
    waitUntil: "domcontentloaded",
  });
  check(
    "A0e chi nhánh Lê Văn Lương có quy trình riêng: bán hàng và nhân sự",
    (await node(page, "sales/erp-sales-orders")
      .waitFor()
      .then(() => true)) &&
      (await node(page, "customers/employees-management").count()) === 1,
  );
  // Thẻ Công nợ theo sổ cái 131/331 trên quy trình Đào Trí (KINDU-6174); Garage là tab Đối chiếu sổ cái (KINDU-6679).
  const DT_DEBTS = "handover/branch:dao-tri:invoice-debts-finance";
  const PQ_LEDGER = "handover/cashflow-garage:ledger";
  await page.goto(WEB + "/workflow?group=vinfast", {
    waitUntil: "domcontentloaded",
  });
  check(
    "A0e2 quy trình Đào Trí có thẻ Công nợ phải thu và phải trả",
    (await node(page, `${DT_DEBTS}:receivable`)
      .waitFor()
      .then(() => true)
      .catch(() => false)) &&
      (await node(page, `${DT_DEBTS}:payable`).count()) === 1,
  );
  await node(page, `${DT_DEBTS}:payable`).locator("a").first().click();
  check(
    "A0e3 bấm thẻ Công nợ phải trả mở trang Công nợ của Đào Trí ở tab Phải trả",
    (await waitUrl(
      page,
      (u) =>
        u.startsWith("/invoice-debts-finance") &&
        u.includes("tab=payable") &&
        decodeURIComponent(u).includes("branch=dao-tri"),
    )) &&
      (await page
        .getByRole("tab", { name: "Phải trả", selected: true })
        .waitFor({ timeout: 15000 })
        .then(() => true)
        .catch(() => false)),
    urlOf(page),
  );
  await page.goto(WEB + "/workflow?group=garage", {
    waitUntil: "domcontentloaded",
  });
  check(
    "A0e4 quy trình Garage có thẻ Đối chiếu sổ cái",
    await node(page, PQ_LEDGER)
      .waitFor()
      .then(() => true)
      .catch(() => false),
  );
  await page.goto(WEB + "/workflow", { waitUntil: "domcontentloaded" });
  await node(page, "sec-accounting").waitFor();
  await node(page, "sec-accounting").locator("a").first().click();
  check(
    "A0b bấm thẻ Kế toán trên sơ đồ công ty mở quy trình Kế toán",
    await waitUrl(page, (u) => u === PROCESS_URL),
    urlOf(page),
  );
  await page.getByRole("button", { name: "Trang chủ" }).first().click();
  await page.getByTestId("ecosystem-node-sec-accounting").waitFor();

  await sectionLabel(page).click();
  check(
    "A1 bấm tên nhóm KẾ TOÁN mở trang quy trình",
    await waitUrl(page, (u) => u === PROCESS_URL),
    urlOf(page),
  );
  await waitCanvasReady(page);
  const xs = [];
  for (const id of STEP_NODES) {
    xs.push((await node(page, id).boundingBox())?.x ?? -1);
  }
  check(
    "A2 đủ 6 bước, xếp từ trái sang phải",
    xs.every((x, i) => x >= 0 && (i === 0 || x > xs[i - 1])),
    xs.map((x) => Math.round(x)).join(" < "),
  );
  const closing = node(page, "closing/missing");
  check(
    "A3 bước Khóa kỳ ghi Chưa hỗ trợ, không có nút mở trang",
    (await closing.getByText("Chưa hỗ trợ").first().isVisible()) &&
      (await closing.locator("a").count()) === 0,
  );
  check(
    "A4 có nguồn chứng từ, hàng Thiết lập và Bản cũ",
    (await node(page, "source/sec-garage").count()) === 1 &&
      (await node(page, "setup/settings-accounts").count()) === 1 &&
      (await node(page, "legacy/cashflow-legacy").count()) === 1,
  );
  check(
    "A4a bước Hạch toán có thẻ Chờ duyệt",
    (await node(page, "posting/approvals").count()) === 1,
  );
  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOTS + "01-trang-quy-trinh.png" });

  await pickIntent(page, "ghep tien", "Ghép tiền đã thu, đã chi với hóa đơn");
  await page.getByTestId("process-intent-detail").waitFor();
  check(
    "A4b chọn câu Ghép tiền: URL ghi intent, thẻ trên đường đi sáng, thẻ khác mờ",
    urlOf(page).includes("intent=match-payment") &&
      (await activeIntent(page)) === "match-payment" &&
      (await opacityOf(page, "classify/cashflow-management:bank")) === "1" &&
      (await opacityOf(page, "netoff/invoice-debts:customers")) === "0.3",
    `${urlOf(page)} | sáng ${await opacityOf(page, "classify/cashflow-management:bank")} | mờ ${await opacityOf(page, "netoff/invoice-debts:customers")}`,
  );
  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOTS + "01b-chon-viec-sang-duong-di.png" });

  await pickIntent(page, "trich truoc", "Trích trước doanh thu, chi phí");
  const detail = page.getByTestId("process-intent-detail");
  await detail.getByText("Chưa hỗ trợ").first().waitFor();
  check(
    "A4c câu chưa có chức năng: ghi Chưa hỗ trợ kèm cách làm tạm, không thẻ nào bị mờ",
    (await detail.getByText("Phần chưa làm được").isVisible()) &&
      (await opacityOf(page, "netoff/invoice-debts:customers")) === "1",
  );

  await pickIntent(page, "duyet", "Duyệt các đề nghị và bút toán đang chờ");
  await detail.getByRole("link", { name: "Mở Chờ duyệt" }).waitFor();
  check(
    "A4d câu Duyệt có nhãn Có, thẻ Chờ duyệt sáng",
    (await detail.getByText("Có", { exact: true }).first().isVisible()) &&
      (await opacityOf(page, "posting/approvals")) === "1" &&
      (await opacityOf(page, "reports/financial-statements-finance:b02")) ===
        "0.3",
    `nhãn ${await detail.getByText("Có", { exact: true }).count()} | sáng ${await opacityOf(page, "posting/approvals")} | mờ ${await opacityOf(page, "reports/financial-statements-finance:b02")}`,
  );
  await page.screenshot({ path: SHOTS + "01c-duyet.png" });
  await detail.getByRole("link", { name: "Mở Chờ duyệt" }).click();
  check(
    "A4e nút Mở Chờ duyệt đưa tới hộp duyệt",
    await waitUrl(page, (u) => u.startsWith("/approvals")),
    urlOf(page),
  );
  await page.goBack();
  await waitCanvasReady(page);

  await node(page, "posting/journal-entries-finance:pending")
    .locator("a")
    .first()
    .click();
  check(
    "A5 thẻ Nhật ký chung mở tab Chờ duyệt",
    await waitUrl(
      page,
      (u) =>
        u.startsWith("/journal-entries-finance") && u.includes("tab=pending"),
    ),
    urlOf(page),
  );

  await page.keyboard.press("Control+k");
  const searchBox = page.getByRole("dialog").getByRole("textbox").first();
  await searchBox.fill("de nghi thanh toan");
  await page.getByTestId("search-group-intent").waitFor();
  await page.screenshot({ path: SHOTS + "02-ctrl-k.png" });
  await page
    .getByRole("dialog")
    .getByText(/đề nghị/i)
    .first()
    .click();
  check(
    "A6 Ctrl+K gõ không dấu ra câu Tôi muốn, chọn thì mở trang quy trình",
    await waitUrl(
      page,
      (u) => u.startsWith("/workflow") && u.includes("intent=payment-request"),
    ),
    urlOf(page),
  );
  await waitCanvasReady(page);
  await detail.waitFor();
  check(
    "A7 câu từ Ctrl+K được chọn sẵn: nhãn Có một phần, thẻ nguồn Garage sáng",
    (await activeIntent(page)) === "payment-request" &&
      (await detail.getByText("Có một phần").first().isVisible()) &&
      (await opacityOf(page, "source/sec-garage")) === "1" &&
      (await opacityOf(page, "netoff/invoice-debts:customers")) === "0.3",
  );
  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOTS + "03-toi-muon.png" });

  await page.getByRole("button", { name: "Sơ đồ toàn công ty" }).click();
  check(
    "A8 nút Sơ đồ toàn công ty quay về tầng 1",
    (await waitUrl(page, (u) => u === "/workflow")) &&
      (await page
        .getByTestId("company-flow-canvas")
        .waitFor()
        .then(() => true)),
    urlOf(page),
  );

  await page.getByRole("button", { name: "Trang chủ" }).first().click();
  await page.getByTestId("ecosystem-node-sec-accounting").waitFor();
  await page.getByTestId("ecosystem-node-sec-accounting").locator("h3").click();
  check(
    "A9 bấm Kế toán ở bản đồ Trang chủ mở trang quy trình",
    await waitUrl(page, (u) => u === PROCESS_URL),
    urlOf(page),
  );
} finally {
  await accountant.close();
}

// B. Nhân viên garage: không có lối vào trên menu, mở thẳng URL thì bị chặn
const staff = await openAs({
  email: "staff@greenwayauto.vn",
  permissions: GARAGE,
});
try {
  const { page } = staff;
  await login(page);
  await page.getByTestId("ecosystem-node-sec-garage").waitFor();
  check(
    "B1 người không có trang Kế toán không thấy lối vào",
    (await sectionLabel(page).count()) === 0,
  );
  await page.goto(WEB + PROCESS_URL, { waitUntil: "domcontentloaded" });
  await page.getByText("403").first().waitFor();
  check(
    "B2 mở thẳng URL thì thấy 403, không có bước nào",
    (await page.getByTestId("process-canvas").count()) === 0 &&
      (await page.getByTestId("process-step-documents").count()) === 0,
  );
} finally {
  await staff.close();
}

// C. Mobile: danh mục có dòng Quy trình đầu nhóm Kế toán, trang xếp một cột
const phone = await openAs({
  email: "ketoan@greenwayauto.vn",
  permissions: ALL,
  width: 390,
  height: 844,
});
try {
  const { page } = phone;
  await login(page);
  await page.getByRole("textbox", { name: "Tìm trang" }).waitFor();
  await page.getByRole("button", { name: "Tất cả" }).first().click();
  await page.getByTestId("mobile-catalog-search-input").waitFor();
  // Mỗi nhóm có một dòng Quy trình: lấy dòng của nhóm Kế toán
  const entry = page
    .locator(
      "xpath=//*[normalize-space(text())='Kế toán' or normalize-space(text())='KẾ TOÁN']/following::button[normalize-space()='Quy trình'][1]",
    )
    .last();
  await entry.waitFor();
  await entry.scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.screenshot({ path: SHOTS + "04-mobile-danh-muc.png" });
  await entry.click();
  check(
    "C1 mobile: dòng Quy trình trong danh mục mở trang quy trình",
    await waitUrl(page, (u) => u === PROCESS_URL),
    urlOf(page),
  );
  await waitProcessReady(page);
  const boxes = [];
  for (const id of STEPS) {
    boxes.push(await page.getByTestId(`process-step-${id}`).boundingBox());
  }
  check(
    "C2 mobile: các bước xếp dọc một cột",
    boxes.every(
      (b, i) => b && (i === 0 || (b.x === boxes[0].x && b.y > boxes[i - 1].y)),
    ),
  );
  await page.getByTestId("process-step-documents").scrollIntoViewIfNeeded();
  await page.screenshot({ path: SHOTS + "05-mobile-quy-trinh.png" });
} finally {
  await phone.close();
}

await browser.close();

// Hướng dẫn cho người dùng cuối; chỉ ghi ra khi mọi bước ở trên PASS, ảnh lấy từ chính lần chạy này.
const GUIDE_MD = `# Hướng dẫn: sơ đồ Quy trình và mục "Tôi muốn…"

Ảnh chụp ngày ${new Date().toLocaleDateString("vi-VN")} từ lần chạy kiểm thử tự động đã đạt, trên môi trường thử (dữ liệu giả lập).

Ví dụ xuyên suốt: chị Lan (kế toán) mới nhận việc. Chị cần biết chứng từ đi qua những đâu, và hôm nay phải ghép tiền khách chuyển khoản với hóa đơn nhưng chưa biết vào menu nào.

## Giải thích trước khi bấm

Trang Quy trình có hai tầng, đều đọc từ trái sang phải:

| Tầng | Cho biết | Mở bằng cách |
| --- | --- | --- |
| Sơ đồ toàn công ty | Công ty có những phòng ban nào, mỗi phòng ban dùng phân hệ gì, đơn vị con dùng riêng phần nào và số liệu dồn về Kế toán ra sao | Mục **Quy trình** trên menu, ngay dưới Trang chủ |
| Quy trình của đơn vị con | Một đơn vị (Garage, VinFast, chi nhánh Lê Văn Lương) làm việc qua những bước nào, phòng ban nào làm bước nào | Thẻ **Hạch toán …** của đơn vị ở dải Kế toán, hoặc bấm chữ **GARAGE**, **VINFAST** trên menu |
| Quy trình Kế toán | Chứng từ từ đâu tới, đi qua 6 bước nào, mỗi bước làm ở trang nào | Bấm chữ **KẾ TOÁN** trên menu, hoặc thẻ **Kế toán** ở sơ đồ toàn công ty |

Mỗi câu "Tôi muốn…" có một nhãn:

- **Có**: làm được trọn vẹn trên phần mềm.
- **Có một phần**: làm được một phần, phần còn lại ghi trong khung "Phần chưa làm được".
- **Chưa hỗ trợ**: phần mềm chưa có chức năng này, trang chỉ ghi cách làm tạm.

## 1. Xem sơ đồ toàn công ty

Sơ đồ là một bảng. **Cột** là phòng ban: Kinh doanh, Mua hàng, Kho, Sản xuất lắp ráp, Hành chính nhân sự. **Hàng trên cùng** là công ty tổng, mỗi ô liệt kê các phân hệ của phòng ban đó.

Bên dưới là khung **Đơn vị con**. Mỗi đơn vị gắn với một chi nhánh và chỉ dùng riêng một phần các phân hệ của công ty: **Garage** (chi nhánh Phổ Quang) có dịch vụ, mua hàng, kho và chăm sóc khách; **VinFast** (chi nhánh Đào Trí) có phụ tùng; **Lê Văn Lương** chỉ có bán hàng (không xuất hóa đơn) và nhân sự. Thẻ của đơn vị nằm thẳng cột với phân hệ tổng cùng loại, nối bằng **nét chấm**. Ví dụ Đơn mua hàng của công ty nối xuống Mua hàng Garage.

Dưới cùng là dải **Kế toán trung tâm**. Mỗi đơn vị có một thẻ **Hạch toán …** (sổ riêng). Sổ của các đơn vị cộng vào **Kế toán công ty**, rồi ra **Báo cáo tài chính**. Mũi tên nét liền là chứng từ thật sự chuyển giữa hai trang; nét đứt là số liệu của đơn vị chuyển về sổ khi chưa có liên kết chứng từ.

Bấm thẻ phân hệ để mở trang. Bấm **Kế toán công ty** để xem quy trình Kế toán, bấm **Hạch toán Garage** để xem quy trình con của Garage. Thẻ mờ có ổ khóa là trang bạn chưa có quyền.

![Sơ đồ toàn công ty](00-so-do-cong-ty.png)

Sơ đồ hòa vào nền trang ở cả giao diện sáng và tối:

![Sơ đồ toàn công ty, giao diện tối](00a-so-do-cong-ty-toi.png)

Quy trình con của Garage: mỗi cột là một phòng ban của Garage (Dịch vụ, Mua hàng, Kho, Kế toán đơn vị, Chăm sóc khách), mỗi hàng là một bước, đọc từ trên xuống từ lúc tiếp nhận xe tới lúc hóa đơn về kế toán công ty.

![Quy trình con của Garage](00b-quy-trinh-garage.png)

## 2. Đọc quy trình Kế toán

Cột đầu **Nguồn chứng từ** là các phân hệ đưa chứng từ sang. Sáu cột tiếp theo là sáu bước: Chứng từ, Phân loại, Cấn trừ, Hạch toán, Báo cáo, Khóa kỳ. Bấm nút mũi tên trên một thẻ là mở đúng trang, đúng tab của bước đó. Ví dụ thẻ **Nhật ký chung** ở bước Hạch toán mở thẳng tab bút toán chờ duyệt.

- Bước **Khóa kỳ** ghi **Chưa hỗ trợ**: phần mềm chưa có chức năng khóa sổ, kết chuyển.
- Hàng **Thiết lập** là các danh mục khai báo một lần. Hàng **Bản cũ** chỉ để tra cứu số liệu cũ, không nhập mới ở đó.
- Bấm chuột phải vào thẻ để xem hướng dẫn của trang đó.

![Quy trình Kế toán](01-trang-quy-trinh.png)

## 3. Chọn việc muốn làm để thấy đường đi

Chị Lan bấm ô **Chọn việc bạn muốn làm để xem đường đi** phía trên sơ đồ, gõ \`ghep tien\` (không cần dấu) rồi chọn **Ghép tiền đã thu, đã chi với hóa đơn**.

Các thẻ cần dùng và mũi tên dẫn tới chúng sáng lên, phần còn lại mờ đi. Khung bên dưới sơ đồ ghi các bước thao tác và có nút mở từng trang. Bấm dấu **x** trong ô chọn để bỏ chọn.

![Chọn việc, đường đi sáng lên](01b-chon-viec-sang-duong-di.png)

## 4. Tìm việc bằng Ctrl+K từ bất kỳ trang nào

Bấm **Ctrl+K**, gõ \`de nghi thanh toan\`. Dưới nhóm **TÔI MUỐN…** hiện câu **Tạo đề nghị mua hàng, dịch vụ để sếp duyệt**. Bấm vào câu đó (hoặc nhấn Enter).

![Ctrl+K tìm câu Tôi muốn](02-ctrl-k.png)

Trang Quy trình mở ra với câu đó đã chọn sẵn. Câu này có nhãn **Có một phần**: đề nghị mua của xưởng làm ở Mua hàng Garage (thẻ nguồn **Garage** sáng lên), còn khoản mua ngoài xưởng thì khung **Phần chưa làm được** ghi cách làm tạm.

![Câu đã chọn từ Ctrl+K](03-toi-muon.png)

## 5. Sếp muốn duyệt thì vào đâu

Chọn câu **Duyệt các đề nghị và bút toán đang chờ**. Thẻ **Chờ duyệt** ở bước Hạch toán sáng lên; bấm **Mở Chờ duyệt** để tới hộp gom mọi chứng từ đang chờ bạn. Xem thêm \`HUONG-DAN-HOP-DUYET.md\`.

![Câu Duyệt, thẻ Chờ duyệt sáng lên](01c-duyet.png)

## 6. Trên điện thoại

Bấm nút tròn ở giữa thanh dưới để mở **Danh mục phân hệ**, kéo tới nhóm **KẾ TOÁN** và bấm dòng **Quy trình** ở đầu nhóm.

![Dòng Quy trình trong danh mục](04-mobile-danh-muc.png)

Điện thoại không vẽ sơ đồ. Trang xếp mục **Tôi muốn…** và các bước thành một cột, kéo xuống để xem lần lượt.

![Trang Quy trình trên điện thoại](05-mobile-quy-trinh.png)

## Khi bị chặn

| Bạn thấy | Nguyên nhân | Cách xử lý |
| --- | --- | --- |
| Trang báo **403** khi mở Quy trình Kế toán | Tài khoản không có quyền với trang nào của nhóm Kế toán | Nhờ quản trị cấp quyền |
| Thẻ mờ, có ổ khóa, ghi "Bạn chưa có quyền mở trang này" | Thiếu quyền với riêng trang đó | Nhờ quản trị cấp quyền |
| Thẻ ghi **Chưa hỗ trợ** | Phần mềm chưa có chức năng cho bước đó | Làm theo cách tạm trong câu "Tôi muốn…" tương ứng |
| Không thấy chữ KẾ TOÁN trên menu | Tài khoản không có trang kế toán nào | Nhờ quản trị cấp quyền |

## Lưu ý

- Đợt này chỉ nhóm Kế toán có sơ đồ quy trình chi tiết. Trên sơ đồ toàn công ty, bấm phân hệ khác sẽ mở trang chính của phân hệ đó.
- Sơ đồ không hiện số việc đang tồn ở từng bước. Số chứng từ chờ duyệt xem ở **Chờ duyệt**.
- Các việc chưa có trên phần mềm: trích trước doanh thu và chi phí, nhập số dư đầu kỳ, khóa sổ và kết chuyển cuối kỳ, đề nghị thanh toán cho khoản mua ngoài xưởng.
`;

if (results.some((ok) => !ok)) {
  console.error("E2E FAILED");
  process.exit(1);
}
writeFileSync(SHOTS + "HUONG-DAN-QUY-TRINH-KE-TOAN.md", GUIDE_MD);
console.log(`ALL ${results.length} E2E CHECKS PASSED`);
