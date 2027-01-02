// E2E trang quy trình Kế toán có lưu đồ (/workflow?group=accounting): 4 lưu đồ, ảnh lớn, mở trang đúng tab,
// Ctrl+K, link chia sẻ, thiếu quyền, điện thoại, theme Modern, nền tối, tiếng Anh.
// API giả lập trong trình duyệt: không cần tài khoản, không đụng dữ liệu. Chỉ cần web đang chạy.
// Cuối lượt dựng trang bàn giao `e2e/.artifacts/process-guide-accounting/index.html` bằng khung flow-page.
// Chạy: bun run e2e:process-guide-accounting. Muốn nhanh thì trỏ `E2E_WEB_URL` tới `vite preview`, `E2E_SHARE_URL` tới web dev.
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolveWebUrl } from "./e2e-ports.mjs";
import { createFlowPage } from "./flow-page.mjs";
import { FLOWS as HANDOVER } from "./process-guide-accounting.flows.mjs";
import { openSampleBrowser } from "./process-guide/sample-browser.mjs";

const WEB = resolveWebUrl();
const ROOT = fileURLToPath(new URL("./.artifacts/", import.meta.url));
const SHOTS = `${ROOT}process-guide-accounting.soat-tay/`;
mkdirSync(SHOTS, { recursive: true });
const PAGE = "/workflow?group=accounting";
const FLOWS = { sales: "Bán ra và thu tiền", purchase: "Mua vào và chi tiền", cash: "Sao kê và sổ quỹ", posting: "Hạch toán và báo cáo" };

const results = [];
const checker = {
  results,
  check: (name, pass, detail = "") => {
    results.push({ name, pass: !!pass });
    console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
  },
};
const handover = createFlowPage({
  root: ROOT, name: "process-guide-accounting", title: "Trang quy trình Kế toán mới", web: process.env.E2E_SHARE_URL ?? WEB, flows: HANDOVER, checker,
  dataNote: "Toàn bộ số liệu là mẫu giả lập trong trình duyệt, không đọc và không ghi dữ liệu thật.",
});
if (handover.rebuild) process.exit(await handover.finish());
const check = (name, pass, detail) => handover.check("A", name, pass, detail);
const urlOf = (page) => page.url().replace(WEB, "");
const until = (page, test) => page.waitForURL((u) => test(u.pathname + u.search), { timeout: 15_000 }).then(() => true, () => false);

async function session(options, run) {
  const { browser, context } = await openSampleBrowser(WEB, { scale: 1, ...options });
  const errors = [];
  const go = async (path = PAGE) => {
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(WEB + path, { waitUntil: "domcontentloaded" });
    return page;
  };
  const open = async (path) => {
    const page = await go(path);
    await page.getByTestId("process-guide").waitFor();
    return page;
  };
  try {
    await run({ open, go });
    check(`${options.name}: không có lỗi JavaScript`, errors.length === 0, errors[0]);
  } catch (error) {
    check(`${options.name}: chạy hết kịch bản`, false, error.message.split("\n").slice(0, 3).join(" "));
  } finally {
    await browser.close();
  }
}
const viewerOf = (page) => page.getByTestId("process-guide-viewer");
const stepButton = (page, no) => page.getByTestId("process-guide-board").getByRole("button", { name: new RegExp(`^Bước ${no}:`) });
const stripButton = (page, no) => page.getByTestId("process-guide-strip").getByRole("button", { name: new RegExp(`^Bước ${no}:`) });
const titled = (page, text) => page.getByRole("heading", { name: text }).first().waitFor().then(() => true, () => false);
/** Mở bước đầu rồi bấm phím mũi tên qua từng thao tác tới hết lưu đồ, đếm ảnh và ảnh hỏng. */
const walkImages = async (page) => {
  await stepButton(page, 1).click();
  await viewerOf(page).waitFor();
  const next = page.getByRole("button", { name: "Sau", exact: true });
  const count = { total: 0, broken: 0, clicks: 0 };
  const known = new Set();
  for (;;) {
    const seen = await viewerOf(page).evaluate(async (el) => {
      const images = [...el.querySelectorAll("img")];
      for (const img of images) img.loading = "eager";
      await Promise.all(images.map((img) => img.decode().catch(() => {})));
      return images.map((i) => [i.src, i.naturalWidth]);
    });
    for (const [src, width] of seen) {
      if (!width) count.broken++;
      known.add(src);
    }
    if (await next.isDisabled()) break;
    count.clicks++;
    await page.keyboard.press("ArrowRight");
  }
  await page.keyboard.press("Escape");
  await viewerOf(page).waitFor({ state: "detached" });
  return { ...count, total: known.size };
};
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

