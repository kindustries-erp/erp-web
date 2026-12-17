/**
 * Mã gọn cho các bộ lọc bảng trên URL: `cột:v1,v2;cột2:v3`.
 * Ký tự phân tách trong tên cột hoặc giá trị được thoát bằng `*` (URLSearchParams không mã hóa `*`).
 */
const SPECIAL = /[*,:;]/g;

const escapeToken = (token: string) => token.replace(SPECIAL, "*$&");

/** Tách theo `separator`, bỏ qua ký tự đã thoát; giữ nguyên `*` để tách tiếp ở cấp sau */
const splitRaw = (text: string, separator: string): string[] => {
  const parts = [""];
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === "*") {
      parts[parts.length - 1] += text.slice(i, i + 2);
      i += 1;
    } else if (text[i] === separator) parts.push("");
    else parts[parts.length - 1] += text[i];
  }
  return parts;
};

const unescapeToken = (token: string) => token.replace(/\*([*,:;])/g, "$1");

export const encodeV2ListRecord = (record: Record<string, string[]>): string =>
  Object.entries(record)
    .filter(([, values]) => values.length > 0)
    .map(
      ([key, values]) =>
        `${escapeToken(key)}:${values.map(escapeToken).join(",")}`,
    )
    .join(";");

export const decodeV2ListRecord = (raw: string): Record<string, string[]> =>
  Object.fromEntries(
    splitRaw(raw, ";").flatMap((segment) => {
      const [key, ...rest] = splitRaw(segment, ":");
      if (!key || rest.length === 0) return [];
      const values = splitRaw(rest.join(":"), ",").map(unescapeToken);
      return [[unescapeToken(key), values]];
    }),
  );
