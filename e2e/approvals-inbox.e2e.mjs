// E2E hộp "Chờ tôi duyệt" (/approvals) trên API thật:
// người tạo gửi duyệt một đề nghị mua Garage → người duyệt thấy số đếm cạnh chuông thông báo và dòng trong hộp
// → bấm dòng mở đúng đề nghị ở trang Mua hàng Garage → duyệt tại đó → quay lại hộp, dòng biến mất.
// Người tạo không thấy chứng từ của chính mình trong hộp.
// Cấu hình qua biến môi trường (xem erp-web/.agents/skills/erp-e2e-playwright/SKILL.md):
//   E2E_WEB_URL, E2E_API_URL (mặc định suy từ PORT API trong erp-api/.env, xem e2e-ports.mjs)
//   E2E_PASSWORD     (BẮT BUỘC; không hardcode)
//   E2E_TAO_EMAIL    (người tạo, mặc định ai-test-tao@example.com)
//   E2E_ADMIN_EMAIL  (người duyệt, mặc định ai-test-admin@example.com)
//   E2E_CHROME_PATH  (mặc định /usr/bin/google-chrome)
// Ghi DB: tạo 1 đề nghị mua Garage tiêu đề "E2E-INBOX-UI <mã>" và duyệt nó; không xóa. Không chạy trên DB production.
import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";

const WEB = resolveWebUrl();
const API = resolveApiUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const TAO_EMAIL = process.env.E2E_TAO_EMAIL ?? "ai-test-tao@example.com";
const DUYET_EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
if (!PASSWORD) {
  console.error(
    "Thiếu E2E_PASSWORD. Đặt mật khẩu tài khoản test rồi chạy lại.",
  );
  process.exit(2);
}
const SHOTS = fileURLToPath(
  new URL("./.artifacts/approvals-inbox/", import.meta.url),
);
mkdirSync(SHOTS, { recursive: true });

const V2 = `${API}/api/v2`;
const PR_TYPE = "GARAGE_PROCUREMENT_REQUEST";
const TAG = String(Date.now()).slice(-8);
const TITLE = `E2E-INBOX-UI ${TAG}`;
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

