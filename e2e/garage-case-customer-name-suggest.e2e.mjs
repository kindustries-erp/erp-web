// E2E gợi ý ở ô "Khách hàng" của drawer tạo phiếu dịch vụ (/cases-garage). Chỉ đọc, không lưu.
// A. Lấy qua API một khách đã từng sửa chữa (phiếu có tên, SĐT, biển số) và một khách danh bạ chưa có phiếu nào.
// B. Gõ tên (bỏ dấu): gọi `GET /cases-garage/customer-suggest`, gợi ý "Tên · Biển số", phiếu mới nhất trước.
// C. Chọn: điền khách và xe từ phiếu cũ; gõ đè tên vẫn giữ khách đang gắn.
// D. Đang nhập biển số xe khác rồi chọn khách: chỉ điền khách, giữ biển số.
// E. Khách chưa có phiếu vẫn gợi ý từ danh bạ "Tên · SĐT".
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_CHROME_PATH, E2E_API_URL, E2E_WEB_URL.
// Chạy: bun run e2e:garage-case-customer-name-suggest
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

const API = resolveApiUrl();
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
    `${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + String(detail).slice(0, 160) : ""}`,
  );
};
const shot = (page, name) =>
  page.screenshot({ path: `${SHOTS}gcname-${name}.png` }).catch(() => {});

const login = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const token = (await login.json()).data?.accessToken;
check("A0 đăng nhập API", Boolean(token));
const get = async (path) => {
  const res = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await res.json();
  return body.data ?? body;
};
const noAccent = (v) =>
  v
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase();
const pastOf = (name) =>
  get(`/api/v2/cases-garage/customer-suggest?q=${encodeURIComponent(name)}`);
const phoneShown = (phone) =>
  `+84 ${phone.slice(2, 5)} ${phone.slice(5, 8)} ${phone.slice(8)}`;
const hasPhone = (phone) => /^84\d{9}$/.test(phone ?? "");

// Khách đã sửa chữa: lấy đúng dòng đầu của gợi ý để so với màn hình.
const cases = await get(
  "/api/v2/cases-garage?page=1&pageSize=50&sort=-issuedAt",
);
let query = "";
let past = null;
for (const c of cases.items ?? []) {
  if (!c.customerName || /E2E/i.test(c.customerName)) continue;
  query = noAccent(c.customerName.trim());
  const [top] = await pastOf(query);
  if (top?.licensePlate && hasPhone(top.customerPhone)) {
    past = top;
    break;
  }
}
check("A1 có khách đã từng sửa chữa", Boolean(past), past?.caseCode);
const wide = await pastOf("ng");
const times = wide.map((s) => (s.issuedAt ? Date.parse(s.issuedAt) : 0));
check(
  "A2 gợi ý xếp phiếu mới nhất trước",
  times.length > 1 && times.every((v, i) => !i || v <= times[i - 1]),
  wide.map((s) => s.caseCode).join(","),
);
const directory = await get("/api/v2/customers-garage?page=1&pageSize=50");
let fresh = null;
for (const c of directory.items ?? (Array.isArray(directory) ? directory : []))
  if (
    c.name?.trim().length >= 4 &&
    hasPhone(c.phone) &&
    !(await pastOf(c.name.trim())).length
  ) {
    fresh = c;
    break;
  }
