// E2E drawer Danh mục hàng Garage (/garage-items), chỉ đọc, không ghi DB:
// mở chi tiết → chế độ xem hiện thông tin dạng dòng (không ô nhập) → Chỉnh sửa có ô nhập → Hủy.
// Chỉ staging/dev. Chạy: bun run e2e:garage-items
import {
  SHOTS,
  WEB,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";

requireEnv();
const { state, check } = makeChecker();
const { browser, page } = await openBrowser();
try {
  await page.goto(`${WEB}/garage-items`, { waitUntil: "domcontentloaded" });
  const firstRow = page.locator("table tbody tr").first();
  await firstRow.waitFor({ timeout: 30000 });
  check("G1 bảng danh mục hàng có dữ liệu", (await firstRow.count()) > 0);

  await firstRow.hover();
  await firstRow
    .getByRole("button", { name: "Xem chi tiết", exact: true })
    .first()
    .click();
  // Khung drawer: div nhỏ nhất chứa mục "Thông tin" và nút Đóng/Hủy ở chân drawer
  const drawer = page
    .locator("div")
    .filter({ has: page.getByText("Thông tin", { exact: true }) })
    .filter({ has: page.getByRole("button", { name: /^(Đóng|Hủy)$/ }) })
    .last();
  await page
    .getByText("Chi tiết mã hàng", { exact: true })
    .first()
    .waitFor({ timeout: 15000 });
  await page.waitForTimeout(800);
  check(
    "G2 chế độ xem hiện dòng Mã hàng, Giá mua và Giá bán",
    (await drawer.getByText("Mã hàng", { exact: true }).count()) > 0 &&
      (await drawer.getByText("Giá mua", { exact: true }).count()) > 0 &&
      (await drawer.getByText("Giá bán", { exact: true }).count()) > 0,
  );
  const viewInputs =
    (await drawer.getByRole("textbox").count()) +
    (await drawer.getByRole("combobox").count());
  check("G3 chế độ xem không có ô nhập", viewInputs === 0, `${viewInputs}`);
  await page.screenshot({ path: SHOTS + "garage-items-view.png" });

  await drawer
    .getByRole("button", { name: "Chuyển sang chế độ chỉnh sửa" })
    .click();
  const code = drawer.getByLabel("Mã hàng", { exact: true });
  await code.waitFor({ timeout: 10000 });
  check(
    "G4 bấm Chỉnh sửa thì có ô nhập mã hàng đã điền sẵn",
    ((await code.inputValue()) || "").length > 0,
  );
  check(
    "G5 chế độ sửa có ô chọn Loại",
    (await drawer.getByLabel("Loại", { exact: true }).count()) > 0,
  );
  await page.screenshot({ path: SHOTS + "garage-items-edit.png" });

  await drawer.getByRole("button", { name: "Hủy", exact: true }).click();
  await page.waitForTimeout(800);
  check(
    "G6 Hủy khi chưa đổi gì thì đóng drawer",
    (await page.getByLabel("Mã hàng", { exact: true }).count()) === 0,
  );
} catch (e) {
  state.failed++;
  console.log("FAIL  lỗi kịch bản —", e.message);
  await page
    .screenshot({ path: SHOTS + "garage-items-error.png" })
    .catch(() => {});
} finally {
  await browser.close();
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
