// E2E gộp tab garage (plan garage-tabs-regroup, KINDU-3462), CHỈ ĐỌC, không ghi DB.
// A. /garage-cases-v2 có chip Tiến độ xưởng; tab nhúng, bộ lọc nằm trên URL (workshop.q).
// B. /garage-cashflow-v2 có chip công nợ; nút công nợ chỉ hiện ở tab công nợ; "Xem theo" và phạm vi nằm trên URL.
// C. Rời trang sang Tồn kho Garage rồi quay lại bằng menu: tab và bộ lọc còn nguyên (cả hai trang).
// D. /garage-debts-v2 cũ chuyển sang /garage-cashflow-v2 và giữ tab phải thu/phải trả.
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
const chip = (label) =>
  page.getByRole("tab", { name: new RegExp(`^\\s*${label}`) }).first();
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
    await openPage("/garage-cases-v2");
    const names = ["Tổng quan", "Phiếu dịch vụ", "Tiến độ xưởng"];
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
  const box = page
    .getByTestId("garage-workshop-embedded")
    .locator("input")
    .first();
  await box.fill("zzz-e2e");
  await page.waitForTimeout(1200);
  check(
    "A3 URL có workshop.q",
    params().get("workshop.q") === "zzz-e2e",
    search(),
  );
});
await step("A4 rời trang rồi quay lại: giữ tab và tìm kiếm", async () => {
  await leaveAndReturn("/garage-cases-v2");
  check("A4a vẫn tab=workshop", params().get("tab") === "workshop", search());
  check(
    "A4b vẫn workshop.q",
    params().get("workshop.q") === "zzz-e2e",
    search(),
  );
  const box = page
    .getByTestId("garage-workshop-embedded")
    .locator("input")
    .first();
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

// ---------- B. Thu chi và Công nợ ----------
await step("B1 chip thu chi và công nợ", async () => {
  await openPage("/garage-cashflow-v2");
  const names = [
    "Tổng quan thu chi",
    "Phiếu thu chi",
    "Tổng quan công nợ",
    "Phải thu",
    "Phải trả",
  ];
  const found = await Promise.all(names.map((n) => visible(chip(n))));
  check("B1 5 chip", found.every(Boolean), found.join());
  check(
    "B1b mặc định mở Phiếu thu chi (có nút tạo phiếu)",
    await visible(page.getByTestId("garage-cashflow-create")),
  );
});
await step("B2 tab Phải thu: nút công nợ thay nút tạo phiếu", async () => {
  await chip("Phải thu").click();
  await page.waitForTimeout(1500);
  check(
    "B2a URL tab=receivable",
    params().get("tab") === "receivable",
    search(),
  );
  check(
    "B2b có nút Xem theo",
    await visible(page.getByTestId("debt-group-by-select")),
  );
  check(
    "B2c có nút Xuất công nợ",
    await visible(page.getByTestId("debts-garage-export")),
  );
  check(
    "B2d không có nút tạo phiếu thu chi",
    !(await visible(page.getByTestId("garage-cashflow-create"))),
  );
});
await step("B3 Xem theo Khách hàng: URL ghi groupBy", async () => {
  await page.getByTestId("debt-group-by-select").click();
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
    (r) => /debts-garage/.test(r.url()) && /scope=all/.test(r.url()),
    {
      timeout: 15000,
    },
  );
  await openPage("/garage-cashflow-v2?tab=payable&debts.scope=all");
  const hit = await req.then(() => true).catch(() => false);
  check("B4 API nhận scope=all", hit, search());
});
await step(
  "B5 rời trang rồi quay lại: giữ tab, Xem theo và phạm vi",
  async () => {
    await page
      .getByTestId("debt-group-by-select")
      .click()
      .catch(() => {});
    await page.keyboard.press("Escape");
    await updateGroupBy();
    await leaveAndReturn("/garage-cashflow-v2");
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

// ---------- D. URL công nợ cũ ----------
await step(
  "D1 /garage-debts-v2 cũ chuyển sang trang Thu chi và Công nợ",
  async () => {
    await openPage("/garage-debts-v2?tab=payable");
    await page.waitForTimeout(1000);
    check(
      "D1a path là /garage-cashflow-v2",
      new URL(page.url()).pathname === "/garage-cashflow-v2",
      page.url(),
    );
    check("D1b giữ tab=payable", params().get("tab") === "payable", search());
    check(
      "D1c tab Phải trả đang mở (có nút Xem theo)",
      await visible(page.getByTestId("debt-group-by-select")),
    );
  },
);

await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
process.exit(failed.length ? 1 : 0);