const desktop = session({ name: "Máy tính" }, async ({ open, go }) => {
  await Promise.all([
    (async () => {
      const page = await open();
      check("Mở trang thấy lưu đồ Bán ra và thu tiền, không còn sơ đồ cũ", (await page.getByTestId("process-guide").getAttribute("data-flow")) === "sales" && !(await page.getByTestId("process-canvas").count()));
      check("Trang chỉ có tab và lưu đồ, không còn ô chọn việc và phần hướng dẫn bên dưới", !(await page.getByTestId("process-guide").getByRole("combobox").count()) && !(await page.getByText("Trường hợp hay gặp").count()));
      await page.getByText(FLOWS.posting, { exact: true }).first().click();
      check("Lưu đồ đang xem nằm trên URL", await until(page, (u) => u.includes("flow=posting")), urlOf(page));
    })(),
    ...Object.entries(FLOWS).map(async ([id, name]) => {
      const page = await open();
      await page.getByText(name, { exact: true }).first().click();
      const shown = await page.locator(`[data-testid="process-guide"][data-flow="${id}"]`).waitFor().then(() => true, () => false);
      await page.screenshot({ path: `${SHOTS}${id}.png` });
      const images = await walkImages(page);
      check(`Lưu đồ ${name}: mở được, mọi ảnh tải được, không tràn ngang`, shown && images.total > 0 && images.broken === 0 && (await overflow(page)) <= 0, `${images.total} ảnh, ${images.clicks} lần bấm mũi tên`);
    }),
    (async () => {
      const page = await open();
      const board = page.getByTestId("process-guide-board");
      await board.getByRole("button", { name: /^Bước 5/ }).click();
      const viewer = page.getByTestId("process-guide-viewer");
      await viewer.waitFor();
      await viewer.locator("img").first().evaluate((img) => img.decode());
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${SHOTS}anh-lon.png` });
      check("Bấm ô trên sơ đồ mở đúng bước, có ví dụ và trường hợp hay gặp", (await page.getByText("Bước 5: Ghép tiền với hóa đơn").first().isVisible()) && (await viewer.getByText("Ví dụ (số liệu mẫu)").isVisible()) && (await viewer.getByText("Trường hợp hay gặp").count()) === 1);
      const marked = () => viewer.locator('[data-testid="process-guide-mark"][aria-current="true"]').innerText();
      await viewer.getByRole("button", { name: /Phân bổ tự động/ }).click();
      const third = await marked();
      await viewer.locator("img").first().evaluate((img) => img.decode());
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${SHOTS}thao-tac.png` });
      check("Bấm một thao tác thì ảnh chỉ đúng chỗ đó", third === "3", `ảnh chỉ số ${third}`);
      await page.keyboard.press("ArrowLeft");
      check("Mũi tên lùi về thao tác trước", (await marked()) === "2");
      await page.getByRole("button", { name: "Sau", exact: true }).click();
      for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
      const next = await titled(page, "Bước 6: Trừ công nợ");
      await page.keyboard.press("ArrowLeft");
      check("Hết thao tác thì mũi tên sang bước kế, lùi lại về thao tác cuối", next && (await titled(page, "Bước 5: Ghép tiền với hóa đơn")) && (await page.getByText("Thao tác 5/5").isVisible()), await page.getByText(/^Thao tác/).innerText());
      await stripButton(page, 2).click();
      check("Bấm bước trên dải đầu khung thì nhảy tới bước đó", await titled(page, "Bước 2: Ghi nợ khách hàng"), urlOf(page));
      await page.keyboard.press("Escape");
      check("Esc đóng ảnh lớn", await viewer.waitFor({ state: "detached" }).then(() => true, () => false));
    })(),
    (async () => {
      const page = await open();
      await stepButton(page, 7).click();
      await viewerOf(page).getByRole("button", { name: /^Mở/ }).click();
      check("Nút Mở trang ở bước Theo dõi công nợ mở Công nợ, tab Khách hàng", await until(page, (u) => u === "/invoice-debts?tab=customers"), urlOf(page));
    })(),
    (async () => {
      const page = await open(`${PAGE}&flow=posting&step=approve`);
      check("Link chia sẻ mở thẳng bước", await page.getByText("Bước 5: Duyệt bút toán").first().waitFor().then(() => true, () => false));
    })(),
    (async () => {
      const page = await open(`${PAGE}&intent=accrual`);
      check("Việc chưa hỗ trợ vẫn hiện cách làm tạm", await page.getByTestId("process-intent-detail").getByText("Phần chưa làm được").waitFor().then(() => true, () => false));
    })(),
    (async () => {
      const page = await go("/journal-entries-finance");
      await page.getByText("125-C27TAA").first().waitFor();
      await page.keyboard.press("Control+k");
      await page.keyboard.type("gạch nợ");
      await page.getByText("Ghép tiền đã thu, đã chi với hóa đơn").first().click();
      const flow = page.locator('[data-testid="process-guide"][data-flow="sales"]');
      await flow.waitFor();
      check("Ctrl+K gõ “gạch nợ” mở đúng bước Ghép tiền với hóa đơn", await page.getByText("Bước 5: Ghép tiền với hóa đơn").first().waitFor().then(() => true, () => false), urlOf(page));
    })(),
    (async () => {
      const page = await open();
      await page.getByRole("button", { name: "Chuyển giao diện Sáng/Tối" }).first().click();
      await page.getByText("Dark Shell").last().click();
      await page.keyboard.press("Escape");
      // Màu chuyển dần: chờ ô sơ đồ tối hẳn và chữ sáng hẳn rồi mới chụp
      const readable = await page.waitForFunction(() => {
        const board = document.querySelector('[data-testid="process-guide-board"]');
        const light = (color) => {
          const canvas = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d");
          canvas.fillStyle = color;
          canvas.fillRect(0, 0, 1, 1);
          return canvas.getImageData(0, 0, 1, 1).data.slice(0, 3).reduce((a, b) => a + b) / 765;
        };
        const button = board.querySelector("button");
        return light(getComputedStyle(button).backgroundColor) < 0.25 && light(getComputedStyle(button.querySelector("span")).color) > 0.7;
      }).then(() => true, () => false);
      await page.screenshot({ path: `${SHOTS}nen-toi.png` });
      check("Nền tối: ô tối, chữ sáng, đọc được", readable);
    })(),
    (async () => {
      const page = await open(`${PAGE}&flow=posting`);
      await page.getByRole("button", { name: "Đổi ngôn ngữ VI/EN" }).first().click();
      await page.getByText("English").last().click();
      const english = await page.getByText("Posting and reports").first().waitFor().then(() => true, () => false);
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${SHOTS}tieng-anh.png` });
      await page.keyboard.press("Escape");
      await page.getByTestId("process-guide-board").getByRole("button", { name: /^Step 5:/ }).click();
      const text = await viewerOf(page).innerText();
      check("Tiếng Anh: lưu đồ, thao tác và tên nút đều đổi theo", english && text.includes("Click “Approve”") && !/Bấm|v2\./.test(text));
    })(),
    (async () => {
      const page = await open();
      await page.getByRole("button", { name: "Chuyển giao diện Sáng/Tối" }).first().click();
      await page.getByText("Light Modern").last().click();
      await page.keyboard.press("Escape");
      const bar = page.getByTestId("v2-top-nav-bar");
      await bar.waitFor();
      await stepButton(page, 3).click();
      await viewerOf(page).waitFor();
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${SHOTS}modern.png` });
      const [menu, box] = [await bar.boundingBox(), await page.getByRole("dialog").last().boundingBox()];
      check("Theme Modern: khung hướng dẫn nằm trọn dưới menu, trong màn hình", box.y >= menu.y + menu.height && box.y + box.height <= 820, `menu tới ${menu.y + menu.height}px, khung ${Math.round(box.y)}–${Math.round(box.y + box.height)}px`);
    })(),
    (async () => {
      const page = await go("/workflow?group=garage");
      check("Garage vẫn dùng sơ đồ cũ", await page.getByTestId("process-canvas").waitFor().then(() => true, () => false));
    })(),
  ]);
});

