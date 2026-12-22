// E2E nhập liệu phiếu dịch vụ trong drawer Garage V2 (/cases-garage), plan garage-case-drawer-entry (KINDU-2763).
// A. Chi tiết báo giá mở thẳng phần nhập liệu.
// B. Chỉnh sửa: đổi Chẩn đoán (trong "Thông tin khác"), số lượng dòng 1, "Thêm dòng" rồi đổi Loại sang DV;
//    gõ tên hàng thì khung gợi ý phủ trên bảng (B0); Lưu gửi PATCH + PUT + POST, API khớp.
// C. Chế độ xem: badge "Đã sửa ở ERP"; "Về giá trị KGara" theo field và theo dòng trả về giá trị KGara.
// D. Báo giá phiếu NATIVE (KINDU-3750): phiếu KGara gửi `quote` được sửa đè (c20f989c) rồi về KGara; phiếu NATIVE tạo qua API (1 dòng
//    1.000.000 thuế 10%), nhập trên UI (xe bảo hiểm, chiết khấu 10% và BH trả trước thuế 500.000 ở bảng tổng, HH môi giới ở "Thông tin báo giá"
//    bên phải "Xuất hóa đơn & bảo hiểm", tên lái xe ở Thông tin khách hàng), Lưu gửi PATCH quote kèm wantsInvoice; server tính tổng 990.000, VAT 90.000, BH trả 550.000, KH trả 440.000;
//    drawer hiện đúng số. `finally` xóa mềm phiếu NATIVE.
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
const testCustomerIds = [];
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
  // ---------- A. Mở drawer ----------
  await step("A mở phần nhập liệu", page, async () => {
    await page.goto(`${WEB}/cases-garage?tab=cases&open=${caseId}`, {
      waitUntil: "domcontentloaded",
    });
    await page
      .getByTestId("garage-case-entry-view")
      .waitFor({ timeout: 40000 });
    check("A2 mở phiếu vào thẳng phần nhập liệu", true);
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

  // Khách thử cho ô Bên bảo hiểm (D chọn từ dropdown, E kiểm lọc loại); dọn ở finally.
  const mkCustomer = async (customerType) => {
    const r = await api("POST", "/api/v2/customers-garage", {
      name: `${TAG} BH ${customerType}`,
      customerType,
    });
    const id = (r.data?.data ?? r.data)?.id ?? null;
    if (id) testCustomerIds.push(id);
    return id;
  };
  const insurerId = await mkCustomer("INSURER");
  const companyId = await mkCustomer("COMPANY");
  check("D00 tạo khách thử loại Bảo hiểm và Công ty", insurerId && companyId);

  // ---------- D. Báo giá phiếu NATIVE ----------
  await step("D báo giá phiếu NATIVE", page, async () => {
    // Từ c20f989c phiếu KGara được sửa đè báo giá; về KGara ngay để không ảnh hưởng bước dọn.
    const sync = await api("PATCH", `/api/v2/cases-garage/${caseId}`, {
      quote: { driverName: `${TAG} lái KGara` },
    });
    const overridden = await detailOf(caseId);
    check(
      "D0 phiếu KGara gửi quote được sửa đè (2xx, có field sửa đè)",
      sync.status < 300 && (overridden?.overriddenFields ?? []).length > 0,
      `${sync.status} ${(overridden?.overriddenFields ?? []).join(",")}`,
    );
    await api("POST", `/api/v2/cases-garage/${caseId}/revert`, {});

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

    await page.goto(`${WEB}/cases-garage?tab=cases&open=${nativeId}`, {
      waitUntil: "domcontentloaded",
    });
    await page
      .getByTestId("garage-case-entry-view")
      .waitFor({ timeout: 40000 });
    await page
      .getByRole("button", { name: "Chuyển sang chế độ chỉnh sửa" })
      .first()
      .click();
    // "Thông tin báo giá" nằm bên phải "Xuất hóa đơn & bảo hiểm", cùng hàng (viewport 1600 ≥ xl).
    const layout = await page.evaluate(() => {
      const box = (id) => {
        const el = document.querySelector(`[data-testid=${id}]`);
        return (
          el?.closest('.rounded-xl[class*="border-border/50"]') ?? el
        )?.getBoundingClientRect();
      };
      const q = box("garage-case-entry-quote");
      const inv = box("garage-case-entry-invoice");
      return q && inv
        ? {
            qLeft: q.left,
            invRight: inv.right,
            dTop: Math.abs(q.top - inv.top),
          }
        : null;
    });
    check(
      "D1b Thông tin báo giá bên phải, cùng hàng Xuất hóa đơn & bảo hiểm",
      layout && layout.qLeft >= layout.invRight - 1 && layout.dTop <= 4,
      JSON.stringify(layout),
    );
    // Xe bảo hiểm nằm cuối Thông tin khách hàng (không còn trên header bảng tổng); bật thì bắt buộc Bên bảo hiểm.
    const summary = page.getByTestId("garage-case-entry-summary-table");
    check(
      "D1c công tắc Xe bảo hiểm không còn trên header bảng tổng",
      (await summary.getByRole("switch", { name: "Xe bảo hiểm" }).count()) ===
        0,
    );
    const insurerBox = page.getByTestId("garage-case-entry-insurer").first();
    const customerBox = await page.evaluate(() => {
      const el = document.querySelector(
        '[data-testid="garage-case-entry-insurer"]',
      );
      const section = el?.closest('.rounded-xl[class*="border-border/50"]');
      return section?.textContent?.includes("Thông tin khách hàng") ?? false;
    });
    check(
      "D1c2 nhóm Xe bảo hiểm nằm trong section Thông tin khách hàng",
      customerBox,
    );
    await insurerBox.getByRole("switch", { name: "Xe bảo hiểm" }).click();
    await field("Bên bảo hiểm").waitFor({ timeout: 10000 });
    check(
      "D1e bật Xe bảo hiểm thì có nút + Thêm bên bảo hiểm trước ô chọn",
      await insurerBox
        .getByRole("button", { name: "Thêm bên bảo hiểm" })
        .isVisible(),
    );
    await button("Lưu thay đổi").click();
    await page.waitForTimeout(800);
    check(
      "D1d bật Xe bảo hiểm mà trống Bên bảo hiểm thì báo Bắt buộc nhập, chưa lưu",
      (await page.getByText("Bắt buộc nhập").first().isVisible()) &&
        (await field("Bên bảo hiểm").isVisible()),
    );
    await field("Bên bảo hiểm").click();
    await page.keyboard.type(`${TAG} BH`);
    const insurerOption = page
      .getByRole("option", { name: new RegExp(`${TAG} BH INSURER`) })
      .first();
    await insurerOption.waitFor({ timeout: 10000 });
    check(
      "D1f dropdown chỉ có khách loại Bảo hiểm",
      (await page
        .getByRole("option", { name: new RegExp(`${TAG} BH COMPANY`) })
        .count()) === 0,
    );
    await insurerOption.click();
    // Chiết khấu và phần BH trả nằm trong bảng tổng dưới Hạng mục (ô "Chiết khấu (%)" phía trên là áp dụng cho từng dòng).
    const typeIn = async (loc, value) => {
      await loc.click();
      await page.keyboard.press("ControlOrMeta+A");
      await page.keyboard.type(String(value));
    };
    await typeIn(
      summary.locator('[aria-label="Chiết khấu (%)"]:visible').first(),
      10,
    );
    await typeIn(
      summary.locator('[aria-label="Bảo hiểm trả"]:visible').first(),
      500000,
    );
    await typeNumber("Hoa hồng MG", 50000);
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
        q.insurerName === `${TAG} BH INSURER` &&
        Number(q.discountRate) === 10 &&
        Number(q.brokerCommissionAmount) === 50000 &&
        q.driverName === `${TAG} lái`,
      JSON.stringify({
        ins: q.isInsuranceVehicle,
        insurer: q.insurerName,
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
    // Ô "Bảo hiểm trả" của bảng tổng là số trước thuế: 500.000 + thuế 10% = 550.000; KH trả 990.000 − 550.000.
    check(
      "D5 API: VAT 90.000, BH trả 550.000, KH trả 440.000",
      Number(saved.vatAmount) === 90000 &&
        Number(saved.insurerReceivableAmount) === 550000 &&
        Number(saved.customerReceivableAmount) === 440000,
      `${saved.vatAmount} / ${saved.insurerReceivableAmount} / ${saved.customerReceivableAmount}`,
    );

    const text = await page.getByRole("dialog").first().innerText();
    check(
      "D6 drawer hiện tổng 990.000, BH trả 550.000, KH trả 440.000",
      ["990.000", "550.000", "440.000"].every((n) => text.includes(n)),
      text.replace(/\s+/g, " ").slice(0, 160),
    );
  });

  // ---------- E. Gợi ý Bên bảo hiểm chỉ lấy khách loại Bảo hiểm ----------
  await step("E gợi ý bên bảo hiểm", page, async () => {
    const q = encodeURIComponent(`${TAG} BH`);
    const ids = async (type) => {
      const r = await api(
        "GET",
        `/api/v2/customers-garage/suggest?q=${q}${type ? `&customerType=${type}` : ""}`,
      );
      return (r.data?.data ?? []).map((c) => c.id);
    };
    const insurers = await ids("INSURER");
    const all = await ids();
    check(
      "E1 suggest customerType=INSURER chỉ trả khách Bảo hiểm",
      insurers.includes(insurerId) && !insurers.includes(companyId),
      JSON.stringify(insurers),
    );
    check(
      "E2 suggest không lọc loại vẫn trả cả hai",
      all.includes(insurerId) && all.includes(companyId),
    );
  });
} finally {
  for (const id of testCustomerIds)
    await api("DELETE", `/api/v2/customers-garage/${id}`);
  if (testCustomerIds.length) {
    const left = await Promise.all(
      testCustomerIds.map((id) => api("GET", `/api/v2/customers-garage/${id}`)),
    );
    check(
      "Z1 xóa mềm khách thử",
      left.every((r) => r.status === 404),
      left.map((r) => r.status).join(","),
    );
  }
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
