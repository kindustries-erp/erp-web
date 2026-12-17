// E2E Khách hàng garage (/garage-customer-profiles):
// - Menu "Khách hàng garage" hiện theo quyền garage_customers:read, không cần email admin
//   (tài khoản test ai-test-admin@example.com không phải email admin).
// - Tạo khách cá nhân có CCCD và khách công ty có MST qua drawer; API lưu đúng loại và xóa field của loại kia.
// - MST trùng khách khác bị chặn (toast lỗi trên UI và 409 qua API).
// Cấu hình qua biến môi trường (xem erp-web/.agents/skills/erp-e2e-playwright/SKILL.md):
//   E2E_WEB_URL, E2E_API_URL (mặc định suy từ PORT API trong erp-api/.env, xem e2e-ports.mjs)
//   E2E_PASSWORD     (BẮT BUỘC; không hardcode)
//   E2E_ADMIN_EMAIL  (mặc định ai-test-admin@example.com)
//   E2E_CHROME_PATH  (mặc định /usr/bin/google-chrome)
// Ghi DB: tạo 2 khách thử (SĐT 9xxxxxxxx ngẫu nhiên), xóa mềm ở finally. Không chạy trên DB production.
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

const WEB = resolveWebUrl();
const API = resolveApiUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
const ROUTE = "/api/v2/garage-customers";
const STAMP = String(Date.now()).slice(-8);
const PERSON_PHONE = "97" + STAMP.slice(-7);
const COMPANY_PHONE = "98" + STAMP.slice(-7);
const DUP_PHONE = "99" + STAMP.slice(-7);
const CCCD = "0010" + STAMP;
const MST = "03" + STAMP;
if (!PASSWORD) {
  console.error(
    "Thiếu E2E_PASSWORD. Đặt mật khẩu tài khoản test rồi chạy lại.",
  );
  process.exit(2);
}
const SHOTS = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });

const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 160) : ""}`,
  );
};
const shot = (page, name) => page.screenshot({ path: `${SHOTS}${name}.png` });
const seen = (loc, timeout = 15000) =>
  loc
    .first()
    .waitFor({ timeout })
    .then(() => true)
    .catch(() => false);

async function apiToken() {
  const r = await fetch(`${API}/api/v2/auth-sessions/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  return (await r.json()).data?.accessToken;
}
const api = async (token, method, path, body) => {
  const r = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await r.json().catch(() => ({}));
  return { status: r.status, data: json?.data ?? json };
};
/** Khách theo SĐT (poll vài giây vì request lưu có thể về sau thao tác UI). */
async function findByPhone(token, local) {
  for (let i = 0; i < 10; i++) {
    const r = await api(token, "GET", `${ROUTE}/lookup?phone=0${local}`);
    if (r.data?.id) return r.data;
    await new Promise((res) => setTimeout(res, 500));
  }
  return null;
}

/** Mở drawer Thêm khách, điền form theo loại, bấm Lưu. */
async function createViaDrawer(page, { company, name, phone, doc }) {
  await page
    .getByRole("button", { name: "Thêm khách hàng", exact: true })
    .click();
  const drawer = page.getByRole("dialog").last();
  await drawer.waitFor({ timeout: 10000 });
  if (company) {
    await drawer.getByRole("radio", { name: "Công ty" }).click();
    await drawer.getByLabel("Tên công ty", { exact: true }).fill(name);
    await drawer.getByLabel("Mã số thuế", { exact: true }).fill(doc);
  } else {
    await drawer.getByLabel("Tên khách hàng", { exact: true }).fill(name);
    await drawer.getByLabel("CCCD", { exact: true }).fill(doc);
  }
  await drawer.getByLabel("Số điện thoại", { exact: true }).fill(phone);
  await drawer.getByRole("button", { name: "Lưu", exact: true }).click();
  return drawer;
}

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const createdIds = [];
let token = null;