const results = [];
const check = (step, pass, detail = "") => {
  results.push(!!pass);
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? ` — ${String(detail).slice(0, 160)}` : ""}`,
  );
};
const seen = (loc, timeout = 20000) =>
  loc
    .first()
    .waitFor({ timeout })
    .then(() => true)
    .catch(() => false);

async function apiLogin(email) {
  const r = await fetch(`${V2}/auth-sessions/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: PASSWORD }),
  });
  if (r.status !== 200 && r.status !== 201)
    throw new Error(`login ${email} -> ${r.status}`);
  const body = await r.json();
  const p = body.data ?? body;
  return { token: p.accessToken, user: p.user };
}
async function call(session, method, path, body) {
  const r = await fetch(`${V2}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${session.token}`,
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await r.json().catch(() => ({}));
  if (r.status >= 400) throw new Error(`${method} ${path} -> ${r.status}`);
  return json?.data ?? json;
}
const countOf = (session) => call(session, "GET", "/approvals-inbox/count");
const inboxHas = async (session, id) =>
  (
    await call(
      session,
      "GET",
      `/approvals-inbox?docType=${PR_TYPE}&pageSize=100`,
    )
  ).items.some((item) => item.id === id);

async function browserLogin(context, email) {
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.locator("input[type=email]").first().waitFor();
  await page.fill("input[type=email]", email);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page
    .locator("input[type=password]")
    .first()
    .waitFor({ state: "detached" });
  return page;
}
const urlOf = (page) => {
  const url = new URL(page.url());
  return url.pathname + url.search;
};
const badgeCount = async (page) =>
  Number(
    (await page.getByTestId("shell-approvals-count").textContent())?.replace(
      "+",
      "",
    ) ?? "0",
  );

// ---------- Chuẩn bị: người tạo gửi duyệt một đề nghị cho người duyệt ----------
const tao = await apiLogin(TAO_EMAIL);
const duyet = await apiLogin(DUYET_EMAIL);
const today = new Date().toISOString().slice(0, 10);
const pr = await call(tao, "POST", "/procurement-requests-garage", {
  requestDate: today,
  neededDate: today,
  title: TITLE,
  lines: [
    {
      lineType: "GOODS",
      itemName: "Lọc dầu",
      qtyRequested: 2,
      estUnitPrice: 150000,
    },
  ],
});
const form = new FormData();
form.append("files", new Blob([PNG], { type: "image/png" }), `e2e-${TAG}.png`);
form.append("category", "HOP_DONG");
const attach = await fetch(
  `${V2}/procurement-requests-garage/${pr.id}/attachments`,
  {
    method: "POST",
    headers: { Authorization: `Bearer ${tao.token}` },
    body: form,
  },
);
if (attach.status >= 400) throw new Error(`attach -> ${attach.status}`);
await call(tao, "POST", `/procurement-requests-garage/${pr.id}/submit`, {
  approverId: duyet.user.id,
});
const before = await countOf(duyet);
check(
  "Chuẩn bị: đề nghị đã gửi duyệt nằm trong hộp của người duyệt (API)",
  await inboxHas(duyet, pr.id),
  `tổng ${before.total}`,
);

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
try {
  // ---------- A. Người duyệt ----------
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  // Số đếm trên màn hình tính theo chi nhánh đang chọn nên đối chiếu với chính phản hồi của trình duyệt.
  let pageCount = null;
  context.on("response", async (response) => {
    if (!response.url().includes("/approvals-inbox/count")) return;
    const json = await response.json().catch(() => null);
    const total = (json?.data ?? json)?.total;
    if (typeof total === "number") pageCount = total;
  });
  const page = await browserLogin(context, DUYET_EMAIL);
  const badge = page.getByTestId("shell-approvals");
  check("A1 cạnh chuông thông báo có nút Chờ duyệt", await seen(badge));
  await page.getByTestId("shell-approvals-count").waitFor();
  const shown = await badgeCount(page);
  check(
    "A2 số đếm trên nút khớp API (theo chi nhánh đang chọn)",
    pageCount !== null && pageCount >= 1 && shown === Math.min(pageCount, 99),
    `màn hình ${shown} / API ${pageCount} / mọi chi nhánh ${before.total}`,
  );
  check(
    "A3 menu có mục Chờ duyệt",
    await seen(
      page.locator("nav, aside").getByText("Chờ duyệt", { exact: true }),
    ),
  );
  await page.screenshot({ path: SHOTS + "01-so-dem-thanh-tren.png" });

  await badge.click();
  check(
    "A4 bấm nút mở trang /approvals",
    await page
      .waitForURL(/\/approvals/)
      .then(() => true)
      .catch(() => false),
    urlOf(page),
  );
  const row = page.locator("tbody tr:visible", { hasText: TITLE });
  check("A5 hộp có dòng đề nghị vừa gửi", await seen(row));
  check(
    "A6 có tab Tất cả và tab theo loại",
    (await seen(page.getByRole("tab", { name: /Tất cả/ }))) &&
      (await seen(page.getByRole("tab", { name: /Đề nghị mua Garage/ }))),
  );
  await page.screenshot({ path: SHOTS + "02-hop-duyet.png" });

  await page.getByRole("tab", { name: /Đề nghị mua Garage/ }).click();
  check("A7 tab Đề nghị mua Garage vẫn có dòng đó", await seen(row));
  check(
    "A8 dòng ghi đúng loại và số tiền",
    (await row.first().innerText()).includes("300.000") &&
      (await row.first().innerText()).includes("Đề nghị mua Garage"),
    (await row.first().innerText()).replace(/\s+/g, " "),
  );

  await row.first().getByText(TITLE).click();
  check(
    "A9 bấm dòng mở trang Mua hàng Garage, tab Đề nghị",
    await page
      .waitForURL(
        (url) =>
          url.pathname === "/garage-procurement" &&
          url.searchParams.get("tab") === "requests",
      )
      .then(() => true)
      .catch(() => false),
    urlOf(page),
  );
  const drawer = page.getByRole("dialog").filter({ hasText: TITLE }).first();
  check(
    "A10 drawer mở đúng đề nghị, có nút Duyệt",
    (await seen(drawer.getByText(TITLE))) &&
      (await seen(drawer.getByRole("button", { name: "Duyệt", exact: true }))),
  );
  await drawer.getByRole("button", { name: "Thao tác" }).click();
  check(
    "A10b nút Từ chối nằm trong Thao tác",
    await seen(page.getByText("Từ chối", { exact: true }), 5000),
  );
  // Đóng menu bằng chính nút đã mở nó; Escape sẽ đóng luôn drawer.
  await drawer.getByRole("button", { name: "Thao tác" }).click({ force: true });
  await drawer.getByRole("button", { name: "Duyệt", exact: true }).waitFor();
  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOTS + "03-mo-chung-tu.png" });

  await drawer.getByRole("button", { name: "Duyệt", exact: true }).click();
  const modal = page
    .getByRole("dialog")
    .filter({ hasText: "Duyệt đề nghị mua hàng" })
    .last();
  await modal.waitFor();
  await page.screenshot({ path: SHOTS + "04-xac-nhan-duyet.png" });
  await modal
    .getByRole("button", { name: "Duyệt", exact: true })
    .last()
    .click();
  let gone = false;
  for (let i = 0; i < 20 && !gone; i++) {
    gone = !(await inboxHas(duyet, pr.id));
    if (!gone) await page.waitForTimeout(500);
  }
  check("A11 duyệt xong, chứng từ rời khỏi hộp (API)", gone);

  // Drawer còn mở sau khi duyệt, che thanh trên: đóng lại rồi mới bấm nút số đếm.
  await drawer
    .getByRole("button", { name: "Đóng", exact: true })
    .click({ timeout: 5000 })
    .catch(() => page.keyboard.press("Escape"));
  await drawer
    .waitFor({ state: "hidden", timeout: 10000 })
    .catch(() => undefined);
  await badge.click();
  await page.waitForURL(/\/approvals/);
  await page.getByRole("tab", { name: /Tất cả/ }).waitFor();
  await page
    .locator("tbody tr:visible", { hasText: TITLE })
    .first()
    .waitFor({ state: "detached", timeout: 15000 })
    .catch(() => undefined);
  check(
    "A12 quay lại hộp: dòng đã biến mất",
    (await page.locator("tbody tr:visible", { hasText: TITLE }).count()) === 0,
  );
  const after = await countOf(duyet);
  check(
    "A13 số đếm giảm đúng một",
    after.total === before.total - 1,
    `${before.total} → ${after.total}`,
  );
  await page.screenshot({ path: SHOTS + "05-sau-khi-duyet.png" });
  await context.close();

  // ---------- B. Người tạo không thấy chứng từ của chính mình ----------
  const own = await call(tao, "POST", "/procurement-requests-garage", {
    requestDate: today,
    neededDate: today,
    title: `${TITLE} B`,
    lines: [
      {
        lineType: "GOODS",
        itemName: "Lọc gió",
        qtyRequested: 1,
        estUnitPrice: 1000,
      },
    ],
  });
  const form2 = new FormData();
  form2.append(
    "files",
    new Blob([PNG], { type: "image/png" }),
    `e2e-${TAG}b.png`,
  );
  form2.append("category", "HOP_DONG");
  await fetch(`${V2}/procurement-requests-garage/${own.id}/attachments`, {
    method: "POST",
    headers: { Authorization: `Bearer ${tao.token}` },
    body: form2,
  });
  await call(tao, "POST", `/procurement-requests-garage/${own.id}/submit`, {
    approverId: duyet.user.id,
  });
  const taoContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const taoPage = await browserLogin(taoContext, TAO_EMAIL);
  await taoPage.goto(`${WEB}/approvals`, { waitUntil: "domcontentloaded" });
  await taoPage.waitForLoadState("networkidle").catch(() => undefined);
  check(
    "B1 người tạo mở /approvals không thấy đề nghị của chính mình",
    (await taoPage.getByText(`${TITLE} B`).count()) === 0 &&
      !(await inboxHas(tao, own.id)),
  );
  check(
    "B2 người được chỉ định vẫn thấy đề nghị đó",
    await inboxHas(duyet, own.id),
  );
  await taoContext.close();
  // Dọn: duyệt nốt đề nghị thứ hai để hộp không tồn dữ liệu thử.
  await call(
    duyet,
    "POST",
    `/procurement-requests-garage/${own.id}/approve`,
    {},
  );
} finally {
  await browser.close();
}