const staff = session(
  { name: "Kế toán không có quyền duyệt", permissions: ["read", "create", "update", "delete"].map((action) => ({ resource: "journal_entries", action })) },
  async ({ open }) => {
    const page = await open(`${PAGE}&flow=posting`);
    await stepButton(page, 5).click();
    const openButton = viewerOf(page).getByRole("button", { name: /^Mở/ });
    check("Bước Duyệt bị khóa kèm lý do, hướng dẫn vẫn đọc được", (await openButton.isDisabled()) && (await viewerOf(page).getByText("Bấm “Duyệt”", { exact: true }).isVisible()));
    await stripButton(page, 3).click();
    check("Bước Kiểm tra vẫn mở được", await openButton.isEnabled());
  },
);

const phone = session({ name: "Điện thoại", viewport: { width: 390, height: 844 }, touch: true }, async ({ open }) => {
  const page = await open();
  const list = page.getByTestId("process-guide-list").getByRole("button");
  check("Điện thoại: các bước xếp dọc thành danh sách, không tràn ngang", !(await page.getByTestId("process-guide-board").count()) && (await list.count()) === 8 && (await overflow(page)) <= 0);
  await page.screenshot({ path: `${SHOTS}dien-thoai.png` });
  const row = await list.first().boundingBox();
  check("Điện thoại: mỗi bước cao ít nhất 44px", row.height >= 44, `${row.height}px`);
  await list.nth(4).tap();
  await viewerOf(page).waitFor();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${SHOTS}dien-thoai-anh-lon.png` });
  check("Điện thoại: chạm một bước mở hướng dẫn", await viewerOf(page).getByText("Trường hợp hay gặp").count());
});

// Ảnh cho trang bàn giao: nét gấp đôi, đi đúng bốn việc của người dùng
const guide = session({ name: "Trang bàn giao", scale: 2 }, async ({ open }) => {
  const page = await open();
  const board = page.getByTestId("process-guide-board");
  await handover.shot(page, "A", "pick", [[page.getByText(FLOWS.sales, { exact: true }).first(), "Chọn lưu đồ cần xem"]], { show: [board], maxWidth: 1366 });
  const box = board.getByRole("button", { name: /^Bước 5/ });
  await handover.shot(page, "A", "zoom", [[box, "Bấm một ô trên sơ đồ"]], { show: [board], maxWidth: 1366 });
  await box.click();
  await page.getByTestId("process-guide-viewer").waitFor();
  await handover.shot(page, "A", "read", [
    [page.getByText("Mở tab “Sao kê ngân hàng”").last(), "Làm theo số, số trên ảnh khớp số ở cột bên phải"],
    [page.getByRole("button", { name: "Sau", exact: true }), "Bấm Sau để sang thao tác kế tiếp, hết thì sang bước sau"],
  ], { maxWidth: 1366 });
  const openButton = viewerOf(page).getByRole("button", { name: /^Mở/ });
  await handover.shot(page, "A", "open", [[openButton, "Bấm Mở trang để làm ngay"]], { show: [viewerOf(page).getByText("Trường hợp hay gặp")], maxWidth: 1366 });
  await openButton.click();
  check("Đi hết bốn việc trên trang bàn giao", await until(page, (u) => u.startsWith("/cashflow-management")), urlOf(page));
});

await Promise.all([desktop, staff, phone, guide]);
process.exit(await handover.finish());