if (!past) process.exit(1);

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const page = await (
  await browser.newContext({ viewport: { width: 1600, height: 1000 } })
).newPage();
page.setDefaultTimeout(25000);
try {
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForFunction(
    () => !document.querySelector("input[type=password]"),
    null,
    { timeout: 30000 },
  );
  const openNew = async () => {
    await page.goto("about:blank");
    await page.goto(`${WEB}/cases-garage?tab=cases&open=new`, {
      waitUntil: "domcontentloaded",
    });
    await drawer.waitFor({ timeout: 40000 });
  };
  const drawer = page
    .locator('[role="dialog"]')
    .filter({ hasText: "Phiếu dịch vụ mới" })
    .first();
  const field = (label) => drawer.locator(`[aria-label="${label}"]`).first();
  // Ô ít nhập nằm trong drawer "Thông tin khác" mở đè lên phiếu.
  const more = page.getByTestId("garage-case-entry-more");
  const openMore = async () => {
    await drawer.getByRole("button", { name: /^Thông tin khác(?!h)/ }).click();
    await more.waitFor();
  };
  const closeMore = async () => {
    await page
      .getByRole("button", { name: "Xong", exact: true })
      .last()
      .click();
    await more.waitFor({ state: "hidden" });
  };
  const moreValue = (label) =>
    more.locator(`[aria-label="${label}"]`).first().inputValue();

  const name = field("Khách hàng");
  const plate = field("Biển số xe");
  const optionOf = (label) => page.getByText(label, { exact: true }).first();
  const pastLabel = `${past.customerName} · ${past.licensePlate}`;

  // B. gõ tên → khách đã từng sửa chữa
  await openNew();
  const suggestReq = page.waitForResponse(
    (r) =>
      r.url().includes("/cases-garage/customer-suggest") &&
      new URL(r.url()).searchParams.get("q") === query,
  );
  await name.click();
  await name.pressSequentially(query, { delay: 30 });
  check("B1 gọi customer-suggest theo tên bỏ dấu", (await suggestReq).ok());
  await optionOf(pastLabel).waitFor({ timeout: 10000 });
  const first = await page.getByRole("option").first().innerText();
  check(
    "B2 dòng đầu là phiếu mới nhất, có mã phiếu cũ",
    first.includes(past.licensePlate) && first.includes(past.caseCode),
    past.caseCode,
  );
  await shot(page, "B-suggest");

  // C. chọn → điền khách và xe
  await optionOf(pastLabel).click();
  await page.waitForTimeout(1200);
  const phone = (await field("Số điện thoại").inputValue()).replace(/\D/g, "");
  check(
    "C1 điền tên, SĐT và biển số từ phiếu cũ",
    (await name.inputValue()) === past.customerName &&
      phone === past.customerPhone.slice(2) &&
      (await plate.inputValue()) === past.licensePlate,
  );
  await openMore();
  const code = await moreValue("Mã khách hàng");
  await closeMore();
  await shot(page, "C-picked");
  await name.fill("Tên in khác E2E");
  await openMore();
  check(
    "C2 gõ đè tên vẫn giữ mã khách đang gắn",
    (await moreValue("Mã khách hàng")) === code,
    code,
  );
  await closeMore();

  // D. đang nhập xe khác → giữ biển số
  await openNew();
  await plate.fill("99Z-E2E.99");
  await plate.press("Tab");
  await name.click();
  await name.pressSequentially(query, { delay: 30 });
  await optionOf(pastLabel).click();
  await page.waitForTimeout(1200);
  check(
    "D1 đang nhập biển số khác: điền khách, giữ biển số",
    (await name.inputValue()) === past.customerName &&
      (await plate.inputValue()) === "99Z-E2E.99",
    await plate.inputValue(),
  );

  // E. khách chưa có phiếu
  if (fresh) {
    await openNew();
    await name.click();
    await name.pressSequentially(fresh.name.trim(), { delay: 30 });
    await optionOf(`${fresh.name} · ${phoneShown(fresh.phone)}`).click();
    await page.waitForTimeout(500);
    await openMore();
    check(
      "E1 khách chưa có phiếu vẫn chọn được từ danh bạ",
      (await moreValue("Mã khách hàng")) === fresh.code,
      fresh.code,
    );
  } else console.log("SKIP  E1 không có khách danh bạ nào chưa có phiếu");
} catch (err) {
  await shot(page, "error");
  check("lỗi không mong đợi", false, err instanceof Error ? err.message : err);
} finally {
  await browser.close();
}
const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
