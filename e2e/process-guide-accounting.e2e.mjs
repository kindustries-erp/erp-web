// E2E trang quy trình Kế toán có lưu đồ (/workflow?group=accounting): 4 lưu đồ, ảnh lớn, mở trang đúng tab,
// "Tôi muốn…", Ctrl+K, link chia sẻ, thiếu quyền, điện thoại, nền tối, tiếng Anh.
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
const loadImages = (page) =>
  page.evaluate(async () => {
    const images = [...document.querySelectorAll('[data-testid="process-guide"] article img')];
    for (const img of images) img.loading = "eager";
    await Promise.all(images.map((img) => img.decode().catch(() => {})));
    return { total: images.length, broken: images.filter((i) => !i.naturalWidth).length };
  });
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

const desktop = session({ name: "Máy tính" }, async ({ open, go }) => {
  await Promise.all([
    (async () => {
      const page = await open();
      check("Mở trang thấy lưu đồ Bán ra và thu tiền, không còn sơ đồ cũ", (await page.getByTestId("process-guide").getAttribute("data-flow")) === "sales" && !(await page.getByTestId("process-canvas").count()));
      for (const [id, name] of Object.entries(FLOWS)) {
        await page.getByText(name, { exact: true }).first().click();
        const shown = await page.locator(`[data-testid="process-guide"][data-flow="${id}"]`).waitFor().then(() => true, () => false);
        const images = await loadImages(page);
        check(`Lưu đồ ${name}: mở được, mọi ảnh tải được, không tràn ngang`, shown && images.total > 0 && images.broken === 0 && (await overflow(page)) <= 0, `${images.total} ảnh`);
        await page.screenshot({ path: `${SHOTS}${id}.png` });
      }
      check("Lưu đồ đang xem nằm trên URL", urlOf(page).endsWith("flow=posting"), urlOf(page));
    })(),
    (async () => {
      const page = await open();
      const board = page.getByTestId("process-guide-board");
      await board.getByRole("button", { name: /^Bước 5/ }).click();
      const viewer = page.getByTestId("process-guide-viewer");
      await viewer.waitFor();
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${SHOTS}anh-lon.png` });
      check("Bấm ô trên sơ đồ mở ảnh lớn đúng bước", await page.getByText("Bước 5: Ghép tiền với hóa đơn").first().isVisible());
      await page.keyboard.press("ArrowRight");
      const next = await page.getByText("Bước 6: Trừ công nợ").first().waitFor().then(() => true, () => false);
      await page.keyboard.press("ArrowLeft");
      await page.keyboard.press("ArrowLeft");
      const back = await page.getByText("Bước 4: Nhập sao kê").first().waitFor().then(() => true, () => false);
      check("Phím mũi tên chuyển bước", next && back);
      await page.keyboard.press("Escape");
      check("Esc đóng ảnh lớn", await viewer.waitFor({ state: "detached" }).then(() => true, () => false));
    })(),
    (async () => {
      const page = await open();
      await page.getByTestId("process-guide-step-debts").getByRole("button", { name: /^Mở/ }).click();
      check("Nút Mở trang ở bước Theo dõi công nợ mở Công nợ, tab Khách hàng", await until(page, (u) => u === "/invoice-debts?tab=customers"), urlOf(page));
    })(),
    (async () => {
      const page = await open(`${PAGE}&flow=posting&step=approve`);
      const card = page.getByTestId("process-guide-step-approve");
      await page.waitForTimeout(900);
      const box = await card.boundingBox();
      check("Link chia sẻ mở đúng lưu đồ và kéo tới đúng bước", box && box.y >= 0 && box.y < 768, `y=${Math.round(box?.y ?? -1)}`);
    })(),
    (async () => {
      const page = await open();
      await page.getByRole("combobox", { name: "Tôi muốn…" }).click();
      await page.getByPlaceholder("Tìm việc muốn làm…").fill("trich truoc");
      await page.getByText("Trích trước doanh thu, chi phí", { exact: true }).last().click();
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
      check("Ctrl+K gõ “gạch nợ” mở đúng bước Ghép tiền với hóa đơn", await page.getByTestId("process-guide-board").getByRole("button", { name: /^Bước 5/, pressed: true }).count(), urlOf(page));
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
      const text = await page.getByTestId("process-guide").innerText();
      check("Tiếng Anh: lưu đồ, thao tác và tên nút đều đổi theo", english && text.includes("Click “Approve”") && !/Bấm|v2\./.test(text));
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
    const button = (step) => page.getByTestId(`process-guide-step-${step}`).getByRole("button", { name: /^Mở/ });
    check("Bước Duyệt bị khóa kèm lý do, hướng dẫn vẫn đọc được", (await button("approve").isDisabled()) && (await page.getByTestId("process-guide-step-approve").getByText("Bấm “Duyệt”", { exact: true }).isVisible()));
    check("Bước Kiểm tra vẫn mở được", await button("check").isEnabled());
  },
);

const phone = session({ name: "Điện thoại", viewport: { width: 390, height: 844 }, touch: true }, async ({ open }) => {
  const page = await open();
  check("Điện thoại: bỏ sơ đồ, hiện thẻ từng bước, không tràn ngang", !(await page.getByTestId("process-guide-board").count()) && (await page.getByTestId(/^process-guide-step-/).count()) === 5 && (await overflow(page)) <= 0);
  await page.screenshot({ path: `${SHOTS}dien-thoai.png` });
  const card = page.getByTestId("process-guide-step-get");
  await card.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${SHOTS}dien-thoai-the.png` });
  const small = await card.getByRole("button", { name: /^Mở/ }).boundingBox();
  check("Điện thoại: nút cao ít nhất 44px", small.height >= 44, `${small.height}px`);
  await card.getByRole("button", { name: /ảnh lớn/ }).first().tap();
  await page.getByTestId("process-guide-viewer").waitFor();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${SHOTS}dien-thoai-anh-lon.png` });
  check("Điện thoại: bấm ảnh mở ảnh lớn", true);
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
    [page.getByRole("button", { name: "Sau", exact: true }), "Bấm Sau để sang bước kế tiếp"],
  ], { maxWidth: 1366 });
  await page.keyboard.press("Escape");
  const card = page.getByTestId("process-guide-step-debts");
  const openButton = card.getByRole("button", { name: /^Mở/ });
  await handover.shot(page, "A", "open", [[openButton, "Bấm Mở trang để làm ngay"]], { show: [card], maxWidth: 1366 });
  await openButton.click();
  check("Đi hết bốn việc trên trang bàn giao", await until(page, (u) => u.startsWith("/invoice-debts")), urlOf(page));
});

await Promise.all([desktop, staff, phone, guide]);
process.exit(await handover.finish());
