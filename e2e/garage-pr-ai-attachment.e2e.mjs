// E2E AI đọc tệp đính kèm trong drawer Đề nghị mua Garage (/garage-procurement?tab=requests).
// A. Tạo phiếu: chọn 2 tệp, bật "Lưu file vào phiếu" cho 1 tệp, Đọc tất cả (gộp số lượng),
//    hỏi tạo món mới (có quyền thì tạo 1 mã), đọc lại -> hỏi Thêm/Thay -> Thêm vào cuối -> Không tạo,
//    Lưu nháp -> tệp đã bật được tải lên phiếu.
// B. Phiếu đã hủy: vẫn có khu đính kèm, không có nút AI; API vẫn cho tải tệp lên.
// Kết quả AI được giả lập bằng page.route để ổn định (E2E_AI_REAL=1 để gọi AI thật).
// Dọn: xóa tệp, xóa mềm phiếu, xóa mềm mã hàng vừa tạo.
// Chạy: bun run e2e:garage-pr-ai-attachment (E2E_PASSWORD bắt buộc, xem skill erp-e2e-playwright).
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

const API = resolveApiUrl();
const WEB = resolveWebUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const TAO_EMAIL = process.env.E2E_TAO_EMAIL ?? "ai-test-tao@example.com";
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
const AI_REAL = process.env.E2E_AI_REAL === "1";
if (!PASSWORD) {
  console.error("Thiếu E2E_PASSWORD. Đặt mật khẩu tài khoản test rồi chạy lại.");
  process.exit(2);
}
const SHOTS = new URL("./.artifacts/", import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });
const TAG = `E2E-AIATT-${Date.now()}`;
const ITEM_NAME = `${TAG} Keo dán`;
const results = [];
const check = (name, pass, detail = "") => {
  results.push({ name, pass: !!pass });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + String(detail).slice(0, 160) : ""}`);
};
const step = async (name, fn) => {
  try {
    await fn();
  } catch (e) {
    check(`${name} (exception)`, false, e.message);
    await page.screenshot({ path: `${SHOTS}aiatt-${name.slice(0, 20).replace(/\W+/g, "_")}.png` }).catch(() => {});
  }
};
const poll = async (fn, ok, tries = 30) => {
  let v = null;
  for (let i = 0; i < tries; i++) {
    v = await fn();
    if (ok(v)) return v;
    await new Promise((r) => setTimeout(r, 500));
  }
  return v;
};

async function apiLogin(email) {
  const r = await fetch(`${API}/api/v2/auth-sessions/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: PASSWORD }),
  });
  const b = await r.json();
  return { token: b.data?.accessToken, userId: b.data?.user?.id };
}
async function api(s, method, path, body) {
  const r = await fetch(`${API}/api/v2${path}`, {
    method,
    headers: { Authorization: `Bearer ${s.token}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let data = null;
  try {
    data = await r.json();
  } catch {
    /* no body */
  }
  return { status: r.status, data };
}
async function apiUpload(s, path, name) {
  const form = new FormData();
  form.append("files", new Blob([pdfBytes(name)], { type: "application/pdf" }), name);
  const r = await fetch(`${API}/api/v2${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${s.token}` },
    body: form,
  });
  return r.status;
}
const pdfBytes = (text) =>
  Buffer.from(
    `%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\n% ${text}\ntrailer<</Root 1 0 R>>\n%%EOF\n`,
  );
const filePayload = (name) => ({ name, mimeType: "application/pdf", buffer: pdfBytes(name) });

// Mỗi tệp AI trả 1 dòng hàng mới cùng tên: Đọc tất cả 2 tệp -> 1 dòng, số lượng 1 + 2 = 3
let previewCalls = 0;
const fakePreview = () => {
  previewCalls += 1;
  return {
    invoice: { sellerName: null, sellerTaxCode: null, invoiceNo: null, invoiceDate: null, total: null },
    lines: [
      {
        itemName: ITEM_NAME,
        itemCode: null,
        unit: "Tuýp",
        qtyRequested: previewCalls === 2 ? 2 : 1,
        estUnitPrice: 25000,
        itemType: "VT",
        lineType: "GOODS",
        match: { status: "NEW" },
      },
    ],
    warnings: [],
    ai: { tier: "low", model: "e2e", latencyMs: 1 },
  };
};

const tao = await apiLogin(TAO_EMAIL);
check("Đăng nhập API người tạo", Boolean(tao.token));
const profile = await api(tao, "GET", "/auth-sessions/profile");
const perms = JSON.stringify(profile.data ?? {});
const has = (resource, action) =>
  new RegExp(`${resource}[^\\]]{0,80}(${action}|\\*)`).test(perms) || perms.includes('"*"');
const canAi = has("ai_hub_garage", "create");
const canItems = has("garage_items", "create");
const canUpdate = has("garage_procurement_requests", "update");
console.log(`INFO quyền: ai_hub_garage.create=${canAi} garage_items.create=${canItems} pr.update=${canUpdate}`);

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox"] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
page.setDefaultTimeout(20000);
if (!AI_REAL) {
  await page.route("**/api/v2/ai-hub-garage/invoice-preview", (route) =>
    route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify(fakePreview()) }),
  );
}
const ensureCalls = [];
page.on("request", (req) => {
  if (req.method() === "POST" && req.url().endsWith("/api/v2/ai-hub-garage/items")) ensureCalls.push(req.postDataJSON());
});

let prId = null;
const createdItemIds = [];

await step("A0 đăng nhập và mở drawer tạo đề nghị", async () => {
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.fill("input[type=email]", TAO_EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForFunction(() => !document.querySelector("input[type=password]"), null, { timeout: 30000 });
  await page.goto(`${WEB}/garage-procurement?tab=requests`, { waitUntil: "domcontentloaded" });
  await page.locator("table").first().waitFor({ timeout: 30000 });
  await page.getByRole("button", { name: /^Tạo/ }).first().click();
  await page.getByRole("dialog").first().getByRole("button", { name: "Lưu nháp", exact: true }).waitFor();
  check("A0 drawer tạo đề nghị mở", true);
});
const dialog = page.getByRole("dialog").first();

if (!canAi) {
  await step("A1 không có quyền AI: không có khối tệp cho AI", async () => {
    check("A1 không có nút Đọc bằng AI", (await dialog.getByRole("button", { name: /Đọc bằng AI/ }).count()) === 0);
  });
} else {
  await step("A1 chọn 2 tệp, bật lưu 1 tệp", async () => {
    await dialog.locator('input[type="file"]').setInputFiles([filePayload(`${TAG}-hd1.pdf`), filePayload(`${TAG}-hd2.pdf`)]);
    const rows = dialog.getByTestId("ai-attachment-file");
    await rows.nth(1).waitFor();
    check("A1 hiện 2 tệp", (await rows.count()) === 2);
    if (canUpdate) {
      await rows.first().getByRole("switch").click();
      check("A1 bật Lưu file vào phiếu", (await rows.first().getByRole("switch").getAttribute("aria-checked")) === "true");
    } else {
      check("A1 không có quyền sửa phiếu: không có công tắc lưu", (await rows.first().getByRole("switch").count()) === 0);
    }
  });

  await step("A2 Đọc tất cả -> gộp dòng, hỏi tạo món mới", async () => {
    await dialog.getByRole("button", { name: "Đọc tất cả", exact: true }).click();
    if (canItems) {
      const modal = page.getByRole("dialog", { name: /mặt hàng chưa có trong kho/ });
      await modal.waitFor();
      check("A2 modal món mới liệt kê 1 món (đã gộp)", (await modal.getByTestId("ai-new-item").count()) === 1);
      const created = page.waitForResponse((r) => r.url().endsWith("/ai-hub-garage/items") && r.request().method() === "POST");
      await modal.getByRole("button", { name: "Tạo 1 mã hàng", exact: true }).click();
      const res = await created;
      const body = await res.json().catch(() => ({}));
      for (const item of body.items ?? []) if (item.created) createdItemIds.push(item.id);
      check("A2 tạo mã hàng (POST items 2xx)", res.status() < 300, `status ${res.status()}`);
    } else {
      check("A2 không có quyền tạo mã: không hỏi", (await page.getByRole("dialog", { name: /mặt hàng chưa có/ }).count()) === 0);
    }
    const name = dialog.getByRole("textbox", { name: "Tên", exact: true }).first();
    await poll(async () => name.inputValue(), (v) => v === ITEM_NAME, 20);
    check("A2 điền tên dòng hàng", (await name.inputValue()) === ITEM_NAME);
    const qty = await dialog.getByRole("textbox", { name: "Số lượng", exact: true }).first().inputValue();
    check("A2 số lượng gộp 2 tệp = 3", qty === "3", qty);
    const code = await dialog.getByPlaceholder("Mã...").first().inputValue();
    check("A2 mã hàng", canItems ? code.trim().length > 0 : code === "", code);
    const note = await dialog.getByRole("textbox", { name: "Ghi chú", exact: true }).first().inputValue().catch(() => "");
    check("A2 đơn vị ghi vào Ghi chú", note.includes("Tuýp"), note);
  });

  await step("A3 đọc lại 1 tệp -> hỏi Thêm/Thay -> Thêm vào cuối", async () => {
    await dialog.getByTestId("ai-attachment-file").nth(1).getByRole("button", { name: /Đọc bằng AI/ }).click();
    const merge = page.getByRole("dialog", { name: "Bảng đã có dòng hàng" });
    await merge.waitFor();
    check("A3 hỏi Thêm vào cuối / Thay toàn bộ", true);
    await merge.getByRole("button", { name: "Thêm vào cuối", exact: true }).click();
    if (canItems) {
      const modal = page.getByRole("dialog", { name: /mặt hàng chưa có trong kho/ });
      await modal.waitFor();
      await modal.getByRole("button", { name: "Không tạo", exact: true }).click();
    }
    const names = dialog.getByRole("textbox", { name: "Tên", exact: true });
    await poll(async () => names.count(), (n) => n === 2, 20);
    check("A3 bảng có 2 dòng", (await names.count()) === 2);
    const code2 = await dialog.getByPlaceholder("Mã...").nth(1).inputValue();
    check("A3 dòng không tạo mã để trống mã", code2 === "", code2);
  });

  await step("A4 Lưu nháp -> tệp đã bật được lưu vào phiếu", async () => {
    const box = dialog.locator("label", { hasText: /^Nội dung$/ }).locator("xpath=following::*[self::input or self::textarea][1]");
    await box.fill(TAG);
    const created = page.waitForResponse(
      (r) => /\/api\/v2\/procurement-requests-garage$/.test(r.url().split("?")[0]) && r.request().method() === "POST",
    );
    await dialog.getByRole("button", { name: "Lưu nháp", exact: true }).click();
    const res = await created;
    prId = (await res.json().catch(() => ({})))?.data?.id ?? (await res.json().catch(() => ({})))?.id ?? null;
    if (!prId) {
      const found = await api(tao, "GET", `/procurement-requests-garage?search=${encodeURIComponent(TAG)}&page=1`);
      prId = found.data?.items?.[0]?.id ?? null;
    }
    check("A4 lưu nháp tạo phiếu", Boolean(prId), `status ${res.status()}`);
    if (!canUpdate) return;
    const list = await poll(
      async () => (await api(tao, "GET", `/procurement-requests-garage/${prId}/attachments`)).data?.items ?? [],
      (items) => items.length > 0,
    );
    check("A4 đúng 1 tệp đã bật được lưu", list.length === 1 && list[0].fileName === `${TAG}-hd1.pdf`, list.map((f) => f.fileName).join(","));
    await page.getByText(`${TAG}-hd1.pdf`).first().waitFor({ timeout: 20000 }).catch(() => {});
    check("A4 drawer phiếu đã lưu hiện tệp đính kèm", (await page.getByText(`${TAG}-hd1.pdf`).count()) > 0);
  });
}

await step("B phiếu đã hủy: có đính kèm, không có AI", async () => {
  if (!prId) {
    const r = await api(tao, "POST", "/procurement-requests-garage", {
      title: TAG,
      requestDate: new Date().toISOString().slice(0, 10),
      lines: [{ lineType: "GOODS", itemName: ITEM_NAME, qtyRequested: 1 }],
    });
    prId = r.data?.data?.id ?? r.data?.id ?? null;
  }
  // Chỉ hủy được khi đang chờ duyệt/đã duyệt: gửi duyệt trước, người duyệt là tài khoản test admin
  const approver = await apiLogin(ADMIN_EMAIL);
  let submit = await api(tao, "POST", `/procurement-requests-garage/${prId}/submit`, {});
  if (submit.status >= 300) {
    submit = await api(tao, "POST", `/procurement-requests-garage/${prId}/submit`, { approverId: approver.userId });
  }
  console.log(`INFO gửi duyệt: ${submit.status} ${submit.status >= 300 ? JSON.stringify(submit.data).slice(0, 160) : ""}`);
  const cancel = await api(tao, "POST", `/procurement-requests-garage/${prId}/cancel`, { reason: "E2E" });
  check("B hủy phiếu", cancel.status < 300, `status ${cancel.status}`);
  if (canUpdate) {
    const up = await apiUpload(tao, `/procurement-requests-garage/${prId}/attachments`, `${TAG}-sau-huy.pdf`);
    check("B phiếu đã hủy vẫn tải tệp lên được (API)", up < 300, `status ${up}`);
  }
  await page.keyboard.press("Escape").catch(() => {});
  await page.goto(`${WEB}/garage-procurement?tab=requests&open=${prId}`, { waitUntil: "domcontentloaded" });
  const d = page.getByRole("dialog").first();
  await d.waitFor({ timeout: 30000 });
  await d.getByText("Đã hủy").first().waitFor({ timeout: 20000 }).catch(() => {});
  if (canUpdate) {
    await d.getByText(`${TAG}-sau-huy.pdf`).first().waitFor({ timeout: 20000 }).catch(() => {});
    check("B drawer phiếu hủy hiện tệp đính kèm", (await d.getByText(`${TAG}-sau-huy.pdf`).count()) > 0);
  }
  check("B không có nút Đọc bằng AI", (await d.getByRole("button", { name: /Đọc bằng AI|Đọc tất cả/ }).count()) === 0);
  check("B không có ô chọn tệp cho AI", (await d.getByText("Kéo thả hoặc bấm để chọn ảnh, PDF").count()) === 0);
  await page.screenshot({ path: `${SHOTS}aiatt-B-cancelled.png` }).catch(() => {});
});

// Dọn dữ liệu
try {
  if (prId) {
    const files = (await api(tao, "GET", `/procurement-requests-garage/${prId}/attachments`)).data?.items ?? [];
    for (const f of files) await api(tao, "DELETE", `/procurement-requests-garage/${prId}/attachments/${f.id}`);
    const del = await api(tao, "DELETE", `/procurement-requests-garage/${prId}`);
    console.log(`INFO dọn: xóa ${files.length} tệp, xóa mềm phiếu (${del.status})`);
  }
  for (const id of createdItemIds) {
    const del = await api(tao, "DELETE", `/items-garage/${id}`);
    console.log(`INFO dọn: xóa mềm mã hàng ${id} (${del.status})`);
  }
} catch (e) {
  console.log("WARN dọn dữ liệu lỗi:", e.message);
}
await browser.close();

const failed = results.filter((r) => !r.pass);
console.log(`\nTổng: ${results.length - failed.length}/${results.length} PASS${AI_REAL ? " (AI thật)" : " (AI giả lập)"}`);
process.exit(failed.length ? 1 : 0);
