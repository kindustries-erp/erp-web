// Chụp lại ảnh hướng dẫn quy trình và cập nhật chữ nút: `bun run e2e:process-guide-shots`.
// Tự build và mở bản web trong thư mục tạm; có `E2E_WEB_URL` thì dùng bản đang chạy. Không gọi API thật.
// Bước không đi lại được thì giữ ảnh cũ, ghi lý do vào `outdated` để trang hiện "Đang cập nhật".
// Tùy chọn: `--only=sales/get,cash` chỉ chụp một phần.
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { captureStep } from "../.agents/skills/process-flowchart/scripts/capture.mjs";
import { SCENES } from "./process-guide/accounting.scenes.mjs";
import { openSampleBrowser } from "./process-guide/sample-browser.mjs";

const ROOT = resolve(import.meta.dirname, "..");
const GROUP = "accounting";
const MANIFEST = join(ROOT, `src/v2/modules/home/data/guides/${GROUP}/guide.generated.json`);
const IMAGES = join(ROOT, `public/guides/${GROUP}`);
const PORT = Number(process.env.E2E_GUIDE_PORT ?? 4199);
const PARALLEL = 4;
const IMAGE_WIDTH = 1600;
const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7).split(",");

const temp = mkdtempSync(join(tmpdir(), "process-guide-"));
const run = (cmd, args) => execFileSync(cmd, args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "pipe"] });

async function serve() {
  if (process.env.E2E_WEB_URL) return { web: process.env.E2E_WEB_URL, stop: () => {} };
  const dist = process.env.E2E_GUIDE_DIST ?? join(temp, "dist");
  if (!existsSync(dist)) run("bunx", ["vite", "build", "--outDir", dist, "--emptyOutDir"]);
  const server = spawn(join(ROOT, "node_modules/.bin/vite"), ["preview", "--outDir", dist, "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"], { cwd: ROOT, stdio: "ignore" });
  const web = `http://127.0.0.1:${PORT}`;
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw new Error(`Không mở được cổng ${PORT}, có thể đang có chương trình khác dùng.`);
    if (await fetch(web).then((r) => r.ok, () => false)) return { web, stop: () => server.kill() };
    await new Promise((r) => setTimeout(r, 250));
  }
  server.kill();
  throw new Error("Bản web không lên sau 15 giây.");
}

/**
 * Chữ ký màn hình: chữ, vị trí, màu, biểu tượng của mọi phần tử đang hiện. Cùng chữ ký thì giữ ảnh cũ, vì
 * trình duyệt tô cùng một màn hình cũng lệch vài điểm ảnh giữa các lần chụp và CI sẽ mở PR thừa.
 */
async function signatureOf(page) {
  const parts = await page.evaluate(() =>
    [...document.body.querySelectorAll("*")].flatMap((el) => {
      const box = el.getBoundingClientRect();
      const css = getComputedStyle(el);
      if (!box.width || !box.height || css.visibility === "hidden" || box.bottom < 0 || box.top > innerHeight) return [];
      const text = [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.data).join("");
      const look = [css.color, css.backgroundColor, css.borderColor, css.opacity, css.fontSize, css.fontWeight, css.borderRadius, css.boxShadow];
      const shape = el instanceof SVGElement ? (el.getAttribute("d") ?? el.getAttribute("points") ?? "") : "";
      return [[el.tagName, ...[box.x, box.y, box.width, box.height].map(Math.round), text, el.value ?? "", shape, ...look].join("|")];
    }),
  );
  return createHash("sha256").update(parts.join("\n")).digest("hex").slice(0, 12);
}

/** PNG → webp, tên file theo nội dung để ảnh giống nhau dùng chung một file. */
function toWebp(png) {
  const out = `${png}.webp`;
  run("ffmpeg", ["-y", "-loglevel", "error", "-i", png, "-vf", `scale=${IMAGE_WIDTH}:-1`, "-c:v", "libwebp", "-quality", "72", "-preset", "text", "-threads", "1", out]);
  const bytes = readFileSync(out);
  const file = `${createHash("sha256").update(bytes).digest("hex").slice(0, 12)}.webp`;
  writeFileSync(join(IMAGES, file), bytes);
  return file;
}

const data = JSON.parse(run("bun", ["e2e/process-guide/guide-data.mjs", GROUP]));
const old = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : { labels: {}, shots: {}, outdated: {} };
const next = { labels: { ...data.labels }, shots: {}, outdated: {} };
for (const key of data.missing) if (old.labels[key]) next.labels[key] = old.labels[key];
mkdirSync(IMAGES, { recursive: true });

