export interface V2NumberFormatOptions {
  decimals: number;
  allowNegative: boolean;
}

const DECIMAL_SEPARATOR = ",";

/** Giữ lại ký tự hợp lệ: chữ số, một dấu thập phân (`,` hoặc `.` khi đang nhập) và dấu trừ ở đầu */
export const sanitizeNumberText = (
  text: string,
  { decimals, allowNegative }: V2NumberFormatOptions,
): string => {
  const negative = allowNegative && text.trimStart().startsWith("-");
  let normalized = text;
  if (decimals > 0 && !text.includes(DECIMAL_SEPARATOR)) {
    const dotMatches = text.match(/\./g);
    if (dotMatches?.length === 1) {
      const afterDot = text.split(".")[1]?.replace(/[^0-9]/g, "") ?? "";
      if (afterDot.length <= decimals) {
        normalized = text.replace(".", DECIMAL_SEPARATOR);
      }
    }
  }
  let body = normalized.replace(/[^0-9,]/g, "");
  if (decimals <= 0) {
    body = body.replace(/,/g, "");
  } else {
    const [whole = "", ...rest] = body.split(DECIMAL_SEPARATOR);
    body = rest.length
      ? `${whole}${DECIMAL_SEPARATOR}${rest.join("").slice(0, decimals)}`
      : whole;
  }
  return `${negative ? "-" : ""}${body}`;
};

/** Chuỗi đã làm sạch thành số; `null` nếu rỗng hoặc chưa thành số */
export const parseNumberText = (
  text: string,
  options: V2NumberFormatOptions,
): number | null => {
  const clean = sanitizeNumberText(text, options);
  if (clean === "" || clean === "-" || clean === DECIMAL_SEPARATOR) return null;
  const value = Number(clean.replace(DECIMAL_SEPARATOR, "."));
  return Number.isFinite(value) ? value : null;
};

export const formatNumberValue = (
  value: number | null,
  decimals: number,
  locale: string,
): string =>
  value === null
    ? ""
    : new Intl.NumberFormat(locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: Math.max(0, decimals),
      }).format(value);

/** Chuỗi dùng khi đang gõ: không có dấu phân cách nghìn, thập phân là `,` */
export const toEditableText = (value: number | null): string =>
  value === null ? "" : String(value).replace(".", DECIMAL_SEPARATOR);

export const clampNumber = (
  value: number,
  min?: number,
  max?: number,
): number => {
  let next = value;
  if (min !== undefined) next = Math.max(min, next);
  if (max !== undefined) next = Math.min(max, next);
  return next;
};

/** Chuẩn hóa giá trị chèn từ máy tính theo ràng buộc của ô nhập số */
export const normalizeCalculatedValue = (
  rawValue: number,
  {
    decimals,
    allowNegative,
    min,
    max,
  }: V2NumberFormatOptions & { min?: number; max?: number },
): number => {
  const nonNegativeFloor = allowNegative ? undefined : 0;
  const effectiveMin =
    min !== undefined && nonNegativeFloor !== undefined
      ? Math.max(min, nonNegativeFloor)
      : (min ?? nonNegativeFloor);
  const clamped = clampNumber(rawValue, effectiveMin, max);
  const safeDecimals = Math.max(0, decimals);
  const rounded = Number(clamped.toFixed(safeDecimals));
  return Object.is(rounded, -0) ? 0 : rounded;
};

const WRAPPER_LAYOUT_TOKEN_RE =
  /^(?:[a-z0-9-]+:)*(?:w-|min-w-|max-w-|ml-|mr-|mx-|ms-|me-|flex-|grow|shrink|col-span-|self-)/;

/** Tách các class kích thước/margin ra khỏi class của input để bọc cùng icon không lệch vị trí */
export const splitContainerLayoutClasses = (
  className?: string,
): { wrapperClass: string; inputClass: string } => {
  if (!className) return { wrapperClass: "", inputClass: "" };
  const wrapperTokens: string[] = [];
  const inputTokens: string[] = [];
  for (const token of className.trim().split(/\s+/)) {
    if (!token) continue;
    if (WRAPPER_LAYOUT_TOKEN_RE.test(token)) {
      wrapperTokens.push(token);
    } else {
      inputTokens.push(token);
    }
  }
  return {
    wrapperClass: wrapperTokens.join(" "),
    inputClass: inputTokens.join(" "),
  };
};
