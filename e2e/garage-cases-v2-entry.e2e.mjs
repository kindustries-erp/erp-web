// E2E nhập liệu phiếu dịch vụ trong drawer Garage V2 (/garage-cases-v2), plan garage-case-drawer-entry (KINDU-2763).
// A. Chi tiết báo giá có hai nút Nhập liệu / Xem phiếu; Xem phiếu hiện phiếu báo giá.
// B. Chỉnh sửa: đổi Chẩn đoán (trong "Thông tin khác"), số lượng dòng 1, "Thêm dòng" rồi đổi Loại sang DV;
//    gõ tên hàng thì khung gợi ý phủ trên bảng (B0); Lưu gửi PATCH + PUT + POST, API khớp.
// C. Chế độ xem: badge "Đã sửa ở ERP"; "Về giá trị KGara" theo field và theo dòng trả về giá trị KGara.
// D. Báo giá phiếu NATIVE (KINDU-3750): phiếu KGara gửi `quote` thì 400; phiếu NATIVE tạo qua API (1 dòng
//    1.000.000 thuế 10%), nhập section "Thông tin báo giá" (ngang hàng, hẹp hơn Thông tin phiếu theo tỉ lệ 3:2) trên UI (xe bảo hiểm, BH trả 500.000, chiết khấu 10%,
//    HH môi giới, tên lái xe), Lưu gửi PATCH quote; server tính tổng 990.000, VAT 90.000, KH trả 490.000;
//    Xem phiếu hiện đúng số. `finally` xóa mềm phiếu NATIVE.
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
let nativeId = null;
const newQty = Number(original.quantity) + 1;
const newName = `${TAG} công`;
const field = (label) =>
  page.locator(`[aria-label="${label}"]:visible`).first();
const typeNumber = async (label, value) => {
  await field(label).click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.type(String(value));
};
const button = (name) =>
  page.getByRole("button", { name, exact: true }).first();
