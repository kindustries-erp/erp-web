// Dựng MỘT lưu đồ swimlane từ spec: sơ đồ gọn vừa bề ngang, bên dưới là thẻ từng bước có ảnh đánh số và thao tác.
// Là thư viện cho build-page.mjs, không chạy trực tiếp. Schema của spec: SKILL.md mục 3.
import { existsSync, readFileSync } from "node:fs";
import { extname, resolve } from "node:path";

const LW = 132, CW = 228, NW = 182, DW = 168, DH = 104, GAP = 40;
const IMG_MAX_H = 320, MAX_SHOTS = 3, MAX_ACTIONS = 7, CROP_WARN = 860, COLS_WARN = 8;
export const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const wrap = (text, max) => {
  const out = [];
  let line = "";
  for (const word of String(text ?? "").split(/\s+/).filter(Boolean)) {
    if (line && (line + " " + word).length > max) { out.push(line); line = word; }
    else line = line ? line + " " + word : word;
  }
  if (line) out.push(line);
  return out;
};
const rows = (text, max) => wrap(text, max).length;
const STATUS = {
  new: { tag: "MỚI", color: "#1f8a4c", text: "Bước mới" },
  changed: { tag: "ĐỔI", color: "#c26a12", text: "Bước có thay đổi" },
  later: { tag: "ĐỢT SAU", color: "#7a7f8a", text: "Để đợt sau" },
};

/** Cỡ ảnh PNG hoặc JPEG đọc từ đầu file. */
function imageSize(file) {
  const b = readFileSync(file);
  if (extname(file).toLowerCase() === ".png") return [b.readUInt32BE(16), b.readUInt32BE(20)];
  for (let i = 2; i < b.length - 9; ) {
    if (b[i] !== 0xff) { i++; continue; }
    if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(b[i + 1])) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error(`Không đọc được cỡ ảnh: ${file}`);
}

/** Ảnh của một bước: cỡ ảnh, vùng cắt và chỗ đánh số. Đọc từ `<ảnh>.json` do capture.mjs ghi, spec ghi đè được. */
function loadShot(shot, where, dir, errors, warnings) {
  const file = resolve(dir, shot.img);
  if (!existsSync(file)) { errors.push(`${where}: không thấy ảnh ${shot.img} (đường dẫn tính từ thư mục file HTML).`); return null; }
  const meta = existsSync(`${file}.json`) ? JSON.parse(readFileSync(`${file}.json`, "utf8")) : {};
  const [pw, ph] = imageSize(file);
  const w = meta.width ?? pw, h = meta.height ?? ph;
  const marks = shot.marks ?? meta.marks ?? [];
  const crop = shot.crop ?? meta.crop ?? [0, 0, w, h];
  const actions = shot.actions ?? [];
  if (actions.length && marks.length !== actions.length)
    errors.push(`${where}: ảnh ${shot.img} đánh ${marks.length} số nhưng có ${actions.length} thao tác. Chụp lại bằng capture.mjs, hoặc ghi null cho thao tác không có chỗ bấm.`);
  marks.forEach((m, i) => {
    if (m && (m[0] < crop[0] - 1 || m[1] < crop[1] - 1 || m[0] + m[2] > crop[0] + crop[2] + 1 || m[1] + m[3] > crop[1] + crop[3] + 1))
      errors.push(`${where}: số ${i + 1} nằm ngoài vùng cắt của ảnh ${shot.img}.`);
  });
  if (crop[2] > CROP_WARN) warnings.push(`${where}: ảnh ${shot.img} cắt rộng ${Math.round(crop[2])}px, chữ trong ảnh sẽ rất nhỏ (nên dưới ${CROP_WARN}px).`);
  return { ...shot, w, h, marks, crop, actions };
}

