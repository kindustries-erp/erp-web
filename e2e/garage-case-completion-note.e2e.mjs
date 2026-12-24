// E2E ghi chú sửa chữa khi hoàn thành phiếu dịch vụ garage (/cases-garage).
// A. Qua API tạo một phiếu thử NATIVE (biển số riêng, khách lấy từ phiếu có sẵn để không tạo khách mới),
//    chuyển sang Đang sửa.
// B. Drawer chi tiết: "Chuyển trạng thái" → "Hoàn thành" mở modal ghi chú. "Quay lại" không gửi PATCH;
//    nhập ghi chú rồi "Hoàn thành" gửi PATCH status kèm `completionNote`, API lưu đúng.
// C. Phiếu đã Hoàn thành: menu In báo giá không còn "Báo giá sửa chữa" và "Xuất Excel báo giá".
// D. File Excel báo giá (GET export/repair-quote) có "Ghi chú: <nội dung>".
// E. Drawer tạo phiếu mới: gõ biển số của phiếu thử, chọn gợi ý thì hiện khung "Ghi chú lần trước" dưới
//    Yêu cầu của khách; bấm mã phiếu cũ mở drawer chi tiết chồng lên, form tạo vẫn giữ biển số. Không lưu.
// CÓ GHI DB: chỉ chạy trên DB dev/test. Phiếu thử bị xóa mềm ở `finally`.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_CHROME_PATH, E2E_API_URL, E2E_WEB_URL.
// Chạy: bun run e2e:garage-case-completion-note
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

const API = resolveApiUrl();
const WEB = resolveWebUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
if (!PASSWORD) {
  console.error("Thiếu E2E_PASSWORD");
  process.exit(2);
}
const SHOTS = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });
const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"} ${step}${detail ? ` - ${String(detail).slice(0, 160)}` : ""}`,
  );
};
const shot = (page, name) =>
  page.screenshot({ path: `${SHOTS}gcnote-${name}.png` }).catch(() => {});

// ---------- A. dữ liệu thử ----------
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
  const json = text ? JSON.parse(text) : null;
  return { status: res.status, data: json?.data ?? json };
};

