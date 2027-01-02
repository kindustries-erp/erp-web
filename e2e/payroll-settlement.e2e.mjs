// E2E đợt 3 (KINDU-7222) trên API thật: gửi phiếu lương, nhân viên báo sai trên điện thoại, HCNS gửi lại, nhân viên xác nhận;
// nạp C12, sửa mức đóng cho lệch, ghi chú, khai mã số, gỡ C12; mở tab Đối soát chi.
// Khớp tiền chi cần bảng lương đã chốt (chờ kế toán duyệt mức pháp định) nên chỉ kiểm màn hình mở được.
// Tài khoản cần quyền `payroll`, `attendance`, `social_insurance` read và update. Dừng nếu Phổ Quang đã có số liệu tháng thử.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_SETTLEMENT_PERIOD.
// Ghi DB thử (không chạy trên production): một nhân viên, một tài khoản. Dọn ở finally; phiếu lương và C12 đã gỡ còn lại dạng ẩn.
// Chạy: bun run e2e:payroll-settlement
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
// Tháng sau là tháng xa nhất chấm công nhận
const nextMonth = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth() + 1, 1))
    .toISOString()
    .slice(0, 7);
};
const PERIOD = process.env.E2E_SETTLEMENT_PERIOD ?? nextMonth();
const PAY = "/api/v2/payroll-finance";
const ATT = "/api/v2/attendance-management";
const BH = "/api/v2/social-insurance-finance";
const STAMP = String(Date.now()).slice(-8);
const NAME = `E2E Phiếu ${STAMP}`;
const OUT = join(SHOTS, "payroll-settlement");
const SALARY = 20_000_000;
const DAYS = Array.from({ length: 26 }, (_, i) => i + 1);
mkdirSync(OUT, { recursive: true });

const { state, check } = makeChecker();
const token = await apiLogin(EMAIL);
const raw = apiCall(token);
let seq = 0;
const call = async (method, path, body) => {
  const r = await raw(method, path, body, {
    "idempotency-key": `e2e-set-${STAMP}-${++seq}`,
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
const pq = (await must("GET", `${PAY}/overview?${query}`)).branches.find(
  (b) => b.branch.code === "PQ",
);
if (!pq) throw new Error("DB thử thiếu chi nhánh PQ");
const branchId = pq.branch.id;
const key = { period: PERIOD, branchId };
const own = `${query}&branchId=${branchId}`;
const insurance = () => must("GET", `${BH}/sheet?${own}`);
const grid = await must("GET", `${ATT}/grid?${own}`);
if (
  pq.employees ||
  pq.status === "LOCKED" ||
  grid.status === "LOCKED" ||
  grid.totals.work ||
  (await insurance()).statement
)
  throw new Error(`Phổ Quang đã có số liệu tháng ${PERIOD}, dừng để không đè`);

const saveProfile = (employeeId, insuranceSalary) =>
  must("PUT", `${PAY}/profiles`, {
    employeeId,
    branchId,
    effectiveFrom: PERIOD,
    baseSalary: SALARY,
    insured: true,
    insuranceSalary,
    allowances: [],
    dependents: 0,
    taxMethod: "PROGRESSIVE",
    costSplits: [],
  });
const cells = (employeeId, code) =>
  call("PUT", `${ATT}/cells`, {
    ...key,
    cells: DAYS.map((day) => ({ employeeId, day, code })),
  });

let employeeId;
let userId;
const browsers = [];
const errors = [];
const open = async (email, viewport) => {
  const { browser, page } = await openBrowser({ email });
  browsers.push(browser);
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 500) errors.push(`${r.status()} ${r.url()}`);
  });
  if (viewport) await page.setViewportSize(viewport);
  return page;
};
const seen = (loc) =>
  loc
    .filter({ visible: true })
    .first()
    .waitFor()
    .then(() => true)
    .catch(() => false);
const shot = async (page, name) => {
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(OUT, `${name}.png`) });
};
const go = (page, path) =>
  page.goto(`${WEB}${path}`, { waitUntil: "domcontentloaded" });