/** Ảnh đã cắt cùng các số thao tác. `first` là số của thao tác đầu tiên trong ảnh. */
function picture(shot, first, embed) {
  const [x, y, w, h] = shot.crop, pct = (v) => `${(v * 100).toFixed(3)}%`;
  const spots = shot.marks.map((m, i) => (m ? `<i class="spot" style="left:${pct((m[0] - x) / w)};top:${pct((m[1] - y) / h)};width:${pct(m[2] / w)};height:${pct(m[3] / h)}">${shot.actions.length ? `<b>${first + i}</b>` : ""}</i>` : "")).join("");
  const full = shot.marks.map((m) => (m ? m.map((v, i) => +(v / (i % 2 ? shot.h : shot.w)).toFixed(5)) : null));
  return `<span class="pic" style="aspect-ratio:${w}/${h};max-width:${Math.round(Math.min(w * 1.2, (IMG_MAX_H * w) / h))}px"><img src="${embed(shot.img)}" alt="${esc(shot.caption ?? shot.actions.join(". "))}" data-marks='${JSON.stringify(full)}' data-crop="${[x / shot.w, y / shot.h, w / shot.w].map((v) => v.toFixed(5))}" data-first="${first}" data-n="${shot.actions.length}" data-cap="${esc(shot.caption)}" style="width:${pct(shot.w / w)};left:${pct(-x / w)};top:${pct(-y / h)}">${spots}</span>`;
}

