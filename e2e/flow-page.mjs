// Khung cho E2E trả về trang HTML dạng lưu đồ: vừa kiểm vừa chụp và đánh số từng thao tác, cuối lượt tự
// dựng `index.html`, tự soát và in link (host = ERP_LINK_HOST hoặc IP Tailscale). Cách dùng: `.agents/skills/e2e-flow-page/SKILL.md`.
// Phần dựng và soát trang nằm ở `.agents/skills/process-flowchart/scripts`; đổi giao diện thì sửa ở đó.
import { execFileSync, spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  captureStep,
  newSharpPage,
} from "../.agents/skills/process-flowchart/scripts/capture.mjs";

const SCRIPTS = fileURLToPath(
  new URL("../.agents/skills/process-flowchart/scripts", import.meta.url),
);
export { newSharpPage };

/** Chỉ các file do khung này sinh ra; ghi chú và file khác trong thư mục được giữ lại. */
const OWN_FILE =
  /^(\d{2,3}-.*\.png(\.json)?|index\.html|loi-\d+\.png|run\.json|spec-[^/]*\.json)$/;
const ownFiles = (dir) =>
  existsSync(dir) ? readdirSync(dir).filter((f) => OWN_FILE.test(f)) : [];
const clearOwn = (dir) => ownFiles(dir).forEach((f) => rmSync(`${dir}${f}`));

