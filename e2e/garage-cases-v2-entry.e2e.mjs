// E2E nhập liệu phiếu dịch vụ trong drawer Garage V2 (/garage-cases-v2), plan garage-case-drawer-entry (KINDU-2763).
// A. Chi tiết báo giá có hai nút Nhập liệu / Xem phiếu; Xem phiếu hiện phiếu báo giá.
// B. Chỉnh sửa: đổi Chẩn đoán, số lượng dòng 1, thêm dòng dịch vụ; Lưu gửi PATCH + PUT + POST, API khớp.
// C. Chế độ xem: badge "Đã sửa ở ERP"; "Về giá trị KGara" theo field và theo dòng trả về giá trị KGara.
// Chỉ chạy trên DB dev/test/staging, không chạy production. `finally` về KGara mọi field/dòng và xóa dòng đã thêm.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin), E2E_CASE_ID.
// Chạy: bun run e2e:garage-cases-v2-entry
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
const TAG = `E2E-${Date.now().toString(36)}`;
const results = [];
const check = (name, pass, detail = "") => {
  results.push({ name, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + String(detail).slice(0, 160) : ""}`,
  );
};
const shot = (page, name) =>
  page.screenshot({ path: `${SHOTS}gcv2e-${name}.png` }).catch(() => {});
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
let branchId = "";
const api = async (method, path, body) => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(branchId ? { "x-erp-branch-id": branchId } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : null };
};
const detailOf = async (id) => {
  const { data } = await api("GET", `/api/v2/cases-garage/${id}`);
  return data?.data ?? data;
};
const activeLines = (record) =>
  (record?.services ?? [])
    .filter((l) => !l.externalDeletedAt)
    .sort((a, b) => a.lineNumber - b.lineNumber);
const poll = async (fn, ok, ms = 10000) => {
  const end = Date.now() + ms;
  let value = await fn();
  while (!ok(value) && Date.now() < end) {
    await new Promise((r) => setTimeout(r, 500));
    value = await fn();
  }
  return value;
};

// ---------- trình duyệt ----------
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 1600, height: 1000 },
});
const page = await context.newPage();
page.setDefaultTimeout(25000);
await page.goto(WEB, { waitUntil: "domcontentloaded" });
await page.fill("input[type=email]", EMAIL);
await page.fill("input[type=password]", PASSWORD);
await page.click("button[type=submit]");
await page.waitForFunction(
  () => !document.querySelector("input[type=password]"),
  null,
  { timeout: 30000 },
);
await page.waitForTimeout(1500);
branchId = (
  (await page.evaluate(() =>
    localStorage.getItem("erp-app.currentBranchId"),
  )) ?? ""
).replace(/^"|"$/g, "");

// Phiếu thử: phiếu KGara có dòng, chưa sửa đè gì (để về KGara là sạch).
let record = null;
if (process.env.E2E_CASE_ID) {
  record = await detailOf(process.env.E2E_CASE_ID);
} else {
  const list =
    (await api("GET", `/api/v2/cases-garage?page=1&pageSize=60&sort=-caseDate`))
      .data?.items ?? [];
  for (const row of list.filter((c) => c.origin === "KGARA_SYNC")) {
    const detail = await detailOf(row.id);
    const lines = activeLines(detail);
    if (
      lines.length > 0 &&
      lines[0].quantity !== null &&
      !(detail.overriddenFields ?? []).length &&
      !lines.some((l) => (l.overriddenFields ?? []).length)
    ) {
      record = detail;
      break;
    }
  }
}
check("A1 có phiếu thử", Boolean(record?.id), record?.caseCode);
if (!record?.id) {
  await browser.close();
  process.exit(1);
}
const caseId = record.id;
const original = {
  diagnosis: record.diagnosis ?? null,
  quantity: activeLines(record)[0].quantity,
  lineId: activeLines(record)[0].id,
  lineIds: new Set(activeLines(record).map((l) => l.id)),
};
const lineCount = activeLines(record).length;
const newQty = Number(original.quantity) + 1;
const newName = `${TAG} công`;
const field = (label) =>
  page.locator(`[aria-label="${label}"]:visible`).first();
const typeNumber = async (label, value) => {
  await field(label).click();
  await page.keyboard.press("Control+A");
  await page.keyboard.type(String(value));
};
const button = (name) =>
  page.getByRole("button", { name, exact: true }).first();

try {
  // ---------- A. Hai chế độ ----------
  await step("A hai nút Nhập liệu / Xem phiếu", page, async () => {
    await page.goto(`${WEB}/garage-cases-v2?tab=cases&open=${caseId}`, {
      waitUntil: "domcontentloaded",
    });
    await page
      .getByTestId("garage-case-entry-view")
      .waitFor({ timeout: 40000 });
    check("A2 mặc định mở Nhập liệu", true);
    await page.getByText("Xem phiếu", { exact: true }).first().click();
    await page.getByTestId("garage-quote-document").waitFor();
    check("A3 Xem phiếu hiện phiếu báo giá", true);
    await page.getByText("Nhập liệu", { exact: true }).first().click();
    await page.getByTestId("garage-case-entry-view").waitFor();
    check("A4 quay lại Nhập liệu", true);
  });

  // ---------- B. Sửa và lưu ----------
  await step("B sửa đầu phiếu, dòng và thêm dòng rồi lưu", page, async () => {
    await page
      .getByRole("button", { name: "Chuyển sang chế độ chỉnh sửa" })
      .first()
      .click();
    await field("Chẩn đoán").fill(`${TAG} chẩn đoán`);
    await typeNumber("Số lượng 1", newQty);
    await page.getByRole("button", { name: "Thêm dịch vụ" }).first().click();
    const n = lineCount + 1;
    await field(`Tên SP-DV ${n}`).fill(newName);
    await typeNumber(`Đơn giá ${n}`, 1000);
    const writes = [];
    const onResponse = (r) => {
      const m = r.request().method();
      if (
        r.url().includes(`/api/v2/cases-garage/${caseId}`) &&
        ["PATCH", "PUT", "POST", "DELETE"].includes(m)
      )
        writes.push(`${m} ${r.status()}`);
    };
    page.on("response", onResponse);
    await button("Lưu thay đổi").click();
    await field("Chẩn đoán").waitFor({ state: "detached", timeout: 20000 });
    page.off("response", onResponse);
    check("B1 lưu xong về chế độ xem", true);
    check(
      "B2 gửi PATCH đầu phiếu, PUT dòng, POST dòng mới (đều 2xx)",
      ["PATCH", "PUT", "POST"].every((m) =>
        writes.some((w) => w.startsWith(m) && / 2\d\d$/.test(w)),
      ) && !writes.some((w) => !/ 2\d\d$/.test(w)),
      writes.join(", "),
    );
    const after = await detailOf(caseId);
    const lines = activeLines(after);
    check(
      "B3 API: Chẩn đoán đã đổi và được đánh dấu sửa đè",
      after.diagnosis === `${TAG} chẩn đoán` &&
        (after.overriddenFields ?? []).includes("diagnosis"),
      after.diagnosis,
    );
    const first = lines.find((l) => l.id === original.lineId);
    check(
      "B4 API: số lượng dòng 1 đã đổi",
      Number(first?.quantity) === newQty,
      first?.quantity,
    );
    const added = lines.find((l) => !original.lineIds.has(l.id));
    check(
      "B5 API: có dòng dịch vụ mới",
      added?.productName === newName &&
        added?.productTypeCode === "DV" &&
        Number(added?.unitPrice) === 1000,
      added?.productName,
    );
  });

  // ---------- C. Về giá trị KGara ----------
  await step("C về giá trị KGara theo field và dòng", page, async () => {
    await page.getByText("Đã sửa ở ERP").first().waitFor();
    check("C1 thấy badge Đã sửa ở ERP", true);
    await button("Về giá trị KGara: Chẩn đoán").click();
    const h = await poll(
      () => detailOf(caseId),
      (r) => !(r.overriddenFields ?? []).includes("diagnosis"),
    );
    check(
      "C2 Chẩn đoán về giá trị KGara",
      (h.diagnosis ?? null) === original.diagnosis,
      h.diagnosis,
    );
    await button("Về giá trị KGara 1").click();
    const l = await poll(
      () => detailOf(caseId),
      (r) =>
        Number(
          activeLines(r).find((x) => x.id === original.lineId)?.quantity,
        ) === Number(original.quantity),
    );
    check(
      "C3 dòng 1 về số lượng KGara",
      Number(activeLines(l).find((x) => x.id === original.lineId)?.quantity) ===
        Number(original.quantity),
    );
  });
} finally {
  // Dọn: về KGara mọi field/dòng đã sửa, xóa dòng đã thêm.
  const now = await detailOf(caseId);
  if ((now?.overriddenFields ?? []).length)
    await api("POST", `/api/v2/cases-garage/${caseId}/revert`, {});
  for (const line of activeLines(now)) {
    if (!original.lineIds.has(line.id))
      await api("DELETE", `/api/v2/cases-garage/${caseId}/services/${line.id}`);
    else if ((line.overriddenFields ?? []).length)
      await api(
        "POST",
        `/api/v2/cases-garage/${caseId}/services/${line.id}/revert`,
        {},
      );
  }
  const clean = await detailOf(caseId);
  check(
    "Z dọn dữ liệu: không còn sửa đè, không còn dòng thêm",
    !(clean?.overriddenFields ?? []).length &&
      activeLines(clean).length === lineCount &&
      !activeLines(clean).some((l) => (l.overriddenFields ?? []).length),
  );
  await browser.close();
}

const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
