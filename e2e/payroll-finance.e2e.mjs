// E2E Tính lương trên API thật (KINDU-7198): một nhân viên giả ở Phổ Quang, khai hồ sơ lương, chấm công,
// nhập thưởng trên phiếu lương, nạp lại file Excel, xuất bảng lương, bản 390px.
// Chốt lương cần kế toán duyệt mức pháp định: đã duyệt thì thử chốt và bỏ chốt, chưa duyệt thì kiểm là bị chặn. Script không tự duyệt.
// Tài khoản cần quyền `payroll` và `attendance` read, update, approve. Dừng nếu Phổ Quang đã có công hoặc lương của tháng thử.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_PAYROLL_PERIOD.
// Ghi DB thử (không chạy trên production): nhân viên, hồ sơ lương, khoản phát sinh, ô công. Dọn ở finally.
// Chạy: bun run e2e:payroll
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import {
  API,
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const PERIOD = process.env.E2E_PAYROLL_PERIOD ?? "2027-01";
const BASE = "/api/v2/payroll-finance";
const ATT = "/api/v2/attendance-management";
const TAG = `E2E Lương ${String(Date.now()).slice(-6)}`;
const OUT = join(SHOTS, "payroll");
mkdirSync(OUT, { recursive: true });

const { state, check } = makeChecker();
const token = await apiLogin(EMAIL);
const raw = apiCall(token);
let seq = 0;
const call = async (method, path, body) => {
  const r = await raw(method, path, body, {
    "idempotency-key": `e2e-pay-${TAG.slice(-6)}-${++seq}`,
  });
  return { status: r.status, ok: r.status < 300, d: r.body?.data ?? r.body };
};
const must = async (method, path, body) => {
  const r = await call(method, path, body);
  if (!r.ok)
    throw new Error(
      `${method} ${path}: ${r.status} ${JSON.stringify(r.d)?.slice(0, 200)}`,
    );
  return r.d;
};

const query = `period=${PERIOD}`;
const branches = (await must("GET", `${BASE}/overview?${query}`)).branches;
const pq = branches.find((b) => b.branch.code === "PQ");
if (!pq) throw new Error("DB thử thiếu chi nhánh PQ");
const branchId = pq.branch.id;
const key = { period: PERIOD, branchId };
const own = `${query}&branchId=${branchId}`;
const attendance = () => must("GET", `${ATT}/grid?${own}`);
// Không đụng vào số liệu thật của chi nhánh
const before = await attendance();
if (
  pq.employees ||
  pq.status === "LOCKED" ||
  before.status === "LOCKED" ||
  before.totals.work
)
  throw new Error(
    `Phổ Quang đã có công hoặc lương tháng ${PERIOD}, dừng để không đè`,
  );
const sheetOf = () => must("GET", `${BASE}/sheet?${own}`);
const SALARY = 26_000_000;

let employeeId;
let browser;
try {
  const name = `${TAG} An`;
  employeeId = (
    await must("POST", "/api/v2/employees", {
      fullName: name,
      branchIds: [branchId],
    })
  ).id;
  const opened = await openBrowser({ email: EMAIL });
  browser = opened.browser;
  const { page } = opened;
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 500) errors.push(`${r.status()} ${r.url()}`);
  });
  const shot = async (name) => {
    await page.waitForTimeout(400);
    await page.screenshot({ path: join(OUT, `${name}.png`) });
  };
  const button = (name, exact = true) =>
    page.getByRole("button", { name, exact }).filter({ visible: true });
  const seen = (loc) =>
    loc
      .first()
      .waitFor()
      .then(() => true)
      .catch(() => false);

  // Bấm tên mở hồ sơ nhân viên, nên mở dòng bằng ô khác
  const openRow = (table) =>
    table
      .getByRole("row")
      .filter({ hasText: name })
      .first()
      .locator("td")
      .nth(3)
      .click();

  const fill = async (scope, label, value) => {
    const input = scope.getByRole("textbox", { name: label, exact: true });
    await input.fill(value);
    await input.blur();
  };

  await page.goto(
    `${WEB}/payroll-finance?${query}&tab=profiles&sheet=${branchId}`,
    { waitUntil: "domcontentloaded" },
  );
  const profiles = page.getByTestId("payroll-profiles");
  await openRow(profiles);
  const drawer = page.getByRole("dialog");
  await fill(drawer, "Lương tháng", String(SALARY));
  await shot("1-ho-so");
  await drawer.getByRole("button", { name: "Lưu", exact: true }).click();
  await drawer.waitFor({ state: "detached" });
  const profile = (await must("GET", `${BASE}/profiles?${own}`)).find(
    (r) => r.employeeId === employeeId,
  )?.profile;
  check("A1 lưu hồ sơ lương trên màn hình", profile?.baseSalary === SALARY);

  await must("PUT", `${ATT}/cells`, {
    ...key,
    cells: [4, 5].map((day) => ({ employeeId, day, code: "X" })),
  });
  const { standardDays } = await attendance();
  const expected = Math.round((SALARY * 2) / standardDays);

  await page.goto(
    `${WEB}/payroll-finance?${query}&tab=sheet&sheet=${branchId}`,
    {
      waitUntil: "domcontentloaded",
    },
  );
  const sheet = page.getByTestId("payroll-sheet");
  await openRow(sheet);
  await fill(page.getByTestId("pay-items-editor"), "Thưởng", "500000");
  await shot("2-phieu-luong");
  await drawer.getByRole("button", { name: "Lưu", exact: true }).click();
  check(
    "B1 lưu thưởng, phiếu tính lại tại chỗ",
    await seen(drawer.getByText((expected + 500_000).toLocaleString("vi-VN"))),
  );
  const line = (await sheetOf()).lines.find((l) => l.employeeId === employeeId);
  check(
    "B2 máy chủ trả 2 ngày công cộng thưởng",
    line.result.salary === expected && line.result.itemIncome === 500_000,
    JSON.stringify(line.result),
  );
  await drawer
    .getByRole("button", { name: "Đóng", exact: true })
    .last()
    .click();

  const download = page.waitForEvent("download");
  await button("Xuất Excel").click();
  check(
    "C1 xuất bảng lương ra Excel",
    (await download).suggestedFilename() === `bang-luong-PQ-${PERIOD}.xlsx`,
  );
  const template = Buffer.from(
    await fetch(`${API}${BASE}/items/template?${own}`, {
      headers: { authorization: `Bearer ${token}` },
    }).then((r) => r.arrayBuffer()),
  );
  await button("Nạp khoản phát sinh").click();
  await page.locator('input[type="file"]').setInputFiles({
    name: "khoan.xlsx",
    mimeType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    buffer: template,
  });
  const submit = page.getByRole("button", { name: "Nạp 1 người" });
  check("C2 kiểm tra file mẫu, không lỗi", await seen(submit));
  await shot("3-nap-excel");
  await submit.click();
  await submit.waitFor({ state: "detached" });
  check(
    "C3 nạp lại không nhân đôi",
    (await sheetOf()).lines[0].result.itemIncome === 500_000,
  );

  await must("POST", `${ATT}/lock`, key);
  await page.reload({ waitUntil: "domcontentloaded" });
  await sheet.waitFor();
  const lock = button("Chốt lương");
  const { blockers } = await sheetOf();
  if (blockers.length) {
    const refused = await call("POST", `${BASE}/runs`, key);
    check(
      "D1 mức pháp định chưa duyệt thì nút chốt khóa và API từ chối",
      (await lock.isDisabled()) &&
        refused.status === 409 &&
        blockers.every((b) => b.includes("chưa được duyệt")),
      `${refused.status} ${blockers}`,
    );
  } else {
    await lock.click();
    await shot("4-chot");
    await drawer.getByRole("button", { name: "Chốt lương" }).click();
    check("D1 chốt xong hiện nút Bỏ chốt", await seen(button("Bỏ chốt")));
    const grid = await attendance();
    const refused = await call("POST", `${ATT}/sheets/${grid.sheetId}/reopen`, {
      reason: "E2E",
    });
    check(
      "D2 đã chốt lương thì không bỏ chốt công",
      refused.status === 409,
      refused.status,
    );
    await button("Bỏ chốt").click();
    await drawer.getByRole("textbox").fill("E2E kiểm tra bỏ chốt");
    await drawer.getByRole("button", { name: /Xác nhận/ }).click();
    check("D3 bỏ chốt lương", await seen(button("Nạp khoản phát sinh")));
  }

  await page.goto(`${WEB}/payroll-finance?${query}&tab=settings`, {
    waitUntil: "domcontentloaded",
  });
  check(
    "E1 tab Mức pháp định có bộ mức 01/2027",
    await seen(page.getByTestId("payroll-settings").getByText("01/2027")),
  );
  await shot("5-muc-phap-dinh");
  await page.goto(`${WEB}/payroll-finance?${query}&tab=summary`, {
    waitUntil: "domcontentloaded",
  });
  const summary = page.getByTestId("payroll-summary");
  await summary.getByRole("combobox", { name: "Gộp theo" }).click();
  await page.getByRole("option", { name: "Phòng ban", exact: true }).click();
  check(
    "E1b tab Tổng hợp gộp được theo phòng ban",
    await seen(summary.getByText("Chỉ gồm kỳ lương đã chốt")),
  );
  await shot("6-tong-hop");
  await page.goto(`${WEB}/payroll-finance?${query}&branch=PQ01`, {
    waitUntil: "domcontentloaded",
  });
  await seen(page.getByText(/^PQ · /));
  check(
    "E2 mở từ menu Garage chỉ thấy Phổ Quang",
    (await page
      .locator("table")
      .getByText(/^ĐT · /)
      .count()) === 0,
  );
  await shot("7-tong-quan");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(
    `${WEB}/payroll-finance?${query}&tab=sheet&sheet=${branchId}`,
    {
      waitUntil: "domcontentloaded",
    },
  );
  check("F1 điện thoại: thấy dòng lương", await seen(sheet.getByText(name)));
  await shot("8-dien-thoai");
  check(
    "F2 không tràn ngang ở 390px",
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  );
  check(
    "G1 không lỗi trang, không 5xx",
    errors.length === 0,
    errors.join("; "),
  );
} catch (error) {
  check("E2E chạy hết kịch bản", false, error?.message ?? error);
} finally {
  await browser?.close();
  if (employeeId) {
    const run = await sheetOf();
    if (run.runId)
      await call("POST", `${BASE}/runs/${run.runId}/reopen`, {
        reason: "E2E dọn dữ liệu",
      });
    const grid = await attendance();
    if (grid.status === "LOCKED")
      await call("POST", `${ATT}/sheets/${grid.sheetId}/reopen`, {
        reason: "E2E dọn dữ liệu",
      });
    await call("PUT", `${ATT}/cells`, {
      ...key,
      cells: [4, 5].map((day) => ({ employeeId, day, code: null })),
    });
    await call("PUT", `${BASE}/items`, {
      ...key,
      items: [{ employeeId, kind: "BONUS", amount: 0 }],
    });
    for (const row of await must(
      "GET",
      `${BASE}/profiles/history?employeeId=${employeeId}`,
    ))
      await call("DELETE", `${BASE}/profiles/${row.id}`);
    await call("DELETE", `/api/v2/employees/${employeeId}`);
    const left = await sheetOf();
    check(
      "Z1 đã dọn nhân viên, hồ sơ lương và ô công",
      left.lines.length === 0 && (await attendance()).totals.work === 0,
    );
  }
}
process.exit(state.failed ? 1 : 0);
