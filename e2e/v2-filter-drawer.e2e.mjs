// E2E ngăn Bộ lọc dùng chung của bảng V2 (KINDU-6661, 6672): một cột, danh sách phẳng, giá trị trên dòng, sắp xếp trên dòng, bộ lọc đã lưu.
// Trang thử: Mua hàng Garage (có ảnh) và Sao kê & sổ quỹ (chỉ kiểm, không chụp vì có số liệu thật).
// Không ghi nghiệp vụ; chỉ lưu rồi xóa một bộ lọc của tài khoản thử. Trả về trang lưu đồ
// e2e/.artifacts/v2-filter-drawer/index.html (nội dung: v2-filter-drawer.flows.mjs).
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH.
import {
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import { FLOWS } from "./v2-filter-drawer.flows.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "v2-filter-drawer",
  title: "Bộ lọc của bảng",
  web: WEB,
  flows: FLOWS,
  checker: makeChecker(),
  dataNote:
    "Kịch bản chỉ đọc dữ liệu, có lưu rồi xóa một bộ lọc của tài khoản thử.",
});
if (flow.rebuild) process.exit(await flow.finish());
requireEnv();

const PRESET = "Theo dõi hằng ngày";
const RENAMED = "Theo dõi mỗi sáng";
const { browser, page: loggedIn } = await openBrowser({
  email: "ai-test-admin@example.com",
});
const page = await newSharpPage(browser, loggedIn);
const jsErrors = [];
page.on("pageerror", (e) => jsErrors.push(e.message));

const kit = (p) => {
  const drawer = p.getByRole("dialog", { name: /^Bộ lọc/ });
  return {
    drawer,
    row: (key) => drawer.locator(`#filter-card-${key}`),
    summary: (key) =>
      drawer.locator(`#filter-card-${key} [data-testid="filter-row-summary"]`),
    btn: (name) => drawer.getByRole("button", { name, exact: true }),
    toolbar: p.getByRole("button", { name: /^Bộ lọc( \(\d+\))?$/ }).last(),
  };
};
const openPage = async (p, path) => {
  await p.goto(WEB + path, { waitUntil: "domcontentloaded" });
  await p.locator("tbody tr:visible").first().waitFor({ timeout: 25_000 });
  await p.waitForTimeout(800);
};
const rowCount = () => page.locator("tbody tr:visible").count();
const settle = () => page.waitForTimeout(900);
/** Chữ trong các ô của một cột, theo tên trên tiêu đề bảng */
const columnTexts = (label) =>
  page.evaluate((name) => {
    const same = (x) => x.innerText.trim().toLowerCase() === name.toLowerCase();
    const index = [...document.querySelectorAll("thead th")].findIndex(same);
    return [...document.querySelectorAll("tbody tr")]
      .filter((row) => index >= 0 && row.cells.length > index)
      .map((row) => row.cells[index].innerText.trim());
  }, label);
/** "28/12/2026 ..." thành "20261228" để so thứ tự */
const requestDates = async () =>
  (await columnTexts("Ngày đề nghị")).map((x) =>
    x.slice(0, 10).split("/").reverse().join(""),
  );
const k = kit(page);

