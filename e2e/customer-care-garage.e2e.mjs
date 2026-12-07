// E2E Chăm sóc khách qua Zalo (garage): 5 tab, chặn bật chiến dịch khi thiếu template,
// thêm rồi gỡ một cờ không nhận tin, báo cáo tháng; chiến dịch "Xác nhận tiếp nhận xe": bật qua UI,
// nhận xe một phiếu thử thì có tin chờ gửi trong Nhật ký tin. Không gửi tin Zalo thật (finally tắt
// chiến dịch nên tin chờ gửi bị hủy trước khi job gửi chạy).
// Trang chỉ dành cho admin, nên dùng tài khoản test ai-test-admin (nằm trong GARAGE_V2_TEST_EMAILS).
// Cấu hình qua biến môi trường (xem erp-web/.agents/skills/erp-e2e-playwright/SKILL.md):
//   E2E_WEB_URL, E2E_API_URL (mặc định suy từ PORT API trong erp-api/.env, xem e2e-ports.mjs)
//   E2E_PASSWORD     (BẮT BUỘC; không hardcode)
//   E2E_ADMIN_EMAIL  (mặc định ai-test-admin@example.com)
//   E2E_CHROME_PATH  (mặc định /usr/bin/google-chrome)
// Ghi DB: tạo rồi gỡ một cờ opt-out cho số test; bật rồi tắt chiến dịch RECEPTION_RECEIVED, tạo phiếu
// tiếp nhận E2EZ-* (hủy ở finally) và khách garage thử (xóa mềm ở finally). Không chạy trên DB production.
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

const WEB = resolveWebUrl();
const API = resolveApiUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
const ROUTE = "/api/v2/customer-care-garage";
// Số test riêng cho E2E (9 số sau 0), định dạng lưu là 84xxxxxxxxx
const PHONE_LOCAL = "900000" + String(Date.now()).slice(-3);
const PHONE = "84" + PHONE_LOCAL;
const RECEPTION_PHONE = "8490001" + String(Date.now()).slice(-4);
const PLATE = "E2EZ-" + String(Date.now()).slice(-5);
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

