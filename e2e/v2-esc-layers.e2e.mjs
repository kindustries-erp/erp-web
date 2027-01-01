// E2E phím Esc theo lớp trên drawer V2 (KINDU-7103). CHỈ ĐỌC: nhập thử trên form phiếu dịch vụ mới, không bấm Lưu,
// mọi request ghi bị chặn. Esc lần 1 chỉ đóng lớp trên cùng; drawer chỉ hỏi đóng khi không còn lớp nào phía trên.
// A. Desktop: hộp thoại Nội bộ, combobox, ô gợi ý, máy tính fx-570ES, rồi drawer; B. Mobile: combobox, hộp thoại.
// Cấu hình: E2E_WEB_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_CHROME_PATH. Chạy: bun run e2e:v2-esc-layers
import {
  makeChecker,
  openBrowser,
  requireEnv,
  WEB,
} from "./file-attachments-helpers.mjs";

requireEnv();
const { state, check } = makeChecker();
const { browser, page } = await openBrowser({
  email: process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com",
});
page.setDefaultTimeout(15000);

const errors = [];
const blockedWrites = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.route("**/*", (route) => {
  const request = route.request();
  const isRead = ["GET", "HEAD", "OPTIONS"].includes(request.method());
  if (isRead || /\/auth\//.test(request.url())) return route.continue();
  blockedWrites.push(`${request.method()} ${new URL(request.url()).pathname}`);
  return route.abort();
});

const PRICE = "1000000";
const price = () => page.getByLabel("Đơn giá 1", { exact: true });
const confirmClose = () => page.getByText("Xác nhận đóng biểu mẫu");
const listbox = () => page.locator('[role="listbox"]:visible');
const digits = async () => (await price().inputValue()).replace(/\D/g, "");
const pressEscape = async () => {
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
};

async function openForm(viewport) {
  await page.setViewportSize(viewport);
  await page.goto("about:blank");
  await page.goto(`${WEB}/cases-garage?tab=cases&open=new`, {
    waitUntil: "domcontentloaded",
  });
  await price().waitFor({ timeout: 30000 });
  await price().fill(PRICE);
}

/** Mở một lớp, bấm Esc một lần: lớp đóng, drawer không hỏi, số đang nhập còn nguyên. */
async function checkLayer(step, open, layer) {
  await open();
  await layer().first().waitFor();
  await page.waitForTimeout(300);
  await pressEscape();
  const left = await layer().count();
  const asked = await confirmClose().count();
  check(
    `${step}: Esc chỉ đóng lớp trên, drawer và số đang nhập còn nguyên`,
    left === 0 && asked === 0 && (await digits()) === PRICE,
    `lớp còn ${left}, drawer hỏi ${asked}`,
  );
  if (asked) await pressEscape();
}

const internalModal = () =>
  page.getByRole("dialog").filter({ has: page.getByLabel("Giá vốn 1") });
const openInternal = () =>
  page.getByRole("button", { name: "Nội bộ", exact: true }).first().click();
const openCategory = () =>
  page.getByRole("combobox", { name: "Phân loại" }).first().click();
const calculator = () =>
  page.locator('[data-testid^="v2-mini-view-card-calculator:"]:visible');

try {
  await openForm({ width: 1440, height: 900 });
  await checkLayer("A1 hộp thoại Nội bộ", openInternal, internalModal);
  await checkLayer("A2 combobox Phân loại", openCategory, listbox);
  await checkLayer(
    "A3 ô gợi ý Tên SP-DV",
    async () => {
      const name = page.getByLabel("Tên SP-DV 1", { exact: true });
      await name.click();
      await name.pressSequentially("dầu");
    },
    listbox,
  );
  await checkLayer(
    "A4 máy tính fx-570ES",
    async () => {
      await price().click();
      await page.keyboard.press("Alt+c");
      await calculator().first().waitFor();
      await page.waitForTimeout(200);
    },
    calculator,
  );
  await price().click();
  await pressEscape();
  check(
    "A5 không còn lớp nào: Esc tới drawer, drawer hỏi đóng",
    (await confirmClose().count()) > 0,
  );
  await pressEscape();
  check(
    "A6 Esc ở hộp hỏi đóng: quay lại form, số còn nguyên",
    (await confirmClose().count()) === 0 && (await digits()) === PRICE,
  );

  await openForm({ width: 390, height: 844 });
  await checkLayer("B1 mobile, combobox Phân loại", openCategory, listbox);
  await checkLayer("B2 mobile, hộp thoại Nội bộ", openInternal, internalModal);
  check("C1 không có lỗi JavaScript", errors.length === 0, errors[0]);
  console.log(`Request ghi đã chặn: ${blockedWrites.join(", ") || "không có"}`);
} catch (error) {
  check("Kịch bản chạy hết", false, error.message);
} finally {
  await browser.close();
}
console.log(state.failed ? `FAILED ${state.failed}` : "ALL PASS");
process.exit(state.failed ? 1 : 0);
