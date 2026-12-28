// Chụp một bước cho lưu đồ: ảnh màn hình và `<ảnh>.json` ghi chỗ đánh số, vùng cắt. Dùng trong kịch bản Playwright.
//   import { captureStep, newSharpPage } from "../.agents/skills/process-flowchart/scripts/capture.mjs";
//   await captureStep(page, "02-chon-hoa-don.png", [nutChon, null, nutKhop], { show: [bang] });
// `targets`: chỗ bấm theo đúng thứ tự thao tác, null cho thao tác không có chỗ bấm (vd "chờ tải xong").
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const pick = (loc) => loc.locator("visible=true").first();

/**
 * `show`: phần cần thấy thêm trong vùng cắt. `hover`: rê chuột vào đây trước khi chụp (nút chỉ hiện khi rê). `keepToast`: giữ thông báo nổi. `pad`: lề quanh vùng cắt (px).
 * Báo lỗi khi chỗ bấm không hiện, hoặc vùng cắt quá rộng để đọc được trong ô: khi đó tách thành hai ảnh.
 */
export async function captureStep(page, path, targets, { show = [], hover = null, keepToast = false, pad = 26, minWidth = 460, maxWidth = 860 } = {}) {
  await page.mouse.move(2, 2);
  const main = targets.filter(Boolean)[0];
  if (main) await pick(main).scrollIntoViewIfNeeded();
  if (hover) await pick(hover).hover();
  await page.waitForTimeout(600);
  await page.evaluate((keep) => {
    const hide = (el) => el && (el.style.visibility = "hidden");
    document.querySelectorAll("[role='tooltip']").forEach((t) => hide(t.closest("[data-radix-popper-content-wrapper]")));
    if (!keep) document.querySelectorAll("[data-sonner-toaster]").forEach(hide);
  }, keepToast);
  const { width, height } = page.viewportSize();
  const boxOf = async (loc, name) => {
    const b = await pick(loc).boundingBox();
    if (!b) throw new Error(`${path}: không thấy ${name} trên màn hình`);
    const x = Math.max(0, b.x), y = Math.max(0, b.y);
    const box = [x, y, Math.min(width, b.x + b.width) - x, Math.min(height, b.y + b.height) - y].map((v) => Math.round(v));
    if (box[2] <= 0 || box[3] <= 0) throw new Error(`${path}: ${name} nằm ngoài khung nhìn`);
    return box;
  };
  // Nút ẩn trùng tên (menu hàng, bản sao cho điện thoại) vẫn có khung: phải là phần tử người dùng thấy được
  const reachable = (loc) => pick(loc).evaluate((node) => {
    for (let e = node; e; e = e.parentElement) if (Number(getComputedStyle(e).opacity) < 0.1) return false;
    const r = node.getBoundingClientRect(), top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return !top || node.contains(top) || top.contains(node);
  });
  const marks = [], seen = [];
  for (const [i, t] of targets.entries()) if (t && (await pick(t).count()) && !(await reachable(t))) throw new Error(`${path}: chỗ bấm số ${i + 1} đang ẩn hoặc bị che. Chọn đúng nút người dùng thấy.`);
  for (const [i, t] of targets.entries()) marks.push(t ? await boxOf(t, `chỗ bấm số ${i + 1}`) : null);
  for (const [i, t] of show.entries()) seen.push(await boxOf(t, `phần cần thấy ${i + 1}`));
  const all = [...marks.filter(Boolean), ...seen];
  if (!all.length) all.push([0, 0, width, height]);
  let x0 = Math.min(...all.map((b) => b[0])) - pad, y0 = Math.min(...all.map((b) => b[1])) - pad;
  let x1 = Math.max(...all.map((b) => b[0] + b[2])) + pad, y1 = Math.max(...all.map((b) => b[1] + b[3])) + pad;
  const grow = (a, b, min, max) => {
    if (b - a < min) { const c = (a + b) / 2; a = c - min / 2; b = c + min / 2; }
    if (a < 0) { b -= a; a = 0; }
    if (b > max) { a -= b - max; b = max; }
    return [Math.max(0, a), Math.min(max, b)];
  };
  [x0, x1] = grow(x0, x1, minWidth, width);
  [y0, y1] = grow(y0, y1, (x1 - x0) * 0.3, height);
  if (y1 - y0 > (x1 - x0) * 0.58) [x0, x1] = grow(x0, x1, (y1 - y0) / 0.58, width);
  if (x1 - x0 > maxWidth) console.warn(`LƯU Ý ${path}: vùng cắt rộng ${Math.round(x1 - x0)}px, chữ trong ô sẽ nhỏ. Tách thành hai ảnh hoặc bớt "show".`);
  mkdirSync(dirname(path), { recursive: true });
  await page.screenshot({ path });
  writeFileSync(`${path}.json`, JSON.stringify({ width, height, marks, crop: [x0, y0, x1 - x0, y1 - y0].map(Math.round) }));
}

/** Trang chụp nét gấp đôi, dùng lại phiên đăng nhập của `page`. */
export async function newSharpPage(browser, page, viewport = { width: 1440, height: 860 }) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 2, storageState: await page.context().storageState() });
  return context.newPage();
}
