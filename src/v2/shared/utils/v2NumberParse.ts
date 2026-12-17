const isValidGroupedInt = (str: string, sep: "." | ","): boolean => {
  const groups = str.split(sep);
  if (groups.length === 1) return /^\d+$/.test(groups[0]);
  return (
    /^\d{1,3}$/.test(groups[0]) &&
    groups.slice(1).every((group) => /^\d{3}$/.test(group))
  );
};

/**
 * Parse chuỗi số linh hoạt thành number hữu hạn:
 * hỗ trợ số thường (`1000000`), chia hàng ngàn (`.` / `,`: `1.000.000`, `1,000,000`, `500.000`)
 * và phần thập phân (`.` / `,`: `10.5`, `10,5`, `1.250.000,5`, `1,250,000.5`).
 */
export const parseFlexibleNumber = (value: unknown): number | null => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (value === null || value === undefined) return null;

  const compact = String(value)
    .trim()
    .replace(/[\s\u00A0]+/g, "");
  if (compact === "") return null;

  const signMatch = compact.match(/^([+-]?)(.*)$/);
  const sign = signMatch?.[1] ?? "";
  const body = signMatch?.[2] ?? "";
  if (!body) return null;

  if (/^\d+$/.test(body)) {
    const num = Number(`${sign}${body}`);
    return Number.isFinite(num) ? num : null;
  }

  const hasDot = body.includes(".");
  const hasComma = body.includes(",");
  let canonical: string | null = null;

  if (hasDot && hasComma) {
    const lastDot = body.lastIndexOf(".");
    const lastComma = body.lastIndexOf(",");
    const decSep: "." | "," = lastDot > lastComma ? "." : ",";
    const thouSep: "." | "," = decSep === "." ? "," : ".";
    const parts = body.split(decSep);
    if (parts.length === 2 && parts[1] && /^\d+$/.test(parts[1])) {
      if (isValidGroupedInt(parts[0], thouSep)) {
        const intPart = parts[0].split(thouSep).join("");
        canonical = `${intPart}.${parts[1]}`;
      }
    }
  } else if (hasDot || hasComma) {
    const sep: "." | "," = hasDot ? "." : ",";
    const parts = body.split(sep);
    if (parts.length > 2) {
      if (isValidGroupedInt(body, sep)) {
        canonical = parts.join("");
      }
    } else if (parts.length === 2) {
      const [rawInt, fracPart] = parts;
      if (/^\d*$/.test(rawInt) && /^\d+$/.test(fracPart)) {
        const intPart = rawInt || "0";
        const isThousand3 =
          /^[1-9]\d{0,2}$/.test(intPart) && fracPart.length === 3;
        canonical = isThousand3
          ? `${intPart}${fracPart}`
          : `${intPart}.${fracPart}`;
      }
    }
  }

  if (canonical === null) return null;
  const num = Number(`${sign}${canonical}`);
  return Number.isFinite(num) ? num : null;
};

/** So khớp giá trị số theo từ khóa (hỗ trợ mọi định dạng hàng ngàn / thập phân `.` hoặc `,`) */
export const matchesNumberKeyword = (
  value: unknown,
  keyword: string,
  exact = false,
): boolean => {
  const kwNum = parseFlexibleNumber(keyword);
  if (kwNum === null) return false;
  const valNum = parseFlexibleNumber(value);
  if (valNum === null) return false;
  if (exact) return valNum === kwNum;
  return valNum === kwNum || String(valNum).includes(String(kwNum));
};
