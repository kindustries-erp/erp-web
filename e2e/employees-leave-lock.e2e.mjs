// E2E: nhân viên nghỉ việc thì tài khoản liên kết bị khóa và đăng xuất ngay; đi làm lại không tự mở;
// hồ sơ người dùng lấy chức danh và tên phòng ban theo nhân viên.
// Dữ liệu test: nhân viên "E2E Nghỉ việc <tag>" (xóa mềm cuối bài) và tài khoản `e2e-leave-<tag>@example.com`
// (không có API xóa tài khoản: để ở trạng thái khóa, dọn bằng SQL nếu cần). KHÔNG chạy trên DB production.
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

const API = resolveApiUrl();
const WEB = resolveWebUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const ADMIN = process.env.E2E_TAO_EMAIL ?? "ai-test-tao@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
if (!PASSWORD) {
  console.error("Thiếu E2E_PASSWORD.");
  process.exit(2);
}
const SHOTS = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });
const TAG = Date.now();
const NAME = `E2E Nghỉ việc ${TAG}`;
const USER_EMAIL = `e2e-leave-${TAG}@example.com`;
const USER_PASSWORD = `E2e#${TAG}pw`;
const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 160) : ""}`,
  );
};

async function call(token, method, path, body) {
  const r = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, data: await r.json().catch(() => ({})) };
}
async function login(email, password) {
  const r = await fetch(`${API}/api/v2/auth-sessions/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await r.json().catch(() => ({}));
  return { status: r.status, token: data?.data?.accessToken ?? "" };
}
async function step(name, fn) {
  try {
    await fn();
  } catch (error) {
    check(name, false, error?.message ?? error);
  }
}

const admin = await login(ADMIN, PASSWORD);
if (!admin.token) {
  console.error(`Đăng nhập API thất bại: ${admin.status}`);
  process.exit(2);
}
const asAdmin = (method, path, body) => call(admin.token, method, path, body);

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
});
const adminPage = await browser.newPage({
  viewport: { width: 1440, height: 900 },
});
const userPage = await (await browser.newContext()).newPage();
const uiLogin = async (page, email, password) => {
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.fill("input[type=email]", email);
  await page.fill("input[type=password]", password);
  await page.click("button[type=submit]");
};