// "Chẩn đoán" nằm trong nhóm "Thông tin khác" (thu gọn mặc định): mở nhóm nếu đang đóng.
const openMoreInfo = async () => {
  const toggle = page
    .getByRole("button", { name: /^Thông tin khác/ })
    .and(page.locator("[aria-expanded=false]"));
  if (await toggle.count()) await toggle.first().click();
};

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
    await openMoreInfo();
    await field("Chẩn đoán").fill(`${TAG} chẩn đoán`);
    await typeNumber("Số lượng 1", newQty);
    // "Thêm dòng" thêm dòng phụ tùng (PT); bấm nút Loại để đổi sang dịch vụ (DV).
    await page.getByRole("button", { name: "Thêm dòng" }).first().click();
    const n = lineCount + 1;
    await page
      .getByRole("button", { name: `Loại ${n}` })
      .first()
      .click();
    // B0: gõ tên hàng có thật thì khung gợi ý phủ lên trên bảng (portal), không bị khung cuộn của bảng cắt.
    const sample = (
      await api("GET", "/api/v2/items-garage?search=&page=1&pageSize=1")
    ).data?.items?.[0]?.itemName;
    if (sample) {
      await field(`Tên SP-DV ${n}`).click();
      await field(`Tên SP-DV ${n}`).pressSequentially(sample.slice(0, 4), {
        delay: 40,
      });
      const panel = page.locator("[data-v2-autocomplete-panel]").first();
      await panel.locator("[role=option]").first().waitFor();
      const overlay = await panel.evaluate((el) => {
        const lines = document.querySelector(
          "[data-testid=garage-case-entry-lines]",
        );
        const r = el.getBoundingClientRect();
        const hit = document.elementFromPoint(
          r.left + r.width / 2,
          r.bottom - 6,
        );
        return {
          outside: !lines?.contains(el),
          onTop: Boolean(hit && el.contains(hit)),
        };
      });
      check(
        "B0 khung gợi ý Tên SP-DV nằm ngoài bảng và không bị cắt",
        overlay.outside && overlay.onTop,
        JSON.stringify(overlay),
      );
      await page.keyboard.press("Escape");
    } else {
      check("B0 khung gợi ý (bỏ qua: danh mục garage trống)", true);
    }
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
    await openMoreInfo();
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

  // ---------- D. Báo giá phiếu NATIVE ----------
  await step("D báo giá phiếu NATIVE", page, async () => {
    const sync = await api("PATCH", `/api/v2/cases-garage/${caseId}`, {
      quote: { driverName: "x" },
    });
    check("D0 phiếu KGara gửi quote thì 400", sync.status === 400, sync.status);

    const created = await api("POST", "/api/v2/cases-garage", {
      licensePlate: `${TAG}-NQ`,
      customerName: `${TAG} khách`,
      customerPhone: "84900000001",
      services: [
        {
          productName: `${TAG} công`,
          productTypeCode: "DV",
          quantity: 1,
          unitPrice: 1000000,
          taxRate: 10,
        },
      ],
    });
    nativeId = (created.data?.data ?? created.data)?.id ?? null;
    check("D1 tạo phiếu NATIVE qua API", Boolean(nativeId), created.status);
    if (!nativeId) return;

    await page.goto(`${WEB}/garage-cases-v2?tab=cases&open=${nativeId}`, {
      waitUntil: "domcontentloaded",
    });
    await page
      .getByTestId("garage-case-entry-view")
      .waitFor({ timeout: 40000 });
    await page
      .getByRole("button", { name: "Chuyển sang chế độ chỉnh sửa" })
      .first()
      .click();
    // "Thông tin báo giá" ngang hàng "Thông tin phiếu", chia 3:2 (viewport 1600 ≥ xl).
    const layout = await page.evaluate(() => {
      const box = (el) =>
        el
          ?.closest('.rounded-xl[class*="border-border/50"]')
          ?.getBoundingClientRect();
      const q = box(
        document.querySelector("[data-testid=garage-case-entry-quote]"),
      );
      const h = box(document.querySelector("[aria-label='Biển số xe']"));
      return q && h
        ? {
            qLeft: q.left,
            hRight: h.right,
            dTop: Math.abs(q.top - h.top),
            qW: q.width,
            hW: h.width,
            dH: Math.abs(q.height - h.height),
          }
        : null;
    });
    check(
      "D1b Thông tin báo giá bên phải, ngang hàng, cao bằng, hẹp hơn Thông tin phiếu (3:2)",
      layout &&
        layout.qLeft >= layout.hRight - 1 &&
        layout.dTop <= 4 &&
        layout.dH <= 2 &&
        Math.abs(layout.hW / layout.qW - 1.5) <= 0.1,
      JSON.stringify(layout),
    );
    await page.getByRole("switch", { name: "Xe bảo hiểm" }).first().click();
    await typeNumber("Bảo hiểm trả (sau thuế)", 500000);
    await typeNumber("Chiết khấu (%)", 10);
    await typeNumber("Hoa hồng MG", 50000);
    // Thông tin khách và xe của báo giá nằm trong nhóm thu gọn "Thông tin khác" của section báo giá.
    await page
      .getByTestId("garage-case-entry-quote")
      .getByRole("button", { name: /^Thông tin khác/ })
      .click();
    await field("Tên lái xe").fill(`${TAG} lái`);
    await shot(page, "D-quote-layout");
    const writes = [];
    const onResponse = (r) => {
      const m = r.request().method();
      if (r.url().includes(`/api/v2/cases-garage/${nativeId}`) && m !== "GET")
        writes.push(`${m} ${r.status()}`);
    };
    page.on("response", onResponse);
    await button("Lưu thay đổi").click();
    await field("Tên lái xe").waitFor({ state: "detached", timeout: 20000 });
    page.off("response", onResponse);
    check(
      "D2 Lưu gửi PATCH báo giá 2xx",
      writes.length > 0 && writes.every((w) => /^PATCH 2\d\d$/.test(w)),
      writes.join(", "),
    );

    const saved = await detailOf(nativeId);
    const q = saved?.quoteDetail ?? {};
    check(
      "D3 API: lưu field nhập",
      q.isInsuranceVehicle === true &&
        Number(q.discountRate) === 10 &&
        Number(q.brokerCommissionAmount) === 50000 &&
        q.driverName === `${TAG} lái`,
      JSON.stringify({
        ins: q.isInsuranceVehicle,
        rate: q.discountRate,
        broker: q.brokerCommissionAmount,
      }),
    );
    check(
      "D4 API: server tính trước thuế 1.000.000, sau CK 900.000, tổng 990.000",
      Number(q.preTaxAmount) === 1000000 &&
        Number(q.goodsTotalAmount) === 900000 &&
        Number(q.totalPayableAmount) === 990000,
      `${q.preTaxAmount} / ${q.goodsTotalAmount} / ${q.totalPayableAmount}`,
    );
    check(
      "D5 API: VAT 90.000, BH trả 500.000, KH trả 490.000",
      Number(saved.vatAmount) === 90000 &&
        Number(saved.insurerReceivableAmount) === 500000 &&
        Number(saved.customerReceivableAmount) === 490000,
      `${saved.vatAmount} / ${saved.insurerReceivableAmount} / ${saved.customerReceivableAmount}`,
    );

    await page.getByText("Xem phiếu", { exact: true }).first().click();
    const doc = page.getByTestId("garage-quote-document");
    await doc.waitFor();
    const text = await doc.innerText();
    check(
      "D6 Xem phiếu hiện tổng 990.000, BH trả 500.000, KH trả 490.000",
      ["990.000", "500.000", "490.000"].every((n) => text.includes(n)),
      text.replace(/\s+/g, " ").slice(0, 160),
    );
    await page.getByText("Nhập liệu", { exact: true }).first().click();
  });
} finally {
  if (nativeId) {
    await api("DELETE", `/api/v2/cases-garage/${nativeId}`);
    const gone = await api("GET", `/api/v2/cases-garage/${nativeId}`);
    check("Z0 xóa mềm phiếu NATIVE thử", gone.status === 404, gone.status);
  }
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
