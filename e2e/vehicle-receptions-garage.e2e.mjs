// E2E Phiếu tiếp nhận và bàn giao xe (tab "Tiếp nhận xe" của /garage-cases-v2).
// A. Mở tab, tạo phiếu qua drawer (nhập khách + biển số, tải một loạt ảnh vào danh sách ảnh chung), Lưu → POST 201, phiếu Nháp.
// B. Nhận xe qua hộp xác nhận → RECEIVED. C. Giao xe qua hộp xác nhận → DELIVERED, drawer chỉ xem (ReceptionInfoView).
// D. Hủy phiếu: nút xác nhận khóa khi chưa nhập lý do, nhập lý do → CANCELLED, lý do hiện trong drawer.
// E. Xóa phiếu nháp qua hộp xác nhận → không còn trên API.
// Chỉ chạy trên DB dev/test/staging. Dữ liệu tạo ra mang biển số E2E-*; `finally` hủy/xóa phần còn sót.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin).
// Chạy: bun run e2e:vehicle-receptions-garage
import { chromium } from "playwright-core";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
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
const BASE = "/api/v2/vehicle-receptions-garage";
const TEMPLATES = "/api/v2/vehicle-check-templates-garage";
const TAG = Date.now().toString(36).slice(-5).toUpperCase();
const PLATE = `E2E-${TAG}`;
// PNG 1x1 hợp lệ cho ô chụp ảnh
const PNG = `${SHOTS}reception-dot.png`;
writeFileSync(
  PNG,
  Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64",
  ),
);
// ba file ảnh để kiểm chọn nhiều ảnh một lần
const PHOTOS = [1, 2, 3].map((n) => {
  const f = `${SHOTS}reception-dot-${n}.png`;
  writeFileSync(f, readFileSync(PNG));
  return f;
});
const PHOTO_COUNT = PHOTOS.length;

const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 160) : ""}`,
  );
};
const shot = (page, name) =>
  page.screenshot({ path: `${SHOTS}reception-${name}.png` }).catch(() => {});
async function step(name, page, fn) {
  try {
    await fn();
  } catch (err) {
    await shot(page, name.replace(/\W+/g, "-"));
    check(name, false, err instanceof Error ? err.message : err);
  }
}

// ---------- API ----------
const login = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const token = (await login.json()).data?.accessToken;
check("A0 đăng nhập API", Boolean(token));
const api = async (method, path, body) => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : null };
};
const unwrap = (r) => r.data?.data ?? r.data;
const detailOf = async (id) => unwrap(await api("GET", `${BASE}/${id}`));
const poll = async (fn, ok, ms = 15000) => {
  const end = Date.now() + ms;
  let value = await fn();
  while (!ok(value) && Date.now() < end) {
    await new Promise((r) => setTimeout(r, 700));
    value = await fn();
  }
  return value;
};
const createViaApi = async (suffix) =>
  unwrap(
    await api("POST", BASE, {
      bodyType: "SEDAN_4D",
      caseId: null,
      customerName: `E2E Khách ${suffix}`,
      customerPhone: `849${String(Date.now()).slice(-8)}`,
      licensePlate: `${PLATE}-${suffix}`,
      testDriveConsent: false,
    }),
  );

const tree = unwrap(await api("GET", TEMPLATES));
const requiredAngles = (tree?.photoAngles ?? []).filter(
  (a) => a.isRequired && a.isActive !== false,
);
check(
  "A1 đọc cấu hình góc chụp",
  Array.isArray(tree?.photoAngles),
  `bắt buộc: ${requiredAngles.map((a) => a.code).join(",") || "không có"}`,
);

// ---------- trình duyệt ----------
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const created = [];
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
});
const page = await context.newPage();
page.setDefaultTimeout(25000);
const drawer = () => page.getByTestId("reception-drawer");
const dialog = () =>
  page
    .getByRole("dialog")
    .filter({ hasText: /Xác nhận|Hủy phiếu|Xóa/ })
    .last();
const footerBtn = (name) =>
  page.getByRole("button", { name, exact: true }).last();
/** Ô nhập của trường drawer theo nhãn (nhãn có thể kèm dấu *). */
const field = (label) =>
  drawer()
    .locator(
      `xpath=.//label[starts-with(normalize-space(.), "${label}")]/ancestor::*[.//input][1]//input`,
    )
    .first();
const openReception = async (id) => {
  await page.goto(`${WEB}/garage-cases-v2?tab=receptions&reception=${id}`, {
    waitUntil: "domcontentloaded",
  });
  await drawer().waitFor();
};
const writeResp = (pathEnd, method = "POST") =>
  page.waitForResponse(
    (r) =>
      r.request().method() === method &&
      new URL(r.url()).pathname.startsWith(BASE) &&
      new URL(r.url()).pathname.endsWith(pathEnd),
    { timeout: 20000 },
  );

