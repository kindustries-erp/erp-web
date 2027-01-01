/** Bề rộng chữ ở cỡ 1pt. */
export type MeasureText = (text: string, bold: boolean) => number;

/** Đo theo từng ký tự và nhớ lại: bảng 100.000 ô không phải đo lại từng chuỗi. */
export function createTextMeasure(
  charWidth: (char: string, bold: boolean) => number,
): MeasureText {
  const caches = [new Map<string, number>(), new Map<string, number>()];
  return (text, bold) => {
    const cache = caches[bold ? 1 : 0];
    let total = 0;
    for (const char of text) {
      let width = cache.get(char);
      if (width === undefined) {
        width = charWidth(char, bold);
        cache.set(char, width);
      }
      total += width;
    }
    return total;
  };
}

/** Xuống dòng theo từ; từ dài hơn cả ô thì cắt giữa từ. Quá `maxLines` thì kết bằng dấu ba chấm. */
export function wrapText(
  text: string,
  width: number,
  measure: (part: string) => number,
  maxLines: number,
): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split(/\r?\n/)) {
    if (measure(paragraph) <= width) {
      lines.push(paragraph);
      continue;
    }
    let line = "";
    for (const word of paragraph.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (measure(next) <= width) {
        line = next;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      for (const char of word) {
        if (line && measure(line + char) > width) {
          lines.push(line);
          line = "";
        }
        line += char;
      }
    }
    lines.push(line);
  }
  if (lines.length <= maxLines) return lines;
  return [...lines.slice(0, maxLines - 1), `${lines[maxLines - 1]}…`];
}

/** Màu ô cho bản in nền sáng; màu theo giao diện (`var(--…)`) đổi sang màu cố định. */
export function pdfColor(
  color: string | undefined,
): [number, number, number] | null {
  if (!color) return null;
  if (color === "var(--muted)") return [241, 245, 249];
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim())?.[1];
  if (!hex) return null;
  const full = hex.length === 3 ? hex.replace(/./g, "$&$&") : hex;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];
}