let employeeId = "";
let userId = "";
try {
  await step("A. chuẩn bị nhân viên và tài khoản liên kết", async () => {
    const emp = await asAdmin("POST", "/api/v2/employees", {
      fullName: NAME,
      jobTitle: "Kế toán E2E",
      department: "BOARD",
      status: "ACTIVE",
    });
    employeeId = emp.data?.data?.id ?? "";
    const user = await asAdmin("POST", "/api/v2/users-management", {
      email: USER_EMAIL,
      password: USER_PASSWORD,
      employeeId,
    });
    userId = user.data?.data?.id ?? "";
    check(
      "A1 tạo nhân viên và tài khoản liên kết",
      employeeId && userId,
      `${emp.status}/${user.status}`,
    );
  });

  let userToken = "";
  await step("B. hồ sơ người dùng theo nhân viên", async () => {
    userToken = (await login(USER_EMAIL, USER_PASSWORD)).token;
    const profile = await call(
      userToken,
      "GET",
      "/api/v2/auth-sessions/profile",
    );
    const emp = profile.data?.data?.employee;
    check(
      "B1 profile trả chức danh và tên phòng ban",
      emp?.jobTitle === "Kế toán E2E" &&
        emp?.departmentLabel === "Ban Giám đốc",
      JSON.stringify({
        jobTitle: emp?.jobTitle,
        departmentLabel: emp?.departmentLabel,
      }),
    );
    check(
      "B2 họ tên hồ sơ lấy theo nhân viên",
      profile.data?.data?.fullName === NAME,
      profile.data?.data?.fullName,
    );
    await uiLogin(userPage, USER_EMAIL, USER_PASSWORD);
    await userPage.waitForFunction(
      () => !document.querySelector("input[type=password]"),
      null,
      { timeout: 30000 },
    );
    check("B3 người dùng đăng nhập được trên web", true);
    await userPage.waitForTimeout(2000);
    await userPage.screenshot({
      path: `${SHOTS}leave-lock-1-user-logged-in.png`,
    });
  });

  await step("C. admin chuyển nhân viên sang nghỉ việc qua UI", async () => {
    await uiLogin(adminPage, ADMIN, PASSWORD);
    await adminPage.waitForFunction(
      () => !document.querySelector("input[type=password]"),
      null,
      { timeout: 30000 },
    );
    await adminPage.goto(`${WEB}/employees-management`, {
      waitUntil: "domcontentloaded",
    });
    await adminPage.locator("table").first().waitFor({ timeout: 20000 });
    await adminPage.getByPlaceholder(/tìm/i).first().fill(String(TAG));
    const row = adminPage.locator("table tbody tr", { hasText: NAME }).first();
    await row.waitFor({ timeout: 15000 });
    await row.locator("button").last().click();
    await adminPage
      .getByRole("menuitem", { name: "Chuyển sang nghỉ việc", exact: true })
      .click();
    const dialog = adminPage.getByRole("dialog").last();
    await dialog.waitFor({ timeout: 10000 });
    check(
      "C1 hộp xác nhận báo tài khoản liên kết sẽ bị khóa",
      (await dialog.textContent()).includes(
        "Tài khoản đăng nhập liên kết sẽ bị khóa",
      ),
    );
    await adminPage.screenshot({ path: `${SHOTS}leave-lock-2-confirm.png` });
    const done = adminPage.waitForResponse(
      (r) =>
        r.url().includes(`/api/v2/employees/${employeeId}/status`) &&
        r.request().method() === "POST",
    );
    await dialog.getByRole("button", { name: "Xác nhận", exact: true }).click();
    check("C2 đổi trạng thái thành công", (await done).ok());
    await adminPage.waitForTimeout(1500);
    await adminPage.screenshot({
      path: `${SHOTS}leave-lock-3-employee-inactive.png`,
    });
  });

  await step("D. tài khoản bị khóa và đá ra ngay", async () => {
    const after = await call(userToken, "GET", "/api/v2/auth-sessions/profile");
    check(
      "D1 token cũ còn hạn bị từ chối (401)",
      after.status === 401,
      after.status,
    );
    const relogin = await login(USER_EMAIL, USER_PASSWORD);
    check("D2 đăng nhập lại bị từ chối", !relogin.token, relogin.status);
    const user = await asAdmin("GET", `/api/v2/users-management/${userId}`);
    check(
      "D3 tài khoản ở trạng thái INACTIVE",
      user.data?.data?.status === "INACTIVE",
      user.data?.data?.status,
    );
    await userPage.reload({ waitUntil: "domcontentloaded" });
    await userPage.locator("input[type=password]").waitFor({ timeout: 30000 });
    check("D4 web của người dùng quay về màn đăng nhập", true);
    await userPage.screenshot({
      path: `${SHOTS}leave-lock-5-user-kicked-to-login.png`,
    });
    await adminPage.goto(`${WEB}/users-management`, {
      waitUntil: "domcontentloaded",
    });
    await adminPage.locator("table").first().waitFor({ timeout: 20000 });
    await adminPage.getByPlaceholder(/tìm/i).first().fill(USER_EMAIL);
    await adminPage
      .locator("table tbody tr", { hasText: USER_EMAIL })
      .first()
      .waitFor({ timeout: 15000 });
    await adminPage.waitForTimeout(1000);
    await adminPage.screenshot({
      path: `${SHOTS}leave-lock-4-user-locked.png`,
    });
  });

  await step("E. đi làm lại không tự mở tài khoản", async () => {
    const reactivateEarly = await asAdmin(
      "POST",
      `/api/v2/users-management/${userId}/activate`,
    );
    check(
      "E1 chặn kích hoạt tài khoản khi nhân viên còn nghỉ việc (400)",
      reactivateEarly.status === 400,
      reactivateEarly.status,
    );
    await asAdmin("POST", `/api/v2/employees/${employeeId}/status`, {
      status: "ACTIVE",
    });
    const user = await asAdmin("GET", `/api/v2/users-management/${userId}`);
    check(
      "E2 nhân viên đi làm lại, tài khoản vẫn khóa",
      user.data?.data?.status === "INACTIVE",
      user.data?.data?.status,
    );
    const activate = await asAdmin(
      "POST",
      `/api/v2/users-management/${userId}/activate`,
    );
    const relogin = await login(USER_EMAIL, USER_PASSWORD);
    check(
      "E3 admin kích hoạt lại thì đăng nhập được",
      [200, 201].includes(activate.status) && relogin.token,
      activate.status,
    );
  });
} finally {
  if (userId) {
    await asAdmin("POST", `/api/v2/users-management/${userId}/unlink-employee`);
    await asAdmin("POST", `/api/v2/users-management/${userId}/deactivate`);
  }
  if (employeeId) await asAdmin("DELETE", `/api/v2/employees/${employeeId}`);
  await browser.close();
}
const failed = results.filter((r) => !r.pass);
console.log(
  `\nE2E employees-leave-lock: ${results.length - failed.length}/${results.length} PASS`,
);
console.log(
  `Dữ liệu test: nhân viên ${NAME} đã xóa mềm; tài khoản ${USER_EMAIL} đã gỡ liên kết và khóa`,
);
process.exitCode = failed.length ? 1 : 0;
