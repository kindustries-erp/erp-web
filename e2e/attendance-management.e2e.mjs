// E2E Chấm công trên API thật (KINDU-7186): tạo hai nhân viên giả ở Phổ Quang, chấm trên màn hình,
// nạp file Excel, chốt, bỏ chốt, tổng hợp theo chi nhánh, bản 390px.
// Tài khoản cần quyền `attendance` read, update, approve. Chỉ chạy được khi Phổ Quang chưa có công của tháng thử.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_ATTENDANCE_PERIOD.
// Ghi DB thử (không chạy trên production): 2 nhân viên "E2E Công …", ô công của họ. Dọn ở finally; bảng công rỗng còn lại.
// Chạy: bun run e2e:attendance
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
const PERIOD = process.env.E2E_ATTENDANCE_PERIOD ?? "2027-01";
const BASE = "/api/v2/attendance-management";
const TAG = `E2E Công ${String(Date.now()).slice(-6)}`;
const OUT = join(SHOTS, "attendance");
mkdirSync(OUT, { recursive: true });

const { state, check } = makeChecker();
const token = await apiLogin(EMAIL);
const raw = apiCall(token);
let seq = 0;
const call = async (method, path, body) => {
  const r = await raw(method, path, body, {
    "idempotency-key": `e2e-att-${TAG.slice(-6)}-${++seq}`,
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

const overview = await must("GET", `${BASE}/overview?period=${PERIOD}`);
const pq = overview.branches.find((b) => b.branch.code === "PQ");
const other = overview.branches.find((b) => b.branch.code === "ĐT");
if (!pq || !other) throw new Error("DB thử thiếu chi nhánh PQ hoặc ĐT");
// Không đụng vào bảng công thật của chi nhánh
if (pq.status === "LOCKED" || pq.work || pq.unpaid || pq.overtime)
  throw new Error(`Phổ Quang đã có công tháng ${PERIOD}, dừng để không đè`);
const branchId = pq.branch.id;
const sheet = { period: PERIOD, branchId };
const gridOf = () =>
  must("GET", `${BASE}/grid?period=${PERIOD}&branchId=${branchId}`);

const ids = [];
let browser;
try {
  const names = [`${TAG} An`, `${TAG} Bình`];
  for (const fullName of names)
    ids.push(
      (
        await must("POST", "/api/v2/employees", {
          fullName,
          branchIds: [branchId],
        })
      ).id,
    );
  const member = async (i) =>
    (await gridOf()).members.find((m) => m.employeeId === ids[i]);
  check("A1 nhân viên mới có trong bảng công", !!(await member(0)));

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

  await page.goto(`${WEB}/attendance-management?period=${PERIOD}`, {
    waitUntil: "domcontentloaded",
  });
  check(
    "B1 tab Tổng quan có dòng Phổ Quang",
    await seen(page.getByTestId("attendance-overview").getByText(/^PQ · /)),
  );
  await shot("1-tong-quan");

  await page.goto(
    `${WEB}/attendance-management?period=${PERIOD}&tab=sheet&sheet=${branchId}`,
    { waitUntil: "domcontentloaded" },
  );
  await button(`${names[0]}, ngày 4: chưa chấm`).click();
  const editor = page.getByTestId("attendance-cell-editor");
  await editor.getByLabel("Giờ tăng ca").fill("2");
  await shot("2-sua-o");
  await editor.getByRole("button", { name: /Đủ công/ }).click();
  check(
    "B2 chấm X kèm 2 giờ tăng ca trên lưới",
    await seen(button(`${names[0]}, ngày 4: X+2`)),
  );
  const saved = await member(0);
  check(
    "B3 máy chủ tính 1 công, 2 giờ tăng ca",
    saved.totals.work === 1 && saved.totals.overtimeTotal === 2,
    JSON.stringify(saved.totals),
  );

  // File mẫu tải từ máy chủ rồi nạp lại: đã có sẵn nhân viên và công vừa chấm
  const file = Buffer.from(
    await fetch(
      `${API}${BASE}/template?period=${PERIOD}&branchId=${branchId}`,
      {
        headers: { authorization: `Bearer ${token}` },
      },
    ).then((r) => r.arrayBuffer()),
  );
  await button("Nạp Excel").click();
  await page.locator('input[type="file"]').setInputFiles({
    name: "bang-cong.xlsx",
    mimeType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    buffer: file,
  });
  const submit = page.getByRole("button", { name: "Nạp 1 ô công" });
  check("C1 kiểm tra file mẫu: 1 ô công, không lỗi", await seen(submit));
  await shot("3-nap-excel");
  await submit.click();
  await submit.waitFor({ state: "detached" });
  const again = await gridOf();
  check("C2 nạp lại không nhân đôi", again.totals.work === 1);

  await button("Chốt công").click();
  await shot("4-chot");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Chốt công" })
    .click();
  check("D1 chốt xong hiện nút Bỏ chốt", await seen(button("Bỏ chốt")));
  const blocked = await call("PUT", `${BASE}/cells`, {
    ...sheet,
    cells: [{ employeeId: ids[0], day: 5, code: "X" }],
  });
  check(
    "D2 đã chốt thì API từ chối sửa",
    blocked.status === 409 || blocked.status === 400,
    blocked.status,
  );
  await button("Bỏ chốt").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("textbox").fill("E2E kiểm tra bỏ chốt");
  await dialog.getByRole("button", { name: /Xác nhận/ }).click();
  check("D3 bỏ chốt rồi sửa lại được", await seen(button("Nạp Excel")));

  await page.goto(`${WEB}/attendance-management?period=${PERIOD}&branch=PQ01`, {
    waitUntil: "domcontentloaded",
  });
  const panel = page.getByTestId("attendance-overview");
  await seen(panel.getByText(/^PQ · /));
  check(
    "E1 mở từ menu Garage chỉ thấy Phổ Quang",
    (await panel.getByText(/^ĐT · /).count()) === 0,
  );

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(
    `${WEB}/attendance-management?period=${PERIOD}&tab=sheet&sheet=${branchId}`,
    { waitUntil: "domcontentloaded" },
  );
  await button(`Xem công của ${names[1]}`).click();
  await button(`${names[1]}, ngày 6: chưa chấm`).click();
  await page
    .getByTestId("attendance-cell-editor")
    .getByRole("button", { name: /Nửa công/ })
    .click();
  check(
    "F1 điện thoại: chấm nửa công",
    await seen(button(`${names[1]}, ngày 6: N`)),
  );
  await shot("5-dien-thoai");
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
  if (ids.length) {
    const grid = await gridOf();
    if (grid.status === "LOCKED")
      await call("POST", `${BASE}/sheets/${grid.sheetId}/reopen`, {
        reason: "E2E dọn dữ liệu",
      });
    const cells = grid.members
      .filter((m) => ids.includes(m.employeeId))
      .flatMap((m) =>
        m.cells.map((c) => ({
          employeeId: m.employeeId,
          day: c.day,
          code: null,
        })),
      );
    if (cells.length) await call("PUT", `${BASE}/cells`, { ...sheet, cells });
    for (const id of ids) await call("DELETE", `/api/v2/employees/${id}`);
    const left = await gridOf();
    check(
      "Z1 đã dọn nhân viên và ô công",
      left.totals.work === 0 &&
        !left.members.some((m) => ids.includes(m.employeeId)),
    );
  }
}
process.exit(state.failed ? 1 : 0);
