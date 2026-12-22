// E2E ô "Cố vấn dịch vụ" (Thông tin chung) trong drawer tạo phiếu dịch vụ (/cases-garage). Chỉ đọc, không lưu.
// A. Lấy hồ sơ người đăng nhập (`GET /api/v2/auth-sessions/profile`) và một nhân viên đang làm khác
//    (`GET /api/v2/employees?status=ACTIVE`).
// B. Mở "Phiếu dịch vụ mới": ô chọn "Cố vấn dịch vụ" (role combobox) hiện sẵn tên người đăng nhập
//    (tài khoản chưa gắn nhân viên thì là email).
// C. Mở ô chọn: gọi `GET /api/v2/employees` với `status=ACTIVE`; gõ tên nhân viên khác thì gọi lại với `search`,
//    chọn nhân viên đó thì ô hiện tên mới.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_CHROME_PATH, E2E_API_URL, E2E_WEB_URL.
// Chạy: bun run e2e:garage-case-advisor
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
  page.screenshot({ path: `${SHOTS}gcadv-${name}.png` }).catch(() => {});

const login = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const token = (await login.json()).data?.accessToken;
check("A0 đăng nhập API", Boolean(token));
if (!token) process.exit(1);
const get = (path) =>
  fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  }).then((r) => r.json());

const profileRes = await get("/api/v2/auth-sessions/profile");
const profile = profileRes.data ?? profileRes;
const myName = profile.employee?.fullName ?? profile.email;
const myCode = profile.employee?.employeeCode ?? "";
check("A1 hồ sơ người đăng nhập", Boolean(myName), `${myName} ${myCode}`);
const employees = await get(
  "/api/v2/employees?status=ACTIVE&page=1&pageSize=30",
);
const other = (employees.items ?? []).find(
  (e) => e.employeeCode !== myCode && e.fullName && e.fullName !== myName,
);
check("A2 có nhân viên đang làm khác để chọn", Boolean(other), other?.fullName);
if (!other) process.exit(1);

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const page = await (
  await browser.newContext({ viewport: { width: 1600, height: 1000 } })
).newPage();
page.setDefaultTimeout(25000);
const isEmployeesList = (r) =>
  new URL(r.url()).pathname === "/api/v2/employees" &&
  r.request().method() === "GET";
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
  const firstList = page.waitForResponse(isEmployeesList, { timeout: 40000 });
  await page.goto(`${WEB}/cases-garage?tab=cases&open=new`, {
    waitUntil: "domcontentloaded",
  });
  const drawer = page
    .locator('[role="dialog"]')
    .filter({ hasText: "Phiếu dịch vụ mới" })
    .first();
  await drawer.waitFor({ timeout: 40000 });

  // B. mặc định là người đăng nhập
  const advisor = drawer.getByRole("combobox", { name: "Cố vấn dịch vụ" });
  await advisor.waitFor();
  const shown = (await advisor.innerText()).trim();
  check(
    "B1 ô Cố vấn là ô chọn, mặc định người đăng nhập",
    shown === myName,
    shown,
  );
  await shot(page, "B-default");

  // C. danh sách nhân viên đang làm, tìm và chọn người khác
  const res = await firstList;
  check(
    "C1 tải danh sách nhân viên đang làm",
    res.status() === 200 &&
      new URL(res.url()).searchParams.get("status") === "ACTIVE",
    res.url(),
  );
  await advisor.click();
  const term = other.fullName.split(" ").slice(-1)[0];
  const searchReq = page.waitForResponse(
    (r) =>
      isEmployeesList(r) &&
      new URL(r.url()).searchParams.get("search") === term,
  );
  await page.getByLabel("Tìm theo tên hoặc mã nhân viên").fill(term);
  check(
    "C2 gõ tìm gọi API theo từ khóa",
    (await searchReq).status() === 200,
    term,
  );
  const option = page
    .getByRole("option", { name: new RegExp(other.fullName) })
    .first();
  await option.waitFor({ timeout: 10000 });
  await shot(page, "C-options");
  await option.click();
  await page.waitForTimeout(300);
  const picked = (await advisor.innerText()).trim();
  check(
    "C3 chọn nhân viên khác thì ô hiện tên mới",
    picked === other.fullName,
    picked,
  );
  await shot(page, "C-picked");
} catch (err) {
  await shot(page, "error");
  check("lỗi không mong đợi", false, err instanceof Error ? err.message : err);
} finally {
  await browser.close();
}
const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