const button = (scope, name) =>
  scope
    .getByRole("button", { name, exact: true })
    .filter({ visible: true })
    .first();

try {
  employeeId = (
    await must("POST", "/api/v2/employees", {
      fullName: NAME,
      branchIds: [branchId],
    })
  ).id;
  const email = `ai-test-slip-${STAMP}@example.com`;
  userId = (
    await must("POST", "/api/v2/users-management", {
      email,
      password: process.env.E2E_PASSWORD,
      employeeId,
    })
  ).id;
  await saveProfile(employeeId, SALARY);
  const marked = await cells(employeeId, "X");
  if (!marked.ok) throw new Error(`Chấm công: ${marked.status}`);

  // A. Phiếu lương
  const hr = await open(EMAIL);
  const sheetUrl = `/payroll-finance?${query}&tab=sheet&sheet=${branchId}`;
  await go(hr, sheetUrl);
  await button(hr, "Gửi phiếu (1)").click();
  await shot(hr, "1-gui-phieu");
  await hr
    .getByRole("dialog")
    .getByRole("button", { name: /Gửi/ })
    .last()
    .click();
  check("A1 gửi phiếu, chờ xác nhận", await seen(hr.getByText("Chờ xác nhận")));

  const me = await open(email, { width: 390, height: 844 });
  await go(me, "/my-payslips");
  check(
    "A2 nhân viên thấy phiếu của mình",
    await seen(me.getByText("Chờ bạn xác nhận")),
  );
  await shot(me, "2-phieu-cua-toi");
  check(
    "A3 không tràn ngang ở 390px",
    await me.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  );
  await button(me, "Có sai sót").click();
  const dispute = me.getByRole("dialog");
  await dispute.getByRole("textbox").fill("Thiếu tiền tăng ca");
  await button(dispute, "Xác nhận").click();
  await dispute.waitFor({ state: "detached" });
  const slip = async () =>
    (await must("GET", `${PAY}/slips?${own}`)).find(
      (x) => x.employeeId === employeeId,
    );
  check("A4 khiếu nại được lưu", (await slip())?.status === "DISPUTED");
  const { blockers } = await must("GET", `${PAY}/sheet?${own}`);
  check(
    "A5 còn khiếu nại thì chưa chốt được lương",
    blockers.some((b) => b.includes(NAME)),
    blockers,
  );

  await hr.reload({ waitUntil: "domcontentloaded" });
  // Bấm tên mở hồ sơ nhân viên, nên mở phiếu lương bằng ô khác của dòng
  await hr
    .getByRole("row")
    .filter({ hasText: NAME })
    .first()
    .locator("td")
    .nth(3)
    .click();
  const payslip = hr.getByRole("dialog");
  await payslip
    .getByPlaceholder(/Giải thích cho nhân viên/)
    .fill("Đã kiểm tra, không có tăng ca");
  await shot(hr, "3-tra-loi");
  await button(payslip, "Gửi lại").click();
  check(
    "A6 gửi lại kèm giải thích",
    await seen(payslip.getByText(/Chờ xác nhận/)),
  );
  await me.reload({ waitUntil: "domcontentloaded" });
  check(
    "A7 nhân viên đọc được giải thích",
    await seen(me.getByText(/không có tăng ca/)),
  );
  await button(me, "Xác nhận đúng").click();
  await seen(me.getByText(/Đã xác nhận/));
  check("A8 nhân viên xác nhận đúng", (await slip())?.status === "CONFIRMED");

  // B. Đối soát chi
  await go(hr, `/payroll-finance?${query}&tab=payments&sheet=${branchId}`);
  check(
    "B1 tab Đối soát chi: báo lương chưa chốt",
    await seen(hr.getByText(/chốt lương/i)),
  );
  await shot(hr, "4-doi-soat-chi");

  // C. BHXH và C12
  await go(
    hr,
    `/social-insurance-finance?${query}&tab=sheet&sheet=${branchId}`,
  );
  const panel = hr.getByTestId("insurance-sheet");
  check(
    "C1 bảng đóng lấy từ bảng lương",
    await seen(panel.getByText(new RegExp(NAME))),
  );
  const template = Buffer.from(
    await fetch(`${API}${BH}/c12/template?${own}`, {
      headers: { authorization: `Bearer ${token}` },
    }).then((r) => r.arrayBuffer()),
  );
  await button(hr, "Nạp C12").click();
  await hr.locator('input[type="file"]').setInputFiles({
    name: "c12.xlsx",
    mimeType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    buffer: template,
  });
  const submit = button(hr, "Nạp 1 người");
  await submit.click();
  await submit.waitFor({ state: "detached" });
  check("C2 nạp C12 trùng số thì khớp", await seen(panel.getByText("Khớp")));
  await saveProfile(employeeId, SALARY + 1_000_000);
  await hr.reload({ waitUntil: "domcontentloaded" });
  check(
    "C3 mức đóng khác C12 thì báo lệch",
    await seen(panel.getByText("Lệch mức đóng")),
  );
  await panel
    .getByRole("row")
    .filter({ hasText: NAME })
    .first()
    .locator("td")
    .nth(3)
    .click();
  const person = hr.getByRole("dialog");
  const code = `9${STAMP}0`;
  await person.getByRole("textbox", { name: "Mã số BHXH" }).fill(code);
  await button(person, "Lưu mã số").click();
  await hr.getByText("Đã lưu mã số BHXH").first().waitFor();
  await person
    .getByRole("textbox", { name: "Ghi chú" })
    .fill("Chờ báo tăng mức đóng");
  await shot(hr, "5-so-c12");
  await button(person, "Lưu").click();
  await person.waitFor({ state: "detached" });
  const row = (await insurance()).rows.find((r) => r.employeeId === employeeId);
  check(
    "C4 lưu mã số và ghi chú",
    row?.code === code && row.note === "Chờ báo tăng mức đóng",
    JSON.stringify(row),
  );
  await shot(hr, "6-bang-dong");
  await button(hr, "Gỡ C12").click();
  await button(hr.getByRole("dialog"), "Gỡ C12").click();
  check("C5 gỡ C12", await seen(panel.getByText(/Chưa nạp C12/)));
  await hr.setViewportSize({ width: 390, height: 844 });
  check(
    "C6 BHXH không tràn ngang ở 390px",
    (await seen(panel.getByText(new RegExp(NAME)))) &&
      (await hr.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      )),
  );
  await button(panel, "Thao tác khác").click();
  await hr.getByText("Xem chi tiết").first().click();
  check("C7 mở chi tiết từ thẻ trên điện thoại", await seen(person));
  await shot(hr, "7-dien-thoai");
  check(
    "D1 không lỗi trang, không 5xx",
    errors.length === 0,
    errors.join("; "),
  );
} catch (error) {
  check("E2E chạy hết kịch bản", false, error?.message ?? error);
} finally {
  await Promise.all(browsers.map((b) => b.close()));
  if (employeeId) {
    await call("DELETE", `${BH}/c12?${own}`);
    await call("PUT", `${BH}/codes`, { ...key, employeeId, code: "" });
    await cells(employeeId, null);
    for (const row of await must(
      "GET",
      `${PAY}/profiles/history?employeeId=${employeeId}`,
    ))
      await call("DELETE", `${PAY}/profiles/${row.id}`);
    if (userId) {
      await call("POST", `/api/v2/users-management/${userId}/unlink-employee`);
      await call("POST", `/api/v2/users-management/${userId}/deactivate`);
    }
    const removed = await call("DELETE", `/api/v2/employees/${employeeId}`);
    const left = await insurance();
    check(
      "Z1 đã dọn nhân viên, hồ sơ lương, công và C12",
      removed.ok && left.rows.length === 0 && !left.statement,
      removed.ok ? "" : JSON.stringify(removed.d),
    );
  }
}
process.exit(state.failed ? 1 : 0);
