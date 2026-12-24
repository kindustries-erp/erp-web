// E2E phiếu tiếp nhận trên bảng Tiến độ xưởng `/cases-garage?tab=workshop`:
// A. tạo phiếu tiếp nhận nháp qua API → board API trả phiếu trong `receptions`.
// B. desktop: thẻ `workshop-reception-card-<id>` nằm ở cột Tiếp nhận, có nhãn "Phiếu tiếp nhận"; bấm thẻ mở drawer phiếu.
// C. trong drawer: "Thao tác" → "Tạo phiếu dịch vụ" → form điền sẵn → "Lưu" gửi POST receptions/:id/create-case.
// D. API: phiếu dịch vụ mới QUOTED, có workshopTrackedAt; board không còn phiếu tiếp nhận, có xe ở QUOTED.
// E. UI: thẻ tiếp nhận biến mất, thẻ xe nằm ở cột Báo giá.
// F. liên kết hai chiều: phiếu dịch vụ có dòng Phiếu tiếp nhận bấm mở phiếu tiếp nhận; phiếu tiếp nhận có dòng Phiếu dịch vụ bấm mở ngược lại.
// G. Tick "Xuất hóa đơn" và áp thuế suất chung; Lưu thì API có quoteDetail.wantsInvoice; tắt tay thì lưu false dù còn thuế.
// H. xe thêm bằng "Thêm xe mới" (workshop/track-new, INTAKE) rồi tạo phiếu dịch vụ (POST cases-garage) cùng biển số
//    gõ khác kiểu: API trả `promoted`, dùng lại phiếu đó (cùng id, giữ mã, sang QUOTED), bảng chỉ một xe cùng biển.
// Dữ liệu mang biển số E2ETN-*; `finally` xóa mềm phiếu dịch vụ, hủy/xóa phiếu tiếp nhận.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_ERP_BRANCH_ID, E2E_CHROME_PATH (tùy chọn).
// Chạy: bun run e2e:garage-workshop-reception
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
const results = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 220) : ""}`,
  );
};
const poll = async (fn, ok, ms = 15000) => {
  const end = Date.now() + ms;
  let value = await fn();
  while (!ok(value) && Date.now() < end) {
    await new Promise((r) => setTimeout(r, 700));
    value = await fn();
  }
  return value;
};

// ── API ─────────────────────────────────────────────────────────────────────
const login = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const token = (await login.json()).data?.accessToken;
check("A0 đăng nhập API", Boolean(token));
const auth = {
  Authorization: `Bearer ${token}`,
  "Content-Type": "application/json",
};
const branches =
  (
    await (
      await fetch(`${API}/api/v2/branches?page=1&pageSize=500`, {
        headers: auth,
      })
    ).json()
  ).items ?? [];
let BRANCH = process.env.E2E_ERP_BRANCH_ID ?? null;
for (const b of BRANCH ? [] : branches) {
  const r = await (
    await fetch(`${API}/api/v2/cases-garage?pageSize=1`, {
      headers: { ...auth, "x-erp-branch-id": b.id },
    })
  ).json();
  if ((r.pagination?.total ?? 0) > 0) {
    BRANCH = b.id;
    break;
  }
}
check("A1 có chi nhánh ERP có xe", Boolean(BRANCH));
const H = { ...auth, "x-erp-branch-id": BRANCH };
const api = async (method, path, body, base = "/api/v2/cases-garage") => {
  const r = await fetch(`${API}${base}${path}`, {
    method,
    headers: H,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await r.json().catch(() => null);
  return { status: r.status, d: data?.data ?? data };
};

const RECEPTIONS = "/api/v2/cases-garage/receptions";
const recApi = (method, path, body) => api(method, path, body, RECEPTIONS);
const PLATE = `E2ETN-${Date.now() % 100000}`;
const board = async () =>
  (await api("GET", `/workshop/board?pageSize=200&search=${PLATE}`)).d;
let RECEPTION = null;
let CASE = null;
let CASE_CODE = null;
let CASE_H = null;

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});

/** Cột chứa phần tử (khung `w-80` của V2KanbanLane): trả chữ tiêu đề cột. */
const laneTitleOf = (locator) =>
  locator.evaluate((el) =>
    el.closest(".w-80")?.innerText.split("\n")[0]?.trim(),
  );

try {
  const created = await recApi("POST", "", {
    bodyType: "SEDAN_4D",
    caseId: null,
    customerName: "E2E Tiếp nhận xưởng",
    // SĐT cố định: server tìm khách theo SĐT nên các lần chạy dùng chung một khách thử.
    customerPhone: "84964468870",
    licensePlate: PLATE,
    customerRequest: "E2E kiểm tra phanh",
    testDriveConsent: false,
  });
  RECEPTION = created.d?.id ?? null;
  check("A2 tạo phiếu tiếp nhận nháp", created.status === 201, created.status);

  const b0 = await board();
  check(
    "A3 board API có phiếu trong receptions",
    b0?.receptions?.some((r) => r.id === RECEPTION && r.status === "DRAFT"),
    JSON.stringify(b0?.receptions?.map((r) => r.receptionNo)),
  );

  // ── B. Desktop ──────────────────────────────────────────────────────────
  const ctx = await browser.newContext({
    viewport: { width: 1600, height: 1000 },
  });
  await ctx.addInitScript((branchId) => {
    localStorage.setItem(
      "erp-app",
      JSON.stringify({ state: { currentBranchId: branchId }, version: 0 }),
    );
  }, BRANCH);
  const page = await ctx.newPage();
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
  const openBoard = async () => {
    await page.goto(`${WEB}/cases-garage?tab=workshop`, {
      waitUntil: "domcontentloaded",
    });
    await page.getByTestId("garage-workshop-embedded").waitFor();
    await page.getByPlaceholder(/Tìm biển số/).fill(PLATE);
  };
  await openBoard();

  const recCard = page.getByTestId(`workshop-reception-card-${RECEPTION}`);
  await recCard.waitFor({ timeout: 20000 });
  const recText = await recCard.innerText();
  check(
    "B1 thẻ tiếp nhận có biển số, nhãn Phiếu tiếp nhận, trạng thái Nháp",
    recText.includes(PLATE) &&
      recText.includes("Phiếu tiếp nhận") &&
      recText.includes("Nháp"),
    recText.replace(/\n/g, " | "),
  );
  const lane = await laneTitleOf(recCard);
  check("B2 thẻ nằm ở cột Tiếp nhận", /tiếp nhận/i.test(lane ?? ""), lane);
  check(
    "B3 thẻ tiếp nhận không kéo được",
    !(await recCard.locator("xpath=..").getAttribute("aria-roledescription")),
  );
  await page.screenshot({ path: SHOTS + "workshop-reception-card.png" });

  page.on("response", (r) => {
    if (process.env.E2E_DEBUG && r.url().includes("/cases-garage/receptions"))
      console.log("DEBUG", r.status(), r.request().method(), r.url());
  });
  await recCard.click();
  await page
    .getByTestId("reception-one-page")
    .waitFor()
    .catch(async (e) => {
      await page.screenshot({
        path: SHOTS + "workshop-reception-drawer-fail.png",
      });
      throw e;
    });
  check(
    "B4 bấm thẻ mở drawer phiếu tiếp nhận",
    new URL(page.url()).searchParams.get("reception") === RECEPTION,
    page.url(),
  );

  // ── C. Tạo phiếu dịch vụ từ phiếu tiếp nhận ────────────────────────────
  await page
    .getByRole("button", { name: "Thao tác", exact: true })
    .last()
    .click();
  await page
    .getByRole("button", { name: "Tạo phiếu dịch vụ", exact: true })
    .last()
    .click();
  await page.getByTestId("case-garage-create-drawer").waitFor();
  const createResp = page.waitForResponse(
    (r) =>
      r.request().method() === "POST" &&
      r.url().includes(`/cases-garage/receptions/${RECEPTION}/create-case`),
    { timeout: 30000 },
  );
  await page.getByRole("button", { name: "Lưu", exact: true }).last().click();
  const resp = await createResp.catch(() => null);
  const body = resp ? await resp.json().catch(() => null) : null;
  CASE = body?.data?.caseId ?? body?.caseId ?? null;
  CASE_CODE = body?.data?.caseCode ?? body?.caseCode ?? null;
  check(
    "C1 Lưu gửi POST create-case thành công",
    !!resp && resp.status() < 300 && !!CASE,
    resp?.status(),
  );

  // ── D. API sau khi tạo ──────────────────────────────────────────────────
  const b1 = await poll(board, (b) =>
    b?.items?.some((i) => i.id === CASE && i.status === "QUOTED"),
  );
  const row = b1?.items?.find((i) => i.id === CASE);
  check(
    "D1 phiếu dịch vụ mới ở Báo giá và đã lên bảng",
    row?.status === "QUOTED" && !!row?.workshopTrackedAt,
    JSON.stringify({ status: row?.status, tracked: row?.workshopTrackedAt }),
  );
  check(
    "D2 board không còn phiếu tiếp nhận đã gắn",
    !b1?.receptions?.some((r) => r.id === RECEPTION),
  );

  // ── E. UI sau khi tạo ───────────────────────────────────────────────────
  await openBoard();
  const caseCard = page.getByTestId(`workshop-card-${CASE}`);
  await caseCard.waitFor({ timeout: 20000 });
  const caseLane = await laneTitleOf(caseCard);
  check(
    "E1 thẻ xe nằm ở cột Báo giá",
    /báo giá/i.test(caseLane ?? ""),
    caseLane,
  );
  check(
    "E2 thẻ tiếp nhận đã biến mất",
    (await page.getByTestId(`workshop-reception-card-${RECEPTION}`).count()) ===
      0,
  );
  await page.screenshot({ path: SHOTS + "workshop-reception-quoted.png" });

  // ── F. Liên kết hai chiều ───────────────────────────────────────────────
  const param = (name) => new URL(page.url()).searchParams.get(name);
  await page.goto(`${WEB}/cases-garage?tab=cases&open=${CASE}`, {
    waitUntil: "domcontentloaded",
  });
  // Dòng Phiếu tiếp nhận nằm trong "Thông tin khác" của phiếu dịch vụ.
  const entryView = page.getByTestId("garage-case-entry-view").first();
  await entryView.waitFor();
  await page
    .getByRole("button", { name: /^Thông tin khác(?!h)/ })
    .locator("visible=true")
    .first()
    .click();
  const receptionLink = page.getByTestId("case-reception-link").first();
  await receptionLink.waitFor();
  await receptionLink.scrollIntoViewIfNeeded();
  await page.screenshot({ path: SHOTS + "link-case-to-reception.png" });
  await receptionLink.getByText(/^TN-/).click();
  await page.getByTestId("reception-one-page").waitFor();
  check(
    "F1 phiếu dịch vụ → mở phiếu tiếp nhận đã gắn",
    param("reception") === RECEPTION && !param("open"),
    page.url(),
  );
  const caseLink = page.getByTestId("reception-case-link").first();
  await caseLink.waitFor();
  await caseLink.scrollIntoViewIfNeeded();
  await page.screenshot({ path: SHOTS + "link-reception-to-case.png" });
  await caseLink.getByRole("button").first().click();
  await entryView.waitFor();
  check(
    "F2 phiếu tiếp nhận → mở lại phiếu dịch vụ",
    [CASE, CASE_CODE].includes(param("open")) && !param("reception"),
    page.url(),
  );

  // ── G. Xuất hóa đơn ─────────────────────────────────────────────────────
  // Tìm theo chữ hiển thị: dòng bảng phía sau cũng có nút icon mang aria-label "Chỉnh sửa".
  const btn = (name) => page.locator("button", { hasText: name }).first();
  const invoice = page.getByRole("checkbox", { name: "Xuất hóa đơn" });
  const wantsInvoice = async () =>
    (await api("GET", `/${CASE}`)).d?.quoteDetail?.wantsInvoice;
  const save = async () => {
    await btn("Lưu thay đổi").click();
    await invoice.waitFor({ state: "detached" });
  };
  // Lỗi ở G không chặn H (kiểm khác luồng): ghi FAIL rồi chạy tiếp.
  try {
    await btn("Chỉnh sửa").click();
    await invoice.waitFor();
    check("G1 chưa có thuế thì chưa bật", !(await invoice.isChecked()));
    await btn("Thêm dòng").click();
    const lines = page.getByTestId("garage-case-entry-lines");
    await lines.getByLabel("Tên SP-DV").last().fill("E2E thay má phanh");
    await lines.getByLabel("Đơn giá").last().fill("100000");
    // Cột thuế chỉ hiện khi xuất hóa đơn: tick thì hỏi thuế suất chung.
    await invoice.click();
    const taxModal = page
      .getByRole("dialog")
      .filter({ has: page.getByTestId("garage-case-invoice-tax-modal") })
      .last();
    await taxModal.getByRole("button", { name: "8%", exact: true }).click();
    await taxModal.getByRole("button", { name: "Áp dụng tất cả" }).click();
    await lines.locator("table").getByLabel("Thuế suất").last().waitFor();
    check("G2 tick và áp thuế suất thì bật", await invoice.isChecked());
    await invoice.scrollIntoViewIfNeeded();
    await page.screenshot({ path: SHOTS + "case-wants-invoice.png" });
    await save();
    const on = await poll(wantsInvoice, (v) => v === true);
    check("G3 Lưu: API trả wantsInvoice = true", on === true, on);
    await btn("Chỉnh sửa").click();
    await invoice.click();
    await save();
    const off = await poll(wantsInvoice, (v) => v === false);
    check("G4 tắt tay: lưu false dù còn thuế", off === false, off);
  } catch (e) {
    await page.screenshot({ path: SHOTS + "case-wants-invoice-fail.png" });
    check("G lỗi", false, e?.message ?? e);
  }
  await ctx.close();

  // ── H. "Thêm xe mới" rồi tạo phiếu dịch vụ cùng biển số ────────────────
  const plateH = `${PLATE}H`;
  const tracked = await api("POST", "/workshop/track-new", {
    licensePlate: plateH,
    customerName: "E2E Tiếp nhận xưởng",
  });
  CASE_H = tracked.d?.caseId ?? null;
  check(
    "H1 Thêm xe mới: xe ở Tiếp nhận trên bảng",
    tracked.status < 300 && tracked.d?.status === "INTAKE",
    JSON.stringify({ status: tracked.status, caseStatus: tracked.d?.status }),
  );
  const direct = await fetch(`${API}/api/v2/cases-garage`, {
    method: "POST",
    headers: H,
    body: JSON.stringify({
      // Gõ thường và thêm gạch vẫn là một xe.
      licensePlate: plateH.toLowerCase().replace("e2etn", "e2etn-"),
      customerName: "E2E Tiếp nhận xưởng",
      customerPhone: "84964468870",
      requestDescription: "E2E báo giá trực tiếp",
      services: [{ productName: "E2E thay dầu", quantity: 1, unitPrice: 1 }],
    }),
  });
  const directBody = await direct.json().catch(() => null);
  const directId = directBody?.data?.id ?? null;
  check(
    "H2 tạo phiếu dịch vụ cùng biển: dùng lại phiếu đó (promoted, cùng id, giữ mã)",
    direct.status < 300 &&
      directBody?.promoted === true &&
      directId === CASE_H &&
      directBody?.data?.caseCode === tracked.d?.caseCode,
    JSON.stringify({
      status: direct.status,
      promoted: directBody?.promoted,
      id: directId,
      CASE_H,
    }),
  );
  if (directId && directId !== CASE_H) {
    await api("DELETE", `/${directId}`);
  }
  // Biển số lưu theo chữ gõ trên form: tìm theo phần số, so sau khi chuẩn hóa.
  const norm = (v) =>
    String(v ?? "")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
  const bH = await poll(
    async () =>
      (
        await api(
          "GET",
          `/workshop/board?pageSize=200&search=${plateH.replace("E2ETN-", "")}`,
        )
      ).d,
    (b) => b?.items?.some((i) => i.id === CASE_H && i.status === "QUOTED"),
  );
  check(
    "H3 phiếu sang Báo giá, có dòng hạng mục, bảng chỉ một xe cùng biển",
    directBody?.data?.status === "QUOTED" &&
      directBody?.data?.services?.length === 1 &&
      (bH?.items ?? []).filter((i) => norm(i.licensePlate) === norm(plateH))
        .length === 1,
    JSON.stringify(bH?.items?.map((i) => [i.caseCode, i.status])),
  );
} catch (e) {
  check("Lỗi ngoài dự kiến", false, e?.message ?? e);
} finally {
  if (CASE_H) {
    const del = await api("DELETE", `/${CASE_H}`);
    check("Z0 dọn phiếu H", del.status < 300, del.status);
  }
  if (CASE) {
    const del = await api("DELETE", `/${CASE}`);
    check("Z1 dọn phiếu dịch vụ", del.status < 300, del.status);
  }
  if (RECEPTION) {
    let del = await recApi("DELETE", `/${RECEPTION}`);
    if (del.status >= 300)
      del = await recApi("POST", `/${RECEPTION}/cancel`, {
        reason: "E2E dọn dữ liệu",
      });
    check("Z2 dọn phiếu tiếp nhận", del.status < 300, del.status);
  }
  await browser.close();
}

const failed = results.filter((r) => !r.pass).length;
console.log(`TOTAL ${results.length}, FAILED ${failed}`);
process.exit(failed ? 1 : 0);
