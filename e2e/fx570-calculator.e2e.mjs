// E2E máy tính fx-570ES (KINDU-7072, KINDU-7095). CHỈ ĐỌC: nhập thử trên form phiếu dịch vụ mới và hóa đơn nháp, không bấm Lưu.
// A. Alt+C ở ô số, % theo số đứng trước, Ctrl+Enter, Esc không đóng drawer; B. ba máy, thu và bật lại;
// kèm đo bàn phím ở 1440x900, 1366x650, 1366x560, cỡ chữ lớn, 390x844, và Alt+C trong modal.
// Trả về e2e/.artifacts/fx570-calculator/index.html (lời: fx570-calculator.flows.mjs).
// Cấu hình: E2E_WEB_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_CHROME_PATH. Chạy: bun run e2e:fx570-calculator
import {
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import { FLOWS } from "./fx570-calculator.flows.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "fx570-calculator",
  title: "Máy tính fx-570ES: phím tắt và mở nhiều máy",
  web: WEB,
  flows: FLOWS,
  dataNote: "Kịch bản chỉ nhập thử trên form, không lưu phiếu nào.",
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const session = await openBrowser({
  email: process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com",
});
const errors = [];
const pages = [];

const newPage = async (viewport = { width: 1440, height: 900 }) => {
  const page = await newSharpPage(session.browser, session.page, viewport);
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => errors.push(e.message));
  pages.push(page);
  return page;
};
const cardId = (slot) =>
  `v2-mini-view-card-calculator:fx-570es${slot === 1 ? "" : `-${slot}`}`;
const card = (page, slot = 1) => page.getByTestId(cardId(slot));
const expr = (page, slot) =>
  card(page, slot).getByTestId("fx570-expression-input");
const cards = (page) =>
  page.locator('[data-testid^="v2-mini-view-card-calculator:"]');
const isFocused = (locator) =>
  locator.evaluate((el) => el === document.activeElement);
