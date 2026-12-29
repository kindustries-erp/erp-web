// E2E giá mua/giá bán của mã hàng garage và ô "Giá vốn" của modal Nội bộ trong drawer phiếu dịch vụ (/cases-garage).
// A. Tạo qua API: phiếu NATIVE có 1 dòng phụ tùng (SL 2, đơn giá 150.000, chưa có giá vốn) và mã hàng `<TAG>-A`
//    giá bán 200.000, giá mua 120.000.
// B. Mở phiếu: giá vốn chỉ có ở modal Nội bộ. Bật sửa. Ô Mã SP dòng 1 gõ `<TAG>-A` rồi chọn gợi ý: Giá vốn = 120.000 (giá mua),
//    Đơn giá = 200.000 (giá bán).
// C. "Thêm dòng", ô Mã SP dòng 2 gõ `<TAG>-B` (chưa có), chọn "Thêm mã hàng mới": drawer tạo mã không có
//    ô mã (hệ thống tự đặt khi lưu); chọn loại PT, nhập tên, giá mua 80.000, giá bán 110.000, Lưu: dòng 2 điền mã mới, Giá vốn 80.000, Đơn giá 110.000. Nhập SL 3.
// D. "Lưu thay đổi": API lưu partsCost là tổng vốn dòng (phiếu NATIVE): dòng 1 = 240.000, dòng 2 = 240.000.
//    Chế độ xem hiện Giá vốn theo đơn vị (120.000 và 80.000).
// E. API mã vừa tạo có giá mua 80.000, giá bán 110.000; trang /garage-items có cột "Giá mua" và "Giá bán".
// F. Drawer "Phiếu dịch vụ mới": nút "Thêm mã hàng" ở chân drawer mở drawer tạo mã; lưu mã mới (giá mua 50.000,
//    giá bán 90.000) thì dòng trống 1 nhận mã, Giá vốn 50.000, Đơn giá 90.000.
// G. Cùng drawer tạo phiếu: bật "Xe bảo hiểm", chọn khách Bảo hiểm thử `<TAG> BH` trong dropdown "Bên bảo hiểm"
//    thì ô hiện tên vừa chọn; bấm "+ Thêm bên bảo hiểm" tạo khách Bảo hiểm mới (tên, SĐT) thì ô tự chọn khách đó;
//    ô "Khách hàng" có nút "+ Thêm khách hàng". Không lưu phiếu.
// `finally` xóa mềm phiếu, ba mã hàng và khách Bảo hiểm thử. Chỉ chạy trên DB dev/test/staging.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin), E2E_CHROME_PATH.
// Chạy: bun run e2e:garage-case-line-cost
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
const TAG = `E2E${Date.now().toString(36).toUpperCase()}`;
const CODE_A = `${TAG}-A`;
// Chữ gõ để tìm (chưa có trong danh mục); mã thật do hệ thống tự đặt khi lưu.
const CODE_B = `${TAG}-B`;
let codeB = null;
let codeC = null;
const results = [];
const check = (name, pass, detail = "") => {
  results.push({ name, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + String(detail).slice(0, 160) : ""}`,
  );
};
const shot = (page, name) =>
  page.screenshot({ path: `${SHOTS}gccost-${name}.png` }).catch(() => {});
async function step(name, page, fn) {
  try {
    await fn();
  } catch (err) {
    await shot(page, name.replace(/\W+/g, "-"));
    check(name, false, err instanceof Error ? err.message : err);
  }
}
const digits = (v) => Number(String(v ?? "").replace(/[^\d]/g, "") || 0);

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
const unwrap = (res) => res.data?.data ?? res.data;
const activeLines = (record) =>
  (record?.services ?? [])
    .filter((l) => !l.externalDeletedAt)
    .sort((a, b) => a.lineNumber - b.lineNumber);
const findItem = async (code) => {
  const res = await api(
    "GET",
    `/api/v2/items-garage?search=${encodeURIComponent(code)}&page=1&pageSize=5`,
  );
  return (res.data?.items ?? []).find((i) => i.itemCode === code) ?? null;
};

// ---------- trình duyệt ----------
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const page = await (
  await browser.newContext({ viewport: { width: 1700, height: 1000 } })
).newPage();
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

let caseId = null;
let caseCode = null;
let insurerId = null;
let createdInsurerId = null;
const field = (label) =>
  page.locator(`[aria-label="${label}"]:visible`).first();
const caseDrawer = () =>
  page.getByRole("dialog").filter({ hasText: caseCode }).first();
// Giá vốn và GCN nằm trong modal "Nội bộ", không có trên bảng hạng mục.
const internal = page.getByTestId("garage-case-internal-modal");
const openInternal = async () => {
  await page
    .getByRole("button", { name: "Nội bộ", exact: true })
    .locator("visible=true")
    .last()
    .click();
  await internal.waitFor();
};
const closeInternal = async () => {
  await page.getByRole("button", { name: "Xong", exact: true }).last().click();
  await internal.waitFor({ state: "hidden" });
};
const unitCostOf = async (n) => {
  await openInternal();
  const cost = digits(await field(`Giá vốn ${n}`).inputValue());
  await closeInternal();
  return cost;
};
// Loại hàng bắt buộc khi tạo mã mới.
const pickItemType = async (itemDrawer, code) => {
  await itemDrawer.locator('[aria-label="Loại"]').first().click();
  await page
    .getByRole("option", { name: new RegExp(`^${code}\\b`) })
    .first()
    .click();
};
// Gõ vào ô mã hàng của dòng và chờ danh sách gợi ý theo mã.
const typeCode = async (n, code) => {
  const input = field(`Mã SP ${n}`);
  await input.click();
  await input.pressSequentially(code, { delay: 30 });
};

try {
  // ---------- A. Dữ liệu nền ----------
  const created = await api("POST", "/api/v2/cases-garage", {
    licensePlate: `${TAG}-XE`,
    customerName: `${TAG} khách`,
    customerPhone: "84900000003",
    services: [
      {
        productName: `${TAG} phụ tùng`,
        productTypeCode: "PT",
        quantity: 2,
        unitPrice: 150000,
        taxRate: 0,
      },
    ],
  });
  const record = unwrap(created);
  caseId = record?.id ?? null;
  caseCode = record?.caseCode ?? null;
  check("A1 tạo phiếu NATIVE qua API", Boolean(caseId), caseCode);
  const itemA = await api("POST", "/api/v2/items-garage", {
    itemCode: CODE_A,
    itemName: `${TAG} lọc dầu`,
    unit: "Cái",
    unitPrice: 200000,
    purchasePrice: 120000,
  });
  check("A2 tạo mã hàng A qua API", itemA.status < 300, itemA.status);
  if (!caseId) throw new Error("Không tạo được phiếu");

  // ---------- B. Chọn mã có sẵn: giá vốn theo đơn giá danh mục ----------
  await step("B chọn mã có sẵn", page, async () => {
    await page.goto(`${WEB}/cases-garage?tab=cases&open=${caseId}`, {
      waitUntil: "domcontentloaded",
    });
    await page
      .getByTestId("garage-case-entry-view")
      .first()
      .waitFor({ timeout: 40000 });
    const lines = page.getByTestId("garage-case-entry-lines").first();
    const costHeader = (root) =>
      root.getByRole("columnheader", { name: "Giá vốn" }).count();
    const onTable = await costHeader(lines);
    await openInternal();
    check(
      "B0 cột Giá vốn chỉ có trong modal Nội bộ",
      onTable === 0 && (await costHeader(internal)) === 1,
    );
    await closeInternal();
    await caseDrawer()
      .getByRole("button", { name: "Chuyển sang chế độ chỉnh sửa" })
      .first()
      .click();
    await caseDrawer()
      .getByRole("button", { name: "Lưu thay đổi" })
      .waitFor({ timeout: 15000 });
    await typeCode(1, CODE_A);
    await page
      .locator("[data-v2-autocomplete-panel]")
      .getByText(CODE_A, { exact: true })
      .first()
      .click({ timeout: 10000 });
    await page.waitForTimeout(300);
    const cost = await unitCostOf(1);
    const price = digits(await field("Đơn giá 1").inputValue());
    check(
      "B1 Giá vốn dòng 1 = giá mua danh mục 120.000",
      cost === 120000,
      cost,
    );
    check(
      "B2 Đơn giá dòng 1 = giá bán danh mục 200.000",
      price === 200000,
      price,
    );
    await shot(page, "B-picked");
  });

  // ---------- C. Thêm mã hàng mới ngay trong phiếu ----------
  await step("C thêm mã hàng mới", page, async () => {
    await caseDrawer().getByRole("button", { name: "Thêm dòng" }).click();
    await field("Mã SP 2").waitFor();
    await typeCode(2, CODE_B);
    const createOption = page
      .locator("[data-v2-autocomplete-panel]")
      .getByText(/Thêm mã hàng mới/)
      .first();
    await createOption.waitFor({ timeout: 10000 });
    check("C0 có mục Thêm mã hàng mới", true);
    await createOption.click();
    const itemDrawer = page
      .getByRole("dialog")
      .filter({ has: page.locator('[aria-label="Giá mua"]') })
      .last();
    await itemDrawer.waitFor({ timeout: 10000 });
    check(
      "C1 drawer tạo mã không có ô Mã hàng",
      (await itemDrawer.locator('[aria-label="Mã hàng"]').count()) === 0,
    );
    await pickItemType(itemDrawer, "PT");
    await itemDrawer
      .locator('[aria-label="Tên hàng"]')
      .first()
      .fill(`${TAG} má phanh`);
    for (const [label, value] of [
      ["Giá mua", "80000"],
      ["Giá bán", "110000"],
    ]) {
      const input = itemDrawer.locator(`[aria-label="${label}"]`).first();
      await input.click();
      await input.pressSequentially(value);
    }
    await shot(page, "C-item-drawer");
    const createdRes = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        /\/api\/v2\/items-garage$/.test(r.url()),
    );
    await itemDrawer.getByRole("button", { name: "Lưu", exact: true }).click();
    const resB = await createdRes;
    codeB = (await resB.json()).data?.itemCode ?? null;
    check(
      "C2 POST mã hàng mới 2xx, mã tự đặt HH-xxxxxx",
      resB.ok() && /^HH-\d{6}$/.test(codeB ?? ""),
      codeB,
    );
    await itemDrawer.waitFor({ state: "hidden", timeout: 10000 });
    await page.waitForTimeout(300);
    check(
      "C3 dòng 2 điền mã vừa tạo",
      (await field("Mã SP 2").inputValue()) === codeB,
      await field("Mã SP 2").inputValue(),
    );
    const cost2 = await unitCostOf(2);
    check("C4 Giá vốn dòng 2 = giá mua 80.000", cost2 === 80000, cost2);
    const price2 = digits(await field("Đơn giá 2").inputValue());
    check("C5 Đơn giá dòng 2 = giá bán 110.000", price2 === 110000, price2);
    const qty = field("Số lượng 2");
    await qty.click();
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.type("3");
    await qty.press("Tab");
    await shot(page, "C-line2");
  });

  // ---------- D. Lưu và kiểm API ----------
  await step("D lưu phiếu", page, async () => {
    await caseDrawer().getByRole("button", { name: "Lưu thay đổi" }).click();
    let lines = [];
    for (let i = 0; i < 20; i++) {
      await page.waitForTimeout(500);
      lines = activeLines(
        unwrap(await api("GET", `/api/v2/cases-garage/${caseId}`)),
      );
      if (lines.length === 2 && lines[1].partsCost != null) break;
    }
    check(
      "D1 dòng 1 partsCost = 120.000 × SL 2",
      lines[0]?.partsCost === 240000 &&
        lines[0]?.unitPrice === 200000 &&
        lines[0]?.productCode === CODE_A,
      `${lines[0]?.productCode} ${lines[0]?.partsCost}`,
    );
    check(
      "D2 dòng 2 partsCost = 80.000 × SL 3, đơn giá 110.000",
      lines[1]?.partsCost === 240000 &&
        lines[1]?.unitPrice === 110000 &&
        lines[1]?.productCode === codeB,
      `${lines[1]?.productCode} ${lines[1]?.partsCost} ${lines[1]?.unitPrice}`,
    );
    await caseDrawer()
      .getByRole("button", { name: "Lưu thay đổi" })
      .waitFor({ state: "hidden", timeout: 15000 });
    await page.waitForTimeout(800);
    await openInternal();
    const text = await internal.innerText();
    check(
      "D3 chế độ xem hiện giá vốn theo đơn vị",
      text.includes("120.000") && text.includes("80.000"),
    );
    await shot(page, "D-saved");
    await closeInternal();
  });

  // ---------- E. Danh mục: giá mua và giá bán ----------
  await step("E danh mục giá mua", page, async () => {
    const itemB = await findItem(codeB);
    check(
      "E1 API mã B: giá mua 80.000, giá bán 110.000",
      itemB?.purchasePrice === 80000 && itemB?.unitPrice === 110000,
      `${itemB?.purchasePrice} ${itemB?.unitPrice}`,
    );
    await page.goto(`${WEB}/garage-items`, { waitUntil: "domcontentloaded" });
    const header = (name) =>
      page.locator("thead:visible").getByText(name, { exact: true }).first();
    await header("Giá mua").waitFor({ timeout: 30000 });
    check(
      "E2 bảng danh mục có cột Giá mua và Giá bán",
      (await header("Giá bán").count()) > 0,
    );
    await shot(page, "E-catalog");
  });

  // ---------- F. Nút Thêm mã hàng ở chân drawer tạo phiếu ----------
  await step("F nút Thêm mã hàng", page, async () => {
    await page.goto(`${WEB}/cases-garage?tab=cases&open=new`, {
      waitUntil: "domcontentloaded",
    });
    const drawer = page
      .getByRole("dialog")
      .filter({ hasText: "Phiếu dịch vụ mới" })
      .first();
    await page
      .getByTestId("case-garage-create-drawer")
      .waitFor({ timeout: 40000 });
    const addItem = drawer.getByRole("button", {
      name: "Thêm mã hàng",
      exact: true,
    });
    check("F0 chân drawer có nút Thêm mã hàng", (await addItem.count()) > 0);
    await addItem.click();
    const itemDrawer = page
      .getByRole("dialog")
      .filter({ has: page.locator('[aria-label="Giá mua"]') })
      .last();
    await itemDrawer.waitFor({ timeout: 10000 });
    await pickItemType(itemDrawer, "PT");
    for (const [label, value] of [
      ["Tên hàng", `${TAG} bugi`],
      ["Giá mua", "50000"],
      ["Giá bán", "90000"],
    ]) {
      const input = itemDrawer.locator(`[aria-label="${label}"]`).first();
      await input.click();
      await input.pressSequentially(value);
    }
    await shot(page, "F-item-drawer");
    const resC = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        /\/api\/v2\/items-garage$/.test(r.url()),
    );
    await itemDrawer.getByRole("button", { name: "Lưu", exact: true }).click();
    codeC = (await (await resC).json()).data?.itemCode ?? null;
    await itemDrawer.waitFor({ state: "hidden", timeout: 10000 });
    await page.waitForTimeout(300);
    check(
      "F1 dòng 1 nhận mã vừa tạo",
      (await field("Mã SP 1").inputValue()) === codeC,
      await field("Mã SP 1").inputValue(),
    );
    const cost = await unitCostOf(1);
    const price = digits(await field("Đơn giá 1").inputValue());
    check(
      "F2 Giá vốn 50.000, Đơn giá 90.000",
      cost === 50000 && price === 90000,
      `${cost} ${price}`,
    );
    await shot(page, "F-line");
  });

  // ---------- G. Bên bảo hiểm trên form tạo phiếu (chọn xong phải hiện trên ô) ----------
  await step("G bên bảo hiểm khi tạo phiếu", page, async () => {
    const res = await api("POST", "/api/v2/customers-garage", {
      name: `${TAG} BH`,
      customerType: "INSURER",
    });
    insurerId = unwrap(res)?.id ?? null;
    check(
      "G0 tạo khách loại Bảo hiểm qua API",
      Boolean(insurerId),
      `${res.status} ${JSON.stringify(res.data).slice(0, 120)}`,
    );
    const box = page.getByTestId("garage-case-entry-insurer").first();
    await box.getByRole("switch", { name: "Xe bảo hiểm" }).click();
    // Xe bảo hiểm bắt buộc xuất hóa đơn nên phải nhập thuế suất trước.
    const taxModal = page
      .getByRole("dialog")
      .filter({ has: page.getByTestId("garage-case-invoice-tax-modal") })
      .last();
    await taxModal.getByRole("button", { name: "8%", exact: true }).click();
    await taxModal.getByRole("button", { name: "Áp dụng tất cả" }).click();
    const select = field("Bên bảo hiểm");
    await select.click();
    await page.keyboard.type(`${TAG} BH`);
    const option = page
      .getByRole("option", { name: new RegExp(`${TAG} BH`) })
      .first();
    await option.waitFor({ timeout: 10000 });
    await option.click();
    await page.waitForTimeout(300);
    check(
      "G1 chọn Bên bảo hiểm thì ô hiện tên vừa chọn",
      (await select.innerText()).includes(`${TAG} BH`),
      await select.innerText(),
    );
    await shot(page, "G-insurer");

    // + Thêm bên bảo hiểm: tạo khách Bảo hiểm mới ngay trong phiếu, tạo xong ô tự chọn khách đó.
    await page
      .getByRole("button", { name: "Thêm bên bảo hiểm", exact: true })
      .click();
    const customerDrawer = page
      .getByRole("dialog")
      .filter({ has: page.locator('[aria-label="Tên công ty"]') })
      .last();
    await customerDrawer.waitFor({ timeout: 10000 });
    await customerDrawer
      .locator('[aria-label="Tên công ty"]')
      .fill(`${TAG} BH mới`);
    const phone = `9${String(Date.now()).slice(-8)}`;
    const phoneInput = customerDrawer
      .locator('[aria-label="Số điện thoại"]')
      .first();
    await phoneInput.click();
    await phoneInput.pressSequentially(phone);
    await shot(page, "G-insurer-create");
    await customerDrawer
      .getByRole("button", { name: "Lưu", exact: true })
      .click();
    await customerDrawer.waitFor({ state: "hidden", timeout: 15000 });
    await page.waitForTimeout(300);
    check(
      "G2 + Thêm bên bảo hiểm: tạo xong ô tự chọn bên vừa tạo",
      (await select.innerText()).includes(`${TAG} BH mới`),
      await select.innerText(),
    );
    const found = await api(
      "GET",
      `/api/v2/customers-garage/suggest?q=${encodeURIComponent(`${TAG} BH mới`)}&customerType=INSURER`,
    );
    createdInsurerId = (found.data?.data ?? [])[0]?.id ?? null;
    check("G3 API: khách mới có loại Bảo hiểm", Boolean(createdInsurerId));
    check(
      "G4 ô Khách hàng có nút + Thêm khách hàng",
      await page
        .getByRole("button", { name: "Thêm khách hàng", exact: true })
        .first()
        .isVisible(),
    );
  });
} catch (err) {
  await shot(page, "error");
  check("lỗi không mong đợi", false, err instanceof Error ? err.message : err);
} finally {
  if (caseId) await api("DELETE", `/api/v2/cases-garage/${caseId}`);
  for (const id of [insurerId, createdInsurerId])
    if (id) await api("DELETE", `/api/v2/customers-garage/${id}`);
  for (const code of [CODE_A, codeB, codeC].filter(Boolean)) {
    const item = await findItem(code).catch(() => null);
    if (item) await api("DELETE", `/api/v2/items-garage/${item.id}`);
  }
  await browser.close();
}
const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