/** Bỏ mã kiểm tra ở đầu ("A1 ", "C1b "), mã đó chỉ dùng để tra log. */
const forReader = (name) => {
  const text = name.replace(/^[A-Z]{1,2}\d+(\.\d+)?[a-z]?\s+/, "");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const runScript = (name, args) => {
  const r = spawnSync(process.execPath, [join(SCRIPTS, name), ...args], {
    encoding: "utf8",
  });
  process.stdout.write(r.stdout ?? "");
  process.stderr.write(r.stderr ?? "");
  return r.status === 0;
};

const tailscaleIp = () => {
  try {
    return execFileSync("tailscale", ["ip", "-4"], { encoding: "utf8" })
      .trim()
      .split("\n")[0];
  } catch {
    return null;
  }
};

/** Link gửi người dùng; kiểm bằng tên trang vì sai đường dẫn web dev vẫn trả trang chủ với mã 200. */
async function shareLink(web, name, title) {
  // Host theo máy: ERP_LINK_HOST (đặt ngoài repo, vd 127.0.0.1), chưa đặt thì IP Tailscale.
  const ip = process.env.ERP_LINK_HOST?.trim() || tailscaleIp();
  if (!ip)
    return {
      error: "không lấy được host: đặt ERP_LINK_HOST hoặc bật Tailscale",
    };
  const url = `http://${ip}:${new URL(web).port}/e2e/.artifacts/${name}/index.html`;
  const html = await fetch(url)
    .then((r) => r.text())
    .catch(() => "");
  return html.includes(`<title>${title}</title>`)
    ? { url }
    : { url, error: "link chưa trả đúng trang, kiểm tra web dev và VITE_HOST" };
}

/**
 * `flows`: { A: spec } theo thứ tự tab. `spec` là spec của skill process-flowchart (title, lead, lanes,
 * phases, nodes, edges, tables, lists), KHÔNG ghi `shots` và `checks`: hai phần này lấy từ lần chạy.
 *
 * Ảnh ghi vào `<root><name>.dang-chay/`. Mọi kiểm tra đạt và trang qua script soát thì mới thay trang ở
 * `<root><name>/`; ngược lại để ở `<root><name>.loi/` và trang cũ còn nguyên.
 *
 * `dataNote`: câu nói về dữ liệu ở phần kết quả; kịch bản chỉ đọc thì truyền câu riêng.
 *
 * `E2E_FLOW_REBUILD=1`: dựng lại từ ảnh và kết quả của lần chạy đạt gần nhất, dùng khi chỉ sửa lời.
 */
export function createFlowPage({
  root,
  name,
  title,
  web,
  flows,
  checker,
  dataNote = "Dữ liệu thử do kịch bản tạo và tự dọn.",
}) {
  const target = `${root}${name}/`;
  const work = `${root}${name}.dang-chay/`;
  const failed = `${root}${name}.loi/`;
  const rebuild = process.env.E2E_FLOW_REBUILD === "1";
  clearOwn(work);
  mkdirSync(work, { recursive: true });

  let run = { ranAt: new Date().toISOString(), shots: [], checks: [] };
  if (rebuild) {
    if (!existsSync(`${target}run.json`))
      throw new Error(`Chưa có lần chạy đạt nào ở ${target} để dựng lại.`);
    for (const f of ownFiles(target)) cpSync(`${target}${f}`, `${work}${f}`);
    run = JSON.parse(readFileSync(`${work}run.json`, "utf8"));
  }

  const specOf = (flow) => {
    if (!flows[flow]) throw new Error(`Chưa khai báo lưu đồ ${flow}`);
    return flows[flow];
  };

  /** Ghi một kiểm tra, hiện ở phần "Kết quả kiểm tra" của lưu đồ `flow`. */
  const check = (flow, label, ok, detail) => {
    specOf(flow);
    run.checks.push({ flow, name: label, ok: Boolean(ok) });
    checker.check(label, ok, detail);
  };

  /**
   * Chụp ảnh cho ô `node`, gọi ngay TRƯỚC khi thao tác. `actions`: [[locator, "Bấm Lưu"], ...] theo đúng thứ
   * tự làm, locator null cho thao tác không có chỗ bấm; [] cho ảnh chỉ để xem kết quả.
   * `options`: caption và các tùy chọn của captureStep (show, hover, keepToast, pad, minWidth, maxWidth).
   */
  const shot = async (page, flow, node, actions, options = {}) => {
    if (!specOf(flow).nodes.some((n) => n.id === node))
      throw new Error(`Lưu đồ ${flow} không có ô ${node}`);
    const { caption, ...capture } = options;
    const img = `${String(run.shots.length + 1).padStart(2, "0")}-${flow.toLowerCase()}-${node}.png`;
    await captureStep(
      page,
      `${work}${img}`,
      actions.map(([target]) => target),
      capture,
    );
    run.shots.push({
      flow,
      node,
      img,
      caption,
      actions: actions.map(([, text]) => text),
    });
  };

  /** Chụp mọi trang đang mở khi kịch bản hỏng giữa chừng. */
  const shotError = async (...pages) => {
    for (const [i, page] of pages.entries())
      await page?.screenshot({ path: `${work}loi-${i}.png` }).catch(() => {});
  };

  const build = () => {
    const day = new Date(run.ranAt).toLocaleString("vi-VN", {
      timeZone: "Asia/Ho_Chi_Minh",
      dateStyle: "short",
      timeStyle: "short",
    });
    const specs = Object.entries(flows).map(([key, spec]) => {
      const mine = (list) => list.filter((x) => x.flow === key);
      const file = `${work}spec-${key.toLowerCase()}.json`;
      const full = {
        ...spec,
        nodes: spec.nodes.map((n) => {
          const shots = mine(run.shots)
            .filter((s) => s.node === n.id)
            .map(({ img, actions, caption }) => ({ img, actions, caption }));
          return shots.length ? { ...n, shots } : n;
        }),
        checks: {
          note: `Kết quả của lần chạy ${day} trên môi trường thử. ${dataNote}`,
          items: mine(run.checks).map((c) => ({
            name: forReader(c.name),
            ok: c.ok,
          })),
        },
      };
      writeFileSync(file, JSON.stringify(full, null, 2));
      return file;
    });
    return runScript("build-page.mjs", [
      `${work}index.html`,
      ...specs,
      "--title",
      title,
    ]);
  };

  /** Dựng, soát, đặt trang vào chỗ và in link. Gọi cuối cùng, sau khi dọn dữ liệu thử. Trả mã thoát. */
  const finish = async () => {
    writeFileSync(`${work}run.json`, JSON.stringify(run, null, 2));
    const testsOk = run.checks.length > 0 && run.checks.every((c) => c.ok);
    const review = `${root}${name}.soat/`;
    // Trượt kiểm tra thì không dựng trang: thiếu ảnh sẽ ra hàng loạt lỗi che mất bước trượt thật
    const pageOk =
      testsOk &&
      build() &&
      runScript("check-page.mjs", [`${work}index.html`, review]);
    const ok = testsOk && pageOk;
    const out = ok ? target : failed;
    mkdirSync(out, { recursive: true });
    clearOwn(out);
    for (const f of readdirSync(work)) renameSync(`${work}${f}`, `${out}${f}`);
    rmSync(work, { recursive: true });

    const passed = run.checks.filter((c) => c.ok).length;
    console.log(`\nKiểm tra: ${passed}/${run.checks.length} đạt.`);
    if (!ok) {
      console.log(
        `CHƯA ĐẠT (${testsOk ? "trang chưa qua script soát" : "có kiểm tra không đạt"}), không gửi trang này: ${out}`,
      );
      return 1;
    }
    clearOwn(failed);
    const link = await shareLink(web, name, title);
    if (link.error) {
      console.log(`Trang đạt nhưng ${link.error}: ${link.url ?? out}`);
      return 1;
    }
    console.log(`Trang hướng dẫn: ${link.url}\nFile: ${out}index.html`);
    console.log(`Mở và nhìn từng ảnh soát trước khi gửi: ${review}`);
    return 0;
  };

  return { rebuild, check, shot, shotError, finish };
}