try {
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

  let receptionId = null;
  await step("A tạo phiếu qua drawer", page, async () => {
    await page.goto(`${WEB}/garage-cases-v2?tab=receptions`, {
      waitUntil: "domcontentloaded",
    });
    await page
      .getByRole("button", { name: "Thêm phiếu tiếp nhận" })
      .first()
      .click();
    await drawer().waitFor();
    check(
      "A2 drawer tạo mở ở chế độ nhập",
      await page.getByTestId("reception-one-page").isVisible(),
    );
    // số điện thoại bắt buộc: 9 số sau +84, ngẫu nhiên để không trùng khách có sẵn
    await field("Điện thoại").fill(`9${String(Date.now()).slice(-8)}`);
    await field("Khách hàng").fill(`E2E Khách ${TAG}`);
    await field("Biển số").fill(PLATE);
    check(
      "A2b khối ảnh có nút Chụp ảnh (camera trong app)",
      await page.getByTestId("photo-camera-open").isVisible(),
    );
    // ảnh chung không phân góc: chọn nhiều ảnh một lần từ thư viện
    await page.getByTestId("photo-input").setInputFiles(PHOTOS);
    check(
      "A2c danh sách ảnh hiện đủ ảnh vừa chọn",
      (await page
        .getByTestId("reception-photo-panel")
        .locator("figure")
        .count()) >= PHOTO_COUNT,
    );
    const resp = writeResp(BASE.split("/").pop());
    await footerBtn("Lưu").click();
    const res = await resp;
    check("A3 Lưu gửi POST 201", res.status() === 201, res.status());
    receptionId = (await res.json())?.data?.id ?? null;
    if (receptionId) created.push(receptionId);
    const d = await poll(
      () => detailOf(receptionId),
      (v) => v?.photos?.RECEPTION?.length >= PHOTO_COUNT,
    );
    check(
      "A4 API: phiếu Nháp, đúng biển số",
      d?.status === "DRAFT" && d?.licensePlate === PLATE,
      d?.status,
    );
    check(
      "A5 API: đủ ảnh đã tải lên, ghi góc OTHER",
      (d?.photos?.RECEPTION?.length ?? 0) >= PHOTO_COUNT &&
        d.photos.RECEPTION.every((p) => p.angle === "OTHER"),
      d?.photos?.RECEPTION?.map((p) => p.angle).join(","),
    );
  });

  await step("B nhận xe", page, async () => {
    await openReception(receptionId);
    // phiếu nháp mở chế độ nhập một trang: nút gộp "Lưu & Nhận xe"
    await footerBtn("Lưu & Nhận xe").click();
    const confirmBtn = dialog().getByRole("button", {
      name: "Nhận xe",
      exact: true,
    });
    check("B1 hộp xác nhận nhận xe, nút bật", await confirmBtn.isEnabled());
    const resp = writeResp("/receive");
    await confirmBtn.click();
    check("B2 POST receive 2xx", (await resp).ok());
    const d = await poll(
      () => detailOf(receptionId),
      (v) => v?.status === "RECEIVED",
    );
    check("B3 API: RECEIVED", d?.status === "RECEIVED", d?.status);
  });

  await step("C giao xe", page, async () => {
    await openReception(receptionId);
    check(
      "C1 có tab Kiểm tra lúc giao",
      await page.getByRole("tab", { name: "Kiểm tra lúc giao" }).isVisible(),
    );
    await footerBtn("Giao xe").click();
    const resp = writeResp("/deliver");
    await dialog()
      .getByRole("button", { name: "Giao xe", exact: true })
      .click();
    check("C2 POST deliver 2xx", (await resp).ok());
    const d = await poll(
      () => detailOf(receptionId),
      (v) => v?.status === "DELIVERED",
    );
    check("C3 API: DELIVERED", d?.status === "DELIVERED", d?.status);
    await openReception(receptionId);
    const info = drawer().getByTestId("reception-info");
    check(
      "C4 phiếu đã giao chỉ xem, không có ô nhập",
      (await info.locator("input, textarea").count()) === 0,
    );
    check(
      "C5 hiện biển số trong danh sách xem",
      await info.getByText(PLATE, { exact: true }).isVisible(),
    );
  });

  await step("D hủy phiếu có lý do", page, async () => {
    const r = await createViaApi("H");
    created.push(r.id);
    await api("POST", `${BASE}/${r.id}/receive`).catch(() => {});
    await openReception(r.id);
    await footerBtn("Thao tác").click();
    await page
      .getByRole("button", { name: "Hủy phiếu", exact: true })
      .last()
      .click();
    const confirmBtn = dialog().getByRole("button", {
      name: "Hủy phiếu",
      exact: true,
    });
    check("D1 chưa nhập lý do thì khóa nút hủy", await confirmBtn.isDisabled());
    await dialog().getByLabel("Lý do hủy (bắt buộc)").fill("E2E khách đổi ý");
    const resp = writeResp("/cancel");
    await confirmBtn.click();
    check("D2 POST cancel 2xx", (await resp).ok());
    const d = await poll(
      () => detailOf(r.id),
      (v) => v?.status === "CANCELLED",
    );
    check(
      "D3 API: CANCELLED kèm lý do",
      d?.status === "CANCELLED" && d?.cancelledReason === "E2E khách đổi ý",
    );
    await openReception(r.id);
    check(
      "D4 drawer hiện lý do hủy",
      await drawer().getByText("E2E khách đổi ý").isVisible(),
    );
  });

  await step("E xóa phiếu nháp", page, async () => {
    const r = await createViaApi("X");
    created.push(r.id);
    await openReception(r.id);
    await footerBtn("Thao tác").click();
    await page.getByRole("button", { name: "Xóa", exact: true }).last().click();
    const resp = writeResp(`/${r.id}`, "DELETE");
    await dialog().getByRole("button", { name: "Xóa", exact: true }).click();
    check("E1 DELETE 2xx", (await resp).ok());
    const after = await poll(
      () => api("GET", `${BASE}/${r.id}`),
      (v) => v.status === 404,
    );
    check("E2 API: không còn phiếu", after.status === 404, after.status);
  });
} finally {
  for (const id of created) {
    const d = await detailOf(id).catch(() => null);
    if (!d?.status) continue;
    if (d.status === "DRAFT") await api("DELETE", `${BASE}/${id}`);
    else if (d.status === "RECEIVED")
      await api("POST", `${BASE}/${id}/cancel`, { reason: "E2E dọn dữ liệu" });
  }
  await browser.close();
}

const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
