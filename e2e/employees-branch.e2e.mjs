// E2E nhân sự theo chi nhánh trên API thật: tạo qua API một nhân viên ở Phổ Quang và một ở Đào Trí
// → sơ đồ công ty có thẻ Nhân sự ở hàng đơn vị con (mở kèm ?branch=) và thẻ khóa cho phân hệ chưa tách
// → trang nhân sự của chi nhánh chỉ thấy người của chi nhánh, trang công ty thấy cả hai.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_CHROME_PATH.
// Ghi DB: 2 nhân viên tên bắt đầu "E2E CN" (xóa mềm ở cuối). Không chạy trên DB production.
import { chromium } from "playwright-core";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

const WEB = resolveWebUrl();
const API = resolveApiUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
if (!PASSWORD) {
  console.error(
    "Thiếu E2E_PASSWORD. Đặt mật khẩu tài khoản test rồi chạy lại.",
  );
  process.exit(2);
}
const SHOTS = fileURLToPath(
  new URL("./.artifacts/employees-branch/", import.meta.url),
);
mkdirSync(SHOTS, { recursive: true });
const V2 = `${API}/api/v2`;

const results = [];
const check = (step, pass, detail = "") => {
  results.push(!!pass);
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? ` — ${String(detail).slice(0, 160)}` : ""}`,
  );
};
const seen = (loc, timeout = 20000) =>
  loc
    .first()
    .waitFor({ timeout })
    .then(() => true)
    .catch(() => false);

let token = "";
async function call(method, path, body) {
  const r = await fetch(`${V2}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "Idempotency-Key": randomUUID(),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await r.json().catch(() => ({}));
  if (r.status >= 400) throw new Error(`${method} ${path} -> ${r.status}`);
  return json?.data ?? json;
}

const TAG = `E2E CN ${Date.now().toString().slice(-6)}`;
const browser = await chromium.launch({ executablePath: CHROME });
const created = [];
try {
  const login = await fetch(`${V2}/auth-sessions/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  }).then((r) => r.json());
  token = (login.data ?? login).accessToken;

  const branches = (await call("GET", "/branches?page=1&pageSize=200")).items;
  const pq = branches.find((b) => b.code === "PQ");
  const dt = branches.find((b) => b.code === "ĐT");
  check("N0 có chi nhánh PQ và ĐT trên DB thử", !!pq && !!dt);
  const atPq = await call("POST", "/employees", {
    fullName: `${TAG} Phổ Quang`,
    branchIds: [pq.id],
  });
  const atDt = await call("POST", "/employees", {
    fullName: `${TAG} Đào Trí`,
    branchIds: [dt.id],
  });
  created.push(atPq.id, atDt.id);

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.locator("input[type=email]").first().waitFor();
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page
    .locator("input[type=password]")
    .first()
    .waitFor({ state: "detached" });

  const names = { pq: `${TAG} Phổ Quang`, dt: `${TAG} Đào Trí` };
  const has = (name, timeout = 15000) => seen(page.getByText(name), timeout);
  const search = async () => {
    const box = page.getByPlaceholder(/Tìm/).first();
    await box.fill(TAG);
    await page.waitForTimeout(1200);
  };

  // Sơ đồ công ty: thẻ Nhân sự ở hàng Garage mở trang nhân sự kèm chi nhánh
  await page.goto(`${WEB}/workflow`, { waitUntil: "domcontentloaded" });
  const card = page.locator('[data-id="unit-lane/garage/hr"]');
  check(
    "N1 hàng Garage có thẻ Nhân sự, nhãn Theo chi nhánh",
    await seen(card.getByText("Theo chi nhánh")),
  );
  const href = await card
    .locator("a")
    .first()
    .getAttribute("href")
    .catch(() => null);
  check(
    "N2 thẻ mở /employees-management?branch=PQ01",
    /employees-management\?.*branch=PQ01/.test(href ?? ""),
    href,
  );
  check(
    "N3 phân hệ chưa tách ở VinFast hiện thẻ khóa Chưa tách theo đơn vị",
    await seen(
      page
        .locator('[data-id="unit-lane/vinfast/production"]')
        .getByText("Chưa tách theo đơn vị"),
    ),
  );
  await page.screenshot({ path: `${SHOTS}01-so-do.png`, fullPage: true });

  await page.goto(`${WEB}/employees-management?branch=PQ01`, {
    waitUntil: "domcontentloaded",
  });
  check(
    "N4 trang ghi đang xem nhân sự chi nhánh PQ",
    await seen(page.getByText(/Đang xem nhân sự chi nhánh PQ/)),
  );
  await search();
  check("N5 trang chi nhánh PQ thấy nhân viên của PQ", await has(names.pq));
  check(
    "N6 trang chi nhánh PQ không thấy nhân viên của ĐT",
    !(await has(names.dt, 2500)),
  );
  await page.screenshot({ path: `${SHOTS}02-nhan-su-pq.png` });

  await page
    .getByRole("button", { name: /Thêm nhân viên/ })
    .first()
    .click();
  const drawer = page.getByRole("dialog").last();
  check(
    "N7 thêm nhân viên từ trang chi nhánh: điền sẵn chi nhánh PQ",
    await seen(drawer.getByText(/Phổ Quang/), 10000),
  );
  await page.keyboard.press("Escape");

  await page.goto(`${WEB}/employees-management?branch=PQ01`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByTestId("employees-branch-clear").click();
  check(
    "N8 bấm Xem toàn công ty: URL bỏ branch",
    await page
      .waitForFunction(() => !location.search.includes("branch="))
      .then(() => true)
      .catch(() => false),
  );
  await search();
  check(
    "N9 trang công ty tổng hợp cả hai chi nhánh",
    (await has(names.pq)) && (await has(names.dt)),
  );

  await page.goto(
    `${WEB}/employees-management?branch=${encodeURIComponent("ĐT02")}`,
    { waitUntil: "domcontentloaded" },
  );
  await search();
  check(
    "N10 trang chi nhánh ĐT chỉ thấy nhân viên của ĐT",
    (await has(names.dt)) && !(await has(names.pq, 2500)),
  );
} catch (error) {
  check("E2E chạy hết kịch bản", false, error?.message ?? error);
} finally {
  for (const id of created)
    await call("DELETE", `/employees/${id}`).catch(() => {});
  await browser.close();
}

const failed = results.filter((r) => !r).length;
console.log(
  failed
    ? `\n${failed}/${results.length} CHECKS FAILED`
    : `\nALL ${results.length} CHECKS PASSED`,
);
process.exit(failed ? 1 : 0);