/** Lấy token qua API để đối chiếu dữ liệu sau thao tác UI. */
async function apiToken() {
  const r = await fetch(`${API}/api/v2/auth-sessions/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  return (await r.json()).data?.accessToken;
}
async function findOptOut(token) {
  const r = await fetch(
    `${API}${ROUTE}/opt-outs?search=${PHONE}&includeRevoked=true&pageSize=5`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return (await r.json()).items?.find((o) => o.phone === PHONE);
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

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
let createdId = null;
let token = null;
let receptionId = null;
let receptionCustomerId = null;
let receptionSettingBefore = null;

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

  // 1. Tab Cài đặt: thẻ kết nối và form chiến dịch
  await page.goto(`${WEB}/garage-customer-care?tab=settings`, {
    waitUntil: "domcontentloaded",
  });
  check(
    "Mở trang, thấy tiêu đề",
    await seen(
      page.getByText("Chăm sóc khách qua Zalo", { exact: true }),
      30000,
    ),
  );
  for (const tab of [
    "Cài đặt",
    "Nhật ký tin",
    "Đánh giá",
    "Không nhận tin",
    "Báo cáo tháng",
  ]) {
    check(
      `Có tab "${tab}"`,
      await seen(page.getByText(tab, { exact: true }), 5000),
    );
  }
  check(
    "Thẻ kết nối Zalo OA",
    await seen(page.getByText("Kết nối Zalo OA", { exact: true })),
  );
  await shot(page, "customer-care-settings");

  // 2. Bật chiến dịch khi chưa có template: chặn ở client, không gọi PATCH
  const save = page.getByTestId("care-settings-save").first();
  const toggle = page.getByRole("switch", { name: /Bật chiến dịch/ }).first();
  if (
    (await seen(toggle)) &&
    (await toggle.getAttribute("aria-checked")) === "false"
  ) {
    const template = page.getByLabel(/template/i).first();
    const templateValue = (await template.inputValue().catch(() => "")).trim();
    if (!templateValue) {
      let patched = false;
      const onReq = (req) =>
        req.method() === "PATCH" &&
        req.url().includes(`${ROUTE}/settings`) &&
        (patched = true);
      page.on("request", onReq);
      await toggle.click();
      const err = await seen(
        page.getByTestId("care-settings-error").first(),
        5000,
      );
      const saveDisabled = await save.isDisabled();
      check(
        "Bật khi thiếu template: báo lỗi, nút Lưu khóa, không gửi PATCH",
        err && saveDisabled && !patched,
      );
      page.off("request", onReq);
      await toggle.click();
    } else {
      check("Bật khi thiếu template (bỏ qua: chiến dịch đã có template)", true);
    }
  } else {
    check("Bật khi thiếu template (bỏ qua: chiến dịch đang bật)", true);
  }

  // 3. Nhật ký tin và Đánh giá tải được bảng
  for (const [tab, label] of [
    ["messages", "Nhật ký tin"],
    ["feedbacks", "Đánh giá"],
  ]) {
    const res = page
      .waitForResponse((r) => r.url().includes(`${ROUTE}/${tab}`), {
        timeout: 20000,
      })
      .catch(() => null);
    await page.getByText(label, { exact: true }).first().click();
    const r = await res;
    check(
      `Tab ${label}: API 200`,
      r?.status() === 200,
      r ? r.status() : "không có request",
    );
  }

  // 4. Thêm cờ không nhận tin qua UI
  await page.getByText("Không nhận tin", { exact: true }).first().click();
  await page
    .getByRole("button", { name: "Thêm số không nhận tin" })
    .first()
    .click();
  const dlg = page.getByRole("dialog");
  await dlg.locator("input").first().fill(PHONE_LOCAL);
  await dlg.locator("textarea").first().fill("E2E kiểm thử");
  await shot(page, "customer-care-opt-out-form");
  const postRes = page
    .waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        r.url().includes(`${ROUTE}/opt-outs`),
      { timeout: 15000 },
    )
    .catch(() => null);
  await page.getByTestId("care-opt-out-create-submit").click();
  const post = await postRes;
  check(
    "Thêm cờ: POST 201",
    post?.status() === 201,
    post ? `${post.status()} ${await post.text()}` : "không có request",
  );
  await dlg
    .first()
    .waitFor({ state: "detached", timeout: 15000 })
    .catch(() => {});
  const created = await findOptOut(token);
  createdId = created?.id ?? null;
  check(
    "Thêm cờ: API có bản ghi STAFF đang hiệu lực",
    created?.source === "STAFF" && !created?.revokedAt,
  );
  await page
    .getByPlaceholder(/tìm/i)
    .first()
    .fill(PHONE)
    .catch(() => {});
  // Bảng hiển thị SĐT đã định dạng (có khoảng trắng): khớp chữ số, bỏ qua dấu phân cách
  const phoneRe = new RegExp(PHONE_LOCAL.split("").join("[\\s.]?"));
  const row = page.locator("table tbody tr", { hasText: phoneRe });
  check("Thêm cờ: hiện trong bảng", await seen(row));
  await shot(page, "customer-care-opt-out");

  // 5. Gỡ cờ qua menu dòng và modal xác nhận
  if (createdId) {
    await row.first().locator("button").last().click();
    await page.getByRole("menuitem", { name: "Gỡ cờ", exact: true }).click();
    await page
      .getByRole("dialog")
      .locator("textarea")
      .first()
      .fill("E2E gỡ cờ");
    await page
      .getByRole("button", { name: "Gỡ cờ", exact: true })
      .last()
      .click();
    await page.waitForTimeout(1500);
    const after = await findOptOut(token);
    check("Gỡ cờ: API ghi revokedAt", !!after?.revokedAt);
    if (after?.revokedAt) createdId = null;
  }

  // 6. Báo cáo tháng
  const rep = page
    .waitForResponse((r) => r.url().includes(`${ROUTE}/reports/monthly`), {
      timeout: 20000,
    })
    .catch(() => null);
  await page.getByText("Báo cáo tháng", { exact: true }).first().click();
  const repRes = await rep;
  check(
    "Báo cáo tháng: API 200",
    repRes?.status() === 200,
    repRes ? repRes.status() : "không có request",
  );
  check(
    "Báo cáo tháng: có chọn tháng",
    await seen(page.getByTestId("care-report-month")),
  );
  await shot(page, "customer-care-report");

  // 7. Chiến dịch "Xác nhận tiếp nhận xe": thẻ riêng, không có trường riêng của tin cảm ơn
  receptionSettingBefore = (
    await api(token, "GET", `${ROUTE}/settings/RECEPTION_RECEIVED`)
  ).data;
  await page.getByText("Cài đặt", { exact: true }).first().click();
  const title = page.getByText("Xác nhận tiếp nhận xe", { exact: true });
  check("Cài đặt: có thẻ Xác nhận tiếp nhận xe", await seen(title));
  const card = page.getByTestId("care-campaign-RECEPTION_RECEIVED");
  check(
    "Thẻ tiếp nhận: mã template mặc định 678505",
    (await card
      .getByText("Mã template ZBS", { exact: true })
      .first()
      .locator("xpath=following::input[1]")
      .inputValue()) === "678505",
  );
  check(
    "Thẻ tiếp nhận: không có ô Gửi sau N ngày",
    (await card.getByText(/Gửi sau/).count()) === 0,
  );
  await shot(page, "customer-care-reception-card");

  // 8. Bật chiến dịch qua UI: thêm tham số "ma_phieu" ← Mã phiếu tiếp nhận rồi lưu
  if (!receptionSettingBefore?.enabled) {
    await card
      .getByRole("button", { name: "Thêm tham số", exact: true })
      .click();
    await card.getByLabel("Tên tham số").last().fill("ma_phieu");
    await card.getByRole("combobox", { name: "Dữ liệu" }).last().click();
    await page
      .getByRole("option", { name: "Mã phiếu tiếp nhận", exact: true })
      .click();
    await card
      .getByRole("switch", { name: /Bật chiến dịch/ })
      .first()
      .click();
    const patchRes = page
      .waitForResponse(
        (res) =>
          res.request().method() === "PATCH" &&
          res.url().includes(`${ROUTE}/settings/RECEPTION_RECEIVED`),
        { timeout: 15000 },
      )
      .catch(() => null);
    await card.getByTestId("care-settings-save").click();
    const patched = await patchRes;
    check(
      "Bật chiến dịch tiếp nhận: PATCH 200",
      patched?.status() === 200,
      patched
        ? `${patched.status()} ${await patched.text()}`
        : "không có request",
    );
  }
  const enabledNow = (
    await api(token, "GET", `${ROUTE}/settings/RECEPTION_RECEIVED`)
  ).data;
  check(
    "API: chiến dịch tiếp nhận đang bật, map ma_phieu → receptionNo",
    enabledNow?.enabled &&
      enabledNow?.templateParamMap?.ma_phieu === "receptionNo",
  );

  // 9. Tạo phiếu tiếp nhận thử rồi nhận xe → có tin chờ gửi
  const newReception = await api(
    token,
    "POST",
    "/api/v2/vehicle-receptions-garage",
    {
      bodyType: "SEDAN_4D",
      customerName: "E2E Zalo tiếp nhận",
      customerPhone: RECEPTION_PHONE,
      licensePlate: PLATE,
    },
  );
  receptionId = newReception.data?.id ?? null;
  receptionCustomerId = newReception.data?.customerId ?? null;
  check(
    "Tạo phiếu tiếp nhận thử: 201, gắn khách garage",
    newReception.status === 201 && !!receptionCustomerId,
    newReception.status,
  );
  const received = await api(
    token,
    "POST",
    `/api/v2/vehicle-receptions-garage/${receptionId}/receive`,
  );
  check(
    "Nhận xe: 201/200",
    [200, 201].includes(received.status),
    `${received.status} ${JSON.stringify(received.data).slice(0, 120)}`,
  );
  const msgs = await api(
    token,
    "GET",
    `${ROUTE}/messages?campaign=RECEPTION_RECEIVED&search=${PLATE}&pageSize=5`,
  );
  const msg = msgs.data?.items?.find((m) => m.receptionId === receptionId);
  check(
    "API: có tin RECEPTION_RECEIVED chờ gửi đúng phiếu, SĐT khách",
    msg?.status === "PENDING" && msg?.phone === RECEPTION_PHONE,
    msg ? `${msg.status} ${msg.phone}` : "không có tin",
  );
  check(
    "API: tin có mã phiếu tiếp nhận",
    !!msg?.receptionNo && msg.receptionNo === newReception.data?.receptionNo,
    msg?.receptionNo,
  );

  // 10. Nhật ký tin hiện tin vừa xếp, có mã phiếu tiếp nhận
  await page.getByText("Nhật ký tin", { exact: true }).first().click();
  await page
    .getByPlaceholder(/tìm/i)
    .first()
    .fill(PLATE)
    .catch(() => {});
  const msgRow = page.locator("table tbody tr", {
    hasText: msg?.receptionNo ?? PLATE,
  });
  check("Nhật ký tin: thấy dòng có mã phiếu tiếp nhận", await seen(msgRow));
  check(
    "Nhật ký tin: dòng ghi chiến dịch Xác nhận tiếp nhận xe",
    await seen(msgRow.getByText("Xác nhận tiếp nhận xe"), 5000),
  );
  await shot(page, "customer-care-reception-message");
} catch (e) {
  check("Không lỗi ngoài dự kiến", false, e.message);
} finally {
  // Dọn dữ liệu nếu bước gỡ qua UI không chạy được
  if (createdId && token) {
    await fetch(`${API}${ROUTE}/opt-outs/${createdId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ reason: "E2E dọn dữ liệu" }),
    }).catch(() => {});
  }
  if (token && receptionSettingBefore) {
    // Tắt lại chiến dịch (tin chờ gửi thành CANCELLED_DISABLED) và trả cài đặt như trước
    await api(token, "PATCH", `${ROUTE}/settings/RECEPTION_RECEIVED`, {
      enabled: false,
      templateParamMap: receptionSettingBefore.templateParamMap ?? {},
    }).catch(() => {});
  }
  if (token && receptionId) {
    await api(
      token,
      "POST",
      `/api/v2/vehicle-receptions-garage/${receptionId}/cancel`,
      { reason: "E2E dọn dữ liệu" },
    ).catch(() => {});
  }
  if (token && receptionCustomerId) {
    await api(
      token,
      "DELETE",
      `/api/v2/garage-customers/${receptionCustomerId}`,
    ).catch(() => {});
  }
  await browser.close();
}

const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