const failed = results.filter((ok) => !ok).length;
console.log(
  failed
    ? `E2E FAILED (${failed}/${results.length})`
    : `ALL ${results.length} E2E CHECKS PASSED`,
);
if (failed) process.exit(1);

// Hướng dẫn cho người dùng cuối; chỉ ghi ra khi mọi bước ở trên PASS, ảnh lấy từ chính lần chạy này.
const GUIDE_MD = `# Hướng dẫn: hộp "Chờ tôi duyệt"

Ảnh chụp ngày ${new Date().toLocaleDateString("vi-VN")} từ lần chạy kiểm thử tự động đã đạt, trên môi trường thử.

Ví dụ xuyên suốt: chị Lan (xưởng) gửi một đề nghị mua 2 lọc dầu, 300.000 đ, nhờ anh Hùng (quản lý) duyệt. Anh Hùng không cần nhớ đề nghị nằm ở trang nào.

## Giải thích trước khi bấm

Hộp **Chờ tôi duyệt** gom bốn loại chứng từ đang chờ bạn:

| Loại | Vào hộp khi | Duyệt ở đâu |
| --- | --- | --- |
| Đề nghị mua Garage | Đang "Chờ duyệt", gửi đích danh cho bạn hoặc không chỉ định ai | Mua hàng Garage, tab Đề nghị mua hàng, dịch vụ |
| Đơn mua Garage | Như trên. Thường trống vì công tắc duyệt đơn mua đang tắt, gửi là tự duyệt | Mua hàng Garage, tab Đơn mua hàng |
| Bút toán | Đang chờ duyệt; ai có quyền duyệt bút toán cũng thấy cùng danh sách | Nhật ký chung (v2), tab Chờ duyệt |
| Phiếu thu chi Garage | Đang ở trạng thái Chờ (phiếu "Dự chi" không tính) | Thu chi Garage |

Ba quy tắc:

- Chỉ thấy loại bạn có quyền duyệt. Không có quyền duyệt loại nào thì không thấy mục **Chờ duyệt**.
- Không thấy đề nghị mua, đơn mua do chính bạn tạo: phần mềm không cho tự duyệt.
- Hộp chỉ liệt kê. Việc duyệt hoặc từ chối làm ở trang gốc của chứng từ.

## 1. Xem có bao nhiêu chứng từ đang chờ

Ở thanh dưới cùng, góc phải, cạnh chuông thông báo, có biểu tượng kèm số. Số này tự cập nhật mỗi phút. Mục **Chờ duyệt** trên menu, ngay dưới Trang chủ, cũng mở cùng một trang.

![Số đếm cạnh chuông thông báo](01-so-dem-thanh-tren.png)

## 2. Mở hộp và tìm chứng từ

Bấm biểu tượng đó. Trang **Chờ tôi duyệt** liệt kê chứng từ mới nhất ở trên: loại, số chứng từ, nội dung, số tiền, người gửi, chi nhánh, ngày gửi. Các tab phía trên lọc theo loại, kèm số lượng của từng loại.

![Hộp Chờ tôi duyệt](02-hop-duyet.png)

## 3. Mở chứng từ

Anh Hùng bấm dòng đề nghị của chị Lan. Trang Mua hàng Garage mở sẵn đúng đề nghị đó, có dòng hàng, tệp đính kèm và nút **Duyệt** ở góc dưới bên phải. Nút **Từ chối** nằm trong **Thao tác** ở góc dưới bên trái.

![Đề nghị mở ở trang gốc](03-mo-chung-tu.png)

## 4. Duyệt hoặc từ chối

Bấm **Duyệt**, kiểm lại dòng hàng trong hộp xác nhận rồi bấm **Duyệt** lần nữa. Muốn trả lại thì bấm **Thao tác**, chọn **Từ chối** và ghi lý do.

![Xác nhận duyệt](04-xac-nhan-duyet.png)

## 5. Quay lại hộp

Bấm lại biểu tượng số đếm. Đề nghị vừa duyệt không còn trong danh sách, số đếm giảm một.

![Hộp sau khi duyệt](05-sau-khi-duyet.png)

## Khi bị chặn

| Bạn thấy | Nguyên nhân | Cách xử lý |
| --- | --- | --- |
| Không có mục **Chờ duyệt** và không có biểu tượng số đếm | Tài khoản không có quyền duyệt loại chứng từ nào | Nhờ quản trị cấp quyền duyệt |
| Hộp ghi "Không có gì đang chờ bạn duyệt" | Không còn chứng từ nào chờ bạn ở chi nhánh đang chọn | Đổi chi nhánh đang chọn nếu bạn duyệt cho chi nhánh khác |
| Đồng nghiệp bảo đã gửi nhưng bạn không thấy | Chứng từ gửi đích danh cho người khác, hoặc do chính bạn tạo | Nhờ người gửi kiểm tra ô Người duyệt |
| Hộp ghi "Đang hiện 200 dòng mới nhất" | Một loại tồn hơn 200 chứng từ chờ duyệt | Duyệt bớt để thấy các dòng cũ hơn; số đếm vẫn là số thật |
| Phiếu thu chi Garage không có nút Từ chối | Loại này hiện chỉ có nút Duyệt | Trao đổi với người lập phiếu để sửa hoặc hủy phiếu |

## Lưu ý

- Chưa duyệt hoặc từ chối ngay trong hộp, chưa duyệt nhiều chứng từ một lần.
- Chứng từ kho, sao kê, cấn trừ và đề nghị thanh toán ngoài xưởng chưa có bước duyệt nên không nằm trong hộp.
- Đề nghị mua và đơn mua Garage không lọc theo chi nhánh đang chọn; bút toán và phiếu thu chi thì có.
`;
writeFileSync(SHOTS + "HUONG-DAN-HOP-DUYET.md", GUIDE_MD);
console.log(`Đã ghi hướng dẫn: ${SHOTS}HUONG-DAN-HOP-DUYET.md`);