const steps = data.flows.flatMap((flow) => Object.entries(flow.steps).map(([id, step]) => ({ key: `${flow.id}/${id}`, step })));
const wanted = ({ key }) => !only || only.some((o) => key === o || key.startsWith(`${o}/`));
const keep = ({ key, step }) => {
  for (const { id } of step.shots) if (old.shots[`${key}/${id}`]) next.shots[`${key}/${id}`] = old.shots[`${key}/${id}`];
};
for (const item of steps.filter((s) => !wanted(s))) {
  keep(item);
  if (old.outdated[item.key]) next.outdated[item.key] = old.outdated[item.key];
}

const { web, stop } = await serve();
let sample;
try {
  sample = await openSampleBrowser(web);
  const capture = async ({ key, step }) => {
    const gone = Object.values(step.labels).filter((k) => data.missing.includes(k));
    if (gone.length) throw new Error(`Không còn nút có khóa ${gone.join(", ")}`);
    if (!SCENES[key]) throw new Error("Chưa có kịch bản chụp");
    const page = await sample.openFresh();
    const taken = {};
    try {
      await SCENES[key]({
        page,
        l: Object.fromEntries(Object.entries(step.labels).map(([name, k]) => [name, data.labels[k].vi])),
        open: async (path, ready) => {
          await page.goto(web + path, { waitUntil: "domcontentloaded" });
          if (ready) await page.locator("tbody tr:visible").filter({ hasText: ready }).first().waitFor();
        },
        shot: async (id, targets, options) => {
          const declared = step.shots.find((s) => s.id === id);
          if (declared?.marks.length !== targets.length) throw new Error(`Ảnh ${id}: số chỗ bấm không khớp khai báo`);
          const png = join(temp, `${key.replace("/", "-")}-${id}.png`);
          for (const t of targets) await t?.waitFor();
          await captureStep(page, png, targets, { maxWidth: 1366, ...options });
          const { width, height, crop, marks } = JSON.parse(readFileSync(`${png}.json`, "utf8"));
          taken[`${key}/${id}`] = { png, width, height, crop, marks, look: await signatureOf(page) };
        },
      });
      for (const { id } of step.shots) if (!taken[`${key}/${id}`]) throw new Error(`Kịch bản không chụp ảnh ${id}`);
    } catch (error) {
      await page.screenshot({ path: join(temp, `LOI-${key.replace("/", "-")}.png`) }).catch(() => {});
      throw error;
    } finally {
      await page.context().close();
    }
    for (const [id, { png, ...meta }] of Object.entries(taken)) {
      const before = old.shots[id];
      const same = before?.look === meta.look && existsSync(join(IMAGES, before.file));
      next.shots[id] = { file: same ? before.file : toWebp(png), ...meta };
    }
  };

  const queue = steps.filter(wanted);
  await Promise.all(Array.from({ length: PARALLEL }, async () => {
    for (let item = queue.shift(); item; item = queue.shift()) {
      try {
        await capture(item);
        console.log(`PASS ${item.key}`);
      } catch (error) {
        const reason = error.message.split("\n")[0];
        keep(item);
        next.outdated[item.key] = reason;
        console.log(`FAIL ${item.key}: ${error.message.split("\n").slice(0, 4).join(" ")}`);
      }
    }
  }));
  if (sample.missing.size) console.log("API chưa có dữ liệu mẫu:", [...sample.missing].join(", "));
} finally {
  await sample?.browser.close();
  stop();
}

const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
writeFileSync(MANIFEST, `${JSON.stringify({ labels: sorted(next.labels), shots: sorted(next.shots), outdated: sorted(next.outdated) }, null, 2)}\n`);
run("bunx", ["prettier", "--write", MANIFEST]);
const used = new Set(Object.values(next.shots).map((s) => s.file));
for (const file of readdirSync(IMAGES)) if (file.endsWith(".webp") && !used.has(file)) rmSync(join(IMAGES, file));
const failed = Object.keys(next.outdated).length;
if (failed || process.env.E2E_KEEP) console.log(`Ảnh gốc để soát: ${temp}`);
else rmSync(temp, { recursive: true });
console.log(`${used.size} ảnh, ${failed} bước cần cập nhật`);
process.exitCode = failed ? 1 : 0;
