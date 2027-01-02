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
  // Hồ sơ phải nằm trên cùng thật: tiêu đề cho trình đọc màn hình luôn có, nên xét phần tử giữa màn hình
  const profileOnTop = () =>
    page
      .waitForFunction(
        () =>
          [
            ...document.querySelectorAll('[data-v2-standard-drawer="true"]'),
          ].some((el) => {
            const box = el.getBoundingClientRect();
            const x =
              (Math.max(box.left, 0) + Math.min(box.right, innerWidth)) / 2;
            return (
              el.textContent.includes("Chi tiết nhân viên") &&
              box.left < innerWidth * 0.9 &&
              box.top < innerHeight * 0.3 &&
              el.contains(document.elementFromPoint(x, innerHeight / 2))
            );
          }),
        undefined,
        { timeout: 10000 },
      )
      .then(() => page.waitForTimeout(400))
      .then(() => true)
      .catch(() => false);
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
    "N2 thẻ mở /employees-management?branch=garage",
    /employees-management\?.*branch=garage/.test(href ?? ""),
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

  await page.goto(`${WEB}/employees-management?branch=garage`, {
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

  // Hồ sơ mở từ tên và từ mã, ở chế độ xem
  await page.goto(`${WEB}/employees-management?branch=garage`, {
    waitUntil: "domcontentloaded",
  });
  check(
    "N8 trang chi nhánh không có nút Xem toàn công ty",
    (await seen(page.getByText(/Đang xem nhân sự chi nhánh PQ/))) &&
      (await page.getByText("Xem toàn công ty").count()) === 0,
  );
  await search();
  for (const text of [names.pq, atPq.employeeCode]) {
    await page.getByRole("button", { name: text, exact: true }).click();
    check(`N8b bấm "${text}" mở chi tiết nhân viên`, await profileOnTop());
    await page.keyboard.press("Escape");
    await page
      .getByText("Chi tiết nhân viên")
      .first()
      .waitFor({ state: "hidden" })
      .catch(() => {});
  }

  // Mã chi nhánh không có thật: báo lỗi, không gọi dữ liệu
  for (const path of [
    "employees-management",
    "attendance-management",
    "payroll-finance",
    "social-insurance-finance",
    "invoices-finance",
  ]) {
    const calls = [];
    const watch = (r) => {
      const p = new URL(r.url()).pathname;
      if (
        /^\/api\/v2\/(employees|attendance|payroll|social-insurance|invoices)/.test(
          p,
        )
      )
        calls.push(p);
    };
    page.on("request", watch);
    await page.goto(`${WEB}/${path}?branch=ABC`, {
      waitUntil: "domcontentloaded",
    });
    const shown = await seen(page.getByTestId("v2-page-branch-scope-invalid"));
    await page.waitForTimeout(800);
    page.off("request", watch);
    check(
      `N11 /${path}?branch=ABC báo không tìm thấy, không gọi dữ liệu`,
      shown && calls.length === 0,
      calls.join(", "),
    );
  }
  await page.screenshot({ path: `${SHOTS}03-chi-nhanh-sai.png` });

  // Chấm công: bấm tên mở hồ sơ; 390px mở từ bảng tháng của người đó
  const openAttendance = async (width) => {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
    await page.goto(`${WEB}/attendance-management?tab=sheet&branch=garage`, {
      waitUntil: "domcontentloaded",
    });
  };
  await openAttendance(1440);
  await page.getByRole("button", { name: names.pq, exact: true }).click();
  check("N12 Chấm công: bấm tên mở chi tiết nhân viên", await profileOnTop());
  await page.screenshot({ path: `${SHOTS}04-cham-cong-ho-so.png` });
  await openAttendance(390);
  await page
    .getByTestId("attendance-members")
    .getByRole("button", { name: new RegExp(names.pq) })
    .click();
  await page.getByRole("button", { name: names.pq, exact: true }).click();
  await page.waitForTimeout(800);
  check(
    "N13 Chấm công 390px: bấm tên trong bảng tháng mở chi tiết nhân viên",
    await profileOnTop(),
  );
  await page.screenshot({ path: `${SHOTS}05-cham-cong-ho-so-390.png` });

  // Lương: bấm tên mở hồ sơ nhân viên, không mở hồ sơ lương
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${WEB}/payroll-finance?tab=profiles&branch=garage`, {
      waitUntil: "domcontentloaded",
    });
    const box = page.getByPlaceholder(/Tìm/).first();
    if (await seen(box, 4000)) await box.fill(TAG);
    await page
      .getByRole("button", { name: new RegExp(`^${names.pq} · `) })
      .first()
      .click();
    check(
      `N14 Hồ sơ lương ${width}px: bấm tên mở chi tiết nhân viên`,
      await profileOnTop(),
    );
    await page.screenshot({ path: `${SHOTS}06-luong-ho-so-${width}.png` });
  }

  // Thiết lập > Chi nhánh: ba ô chọn chi nhánh cho nhóm menu (chỉ xem, không đổi)
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${WEB}/settings-branch`, {
      waitUntil: "domcontentloaded",
    });
    check(
      `N15 Thiết lập chi nhánh ${width}px: ô Garage đang là Phổ Quang`,
      await seen(page.getByTestId("branch-unit-garage").getByText(/Phổ Quang/)),
    );
    await page.screenshot({ path: `${SHOTS}07-thiet-lap-${width}.png` });
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${WEB}/employees-management`, {
    waitUntil: "domcontentloaded",
  });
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
