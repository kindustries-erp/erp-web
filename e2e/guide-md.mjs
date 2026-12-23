// Dựng file hướng dẫn HUONG-DAN-*.md từ các ảnh E2E đã chụp (chuẩn: skill erp-e2e-playwright, references/user-guide.md).
// Script guide gom từng bước vào `guide[]` qua `shot()`, ghi summary.json, rồi gọi `writeGuideMd`.
// E2E_GUIDE_MD_ONLY=1: chỉ dựng lại md từ summary.json có sẵn (sửa lời mà không chạy lại trình duyệt, không ghi DB).
import { existsSync, readFileSync, writeFileSync } from "node:fs";

/** Tên ảnh `NN-<tiêu-đề-không-dấu>.png` từ số thứ tự và tiêu đề bước. */
export const shotFileName = (no, title) =>
  `${String(no).padStart(2, "0")}-${title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}.png`;

/**
 * Ghép nội dung md.
 * @param {{ title: string, meta?: string, intro?: string[], notes?: string[], guide: {no:number, section:string, title:string, caption:string, file:string, why?:string}[] }} doc
 * `intro`: khối "Giải thích trước khi bấm" (dòng md, có thể là bảng). `notes`: mục "Lưu ý" cuối tài liệu.
 */
export const buildGuideMd = ({
  title,
  meta,
  intro = [],
  notes = [],
  guide,
}) => {
  const sections = [...new Set(guide.map((g) => g.section))];
  return [
    `# ${title}`,
    "",
    ...(meta ? [meta, ""] : []),
    ...(intro.length ? ["## Giải thích trước khi bấm", "", ...intro, ""] : []),
    ...sections.flatMap((s) => [
      `## ${s}`,
      "",
      ...guide
        .filter((g) => g.section === s)
        .flatMap((g) => [
          `### ${g.no}. ${g.title}`,
          "",
          g.caption,
          "",
          ...(g.why ? [`Lý do: ${g.why}`, ""] : []),
          `![${g.title}](${g.file})`,
          "",
        ]),
    ]),
    ...(notes.length ? ["## Lưu ý", "", ...notes, ""] : []),
  ].join("\n");
};

/** Ghi summary.json (khi có guide mới) và md vào `dir`. */
export const writeGuideMd = (dir, mdFile, doc) => {
  writeFileSync(`${dir}summary.json`, JSON.stringify(doc.guide, null, 2));
  writeFileSync(`${dir}${mdFile}`, buildGuideMd(doc));
};

/**
 * Chế độ chỉ dựng md: đọc summary.json rồi ghi md, trả true để script thoát trước khi mở trình duyệt.
 * `docOf(guide)` trả phần còn lại của tài liệu (title, meta, intro, notes).
 */
export const rebuildGuideMdOnly = (dir, mdFile, docOf) => {
  if (process.env.E2E_GUIDE_MD_ONLY !== "1") return false;
  const path = `${dir}summary.json`;
  if (!existsSync(path)) {
    console.error(`Chưa có ${path}: chạy E2E đầy đủ một lần trước.`);
    process.exit(2);
  }
  const guide = JSON.parse(readFileSync(path, "utf8"));
  writeFileSync(`${dir}${mdFile}`, buildGuideMd({ ...docOf(guide), guide }));
  console.log(
    `Đã dựng lại ${dir}${mdFile} từ summary.json (${guide.length} ảnh).`,
  );
  return true;
};