/** Một tab của trang: tiêu đề, sơ đồ, diễn giải từng bước, rồi bảng ví dụ và trường hợp hay gặp. */
export function renderFlow(spec, { dir, embed, id }) {
  const errors = [], warnings = [];
  const lanes = spec.lanes ?? [], phases = spec.phases ?? [];
  const cols = spec.cols ?? Math.max(...spec.nodes.map((n) => n.col)) + 1;
  const laneIndex = (key) => {
    const i = typeof key === "number" ? key : lanes.findIndex((l) => l.id === key);
    if (i < 0 || i >= lanes.length) errors.push(`Làn không tồn tại: ${key}`);
    return Math.max(i, 0);
  };
  if (cols > COLS_WARN) warnings.push(`${cols} cột: trên laptop chữ trong sơ đồ sẽ nhỏ. Nên tách thành hai lưu đồ, mỗi cái tối đa ${COLS_WARN} cột.`);
  const HEAD = 40 + Math.max(1, ...phases.map((p) => rows(p.title, 25 * (p.span ?? 1)) + rows(p.sub, 32 * (p.span ?? 1)))) * 19;

  // ---------- Ô ----------
  const N = {}, seen = new Set();
  let no = 0;
  for (const n of spec.nodes) {
    const where = `Ô ${n.id}`;
    if (N[n.id]) errors.push(`Trùng id ô: ${n.id}`);
    const l = laneIndex(n.lane), key = `${n.col}:${l}`;
    if (seen.has(key)) errors.push(`Hai ô cùng vị trí cột ${n.col}, làn ${lanes[l]?.id ?? l}: ${n.id}`);
    seen.add(key);
    if (n.col >= cols) errors.push(`${where} nằm ngoài số cột (${cols})`);
    const dec = n.kind === "decision", auto = !dec && (n.kind === "auto" || Boolean(lanes[l]?.auto));
    const cell = { ...n, l, dec, auto, x: LW + n.col * CW + CW / 2, w: dec ? DW : NW, h: DH };
    N[n.id] = cell;
    if (dec) {
      cell.sub = wrap(n.title, 14);
      if (cell.sub.length > 3) errors.push(`${where}: câu hỏi quá dài.`);
      continue;
    }
    cell.no = ++no;
    if (String(n.title).length > 36) errors.push(`${where}: tiêu đề quá 36 ký tự.`);
    cell.shots = (n.shots ?? (n.img ? [{ img: n.img, caption: n.imgCaption }] : [])).map((s) => loadShot(s, where, dir, errors, warnings)).filter(Boolean);
    cell.actions = n.actions ?? [];
    const count = cell.actions.length + cell.shots.reduce((t, s) => t + s.actions.length, 0);
    if (!auto && !count) errors.push(`${where}: bước do người làm phải ghi thao tác ("actions": bấm gì, nhập gì).`);
    if (!auto && !cell.shots.length && !n.noImg) errors.push(`${where}: chưa có ảnh. Chụp bổ sung, hoặc ghi lý do vào "noImg".`);
    if (auto && !(n.entries?.length || n.result)) errors.push(`${where}: bước hệ thống tự làm phải ghi "entries" (bút toán) hoặc "result".`);
    if (cell.shots.length > MAX_SHOTS) errors.push(`${where}: ${cell.shots.length} ảnh, tối đa ${MAX_SHOTS}. Tách thành hai ô.`);
    if (count > MAX_ACTIONS) errors.push(`${where}: ${count} thao tác, tối đa ${MAX_ACTIONS}. Tách thành hai ô.`);
    for (const a of [...cell.actions, ...cell.shots.flatMap((s) => s.actions)]) if (rows(a, 50) > 2) errors.push(`${where}: thao tác quá dài: "${a}"`);
    if (n.noImg) warnings.push(`${where} không có ảnh: ${n.noImg}`);
    // Dòng mô tả trong ô; không ghi thì lấy kết quả của bước
    cell.brief = n.text ?? n.result ?? "";
    if (!cell.brief) warnings.push(`${where}: ô chỉ có tiêu đề, nên ghi "text" một dòng để đọc sơ đồ là hiểu.`);
    if (rows(cell.brief, 27) > 4) warnings.push(`${where}: mô tả trong ô dài hơn 4 dòng, nên ghi "text" ngắn lại.`);
    cell.h = Math.max(72, 24 + rows(n.title, 21) * 18 + rows(cell.brief, 25) * 16);
  }
  // Mỗi làn cao bằng ô cao nhất của nó, chừa chỗ cho mũi tên đi vòng và ghi chú
  let H = HEAD;
  const LY = lanes.map((_, i) => {
    const own = Object.values(N).filter((n) => n.l === i);
    const noted = (spec.notes ?? []).some((t) => N[t.at]?.l === i);
    const h = Math.max(76, ...own.map((n) => n.h)) + GAP * 2 + (noted ? 70 : 0);
    const y = H;
    H += h;
    return { y, h };
  });
  const W = LW + cols * CW;
  // Hàng "Màn hình" ở đáy: mỗi giai đoạn dùng màn hình nào
  const chipRows = (p) => {
    const room = (p.span ?? 1) * CW - 16;
    let n = 0, used = Infinity;
    for (const t of p.tools ?? []) {
      const w = t.length * 6.8 + 26;
      if (used + w > room) { n += Math.ceil(w / room); used = Math.min(w, room); } else used += w;
    }
    return n;
  };
  const toolY = H, TOOLS = phases.some((p) => p.tools?.length) ? 22 + Math.max(...phases.map(chipRows)) * 28 : 0;
  H += TOOLS;
  for (const n of Object.values(N)) n.h = Math.ceil(n.h);
  for (const n of Object.values(N)) n.y = LY[n.l].y + LY[n.l].h / 2;

  // ---------- Nền ----------
  let o = `<svg class="wires" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><defs>`;
  for (const [m, c] of [["a", "#4a4f5c"], ["aw", "#b5532f"]])
    o += `<marker id="${id}-${m}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`;
  o += "</defs>";
  lanes.forEach((ln, i) => (o += `<rect x="0" y="${LY[i].y}" width="${W}" height="${LY[i].h}" fill="${ln.auto ? "#f3f5fd" : "#fff"}" stroke="#e6e3dc"/>`));
  if (TOOLS) o += `<rect x="0" y="${toolY}" width="${W}" height="${TOOLS}" fill="#f6f7fb" stroke="#e6e3dc"/>`;
  phases.forEach((p, i) => { if (i) o += `<line x1="${LW + p.col * CW}" y1="0" x2="${LW + p.col * CW}" y2="${H}" stroke="#d9d6cf" stroke-dasharray="3 4"/>`; });

  // ---------- Mũi tên ----------
  const side = (n, s, d = 0) => ({ l: [n.x - n.w / 2, n.y + d], r: [n.x + n.w / 2, n.y + d], t: [n.x + d, n.y - n.h / 2], b: [n.x + d, n.y + n.h / 2] })[s];
  const bounded = (n, s, d = 0) => { const m = (s === "l" || s === "r" ? n.h : n.w) / 2 - 14; return Math.max(-m, Math.min(m, d)); };
  const horiz = (s) => s === "l" || s === "r";
  let labels = "";
  for (const e of spec.edges ?? []) {
    const f = N[e.from], t = N[e.to];
    if (!f || !t) { errors.push(`Mũi tên trỏ tới ô không tồn tại: ${e.from} → ${e.to}`); continue; }
    const fs = e.fromSide ?? "r", ts = e.toSide ?? "l";
    const [x1, y1] = side(f, fs, bounded(f, fs, e.fromShift)), [x2, y2] = side(t, ts, bounded(t, ts, e.toShift));
    let pts;
    if (e.via) {
      const lane = LY[laneIndex(e.via.lane)], top = (e.via.side ?? ((e.via.offset ?? 1) < 0 ? "top" : "bottom")) === "top";
      const my = (top ? lane.y + 20 : lane.y + lane.h - 20) + (e.via.shift ?? 0);
      pts = [[x1, y1], [x1, my], [x2, my], [x2, y2]];
    } else if (horiz(fs) && horiz(ts)) pts = y1 === y2 ? [[x1, y1], [x2, y2]] : [[x1, y1], [(x1 + x2) / 2, y1], [(x1 + x2) / 2, y2], [x2, y2]];
    else if (!horiz(fs) && !horiz(ts)) pts = x1 === x2 ? [[x1, y1], [x2, y2]] : [[x1, y1], [x1, (y1 + y2) / 2], [x2, (y1 + y2) / 2], [x2, y2]];
    else if (horiz(fs)) pts = [[x1, y1], [x2, y1], [x2, y2]];
    else pts = [[x1, y1], [x1, y2], [x2, y2]];
    for (const n of Object.values(N)) {
      if (n.id === e.from || n.id === e.to) continue;
      const hw = n.w / 2 - (n.dec ? n.w / 4 : 3), hh = n.h / 2 - (n.dec ? n.h / 4 : 3);
      const cut = pts.slice(1).some(([bx, by], i) => {
        const [ax, ay] = pts[i];
        return Math.max(ax, bx) > n.x - hw && Math.min(ax, bx) < n.x + hw && Math.max(ay, by) > n.y - hh && Math.min(ay, by) < n.y + hh;
      });
      if (cut) errors.push(`Mũi tên ${e.from} → ${e.to} xuyên qua ô ${n.id}: đổi cạnh nối hoặc thêm "via".`);
    }
    o += `<path d="M${pts.map((p) => p.join(" ")).join("L")}" fill="none" stroke="${e.warn ? "#b5532f" : "#4a4f5c"}" stroke-width="1.8"${e.dash ? ' stroke-dasharray="7 5"' : ""} marker-end="url(#${id}-${e.warn ? "aw" : "a"})"/>`;
    if (e.label) {
      let best = [0, 0, -1];
      for (let i = 0; i < pts.length - 1; i++) {
        const d = Math.abs(pts[i + 1][0] - pts[i][0]) + Math.abs(pts[i + 1][1] - pts[i][1]);
        if (d > best[2]) best = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2, d];
      }
      labels += `<span class="lab${e.warn ? " warn" : ""}" style="left:${best[0] + (e.labelDx ?? 0)}px;top:${best[1] + (e.labelDy ?? 0)}px">${esc(e.label)}</span>`;
    }
  }
  const linked = new Set((spec.edges ?? []).flatMap((e) => [e.from, e.to]));
  for (const n of spec.nodes) if (spec.nodes.length > 1 && !linked.has(n.id)) errors.push(`Ô ${n.id} chưa có mũi tên nào.`);
  for (const n of spec.nodes.filter((n) => n.kind === "decision")) {
    const outs = (spec.edges ?? []).filter((e) => e.from === n.id);
    if (outs.length < 2) errors.push(`Điểm rẽ ${n.id} phải có ít nhất hai nhánh ra.`);
    if (outs.some((e) => !e.label)) errors.push(`Điểm rẽ ${n.id}: mọi nhánh ra phải có nhãn.`);
  }

  // ---------- Nội dung ô ----------
  let cells = "", steps = "";
  for (const n of Object.values(N)) {
    const st = STATUS[n.status], box = `left:${n.x - n.w / 2}px;top:${n.y - n.h / 2}px;width:${n.w}px;height:${n.h}px`;
    const tag = st ? `<em class="tag" style="background:${st.color}">${st.tag}</em>` : "";
    if (n.dec) {
      o += `<path d="M${n.x} ${n.y - DH / 2}L${n.x + DW / 2} ${n.y}L${n.x} ${n.y + DH / 2}L${n.x - DW / 2} ${n.y}z" fill="#fdf6d8" stroke="${st ? st.color : "#c9a227"}" stroke-width="1.8"/>`;
      const outs = (spec.edges ?? []).filter((e) => e.from === n.id && N[e.to]);
      cells += `<div class="dec" style="${box}"><strong>${n.sub.map(esc).join("<br>")}</strong>${tag}</div>`;
      steps += `<article class="branch"><h3><span>${esc(n.title)}</span>${tag}<small>${esc(lanes[n.l].title)}</small></h3><ul>${outs.map((e) => `<li><b>${esc(e.label)}:</b> ${N[e.to].no ? `sang bước ${N[e.to].no}, ${esc(N[e.to].title)}` : `xét tiếp "${esc(N[e.to].title)}"`}</li>`).join("")}</ul></article>`;
      continue;
    }
    let k = 1;
    const list = (items) => {
      if (!items.length) return "";
      const html = `<ol start="${k}">${items.map((a, i) => `<li><b>${k + i}</b><span>${esc(a)}</span></li>`).join("")}</ol>`;
      k += items.length;
      return html;
    };
    let body = "";
    for (const s of n.shots) { body += picture(s, k, embed) + list(s.actions); }
    body += list(n.actions);
    if (n.entries?.length) body += `<table class="ent">${n.entries.map(([s, acc, amount]) => `<tr class="${s === "Có" ? "cr" : ""}"><td>${esc(s)}</td><td>${esc(acc)}</td><td>${esc(amount)}</td></tr>`).join("")}</table>`;
    if (n.result) body += `<p class="res">${esc(n.result)}</p>`;
    cells += `<div class="cell${n.auto ? " auto" : ""}" role="button" tabindex="0" data-no="${n.no}" style="${box}${st ? `;border-color:${st.color}` : ""}"><b class="no">${n.no}</b>${tag}<strong>${esc(n.title)}</strong>${n.brief ? `<span>${esc(n.brief)}</span>` : ""}</div>`;
    steps += `<article class="node${n.auto ? " auto" : ""}" role="button" tabindex="0" data-no="${n.no}"><h3><b>${n.no}</b><span>${esc(n.title)}</span>${tag}<small>${esc(lanes[n.l].title)}</small></h3>${n.text ? `<p class="txt">${esc(n.text)}</p>` : ""}${body}${n.detail ? `<p class="detail">${esc(n.detail)}</p>` : ""}</article>`;
  }
  let notes = "";
  for (const t of spec.notes ?? []) {
    const n = N[t.at];
    if (!n) { errors.push(`Ghi chú trỏ tới ô không tồn tại: ${t.at}`); continue; }
    const below = t.pos === "below";
    notes += `<div class="note ${t.tone === "good" ? "good" : "bad"}" style="left:${n.x + (t.dx ?? 0)}px;top:${n.y + (below ? n.h / 2 + 8 : -n.h / 2 - 8) + (t.dy ?? 0)}px;transform:translate(-50%,${below ? 0 : -100}%)">${esc(t.text)}</div>`;
  }
  o += "</svg>";

  const head = phases.map((p, i) => `<div class="phase" style="left:${LW + p.col * CW}px;width:${(p.span ?? 1) * CW}px"><b>${i + 1}</b><strong>${esc(p.title)}</strong>${p.sub ? `<small>${esc(p.sub)}</small>` : ""}</div>`).join("");
  const side0 = lanes.map((l, i) => `<div class="lane${l.auto ? " auto" : ""}" data-y="${LY[i].y}" style="height:${LY[i].h}px"><strong>${esc(l.title)}</strong>${l.sub ? `<small>${esc(l.sub)}</small>` : ""}</div>`).join("") + (TOOLS ? `<div class="lane" style="height:${TOOLS}px"><strong>Màn hình</strong></div>` : "");
  const chips = TOOLS ? phases.map((p) => `<div class="chips" style="left:${LW + p.col * CW}px;top:${toolY}px;width:${(p.span ?? 1) * CW}px;height:${TOOLS}px">${(p.tools ?? []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>`).join("") : "";
  const legend = [
    '<span style="--b:#9aa0aa;--f:#fff">Người làm</span>',
    lanes.some((l) => l.auto) ? '<span style="--b:#5b78d6;--f:#eef2fd">Hệ thống tự làm</span>' : "",
    spec.nodes.some((n) => n.kind === "decision") ? '<span style="--b:#c9a227;--f:#fdf6d8">Điểm rẽ nhánh</span>' : "",
    ...Object.entries(STATUS).filter(([k]) => spec.nodes.some((n) => n.status === k)).map(([, s]) => `<span style="--b:${s.color};--f:#fff">${s.text}</span>`),
    (spec.notes ?? []).some((t) => t.tone !== "good") ? `<span style="--b:#b5532f;--f:#fff">${esc(spec.warnLegend ?? "Điểm yếu")}</span>` : "",
    (spec.notes ?? []).some((t) => t.tone === "good") ? `<span style="--b:#1f8a4c;--f:#fff">${esc(spec.goodLegend ?? "Điểm cải thiện")}</span>` : "",
  ].join("");
  let extra = "";
  for (const t of spec.tables ?? [])
    extra += `<h2>${esc(t.title)}</h2>${t.lead ? `<p class="lead">${esc(t.lead)}</p>` : ""}<div class="wide"><table class="data"><tr>${t.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table></div>`;
  for (const l of spec.lists ?? []) extra += `<h2>${esc(l.title)}</h2><ul>${l.items.map((it) => `<li>${esc(it)}</li>`).join("")}</ul>`;

  // Kết quả kiểm tra của lần chạy E2E sinh ra trang này
  const checks = spec.checks;
  if (checks) {
    const items = checks.items ?? [], passed = items.filter((c) => c.ok).length;
    if (!items.length) errors.push('"checks" không có kiểm tra nào ("items").');
    for (const c of items) if (!c.name || typeof c.ok !== "boolean") errors.push(`Kiểm tra phải có "name" và "ok" là true hoặc false: ${JSON.stringify(c)}`);
    extra += `<h2>Kết quả kiểm tra</h2><p class="lead"><b class="sum ${passed === items.length ? "good" : "bad"}">${passed}/${items.length} đạt</b> ${esc(checks.note)}</p><ul class="checks">${items.map((c) => `<li class="${c.ok ? "good" : "bad"}"><b>${c.ok ? "Đạt" : "Không đạt"}</b><span>${esc(c.name)}</span></li>`).join("")}</ul>`;
  }

  const flow = `<div class="flow" style="width:${W}px;height:${H}px"><div class="head" style="height:${HEAD}px;width:${W}px">${head}</div><div class="lanes" style="width:${LW}px;margin-top:${HEAD}px">${side0}</div>${o}${chips}${cells}${labels}${notes}</div>`;
  const titles = ["Diễn giải từng bước", ...(spec.tables ?? []).map((t) => t.title), ...(spec.lists ?? []).map((l) => l.title), ...(checks ? ["Kết quả kiểm tra"] : [])];
  const jump = `<div class="jump">${titles.map((t) => `<button type="button" data-jump>${esc(t)}</button>`).join("")}</div>`;
  const html = `<section id="${id}"><h1>${esc(spec.title)}</h1>${spec.lead ? `<p class="lead">${esc(spec.lead)}</p>` : ""}${jump}<div class="card"><div class="bar"><span>Bấm vào ô để xem ảnh lớn và từng thao tác.</span><span><button type="button" data-fit="1" aria-pressed="true">Vừa khung</button> <button type="button" data-fit="0" aria-pressed="false">Cỡ thật</button></span></div><div class="view" tabindex="0" aria-label="${esc(spec.title)}">${flow}</div><div class="legend">${legend}</div></div><h2>Diễn giải từng bước</h2><div class="steps">${steps}</div>${extra}</section>`;
  return { html, errors: [...new Set(errors)], warnings, steps: no };
}