const list = await api(
  "GET",
  "/api/v2/cases-garage?pageSize=50&sort=-issuedAt",
);
const donor = (list.data?.items ?? []).find(
  (c) => c.customerId && c.customerPhone && c.customerName,
);
check("A1 có khách để gắn phiếu thử", Boolean(donor), donor?.customerName);
if (!donor) process.exit(1);
const stamp = String(Date.now()).slice(-5);
const plate = `99E-${stamp}`;
const note = `E2E ghi chú ${stamp}: lần sau kiểm tra má phanh`;
const created = await api("POST", "/api/v2/cases-garage", {
  licensePlate: plate,
  customerId: donor.customerId,
  customerPhone: donor.customerPhone,
  customerName: donor.customerName,
});
const caseId = created.data?.id;
const caseCode = created.data?.caseCode;
check("A2 tạo phiếu thử", Boolean(caseId), `${created.status} ${caseCode}`);
if (!caseId) process.exit(1);
const started = await api("PATCH", `/api/v2/cases-garage/${caseId}/status`, {
  status: "IN_PROGRESS",
});
check(
  "A3 chuyển phiếu thử sang Đang sửa",
  started.status < 300,
  started.status,
);

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
try {
  const context = await browser.newContext({
    viewport: { width: 1600, height: 1000 },
  });
  // Chặn hộp thoại in ở mọi frame (kể cả iframe in của react-to-print).
  await context.addInitScript(() => {
    window.print = () => {};
  });
  const page = await context.newPage();
  page.setDefaultTimeout(25000);
  const statusWrites = [];
  page.on("request", (r) => {
    if (r.method() === "PATCH" && r.url().endsWith(`/${caseId}/status`))
      statusWrites.push(r.postDataJSON());
  });
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForFunction(
    () => !document.querySelector("input[type=password]"),
    null,
    { timeout: 30000 },
  );

  // ---------- B. hoàn thành kèm ghi chú ----------
  await page.goto(`${WEB}/cases-garage?tab=cases&open=${caseId}`, {
    waitUntil: "domcontentloaded",
  });
  const trigger = page.getByRole("button", { name: "Chuyển trạng thái" });
  const modal = page
    .getByRole("dialog")
    .filter({ hasText: "Ghi chú sửa chữa" })
    .filter({ hasText: `Hoàn thành ${plate}` });
  const openModal = async () => {
    await trigger.first().click();
    await page
      .getByRole("button", { name: "Hoàn thành", exact: true })
      .last()
      .click();
    await modal.waitFor({ timeout: 10000 });
  };
  await trigger.first().waitFor({ timeout: 40000 });
  await openModal();
  check("B1 chọn Hoàn thành thì mở modal ghi chú", true);
  await shot(page, "B-modal");
  await modal.getByRole("button", { name: "Quay lại" }).click();
  await modal.waitFor({ state: "detached", timeout: 10000 });
  await page.waitForTimeout(600);
  check("B2 Quay lại không gửi PATCH status", statusWrites.length === 0);

  await openModal();
  await modal.getByRole("textbox").fill(note);
  const patched = page.waitForResponse(
    (r) =>
      r.request().method() === "PATCH" && r.url().endsWith(`/${caseId}/status`),
  );
  await modal.getByRole("button", { name: "Hoàn thành", exact: true }).click();
  const res = await patched;
  check(
    "B3 PATCH status kèm ghi chú",
    res.ok() &&
      statusWrites.at(-1)?.status === "COMPLETED" &&
      statusWrites.at(-1)?.completionNote === note,
    JSON.stringify(statusWrites.at(-1)),
  );
  const saved = await api("GET", `/api/v2/cases-garage/${caseId}`);
  check(
    "B4 API lưu trạng thái và ghi chú",
    saved.data?.status === "COMPLETED" && saved.data?.completionNote === note,
    `${saved.data?.status} | ${saved.data?.completionNote}`,
  );

  // ---------- C. menu In báo giá ----------
  await page.waitForTimeout(1200);
  // exact: "Thông tin báo giá" trên thanh tiến độ cũng chứa chuỗi "in báo giá".
  const printMenu = page
    .getByRole("button", { name: "In báo giá", exact: true })
    .first();
  await printMenu.click();
  await page
    .getByText("Lợi nhuận dự kiến", { exact: true })
    .last()
    .waitFor({ state: "visible" });
  const quoteItems = await page
    .getByText(/^(Báo giá sửa chữa|Xuất Excel báo giá)$/)
    .locator("visible=true")
    .count();
  check("C1 Hoàn thành thì ẩn các mục báo giá", quoteItems === 0, quoteItems);
  await printMenu.click();

  // ---------- D. file Excel ----------
  const xlsx = await fetch(
    `${API}/api/v2/cases-garage/${caseId}/export/repair-quote`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  const file = `${SHOTS}gcnote-${stamp}.xlsx`;
  writeFileSync(file, Buffer.from(await xlsx.arrayBuffer()));
  let sheetText = "";
  try {
    sheetText = execFileSync("unzip", ["-p", file], { encoding: "utf8" });
  } catch {
    sheetText = "";
  }
  check(
    "D1 file Excel có dòng Ghi chú",
    xlsx.ok && sheetText.includes(`Ghi chú: ${note}`),
    xlsx.status,
  );

  // ---------- E. nhắc lại khi tạo phiếu mới ----------
  await page.goto(`${WEB}/cases-garage?tab=cases&open=new`, {
    waitUntil: "domcontentloaded",
  });
  const drawer = page
    .locator('[role="dialog"]')
    .filter({ hasText: "Phiếu dịch vụ mới" })
    .first();
  await drawer.waitFor({ timeout: 40000 });
  const plateInput = drawer.locator('[aria-label="Biển số xe"]').first();
  await plateInput.click();
  await plateInput.pressSequentially(`99e${stamp}`, { delay: 40 });
  const option = page.getByText(`${plate} · ${donor.customerName}`).first();
  await option.waitFor({ timeout: 15000 });
  const prevDetail = page.waitForResponse(
    (r) =>
      r.url().endsWith(`/api/v2/cases-garage/${caseId}`) &&
      r.request().method() === "GET",
  );
  await option.click();
  await prevDetail;
  await page.waitForTimeout(800);
  const hint = drawer.getByTestId("garage-case-previous-note");
  await hint.waitFor({ timeout: 10000 });
  const hintText = (await hint.textContent()) ?? "";
  check(
    "E1 tạo phiếu mới cùng biển hiện ghi chú lần trước",
    hintText.includes(note) && hintText.includes(caseCode ?? ""),
    hintText,
  );
  const filledPlate = await plateInput.inputValue();
  check(
    "E2 vẫn điền biển và khách theo phiếu cũ, khung nhắc không mất khi điền",
    filledPlate === plate && (await hint.isVisible()),
    filledPlate,
  );
  check(
    "E3 form tạo phiếu không có dòng Ghi chú sửa chữa",
    (await drawer.getByText("Ghi chú sửa chữa", { exact: true }).count()) === 0,
  );
  const topBox = await drawer
    .getByTestId("garage-case-entry-top-bar")
    .boundingBox();
  const plateBox = await plateInput.boundingBox();
  const hintBox = await hint.boundingBox();
  check(
    "E4 khung nhắc nằm dưới hàng Biển số, rộng hết hàng đầu",
    Boolean(topBox && plateBox && hintBox) &&
      hintBox.y > plateBox.y + plateBox.height - 1 &&
      hintBox.width >= topBox.width * 0.9,
    hintBox && topBox
      ? `khung ${Math.round(hintBox.width)}px / hàng ${Math.round(topBox.width)}px`
      : "",
  );
  await shot(page, "E-hint");
  await hint.getByRole("button", { name: `Mở phiếu ${caseCode}` }).click();
  // Drawer chi tiết lazy-load, mở chồng lên form tạo: chờ dialog thứ hai có mã phiếu cũ (không tính form tạo).
  const detail = page
    .locator('[role="dialog"]')
    .filter({ hasText: caseCode })
    .filter({ hasNotText: "Phiếu dịch vụ mới" });
  await detail.first().waitFor({ timeout: 20000 });
  check(
    "E5 bấm mã phiếu cũ mở drawer chi tiết chồng lên form",
    (await page.locator('[role="dialog"]').count()) >= 2,
    caseCode,
  );
  await shot(page, "E-open-case");
  check(
    "E6 form tạo vẫn giữ biển số sau khi mở phiếu cũ",
    (await plateInput.inputValue()) === plate,
  );
} catch (err) {
  check("lỗi không mong đợi", false, err instanceof Error ? err.message : err);
} finally {
  await browser.close();
  const removed = await api("DELETE", `/api/v2/cases-garage/${caseId}`);
  check("Z dọn phiếu thử (xóa mềm)", removed.status < 300, removed.status);
}
const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