try {
  const page = await (
    await browser.newContext({ viewport: { width: 1440, height: 900 } })
  ).newPage();
  token = await apiToken();
  check("Đăng nhập API tài khoản test", !!token);

  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.locator("input[type=email]").first().waitFor({ timeout: 20000 });
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page
    .locator("input[type=password]")
    .first()
    .waitFor({ state: "detached", timeout: 20000 });

  // 1. Menu theo quyền (tài khoản test không phải email admin)
  // Mục sidebar là nút (không có href): tìm theo nhãn rồi bấm
  const menu = page
    .locator("nav, aside")
    .getByText("Khách hàng garage", { exact: true });
  check("Sidebar có menu Khách hàng garage", await seen(menu, 20000));
  await menu.first().click();
  check(
    "Bấm menu chuyển tới /garage-customer-profiles",
    await page
      .waitForURL(/\/garage-customer-profiles/, { timeout: 15000 })
      .then(() => true)
      .catch(() => false),
    page.url(),
  );
  check(
    "Mở trang Khách hàng garage (không bị NotFound)",
    await seen(
      page.getByRole("button", { name: "Thêm khách hàng", exact: true }),
      30000,
    ),
  );
  check(
    "Bảng có cột Loại khách",
    await seen(page.getByText("Loại khách", { exact: true }), 15000),
  );
  await shot(page, "garage-customers-list");

  // 2. Khách cá nhân có CCCD
  await createViaDrawer(page, {
    company: false,
    name: `E2E Cá nhân ${STAMP}`,
    phone: PERSON_PHONE,
    doc: CCCD,
  });
  const person = await findByPhone(token, PERSON_PHONE);
  if (person?.id) createdIds.push(person.id);
  check(
    "Tạo khách cá nhân: loại INDIVIDUAL, lưu CCCD, MST rỗng",
    person?.customerType === "INDIVIDUAL" &&
      person?.identityNumber === CCCD &&
      person?.taxCode === null,
    JSON.stringify(person ?? {}),
  );

  // 3. Khách công ty có MST
  await page.waitForTimeout(800);
  await createViaDrawer(page, {
    company: true,
    name: `E2E Công ty ${STAMP}`,
    phone: COMPANY_PHONE,
    doc: MST,
  });
  const company = await findByPhone(token, COMPANY_PHONE);
  if (company?.id) createdIds.push(company.id);
  check(
    "Tạo khách công ty: loại COMPANY, lưu MST, không CCCD/ngày sinh",
    company?.customerType === "COMPANY" &&
      company?.taxCode === MST &&
      company?.identityNumber === null &&
      company?.birthDate === null,
    JSON.stringify(company ?? {}),
  );

  // 4. MST trùng: UI báo lỗi, API trả 409
  await page.waitForTimeout(800);
  const dupDrawer = await createViaDrawer(page, {
    company: true,
    name: `E2E Trùng MST ${STAMP}`,
    phone: DUP_PHONE,
    doc: MST,
  });
  check(
    "UI báo MST đã thuộc khách khác",
    await seen(page.getByText(/Mã số thuế đã thuộc khách/), 10000),
  );
  await shot(page, "garage-customers-dup-tax");
  check("Không tạo khách trùng MST", !(await findByPhone(token, DUP_PHONE)));
  await dupDrawer.press("Escape").catch(() => {});
  const dupApi = await api(token, "POST", ROUTE, {
    name: "E2E Trùng MST API",
    phone: `84${DUP_PHONE}`,
    customerType: "COMPANY",
    taxCode: MST,
  });
  check("API trả 409 khi trùng MST", dupApi.status === 409, dupApi.status);

  // 5. Bảng hiện badge Công ty sau khi tải lại
  await page.reload({ waitUntil: "domcontentloaded" });
  check(
    "Bảng hiện badge Công ty",
    await seen(page.getByText("Công ty", { exact: true }), 20000),
  );
} catch (error) {
  check("Không có lỗi ngoài dự kiến", false, error?.message ?? error);
} finally {
  if (token) {
    for (const id of createdIds) {
      const r = await api(token, "DELETE", `${ROUTE}/${id}`);
      check(`Dọn dữ liệu: xóa mềm khách ${id}`, r.status < 300, r.status);
    }
  }
  await browser.close();
  const failed = results.filter((r) => !r.pass).length;
  console.log(`\n${results.length - failed}/${results.length} PASS`);
  process.exit(failed ? 1 : 0);
}
