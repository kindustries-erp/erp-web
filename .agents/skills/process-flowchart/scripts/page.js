// Chuyển tab, co sơ đồ vừa bề ngang, nhảy tới từng phần, và khung ảnh lớn của trang lưu đồ.
const $ = (q, root = document) => root.querySelector(q), $$ = (q, root = document) => [...root.querySelectorAll(q)];
const boards = $$("section").map((section) => {
  const view = $(".view", section), flow = $(".flow", section), buttons = $$("[data-fit]", section);
  let fit = true;
  const size = () => {
    if (!view.clientWidth) return;
    flow.style.zoom = fit ? Math.min(1.25, Math.floor((view.clientWidth / parseFloat(flow.style.width)) * 1e4) / 1e4) : 1;
    buttons.forEach((b) => b.setAttribute("aria-pressed", (b.dataset.fit === "1") === fit));
  };
  buttons.forEach((b) => (b.onclick = () => { fit = b.dataset.fit === "1"; size(); }));
  new ResizeObserver(size).observe(view);
  const heads = $$("h2", section);
  $$("[data-jump]", section).forEach((b, i) => (b.onclick = () => heads[i].scrollIntoView({ block: "start" })));
  return { section, size };
});
function open(id) {
  const board = boards.find((b) => b.section.id === id) ?? boards[0];
  boards.forEach((b) => b.section.classList.toggle("on", b === board));
  $$("[data-tab]").forEach((t) => t.setAttribute("aria-selected", t.dataset.tab === board.section.id));
  board.size();
  scrollTo(0, 0);
}
$$("[data-tab]").forEach((t) => (t.onclick = () => { history.replaceState(null, "", `#${t.dataset.tab}`); open(t.dataset.tab); }));
open(location.hash.slice(1));
addEventListener("hashchange", () => open(location.hash.slice(1)));

const dialog = document.querySelector("dialog"), stage = dialog.querySelector(".stage"), info = dialog.querySelector(".info");
const pages = $$("article.node").flatMap((node) => {
  const images = [...node.querySelectorAll(".pic img")];
  return (images.length ? images : [null]).map((img) => ({ node, img }));
});
let now = 0;
const make = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text ?? "", className: cls ?? "" });
function size() {
  const img = stage.querySelector("img"), box = stage.parentElement;
  if (!img?.naturalWidth) return;
  // Điện thoại: phóng ảnh cho vùng thao tác vừa bề ngang, vuốt để xem phần còn lại
  const [cx, cy, cw] = pages[now].img.dataset.crop.split(",").map(Number), phone = innerWidth <= 760;
  const k = phone ? box.clientWidth / (img.naturalWidth * cw) : Math.min((box.clientWidth - 28) / img.naturalWidth, (box.clientHeight - 28) / img.naturalHeight);
  stage.style.width = `${img.naturalWidth * k}px`;
  stage.style.height = `${img.naturalHeight * k}px`;
  if (phone) box.scrollTo(cx * img.naturalWidth * k, cy * img.naturalHeight * k - 20);
}
function show(i) {
  now = i;
  const { node, img } = pages[i];
  dialog.classList.toggle("text", !img);
  stage.replaceChildren();
  const first = Number(img?.dataset.first ?? 1), count = Number(img?.dataset.n ?? 0);
  if (img) {
    const big = new Image();
    big.onload = size;
    big.src = img.src;
    big.alt = img.alt;
    stage.append(big);
    JSON.parse(img.dataset.marks).forEach((m, k) => {
      if (!m) return;
      const spot = make("i", "", "spot");
      Object.assign(spot.style, { left: `${m[0] * 100}%`, top: `${m[1] * 100}%`, width: `${m[2] * 100}%`, height: `${m[3] * 100}%` });
      if (count) spot.append(make("b", first + k));
      stage.append(spot);
    });
  }
  const title = node.querySelector("h3");
  info.replaceChildren(make("h3", `${node.dataset.no}. ${title.querySelector("span").textContent}`), make("small", title.querySelector("small").textContent));
  for (const el of node.querySelectorAll(".txt,ol,.ent,.res,.detail")) info.append(el.cloneNode(true));
  info.querySelectorAll("ol li").forEach((li) => {
    const n = Number(li.firstChild.textContent);
    li.classList.toggle("on", !img || !count || (n >= first && n < first + count));
  });
  if (img?.dataset.cap) info.append(make("small", img.dataset.cap));
  dialog.querySelector('[data-go="-1"]').disabled = i === 0;
  dialog.querySelector('[data-go="1"]').disabled = i === pages.length - 1;
  if (!dialog.open) dialog.showModal();
  size();
}
const go = (d) => (d ? pages[now + d] && show(now + d) : dialog.close());
dialog.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => go(Number(b.dataset.go))));
dialog.onclick = (e) => { if (e.target === dialog) dialog.close(); };
dialog.onkeydown = (e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
addEventListener("resize", size);
$$("article.node,.cell").forEach((el) => {
  // Ô trên sơ đồ mở đúng bước cùng số trong tab đó
  const node = el.matches(".cell") ? $(`article.node[data-no="${el.dataset.no}"]`, el.closest("section")) : el;
  const openStep = (e) => {
    if (String(getSelection())) return; // đang bôi đen chữ để chép
    const img = e.target.closest?.(".pic")?.querySelector("img");
    show(pages.findIndex((p) => p.node === node && (!img || p.img === img)));
  };
  el.onclick = openStep;
  el.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openStep(e); } };
});