try {
  // ---------- A. Lọc theo cột ----------
  await openPage(page, "/garage-procurement?tab=requests");
  const headers = await page
    .locator('thead button[aria-label^="Lọc cột"]')
    .evaluateAll((b) =>
      b.map((x) => x.getAttribute("aria-label").replace("Lọc cột ", "")),
    );
  const before = await rowCount();
  // Lấy trạng thái đang có phiếu và không phủ hết bảng, để lọc xong còn dòng mà đối chiếu
  const statuses = await columnTexts("Trạng thái");
  const picked = statuses.find(
    (x) => x !== "Chờ duyệt" && statuses.some((y) => y !== x),
  );
  if (!picked)
    throw new Error("Cần ít nhất hai trạng thái khác nhau trên bảng đề nghị");
  await flow.shot(page, "A", "open", [[k.toolbar, "Bấm Bộ lọc"]]);
  await k.toolbar.click();
  await k.drawer.waitFor();
  await settle();
  const box = await k.drawer.boundingBox();
  flow.check(
    "A",
    "A1 Ngăn lọc không quá 45% bề ngang màn hình",
    box.width <= 1440 * 0.45,
    `${Math.round(box.width)}px`,
  );
  const titles = await k.drawer
    .locator(
      '[id^="filter-card-"][data-active] > div:first-child > button:first-child > span:first-child',
    )
    .allInnerTexts();
  flow.check(
    "A",
    "A2 Cột trong ngăn lọc xếp đúng thứ tự trên bảng",
    headers.length > 2 &&
      titles.filter((x) => headers.includes(x)).join() === headers.join(),
    titles.join(", "),
  );
  flow.check(
    "A",
    "A3 Chưa có điều kiện thì không lưu và không xóa được",
    (await k.btn("Lưu bộ lọc").isDisabled()) &&
      (await k.btn("Xóa tất cả").isDisabled()),
  );

  const statusRow = k.row("status").getByRole("button").first();
  await statusRow.click();
  const option = k
    .row("status")
    .locator("label:has([role=checkbox]), label:has(input[type=checkbox])")
    .filter({ hasText: new RegExp(`^\\s*${picked}\\s*$`) })
    .first();
  await option.waitFor();
  await settle();
  flow.check(
    "A",
    "A4 Mở dòng ra không có thêm nút sắp xếp, chỉ có nút trên dòng",
    (await k.drawer
      .locator("#filter-card-body-status")
      .getByRole("button", { name: /^Sắp xếp/ })
      .count()) === 0,
  );
  await flow.shot(page, "A", "pick", [
    [statusRow, "Bấm dòng Trạng thái"],
    [option, "Tick giá trị cần xem"],
  ]);
  await option.click();
  await settle();
  const value = (await k.summary("status").innerText()).trim();
  flow.check(
    "A",
    "A5 Dòng hiện tên giá trị, không hiện mã; bảng chưa đổi trước khi áp dụng",
    value === picked && (await rowCount()) === before,
    value,
  );
  await flow.shot(page, "A", "pick", [[k.btn("Áp dụng"), "Bấm Áp dụng"]]);
  await k.btn("Áp dụng").click();
  await k.drawer.waitFor({ state: "hidden" });
  await settle();
  const shown = await columnTexts("Trạng thái");
  const expected = statuses.filter((x) => x === picked).length;
  flow.check(
    "A",
    "A6 Bảng chỉ còn dòng khớp trạng thái, đủ số dòng",
    shown.length === expected && shown.every((x) => x === picked),
    `${picked}: ${before} -> ${shown.length} dòng, cần ${expected}`,
  );
  const filtered = await rowCount();

  const chip = page
    .getByRole("button", { name: /Bộ lọc \(1\)|lọc \(1\)/ })
    .first();
  await flow.shot(page, "A", "result", [
    [chip, "Bấm lại Bộ lọc để xem đang lọc gì"],
  ]);
  await chip.click();
  await k.drawer.waitFor();
  await settle();
  flow.check(
    "A",
    "A7 Mở lại vẫn thấy giá trị đang lọc mà không cần mở dòng",
    (await k.summary("status").innerText()).trim() === value,
  );
  const clear = k.btn("Gỡ bộ lọc: Trạng thái");
  await flow.shot(page, "A", "clear", [[clear, "Bấm ✕ trên dòng"]]);
  await clear.click();
  await settle();
  await flow.shot(page, "A", "clear", [[k.btn("Áp dụng"), "Bấm Áp dụng"]]);
  flow.check(
    "A",
    "A8 Gỡ trên dòng thì giá trị biến mất",
    (await k.summary("status").innerText()).trim() === "",
  );

  // ---------- B. Bộ lọc đã lưu ----------
  if ((await k.row("status").locator("[id^=filter-card-body]").count()) === 0)
    await statusRow.click();
  await option.click();
  await settle();
  await k.btn("Lưu bộ lọc").click();
  const name = k.drawer.getByPlaceholder("Nhập tên bộ lọc");
  await name.fill(PRESET);
  await flow.shot(page, "B", "save", [
    [name, `Nhập tên "${PRESET}"`],
    [k.btn("Lưu"), "Bấm Lưu"],
  ]);
  await k.btn("Lưu").click();
  await settle();
  const saved = k.btn(PRESET);
  flow.check(
    "B",
    "B1 Lưu xong thì bộ lọc được chọn và áp dụng ngay",
    (await saved.getAttribute("aria-pressed")) === "true" &&
      (await rowCount()) === filtered,
  );
  await saved.click();
  await settle();
  flow.check(
    "B",
    "B2 Bấm lại thì bỏ lọc cả bảng lẫn ngăn lọc",
    (await saved.getAttribute("aria-pressed")) === "false" &&
      (await rowCount()) === before &&
      (await k.summary("status").innerText()).trim() === "",
  );

  await openPage(page, "/garage-procurement?tab=requests");
  await k.toolbar.click();
  await saved.waitFor();
  await settle();
  await flow.shot(page, "B", "use", [[saved, `Bấm "${PRESET}"`]]);
  await saved.click();
  await settle();
  flow.check(
    "B",
    "B3 Tải lại trang vẫn còn bộ lọc, bấm là bảng và ngăn lọc cùng đổi",
    (await k.summary("status").innerText()).trim() === value &&
      (await rowCount()) === filtered,
  );
  await k.btn("Áp dụng").click();
  await k.drawer.waitFor({ state: "hidden" });
  await settle();
  flow.check(
    "B",
    "B4 Bấm Áp dụng sau khi chọn thì bộ lọc vẫn còn",
    (await rowCount()) === filtered && (await chip.count()) > 0,
  );

  await chip.click();
  await k.drawer.waitFor();
  await settle();
  const more = k.btn("Sửa hoặc xóa bộ lọc đã lưu");
  await flow.shot(page, "B", "edit", [[more, "Bấm ba chấm"]]);
  await more.click();
  const editItem = page.getByText("Sửa bộ lọc", { exact: true }).last();
  await editItem.click();
  const dialog = page.getByRole("dialog", { name: /Sửa bộ lọc/ });
  const dialogName = dialog.getByPlaceholder("Nhập tên bộ lọc");
  await dialogName.fill(RENAMED);
  const dialogSave = dialog.getByRole("button", { name: /^Lưu/ }).last();
  await flow.shot(page, "B", "edit", [
    [dialogName, `Đổi tên thành "${RENAMED}"`],
    [dialogSave, "Bấm Lưu"],
  ]);
  await dialogSave.click();
  await k.btn(RENAMED).waitFor();
  flow.check("B", "B5 Đổi tên được từ ngăn lọc", (await saved.count()) === 0);
  await settle();
  await more.click();
  await page.getByText("Xóa bộ lọc", { exact: true }).last().click();
  const confirm = page
    .getByRole("dialog", { name: "Xóa bộ lọc" })
    .or(page.getByRole("alertdialog", { name: "Xóa bộ lọc" }));
  const confirmBtn = confirm.getByRole("button", { name: "Xóa bộ lọc" });
  await flow.shot(page, "B", "delete", [
    [confirmBtn, "Bấm Xóa bộ lọc trong hộp hỏi lại"],
  ]);
  await confirmBtn.click();
  await k.btn(RENAMED).waitFor({ state: "detached" });
  flow.check(
    "B",
    "B6 Xóa qua hộp xác nhận, hàng Đã lưu biến mất khi hết bộ lọc",
    (await k.drawer.getByText("Đã lưu", { exact: true }).count()) === 0,
  );

  // ---------- C. Sắp xếp ngay trên dòng ----------
  await page.keyboard.press("Escape");
  await openPage(page, "/garage-procurement?tab=requests");
  const initial = await requestDates();
  const sortBtn = (label) =>
    k.drawer.getByRole("button", { name: new RegExp(`^Sắp xếp: ${label}`) });
  const dateSort = sortBtn("Ngày đề nghị");
  const nameOf = (btn) => btn.getAttribute("aria-label");
  const applySort = async () => {
    await k.btn("Áp dụng").click();
    await k.drawer.waitFor({ state: "hidden" });
    await settle();
  };
  const reopen = async () => {
    await k.toolbar.click();
    await k.drawer.waitFor();
    await settle();
  };
  await flow.shot(page, "C", "open", [[k.toolbar, "Bấm Bộ lọc"]]);
  await reopen();
  flow.check(
    "C",
    "C1 Mỗi cột trong ngăn lọc có một nút sắp xếp",
    (await sortBtn("").count()) === titles.length,
    `${await sortBtn("").count()} nút, ${titles.length} cột`,
  );
  await flow.shot(page, "C", "asc", [
    [dateSort, "Bấm mũi tên ở dòng Ngày đề nghị"],
  ]);
  await dateSort.click();
  await settle();
  flow.check(
    "C",
    "C2 Bấm lần một là Cũ → mới; dòng không mở ra, bảng chưa đổi",
    (await nameOf(dateSort)) === "Sắp xếp: Ngày đề nghị (Cũ → mới)" &&
      (await k.drawer.locator('[id^="filter-card-body-"]').count()) === 0 &&
      (await requestDates()).join() === initial.join(),
    await nameOf(dateSort),
  );
  await flow.shot(page, "C", "asc", [[k.btn("Áp dụng"), "Bấm Áp dụng"]]);
  await applySort();
  const asc = await requestDates();
  flow.check(
    "C",
    "C3 Áp dụng xong bảng xếp từ cũ đến mới",
    new Set(asc).size > 1 &&
      asc.join() === [...asc].sort().join() &&
      asc.join() !== initial.join(),
    `${asc[0]} -> ${asc[asc.length - 1]}`,
  );
  await flow.shot(page, "C", "desc", [[k.toolbar, "Mở lại Bộ lọc"]]);
  await reopen();
  flow.check(
    "C",
    "C4 Mở lại vẫn thấy cột đang sắp xếp",
    (await nameOf(dateSort)) === "Sắp xếp: Ngày đề nghị (Cũ → mới)",
  );
  await flow.shot(page, "C", "desc", [
    [dateSort, "Bấm lần nữa để đổi thành Mới → cũ"],
  ]);
  await dateSort.click();
  await applySort();
  const desc = await requestDates();
  flow.check(
    "C",
    "C5 Bấm lần hai thì bảng xếp từ mới đến cũ",
    new Set(desc).size > 1 && desc.join() === [...desc].sort().reverse().join(),
    `${desc[0]} -> ${desc[desc.length - 1]}`,
  );
  await reopen();
  await flow.shot(page, "C", "off", [[dateSort, "Bấm lần ba để bỏ sắp xếp"]]);
  await dateSort.click();
  await settle();
  flow.check(
    "C",
    "C6 Bấm lần ba thì bỏ sắp xếp",
    (await nameOf(dateSort)) === "Sắp xếp: Ngày đề nghị",
  );
  const totalSort = sortBtn("Tổng dự kiến");
  await dateSort.click();
  await totalSort.click();
  await settle();
  flow.check(
    "C",
    "C7 Mỗi lúc chỉ sắp xếp theo một cột",
    (await k.drawer
      .locator('[data-sort="asc"], [data-sort="desc"]')
      .count()) === 1,
  );
  await statusRow.click();
  await option.click();
  await settle();
  const boxes = await Promise.all(
    [
      k.summary("status"),
      k.btn("Gỡ bộ lọc: Trạng thái"),
      sortBtn("Trạng thái"),
      k.row("status").locator("button svg.lucide-chevron-right").first(),
    ].map((x) => x.boundingBox()),
  );
  const pad = await k
    .summary("status")
    .evaluate((e) => parseFloat(getComputedStyle(e).paddingRight));
  boxes[0].width -= pad;
  flow.check(
    "C",
    "C8 Giá trị, nút gỡ, nút sắp xếp và mũi tên mở không đè lên nhau",
    boxes.every(
      (x, i) => i === 0 || boxes[i - 1].x + boxes[i - 1].width <= x.x,
    ),
    boxes.map((x) => `${Math.round(x.x)}+${Math.round(x.width)}`).join(" "),
  );
  await k.btn("Gỡ bộ lọc: Trạng thái").click();
  await applySort();
  flow.check(
    "C",
    "C9 Cột đang ẩn khỏi bảng vẫn sắp xếp được",
    (await columnTexts("Tổng dự kiến")).length === 0 &&
      /sort=estimatedTotal/.test(page.url()),
    page.url().split("?")[1],
  );

  // ---------- Popup tiêu đề cột ----------
  await openPage(page, "/garage-procurement?tab=requests");
  await page.locator('thead button[aria-label="Lọc cột Số đề nghị"]').click();
  await settle();
  flow.check(
    "A",
    "A9 Bộ lọc ở tiêu đề cột giữ nguyên: có sắp xếp và lọc nâng cao",
    (await page.getByRole("button", { name: "Sắp xếp tăng dần" }).count()) >
      0 && (await page.getByText("Bộ lọc nâng cao").count()) > 0,
  );

  // ---------- Sao kê: bộ lọc riêng của trang ----------
  await openPage(page, "/cashflow-management?tab=bank");
  await k.toolbar.click();
  await k.drawer.waitFor();
  await settle();
  const cashText = await k.drawer.innerText();
  flow.check(
    "A",
    "A10 Sao kê và sổ quỹ vẫn có ô lọc tài khoản riêng trong ngăn lọc",
    /tài khoản/i.test(cashText.split(/Tìm cột/)[0]),
    cashText.slice(0, 60).replace(/\n/g, " "),
  );
  flow.check(
    "A",
    "A11 Ngăn lọc sao kê không tràn ngang",
    await k.drawer.evaluate((d) =>
      [...d.querySelectorAll("*")].every(
        (e) =>
          getComputedStyle(e).overflowX !== "auto" ||
          e.scrollWidth <= e.clientWidth + 1,
      ),
    ),
  );
  await page.screenshot({ path: `${SHOTS}v2-filter-drawer-saoke.png` });

  // ---------- Nền tối ----------
  await openPage(page, "/garage-procurement?tab=requests");
  await k.toolbar.click();
  await k.drawer.waitFor();
  await statusRow.click();
  await option.click();
  await page.evaluate(() => document.documentElement.classList.add("dark"));
  await settle();
  await page.screenshot({ path: `${SHOTS}v2-filter-drawer-toi.png` });

  // ---------- Điện thoại ----------
  const mobile = await newSharpPage(browser, loggedIn, {
    width: 390,
    height: 844,
  });
  mobile.on("pageerror", (e) => jsErrors.push(e.message));
  await mobile.goto(`${WEB}/garage-procurement?tab=requests`, {
    waitUntil: "domcontentloaded",
  });
  const trigger = mobile
    .getByRole("button", { name: /Tìm kiếm|Bộ lọc/ })
    .last();
  await trigger.waitFor({ timeout: 25_000 });
  await mobile.waitForTimeout(1500);
  await trigger.click();
  const sheet = mobile.getByRole("dialog").first();
  const mRow = sheet.locator("#filter-card-status button").first();
  await mRow.waitFor();
  await mobile.waitForTimeout(700);
  const heights = await sheet
    .locator(
      '[id^="filter-card-"][data-active] > div:first-child > button:first-child',
    )
    .evaluateAll((b) => b.map((x) => x.getBoundingClientRect().height));
  flow.check(
    "A",
    "A12 Điện thoại: mỗi dòng cao ít nhất 44px",
    heights.length > 2 && Math.min(...heights) >= 44,
    `${Math.min(...heights)}px, ${heights.length} dòng`,
  );
  await mRow.click();
  await mobile.waitForTimeout(700);
  flow.check(
    "A",
    "A13 Điện thoại: vẫn sắp xếp được trong từng dòng",
    (await sheet.getByRole("button", { name: "Sắp xếp tăng dần" }).count()) > 0,
  );
  flow.check(
    "A",
    "A14 Điện thoại: không tràn ngang",
    await mobile.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await mobile.screenshot({ path: `${SHOTS}v2-filter-drawer-dien-thoai.png` });
  flow.check(
    "A",
    "A15 Không có lỗi JavaScript",
    jsErrors.length === 0,
    jsErrors[0],
  );
} catch (error) {
  flow.check("A", "Chạy hết kịch bản", false, error?.message);
  await flow.shotError(page);
} finally {
  await browser.close();
}
process.exit(await flow.finish());