const until = async (probe) => {
  for (let i = 0; i < 30; i++) {
    if (await probe()) return true;
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
};

const openCaseForm = async (page) => {
  await page.goto(`${WEB}/cases-garage?tab=cases`, {
    waitUntil: "domcontentloaded",
  });
  // Danh sách phía sau form là dữ liệu thật: làm mờ.
  await page.addStyleTag({
    content: "main tbody td, main tfoot td { filter: blur(7px) !important; }",
  });
  await page
    .getByRole("button", { name: "Thêm phiếu dịch vụ" })
    .locator("visible=true")
    .first()
    .click();
  const price = page.getByLabel("Đơn giá 1", { exact: true });
  await price.waitFor();
  return price;
};

async function runField() {
  const page = await newPage();
  const press = (keys) => page.keyboard.press(keys);
  const price = await openCaseForm(page);
  await price.fill("1000000");
  await flow.shot(page, "A", "open", [
    [price, "Đứng ở ô Đơn giá đang có 1.000.000, bấm Alt+C"],
  ]);
  await price.focus();
  await press("Alt+c");
  await expr(page).waitFor();
  flow.check(
    "A",
    "Alt+C ở ô Đơn giá mở máy tính, nạp 1.000.000 và đưa con trỏ vào máy",
    (await expr(page).inputValue()) === "1.000.000" &&
      (await until(() => isFocused(expr(page)))) &&
      (await card(page)
        .getByText(/Đơn giá 1/)
        .count()) > 0,
    await expr(page).inputValue(),
  );

  await page.keyboard.type(" + 10%");
  const preview = await until(async () =>
    (await card(page).innerText()).includes("1.100.000"),
  );
  flow.check("A", "Gõ + 10% xem trước ra 1.100.000", preview);
  await flow.shot(page, "A", "calc", [[expr(page), "Gõ + 10%"]], {
    pad: 90,
  });
  await press("Control+Enter");
  const back = await until(() => isFocused(price));
  const inserted = await price.inputValue();
  flow.check(
    "A",
    "Ctrl+Enter chèn 1.100.000 vào ô và trả con trỏ về ô",
    back && inserted.replace(/\D/g, "") === "1100000",
    inserted,
  );
  await flow.shot(
    page,
    "A",
    "insert",
    [[price, "Ô nhận 1.100.000, con trỏ ở đây"]],
    {
      pad: 90,
    },
  );

  // Lịch sử: dòng trống + mũi tên lên
  await expr(page).focus();
  await press("ControlOrMeta+a");
  await press("Backspace");
  flow.check(
    "A",
    "Ctrl+A rồi xóa thì ô tính trống",
    (await expr(page).inputValue()) === "",
    await expr(page).inputValue(),
  );
  await press("ArrowUp");
  flow.check(
    "A",
    "Mũi tên lên gọi lại phép tính trước",
    (await expr(page).inputValue()).replace(/\s/g, "") === "1.000.000+10%",
    await expr(page).inputValue(),
  );
  for (const [input, want] of [
    ["1.000.000 - 5%", "950.000"],
    ["200 × 10%", "20"],
    ["-3^2", "-9"],
    ["(-3)^2", "9"],
  ]) {
    await expr(page).fill(input);
    await press("Enter");
    const result = card(page).getByTestId("fx570-result");
    const shown = (await result.count())
      ? await result.innerText()
      : await card(page).innerText();
    flow.check(
      "A",
      `${input} = ${want}`,
      shown
        .split("\n")
        .some((line) => line.replace(/^=\s*/, "").trim() === want),
      shown.replace(/\n/g, " | "),
    );
  }

  await flow.shot(
    page,
    "A",
    "close",
    [[expr(page), "Con trỏ trong máy tính, bấm Esc"]],
    {
      pad: 90,
    },
  );
  await price.focus();
  await press("Alt+c");
  await until(() => isFocused(expr(page)));
  await press("Escape");
  const hidden = await until(async () => (await cards(page).count()) === 0);
  flow.check(
    "A",
    "Esc chỉ thu máy tính: form còn nguyên, con trỏ về ô Đơn giá",
    hidden && (await price.isVisible()) && (await isFocused(price)),
  );
  await page.getByLabel("Biển số xe").first().focus();
  await press("Alt+c");
  await expr(page).waitFor();
  flow.check("A", "Alt+C khi đang gõ ở ô chữ bật lại máy đã thu", true);
}

async function runMany() {
  const page = await newPage();
  const press = (keys) => page.keyboard.press(keys);
  await page.goto(`${WEB}/cases-garage?tab=cases`, {
    waitUntil: "domcontentloaded",
  });
  const footer = page.getByTestId("status-bar-calculator-btn");
  await footer.waitFor();
  await page.addStyleTag({
    content: "main tbody td, main tfoot td { filter: blur(7px) !important; }",
  });
  await press("Alt+c");
  await expr(page).fill("1000 + 1");
  const plus = card(page).getByTestId("fx570-open-new-btn");
  await flow.shot(page, "B", "add", [[plus, "Bấm nút +"]], {
    pad: 90,
  });
  await plus.click();
  await expr(page, 2).fill("2000 + 2");
  const [one, two] = [
    await card(page, 1).boundingBox(),
    await card(page, 2).boundingBox(),
  ];
  flow.check(
    "B",
    "Nút + mở máy #2 bên cạnh, phép tính máy 1 còn nguyên",
    two.x >= one.x + one.width &&
      (await expr(page, 1).inputValue()) === "1.000 + 1",
  );
  await flow.shot(
    page,
    "B",
    "full",
    [
      [
        card(page, 2).getByTestId("fx570-open-new-btn"),
        "Bấm + lần nữa, hoặc Alt+Shift+C",
      ],
    ],
    { pad: 90 },
  );
  await press("Alt+Shift+c");
  await expr(page, 3).fill("3000 + 3");
  const plus3 = card(page, 3).getByTestId("fx570-open-new-btn");
  flow.check(
    "B",
    "Alt+Shift+C mở máy #3, đủ ba máy thì nút + mờ",
    (await plus3.isDisabled()) && (await cards(page).count()) === 3,
  );
  await press("Alt+Shift+c");
  flow.check(
    "B",
    "Đủ ba máy thì phím tắt không mở thêm",
    (await until(() => isFocused(expr(page, 3)))) &&
      (await cards(page).count()) === 3,
  );
  await flow.shot(page, "B", "full", [], {
    show: [card(page, 1), card(page, 2), card(page, 3)],
    maxWidth: 1440,
    caption: "Đủ ba máy, nút + mờ",
  });
  for (const slot of [1, 2, 3]) {
    await expr(page, slot).focus();
    await press("Enter");
  }
  const answers = await Promise.all(
    [1, 2, 3].map(async (s) => await card(page, s).innerText()),
  );
  flow.check(
    "B",
    "Ba máy tính riêng: 1.001, 2.002, 3.003",
    ["1.001", "2.002", "3.003"].every((v, i) => answers[i].includes(v)),
  );

  await flow.shot(page, "B", "hide", [
    [footer, "Bấm nút máy tính ở chân trang"],
  ]);
  await footer.click();
  const gone = await until(async () => (await cards(page).count()) === 0);
  await page.mouse.move(700, 300);
  await footer.hover();
  const tip = page.getByRole("tooltip").first();
  await tip.waitFor({ state: "attached" });
  const hint = await tip.innerText();
  flow.check(
    "B",
    "Nút chân trang thu cả ba; chú thích ghi số máy đang ẩn và Alt+C",
    gone && hint.includes("Bật lại 3 máy tính đang ẩn") && /Alt/.test(hint),
    hint.replace(/\s+/g, " "),
  );
  await flow.shot(page, "B", "restore", [[footer, "Bấm lại nút máy tính"]]);
  await footer.click();
  flow.check(
    "B",
    "Bấm lại thì cả ba máy hiện lại, số còn nguyên",
    (await until(async () => (await cards(page).count()) === 3)) &&
      (await expr(page, 2).inputValue()) === "2.000 + 2",
  );
  await flow.shot(page, "B", "restore", [], {
    show: [card(page, 1), card(page, 2), card(page, 3)],
    maxWidth: 1440,
    caption: "Ba máy hiện lại",
  });
  await expr(page, 3).focus();
  await press("Alt+c");
  flow.check(
    "B",
    "Alt+C trong máy #3 chỉ thu máy đó",
    (await cards(page).count()) === 2 && (await card(page, 3).count()) === 0,
  );
}

/** Phím `=` nằm trọn trong vùng nhìn của máy tính và không bị gì che. */
const equalsVisible = (page) =>
  card(page)
    .getByTestId("fx570-key-eq")
    .evaluate((key) => {
      const r = key.getBoundingClientRect();
      return [r.top + 2, r.bottom - 2].every((y) => {
        const hit = document.elementFromPoint(r.left + r.width / 2, y);
        return key.contains(hit);
      });
    });

async function runLayout() {
  const page = await newPage();
  const price = await openCaseForm(page);
  await price.fill("1000000");
  for (const [label, width, height, scale] of [
    ["1440×900", 1440, 900, "1"],
    ["1366×650", 1366, 650, "1"],
    ["1440×900, cỡ chữ lớn nhất", 1440, 900, "1.3"],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(
      (s) => document.documentElement.style.setProperty("--app-font-scale", s),
      scale,
    );
    await price.focus();
    await page.keyboard.press("Alt+c");
    await expr(page).waitFor();
    await page.waitForTimeout(400);
    flow.check(
      "A",
      `Thấy đủ hàng phím cuối khi có ô đích, màn hình ${label}`,
      await equalsVisible(page),
    );
    // Đóng hẳn để lượt sau mở lại theo cỡ màn hình mới
    await card(page).getByRole("button", { name: "Đóng Mini View" }).click();
  }
  await page.evaluate(() =>
    document.documentElement.style.setProperty("--app-font-scale", "1"),
  );
  for (const [label, width, height] of [
    ["1366×500", 1366, 500],
    ["điện thoại 390×844", 390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.keyboard.press("Alt+c");
    await expr(page).waitFor();
    await card(page).getByTestId("fx570-key-eq").scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    flow.check(
      "A",
      `Tới được hàng phím cuối (cuộn nếu thiếu chỗ), ${label}`,
      await equalsVisible(page),
    );
    await page.screenshot({ path: `${SHOTS}fx570-${width}x${height}.png` });
    await card(page).getByRole("button", { name: "Đóng Mini View" }).click();
  }
}

async function runModal() {
  const page = await newPage();
  await page.goto(`${WEB}/invoices-finance?tab=drafts`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByTestId("einvoice-draft-create").click();
  await page.getByRole("button", { name: "Nhập tay" }).click();
  const dialog = page.getByRole("dialog").last();
  const number = dialog
    .locator('div:has(> [data-testid="v2-number-calc-btn"]) input')
    .locator("visible=true")
    .last();
  await number.fill("5000");
  await page.keyboard.press("Alt+c");
  await expr(page).waitFor();
  await until(() => isFocused(expr(page)));
  await page.waitForTimeout(150);
  await page.keyboard.type(" × 2");
  await page.keyboard.press("Control+Enter");
  const back = await until(() => isFocused(number));
  const value = await number.inputValue();
  await expr(page).focus();
  await page.keyboard.press("Escape");
  flow.check(
    "A",
    "Trong hộp thoại hóa đơn nháp: Alt+C, tính, chèn được; Esc không đóng hộp thoại",
    back &&
      value.replace(/\D/g, "") === "10000" &&
      (await until(async () => (await cards(page).count()) === 0)) &&
      (await until(() => isFocused(number))),
    value,
  );
}

// Hộp thoại khóa nền nhưng không dựng lại nội dung khi máy tính mở hoặc thu (KINDU-7095).
async function runModalKeep() {
  // Cửa sổ thấp để thân hộp thoại phải cuộn.
  const page = await newPage({ width: 1440, height: 560 });
  const press = (keys) => page.keyboard.press(keys);
  await page.goto(`${WEB}/invoices-finance?tab=drafts`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByTestId("einvoice-draft-create").click();
  await page.getByRole("button", { name: "Nhập tay" }).click();
  const dialog = page.getByRole("dialog").last();
  const number = dialog
    .locator('div:has(> [data-testid="v2-number-calc-btn"]) input')
    .locator("visible=true")
    .last();
  const isLocked = () =>
    page.evaluate(() =>
      Boolean(document.querySelector("main")?.closest("[inert]")),
    );
  const inDialog = () =>
    dialog.evaluate((el) => el.contains(document.activeElement));

  await number.fill("5000");
  const scrollTop = () =>
    dialog.evaluate((el) =>
      Math.max(0, ...[...el.querySelectorAll("*")].map((n) => n.scrollTop)),
    );
  await dialog.evaluate((el) => {
    el.dataset.e2eKeep = "1";
  });
  await number.evaluate((el) => {
    el.dataset.e2eKeep = "1";
  });
  const scrolled = await scrollTop();
  const locked = await until(isLocked);

  await press("Alt+c");
  await expr(page).waitFor();
  const released = await until(async () => !(await isLocked()));
  await card(page).getByRole("button", { name: "7", exact: true }).click();
  const typed = await until(async () =>
    (await expr(page).inputValue()).includes("7"),
  );
  flow.check(
    "A",
    "Máy tính mở trên hộp thoại: bấm phím được, hộp thoại không đóng",
    released && typed && (await dialog.isVisible()),
  );
  await expr(page).focus();
  await press("Escape");
  await until(async () => (await cards(page).count()) === 0);
  const kept = await page.locator('[data-e2e-keep="1"]').count();
  flow.check(
    "A",
    "Mở rồi thu máy tính: hộp thoại giữ nguyên ô đang nhập, số và vị trí cuộn",
    kept === 2 &&
      scrolled > 0 &&
      (await scrollTop()) === scrolled &&
      (await number.inputValue()).replace(/\D/g, "") === "5000" &&
      (await until(() => isFocused(number))),
    `phần tử giữ lại ${kept}/2, cuộn ${scrolled}px`,
  );

  let inside = true;
  for (let i = 0; i < 40; i++) {
    await press("Tab");
    inside &&= await inDialog();
  }
  flow.check(
    "A",
    "Không có máy tính: nền bị khóa, bấm Tab 40 lần vẫn trong hộp thoại",
    locked && (await until(isLocked)) && inside,
  );

  const combo = dialog.getByRole("combobox").first();
  await combo.click();
  await page.getByRole("option", { name: "8%", exact: true }).click();
  flow.check(
    "A",
    "Chọn thuế suất trong hộp thoại: danh sách mở và chọn được",
    (await until(async () => (await combo.innerText()).includes("8%"))) &&
      (await dialog.isVisible()),
  );
  await page.mouse.click(20, 300);
  await page.waitForTimeout(300);
  const staysOpen = await dialog.isVisible();
  await dialog.getByRole("button", { name: "Hủy" }).click();
  await dialog.waitFor({ state: "hidden" });

  await page.getByText("Tất cả").locator("visible=true").first().click();
  await page.getByText("Tạo mới").locator("visible=true").first().click();
  const preset = page.getByRole("dialog").last();
  await until(isLocked);
  await page.mouse.click(20, 300);
  const closed = await until(
    async () => (await page.getByRole("dialog").count()) === 0,
  );
  flow.check(
    "A",
    "Bấm lớp phủ: hộp thoại thường đóng, hộp thoại hóa đơn nháp không đóng; trang dùng lại được",
    staysOpen && closed && !(await isLocked()),
    `hóa đơn nháp còn mở ${staysOpen}, hộp thoại lọc đã đóng ${closed}`,
  );
  await preset.waitFor({ state: "hidden" });
}

try {
  // Chụp ảnh đánh số chung nên hai luồng có ảnh chạy lần lượt, các luồng chỉ đo chạy song song.
  const parts = await Promise.allSettled([
    runField().then(runMany),
    runLayout(),
    runModal(),
    runModalKeep(),
  ]);
  const broken = parts.filter((p) => p.status === "rejected");
  if (broken.length)
    throw new Error(broken.map((p) => p.reason?.message).join(" | "));
  flow.check(
    "A",
    "Không có lỗi JavaScript",
    errors.length === 0,
    errors.join(" | "),
  );
} catch (error) {
  flow.check("A", "Chạy hết kịch bản", false, error?.message);
  await flow.shotError(...pages);
} finally {
  await session.browser.close();
}
process.exit(await flow.finish());
